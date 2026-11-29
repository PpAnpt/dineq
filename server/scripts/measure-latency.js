#!/usr/bin/env node
// AC-73 / TEST-73 (NFR-04) measurement: GET /api/queues and GET /api/me/entries, p95 <= 1000 ms with 100 tickets
// of the measured Customer and 20 concurrent requests, after a warm-up. docs/sprints/sprint-3/F-09-hardening.md.
//
// It MEASURES a server that is already running; it writes 100 synthetic COMPLETED tickets into the database named by
// DATABASE_URL, so it refuses any database whose name does not end in `_test` (or an isolated test schema).
//
//   node server/scripts/measure-latency.js --base-url http://localhost:3099 --label ac73-latency
//
// Environment: DATABASE_URL (the same database the running server uses), DINEQ_MEASURE_EMAIL, DINEQ_MEASURE_PASSWORD
// (a seeded CUSTOMER account; the password is never printed or written). Output: docs/evidence/<label>.txt and .json.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { performance } from 'node:perf_hooks';
import pg from 'pg';

const MAIN_QUEUE = '22222222-2222-4222-8222-222222222222';
const TICKETS = 100; // tickets of the measured Customer
const CONCURRENCY = 20; // simultaneous requests
const WARMUP = 40; // per endpoint, not measured
const WAVES = 25; // measured requests per endpoint = CONCURRENCY * WAVES
const LIMIT_MS = 1000;

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const baseUrl = (option('--base-url', '') || '').replace(/\/+$/, '');
const label = option('--label', 'ac73-latency');
const email = process.env.DINEQ_MEASURE_EMAIL;
const password = process.env.DINEQ_MEASURE_PASSWORD;
const databaseUrl = process.env.DATABASE_URL;

