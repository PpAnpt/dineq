import { seedIds } from './seedData.js';

// FINAL-05 insert-only demo data preparation (docs/final-delivery/demo-data-preparation.md).
// Only INSERT statements exist here: no UPDATE, DELETE, TRUNCATE or ON CONFLICT DO UPDATE, so an
// existing account, password hash, queue, ticket or table can never be overwritten.
export const HOST3_EMAIL = 'host3@dineq.test';
const BAR_NAME = 'Bar counter';
const TABLES = [
  { id: seedIds.table4, label: 'T1', capacity: 4 },
  { id: seedIds.table10, label: 'T2', capacity: 10 },
];

export class DemoPrepConflictError extends Error {
  constructor(conflicts) {
    super(`Demo preparation stopped: ${conflicts.map(item => item.code).join(', ')}`);
    this.name = 'DemoPrepConflictError';
    this.conflicts = conflicts;
  }
}

const conflict = (code, message) => ({ code, message });
const usablePasswordHash = hash => typeof hash === 'string' && hash.startsWith('$argon2id$');

// Read-only preflight. Returns what would be inserted, what already matches and what blocks the run.
export async function planDemoPrep(client) {
  const plan = { conflicts: [], inserts: [], present: [] };
  const schema = await client.query(`SELECT to_regclass('dining_tables') AS tables,
    EXISTS (SELECT 1 FROM information_schema.columns
            WHERE table_name = 'service_queues' AND column_name = 'name') AS has_name`);
  if (!schema.rows[0].tables || !schema.rows[0].has_name) {
    plan.conflicts.push(conflict('C7', 'Migrations 004 and 005 are not applied (dining_tables or service_queues.name missing)'));
    return plan;
  }

  const main = await client.query(`SELECT q.id FROM service_queues q JOIN restaurants r ON r.id = q.restaurant_id
    WHERE q.id = $1 AND r.id = $2`, [seedIds.queue, seedIds.restaurant]);
  if (main.rowCount === 0) {
    plan.conflicts.push(conflict('C1', 'The demo restaurant or the main queue is missing; this is not the expected baseline'));
    return plan;
  }

  const host = (await client.query('SELECT id, role FROM users WHERE email = $1', [HOST3_EMAIL])).rows[0];
  if (!host) plan.inserts.push({ kind: 'user', key: HOST3_EMAIL });
  else if (host.role !== 'HOST') {
    plan.conflicts.push(conflict('C2', `${HOST3_EMAIL} exists with a role other than HOST`));
  } else plan.present.push({ kind: 'user', key: HOST3_EMAIL });

  const barById = (await client.query('SELECT restaurant_id, name FROM service_queues WHERE id = $1',
    [seedIds.barQueue])).rows[0];
  const barByName = (await client.query(
    'SELECT id FROM service_queues WHERE restaurant_id = $1 AND name = $2 AND id <> $3',
    [seedIds.restaurant, BAR_NAME, seedIds.barQueue])).rows[0];
  if (barById && (barById.restaurant_id !== seedIds.restaurant || barById.name !== BAR_NAME)) {
    plan.conflicts.push(conflict('C3', 'The Bar counter id exists with a different restaurant or name'));
  } else if (barByName) {
    plan.conflicts.push(conflict('C3', 'The name "Bar counter" is already used by another queue'));
  } else if (barById) plan.present.push({ kind: 'queue', key: seedIds.barQueue });
  else plan.inserts.push({ kind: 'queue', key: seedIds.barQueue });

  const linked = host && barById && (await client.query(
    'SELECT 1 FROM queue_operator_assignments WHERE queue_id = $1 AND host_user_id = $2',
    [seedIds.barQueue, host.id])).rowCount > 0;
  if (linked) plan.present.push({ kind: 'assignment', key: `${HOST3_EMAIL}:${seedIds.barQueue}` });
  else plan.inserts.push({ kind: 'assignment', key: `${HOST3_EMAIL}:${seedIds.barQueue}` });

  for (const table of TABLES) {
    const byId = (await client.query('SELECT queue_id, label, capacity FROM dining_tables WHERE id = $1',
      [table.id])).rows[0];
    const byLabel = (await client.query(
      'SELECT id FROM dining_tables WHERE queue_id = $1 AND label = $2 AND id <> $3',
      [seedIds.queue, table.label, table.id])).rows[0];
    if (byId && (byId.queue_id !== seedIds.queue || byId.label !== table.label || byId.capacity !== table.capacity)) {
      plan.conflicts.push(conflict('C4', `Table id for ${table.label} exists with a different queue, label or capacity`));
    } else if (byLabel) {
      plan.conflicts.push(conflict('C5', `Label ${table.label} is already used on the main queue by another table`));
    } else if (byId) plan.present.push({ kind: 'table', key: table.label });
    else plan.inserts.push({ kind: 'table', key: table.label });
  }
  return plan;
}

