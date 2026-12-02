import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import request from 'supertest';
import { seedIds } from '../../database/seed/seedData.js';
import { closeTestPool, createTestApp, loginAs, resetAndSeed } from './helpers/index.js';
import { customerEmail, dbState, insertEntry } from './helpers/queueFixtures.js';

// F-07b Host queue history and ticket event history:
// docs/sprints/sprint-3/F-07-history.md section 2 and the v0.5 Final implementation clarification
// (AC-58 / AC-59), summarised in docs/system-sds.md C.10.
//   GET /api/queues/:queueId/history?status&from&to  -> assigned HOST only, F-07a filters/order
//   GET /api/entries/:entryId/events                -> owner CUSTOMER or assigned HOST, read-only
// Seed: host1 is assigned to the main queue, host3 to the bar queue, host2 to no queue.

let pool;
let app;

beforeEach(async () => {
  pool = await resetAndSeed();
  app = createTestApp({ pool });
});
afterAll(closeTestPool);

const HOST1 = 'host1@dineq.test';
const HOST2 = 'host2@dineq.test';
const HOST3 = 'host3@dineq.test';
const ABSENT_ID = '00000000-0000-4000-8000-000000000000';
const TICKET_KEYS = ['calledAt', 'completedAt', 'createdAt', 'id', 'partySize', 'queueId', 'status', 'ticketNo'];
const EVENT_KEYS = ['eventType', 'fromStatus', 'occurredAt', 'toStatus'];

const login = (email) => loginAs(email, { app });
const withCookie = (r, cookie) => (cookie ? r.set('Cookie', cookie) : r);
const history = (cookie, queueId = seedIds.queue, query = '') =>
  withCookie(request(app).get(`/api/queues/${queueId}/history${query}`), cookie);
const events = (cookie, entryId) => withCookie(request(app).get(`/api/entries/${entryId}/events`), cookie);
const ids = (response) => response.body.data.map(t => t.id);

function expectError(response, status, code) {
  expect(response.status).toBe(status);
  expect(response.body).toEqual({ error: { code, message: expect.any(String) } });
}

// SQL fixture in the style of F-07a: insert a COMPLETED entry (never active, so the one-active and
// one-CALLED indexes do not interfere), then rewrite it in one UPDATE to its final status and fixed
// whole-millisecond timestamps. Event rows are irrelevant for the history list.
async function ticket({ queueId = seedIds.queue, customer, ticketNo, status, createdAt }) {
  const entry = await insertEntry(pool, { queueId, customer, ticketNo, status: 'COMPLETED' });
  const calledAt = ['CALLED', 'COMPLETED', 'NO_SHOW'].includes(status) ? '2026-12-31T00:00:00Z' : null;
  const completedAt = status === 'COMPLETED' ? '2026-12-31T00:00:01Z' : null;
  await pool.query(
    'UPDATE queue_entries SET status = $5, created_at = $2, called_at = $3, completed_at = $4 WHERE id = $1',
    [entry.id, createdAt, calledAt, completedAt, status]);
  return entry.id;
}

// One ticket of every status in the main queue (different Customers), plus one ticket in the bar queue.
async function mainQueueTickets() {
  const t = {};
  t.waiting = await ticket({ customer: 1, ticketNo: 1, status: 'WAITING', createdAt: '2026-11-01T10:00:00.000Z' });
  t.called = await ticket({ customer: 2, ticketNo: 2, status: 'CALLED', createdAt: '2026-11-02T10:00:00.000Z' });
  t.completed = await ticket({ customer: 3, ticketNo: 3, status: 'COMPLETED', createdAt: '2026-11-03T10:00:00.000Z' });
  t.cancelled = await ticket({ customer: 4, ticketNo: 4, status: 'CANCELLED', createdAt: '2026-11-04T10:00:00.000Z' });
  t.noShow = await ticket({ customer: 5, ticketNo: 5, status: 'NO_SHOW', createdAt: '2026-11-05T10:00:00.000Z' });
  t.otherQueue = await ticket({ queueId: seedIds.barQueue, customer: 6, ticketNo: 1, status: 'WAITING',
    createdAt: '2026-11-03T12:00:00.000Z' });
  return t;
}

