import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import request from 'supertest';
import { seedIds } from '../../database/seed/seedData.js';
import { applyDemoPrep, planDemoPrep, verifyDemoPrep } from '../../database/seed/demoPrep.js';
import { closeTestPool, createTestApp, loginAs, resetAndSeed } from './helpers/index.js';
import { insertEntry } from './helpers/queueFixtures.js';

// FINAL-05 / #136 supplemental safety tests (no new acceptance criteria): the insert-only
// demo data preparation of docs/final-delivery/demo-data-preparation.md, on the TEST database only.
const HASH = '$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHRzYWx0$aGFzaGhhc2hoYXNoaGFzaGhhc2hoYXNoaGFzaGhhc2g';
const SECRET = 'Sentinel-Password-For-Demo-Prep-Test-1';
let pool;
beforeEach(async () => { pool = await resetAndSeed(); await productionBaseline(); });
afterAll(closeTestPool);

// The Sprint 2 production baseline: no Bar counter, no host3, no tables.
async function productionBaseline() {
  await pool.query('DELETE FROM dining_tables');
  await pool.query('DELETE FROM queue_operator_assignments WHERE queue_id = $1', [seedIds.barQueue]);
  await pool.query('DELETE FROM service_queues WHERE id = $1', [seedIds.barQueue]);
  await pool.query("DELETE FROM users WHERE email = 'host3@dineq.test'");
}
async function withClient(fn) {
  const client = await pool.connect();
  try { return await fn(client); } finally { client.release(); }
}
const plan = () => withClient(client => planDemoPrep(client));
const apply = (options = { passwordHash: HASH }) => withClient(client => applyDemoPrep(client, options));
const rows = async sql => (await pool.query(sql)).rows;
const counts = async () => {
  const out = {};
  for (const name of ['users', 'restaurants', 'service_queues', 'queue_operator_assignments', 'dining_tables',
    'queue_entries', 'queue_events']) {
    out[name] = Number((await pool.query(`SELECT count(*) AS n FROM ${name}`)).rows[0].n);
  }
  return out;
};
const everything = async () => ({
  users: await rows('SELECT * FROM users ORDER BY email'),
  queues: await rows('SELECT * FROM service_queues ORDER BY id'),
  entries: await rows('SELECT * FROM queue_entries ORDER BY id'),
  events: await rows('SELECT * FROM queue_events ORDER BY id'),
  assignments: await rows('SELECT * FROM queue_operator_assignments ORDER BY queue_id, host_user_id'),
  restaurants: await rows('SELECT * FROM restaurants ORDER BY id'),
});
async function expectConflict(code, options) {
  const before = await counts();
  await expect(apply(options)).rejects.toMatchObject({
    name: 'DemoPrepConflictError', conflicts: expect.arrayContaining([expect.objectContaining({ code })]),
  });
  expect(await counts()).toEqual(before);
}

describe('TEST-DEMO-01: dry-run plan', () => {
  test('lists exactly the five rows of the contract and writes nothing', async () => {
    const before = await everything();
    const result = await plan();
    expect(result.conflicts).toEqual([]);
    expect(result.inserts.map(item => item.kind).sort()).toEqual(
      ['assignment', 'queue', 'table', 'table', 'user']);
    expect(await everything()).toEqual(before);
    expect(await rows("SELECT 1 FROM users WHERE email = 'host3@dineq.test'")).toHaveLength(0);
    expect(await rows('SELECT 1 FROM dining_tables')).toHaveLength(0);
  });
});

describe('TEST-DEMO-02: apply', () => {
  test('inserts exactly the contract rows and verification reports all PASS', async () => {
    const before = await counts();
    const result = await apply();
    expect(result.inserted).toHaveLength(5);
    expect(await counts()).toEqual({ ...before, users: before.users + 1, service_queues: before.service_queues + 1,
      queue_operator_assignments: before.queue_operator_assignments + 1, dining_tables: before.dining_tables + 2 });
    const bar = (await rows(`SELECT * FROM service_queues WHERE id = '${seedIds.barQueue}'`))[0];
    expect(bar).toMatchObject({ name: 'Bar counter', status: 'OPEN', restaurant_id: seedIds.restaurant, next_ticket_no: 1 });
    const tables = await rows('SELECT id, queue_id, label, capacity, status, occupied_entry_id FROM dining_tables ORDER BY label');
    expect(tables).toEqual([
      { id: seedIds.table4, queue_id: seedIds.queue, label: 'T1', capacity: 4, status: 'AVAILABLE', occupied_entry_id: null },
      { id: seedIds.table10, queue_id: seedIds.queue, label: 'T2', capacity: 10, status: 'AVAILABLE', occupied_entry_id: null },
    ]);
    const host3 = (await rows("SELECT role, is_active, password_hash FROM users WHERE email = 'host3@dineq.test'"))[0];
    expect(host3).toMatchObject({ role: 'HOST', is_active: true, password_hash: HASH });
    const checks = await withClient(client => verifyDemoPrep(client));
    expect(checks.length).toBeGreaterThanOrEqual(4);
    expect(checks.every(check => check.ok === true)).toBe(true);
  });
});

