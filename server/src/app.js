import { resources } from './resources.js';
import express from 'express';
import { authRouter } from './auth.js';
import { ApiError, invalidBody } from './domain/http.mjs';

export function createApp({config,pool} = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit:'256kb'}));
  if (pool) app.use('/api/auth',authRouter(pool,config));
  if (pool) app.use('/api',resources(pool,config));
  app.use((error,req,res,next) => {
    if (res.headersSent) return next(error);
    const api = error instanceof ApiError ? error : error.type === 'entity.parse.failed'
      ? invalidBody('The request body is not valid JSON.')
      : new ApiError(500,'INTERNAL_ERROR','The server could not complete this request.');
    res.status(api.status).json(api.body);
  });
  return app;
}
