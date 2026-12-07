import { resources } from './resources.js';
import express from 'express';
import { authRouter } from './auth.js';
import { ApiError, invalidBody } from './domain/http.mjs';

export function createApp({ config, pool } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (pool) app.use('/api/auth', authRouter(pool, config));
  if (pool) app.use('/api', resources(pool, config));
  app.use('/api', (_req, res) => {
    const error = new ApiError(404, 'NOT_FOUND', 'This API endpoint does not exist.');
    res.status(error.status).json(error.body);
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const api =
      error instanceof ApiError
        ? error
        : error instanceof URIError && error.status === 400
          ? new ApiError(400, 'VALIDATION_FAILED', 'Some fields are not valid.', [
              { field: 'path', message: 'The path contains invalid percent encoding.' },
            ])
          : error.type === 'entity.parse.failed'
            ? invalidBody('The body is not valid JSON.')
            : error.type === 'entity.too.large'
              ? invalidBody('The request body is too large.')
              : new ApiError(500, 'INTERNAL_ERROR', 'The server could not complete this request.');
    res.status(api.status).json(api.body);
  });
  return app;
}
