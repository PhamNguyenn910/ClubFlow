// docs/api/08-results.md: final decisions and the one publication of the campaign's results.
import { api } from './client.js';

/** GET /api/results -> { scheduleConfirmedAt, publishedAt, items, blockers, warnings }. */
export const getResults = ({ signal } = {}) => api.get('/api/results', { signal });

/** PUT /api/results/:applicationId with { decision: 'pass' | 'fail' } -> the result item of that application. */
export const recordDecision = (applicationId, decision) =>
  api.put(`/api/results/${encodeURIComponent(applicationId)}`, { json: { decision } });

/** POST /api/results/publish, no body -> the results object with publishedAt set. */
export const publishResults = () => api.post('/api/results/publish');
