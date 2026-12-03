import { httpError } from '../errors.js';
import { assertAssigned } from './host.js';
import { parseInstant } from './queues.js';

// F-08 v0.3: only from/to are filters. In particular, status (even invalid/repeated) is ignored.
export function parseSummaryFilters(query = {}) {
  const from = Object.hasOwn(query, 'from') ? parseInstant(query.from, 'from') : null;
  const to = Object.hasOwn(query, 'to') ? parseInstant(query.to, 'to') : null;
  if (from && to && from.ns > to.ns) throw httpError(400, 'VALIDATION_ERROR', 'from must not be after to');
  return { from: from?.text ?? null, to: to?.text ?? null };
}

export function createSummaryService({ pool }) {
  return {
    async assertQueueAccess(user, queueId) {
      const queue = await pool.query('SELECT 1 FROM service_queues WHERE id=$1', [queueId]);
      if (queue.rowCount === 0) throw httpError(404, 'NOT_FOUND', 'Queue not found');
      await assertAssigned(pool, queueId, user.id);
    },

    async getSummary(queueId, { from, to }) {
      // One snapshot, one row per ticket; event/terminal timestamps do not affect the period.
      // Original ISO text reaches PostgreSQL so microseconds are never truncated by JS Date.
      const { rows } = await pool.query(`SELECT count(*)::int AS joined,
        (count(*) FILTER (WHERE status='WAITING'))::int AS waiting,
        (count(*) FILTER (WHERE status='CALLED'))::int AS called,
        (count(*) FILTER (WHERE status='COMPLETED'))::int AS completed,
        (count(*) FILTER (WHERE status='CANCELLED'))::int AS cancelled,
        (count(*) FILTER (WHERE status='NO_SHOW'))::int AS "noShow"
        FROM queue_entries WHERE queue_id=$1
          AND ($2::timestamptz IS NULL OR created_at >= $2::timestamptz)
          AND ($3::timestamptz IS NULL OR created_at < $3::timestamptz)`, [queueId, from, to]);
      return { queueId, from, to, totals: rows[0] };
    },
  };
}
