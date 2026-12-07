// docs/api/07-interviews.md: the interviews of the confirmed schedule, their assessments and
// outcomes. The server decides who may see or record what, and whether an interview has ended.
import { api } from './client.js';

const one = (id) => encodeURIComponent(id);

/** GET /api/interviews -> { scheduleConfirmedAt, items }: the caller's own interviews, earliest first. */
export const getMyInterviews = ({ signal } = {}) => api.get('/api/interviews', { signal });

/** GET /api/interviews/:applicationId -> one interview assigned to the caller (403 another's, 404 none). */
export const getInterview = (applicationId, { signal } = {}) =>
  api.get(`/api/interviews/${one(applicationId)}`, { signal });

/**
 * POST /api/interviews/:applicationId/assessment -> 201 with the interview object, outcome `completed`.
 * `assessment`: { comments, positionFitScore, communicationScore, motivationScore, recommendation };
 * an optional value the interviewer did not give is sent as null.
 */
export const submitAssessment = (applicationId, assessment) =>
  api.post(`/api/interviews/${one(applicationId)}/assessment`, { json: assessment });

/** PUT /api/interviews/:applicationId/outcome with { outcome: 'completed' | 'no_show', note } -> the interview object. */
export const recordOutcome = (applicationId, { outcome, note }) =>
  api.put(`/api/interviews/${one(applicationId)}/outcome`, { json: { outcome, note } });
