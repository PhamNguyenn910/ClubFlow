// docs/api/03-interview-setup.md
import { api } from './client.js';

/** GET /api/interview-setup -> slot duration, rooms, interviewers with their positions and availability. */
export const getInterviewSetup = ({ signal } = {}) => api.get('/api/interview-setup', { signal });

/** PUT /api/interview-setup: stores the whole setup: { slotMinutes, roomIds, interviewers }. */
export const saveInterviewSetup = (setup) => api.put('/api/interview-setup', { json: setup });