describe('TEST-DEMO-03: idempotent', () => {
  test('a second apply inserts nothing and reports already prepared', async () => {
    await apply();
    const before = await everything();
    const second = await apply();
    expect(second.inserted).toEqual([]);
    expect(second.present.length).toBe(5);
    expect(await everything()).toEqual(before);
  });
});

describe('TEST-DEMO-04: existing data is untouched', () => {
  test('users, hashes, queues, counters, tickets and events are identical before and after', async () => {
    await insertEntry(pool, { customer: 1, ticketNo: 1, status: 'WAITING' });
    await insertEntry(pool, { customer: 2, ticketNo: 2, status: 'COMPLETED' });
    await pool.query("UPDATE service_queues SET status = 'CLOSED' WHERE id = $1", [seedIds.queue]);
    const before = await everything();
    await apply();
    const after = await everything();
    expect(after.entries).toEqual(before.entries);
    expect(after.events).toEqual(before.events);
    expect(after.restaurants).toEqual(before.restaurants);
    for (const user of before.users) expect(after.users).toContainEqual(user);
    for (const queue of before.queues) expect(after.queues).toContainEqual(queue);
    for (const link of before.assignments) expect(after.assignments).toContainEqual(link);
    expect(after.queues.find(queue => queue.id === seedIds.queue)).toMatchObject({ status: 'CLOSED', next_ticket_no: 3, max_party_size: 10 });
  });

  test('an existing host3 keeps its password hash', async () => {
    await pool.query(`INSERT INTO users (email, password_hash, role) VALUES ('host3@dineq.test', 'existing-hash', 'HOST')`);
    await apply({});
    const host3 = (await rows("SELECT password_hash FROM users WHERE email = 'host3@dineq.test'"))[0];
    expect(host3.password_hash).toBe('existing-hash');
  });
});

describe('TEST-DEMO-05: conflict stop writes nothing', () => {
  test('C1 main queue missing', async () => {
    await pool.query('DELETE FROM queue_operator_assignments');
    await pool.query('DELETE FROM service_queues');
    await expectConflict('C1');
  });
  test('C2 host3 exists with another role', async () => {
    await pool.query(`INSERT INTO users (email, password_hash, role) VALUES ('host3@dineq.test', 'x', 'CUSTOMER')`);
    await expectConflict('C2');
  });
  test('C3 Bar counter id exists with another name', async () => {
    await pool.query(`INSERT INTO service_queues (id, restaurant_id, status, name) VALUES ($1, $2, 'OPEN', 'Patio')`,
      [seedIds.barQueue, seedIds.restaurant]);
    await expectConflict('C3');
  });
  test('C3 the name Bar counter is used by another queue id', async () => {
    await pool.query(`INSERT INTO service_queues (restaurant_id, status, name) VALUES ($1, 'OPEN', 'Bar counter')`,
      [seedIds.restaurant]);
    await expectConflict('C3');
  });
  test('C4 table id exists with another label', async () => {
    await pool.query(`INSERT INTO dining_tables (id, queue_id, label, capacity) VALUES ($1, $2, 'Window', 4)`,
      [seedIds.table4, seedIds.queue]);
    await expectConflict('C4');
  });
  test('C5 label T1 used under another id', async () => {
    await pool.query(`INSERT INTO dining_tables (queue_id, label, capacity) VALUES ($1, 'T1', 2)`, [seedIds.queue]);
    await expectConflict('C5');
  });
  test('C6 password missing while host3 must be created', async () => {
    await expectConflict('C6', {});
  });
  test('C6 placeholder password hash is rejected too', async () => {
    await expectConflict('C6', { passwordHash: 'REPLACE_WITH_A_LOCAL_DEMO_PASSWORD' });
  });
  test('C7 schema without dining_tables', async () => {
    await pool.query('ALTER TABLE dining_tables RENAME TO dining_tables_hidden');
    try {
      await expect(apply()).rejects.toMatchObject({
        name: 'DemoPrepConflictError', conflicts: expect.arrayContaining([expect.objectContaining({ code: 'C7' })]),
      });
      expect(await rows("SELECT 1 FROM users WHERE email = 'host3@dineq.test'")).toHaveLength(0);
      expect(await rows(`SELECT 1 FROM service_queues WHERE id = '${seedIds.barQueue}'`)).toHaveLength(0);
    } finally {
      await pool.query('ALTER TABLE dining_tables_hidden RENAME TO dining_tables');
    }
  });
  test('matching present rows are not conflicts', async () => {
    await pool.query(`INSERT INTO dining_tables (id, queue_id, label, capacity) VALUES ($1, $2, 'T1', 4)`,
      [seedIds.table4, seedIds.queue]);
    const result = await apply();
    expect(result.inserted).toHaveLength(4);
    expect(result.present).toHaveLength(1);
  });
});

