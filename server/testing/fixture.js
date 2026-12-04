import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { openPool } from '../src/db/connection.js';
import { seed } from '../src/db/seed.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

export async function fixture(t) {
  const config = loadConfig();
  const admin = openPool(config);
  const schema = 'cf_' + randomBytes(12).toString('hex');
  const upload = await mkdtemp(join(tmpdir(), 'clubflow-test-'));
  const url = new URL(config.DATABASE_URL);
  url.searchParams.set('options', '-c search_path=' + schema);
  const local = { ...config, DATABASE_URL: url.href, UPLOAD_DIR: upload,
    JWT_SECRET: randomBytes(48).toString('hex'), DEMO_NOW: '2026-11-12T09:00:00+07:00', DEMO_CLOCK: 'step' };
  const pool = openPool(local);
  t.after(async () => {
    await pool.end();
    try { await admin.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE'); }
    finally { await admin.end(); await rm(upload, { recursive: true, force: true }); }
  });
  await admin.query('CREATE SCHEMA "' + schema + '"');
  await seed(pool, local);
  const app = createApp({ config: local, pool });
  return { pool, config: local, app, http: request(app) };
}