// The password check needs the caller's input, so it is separate from the database preflight.
export function passwordConflicts(plan, passwordHash) {
  if (plan.inserts.some(item => item.kind === 'user') && !usablePasswordHash(passwordHash)) {
    return [conflict('C6', 'DEMO_HOST_PASSWORD is required to create host3 and was missing or a placeholder')];
  }
  return [];
}

// Plans and writes in one transaction. Any conflict or error leaves the database untouched.
export async function applyDemoPrep(client, { passwordHash } = {}) {
  await client.query('BEGIN');
  try {
    const plan = await planDemoPrep(client);
    const conflicts = [...plan.conflicts, ...passwordConflicts(plan, passwordHash)];
    if (conflicts.length > 0) {
      await client.query('ROLLBACK');
      throw new DemoPrepConflictError(conflicts);
    }
    for (const item of plan.inserts) {
      if (item.kind === 'user') {
        await client.query(`INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'HOST')`,
          [HOST3_EMAIL, passwordHash]);
      } else if (item.kind === 'queue') {
        await client.query(`INSERT INTO service_queues (id, restaurant_id, status, name)
          VALUES ($1, $2, 'OPEN', $3)`, [seedIds.barQueue, seedIds.restaurant, BAR_NAME]);
      } else if (item.kind === 'assignment') {
        await client.query(`INSERT INTO queue_operator_assignments (queue_id, host_user_id)
          SELECT $1, id FROM users WHERE email = $2`, [seedIds.barQueue, HOST3_EMAIL]);
      } else {
        const table = TABLES.find(entry => entry.label === item.key);
        await client.query(`INSERT INTO dining_tables (id, queue_id, label, capacity)
          VALUES ($1, $2, $3, $4)`, [table.id, seedIds.queue, table.label, table.capacity]);
      }
    }
    await client.query('COMMIT');
    return { inserted: plan.inserts, present: plan.present };
  } catch (error) {
    if (!(error instanceof DemoPrepConflictError)) await client.query('ROLLBACK').catch(() => {});
    throw error;
  }
}

// Read-only post-run checks. Each entry is { check, ok }.
export async function verifyDemoPrep(client) {
  const checks = [];
  const bar = (await client.query('SELECT status FROM service_queues WHERE id = $1 AND name = $2',
    [seedIds.barQueue, BAR_NAME])).rows[0];
  checks.push({ check: 'Bar counter exists and is OPEN', ok: bar?.status === 'OPEN' });
  const host = (await client.query(`SELECT u.role, u.is_active,
      (SELECT array_agg(a.queue_id::text) FROM queue_operator_assignments a WHERE a.host_user_id = u.id) AS queues
    FROM users u WHERE u.email = $1`, [HOST3_EMAIL])).rows[0];
  checks.push({ check: 'host3 is an active HOST', ok: host?.role === 'HOST' && host?.is_active === true });
  checks.push({ check: 'host3 is assigned only to Bar counter',
    ok: Boolean(host) && host.queues?.length === 1 && host.queues[0] === seedIds.barQueue });
  for (const table of TABLES) {
    const row = (await client.query('SELECT capacity FROM dining_tables WHERE id = $1 AND queue_id = $2 AND label = $3',
      [table.id, seedIds.queue, table.label])).rows[0];
    checks.push({ check: `${table.label} exists on the main queue with ${table.capacity} seats`, ok: row?.capacity === table.capacity });
  }
  return checks;
}
