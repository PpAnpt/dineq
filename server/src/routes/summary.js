import { Router } from 'express';
import { requireUuid } from '../services/queues.js';
import { parseSummaryFilters } from '../services/summary.js';

export function createSummaryRoutes({ summaryService }) {
  const router = Router();
  // Session/HOST guard runs globally, before UUID -> queue 404 -> assignment 403 -> query.
  router.get('/queues/:queueId/summary', async (req, res) => {
    const queueId = requireUuid(req.params.queueId, 'queueId');
    await summaryService.assertQueueAccess(req.user, queueId);
    const filters = parseSummaryFilters(req.query);
    res.json({ data: await summaryService.getSummary(queueId, filters) });
  });
  return router;
}
