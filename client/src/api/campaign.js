// docs/api/02-campaign.md
import { api } from './client.js';

/**
 * GET /api/campaign -> the published campaign; 404 NOT_FOUND while none is published.
 * The endpoint is public: a visitor calls it without a token, and a signed-in user's request
 * carries the token like every other request.
 */
export const getCampaign = ({ signal } = {}) => api.get('/api/campaign', { signal });

/** GET /api/campaign/draft -> the Executive's working copy. */
export const getCampaignDraft = ({ signal } = {}) => api.get('/api/campaign/draft', { signal });

/** PUT /api/campaign/draft: Save as Draft. `configuration` is the whole campaign configuration. */
export const saveCampaignDraft = (configuration) =>
  api.put('/api/campaign/draft', { json: configuration });

/** POST /api/campaign/publish: Publish Campaign. Nothing is stored unless the answer is 200. */
export const publishCampaign = (configuration) =>
  api.post('/api/campaign/publish', { json: configuration });

/** POST /api/campaign/close-applications: closes the application period now. No body. */
export const closeApplications = () => api.post('/api/campaign/close-applications');
