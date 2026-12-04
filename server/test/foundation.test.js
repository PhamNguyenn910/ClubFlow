import { test } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';

test('Express serves an HTTP request through Supertest', async () => {
  const app = createApp();
  app.get('/foundation-smoke', (_req, res) => res.sendStatus(204));

  await request(app).get('/foundation-smoke').expect(204);
});