describe('TEST-DEMO-06: live occupancy is never altered', () => {
  test('re-running after a table is occupied keeps the occupancy', async () => {
    await apply();
    const entry = await insertEntry(pool, { customer: 3, ticketNo: 1, status: 'CALLED', partySize: 2 });
    const app = createTestApp({ pool });
    const cookie = await loginAs('host1@dineq.test', { app });
    const seated = await request(app).post(`/api/entries/${entry.id}/seat`).set('Cookie', cookie)
      .send({ tableId: seedIds.table4 });
    expect(seated.status).toBe(200);
    const before = (await rows(`SELECT * FROM dining_tables WHERE id = '${seedIds.table4}'`))[0];
    expect(before.status).toBe('OCCUPIED');
    const again = await apply();
    expect(again.inserted).toEqual([]);
    expect((await rows(`SELECT * FROM dining_tables WHERE id = '${seedIds.table4}'`))[0]).toEqual(before);
  });
});

describe('TEST-DEMO-07: rollback', () => {
  test('a failure on the last insert leaves nothing written', async () => {
    await pool.query(`CREATE FUNCTION demo_prep_fail() RETURNS trigger LANGUAGE plpgsql AS
      $$ BEGIN IF NEW.label = 'T2' THEN RAISE EXCEPTION 'simulated failure'; END IF; RETURN NEW; END $$`);
    await pool.query(`CREATE TRIGGER demo_prep_fail BEFORE INSERT ON dining_tables
      FOR EACH ROW EXECUTE FUNCTION demo_prep_fail()`);
    try {
      const before = await everything();
      await expect(apply()).rejects.toThrow(/simulated failure/);
      expect(await everything()).toEqual(before);
      expect(await rows("SELECT 1 FROM users WHERE email = 'host3@dineq.test'")).toHaveLength(0);
    } finally {
      await pool.query('DROP TRIGGER demo_prep_fail ON dining_tables');
      await pool.query('DROP FUNCTION demo_prep_fail()');
    }
  });
});

describe('TEST-DEMO-08: command line', () => {
  const script = fileURLToPath(new URL('../../database/seed/demo-prep.js', import.meta.url));
  const run = (args, env = {}) => spawnSync(process.execPath, [script, ...args], {
    encoding: 'utf8', env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL, ...env },
  });

  test('default is a dry-run that writes nothing', async () => {
    const before = await everything();
    const result = run([], { DEMO_HOST_PASSWORD: SECRET });
    expect(result.status).toBe(0);
    expect(`${result.stdout}${result.stderr}`).toMatch(/dry-run/i);
    expect(await everything()).toEqual(before);
  });

  test('--apply writes the rows and prints neither the password, its hash nor the connection string', async () => {
    const result = run(['--apply'], { DEMO_HOST_PASSWORD: SECRET });
    const output = `${result.stdout}${result.stderr}`;
    expect(result.status).toBe(0);
    expect(output).toMatch(/applied/i);
    expect(output).not.toContain(SECRET);
    expect(output).not.toContain('$argon2');
    expect(output).not.toContain(process.env.TEST_DATABASE_URL);
    expect(output).not.toContain(new URL(process.env.TEST_DATABASE_URL).password || '\u0000');
    const host3 = (await rows("SELECT password_hash FROM users WHERE email = 'host3@dineq.test'"))[0];
    expect(host3.password_hash.startsWith('$argon2id$')).toBe(true);
    expect(await rows('SELECT 1 FROM dining_tables')).toHaveLength(2);
  });

  test('a conflict makes the command exit non-zero without writing', async () => {
    await pool.query(`INSERT INTO users (email, password_hash, role) VALUES ('host3@dineq.test', 'x', 'CUSTOMER')`);
    const before = await everything();
    const result = run(['--apply'], { DEMO_HOST_PASSWORD: SECRET });
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}${result.stderr}`).toContain('C2');
    expect(await everything()).toEqual(before);
  });
});
