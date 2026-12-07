// docs/api/06-schedule.md: the one interview schedule of the campaign (C8, C9). The server works
// out the slots, the First-Fit draft, every row's status, reason and conflicts, and the blockers;
// these wrappers only send what the Executive chose and hand back what the server answered.
import { api } from './client.js';

/** GET /api/schedule -> the schedule object: state, parameters, timestamps, rows, blockers, slots. */
export const getSchedule = ({ signal } = {}) => api.get('/api/schedule', { signal });

/**
 * POST /api/schedule/generate: replaces the whole draft. The body is exactly
 * { date, windowStart, windowEnd, slotMinutes }; slotMinutes becomes the campaign's slot duration.
 */
export const generateSchedule = ({ date, windowStart, windowEnd, slotMinutes }) =>
  api.post('/api/schedule/generate', { json: { date, windowStart, windowEnd, slotMinutes } });

/** One row of a check or a save: the three assignment keys are always sent, all given or all null. */
const rowOf = ({ applicationId, startTime, interviewerId, roomId }) => ({
  applicationId,
  startTime,
  interviewerId,
  roomId,
});

/**
 * POST /api/schedule/draft/check: the schedule as it would be after saving `rows`. Nothing is
 * stored and savedAt does not change. `rows`: 1 to 200 changes, each application at most once.
 */
export const checkScheduleDraft = (rows, { signal } = {}) =>
  api.post('/api/schedule/draft/check', { json: { rows: rows.map(rowOf) }, signal });

/** PUT /api/schedule/draft: Save Changes. Stores `rows` in the draft; it does not confirm anything. */
export const saveScheduleDraft = (rows) =>
  api.put('/api/schedule/draft', { json: { rows: rows.map(rowOf) } });

/** POST /api/schedule/confirm: Approve & Confirm Schedule. No body: the stored draft is confirmed. */
export const confirmSchedule = () => api.post('/api/schedule/confirm');

/** GET /api/exports/schedule -> { blob, type, fileName }: the stored schedule as the server writes it in CSV. */
export const exportSchedule = () => api.getFile('/api/exports/schedule');