// ---------------------------------------------------------------------------------------------
// AC-58 / TEST-58: Host queue history
// ---------------------------------------------------------------------------------------------

describe('F-07b AC-58: assigned Host reads the history of the queue', () => {
  test('TEST-58 / AC-58: every status of this queue only, newest first, exact Ticket keys and no personal data', async () => {
    const t = await mainQueueTickets();
    const response = await history(await login(HOST1));
    expect(response.status).toBe(200);
    expect(ids(response)).toEqual([t.noShow, t.cancelled, t.completed, t.called, t.waiting]);
    expect(response.body.data.map(x => x.status)).toEqual(['NO_SHOW', 'CANCELLED', 'COMPLETED', 'CALLED', 'WAITING']);
    for (const item of response.body.data) {
      expect(Object.keys(item).sort()).toEqual(TICKET_KEYS);
      expect(item.queueId).toBe(seedIds.queue);
    }
    const body = JSON.stringify(response.body);
    expect(body).not.toContain(t.otherQueue);
    expect(body).not.toMatch(/@dineq\.test|customerId|email|actor|tableId|table_id/i);
  });

  test('TEST-58 / AC-58: each status filter returns only that status of the queue', async () => {
    const t = await mainQueueTickets();
    const cookie = await login(HOST1);
    expect(ids(await history(cookie, seedIds.queue, '?status=WAITING'))).toEqual([t.waiting]);
    expect(ids(await history(cookie, seedIds.queue, '?status=CALLED'))).toEqual([t.called]);
    expect(ids(await history(cookie, seedIds.queue, '?status=COMPLETED'))).toEqual([t.completed]);
    expect(ids(await history(cookie, seedIds.queue, '?status=CANCELLED'))).toEqual([t.cancelled]);
    expect(ids(await history(cookie, seedIds.queue, '?status=NO_SHOW'))).toEqual([t.noShow]);
    // Unknown parameters are ignored, as in F-07a.
    expect(ids(await history(cookie, seedIds.queue, '?foo=1'))).toEqual(
      [t.noShow, t.cancelled, t.completed, t.called, t.waiting]);
  });

  test('TEST-58 / AC-58: from is inclusive, to is exclusive, offsets are the same instant, status and range combine with AND', async () => {
    const t = await mainQueueTickets();
    const cookie = await login(HOST1);
    expect(ids(await history(cookie, seedIds.queue, '?from=2026-11-04T10:00:00.000Z'))).toEqual([t.noShow, t.cancelled]);
    expect(ids(await history(cookie, seedIds.queue, '?to=2026-11-02T10:00:00.000Z'))).toEqual([t.waiting]);
    expect(ids(await history(cookie, seedIds.queue, '?from=2026-11-02T10:00:00.000Z&to=2026-11-04T10:00:00.000Z')))
      .toEqual([t.completed, t.called]);
    // 17:00+07:00 is 10:00Z.
    const from = encodeURIComponent('2026-11-02T17:00:00+07:00');
    const to = encodeURIComponent('2026-11-04T17:00:00+07:00');
    expect(ids(await history(cookie, seedIds.queue, `?from=${from}&to=${to}`))).toEqual([t.completed, t.called]);
    expect(ids(await history(cookie, seedIds.queue, '?status=CANCELLED&from=2026-11-02T00:00:00Z'))).toEqual([t.cancelled]);
    expect(ids(await history(cookie, seedIds.queue, '?status=CANCELLED&to=2026-11-02T00:00:00Z'))).toEqual([]);
    // from equal to to is an empty half-open range, not an error.
    const same = await history(cookie, seedIds.queue, '?from=2026-11-03T10:00:00.000Z&to=2026-11-03T10:00:00.000Z');
    expect(same.status).toBe(200);
    expect(same.body).toEqual({ data: [] });
  });

  test('TEST-58 / AC-58: deterministic order created_at DESC, ticket_no DESC, id', async () => {
    const a = await ticket({ customer: 1, ticketNo: 1, status: 'CANCELLED', createdAt: '2026-11-01T10:00:00.000Z' });
    const b = await ticket({ customer: 2, ticketNo: 2, status: 'CANCELLED', createdAt: '2026-11-02T10:00:00.000Z' });
    const c = await ticket({ customer: 3, ticketNo: 3, status: 'COMPLETED', createdAt: '2026-11-02T10:00:00.000Z' });
    const d = await ticket({ customer: 4, ticketNo: 4, status: 'WAITING', createdAt: '2026-11-02T10:00:00.000Z' });
    const cookie = await login(HOST1);
    const first = ids(await history(cookie));
    expect(first).toEqual([d, c, b, a]);
    expect(ids(await history(cookie))).toEqual(first);
  });

  test('TEST-58 / AC-58: an empty queue and a filter that matches nothing return data []', async () => {
    const cookie = await login(HOST1);
    const empty = await history(cookie);
    expect(empty.status).toBe(200);
    expect(empty.body).toEqual({ data: [] });
    await mainQueueTickets();
    const none = await history(cookie, seedIds.queue, '?status=NO_SHOW&from=2030-01-01T00:00:00Z');
    expect(none.status).toBe(200);
    expect(none.body).toEqual({ data: [] });
  });

  test('TEST-58 / AC-58: a CLOSED queue stays readable by its assigned Host', async () => {
    const t = await mainQueueTickets();
    await pool.query("UPDATE service_queues SET status = 'CLOSED' WHERE id = $1", [seedIds.queue]);
    const response = await history(await login(HOST1));
    expect(response.status).toBe(200);
    expect(ids(response)).toEqual([t.noShow, t.cancelled, t.completed, t.called, t.waiting]);
  });

  test('TEST-58 / AC-58: the history read is read-only', async () => {
    await mainQueueTickets();
    const cookie = await login(HOST1);
    const before = await dbState(pool);
    expect((await history(cookie, seedIds.queue, '?status=WAITING')).status).toBe(200);
    expect(await dbState(pool)).toBe(before);
  });
});

