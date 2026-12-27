// Shared by the PA#6 checks that start where the PA6 main flow starts. See README.md beside this file.
//
// It prepares the environment the same way a person does before the demonstration, with the same
// two commands, in a schema of its own that it drops at the end:
//   node server/src/db/seed-pa6.js   (npm run seed:pa6)   the PA6 demonstration dataset
//   node server/src/start.js         (npm start)          the Express server on port 3001
// and serves the built front end (client/dist) with `vite preview` on port 4173. restart() stops
// the server process and starts a new one on the same database, without seeding; goDown() and
// comeBack() are its two halves, for what a screen does while the server is away.
//
// `dataset: 'default'` seeds the default dataset instead (npm run seed: published, open, nine
// applications), for the checks that need more applications than the main flow creates.
//
// Exit code 2 and a line starting with BLOCKED mean the environment is not ready; nothing is said
// about the product then.
import { execFile, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

export const DEMO_NOW = '2026-11-12T09:00:00+07:00'; // server/.env.example
let interrupted = false; // by Ctrl+C
const never = new Promise(() => {}); // where the script waits once it is interrupted
const cleanups = []; // last made, first removed
async function cleanUp() {
  for (const fn of cleanups.splice(0).reverse()) await fn().catch((error) => console.error(`cleanup: ${error.message}`));
}
export async function blocked(reason) {
  if (interrupted) await never;
  console.error(`BLOCKED  ${reason}`);
  await cleanUp();
  process.exit(2);
}
async function interrupt() {
  if (interrupted) return;
  interrupted = true;
  console.error('BLOCKED  interrupted before the end');
  await Promise.allSettled(cleanups.splice(0).map((fn) => fn()));
  process.exit(2);
}
const answers = (url) => fetch(url).then(() => true, () => false);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SEEDS = { pa6: 'server/src/db/seed-pa6.js', default: 'server/src/db/seed.js' };

/**
 * The PA6 demonstration dataset (or the default one) behind the real server and the built front end.
 * @returns {{ lib, API, APP, seedOutput, read, tokenOf, restart, goDown, comeBack, stop }}
 *   read(path, account) is a GET with the token of a demo account (null: no token); the checks
 *   use it to compare what a screen shows with what the API answers. It cannot change anything.
 */
export async function startPa6({ clock = 'step', dataset = 'pa6' } = {}) {
  process.on('SIGINT', interrupt);
  let lib;
  let openPool;
  try {
    lib = await import('../browser/lib.mjs');
    ({ openPool } = await import('../../../server/src/db/connection.js'));
  } catch (error) {
    await blocked(`dependencies are missing (npm ci at the root, in server/ and in client/): ${error.message.split('\n')[0]}`);
  }
  const { API, APP, REPO } = lib;
  if (!process.env.DATABASE_URL) await blocked('DATABASE_URL is not set: name a PostgreSQL database made for tests (README.md beside this file)');
  if (await answers(`${API}/api/campaign`)) await blocked('port 3001 is in use: stop the server or the mock that answers there');
  if (!process.env.APP_URL && (await answers(APP))) await blocked(`${APP} already answers: stop that preview, or name it with APP_URL to test it`);

  // ---- a schema and an upload folder of this run only
  const schema = `cf_${randomBytes(12).toString('hex')}`;
  const admin = openPool({ DATABASE_URL: process.env.DATABASE_URL });
  try {
    await admin.query(`CREATE SCHEMA "${schema}"`);
  } catch (error) {
    await admin.end().catch(() => {});
    await blocked(`the database of DATABASE_URL cannot be used: ${error.message.split('\n')[0]}`);
  }
  const uploads = await mkdtemp(path.join(tmpdir(), 'clubflow-pa6-'));
  cleanups.push(async () => {
    try {
      await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    } finally {
      await admin.end();
      await rm(uploads, { recursive: true, force: true });
    }
  });
  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set('options', `-c search_path=${schema}`);
  // The whole environment of the two commands. They run in the upload folder, where there is no .env.
  const env = {
    PATH: process.env.PATH, PORT: '3001', DATABASE_URL: url.href, JWT_SECRET: randomBytes(32).toString('hex'),
    UPLOAD_DIR: uploads, DEMO_NOW, DEMO_CLOCK: clock,
  };

  // ---- npm run seed:pa6, or npm run seed
  let seedOutput = '';
  try {
    const { stdout } = await promisify(execFile)(process.execPath, [path.join(REPO, SEEDS[dataset])], { cwd: uploads, env });
    seedOutput = stdout.trim();
  } catch (error) {
    await blocked(`the ${dataset === 'pa6' ? 'PA6' : dataset} seed did not run: ${String(error.stderr || error.message).trim().split('\n')[0]}`);
  }

  // ---- npm start, and again after restart()
  let server = null;
  const stopServer = async () => {
    if (!server || server.exitCode !== null) return;
    const exited = new Promise((resolve) => server.once('exit', resolve));
    server.kill();
    await exited;
    server = null; // stopping twice, or at the end while the server is away, has nothing to wait for
  };
  cleanups.push(stopServer);
  async function startServer() {
    let diagnostic = '';
    server = spawn(process.execPath, [path.join(REPO, 'server/src/start.js')], { cwd: uploads, env, stdio: ['ignore', 'ignore', 'pipe'] });
    server.stderr.on('data', (data) => { diagnostic += data; });
    for (let i = 0; i < 100; i += 1) {
      if (server.exitCode !== null) throw new Error(`the server stopped at once: ${diagnostic.trim().split('\n').pop() || `exit code ${server.exitCode}`}`);
      if (await answers(`${API}/api/campaign`)) return;
      await sleep(100);
    }
    throw new Error('the server did not answer on port 3001 within 10 seconds');
  }
  try {
    await startServer();
  } catch (error) {
    await blocked(error.message);
  }

  // ---- tokens of the demo accounts, for read() only
  const tokens = {};
  async function tokenOf(account) {
    if (!tokens[account]) {
      const [email, password] = lib.ACCOUNTS[account];
      const response = await fetch(`${API}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const { token } = await response.json();
      if (!token || token.split('.').length !== 3) throw new Error(`${account} could not sign in to the server on port 3001`);
      tokens[account] = `Bearer ${token}`;
    }
    return tokens[account];
  }
  async function read(pathname, account = 'exec') {
    const response = await fetch(API + pathname, { headers: account ? { Authorization: await tokenOf(account) } : {} });
    const text = await response.text();
    let body = text;
    try {
      body = JSON.parse(text);
    } catch {
      // a CSV or a PDF: the text is the body
    }
    return { status: response.status, body };
  }

  // ---- the built front end, and the proof that its /api requests reach this server
  cleanups.push(lib.shutdown);
  try {
    await lib.startApp();
    // A token signed by this run's secret is accepted only by this run's server.
    const viaApp = await fetch(`${APP}/api/auth/me`, { headers: { Authorization: await tokenOf('exec') } });
    if (viaApp.status !== 200) throw new Error(`${APP} does not send its /api requests to the server of this run (GET /api/auth/me through it: ${viaApp.status})`);
  } catch (error) {
    await blocked(error.message.split('\n')[0]);
  }

  return {
    lib, API, APP, seedOutput, read, tokenOf,
    /** Stops the server process and starts a new one on the same database. Nothing is seeded. */
    async restart() {
      await stopServer();
      await startServer();
    },
    /** Stops the server process: from now on every /api request of the app fails for real. */
    goDown: stopServer,
    /** Starts the server again on the same database; nothing happens when it is running. */
    async comeBack() {
      if (!server) await startServer();
    },
    /** Removes everything this run made. Call it before lib.finish(). */
    stop: cleanUp,
    /** A check interrupted by Ctrl+C is not a result. */
    interrupted: () => interrupted,
    never,
  };
}
