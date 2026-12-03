import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import request from 'supertest';
import { seedIds } from '../../database/seed/seedData.js';
import { closeTestPool, createTestApp, loginAs, resetAndSeed } from './helpers/index.js';
import { dbState, insertEntry } from './helpers/queueFixtures.js';

// F-08 v0.3: created_at-based counts of current statuses, not transitions in the period.
let pool;
let app;
beforeEach(async () => { pool = await resetAndSeed(); app = createTestApp({ pool }); });
afterAll(closeTestPool);
const absent = '00000000-0000-4000-8000-000000000000';
const zeros = { joined: 0, waiting: 0, called: 0, completed: 0, cancelled: 0, noShow: 0 };
const login = email => loginAs(email, { app });
const summary = (cookie, queueId = seedIds.queue, query = '') => {
  const r = request(app).get(`/api/queues/${queueId}/summary${query}`);
  return cookie ? r.set('Cookie', cookie) : r;
};
function error(response, status, code) {
  expect(response.status).toBe(status);
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } });
}
async function entry({ customer, ticketNo = customer, status = 'COMPLETED',
  createdAt = '2026-11-02T10:00:00Z', queueId = seedIds.queue }) {
  const row = await insertEntry(pool, { customer, ticketNo, status: 'COMPLETED', queueId });
  await pool.query(`UPDATE queue_entries SET created_at=$2::timestamptz, status=$3,
    called_at=CASE WHEN $3 IN ('CALLED','COMPLETED','NO_SHOW') THEN '2026-12-01T10:00:00Z'::timestamptz END,
    completed_at=CASE WHEN $3='COMPLETED' THEN '2026-12-01T10:01:00Z'::timestamptz END WHERE id=$1`,
  [row.id, createdAt, status]);
  return row.id;
}
async function allStatuses() {
  const statuses = ['WAITING', 'WAITING', 'CALLED', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];
  for (let i = 0; i < statuses.length; i++) await entry({ customer: i + 1, status: statuses[i] });
  await entry({ customer: 9, queueId: seedIds.barQueue });
}
// Independent grouped DB oracle, unlike the endpoint's proposed filtered aggregates.
async function dbTotals(from = null, to = null) {
  const { rows } = await pool.query(`SELECT status, count(*)::int AS n FROM queue_entries
    WHERE queue_id=$1 AND ($2::timestamptz IS NULL OR created_at >= $2::timestamptz)
    AND ($3::timestamptz IS NULL OR created_at < $3::timestamptz) GROUP BY status`, [seedIds.queue, from, to]);
  const result = { ...zeros };
  const key = { WAITING: 'waiting', CALLED: 'called', COMPLETED: 'completed', CANCELLED: 'cancelled', NO_SHOW: 'noShow' };
  for (const row of rows) { result[key[row.status]] = row.n; result.joined += row.n; }
  return result;
}

describe('F-08 totals and half-open created_at range', () => {
  test('TEST-60 / AC-60: six exact integer totals match all five DB statuses, not event count or another queue', async () => {
    await allStatuses();
    const response = await summary(await login('host1@dineq.test'));
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { queueId: seedIds.queue, from: null, to: null,
      totals: { joined: 8, waiting: 2, called: 1, completed: 3, cancelled: 1, noShow: 1 } } });
    expect(response.body.data.totals).toEqual(await dbTotals());
    expect(Object.values(response.body.data.totals).every(Number.isInteger)).toBe(true);
    expect(JSON.stringify(response.body)).not.toMatch(/customer|email|actor|ticketNo|tableId/i);
  });

  test('TEST-61 / AC-61: from inclusive, to exclusive, one-sided bounds, offsets and original query echoes', async () => {
    await entry({ customer: 1, createdAt: '2026-11-02T09:59:59.999999Z' });
    await entry({ customer: 2, createdAt: '2026-11-02T10:00:00Z', status: 'WAITING' });
    await entry({ customer: 3, createdAt: '2026-11-02T11:00:00Z', status: 'CANCELLED' });
    const cookie = await login('host1@dineq.test');
    for (const [from, to] of [
      ['2026-11-02T10:00:00Z', '2026-11-02T11:00:00Z'],
      ['2026-11-02T17:00:00+07:00', '2026-11-02T18:00:00+07:00'],
      ['2026-11-02T10:00:00Z', null], [null, '2026-11-02T10:00:00Z'],
      ['2026-11-02T10:00:00Z', '2026-11-02T10:00:00Z'],
    ]) {
      const query = new URLSearchParams();
      if (from) query.set('from', from);
      if (to) query.set('to', to);
      const r = await summary(cookie, seedIds.queue, `?${query}`);
      expect(r.status).toBe(200);
      expect(r.body).toEqual({ data: { queueId: seedIds.queue, from, to, totals: await dbTotals(from, to) } });
    }
  });

  test('TEST-61 / AC-61: microsecond SQL boundaries keep fractions; terminal timestamps outside the range do not exclude joined tickets', async () => {
    await entry({ customer: 1, createdAt: '2026-11-02T10:00:00.000100Z' });
    await entry({ customer: 2, createdAt: '2026-11-02T10:00:00.000500Z' });
    await entry({ customer: 3, createdAt: '2026-11-02T10:00:00.000900Z' });
    const from = '2026-11-02T10:00:00.000100Z';
    const to = '2026-11-02T10:00:00.000900Z';
    const r = await summary(await login('host1@dineq.test'), seedIds.queue, `?from=${from}&to=${to}`);
    expect(r.status).toBe(200);
    expect(r.body.data).toEqual({ queueId: seedIds.queue, from, to, totals: { ...zeros, joined: 2, completed: 2 } });
    expect(r.body.data.totals).toEqual(await dbTotals(from, to));
  });

  test.each(['status=WAITING', 'status=DONE', 'status=', 'status=WAITING&status=CALLED', 'foo=1'])
  ('TEST-61 / AC-61: unknown query %s is ignored with 200 and identical totals', async query => {
    await allStatuses();
    const cookie = await login('host1@dineq.test');
    const bounds = 'from=2026-11-02T00:00:00Z&to=2026-11-03T00:00:00Z';
    const plain = await summary(cookie, seedIds.queue, `?${bounds}`);
    expect(plain.status).toBe(200);
    const extra = await summary(cookie, seedIds.queue, `?${bounds}&${query}`);
    expect(extra.status).toBe(200);
    expect(extra.body).toEqual(plain.body);
  });

  test('TEST-62 / AC-62: empty and filtered-empty queues have six zeros; CLOSED remains readable', async () => {
    const cookie = await login('host1@dineq.test');
    const empty = await summary(cookie);
    expect(empty.status).toBe(200);
    expect(empty.body).toEqual({ data: { queueId: seedIds.queue, from: null, to: null, totals: zeros } });
    await allStatuses();
    await pool.query("UPDATE service_queues SET status='CLOSED' WHERE id=$1", [seedIds.queue]);
    const filtered = await summary(cookie, seedIds.queue, '?from=2099-01-01T00:00:00Z');
    expect(filtered.status).toBe(200);
    expect(filtered.body.data.totals).toEqual(zeros);
    expect((await summary(cookie)).body.data.totals.joined).toBe(8);
  });
});