describe('F-07b AC-58: invalid filters use the F-07a rules', () => {
  test.each([
    ['unknown status', '?status=DONE'],
    ['empty status', '?status='],
    ['repeated status', '?status=WAITING&status=CALLED'],
    ['lower-case status', '?status=waiting'],
    ['from not a date', '?from=yesterday'],
    ['from without timezone', '?from=2026-11-28T10:00:00'],
    ['date only', '?from=2026-11-28'],
    ['to not a date', '?to=tomorrow'],
    ['impossible calendar date', '?from=2026-13-45T10:00:00Z'],
    ['repeated from', '?from=2026-11-01T00:00:00Z&from=2026-11-02T00:00:00Z'],
    ['empty to', '?to='],
    ['from after to', '?from=2026-11-03T00:00:00Z&to=2026-11-02T00:00:00Z'],
    ['from after to within the same millisecond', '?from=2026-11-02T10:00:00.000900Z&to=2026-11-02T10:00:00.000100Z'],
    ['from after to within the same microsecond', '?from=2026-11-02T10:00:00.0000009Z&to=2026-11-02T10:00:00.0000001Z'],
  ])('TEST-58 / AC-58: %s is 400 VALIDATION_ERROR with no ticket data and no DB change', async (_label, query) => {
    await mainQueueTickets();
    const cookie = await login(HOST1);
    const before = await dbState(pool);
    const response = await history(cookie, seedIds.queue, query);
    expectError(response, 400, 'VALIDATION_ERROR');
    expect(JSON.stringify(response.body)).not.toMatch(/ticketNo|partySize/);
    expect(await dbState(pool)).toBe(before);
  });

  test.each([
    ['microseconds in order', '?from=2026-11-02T10:00:00.000100Z&to=2026-11-02T10:00:00.000900Z'],
    ['identical fractions', '?from=2026-11-02T10:00:00.000500Z&to=2026-11-02T10:00:00.000500Z'],
    ['fraction written with a different number of digits', '?from=2026-11-02T10:00:00.5Z&to=2026-11-02T10:00:00.500000Z'],
  ])('TEST-58 / AC-58: from not after to (%s) is accepted', async (_label, query) => {
    await mainQueueTickets();
    const response = await history(await login(HOST1), seedIds.queue, query);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [] });
  });
});

