import { Router } from 'express';
import { parseHistoryFilters, requireUuid } from '../services/queues.js';

// F-07b routes (F-07 v0.5, SDS C.10). Session and the HOST-only guard for queue history run
// earlier in routes/index.js. No request body is read.
export function createHistoryRoutes({ historyService }) {
  const router = Router();

  // Session -> HOST -> UUID -> 404 -> assignment 403 -> filter validation -> SELECT.
  router.get('/queues/:queueId/history', async (req, res) => {
    const queueId = requireUuid(req.params.queueId, 'queueId');
    await historyService.assertHostQueueAccess(req.user, queueId);
    const filters = parseHistoryFilters(req.query);
    res.json({ data: await historyService.listQueueHistory(queueId, filters) });
  });

  // Session -> UUID -> 404 -> owner / assigned Host 403 -> SELECT.
  router.get('/entries/:entryId/events', async (req, res) => {
    const entryId = requireUuid(req.params.entryId, 'entryId');
    res.json({ data: await historyService.listEntryEvents(req.user, entryId) });
  });

  return router;
}
