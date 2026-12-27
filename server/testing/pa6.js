// The PA6 demonstration dataset in a schema of its own, for the tests that start where the PA6
// main flow starts: a prepared draft, nothing published, no application. Same shape as
// fixture.js, which keeps seeding the default dataset for every other test.
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { openPool } from '../src/db/connection.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

/** A disposable schema and upload folder, dropped after the test. `settings` overrides the demo clock. */
export async function emptySchema(t, settings = {}) {
  const config = loadConfig();
  const admin = openPool(config);
  const schema = 'cf_' + randomBytes(12).toString('hex');
  const upload = await mkdtemp(join(tmpdir(), 'clubflow-test-'));
  const url = new URL(config.DATABASE_URL);
  url.searchParams.set('options', '-c search_path=' + schema);
  const local = { ...config, DATABASE_URL: url.href, UPLOAD_DIR: upload,
    JWT_SECRET: randomBytes(48).toString('hex'), DEMO_NOW: '2026-11-12T09:00:00+07:00', DEMO_CLOCK: 'step', ...settings };
  const pool = openPool(local);
  const pools = [pool];
  t.after(async () => {
    for (const open of pools) await open.end();
    try { await admin.query('DROP SCHEMA IF EXISTS "' + schema + '" CASCADE'); }
    finally { await admin.end(); await rm(upload, { recursive: true, force: true }); }
  });
  await admin.query('CREATE SCHEMA "' + schema + '"');
  /** The server started again on the same database: a new pool and a new Express app, nothing seeded. */
  const restart = () => {
    const next = openPool(local);
    pools.push(next);
    const app = createApp({ config: local, pool: next });
    return { pool: next, app, http: request(app) };
  };
  return { pool, config: local, restart };
}

/** The PA6 demonstration dataset behind the real Express app. */
export async function pa6Fixture(t, settings) {
  const fx = await emptySchema(t, settings);
  // Imported here, so that a test of the seed fails on its own line when the seed is missing.
  const { seedPa6 } = await import('../src/db/seed-pa6.js');
  const seeded = await seedPa6(fx.pool, fx.config);
  const app = createApp({ config: fx.config, pool: fx.pool });
  return { ...fx, seeded, app, http: request(app) };
}

/** Every row of every ClubFlow table, in a fixed order: two equal dumps are the same dataset. */
export async function dump(pool) {
  const tables = { accounts: 'id', rooms: 'id', campaigns: 'id', positions: 'campaign_id,id', applications: 'id',
    cv_files: 'application_id', screening: 'application_id', draft_assignments: 'application_id',
    interviews: 'application_id', assessments: 'application_id', decisions: 'application_id', notifications: 'id' };
  const rows = {};
  for (const [table, order] of Object.entries(tables))
    rows[table] = (await pool.query('SELECT * FROM ' + table + ' ORDER BY ' + order)).rows;
  return JSON.parse(JSON.stringify(rows));
}
