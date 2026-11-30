// docs/api/09-notifications.md: in-app notifications only; the server creates them at publication.
import { api } from './client.js';

/** GET /api/notifications -> { items }: the caller's own notifications, newest first. */
export const getNotifications = ({ signal } = {}) => api.get('/api/notifications', { signal });