describe('F-07b AC-58: authentication, role, resource and assignment precede the query', () => {
  test('TEST-58 / AC-58: anonymous is 401 even with a malformed id or filter', async () => {
    await mainQueueTickets();
    expectError(await history(null), 401, 'UNAUTHENTICATED');
    expectError(await history(null, 'not-a-uuid'), 401, 'UNAUTHENTICATED');
    expectError(await history(null, seedIds.queue, '?status=NOPE'), 401, 'UNAUTHENTICATED');
  });

  test('TEST-58 / AC-58: a Customer is 403 FORBIDDEN before the id, the resource and the filters', async () => {
    const t = await mainQueueTickets();
    const customer = await login(customerEmail(1)); // owns t.waiting in this queue
    for (const [queueId, query] of [[seedIds.queue, ''], [seedIds.queue, '?status=NOPE'],
      ['not-a-uuid', ''], [ABSENT_ID, '']]) {
      const response = await history(customer, queueId, query);
      expectError(response, 403, 'FORBIDDEN');
      expect(JSON.stringify(response.body)).not.toContain(t.waiting);
    }
  });

  test('TEST-58 / AC-58: malformed queue id is 400 and an absent queue is 404, before filter validation', async () => {
    const cookie = await login(HOST1);
    expectError(await history(cookie, 'not-a-uuid'), 400, 'VALIDATION_ERROR');
    expectError(await history(cookie, ABSENT_ID), 404, 'NOT_FOUND');
    expectError(await history(cookie, ABSENT_ID, '?status=NOPE'), 404, 'NOT_FOUND');
  });

  test('TEST-58 / AC-58: an unassigned Host and a Host of another queue are 403 FORBIDDEN, even with valid or invalid filters', async () => {
    const t = await mainQueueTickets();
    for (const email of [HOST2, HOST3]) {
      const cookie = await login(email);
      for (const query of ['', '?status=WAITING', '?status=NOPE', '?from=2026-11-03T00:00:00Z&to=2026-11-02T00:00:00Z']) {
        const response = await history(cookie, seedIds.queue, query);
        expectError(response, 403, 'FORBIDDEN');
        const body = JSON.stringify(response.body);
        for (const id of Object.values(t)) expect(body).not.toContain(id);
      }
    }
    // host1 is not assigned to the bar queue either.
    expectError(await history(await login(HOST1), seedIds.barQueue), 403, 'FORBIDDEN');
  });

  test('TEST-58 / AC-58: the Host of the bar queue reads only the bar queue', async () => {
    const t = await mainQueueTickets();
    const response = await history(await login(HOST3), seedIds.barQueue);
    expect(response.status).toBe(200);
    expect(ids(response)).toEqual([t.otherQueue]);
  });
});

// ---------------------------------------------------------------------------------------------
// AC-59 / TEST-59: ticket event history
// ---------------------------------------------------------------------------------------------

// Real legal transitions through the implemented endpoints, so the events are the ones the
// product actually writes (JOINED, CALLED, COMPLETED, CANCELLED, NO_SHOW).
async function joinViaApi(customerCookie, queueId = seedIds.queue, partySize = 2) {
  const response = await request(app).post(`/api/queues/${queueId}/entries`)
    .set('Cookie', customerCookie).send({ partySize });
  expect(response.status).toBe(201);
  return response.body.data.id;
}
async function hostPost(hostCookie, path, body) {
  const r = request(app).post(path).set('Cookie', hostCookie);
  const response = body === undefined ? await r : await r.send(body);
  expect(response.status).toBe(200);
  return response;
}

function expectEventShape(list) {
  for (const event of list) {
    expect(Object.keys(event).sort()).toEqual(EVENT_KEYS);
    expect(Number.isNaN(Date.parse(event.occurredAt))).toBe(false);
  }
}
const transitions = (list) => list.map(e => [e.eventType, e.fromStatus, e.toStatus]);

