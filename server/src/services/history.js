import { httpError } from '../errors.js';
import { assertAssigned } from './host.js';
import { toTicket } from './queues.js';

const forbidden = () => httpError(403, 'FORBIDDEN', 'This operation is not permitted');

// F-07b (docs/sprints/sprint-3/F-07-history.md v0.5, SDS C.10). Read-only: no writes, no locks.
// Caller identity and role always come from the Session.
export function toEvent(row) {
  return {
    eventType: row.event_type,
    fromStatus: row.from_status,
    toStatus: row.to_status,
    occurredAt: row.occurred_at,
  };
}

export function createHistoryService({ pool }) {
  return {
    // Order: (Session, HOST role, UUID done by the route) -> 404 queue -> 403 assignment.
    // The route validates filters only after this returns.
    async assertHostQueueAccess(user, queueId) {
      const queue = await pool.query('SELECT 1 FROM service_queues WHERE id = $1', [queueId]);
      if (queue.rowCount === 0) throw httpError(404, 'NOT_FOUND', 'Queue not found');
      await assertAssigned(pool, queueId, user.id);
    },

    // AC-58: same filters and order as F-07a, scoped to one queue; Ticket JSON only.
    async listQueueHistory(queueId, filters) {
      const { rows } = await pool.query(
        `SELECT * FROM queue_entries
          WHERE queue_id = $1
            AND ($2::text IS NULL OR status = $2)
            AND ($3::timestamptz IS NULL OR created_at >= $3::timestamptz)
            AND ($4::timestamptz IS NULL OR created_at < $4::timestamptz)
          ORDER BY created_at DESC, ticket_no DESC, id`,
        [queueId, filters.status, filters.from, filters.to]);
      return rows.map(toTicket);
    },

    // AC-59: 404 for a missing entry, then owner (CUSTOMER) or active assigned HOST, else 403.
    async listEntryEvents(user, entryId) {
      const found = await pool.query('SELECT queue_id, customer_id FROM queue_entries WHERE id = $1', [entryId]);
      const entry = found.rows[0];
      if (!entry) throw httpError(404, 'NOT_FOUND', 'Queue entry not found');
      if (user.role === 'CUSTOMER') {
        if (entry.customer_id !== user.id) throw forbidden();
      } else if (user.role === 'HOST') {
        await assertAssigned(pool, entry.queue_id, user.id);
      } else {
        throw forbidden();
      }
      // No actor_id or entry_id in the response.
      const { rows } = await pool.query(
        `SELECT event_type, from_status, to_status, occurred_at FROM queue_events
          WHERE entry_id = $1
          ORDER BY occurred_at ASC, id ASC`, [entryId]);
      return rows.map(toEvent);
    },
  };
}