describe('F-08 validation and permission precedence', () => {
  test.each([
    'from=', 'to=', 'from=yesterday', 'to=tomorrow', 'from=2026-11-02',
    'from=2026-11-02T10:00:00', 'from=2026-02-30T10:00:00Z',
    'from=2026-11-02T25:00:00Z', 'to=2026-11-02T10:00:00%2B25:00',
    'from=2026-11-03T00:00:00Z&to=2026-11-02T00:00:00Z',
    'from=2026-11-02T10:00:00.000900Z&to=2026-11-02T10:00:00.000100Z',
    'from=2026-11-02T10:00:00.0000009Z&to=2026-11-02T10:00:00.0000001Z',
    'from=2026-11-02T00:00:00Z&from=2026-11-03T00:00:00Z',
    'to=2026-11-02T00:00:00Z&to=2026-11-03T00:00:00Z',
    'status=DONE&from=bad',
  ])('TEST-63 / AC-63: invalid range %s returns 400 with no data/write', async query => {
    await allStatuses();
    const cookie = await login('host1@dineq.test');
    const before = await dbState(pool);
    error(await summary(cookie, seedIds.queue, `?${query}`), 400, 'VALIDATION_ERROR');
    expect(await dbState(pool)).toBe(before);
  });

  test('TEST-63 / AC-63: Session and Host role precede malformed UUID, missing resource and query validation', async () => {
    for (const queue of [seedIds.queue, 'not-a-uuid', absent]) {
      error(await summary(null, queue, '?from=bad&status=DONE'), 401, 'UNAUTHENTICATED');
    }
    const customer = await login('customer01@dineq.test');
    for (const queue of [seedIds.queue, 'not-a-uuid', absent]) {
      error(await summary(customer, queue, '?from=bad&status=DONE'), 403, 'FORBIDDEN');
    }
  });

  test('TEST-63 / AC-63: UUID then queue existence precede assignment and invalid filters', async () => {
    for (const host of ['host1@dineq.test', 'host2@dineq.test']) {
      const cookie = await login(host);
      error(await summary(cookie, 'not-a-uuid', '?from=bad'), 400, 'VALIDATION_ERROR');
      error(await summary(cookie, absent, '?from=bad'), 404, 'NOT_FOUND');
    }
  });

  test('TEST-63 / AC-63: unassigned/cross-queue Hosts get 403 before filters; assigned bar Host sees only its totals', async () => {
    await allStatuses();
    const before = await dbState(pool);
    for (const host of ['host2@dineq.test', 'host3@dineq.test']) {
      const cookie = await login(host);
      for (const query of ['', '?from=bad', '?status=DONE']) error(await summary(cookie, seedIds.queue, query), 403, 'FORBIDDEN');
    }
    error(await summary(await login('host1@dineq.test'), seedIds.barQueue), 403, 'FORBIDDEN');
    const bar = await summary(await login('host3@dineq.test'), seedIds.barQueue);
    expect(bar.status).toBe(200);
    expect(bar.body.data.totals).toEqual({ ...zeros, joined: 1, completed: 1 });
    expect(await dbState(pool)).toBe(before);
  });

  test('TEST-63 / AC-63: revoked assignment is rejected and an inactive Host session is unauthenticated', async () => {
    const cookie = await login('host1@dineq.test');
    await pool.query('DELETE FROM queue_operator_assignments WHERE queue_id=$1', [seedIds.queue]);
    error(await summary(cookie, seedIds.queue, '?from=bad'), 403, 'FORBIDDEN');
    await pool.query("UPDATE users SET is_active=false WHERE email='host1@dineq.test'");
    error(await summary(cookie, seedIds.queue, '?from=bad'), 401, 'UNAUTHENTICATED');
  });

  test('TEST-60 / AC-60: successful summary reads do not change entries, events, counters or dining tables', async () => {
    await allStatuses();
    const cookie = await login('host1@dineq.test');
    const before = await dbState(pool);
    const tables = (await pool.query('SELECT * FROM dining_tables ORDER BY id')).rows;
    expect((await summary(cookie)).status).toBe(200);
    expect(await dbState(pool)).toBe(before);
    expect((await pool.query('SELECT * FROM dining_tables ORDER BY id')).rows).toEqual(tables);
  });
});