if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(baseUrl)) {
  console.error('Refused: --base-url must be a local server (http://localhost:PORT). This tool writes test rows and loads the server.');
  process.exit(2);
}
if (!email || !password || !databaseUrl) {
  console.error('Set DATABASE_URL, DINEQ_MEASURE_EMAIL and DINEQ_MEASURE_PASSWORD first.');
  process.exit(2);
}
const dbName = new URL(databaseUrl).pathname.replace(/^\//, '');
if (!/_test$/.test(dbName)) {
  console.error('Refused: the database name must end in _test (the tool inserts 100 synthetic tickets).');
  process.exit(2);
}

const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
const round = (n) => Math.round(n * 100) / 100;

async function main() {
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 2 });
  let customerId;
  let dbVersion;
  try {
    dbVersion = (await pool.query('SHOW server_version')).rows[0].server_version;
    customerId = (await pool.query('SELECT id FROM users WHERE email = $1 AND role = $2', [email, 'CUSTOMER'])).rows[0]?.id;
    if (!customerId) throw new Error('The measured account is not a CUSTOMER in this database.');
    await pool.query('DELETE FROM queue_events WHERE entry_id IN (SELECT id FROM queue_entries WHERE customer_id = $1)', [customerId]);
    await pool.query('DELETE FROM queue_entries WHERE customer_id = $1', [customerId]);
    await pool.query(
      `INSERT INTO queue_entries (queue_id, customer_id, ticket_no, party_size, status, created_at, called_at, completed_at)
       SELECT $1, $2, g, 1 + (g % 4), 'COMPLETED', now() - (g || ' minutes')::interval, now() - (g || ' minutes')::interval + interval '1 minute',
              now() - (g || ' minutes')::interval + interval '2 minutes' FROM generate_series(1, $3) AS g`,
      [MAIN_QUEUE, customerId, TICKETS]);
    await pool.query('UPDATE service_queues SET next_ticket_no = GREATEST(next_ticket_no, $2) WHERE id = $1', [MAIN_QUEUE, TICKETS + 1]);
  } finally {
    await pool.end();
  }

  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: baseUrl }, body: JSON.stringify({ email, password }),
  });
  if (login.status !== 200) throw new Error(`Login failed (status ${login.status}).`);
  const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).find((c) => c.startsWith('dineq_session='));
  if (!cookie) throw new Error('No session cookie.');

  const hit = async (path) => {
    const t0 = performance.now();
    const res = await fetch(baseUrl + path, { headers: { Cookie: cookie } });
    const body = await res.json();
    const ms = performance.now() - t0;
    if (res.status !== 200) throw new Error(`${path} answered ${res.status}`);
    return { ms, rows: Array.isArray(body.data) ? body.data.length : null };
  };
  const wave = (path) => Promise.all(Array.from({ length: CONCURRENCY }, () => hit(path)));

  const results = {};
  for (const path of ['/api/queues', '/api/me/entries']) {
    for (let i = 0; i < WARMUP / CONCURRENCY; i += 1) await wave(path);
    const samples = []; let rows = null;
    for (let i = 0; i < WAVES; i += 1) for (const r of await wave(path)) { samples.push(r.ms); rows = r.rows; }
    const sorted = [...samples].sort((a, b) => a - b);
    results[path] = {
      samples: samples.length, rowsReturned: rows,
      minMs: round(sorted[0]), meanMs: round(samples.reduce((a, b) => a + b, 0) / samples.length),
      p50Ms: round(percentile(sorted, 50)), p95Ms: round(percentile(sorted, 95)), p99Ms: round(percentile(sorted, 99)), maxMs: round(sorted[sorted.length - 1]),
      limitMs: LIMIT_MS, passP95: percentile(sorted, 95) <= LIMIT_MS,
    };
  }
  await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST', headers: { Cookie: cookie, Origin: baseUrl } });

  let commit = 'unknown';
  try { commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* not a checkout */ }
  const out = {
    label, measuredAt: new Date().toISOString(), measuredAtBangkok: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Bangkok' }),
    acceptance: 'AC-73 / TEST-73: p95 <= 1000 ms at 100 tickets and 20 concurrent requests, after warm-up',
    environment: {
      note: 'local: the server and PostgreSQL run on the same machine; this is not a measurement of the deployed service',
      commit, node: process.version, os: `${os.type()} ${os.release()} ${os.arch()}`, cpu: os.cpus()[0]?.model, cpuCount: os.cpus().length,
      memoryGB: round(os.totalmem() / 1024 ** 3), postgres: dbVersion, database: dbName, serverMode: 'as started by the caller (NODE_ENV recorded by the caller)',
    },
    tool: 'server/scripts/measure-latency.js (Node fetch, 1 session cookie, no external load tool)',
    setup: { ticketsOfMeasuredCustomer: TICKETS, concurrentRequests: CONCURRENCY, warmupPerEndpoint: WARMUP, measuredPerEndpoint: CONCURRENCY * WAVES },
    results,
    verdict: Object.values(results).every((r) => r.passP95) ? 'PASS' : 'FAIL',
  };
  mkdirSync(new URL('../../docs/evidence/', import.meta.url), { recursive: true });
  writeFileSync(new URL(`../../docs/evidence/${label}.json`, import.meta.url), JSON.stringify(out, null, 2) + '\n');
  const lines = [
    `Label: ${label}`, `Measured at: ${out.measuredAtBangkok} (Asia/Bangkok)`, `Acceptance: ${out.acceptance}`,
    `Commit: ${commit}`, `Environment: ${out.environment.os}; ${out.environment.cpu} x${out.environment.cpuCount}; ${out.environment.memoryGB} GB; Node ${process.version}; PostgreSQL ${dbVersion}`,
    `Note: ${out.environment.note}`, `Tool: ${out.tool}`,
    `Setup: ${TICKETS} tickets for the measured Customer; ${CONCURRENCY} concurrent requests; ${WARMUP} warm-up requests per endpoint; ${CONCURRENCY * WAVES} measured requests per endpoint`, '',
    ...Object.entries(results).map(([path, r]) => `${path}: samples ${r.samples}, rows ${r.rowsReturned}, min ${r.minMs} ms, mean ${r.meanMs} ms, p50 ${r.p50Ms} ms, p95 ${r.p95Ms} ms, p99 ${r.p99Ms} ms, max ${r.maxMs} ms -> p95 <= ${LIMIT_MS} ms: ${r.passP95 ? 'PASS' : 'FAIL'}`),
    '', `Verdict: ${out.verdict}`,
  ];
  writeFileSync(new URL(`../../docs/evidence/${label}.txt`, import.meta.url), lines.join('\n') + '\n');
  console.log(lines.join('\n'));
  process.exitCode = out.verdict === 'PASS' ? 0 : 1;
}

main().catch((error) => { console.error('Measurement failed:', error.message); process.exit(1); });
