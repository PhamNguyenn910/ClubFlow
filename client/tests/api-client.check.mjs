// Checks the shared API module (src/api/client.js) against the real API, without a browser.
// Node 18 or newer, no dependency. From the repository root, with a freshly started mock:
//
//   node mock/server.mjs                       # terminal 1
//   node client/tests/api-client.check.mjs     # terminal 2
//
// In the browser the module calls relative /api paths and the proxy forwards them. Here the
// global fetch is wrapped to do what the proxy does: put http://localhost:3001 in front.
import assert from 'node:assert/strict';
import { ApiError, api, isAborted, setAuthToken, setUnauthenticatedHandler } from '../src/api/client.js';
import { getCampaign } from '../src/api/campaign.js';

const API = process.env.API_URL || 'http://localhost:3001';
const realFetch = globalThis.fetch;
const sent = [];
globalThis.fetch = (url, init) => {
  sent.push({ url, init });
  return realFetch(API + url, init);
};
const last = () => sent[sent.length - 1];
const failure = async (promise) => {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('the request did not fail');
};

let passed = 0;
let failed = 0;
async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`ok    ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`FAIL  ${name}\n      ${String(error.message).split('\n').slice(0, 5).join('\n      ')}`);
  }
}

await check('a request made with auth: false sends no Authorization header, even while a token is held', async () => {
  setAuthToken('token-u-exec');
  const campaign = await api.get('/api/campaign', { auth: false });
  assert.equal(typeof campaign.name, 'string');
  assert.equal(last().url, '/api/campaign');
  assert.equal(last().init.headers.Authorization, undefined);
});
await check('the public campaign wrapper, signed out: the campaign comes back and no Authorization header is sent', async () => {
  setAuthToken(null);
  const campaign = await getCampaign();
  assert.equal(typeof campaign.name, 'string');
  assert.equal(last().url, '/api/campaign');
  assert.equal(last().init.headers.Authorization, undefined);
});
await check('the public campaign wrapper, signed in: the same campaign, with Authorization: Bearer <token>', async () => {
  setAuthToken(null);
  const signedOut = await getCampaign();
  for (const token of ['token-u-exec', 'token-u-studenta', 'token-u-int-content']) {
    setAuthToken(token);
    const campaign = await getCampaign();
    assert.equal(last().url, '/api/campaign');
    assert.equal(last().init.headers.Authorization, `Bearer ${token}`);
    assert.deepEqual(Object.keys(campaign), Object.keys(signedOut));
    assert.equal(campaign.id, signedOut.id);
  }
});
await check('a JSON POST sets Content-Type and returns the body: sign-in', async () => {
  const answer = await api.post('/api/auth/login', { auth: false, json: { email: 'exec@clubflow.test', password: 'exec-demo' } });
  assert.deepEqual([answer.token, answer.user.role], ['token-u-exec', 'executive']);
  assert.equal(last().init.headers['Content-Type'], 'application/json');
});
await check('an authenticated request carries Authorization: Bearer <token>', async () => {
  setAuthToken('token-u-studenta');
  assert.equal((await api.get('/api/auth/me')).id, 'u-studenta');
  assert.equal(last().init.headers.Authorization, 'Bearer token-u-studenta');
});
await check('query parameters go through URLSearchParams; empty ones are left out', async () => {
  setAuthToken('token-u-exec');
  const list = await api.get('/api/applications', { query: { q: 'bảo anh', status: 'submitted', positionId: '', page: 1, sort: undefined } });
  assert.equal(last().url, '/api/applications?q=b%E1%BA%A3o+anh&status=submitted&page=1');
  assert.deepEqual(list.items.map((a) => a.id), ['A01', 'A02']);
});
await check('the error shape is kept whole: code, message, fields, details (400 with two fields)', async () => {
  const error = await failure(api.post('/api/auth/login', { auth: false, json: {} }));
  assert.ok(error instanceof ApiError);
  assert.deepEqual([error.kind, error.status, error.code], ['api', 400, 'VALIDATION_FAILED']);
  assert.deepEqual(error.fields.map((f) => f.field), ['email', 'password']);
  assert.deepEqual(error.details, []);
});
await check('a 409 keeps its details (the confirmation blockers)', async () => {
  const error = await failure(api.post('/api/schedule/confirm'));
  assert.deepEqual([error.status, error.code], [409, 'CONFIRMATION_BLOCKED']);
  assert.ok(error.details.length >= 3 && error.details.every((d) => d.code && d.message && Array.isArray(d.ids)));
});
await check('401 INVALID_CREDENTIALS does not end a session; 401 UNAUTHENTICATED ends the one whose token was refused', async () => {
  const refused = [];
  setUnauthenticatedHandler((token) => refused.push(token));
  setAuthToken('token-u-exec');
  const wrong = await failure(api.post('/api/auth/login', { auth: false, json: { email: 'exec@clubflow.test', password: 'no' } }));
  assert.deepEqual([wrong.status, wrong.code, refused], [401, 'INVALID_CREDENTIALS', []]);
  setAuthToken('token-u-nobody');
  const expired = await failure(api.get('/api/auth/me'));
  assert.deepEqual([expired.status, expired.code, refused], [401, 'UNAUTHENTICATED', ['token-u-nobody']]);
});
await check('403 and 404 are plain errors: the session handler is not called', async () => {
  const refused = [];
  setUnauthenticatedHandler((token) => refused.push(token));
  setAuthToken('token-u-studenta');
  assert.deepEqual([(await failure(api.get('/api/schedule'))).status, (await failure(api.get('/api/my/applications/A99'))).status, refused], [403, 404, []]);
});
await check('multipart: FormData is sent as it is, without a Content-Type of ours', async () => {
  setAuthToken('token-u-studentb');
  const form = new FormData();
  form.append('positionId', 'pos-unknown');
  const error = await failure(api.post('/api/my/applications', { form }));
  assert.equal(last().init.headers['Content-Type'], undefined);
  assert.ok(last().init.body instanceof FormData);
  assert.deepEqual([error.status, error.fields.map((f) => f.field)], [400, ['positionId']], 'the API read the multipart part');
});
await check('a protected PDF is fetched with the header and comes back as a Blob with its file name', async () => {
  setAuthToken('token-u-studenta');
  const file = await api.getFile('/api/applications/A01/cv');
  assert.equal(last().init.headers.Authorization, 'Bearer token-u-studenta');
  assert.deepEqual([file.type, file.fileName, file.blob.size], ['application/pdf', 'A01-CV.pdf', 44542]);
  assert.equal(new TextDecoder().decode((await file.blob.arrayBuffer()).slice(0, 5)), '%PDF-');
});
await check('a CSV export comes back as a Blob with its file name', async () => {
  setAuthToken('token-u-exec');
  const file = await api.getFile('/api/exports/applications', { query: { status: 'shortlisted' } });
  assert.deepEqual([file.type, file.fileName], ['text/csv; charset=utf-8', 'clubflow-applications.csv']);
  assert.ok((await file.blob.text()).includes('"Application ID"'));
});
await check('a refused file is an ApiError, never a Blob: another student\'s CV (403), no token (401), no such application (404)', async () => {
  setUnauthenticatedHandler(() => {});
  setAuthToken('token-u-studenta');
  const forbidden = await failure(api.getFile('/api/applications/A03/cv'));
  assert.deepEqual([forbidden instanceof ApiError, forbidden.status, forbidden.code], [true, 403, 'FORBIDDEN']);
  assert.equal((await failure(api.getFile('/api/applications/A99/cv'))).status, 404);
  setAuthToken(null);
  assert.equal((await failure(api.getFile('/api/applications/A01/cv'))).code, 'UNAUTHENTICATED');
});
await check('a cancelled request fails as "aborted", which screens do not show', async () => {
  const controller = new AbortController();
  const pending = failure(api.get('/api/campaign', { auth: false, signal: controller.signal }));
  controller.abort();
  const error = await pending;
  assert.deepEqual([error.kind, isAborted(error)], ['aborted', true]);
});
await check('no answer at all is a "network" error with a message for the user', async () => {
  globalThis.fetch = (url, init) => realFetch(`http://localhost:9${url}`, init); // nothing listens there
  const error = await failure(api.get('/api/campaign', { auth: false }));
  assert.deepEqual([error.kind, error.status, isAborted(error)], ['network', 0, false]);
  assert.match(error.message, /could not be reached/);
});
await check('an answer that is not the API\'s (HTML where JSON is expected, a bare 502) is "unavailable", not a crash', async () => {
  globalThis.fetch = async () => new Response('<!doctype html><title>ClubFlow</title>', { status: 200, headers: { 'Content-Type': 'text/html' } });
  assert.deepEqual([(await failure(api.get('/api/campaign', { auth: false }))).kind], ['unavailable']);
  assert.equal((await failure(api.getFile('/api/applications/A01/cv'))).kind, 'unavailable');
  globalThis.fetch = async () => new Response('Bad Gateway', { status: 502 });
  const error = await failure(api.get('/api/campaign', { auth: false }));
  assert.deepEqual([error.kind, error.status, error.code], ['unavailable', 502, 'UNEXPECTED_RESPONSE']);
});
await check('a path that is not relative to /api is refused before anything is sent', async () => {
  await assert.rejects(api.get('http://localhost:3001/api/campaign'), /relative/);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
