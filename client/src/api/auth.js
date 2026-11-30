// docs/api/01-auth.md
import { api } from './client.js';

/** POST /api/auth/login -> { token, user } */
export const login = (email, password, { signal } = {}) =>
  api.post('/api/auth/login', { json: { email, password }, auth: false, signal });

/** GET /api/auth/me -> the user the token belongs to */
export const getMe = ({ signal } = {}) => api.get('/api/auth/me', { signal });
