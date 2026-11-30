// ClubFlow mock API (PA#3). Answers the contract in docs/api/ with Node's built-in modules only.
//
//   node mock/server.mjs                       the configuration that is marked
//   MOCK_MODE=slow node mock/server.mjs        normal | slow | error | empty
//   MOCK_FIXTURE=clean node mock/server.mjs    default | clean
//   DEMO_NOW=2026-11-12T09:00:00+07:00         the instant the demo clock starts at
//   DEMO_CLOCK=fixed                           step (default) | fixed
//   PORT=3001
//
// All data is read from mock/data/ at start-up and every change is kept in memory: restarting
// the server restores the fixture. One line is printed per request: method, path, status.
import http from 'node:http';
import { authenticate } from './lib/auth.mjs';
import { createClock, toInstant, toMs } from './lib/clock.mjs';
import { ApiError, forbiddenRole, notFound, parseJson, readBody, unauthenticated } from './lib/http.mjs';
import { findRoute } from './lib/routes.mjs';
import { loadState } from './lib/store.mjs';

// ---------------------------------------------------------------- start-up options (README, section 11)

function option(name, fallback, allowed) {
  const value = process.env[name] || fallback;
  if (allowed && !allowed.includes(value)) {
    console.error(`${name}=${value} is not valid. Use ${allowed.join(', ')}.`);
    process.exit(1);
  }
  return value;
}

const PORT = Number(option('PORT', '3001'));
const MODE = option('MOCK_MODE', 'normal', ['normal', 'slow', 'error', 'empty']);
const FIXTURE = option('MOCK_FIXTURE', 'default', ['default', 'clean']);
const CLOCK_MODE = option('DEMO_CLOCK', 'step', ['step', 'fixed']);
const DEMO_NOW = option('DEMO_NOW', '2026-11-12T09:00:00+07:00');
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error(`PORT=${process.env.PORT} is not a port number.`);
  process.exit(1);
}
if (Number.isNaN(toMs(DEMO_NOW))) {
  console.error(`DEMO_NOW=${DEMO_NOW} is not an instant. Use the form 2026-11-12T09:00:00+07:00.`);
  process.exit(1);
}

const DELAY_MS = MODE === 'slow' ? 2000 : 150;
const JSON_LIMIT = 1024 * 1024; // a JSON body
const FORM_LIMIT = 16 * 1024 * 1024; // the application form: room to measure a CV that is over the 5 MB limit

const clock = createClock(DEMO_NOW, CLOCK_MODE);
const S = loadState(FIXTURE);

// ---------------------------------------------------------------- one request

const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/** `empty` mode: every list of a successful JSON answer is [], and the totals of a page are 0. */
function emptied(value) {
  if (Array.isArray(value)) return [];
  if (value === null || typeof value !== 'object') return value;
  const out = {};
  for (const [key, v] of Object.entries(value)) out[key] = emptied(v);
  if (out.pagination) out.pagination = { ...out.pagination, totalItems: 0, totalPages: 0 };
  return out;
}

/** Works out the answer to one request: { status, json } or { status, type, headers, bytes }. */
async function answer(req) {
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch {
    url = null;
  }
  const found = url && findRoute(req.method, url.pathname);
  const isForm = Boolean(found) && found.route.path === '/api/my/applications' && req.method === 'POST';
  const body = await readBody(req, isForm ? FORM_LIMIT : JSON_LIMIT);
  await sleep(DELAY_MS);

  const isLogin = Boolean(found) && found.route.path === '/api/auth/login';
  if (MODE === 'error' && !isLogin) {
    throw new ApiError(500, 'INTERNAL_ERROR', 'The server could not handle the request. Try again in a moment.');
  }
  if (!found) throw notFound(`There is no endpoint ${req.method} ${url ? url.pathname : req.url}.`);

  // 401, then 403 for the role; the handler continues with 404, 403 (owner), 409 and 400.
  const { route, params } = found;
  let user = null;
  if (route.roles) {
    user = authenticate(S, req.headers.authorization);
    if (!user) throw unauthenticated();
    if (!route.roles.includes(user.role)) throw forbiddenRole(user.role);
  }
  const result = route.handler({
    S,
    clock,
    user,
    params,
    query: url.searchParams,
    body,
    contentType: req.headers['content-type'],
    json: () => parseJson(body), // read by the handler when its turn in the order of checks comes
    empty: MODE === 'empty',
  });
  if (MODE === 'empty' && result.json) result.json = emptied(result.json);
  return result;
}

function send(res, result) {
  const bytes = result.bytes || Buffer.from(JSON.stringify(result.json), 'utf8');
  res.writeHead(result.status, {
    'Content-Type': result.type || 'application/json',
    'Content-Length': bytes.length,
    'Cache-Control': 'no-store',
    ...result.headers,
  });
  res.end(bytes);
}

const server = http.createServer(async (req, res) => {
  let result;
  try {
    result = await answer(req);
  } catch (error) {
    if (error instanceof ApiError) result = { status: error.status, json: error.body };
    else {
      // A fault of the mock itself: reported in the error shape, never a crash.
      console.error(error);
      result = { status: 500, json: new ApiError(500, 'INTERNAL_ERROR', 'The server could not handle the request. Try again in a moment.').body };
    }
  }
  try {
    send(res, result);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end();
    result = { status: 500 };
  }
  console.log(`${req.method} ${req.url} ${result.status}`);
});

// A request that is not HTTP at all gets a plain 400 and the connection is closed.
server.on('clientError', (_error, socket) => {
  if (socket.writable) socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
});
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. Stop the other server or set PORT.` : error.message);
  process.exit(1);
});
server.listen(PORT, () => {
  console.log(`ClubFlow mock API on http://localhost:${PORT}/api  mode=${MODE} fixture=${FIXTURE} clock=${toInstant(toMs(DEMO_NOW))} (${CLOCK_MODE})`);
});