describe('F-07b AC-59: owner and assigned Host read the actual transition sequence', () => {
  test('TEST-59 / AC-59: JOINED -> CALLED -> COMPLETED is identical for the owner and the assigned Host, with no actor identity', async () => {
    const owner = await login(customerEmail(1));
    const host = await login(HOST1);
    const entryId = await joinViaApi(owner);
    await hostPost(host, `/api/queues/${seedIds.queue}/call-next`);
    await hostPost(host, `/api/entries/${entryId}/complete`);

    const forOwner = await events(owner, entryId);
    expect(forOwner.status).toBe(200);
    expect(transitions(forOwner.body.data)).toEqual([
      ['JOINED', null, 'WAITING'],
      ['CALLED', 'WAITING', 'CALLED'],
      ['COMPLETED', 'CALLED', 'COMPLETED'],
    ]);
    expectEventShape(forOwner.body.data);
    const times = forOwner.body.data.map(e => Date.parse(e.occurredAt));
    expect([...times].sort((x, y) => x - y)).toEqual(times);

    const forHost = await events(host, entryId);
    expect(forHost.status).toBe(200);
    expect(forHost.body).toEqual(forOwner.body);
    const body = JSON.stringify(forHost.body);
    expect(body).not.toMatch(/actor|@dineq\.test|email|customerId|userId/i);
    const hostId = (await pool.query("SELECT id FROM users WHERE email = $1", [HOST1])).rows[0].id;
    expect(body).not.toContain(hostId);
  });

  test('TEST-59 / AC-59: Customer cancel gives JOINED -> CANCELLED', async () => {
    const owner = await login(customerEmail(1));
    const entryId = await joinViaApi(owner);
    const cancel = await request(app).post(`/api/entries/${entryId}/cancel`).set('Cookie', owner);
    expect(cancel.status).toBe(200);
    for (const cookie of [owner, await login(HOST1)]) {
      const response = await events(cookie, entryId);
      expect(response.status).toBe(200);
      expect(transitions(response.body.data)).toEqual([['JOINED', null, 'WAITING'], ['CANCELLED', 'WAITING', 'CANCELLED']]);
      expectEventShape(response.body.data);
    }
  });

  test('TEST-59 / AC-59: Host no-show gives JOINED -> CALLED -> NO_SHOW', async () => {
    const owner = await login(customerEmail(1));
    const host = await login(HOST1);
    const entryId = await joinViaApi(owner);
    await hostPost(host, `/api/queues/${seedIds.queue}/call-next`);
    await hostPost(host, `/api/entries/${entryId}/no-show`);
    for (const cookie of [owner, host]) {
      const response = await events(cookie, entryId);
      expect(response.status).toBe(200);
      expect(transitions(response.body.data)).toEqual([
        ['JOINED', null, 'WAITING'], ['CALLED', 'WAITING', 'CALLED'], ['NO_SHOW', 'CALLED', 'NO_SHOW']]);
    }
  });

  test('TEST-59 / AC-59: seating gives JOINED -> CALLED -> COMPLETED and exposes no table data', async () => {
    const owner = await login(customerEmail(1));
    const host = await login(HOST1);
    const entryId = await joinViaApi(owner);
    await hostPost(host, `/api/queues/${seedIds.queue}/call-next`);
    await hostPost(host, `/api/entries/${entryId}/seat`, { tableId: seedIds.table4 });
    const response = await events(host, entryId);
    expect(response.status).toBe(200);
    expect(transitions(response.body.data)).toEqual([
      ['JOINED', null, 'WAITING'], ['CALLED', 'WAITING', 'CALLED'], ['COMPLETED', 'CALLED', 'COMPLETED']]);
    expect(JSON.stringify(response.body)).not.toContain(seedIds.table4);
  });

  test('TEST-59 / AC-59: a ticket that only joined has the single JOINED event with null fromStatus', async () => {
    const owner = await login(customerEmail(1));
    const entryId = await joinViaApi(owner);
    const response = await events(owner, entryId);
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([
      { eventType: 'JOINED', fromStatus: null, toStatus: 'WAITING', occurredAt: expect.any(String) }]);
  });

  test('TEST-59 / AC-59: the assigned Host of the bar queue reads events of a bar-queue ticket', async () => {
    const owner = await login(customerEmail(1));
    const entryId = await joinViaApi(owner, seedIds.barQueue);
    const response = await events(await login(HOST3), entryId);
    expect(response.status).toBe(200);
    expect(transitions(response.body.data)).toEqual([['JOINED', null, 'WAITING']]);
  });

  test('TEST-59 / AC-59: events are ordered by occurred_at ASC then id ASC on timestamp ties', async () => {
    const entry = await insertEntry(pool, { customer: 1, ticketNo: 1, status: 'COMPLETED' });
    const rows = (await pool.query('SELECT id, event_type FROM queue_events WHERE entry_id = $1', [entry.id])).rows;
    expect(rows).toHaveLength(3);
    // All three at one instant: the id decides.
    await pool.query("UPDATE queue_events SET occurred_at = '2026-11-02T10:00:00.000Z' WHERE entry_id = $1", [entry.id]);
    const byId = [...rows].sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)).map(r => r.event_type);
    const cookie = await login(customerEmail(1));
    const tied = await events(cookie, entry.id);
    expect(tied.status).toBe(200);
    expect(tied.body.data.map(e => e.eventType)).toEqual(byId);
    // The time still decides first: move the last id earliest.
    const lastById = [...rows].sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)).at(-1);
    await pool.query("UPDATE queue_events SET occurred_at = '2026-11-01T10:00:00.000Z' WHERE id = $1", [lastById.id]);
    const moved = await events(cookie, entry.id);
    expect(moved.body.data.map(e => e.eventType)).toEqual([lastById.event_type, ...byId.slice(0, 2)]);
  });

  test('TEST-59 / AC-59: a ticket without events returns data []', async () => {
    const entry = await insertEntry(pool, { customer: 1, ticketNo: 1, status: 'WAITING' });
    await pool.query('DELETE FROM queue_events WHERE entry_id = $1', [entry.id]);
    for (const cookie of [await login(customerEmail(1)), await login(HOST1)]) {
      const response = await events(cookie, entry.id);
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [] });
    }
  });

  test('TEST-59 / AC-59: reading events is read-only', async () => {
    const owner = await login(customerEmail(1));
    const entryId = await joinViaApi(owner);
    const before = await dbState(pool);
    expect((await events(owner, entryId)).status).toBe(200);
    expect((await events(await login(HOST1), entryId)).status).toBe(200);
    expect(await dbState(pool)).toBe(before);
  });
});

