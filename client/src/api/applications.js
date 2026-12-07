// docs/api/04-applications.md (the applicant's side) and 05-screening.md (the Executive's review).
import { api } from './client.js';

const one = (id) => encodeURIComponent(id);

// ---- the Applicant

/** GET /api/my/applications -> { items }: the caller's own applications, oldest first. */
export const getMyApplications = ({ signal } = {}) => api.get('/api/my/applications', { signal });

/** GET /api/my/applications/:id -> one of the caller's own applications (403 another student's, 404 none). */
export const getMyApplication = (id, { signal } = {}) =>
  api.get(`/api/my/applications/${one(id)}`, { signal });

/** POST /api/my/applications: the six multipart parts in a FormData. The browser writes the Content-Type. */
export const submitApplication = (form) => api.post('/api/my/applications', { form });

// ---- the Executive

/** GET /api/applications -> { items, pagination, stats }. `query`: q, status, positionId, sort, page, pageSize. */
export const getApplications = (query, { signal } = {}) =>
  api.get('/api/applications', { query, signal });

/** GET /api/applications/:id -> the application with its screening, internal note included. */
export const getApplication = (id, { signal } = {}) =>
  api.get(`/api/applications/${one(id)}`, { signal });

/** PATCH /api/applications/:id with any of internalNote, screeningStatus, screeningMessage. */
export const updateApplication = (id, changes) =>
  api.patch(`/api/applications/${one(id)}`, { json: changes });

/** GET /api/exports/applications -> the CSV of every matching application (q, status, positionId, sort). */
export const exportApplications = (query) => api.getFile('/api/exports/applications', { query });

// ---- everyone who may read the CV (PO-14): the Executive, its applicant, the assigned interviewer

/** GET /api/applications/:id/cv -> { blob, type, fileName }. Fetched with the Authorization header. */
export const getCv = (id, { signal } = {}) =>
  api.getFile(`/api/applications/${one(id)}/cv`, { signal });