describe('F-07b AC-59: forbidden identities, malformed and missing tickets', () => {
  test('TEST-59 / AC-59: anonymous is 401 even with a malformed id', async () => {
    const entryId = await joinViaApi(await login(customerEmail(1)));
    expectError(await events(null, entryId), 401, 'UNAUTHENTICATED');
    expectError(await events(null, 'not-a-uuid'), 401, 'UNAUTHENTICATED');
  });

  test('TEST-59 / AC-59: another Customer, an unassigned Host and a Host of another queue are 403 with no event data', async () => {
    const entryId = await joinViaApi(await login(customerEmail(1)));
    for (const email of [customerEmail(2), HOST2, HOST3]) {
      const response = await events(await login(email), entryId);
      expectError(response, 403, 'FORBIDDEN');
      expect(JSON.stringify(response.body)).not.toMatch(/JOINED|WAITING|occurredAt/);
    }
  });

  test('TEST-59 / AC-59: malformed id is 400 and an absent ticket is 404 for Customer and Host alike', async () => {
    for (const email of [customerEmail(1), HOST1]) {
      const cookie = await login(email);
      expectError(await events(cookie, 'not-a-uuid'), 400, 'VALIDATION_ERROR');
      expectError(await events(cookie, ABSENT_ID), 404, 'NOT_FOUND');
    }
  });

  test('TEST-59 / AC-59: rejected requests change nothing', async () => {
    const entryId = await joinViaApi(await login(customerEmail(1)));
    const before = await dbState(pool);
    await events(null, entryId);
    await events(await login(customerEmail(2)), entryId);
    await events(await login(HOST2), entryId);
    await events(await login(HOST1), ABSENT_ID);
    expect(await dbState(pool)).toBe(before);
  });
});
