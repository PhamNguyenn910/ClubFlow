// Behaviour tests of the mock beyond the examples of docs/api/. Node built-ins only.
//
//   node mock/test/api-test.mjs            runs every group
//   node mock/test/api-test.mjs clock      runs the groups whose name contains "clock"
//
// The script starts its own mock processes on ports 3101 and up (TEST_PORT changes the first
// one), so it does not need, and does not touch, a mock running on port 3001. Every group gets a
// freshly started mock. The official check of the contract examples is tools/contract-check.mjs.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SERVER = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server.mjs');
let nextPort = Number(process.env.TEST_PORT || 3101);
const running = new Set();

// ---------------------------------------------------------------- helpers

/** Starts a mock with the given environment and waits until it listens. */
async function start(env = {}, port = nextPort++) {
  const child = spawn(process.execPath, [SERVER], { env: { PATH: process.env.PATH, PORT: String(port), ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  running.add(child);
  const mock = { port, base: `http://localhost:${port}`, log: '', child };
  child.stdout.on('data', (d) => { mock.log += d; });
  child.stderr.on('data', (d) => { mock.log += d; });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`the mock did not start on port ${port}: ${mock.log}`)), 5000);
    child.stdout.on('data', () => { if (mock.log.includes('ClubFlow mock API')) { clearTimeout(timer); resolve(); } });
    // 'close' comes after the output was read, so the message of a mock that refuses to start is in the log
    child.on('close', (code) => { clearTimeout(timer); running.delete(child); reject(new Error(`the mock exited with code ${code}: ${mock.log}`)); });
  });
  mock.stop = () => new Promise((resolve) => { running.delete(child); child.removeAllListeners('close'); child.on('close', resolve); child.kill(); });
  /** One request. `as` is a demo account name; `json` a JSON body; `form` a FormData; `raw` any body. */
  mock.call = async (method, target, { as, token, json, form, raw, headers = {} } = {}) => {
    const h = { ...headers };
    if (as) h.Authorization = `Bearer ${TOKENS[as]}`;
    if (token) h.Authorization = `Bearer ${token}`;
    if (json !== undefined) h['Content-Type'] = 'application/json';
    const t0 = Date.now();
    const r = await fetch(mock.base + target, { method, headers: h, body: json !== undefined ? JSON.stringify(json) : form || raw });
    const bytes = Buffer.from(await r.arrayBuffer());
    const type = r.headers.get('content-type') || '';
    let body = null;
    if (type.startsWith('application/json')) body = JSON.parse(bytes.toString('utf8'));
    return { status: r.status, body, bytes, type, headers: r.headers, ms: Date.now() - t0, code: body?.error?.code };
  };
  for (const m of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) mock[m.toLowerCase()] = (target, options) => mock.call(m, target, options);
  return mock;
}

const TOKENS = {
  exec: 'token-u-exec', studentA: 'token-u-studenta', studentB: 'token-u-studentb',
  'int-content': 'token-u-int-content', 'int-comms': 'token-u-int-comms', 'int-design': 'token-u-int-design',
};
const EXEC = { as: 'exec' };
const fieldsOf = (r) => r.body.error.fields.map((f) => f.field);
const codesOf = (issues) => issues.map((i) => i.code);
const rowOf = (schedule, id) => schedule.rows.find((r) => r.applicationId === id);
const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** A small but complete PDF of exactly `size` bytes (it ends with %%EOF). */
function pdf(size = 600) {
  const head = '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n';
  const tail = '\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n';
  return Buffer.from(head + '%'.padEnd(size - head.length - tail.length, ' ') + tail, 'latin1');
}

/** The application form. Any part can be replaced or removed (value undefined). */
function form(parts = {}) {
  const p = {
    positionId: 'pos-events', email: 'quan.huynh@clubflow.test', phone: '+84912345678',
    motivation: 'I would like to help run events for the club.', availabilityWindowIds: ['win-1', 'win-2', 'win-3'],
    cv: { data: pdf(), name: 'cv.pdf', type: 'application/pdf' }, ...parts,
  };
  const fd = new FormData();
  for (const [key, value] of Object.entries(p)) {
    if (value === undefined) continue;
    for (const v of Array.isArray(value) ? value : [value]) {
      if (v && v.data) fd.append(key, new Blob([v.data], { type: v.type || 'application/pdf' }), v.name || 'cv.pdf');
      else fd.append(key, v);
    }
  }
  return fd;
}

/** The campaign configuration as the form would send it back: the working copy without the read-only fields. */
async function configuration(mock) {
  const { body } = await mock.get('/api/campaign/draft', EXEC);
  const { name, club, description, instructions, opensOn, closesOn, interviewDate } = body;
  return {
    name, club, description, instructions, opensOn, closesOn, interviewDate,
    positions: body.positions.map(({ applicationCount, ...p }) => p),
    availabilityWindows: body.availabilityWindows,
  };
}

async function setupBody(mock) {
  const { body } = await mock.get('/api/interview-setup', EXEC);
  return {
    slotMinutes: body.slotMinutes,
    roomIds: body.rooms.filter((r) => r.selected).map((r) => r.id),
    interviewers: body.interviewers.map(({ id, positionIds, availability }) => ({ id, positionIds, availability })),
  };
}

const GENERATE = { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 };
const shortlist = (mock, id) => mock.patch(`/api/applications/${id}`, { ...EXEC, json: { screeningStatus: 'shortlisted' } });

/**
 * Default fixture -> a draft that can be confirmed: A01 and A02 shortlisted, a generated draft,
 * A06 assigned by hand in the afternoon, applications closed early.
 */
async function readyToConfirm(mock) {
  for (const id of ['A01', 'A02']) assert.equal((await shortlist(mock, id)).status, 200);
  assert.equal((await mock.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).status, 200);
  const saved = await mock.put('/api/schedule/draft', { ...EXEC, json: { rows: [{ applicationId: 'A06', startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] } });
  assert.equal(saved.status, 200);
  assert.equal((await mock.post('/api/campaign/close-applications', EXEC)).status, 200);
}

async function confirmed(mock) {
  await readyToConfirm(mock);
  const r = await mock.post('/api/schedule/confirm', EXEC);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body;
}

/** True when a key with this name exists anywhere in a JSON value. */
const hasKey = (value, key) => value !== null && typeof value === 'object'
  && (Object.prototype.hasOwnProperty.call(value, key) || Object.values(value).some((v) => hasKey(v, key)));

// ---------------------------------------------------------------- the groups

const groups = [];
const group = (name, env, fn) => groups.push({ name, env, fn });

group('authentication and tokens', {}, async (m, t) => {
  await t('each demo account signs in and gets its fixed token', async () => {
    for (const [name, token] of Object.entries(TOKENS)) {
      const email = `${name.toLowerCase()}@clubflow.test`;
      const r = await m.post('/api/auth/login', { json: { email, password: `${name.toLowerCase()}-demo` } });
      assert.equal(r.status, 200, name);
      assert.equal(r.body.token, token);
      assert.equal(r.body.user.email, email);
      assert.equal((await m.get('/api/auth/me', { token: r.body.token })).body.id, r.body.user.id);
    }
  });
  await t('the e-mail is trimmed and compared without regard to case; the password exactly', async () => {
    assert.equal((await m.post('/api/auth/login', { json: { email: '  EXEC@ClubFlow.Test ', password: 'exec-demo' } })).status, 200);
    assert.equal((await m.post('/api/auth/login', { json: { email: 'exec@clubflow.test', password: 'Exec-Demo' } })).code, 'INVALID_CREDENTIALS');
    assert.equal((await m.post('/api/auth/login', { json: { email: 'nobody@clubflow.test', password: 'x' } })).code, 'INVALID_CREDENTIALS');
  });
  await t('400 comes before 401, names both fields, and a body that is not JSON is rejected on `body`', async () => {
    const r = await m.post('/api/auth/login', { json: {} });
    assert.equal(r.status, 400);
    assert.deepEqual(fieldsOf(r), ['email', 'password']);
    const bad = await m.post('/api/auth/login', { raw: '{"email":', headers: { 'Content-Type': 'application/json' } });
    assert.equal(bad.status, 400);
    assert.deepEqual(fieldsOf(bad), ['body']);
    assert.deepEqual(fieldsOf(await m.post('/api/auth/login', { json: ['a'] })), ['body']);
  });
  await t('an applicant of the fixture who is not a demo account can neither sign in nor be impersonated by a token', async () => {
    assert.equal((await m.post('/api/auth/login', { json: { email: 'khanhngoc.vo@clubflow.test', password: 'null' } })).status, 401);
    assert.equal((await m.get('/api/auth/me', { token: 'token-u-s241129' })).code, 'UNAUTHENTICATED');
  });
  await t('a token is accepted only in the Authorization header', async () => {
    assert.equal((await m.get('/api/auth/me?token=token-u-exec')).status, 401);
    assert.equal((await m.get('/api/auth/me', { headers: { Authorization: 'token-u-exec' } })).status, 401);
    assert.equal((await m.get('/api/auth/me', { headers: { Authorization: 'Basic token-u-exec' } })).status, 401);
    assert.equal((await m.get('/api/applications/A01/cv?token=token-u-exec')).status, 401);
  });
  await t('unknown paths and methods answer 404 in the error shape; garbage on the socket does not stop the server', async () => {
    for (const [method, target] of [['GET', '/api/nothing'], ['DELETE', '/api/campaign'], ['GET', '/'], ['POST', '/api/auth/logout'], ['GET', '/api/applications/A01/cv/extra']]) {
      const r = await m.call(method, target, EXEC);
      assert.equal(r.status, 404, `${method} ${target}`);
      assert.deepEqual(Object.keys(r.body.error), ['code', 'message', 'fields', 'details']);
      assert.equal(r.code, 'NOT_FOUND');
    }
    const reply = await new Promise((resolve) => {
      let text = '';
      const s = net.connect(m.port, 'localhost', () => { s.end('\u0000\u0001 not http at all\r\n\r\n'); });
      s.on('data', (d) => { text += d; });
      s.on('close', () => resolve(text));
      s.on('error', () => resolve(text));
    });
    assert.match(reply, /^HTTP\/1\.1 400 /);
    assert.equal((await m.get('/api/campaign')).status, 200);
  });
});

group('authorization of every endpoint', {}, async (m, t) => {
  // method, path, roles that may call it (null = public)
  const E = ['exec']; const A = ['studentA']; const I = ['int-content']; const ALL = ['exec', 'studentA', 'int-content'];
  const endpoints = [
    ['GET', '/api/auth/me', ALL], ['GET', '/api/campaign/draft', E], ['PUT', '/api/campaign/draft', E], ['POST', '/api/campaign/publish', E],
    ['POST', '/api/campaign/close-applications', E], ['GET', '/api/interview-setup', E], ['PUT', '/api/interview-setup', E],
    ['GET', '/api/my/applications', A], ['POST', '/api/my/applications', A], ['GET', '/api/my/applications/A01', A],
    ['GET', '/api/applications/A01/cv', ALL], ['GET', '/api/applications', E], ['GET', '/api/applications/A01', E], ['PATCH', '/api/applications/A01', E],
    ['GET', '/api/exports/applications', E], ['GET', '/api/schedule', E], ['POST', '/api/schedule/generate', E], ['POST', '/api/schedule/draft/check', E],
    ['PUT', '/api/schedule/draft', E], ['POST', '/api/schedule/confirm', E], ['GET', '/api/exports/schedule', E], ['GET', '/api/interviews', I],
    ['GET', '/api/interviews/A01', I], ['POST', '/api/interviews/A01/assessment', I], ['PUT', '/api/interviews/A01/outcome', ['exec', 'int-content']],
    ['GET', '/api/results', E], ['PUT', '/api/results/A01', E], ['POST', '/api/results/publish', E], ['GET', '/api/notifications', ALL],
  ];
  await t('29 protected endpoints answer 401 without a token and 403 to every role that is not listed', async () => {
    assert.equal(endpoints.length, 29);
    for (const [method, target, roles] of endpoints) {
      const anonymous = await m.call(method, target);
      assert.equal(anonymous.status, 401, `${method} ${target} without a token`);
      assert.equal(anonymous.code, 'UNAUTHENTICATED');
      assert.equal((await m.call(method, target, { token: 'token-u-nobody' })).status, 401);
      for (const role of ['exec', 'studentA', 'int-content']) {
        const r = await m.call(method, target, { as: role });
        if (roles.includes(role)) assert.notEqual(r.status, 401, `${method} ${target} as ${role}`);
        else {
          assert.equal(r.status, 403, `${method} ${target} as ${role}`);
          assert.equal(r.code, 'FORBIDDEN');
        }
      }
    }
  });
  await t('the two public endpoints need no token', async () => {
    assert.equal((await m.get('/api/campaign')).status, 200);
    assert.equal((await m.post('/api/auth/login', { json: { email: 'exec@clubflow.test', password: 'exec-demo' } })).status, 200);
  });
  await t('an applicant reads only their own applications and CVs; 404 comes before the owner check', async () => {
    assert.equal((await m.get('/api/my/applications/A01', { as: 'studentB' })).status, 403);
    assert.equal((await m.get('/api/applications/A01/cv', { as: 'studentB' })).status, 403);
    assert.equal((await m.get('/api/applications/A03/cv', { as: 'studentA' })).status, 403);
    assert.equal((await m.get('/api/my/applications/A77', { as: 'studentB' })).status, 404);
    assert.equal((await m.get('/api/applications/A77/cv', { as: 'studentB' })).status, 404);
    assert.deepEqual((await m.get('/api/my/applications', { as: 'studentB' })).body, { items: [] });
    assert.deepEqual((await m.get('/api/my/applications', { as: 'studentA' })).body.items.map((a) => a.id), ['A01', 'A02']);
  });
  await t('the internal screening note reaches the Executive only', async () => {
    await m.patch('/api/applications/A01', { ...EXEC, json: { internalNote: 'PRIVATE-NOTE-123' } });
    assert.equal((await m.get('/api/applications/A01', EXEC)).body.screening.internalNote, 'PRIVATE-NOTE-123');
    for (const target of ['/api/my/applications', '/api/my/applications/A01', '/api/notifications']) {
      const r = await m.get(target, { as: 'studentA' });
      assert.equal(hasKey(r.body, 'internalNote'), false, target);
      assert.equal(JSON.stringify(r.body).includes('PRIVATE-NOTE-123'), false, target);
    }
    assert.equal((await m.get('/api/exports/applications', EXEC)).bytes.toString('utf8').includes('PRIVATE-NOTE-123'), false);
  });
});

group('state: kept in memory, reset by a restart, tokens survive', {}, async (m, t) => {
  let restarted;
  await t('a change is visible to later requests and gone after a restart; the token still works', async () => {
    const token = (await m.post('/api/auth/login', { json: { email: 'exec@clubflow.test', password: 'exec-demo' } })).body.token;
    assert.equal((await shortlist(m, 'A01')).body.screening.status, 'shortlisted');
    assert.equal((await m.get('/api/applications/A01', { token })).body.screening.status, 'shortlisted');
    assert.equal((await m.post('/api/my/applications', { as: 'studentB', form: form() })).body.id, 'A09');
    await m.stop();
    restarted = await start({}, m.port);
    const after = await restarted.get('/api/applications/A01', { token });
    assert.equal(after.status, 200);
    assert.equal(after.body.screening.status, 'submitted');
    assert.equal((await restarted.get('/api/applications', { token })).body.stats[0].count, 8);
    assert.equal((await restarted.post('/api/my/applications', { as: 'studentB', form: form() })).body.id, 'A09');
  });
  await t('one line per request with method, path and status', async () => {
    await restarted.get('/api/applications?status=rejected', EXEC);
    await restarted.get('/api/nothing');
    await new Promise((r) => { setTimeout(r, 50); });
    assert.match(restarted.log, /^GET \/api\/applications\?status=rejected 200$/m);
    assert.match(restarted.log, /^GET \/api\/nothing 404$/m);
    assert.match(restarted.log, /^POST \/api\/my\/applications 201$/m);
  });
  if (restarted) await restarted.stop();
});

group('default fixture', {}, async (m, t) => {
  await t('campaign, positions, windows and the demo time', async () => {
    const c = (await m.get('/api/campaign')).body;
    assert.equal(c.id, 'camp-2026-autumn');
    assert.equal(c.name, 'HCS Recruitment 2026 — Autumn Intake');
    assert.equal(c.club, 'HCMUS Creative Society (HCS)');
    assert.deepEqual([c.opensOn, c.closesOn, c.interviewDate], ['2026-11-02', '2026-11-20', '2026-11-24']);
    assert.deepEqual([c.opensAt, c.closesAt, c.serverTime], ['2026-11-02T00:00:00+07:00', '2026-11-21T00:00:00+07:00', '2026-11-12T09:00:00+07:00']);
    assert.deepEqual([c.applicationState, c.closedEarly, c.scheduleConfirmedAt, c.resultsPublishedAt], ['open', false, null, null]);
    assert.deepEqual(c.positions.map((p) => [p.id, p.quota]), [['pos-content', 3], ['pos-comms', 2], ['pos-design', 2], ['pos-events', 3]]);
    assert.deepEqual(c.availabilityWindows.map((w) => `${w.id} ${w.startTime}-${w.endTime}`), ['win-1 09:00-10:00', 'win-2 10:00-11:00', 'win-3 11:00-12:00', 'win-4 14:00-15:00', 'win-5 15:00-16:00']);
    const d = (await m.get('/api/campaign/draft', EXEC)).body;
    assert.deepEqual([d.status, d.hasUnpublishedChanges], ['published', false]);
    assert.deepEqual(d.locks, { opensOn: true, closesOn: false, interviewDate: true, availabilityWindows: true, all: false });
  });
  await t('eight applications of seven students; A01 and A02 of Student A are submitted; Student B has none', async () => {
    const r = (await m.get('/api/applications?pageSize=50', EXEC)).body;
    assert.deepEqual(r.items.map((a) => `${a.id} ${a.screeningStatus}`), ['A01 submitted', 'A02 submitted', 'A03 shortlisted', 'A04 shortlisted', 'A05 shortlisted', 'A06 shortlisted', 'A07 rejected', 'A08 rejected']);
    assert.deepEqual(r.stats.map((s) => s.count), [8, 7, 2, 4, 2]);
    assert.deepEqual(r.pagination, { page: 1, pageSize: 50, totalItems: 8, totalPages: 1 });
    assert.deepEqual(r.items.slice(0, 2).map((a) => a.studentId), ['S241001', 'S241001']);
    assert.deepEqual((await m.get('/api/my/applications', { as: 'studentB' })).body.items, []);
  });
  await t('each seeded CV is a real PDF whose size is cvSizeBytes and whose text names its application', async () => {
    for (let n = 1; n <= 8; n++) {
      const id = `A0${n}`;
      const detail = (await m.get(`/api/applications/${id}`, EXEC)).body;
      const cv = await m.get(`/api/applications/${id}/cv`, EXEC);
      assert.equal(cv.status, 200);
      assert.equal(cv.type, 'application/pdf');
      assert.equal(cv.headers.get('content-disposition'), `inline; filename="${id}-CV.pdf"`);
      assert.equal(cv.bytes.length, detail.cvSizeBytes, id);
      assert.equal(cv.bytes.subarray(0, 5).toString('latin1'), '%PDF-');
      assert.ok(cv.bytes.subarray(-64).includes('%%EOF'));
      assert.ok(cv.bytes.includes(`fictional data; ${id}; ${detail.positionTitle};`), `${id}: the document names its application and position`);
    }
  });
  await t('the saved draft holds a real conflict, a proposed row and an unassigned row', async () => {
    const s = (await m.get('/api/schedule', EXEC)).body;
    assert.equal(s.state, 'draft');
    assert.deepEqual(s.parameters, { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 });
    assert.deepEqual(s.rows.map((r) => `${r.applicationId} ${r.status}`), ['A03 conflict', 'A04 proposed', 'A05 conflict', 'A06 unassigned']);
    assert.deepEqual(rowOf(s, 'A03').conflicts.map((c) => [c.type, c.withApplicationId]), [['interviewer', 'A05']]);
    assert.deepEqual(rowOf(s, 'A05').conflicts.map((c) => [c.type, c.withApplicationId]), [['interviewer', 'A03']]);
    assert.equal(rowOf(s, 'A06').reasonCode, 'NO_COMMON_TIME');
    assert.deepEqual(codesOf(s.blockers), ['APPLICATIONS_OPEN', 'UNREVIEWED_APPLICATIONS', 'UNASSIGNED_INTERVIEWS', 'SCHEDULE_CONFLICTS']);
    assert.equal(s.slots.length, 15);
    assert.deepEqual((await m.get('/api/results', EXEC)).body.items, []);
    assert.deepEqual((await m.get('/api/notifications', { as: 'studentA' })).body.items, []);
  });
});

group('clean-start fixture: a campaign created from nothing, then the whole flow', { MOCK_FIXTURE: 'clean' }, async (m, t) => {
  const draftOf = (over = {}) => ({
    name: 'HCS Spring Intake 2027', club: 'HCMUS Creative Society (HCS)', description: 'A new campaign.', instructions: 'Send one application per position.',
    opensOn: '2026-11-10', closesOn: '2026-11-18', interviewDate: '2026-11-21',
    positions: [{ id: null, department: 'Media', title: 'Photographer', quota: 2, description: 'Photograph events.', requirements: 'A camera.' }],
    availabilityWindows: [{ id: null, startTime: '08:00', endTime: '09:00' }, { id: null, startTime: '09:00', endTime: '10:00' }, { id: null, startTime: '13:00', endTime: '14:00' }],
    ...over,
  });
  await t('the first answers are the documented empty state', async () => {
    const none = await m.get('/api/campaign');
    assert.equal(none.status, 404);
    assert.equal(none.body.error.message, 'No campaign has been published yet.');
    assert.deepEqual((await m.get('/api/campaign/draft', EXEC)).body, {
      id: 'camp-new', status: 'draft', hasUnpublishedChanges: false, savedAt: null, publishedAt: null, applicationState: 'unpublished', closesAt: null,
      closedEarly: false, scheduleConfirmedAt: null, serverTime: '2026-11-12T09:00:00+07:00', locks: { opensOn: false, closesOn: false, interviewDate: false, availabilityWindows: false, all: false },
      name: '', club: 'HCMUS Creative Society (HCS)', description: '', instructions: '', opensOn: null, closesOn: null, interviewDate: null, positions: [], availabilityWindows: [],
    });
    const setup = (await m.get('/api/interview-setup', EXEC)).body;
    assert.deepEqual([setup.interviewDate, setup.slotMinutes, setup.locked], [null, 20, false]);
    assert.deepEqual(setup.rooms.map((r) => r.selected), [false, false, false, false]);
    assert.deepEqual(setup.interviewers.map((i) => [i.id, i.positionIds.length, i.availability.length]), [['u-int-comms', 0, 0], ['u-int-content', 0, 0], ['u-int-design', 0, 0]]);
    const list = (await m.get('/api/applications', EXEC)).body;
    assert.deepEqual(list.items, []);
    assert.deepEqual(list.stats, ['applications', 'applicants', 'submitted', 'shortlisted', 'rejected'].map((key) => ({ key, count: 0 })));
    assert.deepEqual((await m.get('/api/my/applications', { as: 'studentA' })).body, { items: [] });
    assert.equal((await m.post('/api/my/applications', { as: 'studentA', form: form() })).code, 'CAMPAIGN_NOT_OPEN');
    const s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual([s.state, s.rows, s.slots], ['none', [], []]);
    assert.deepEqual(s.parameters, { date: null, windowStart: null, windowEnd: null, slotMinutes: 20 });
    assert.deepEqual(codesOf(s.blockers), ['APPLICATIONS_OPEN', 'NO_SHORTLISTED_APPLICATIONS']);
    assert.deepEqual((await m.get('/api/interviews', { as: 'int-content' })).body, { scheduleConfirmedAt: null, items: [] });
    const results = (await m.get('/api/results', EXEC)).body;
    assert.deepEqual([results.items, codesOf(results.blockers)], [[], ['SCHEDULE_NOT_CONFIRMED']]);
    assert.deepEqual((await m.get('/api/notifications', EXEC)).body, { items: [] });
    assert.equal((await m.post('/api/campaign/close-applications', EXEC)).code, 'CAMPAIGN_NOT_OPEN');
    assert.equal((await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).code, 'NO_SHORTLISTED_APPLICATIONS');
    assert.equal((await m.put('/api/schedule/draft', { ...EXEC, json: { rows: [] } })).code, 'SCHEDULE_NOT_GENERATED');
    assert.equal((await m.post('/api/schedule/confirm', EXEC)).code, 'CONFIRMATION_BLOCKED');
  });
  await t('publishing the empty working copy fails field by field and stores nothing', async () => {
    const empty = await configuration(m);
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: empty });
    assert.equal(r.status, 400);
    assert.deepEqual(fieldsOf(r), ['name', 'description', 'instructions', 'opensOn', 'closesOn', 'interviewDate', 'positions', 'availabilityWindows']);
    assert.equal((await m.get('/api/campaign')).status, 404);
    assert.equal((await m.get('/api/campaign/draft', EXEC)).body.savedAt, null);
    const missing = await m.put('/api/campaign/draft', { ...EXEC, json: { name: 'x' } });
    assert.deepEqual(fieldsOf(missing), ['club', 'description', 'instructions', 'opensOn', 'closesOn', 'interviewDate', 'positions', 'availabilityWindows']);
  });
  await t('Save as Draft keeps an unfinished campaign; rows get ids; nobody else sees it', async () => {
    const r = await m.put('/api/campaign/draft', { ...EXEC, json: draftOf({ name: 'HCS Spring', closesOn: null, positions: [{ id: null, department: '', title: 'Photographer', quota: null, description: '', requirements: '' }] }) });
    assert.equal(r.status, 200);
    assert.deepEqual([r.body.status, r.body.hasUnpublishedChanges, r.body.savedAt, r.body.closesOn], ['draft', false, '2026-11-12T09:00:00+07:00', null]);
    assert.deepEqual(r.body.positions.map((p) => [p.id, p.quota, p.applicationCount]), [['pos-1', null, 0]]);
    assert.deepEqual(r.body.availabilityWindows.map((w) => w.id), ['win-1', 'win-2', 'win-3']);
    assert.equal((await m.get('/api/campaign')).status, 404);
  });
  await t('publication checks dates, rows and windows', async () => {
    const saved = await configuration(m);
    const bad = draftOf({
      name: 'ab', opensOn: '2026-11-10', closesOn: '2026-11-11', interviewDate: '2026-11-11',
      positions: [{ ...saved.positions[0], department: 'Media', quota: 51, description: 'd', requirements: 'r' }, { id: null, department: 'media', title: 'photographer', quota: 1, description: 'd', requirements: 'r' }],
      availabilityWindows: [saved.availabilityWindows[0], { id: 'win-2', startTime: '08:30', endTime: '09:30' }, { id: 'win-3', startTime: '13:00', endTime: '12:00' }],
    });
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: bad });
    assert.equal(r.status, 400);
    assert.deepEqual(fieldsOf(r), ['name', 'closesOn', 'interviewDate', 'positions[0].quota', 'positions[1].title', 'availabilityWindows[1].startTime', 'availabilityWindows[2].endTime']);
    assert.match(r.body.error.fields[1].message, /cannot be before today \(2026-11-12\)/);
    assert.equal((await m.get('/api/campaign')).status, 404);
    const unknown = await m.post('/api/campaign/publish', { ...EXEC, json: draftOf({ positions: [{ id: 'pos-77', department: 'Media', title: 'Photographer', quota: 2, description: 'd', requirements: 'r' }] }) });
    assert.deepEqual(fieldsOf(unknown), ['positions[0].id']);
  });
  let config;
  await t('the first valid publication creates the campaign: open, nothing locked', async () => {
    const saved = await configuration(m);
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: draftOf({ positions: [{ ...saved.positions[0], department: 'Media', quota: 2, description: 'Photograph events.', requirements: 'A camera.' }, { id: null, department: 'Media', title: 'Editor', quota: 1, description: 'Edit.', requirements: 'Patience.' }], availabilityWindows: saved.availabilityWindows }) });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.deepEqual([r.body.status, r.body.hasUnpublishedChanges, r.body.applicationState, r.body.closesAt, r.body.closedEarly], ['published', false, 'open', '2026-11-19T00:00:00+07:00', false]);
    assert.deepEqual(r.body.locks, { opensOn: false, closesOn: false, interviewDate: false, availabilityWindows: false, all: false });
    assert.deepEqual(r.body.positions.map((p) => p.id), ['pos-1', 'pos-2']);
    const c = await m.get('/api/campaign');
    assert.equal(c.status, 200);
    assert.deepEqual([c.body.id, c.body.name, c.body.applicationState, c.body.publishedAt], ['camp-new', 'HCS Spring Intake 2027', 'open', '2026-11-12T09:00:00+07:00']);
    config = await configuration(m);
    // before the first application the dates and the windows can still change
    const moved = await m.post('/api/campaign/publish', { ...EXEC, json: { ...config, interviewDate: '2026-11-22' } });
    assert.equal(moved.status, 200);
    assert.equal((await m.get('/api/interview-setup', EXEC)).body.interviewDate, '2026-11-22');
    config = await configuration(m);
  });
  await t('the first application activates the locks; a position with applications cannot be removed', async () => {
    const setup = await setupBody(m);
    setup.roomIds = ['room-c305'];
    setup.interviewers[0].positionIds = ['pos-1', 'pos-2'];
    setup.interviewers[0].availability = [{ startTime: '08:00', endTime: '10:00' }];
    assert.equal((await m.put('/api/interview-setup', { ...EXEC, json: setup })).status, 200);
    const a = await m.post('/api/my/applications', { as: 'studentA', form: form({ positionId: 'pos-1' }) });
    assert.equal(a.status, 201, JSON.stringify(a.body));
    assert.deepEqual([a.body.id, a.body.positionTitle, a.body.fullName, a.body.screening.status], ['A01', 'Photographer', 'Nguyễn Trần Bảo Anh', 'submitted']);
    const d = (await m.get('/api/campaign/draft', EXEC)).body;
    assert.deepEqual(d.locks, { opensOn: true, closesOn: false, interviewDate: true, availabilityWindows: true, all: false });
    assert.deepEqual(d.positions.map((p) => p.applicationCount), [1, 0]);
    const locked = await m.post('/api/campaign/publish', { ...EXEC, json: { ...config, opensOn: '2026-11-09', interviewDate: '2026-11-23', availabilityWindows: config.availabilityWindows.slice().reverse() } });
    assert.equal(locked.code, 'CAMPAIGN_FIELD_LOCKED');
    assert.deepEqual(fieldsOf(locked), ['opensOn', 'interviewDate', 'availabilityWindows']);
    const removed = await m.put('/api/campaign/draft', { ...EXEC, json: { ...config, positions: config.positions.slice(1) } });
    assert.equal(removed.code, 'POSITION_HAS_APPLICATIONS');
    assert.deepEqual(removed.body.error.details[0].ids, ['pos-1']);
    // a position without applications can still go, and the deadline can still move
    const ok = await m.post('/api/campaign/publish', { ...EXEC, json: { ...config, closesOn: '2026-11-19', positions: config.positions.slice(0, 1) } });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.closesAt, '2026-11-20T00:00:00+07:00');
    assert.deepEqual((await m.get('/api/interview-setup', EXEC)).body.interviewers[0].positionIds, ['pos-1'], 'the removed position leaves the setup');
  });
  await t('screening, schedule, interview, decision, publication and notification work on the new campaign', async () => {
    assert.equal((await shortlist(m, 'A01')).status, 200);
    const none = (await m.get('/api/schedule', EXEC)).body; // shortlisted, but no draft generated yet
    assert.deepEqual([none.state, none.parameters, none.generatedAt], ['none', { date: '2026-11-22', windowStart: '08:00', windowEnd: '14:00', slotMinutes: 20 }, null]);
    assert.deepEqual(none.rows.map((r) => [r.applicationId, r.status, r.reasonCode]), [['A01', 'unassigned', 'NOT_GENERATED']]);
    assert.equal((await m.put('/api/schedule/draft', { ...EXEC, json: { rows: [{ applicationId: 'A01', startTime: '08:00', interviewerId: 'u-int-comms', roomId: 'room-c305' }] } })).code, 'SCHEDULE_NOT_GENERATED');
    const g = await m.post('/api/schedule/generate', { ...EXEC, json: { date: '2026-11-22', windowStart: '08:00', windowEnd: '10:00', slotMinutes: 30 } });
    assert.equal(g.status, 200, JSON.stringify(g.body));
    assert.deepEqual(g.body.rows.map((r) => [r.applicationId, r.status, r.startTime, r.endTime, r.interviewerId, r.roomId]), [['A01', 'proposed', '08:00', '08:30', 'u-int-comms', 'room-c305']]);
    assert.equal((await m.post('/api/campaign/close-applications', EXEC)).status, 200);
    const c = await m.post('/api/schedule/confirm', EXEC);
    assert.equal(c.status, 200, JSON.stringify(c.body));
    assert.equal((await m.get('/api/campaign')).body.serverTime, '2026-11-23T09:00:00+07:00');
    const assessed = await m.post('/api/interviews/A01/assessment', { as: 'int-comms', json: { comments: 'Fine.' } });
    assert.equal(assessed.status, 201);
    assert.equal((await m.put('/api/results/A01', { ...EXEC, json: { decision: 'pass' } })).status, 200);
    assert.equal((await m.post('/api/results/publish', EXEC)).status, 200);
    const mine = (await m.get('/api/my/applications/A01', { as: 'studentA' })).body;
    assert.deepEqual([mine.finalResult.decision, mine.interview.date, mine.interview.roomName], ['pass', '2026-11-22', 'C305']);
    assert.deepEqual((await m.get('/api/notifications', { as: 'studentA' })).body.items.map((n) => [n.id, n.applicationId, n.title]), [['N01', 'A01', 'Final result for Photographer']]);
  });
});

group('mode: normal and slow', {}, async (m, t) => {
  const slow = await start({ MOCK_MODE: 'slow' });
  await t('normal answers after about 150 ms, slow after about 2 s, with the same answers', async () => {
    for (const [target, options] of [['/api/campaign', {}], ['/api/applications?pageSize=3', EXEC], ['/api/schedule', EXEC], ['/api/applications/A99', EXEC]]) {
      const a = await m.get(target, options);
      const b = await slow.get(target, options);
      assert.ok(a.ms >= 140 && a.ms < 1000, `normal ${target}: ${a.ms} ms`);
      assert.ok(b.ms >= 1950 && b.ms < 4000, `slow ${target}: ${b.ms} ms`);
      assert.equal(b.status, a.status);
      assert.deepEqual(b.body, a.body);
    }
  });
  await t('slow mode keeps the business behaviour: a write is applied', async () => {
    const r = await shortlist(slow, 'A02');
    assert.ok(r.ms >= 1950);
    assert.equal(r.body.screening.status, 'shortlisted');
    assert.equal((await slow.get('/api/my/applications/A02', { as: 'studentA' })).body.screening.status, 'shortlisted');
  });
  await slow.stop();
});

group('mode: error', { MOCK_MODE: 'error' }, async (m, t) => {
  let token;
  await t('sign-in still works, also its own 400 and 401', async () => {
    const r = await m.post('/api/auth/login', { json: { email: 'studenta@clubflow.test', password: 'studenta-demo' } });
    assert.equal(r.status, 200);
    token = r.body.token;
    assert.equal((await m.post('/api/auth/login', { json: { email: 'studenta@clubflow.test', password: 'no' } })).status, 401);
    assert.equal((await m.post('/api/auth/login', { json: {} })).status, 400);
  });
  await t('every other request answers 500 INTERNAL_ERROR in the error shape, with or without a token', async () => {
    const calls = [['GET', '/api/campaign', {}], ['GET', '/api/auth/me', { token }], ['GET', '/api/auth/me', {}], ['GET', '/api/my/applications', { token }],
      ['PATCH', '/api/applications/A01', { ...EXEC, json: { screeningStatus: 'shortlisted' } }], ['POST', '/api/my/applications', { as: 'studentB', form: form() }],
      ['GET', '/api/applications/A01/cv', EXEC], ['GET', '/api/exports/schedule', EXEC], ['POST', '/api/schedule/confirm', EXEC], ['GET', '/api/nothing', {}]];
    for (const [method, target, options] of calls) {
      const r = await m.call(method, target, options);
      assert.equal(r.status, 500, `${method} ${target}`);
      assert.deepEqual(Object.keys(r.body.error), ['code', 'message', 'fields', 'details']);
      assert.deepEqual([r.body.error.code, r.body.error.fields, r.body.error.details], ['INTERNAL_ERROR', [], []]);
    }
  });
  await t('restarted in normal mode, the token from before works and the refused writes left nothing behind', async () => {
    await m.stop();
    const normal = await start({}, m.port);
    assert.equal((await normal.get('/api/auth/me', { token })).body.id, 'u-studenta');
    assert.equal((await normal.get('/api/my/applications', { token })).body.items.length, 2);
    await normal.stop();
  });
});

group('mode: empty', { MOCK_MODE: 'empty' }, async (m, t) => {
  await t('single objects answer, every list in them is []', async () => {
    assert.equal((await m.post('/api/auth/login', { json: { email: 'exec@clubflow.test', password: 'exec-demo' } })).body.user.id, 'u-exec');
    assert.equal((await m.get('/api/auth/me', EXEC)).body.fullName, 'Đỗ Ngọc Minh Thư');
    const c = (await m.get('/api/campaign')).body;
    assert.deepEqual([c.name, c.positions, c.availabilityWindows], ['HCS Recruitment 2026 — Autumn Intake', [], []]);
    const d = (await m.get('/api/campaign/draft', EXEC)).body;
    assert.deepEqual([d.status, d.positions, d.availabilityWindows, d.locks.opensOn], ['published', [], [], true]);
    const setup = (await m.get('/api/interview-setup', EXEC)).body;
    assert.deepEqual([setup.slotMinutes, setup.rooms, setup.interviewers], [20, [], []]);
    const one = (await m.get('/api/applications/A01', EXEC)).body;
    assert.deepEqual([one.id, one.availabilityWindowIds, one.screening.status], ['A01', [], 'submitted']);
    const mine = (await m.get('/api/my/applications/A01', { as: 'studentA' })).body;
    assert.deepEqual([mine.id, mine.availabilityWindowIds], ['A01', []]);
  });
  await t('collections are empty and their totals are 0', async () => {
    assert.deepEqual((await m.get('/api/applications', EXEC)).body, { items: [], pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 0 }, stats: [] });
    assert.deepEqual((await m.get('/api/my/applications', { as: 'studentA' })).body, { items: [] });
    const s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual([s.state, s.rows, s.blockers, s.slots, s.parameters.slotMinutes], ['draft', [], [], [], 20]);
    assert.deepEqual((await m.get('/api/interviews', { as: 'int-content' })).body, { scheduleConfirmedAt: null, items: [] });
    assert.deepEqual((await m.get('/api/results', EXEC)).body, { scheduleConfirmedAt: null, publishedAt: null, items: [], blockers: [], warnings: [] });
    assert.deepEqual((await m.get('/api/notifications', { as: 'studentA' })).body, { items: [] });
  });
  await t('error answers are not emptied; exports are the header line only; a CV is still a file', async () => {
    const blocked = await m.post('/api/schedule/confirm', EXEC);
    assert.equal(blocked.code, 'CONFIRMATION_BLOCKED');
    assert.ok(blocked.body.error.details.length >= 3);
    const invalid = await m.get('/api/applications?page=0', EXEC);
    assert.deepEqual(fieldsOf(invalid), ['page']);
    const csv1 = (await m.get('/api/exports/applications', EXEC)).bytes.toString('utf8');
    assert.equal(csv1, '\uFEFF"Application ID","Student ID","Applicant","Position","Department","Submitted at","CV screening"\r\n');
    const csv2 = (await m.get('/api/exports/schedule', EXEC)).bytes.toString('utf8');
    assert.equal(csv2, '\uFEFF"Application ID","Applicant","Student ID","Position","Date","Start","End","Interviewer","Room","Status"\r\n');
    assert.equal((await m.get('/api/applications/A01/cv', EXEC)).bytes.length, 44542);
  });
});

group('applications: submission, validation, duplicates', {}, async (m, t) => {
  await t('a valid form with new values creates A09 with the account\'s identity and the form\'s contact details', async () => {
    const file = pdf(1234);
    const fd = form({ positionId: 'pos-events', email: '  quan.private@example.org ', phone: '+84987654321', availabilityWindowIds: ['win-5', 'win-2', 'win-2', 'win-4', 'win-1'], cv: { data: file, name: 'C:\\Users\\quan\\My CV (final).pdf' }, fullName: 'Somebody Else', studentId: 'S000000' });
    const r = await m.post('/api/my/applications', { as: 'studentB', form: fd });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const a = r.body;
    assert.deepEqual([a.id, a.positionId, a.positionTitle, a.department, a.submittedAt], ['A09', 'pos-events', 'Event Coordinator', 'Event Operations', '2026-11-12T09:00:00+07:00']);
    assert.deepEqual([a.fullName, a.studentId, a.faculty], ['Huỳnh Lê Minh Quân', 'S241507', 'Mathematics and Computer Science']);
    assert.deepEqual([a.email, a.phone], ['quan.private@example.org', '+84987654321']);
    assert.deepEqual(a.availabilityWindowIds, ['win-1', 'win-2', 'win-4', 'win-5']);
    assert.deepEqual([a.cvFileName, a.cvSizeBytes], ['My CV (final).pdf', 1234]);
    assert.deepEqual([a.screening, a.interview.startTime, a.finalResult], [{ status: 'submitted', message: null }, null, { decision: null, publishedAt: null }]);
    const cv = await m.get('/api/applications/A09/cv', { as: 'studentB' });
    assert.ok(cv.bytes.equals(file), 'the uploaded bytes come back unchanged');
    assert.equal(cv.headers.get('content-disposition'), 'inline; filename="My CV (final).pdf"');
    assert.equal((await m.get('/api/applications/A09/cv', { as: 'studentA' })).status, 403);
    assert.deepEqual((await m.get('/api/applications', EXEC)).body.stats.map((s) => s.count), [9, 8, 3, 4, 2]);
    assert.equal((await m.get('/api/campaign/draft', EXEC)).body.positions[3].applicationCount, 3);
  });
  await t('the content decides what a PDF is, not the name or the declared type', async () => {
    const fake = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-design', cv: { data: Buffer.from('PK\u0003\u0004 not a pdf'), name: 'cv.pdf', type: 'application/pdf' } }) });
    assert.deepEqual([fake.status, fieldsOf(fake)], [400, ['cv']]);
    assert.equal(fake.body.error.fields[0].message, 'The CV must be a PDF file.');
    const real = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-design', cv: { data: pdf(), name: 'résumé.txt', type: 'text/plain' } }) });
    assert.equal(real.status, 201);
    assert.equal(real.body.cvFileName, 'résumé.txt');
    const cv = await m.get(`/api/applications/${real.body.id}/cv`, EXEC);
    assert.equal(cv.headers.get('content-disposition'), "inline; filename=\"r_sum_.txt\"; filename*=UTF-8''r%C3%A9sum%C3%A9.txt");
  });
  await t('the size limit is 5 242 880 bytes of the file itself', async () => {
    const limit = 5 * 1024 * 1024;
    const over = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-comms', cv: { data: pdf(limit + 1) } }) });
    assert.equal(over.status, 400);
    assert.equal(over.body.error.fields[0].message, `The CV is ${limit + 1} bytes; the limit is 5 MB (${limit} bytes).`);
    const exact = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-comms', cv: { data: pdf(limit) } }) });
    assert.equal(exact.status, 201);
    assert.equal(exact.body.cvSizeBytes, limit);
    const huge = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-content', cv: { data: pdf(17 * 1024 * 1024) } }) });
    assert.deepEqual([huge.status, fieldsOf(huge)], [400, ['body']]);
    assert.equal((await m.get('/api/campaign')).status, 200, 'the server is still answering');
  });
  await t('every other part is checked and all problems are reported together, in the order of the table', async () => {
    const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' \n\t ');
    const bad = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-content', email: 'not an email', phone: '09-123', motivation: words(301), availabilityWindowIds: ['win-1', 'win-9'], cv: undefined }) });
    assert.equal(bad.status, 400);
    assert.deepEqual(fieldsOf(bad), ['email', 'phone', 'motivation', 'availabilityWindowIds', 'cv']);
    assert.equal(bad.body.error.fields[2].message, 'The motivation statement has 301 words; the limit is 300.');
    const empty = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-content', email: ' ', phone: '', motivation: '   ', availabilityWindowIds: ['win-1', 'win-1'], cv: { data: Buffer.alloc(0) } }) });
    assert.deepEqual(fieldsOf(empty), ['email', 'phone', 'motivation', 'availabilityWindowIds', 'cv']);
    assert.match(empty.body.error.fields[3].message, /1 was chosen/);
    const two = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-content', cv: [{ data: pdf() }, { data: pdf() }] }) });
    assert.deepEqual(fieldsOf(two), ['cv']);
    assert.deepEqual(fieldsOf(await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: undefined }) })), ['positionId']);
    assert.deepEqual(fieldsOf(await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-nothing' }) })), ['positionId']);
    assert.deepEqual(fieldsOf(await m.post('/api/my/applications', { as: 'studentB', json: { positionId: 'pos-content' } })), ['body']);
    const ok = await m.post('/api/my/applications', { as: 'studentB', form: form({ positionId: 'pos-content', motivation: words(300) }) });
    assert.equal(ok.status, 201, 'exactly 300 words are accepted');
    assert.equal((await m.get(`/api/applications/${ok.body.id}`, EXEC)).body.motivationWordCount, 300);
  });
  await t('a second application for the same position leads to the existing one, whatever else is in the form', async () => {
    const r = await m.post('/api/my/applications', { as: 'studentA', form: form({ positionId: 'pos-content', phone: 'x', cv: undefined }) });
    assert.deepEqual([r.status, r.code, r.body.error.details[0].ids], [409, 'DUPLICATE_APPLICATION', ['A01']]);
    const other = await m.post('/api/my/applications', { as: 'studentA', form: form({ positionId: 'pos-design' }) });
    assert.equal(other.status, 201, 'another position is a separate application');
    assert.deepEqual((await m.get('/api/my/applications', { as: 'studentA' })).body.items.map((a) => a.positionId), ['pos-content', 'pos-comms', 'pos-design']);
  });
  await t('an upload that starts like a PDF but is no complete document is accepted and answered as a small valid page', async () => {
    const padded = Buffer.alloc(2048, 0x20);
    padded.write('%PDF-1.4\n%padded test file\n', 0, 'latin1');
    const r = await m.post('/api/my/applications', { as: 'studentA', form: form({ positionId: 'pos-events', cv: { data: padded, name: 'cv.pdf' } }) });
    assert.deepEqual([r.status, r.body.cvFileName, r.body.cvSizeBytes], [201, 'cv.pdf', 2048]);
    const cv = await m.get(`/api/applications/${r.body.id}/cv`, { as: 'studentA' });
    assert.deepEqual([cv.status, cv.type], [200, 'application/pdf']);
    assert.equal(cv.bytes.subarray(0, 5).toString('latin1'), '%PDF-');
    assert.ok(cv.bytes.includes('%%EOF') && cv.bytes.includes(`CV of application ${r.body.id}`) && !cv.bytes.equals(padded));
    assert.equal((await m.get(`/api/applications/${r.body.id}/cv`, { as: 'studentB' })).status, 403, 'the same access rules apply');
  });
});

group('review: list, search, sort, pages, decisions, export', {}, async (m, t) => {
  const ids = async (query) => (await m.get(`/api/applications?pageSize=50&${query}`, EXEC)).body.items.map((a) => a.id);
  await t('search ignores case and Vietnamese diacritics and looks at id, name, student ID, position and department', async () => {
    assert.deepEqual(await ids('q=BAO'), ['A01', 'A02', 'A04']);
    assert.deepEqual(await ids('q=%C4%91%E1%BA%B7ng'), ['A07']); // "đặng"
    assert.deepEqual(await ids('q=dang'), ['A07']);
    assert.deepEqual(await ids('q=s241323'), ['A06']);
    assert.deepEqual(await ids('q=a08'), ['A08']);
    assert.deepEqual(await ids('q=visual'), ['A03', 'A05']);
    assert.deepEqual(await ids('q=event%20operations'), ['A06', 'A08']);
    assert.deepEqual(await ids('q=zzz'), []);
    assert.deepEqual(await ids('q=&status=&positionId=&sort='), ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08'], 'empty parameters mean the defaults');
  });
  await t('filters, the four orders and paging', async () => {
    assert.deepEqual(await ids('status=shortlisted&positionId=pos-design'), ['A03', 'A05']);
    assert.deepEqual(await ids('positionId=pos-none'), []);
    assert.deepEqual(await ids('sort=-submittedAt'), ['A08', 'A07', 'A06', 'A05', 'A04', 'A03', 'A02', 'A01']);
    const byName = await ids('sort=applicantName');
    assert.deepEqual(byName, ['A07', 'A04', 'A08', 'A01', 'A02', 'A05', 'A06', 'A03']); // Đặng, Lê, Nguyễn Hoàng, Nguyễn Trần ×2, Phạm, Trần, Võ
    assert.deepEqual(await ids('sort=-applicantName'), [...byName].reverse());
    const page = (await m.get('/api/applications?page=2&pageSize=3', EXEC)).body;
    assert.deepEqual([page.items.map((a) => a.id), page.pagination], [['A04', 'A05', 'A06'], { page: 2, pageSize: 3, totalItems: 8, totalPages: 3 }]);
    const past = (await m.get('/api/applications?page=9', EXEC)).body;
    assert.deepEqual([past.items, past.pagination.totalItems, past.stats[0].count], [[], 8, 8]);
    assert.deepEqual(fieldsOf(await m.get(`/api/applications?q=${'x'.repeat(101)}&sort=name&page=1.5&pageSize=51`, EXEC)), ['q', 'sort', 'page', 'pageSize']);
  });
  await t('a note alone decides nothing; decisions are per application and visible to the applicant at once', async () => {
    const note = await m.patch('/api/applications/A01', { ...EXEC, json: { internalNote: '  Promising.  ' } });
    assert.deepEqual([note.body.screening.status, note.body.screening.decidedAt, note.body.screening.internalNote], ['submitted', null, 'Promising.']);
    const rejected = await m.patch('/api/applications/A01', { ...EXEC, json: { screeningStatus: 'rejected', screeningMessage: 'Not this time.' } });
    assert.deepEqual([rejected.body.screening.status, rejected.body.screening.decidedAt, rejected.body.screening.message], ['rejected', '2026-11-12T09:00:00+07:00', 'Not this time.']);
    const mine = (await m.get('/api/my/applications', { as: 'studentA' })).body.items;
    assert.deepEqual(mine.map((a) => [a.id, a.screening.status, a.screening.message]), [['A01', 'rejected', 'Not this time.'], ['A02', 'submitted', null]]);
    const back = await m.patch('/api/applications/A01', { ...EXEC, json: { screeningStatus: 'shortlisted' } });
    assert.deepEqual([back.body.screening.status, back.body.screening.message, back.body.screening.internalNote], ['shortlisted', null, 'Promising.']);
    assert.deepEqual((await m.get('/api/applications', EXEC)).body.stats.map((s) => s.count), [8, 7, 1, 5, 2]);
  });
  await t('PATCH validation: empty body, wrong types, a message without a rejection, too long', async () => {
    assert.deepEqual(fieldsOf(await m.patch('/api/applications/A02', { ...EXEC, json: {} })), ['body']);
    assert.deepEqual(fieldsOf(await m.patch('/api/applications/A02', { ...EXEC, json: { internalNote: null } })), ['internalNote']);
    assert.deepEqual(fieldsOf(await m.patch('/api/applications/A02', { ...EXEC, json: { internalNote: 'x'.repeat(1001), screeningStatus: 'submitted', screeningMessage: 'y'.repeat(301) } })), ['internalNote', 'screeningStatus', 'screeningMessage']);
    assert.deepEqual(fieldsOf(await m.patch('/api/applications/A02', { ...EXEC, json: { screeningMessage: 'Hello' } })), ['screeningMessage']);
    assert.deepEqual(fieldsOf(await m.patch('/api/applications/A02', { ...EXEC, json: { screeningStatus: 'shortlisted', screeningMessage: 'Hello' } })), ['screeningMessage']);
    assert.equal((await m.get('/api/applications/A02', EXEC)).body.screening.status, 'submitted', 'a refused request changes nothing');
    assert.equal((await m.patch('/api/applications/A02', { ...EXEC, json: { screeningMessage: null } })).status, 200);
    const cleared = await m.patch('/api/applications/A07', { ...EXEC, json: { screeningMessage: '' } });
    assert.equal(cleared.body.screening.message, null);
  });
  await t('the CSV export follows the filters and the order, on all pages, and leaves the note out', async () => {
    const r = await m.get('/api/exports/applications?status=shortlisted&sort=-submittedAt&page=7&pageSize=1', EXEC);
    assert.equal(r.type, 'text/csv; charset=utf-8');
    assert.equal(r.headers.get('content-disposition'), 'attachment; filename="clubflow-applications.csv"');
    assert.deepEqual([...r.bytes.subarray(0, 3)], [0xEF, 0xBB, 0xBF]);
    const lines = r.bytes.toString('utf8').slice(1).split('\r\n');
    assert.equal(lines.pop(), '');
    assert.equal(lines[0], '"Application ID","Student ID","Applicant","Position","Department","Submitted at","CV screening"');
    assert.deepEqual(lines.slice(1).map((l) => l.slice(1, 4)), ['A06', 'A05', 'A04', 'A03', 'A01']);
    assert.equal(lines[5], '"A01","S241001","Nguyễn Trần Bảo Anh","Content Writer","Content & Communications","2026-11-05T09:15:00+07:00","shortlisted"');
    assert.deepEqual(fieldsOf(await m.get('/api/exports/applications?status=all', EXEC)), ['status']);
  });
});

group('closing: natural, at the instant', { DEMO_NOW: '2026-11-20T23:59:59+07:00' }, async (m, t) => {
  await t('one second before 00:00 of the day after closesOn the campaign is open and accepts an application', async () => {
    const c = (await m.get('/api/campaign')).body;
    assert.deepEqual([c.applicationState, c.closesAt, c.closedEarly, c.serverTime], ['open', '2026-11-21T00:00:00+07:00', false, '2026-11-20T23:59:59+07:00']);
    assert.equal((await m.post('/api/my/applications', { as: 'studentB', form: form() })).status, 201);
  });
  const closed = await start({ DEMO_NOW: '2026-11-21T00:00:00+07:00' });
  await t('at exactly closesAt it is closed, with nothing written: closedEarly stays false', async () => {
    const c = (await closed.get('/api/campaign')).body;
    assert.deepEqual([c.applicationState, c.closesOn, c.closesAt, c.closedEarly], ['closed', '2026-11-20', '2026-11-21T00:00:00+07:00', false]);
    const refused = await closed.post('/api/my/applications', { as: 'studentB', form: form() });
    assert.deepEqual([refused.code, refused.body.error.message], ['CAMPAIGN_CLOSED', 'Applications for this campaign closed at 2026-11-21T00:00:00+07:00.']);
    assert.equal((await closed.post('/api/my/applications', { as: 'studentA', form: form({ positionId: 'pos-content' }) })).code, 'DUPLICATE_APPLICATION', 'the duplicate check comes before the period');
    assert.equal((await closed.post('/api/campaign/close-applications', EXEC)).code, 'APPLICATIONS_ALREADY_CLOSED');
    assert.equal(codesOf((await closed.get('/api/schedule', EXEC)).body.blockers).includes('APPLICATIONS_OPEN'), false);
  });
  await t('after a natural close the deadline is locked and republishing does not reopen', async () => {
    const config = await configuration(closed);
    assert.equal((await closed.get('/api/campaign/draft', EXEC)).body.locks.closesOn, true);
    const later = await closed.post('/api/campaign/publish', { ...EXEC, json: { ...config, closesOn: '2026-11-22' } });
    assert.deepEqual([later.code, fieldsOf(later)], ['CAMPAIGN_FIELD_LOCKED', ['closesOn']]);
    assert.equal((await closed.put('/api/campaign/draft', { ...EXEC, json: { ...config, closesOn: '2026-11-22' } })).code, 'CAMPAIGN_FIELD_LOCKED');
    const same = await closed.post('/api/campaign/publish', { ...EXEC, json: { ...config, description: 'Applications are closed. Thank you!' } });
    assert.equal(same.status, 200, JSON.stringify(same.body));
    const c = (await closed.get('/api/campaign')).body;
    assert.deepEqual([c.applicationState, c.closesAt, c.closedEarly, c.description], ['closed', '2026-11-21T00:00:00+07:00', false, 'Applications are closed. Thank you!']);
  });
  await closed.stop();
  const early = await start({ DEMO_NOW: '2026-11-01T23:00:00+07:00' });
  await t('before opensAt the campaign is upcoming: no application, nothing to close', async () => {
    assert.equal((await early.get('/api/campaign')).body.applicationState, 'upcoming');
    assert.equal((await early.post('/api/my/applications', { as: 'studentB', form: form() })).code, 'CAMPAIGN_NOT_OPEN');
    assert.equal((await early.post('/api/campaign/close-applications', EXEC)).code, 'CAMPAIGN_NOT_OPEN');
  });
  await early.stop();
});

group('closing: early, with unpublished changes in the working copy', {}, async (m, t) => {
  let config;
  await t('while open the deadline can be moved, not into the past', async () => {
    config = await configuration(m);
    const past = await m.post('/api/campaign/publish', { ...EXEC, json: { ...config, closesOn: '2026-11-11' } });
    assert.deepEqual([past.status, fieldsOf(past)], [400, ['closesOn']]);
    const moved = await m.post('/api/campaign/publish', { ...EXEC, json: { ...config, closesOn: '2026-11-22' } });
    assert.deepEqual([moved.status, moved.body.closesAt, moved.body.closedEarly], [200, '2026-11-23T00:00:00+07:00', false]);
    assert.equal((await m.get('/api/campaign')).body.closesAt, '2026-11-23T00:00:00+07:00');
    config = await configuration(m);
  });
  await t('an early close replaces a waiting deadline change and keeps every other waiting change', async () => {
    const pending = { ...config, name: 'HCS Recruitment 2026 — Autumn Intake (extended)', closesOn: '2026-11-23' };
    const saved = await m.put('/api/campaign/draft', { ...EXEC, json: pending });
    assert.deepEqual([saved.body.hasUnpublishedChanges, saved.body.closesOn, saved.body.closesAt], [true, '2026-11-23', '2026-11-23T00:00:00+07:00'], 'a draft does not move the effective closing');
    const closed = await m.post('/api/campaign/close-applications', EXEC);
    assert.equal(closed.status, 200);
    assert.deepEqual([closed.body.applicationState, closed.body.closesAt, closed.body.closedEarly, closed.body.closesOn, closed.body.locks.closesOn], ['closed', '2026-11-12T09:00:00+07:00', true, '2026-11-12', true]);
    assert.deepEqual([closed.body.name, closed.body.hasUnpublishedChanges], [pending.name, true]);
    const pub = (await m.get('/api/campaign')).body;
    assert.deepEqual([pub.name, pub.closesOn, pub.closesAt, pub.closedEarly, pub.applicationState], ['HCS Recruitment 2026 — Autumn Intake', '2026-11-12', '2026-11-12T09:00:00+07:00', true, 'closed']);
    assert.equal((await m.post('/api/my/applications', { as: 'studentB', form: form() })).code, 'CAMPAIGN_CLOSED');
    assert.equal((await m.post('/api/campaign/close-applications', EXEC)).code, 'APPLICATIONS_ALREADY_CLOSED');
  });
  await t('the unpublished change blocks confirmation; confirmation neither publishes nor drops it', async () => {
    const s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual(codesOf(s.blockers).slice(0, 1), ['UNPUBLISHED_CAMPAIGN_CHANGES']);
    const r = await m.post('/api/schedule/confirm', EXEC);
    assert.equal(r.code, 'CONFIRMATION_BLOCKED');
    assert.equal(codesOf(r.body.error.details).includes('UNPUBLISHED_CAMPAIGN_CHANGES'), true);
    assert.equal((await m.get('/api/campaign')).body.name, 'HCS Recruitment 2026 — Autumn Intake');
    assert.equal((await m.get('/api/campaign/draft', EXEC)).body.hasUnpublishedChanges, true);
  });
  await t('the Executive resolves it by discarding (saving the published configuration) or by publishing; neither reopens', async () => {
    const pub = (await m.get('/api/campaign')).body;
    const { name, club, description, instructions, opensOn, closesOn, interviewDate, positions, availabilityWindows } = pub;
    const discarded = await m.put('/api/campaign/draft', { ...EXEC, json: { name, club, description, instructions, opensOn, closesOn, interviewDate, positions, availabilityWindows } });
    assert.deepEqual([discarded.status, discarded.body.hasUnpublishedChanges], [200, false]);
    assert.equal(codesOf((await m.get('/api/schedule', EXEC)).body.blockers).includes('UNPUBLISHED_CAMPAIGN_CHANGES'), false);
    const again = await m.post('/api/campaign/publish', { ...EXEC, json: { ...(await configuration(m)), name: 'HCS Recruitment 2026 — Autumn Intake (closed)' } });
    assert.deepEqual([again.status, again.body.hasUnpublishedChanges, again.body.applicationState, again.body.closesAt, again.body.closedEarly], [200, false, 'closed', '2026-11-12T09:00:00+07:00', true]);
    assert.equal((await m.get('/api/campaign')).body.name, 'HCS Recruitment 2026 — Autumn Intake (closed)');
    const reopen = await m.post('/api/campaign/publish', { ...EXEC, json: { ...(await configuration(m)), closesOn: '2026-11-20' } });
    assert.deepEqual([reopen.code, fieldsOf(reopen)], ['CAMPAIGN_FIELD_LOCKED', ['closesOn']]);
  });
});

group('scheduling: First-Fit', {}, async (m, t) => {
  /** Checks a generated draft independently of the server's own code. */
  const verify = (s, setup, campaign, applications) => {
    const minutes = s.parameters.slotMinutes;
    const placed = s.rows.filter((r) => r.status !== 'unassigned');
    for (const r of s.rows) assert.notEqual(r.status, 'conflict', 'a generated draft has no conflict');
    for (const r of placed) {
      const start = toMin(r.startTime);
      assert.equal(toMin(r.endTime) - start, minutes);
      assert.ok(s.slots.some((x) => x.startTime === r.startTime), `${r.applicationId} sits on a slot`);
      assert.ok(start >= toMin(s.parameters.windowStart) && start + minutes <= toMin(s.parameters.windowEnd), `${r.applicationId} is inside the time window`);
      // every minute of the interview lies in a window the applicant chose
      const windows = campaign.availabilityWindows.filter((w) => r.availabilityWindowIds.includes(w.id));
      for (let minute = start; minute < start + minutes; minute++) {
        assert.ok(windows.some((w) => toMin(w.startTime) <= minute && minute < toMin(w.endTime)), `${r.applicationId}: applicant available at minute ${minute}`);
      }
      const interviewer = setup.interviewers.find((i) => i.id === r.interviewerId);
      assert.ok(interviewer.positionIds.includes(r.positionId), `${r.applicationId}: interviewer qualified`);
      assert.ok(interviewer.availability.some((a) => toMin(a.startTime) <= start && start + minutes <= toMin(a.endTime)), `${r.applicationId}: interviewer available`);
      assert.ok(setup.rooms.find((x) => x.id === r.roomId).selected, `${r.applicationId}: room selected`);
    }
    for (const a of placed) {
      for (const b of placed) {
        if (a.applicationId >= b.applicationId || !(toMin(a.startTime) < toMin(b.endTime) && toMin(b.startTime) < toMin(a.endTime))) continue;
        assert.notEqual(a.interviewerId, b.interviewerId, `${a.applicationId}/${b.applicationId} share an interviewer`);
        assert.notEqual(a.roomId, b.roomId, `${a.applicationId}/${b.applicationId} share a room`);
        assert.notEqual(a.studentId, b.studentId, `${a.applicationId}/${b.applicationId} share an applicant`);
      }
    }
    const order = applications.filter((a) => a.screeningStatus === 'shortlisted').map((a) => a.id);
    assert.deepEqual(s.rows.map((r) => r.applicationId), order, 'one row per shortlisted application, in order of submission');
  };
  const context = async () => [(await m.get('/api/interview-setup', EXEC)).body, (await m.get('/api/campaign')).body, (await m.get('/api/applications?pageSize=50', EXEC)).body.items];

  let first;
  await t('generation is first fit in order of submission, and the same every time', async () => {
    await shortlist(m, 'A01');
    await shortlist(m, 'A02');
    first = (await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).body;
    verify(first, ...(await context()));
    assert.deepEqual(first.rows.map((r) => [r.applicationId, r.status, r.startTime, r.interviewerId, r.roomId]), [
      ['A01', 'proposed', '09:00', 'u-int-content', 'room-a101'],
      ['A02', 'proposed', '09:20', 'u-int-comms', 'room-a101'], // 09:00 is taken by the same student's A01
      ['A03', 'proposed', '09:00', 'u-int-design', 'room-b203'], // A101 is taken at 09:00
      ['A04', 'proposed', '10:00', 'u-int-content', 'room-a101'], // the applicant is free from 10:00
      ['A05', 'proposed', '09:20', 'u-int-design', 'room-b203'], // the interviewer is taken at 09:00
      ['A06', 'unassigned', null, null, null],
    ]);
    assert.equal(rowOf(first, 'A06').reasonCode, 'NO_COMMON_TIME');
    const again = (await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).body;
    assert.deepEqual(again.rows, first.rows);
    const other = await start();
    await shortlist(other, 'A01');
    await shortlist(other, 'A02');
    assert.deepEqual((await other.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).body.rows, first.rows, 'a freshly started mock gives the same draft');
    await other.stop();
  });
  await t('generation replaces assignments made by hand, including conflicts', async () => {
    const edited = await m.put('/api/schedule/draft', { ...EXEC, json: { rows: [{ applicationId: 'A02', startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }] } });
    assert.equal(rowOf(edited.body, 'A02').status, 'conflict');
    const regenerated = (await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).body;
    assert.deepEqual(regenerated.rows, first.rows);
  });
  await t('with rooms to spare an interviewer still takes one interview at a time; rooms are tried in order of id', async () => {
    const setup = await setupBody(m);
    await m.put('/api/interview-setup', { ...EXEC, json: { ...setup, roomIds: ['room-c305', 'room-b203', 'room-a103', 'room-a101'] } });
    const s = (await m.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, windowEnd: '16:00' } })).body;
    verify(s, ...(await context()));
    assert.deepEqual(s.rows.map((r) => [r.applicationId, r.startTime, r.interviewerId, r.roomId]), [
      ['A01', '09:00', 'u-int-content', 'room-a101'],
      ['A02', '09:20', 'u-int-comms', 'room-a101'], // the applicant's own A01 is at 09:00
      ['A03', '09:00', 'u-int-design', 'room-a103'], // the next room by id, whatever the order of the selection
      ['A04', '10:00', 'u-int-content', 'room-a101'], // the applicant chose no window before 10:00
      ['A05', '09:20', 'u-int-design', 'room-a103'], // rooms are free at 09:00, the interviewer is not
      ['A06', '15:00', 'u-int-comms', 'room-a101'], // the applicant is free from 11:00, the interviewer only from 15:00
    ]);
    assert.equal((await m.put('/api/interview-setup', { ...EXEC, json: setup })).status, 200); // back to rooms A101 and B203
  });
  await t('the three slot durations cut the same windows; the setup shows the duration of the last generation', async () => {
    for (const [minutes, slots] of [[15, 20], [30, 10], [20, 15]]) {
      const s = (await m.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, windowEnd: '16:00', slotMinutes: minutes } })).body;
      assert.deepEqual([s.parameters.slotMinutes, s.slots.length, s.slots[0], s.slots[s.slots.length - 1].endTime], [minutes, slots, { startTime: '09:00', endTime: `09:${minutes}` }, '16:00']);
      assert.ok(!s.slots.some((x) => toMin(x.startTime) >= 720 && toMin(x.startTime) < 840), 'no slot between the windows (12:00-14:00)');
      verify(s, ...(await context()));
      assert.equal(rowOf(s, 'A06').status, 'proposed', 'with the afternoon in the window A06 is placed');
      assert.equal((await m.get('/api/interview-setup', EXEC)).body.slotMinutes, minutes);
    }
  });
  await t('the three reasons for an unassigned row', async () => {
    const setup = await setupBody(m);
    setup.interviewers.find((i) => i.id === 'u-int-comms').positionIds = ['pos-comms'];
    assert.equal((await m.put('/api/interview-setup', { ...EXEC, json: setup })).status, 200);
    const s = (await m.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, windowEnd: '09:20' } })).body;
    verify(s, ...(await context()));
    assert.deepEqual(s.rows.map((r) => [r.applicationId, r.status, r.reasonCode]), [
      ['A01', 'proposed', null], ['A02', 'unassigned', 'NO_FREE_SLOT'], ['A03', 'proposed', null],
      ['A04', 'unassigned', 'NO_COMMON_TIME'], ['A05', 'unassigned', 'NO_FREE_SLOT'], ['A06', 'unassigned', 'NO_INTERVIEWER'],
    ]);
    for (const r of s.rows.filter((x) => x.status === 'unassigned')) assert.ok(r.reason.length > 20);
    const unassigned = (await m.get('/api/applications?pageSize=50', EXEC)).body.items.filter((a) => ['A02', 'A04', 'A05', 'A06'].includes(a.id));
    assert.deepEqual(unassigned.map((a) => a.screeningStatus), Array(4).fill('shortlisted'), 'an unassigned application stays shortlisted');
  });
  await t('generation validation and the window with no slot', async () => {
    const r = await m.post('/api/schedule/generate', { ...EXEC, json: { date: '24/11/2026', windowStart: '9', windowEnd: '12:00' } });
    assert.deepEqual(fieldsOf(r), ['date', 'windowStart', 'slotMinutes']);
    const none = await m.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, windowStart: '12:00', windowEnd: '14:00' } });
    assert.deepEqual(fieldsOf(none), ['windowEnd']);
    assert.deepEqual(fieldsOf(await m.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, slotMinutes: '20' } })), ['slotMinutes']);
  });
});

group('scheduling: manual edits, overlaps, invalid assignments', {}, async (m, t) => {
  const row = (applicationId, startTime, interviewerId, roomId) => ({ applicationId, startTime, interviewerId, roomId });
  const check = (rows) => m.post('/api/schedule/draft/check', { ...EXEC, json: { rows } });
  const save = (rows) => m.put('/api/schedule/draft', { ...EXEC, json: { rows } });
  let generated;
  await t('a check shows the result without storing it', async () => {
    await shortlist(m, 'A01');
    await shortlist(m, 'A02');
    const setup = await setupBody(m);
    setup.roomIds = ['room-a101', 'room-a103', 'room-b203'];
    setup.interviewers.find((i) => i.id === 'u-int-content').availability = [{ startTime: '09:00', endTime: '12:00' }];
    await m.put('/api/interview-setup', { ...EXEC, json: setup });
    generated = (await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).body;
    const checked = await check([row('A02', '09:00', 'u-int-comms', 'room-b203')]);
    assert.equal(checked.status, 200);
    assert.deepEqual([rowOf(checked.body, 'A02').status, checked.body.savedAt], ['conflict', generated.savedAt]);
    assert.deepEqual((await m.get('/api/schedule', EXEC)).body.rows, generated.rows, 'nothing was stored');
  });
  await t('applicant overlap: both rows are conflict and name each other', async () => {
    const s = (await save([row('A02', '09:00', 'u-int-comms', 'room-b203')])).body;
    assert.deepEqual(rowOf(s, 'A01').conflicts, [{ type: 'applicant', withApplicationId: 'A02', message: 'Nguyễn Trần Bảo Anh is also scheduled for A02 at 09:00–09:20.' }]);
    assert.deepEqual(rowOf(s, 'A02').conflicts, [{ type: 'applicant', withApplicationId: 'A01', message: 'Nguyễn Trần Bảo Anh is also scheduled for A01 at 09:00–09:20.' }]);
    assert.deepEqual(s.blockers.find((b) => b.code === 'SCHEDULE_CONFLICTS').ids, ['A01', 'A02']);
    assert.deepEqual((await m.get('/api/schedule', EXEC)).body.rows, s.rows, 'the conflict is saved');
  });
  await t('interviewer overlap and room overlap, also both at once', async () => {
    const s = (await save([row('A02', '09:20', 'u-int-comms', 'room-a101'), row('A05', '09:00', 'u-int-design', 'room-b203'), row('A04', '10:00', 'u-int-content', 'room-a101'), row('A01', '10:00', 'u-int-content', 'room-a101')])).body;
    assert.deepEqual(rowOf(s, 'A03').conflicts.map((c) => [c.type, c.withApplicationId]), [['interviewer', 'A05']]);
    assert.deepEqual(rowOf(s, 'A05').conflicts.map((c) => [c.type, c.withApplicationId]), [['interviewer', 'A03']]);
    assert.deepEqual(rowOf(s, 'A01').conflicts.map((c) => [c.type, c.withApplicationId]), [['interviewer', 'A04'], ['room', 'A04']]);
    assert.deepEqual(rowOf(s, 'A04').conflicts.map((c) => [c.type, c.withApplicationId]), [['interviewer', 'A01'], ['room', 'A01']]);
    assert.equal(rowOf(s, 'A02').status, 'proposed');
    const room = (await check([row('A01', '09:00', 'u-int-content', 'room-b203'), row('A05', '09:20', 'u-int-design', 'room-a101')])).body;
    assert.deepEqual(rowOf(room, 'A05').conflicts, [{ type: 'room', withApplicationId: 'A02', message: 'Room A101 is also booked for A02 at 09:20–09:40.' }]);
    assert.deepEqual(rowOf(room, 'A02').conflicts.map((c) => [c.type, c.withApplicationId]), [['room', 'A05']]);
    assert.equal(rowOf(room, 'A01').status, 'proposed');
    const counts = room.rows.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});
    assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), room.rows.length, 'every row has exactly one status');
  });
  await t('slots that touch do not overlap', async () => {
    const s = (await save([row('A01', '09:00', 'u-int-content', 'room-a101'), row('A04', '10:00', 'u-int-content', 'room-a101'), row('A05', '09:20', 'u-int-design', 'room-a103'), row('A03', '09:00', 'u-int-design', 'room-a103')])).body;
    assert.deepEqual(s.rows.filter((r) => r.status === 'conflict'), []);
  });
  await t('an assignment that breaks availability, qualification or the room selection is refused, not saved as a conflict', async () => {
    const before = (await m.get('/api/schedule', EXEC)).body.rows;
    const cases = [
      [[row('A04', '09:00', 'u-int-content', 'room-a101')], ['rows[0].startTime'], /Lê Hoàng Gia Bảo is not available at 09:00–09:20/],
      [[row('A01', '09:00', 'u-int-design', 'room-a101')], ['rows[0].interviewerId'], /Vũ Thanh Trúc is not assigned to Content Writer/],
      [[row('A03', '10:00', 'u-int-design', 'room-a101')], ['rows[0].interviewerId'], /Vũ Thanh Trúc is not available at 10:00–10:20 \(available: 09:00–10:00, 14:00–15:00\)/],
      [[row('A01', '09:00', 'u-int-content', 'room-c305')], ['rows[0].roomId'], /Room C305 is not selected/],
      [[row('A01', '09:10', 'u-int-content', 'room-a101')], ['rows[0].startTime'], /not the start of an interview slot/],
      [[row('A01', '12:00', 'u-int-content', 'room-a101')], ['rows[0].startTime'], /not the start of an interview slot/],
      [[row('A01', '9am', 'u-nobody', 'room-z')], ['rows[0].startTime', 'rows[0].interviewerId', 'rows[0].roomId'], /HH:mm/],
      [[row('A01', '09:00', null, 'room-a101')], ['rows[0].interviewerId'], /together/],
      [[{ applicationId: 'A01', startTime: '09:00' }], ['rows[0].interviewerId', 'rows[0].roomId'], /required/],
      [[row('A07', '09:00', 'u-int-content', 'room-a101')], ['rows[0].applicationId'], /A07 is not a shortlisted application/],
      [[row('A01', '09:00', 'u-int-content', 'room-a101'), row('A01', '09:20', 'u-int-content', 'room-a101')], ['rows[1].applicationId'], /more than once/],
      [[row('A01', '09:00', 'u-int-content', 'room-a101'), row('A04', '09:00', 'u-int-comms', 'room-c305')], ['rows[1].startTime', 'rows[1].interviewerId', 'rows[1].roomId'], /not available/],
    ];
    for (const [rows, fields, message] of cases) {
      for (const call of [check, save]) {
        const r = await call(rows);
        assert.equal(r.status, 400, JSON.stringify(rows));
        assert.deepEqual(fieldsOf(r), fields, JSON.stringify(rows));
        assert.match(r.body.error.fields[0].message, message);
      }
    }
    assert.deepEqual(fieldsOf(await save([])), ['rows']);
    assert.deepEqual(fieldsOf(await save('A01')), ['rows']);
    assert.deepEqual(fieldsOf(await m.put('/api/schedule/draft', { ...EXEC, raw: '[1, 2]', headers: { 'Content-Type': 'application/json' } })), ['body']);
    assert.deepEqual((await m.get('/api/schedule', EXEC)).body.rows, before, 'a refused request is not applied in part');
  });
  await t('a slot outside the time window can be assigned by hand; three nulls take the interview away', async () => {
    const s = (await save([row('A06', '15:40', 'u-int-comms', 'room-b203')])).body;
    assert.deepEqual([rowOf(s, 'A06').status, rowOf(s, 'A06').endTime, s.parameters.windowEnd], ['proposed', '16:00', '12:00']);
    const cleared = (await save([row('A06', null, null, null), row('A04', null, null, null)])).body;
    assert.deepEqual([rowOf(cleared, 'A06').status, rowOf(cleared, 'A06').reasonCode, rowOf(cleared, 'A04').status, rowOf(cleared, 'A04').reasonCode], ['unassigned', 'NO_COMMON_TIME', 'unassigned', 'NOT_GENERATED']);
    assert.deepEqual(cleared.blockers.find((b) => b.code === 'UNASSIGNED_INTERVIEWS').ids, ['A04', 'A06']);
  });
  await t('a screening decision changes the rows: rejected leaves the draft, shortlisted joins it unassigned', async () => {
    await m.patch('/api/applications/A03', { ...EXEC, json: { screeningStatus: 'rejected' } });
    await shortlist(m, 'A07');
    const s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual(s.rows.map((r) => r.applicationId), ['A01', 'A02', 'A04', 'A05', 'A06', 'A07']);
    assert.deepEqual([rowOf(s, 'A07').status, rowOf(s, 'A07').reasonCode], ['unassigned', 'NOT_GENERATED']);
    await shortlist(m, 'A03');
    assert.equal(rowOf((await m.get('/api/schedule', EXEC)).body, 'A03').status, 'unassigned', 'its old assignment did not come back');
    const exported = (await m.get('/api/exports/schedule', EXEC)).bytes.toString('utf8').slice(1).split('\r\n');
    assert.equal(exported[0], '"Application ID","Applicant","Student ID","Position","Date","Start","End","Interviewer","Room","Status"');
    assert.equal(exported[1], '"A01","Nguyễn Trần Bảo Anh","S241001","Content Writer","2026-11-24","09:00","09:20","Phạm Quang Huy","A101","proposed"');
    assert.equal(exported.find((l) => l.startsWith('"A03"')), '"A03","Võ Trần Minh Khánh Ngọc","S241129","Visual Designer","2026-11-24","","","","","unassigned"');
    assert.equal(exported.length, 9, 'header, seven rows, and the end of the last line');
  });
});

group('scheduling: slot duration and setup changes', {}, async (m, t) => {
  let generated;
  await t('changing the duration in the setup clears every assignment and cuts the slots again', async () => {
    await shortlist(m, 'A01');
    await shortlist(m, 'A02');
    generated = (await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).body;
    const setup = await setupBody(m);
    const r = await m.put('/api/interview-setup', { ...EXEC, json: { ...setup, slotMinutes: 30 } });
    assert.deepEqual([r.status, r.body.slotMinutes], [200, 30]);
    const s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual([s.state, s.parameters.slotMinutes, s.slots.length, s.slots[1]], ['draft', 30, 10, { startTime: '09:30', endTime: '10:00' }]);
    assert.deepEqual(s.rows.map((x) => x.status), Array(6).fill('unassigned'));
    assert.deepEqual(s.rows.map((x) => x.reasonCode), ['NOT_GENERATED', 'NOT_GENERATED', 'NOT_GENERATED', 'NOT_GENERATED', 'NOT_GENERATED', 'NO_COMMON_TIME']);
    assert.deepEqual(s.blockers.find((b) => b.code === 'UNASSIGNED_INTERVIEWS').ids, ['A01', 'A02', 'A03', 'A04', 'A05', 'A06']);
    assert.deepEqual((await m.get('/api/campaign')).body.availabilityWindows.length, 5, 'the availability windows are untouched');
    assert.deepEqual(fieldsOf(await m.put('/api/schedule/draft', { ...EXEC, json: { rows: [{ applicationId: 'A01', startTime: '09:20', interviewerId: 'u-int-content', roomId: 'room-a101' }] } })), ['rows[0].startTime'], '09:20 is no slot of 30 minutes');
  });
  await t('generation sets the duration back; the same value in the setup clears nothing', async () => {
    const s = (await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).body;
    assert.deepEqual(s.rows, generated.rows);
    const setup = await setupBody(m);
    assert.equal(setup.slotMinutes, 20);
    await m.put('/api/interview-setup', { ...EXEC, json: setup });
    const after = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual([after.rows, after.savedAt], [generated.rows, s.savedAt]);
  });
  await t('an unselected room, a lost position and a shorter availability each clear exactly the assignments they break', async () => {
    const base = await setupBody(m);
    // B203 holds A03 (09:00) and A05 (09:20)
    await m.put('/api/interview-setup', { ...EXEC, json: { ...base, roomIds: ['room-a101', 'room-c305'] } });
    let s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual(s.rows.map((r) => `${r.applicationId} ${r.status}`), ['A01 proposed', 'A02 proposed', 'A03 unassigned', 'A04 proposed', 'A05 unassigned', 'A06 unassigned']);
    // Huy is available 09:00-11:00: A01 at 09:00 and A04 at 10:00. Cutting to 09:00-10:00 breaks A04 only.
    const shorter = structuredClone(base);
    shorter.roomIds = ['room-a101', 'room-c305'];
    shorter.interviewers.find((i) => i.id === 'u-int-content').availability = [{ startTime: '09:00', endTime: '10:00' }];
    await m.put('/api/interview-setup', { ...EXEC, json: shorter });
    s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual([rowOf(s, 'A01').status, rowOf(s, 'A04').status, rowOf(s, 'A04').reasonCode, rowOf(s, 'A02').status], ['proposed', 'unassigned', 'NO_COMMON_TIME', 'proposed']);
    // Duyên no longer interviews for Communications Officer: A02 is cleared.
    const lost = structuredClone(shorter);
    lost.interviewers.find((i) => i.id === 'u-int-comms').positionIds = ['pos-events'];
    await m.put('/api/interview-setup', { ...EXEC, json: lost });
    s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual([rowOf(s, 'A01').status, rowOf(s, 'A02').status, rowOf(s, 'A02').reasonCode], ['proposed', 'unassigned', 'NO_INTERVIEWER']);
    assert.deepEqual((await m.get('/api/applications?status=shortlisted&pageSize=50', EXEC)).body.items.length, 6, 'nobody was rejected by losing a slot');
  });
  await t('setup validation: every interviewer once, known rooms and positions, spans that do not overlap', async () => {
    const base = await setupBody(m);
    const bad = structuredClone(base);
    bad.roomIds = [];
    bad.interviewers = [bad.interviewers[0], { ...bad.interviewers[0] }, { id: 'u-exec', positionIds: [], availability: [] }];
    bad.interviewers[0] = { ...bad.interviewers[0], positionIds: ['pos-events', 'pos-events'], availability: [{ startTime: '09:00', endTime: '10:00' }, { startTime: '09:30', endTime: '10:30' }, { startTime: '8:00', endTime: '25:00' }] };
    const r = await m.put('/api/interview-setup', { ...EXEC, json: bad });
    assert.equal(r.status, 400);
    assert.deepEqual(fieldsOf(r), ['roomIds', 'interviewers', 'interviewers[0].positionIds[1]', 'interviewers[0].availability[1].startTime', 'interviewers[0].availability[2].startTime', 'interviewers[0].availability[2].endTime', 'interviewers[1].id', 'interviewers[2].id']);
    assert.deepEqual(fieldsOf(await m.put('/api/interview-setup', { ...EXEC, json: {} })), ['slotMinutes', 'roomIds', 'interviewers']);
    assert.deepEqual(await setupBody(m), base, 'a refused setup changes nothing');
  });
});

group('scheduling: the stored draft follows changes made elsewhere', {}, async (m, t) => {
  const SEEDED = '2026-11-11T15:20:00+07:00';
  const NOW = '2026-11-12T09:00:00+07:00';
  await t('a setup that breaks no assignment leaves the draft and its savedAt alone', async () => {
    const before = (await m.get('/api/schedule', EXEC)).body;
    assert.equal(before.savedAt, SEEDED);
    assert.equal((await m.put('/api/interview-setup', { ...EXEC, json: await setupBody(m) })).status, 200);
    assert.deepEqual((await m.get('/api/schedule', EXEC)).body, before);
  });
  await t('rejecting a scheduled application removes its assignment, which ends the overlap it was part of', async () => {
    await m.patch('/api/applications/A03', { ...EXEC, json: { screeningStatus: 'rejected' } });
    const s = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual(s.rows.map((r) => `${r.applicationId} ${r.status}`), ['A04 proposed', 'A05 proposed', 'A06 unassigned']);
    assert.deepEqual([s.savedAt, rowOf(s, 'A05').conflicts, codesOf(s.blockers).includes('SCHEDULE_CONFLICTS')], [NOW, [], false]);
  });
  const other = await start();
  await t('unselecting a room clears the one assignment in it and sets savedAt', async () => {
    const setup = await setupBody(other);
    await other.put('/api/interview-setup', { ...EXEC, json: { ...setup, roomIds: ['room-a101'] } });
    const s = (await other.get('/api/schedule', EXEC)).body;
    assert.deepEqual(s.rows.map((r) => `${r.applicationId} ${r.status}`), ['A03 proposed', 'A04 proposed', 'A05 unassigned', 'A06 unassigned']);
    assert.deepEqual([s.savedAt, rowOf(s, 'A05').reasonCode], [NOW, 'NOT_GENERATED']);
  });
  await other.stop();
});

group('confirmation: blockers one by one, then read-only', {}, async (m, t) => {
  const blockers = async () => codesOf((await m.get('/api/schedule', EXEC)).body.blockers);
  await t('each blocker disappears when its cause is removed, and only then', async () => {
    assert.deepEqual(await blockers(), ['APPLICATIONS_OPEN', 'UNREVIEWED_APPLICATIONS', 'UNASSIGNED_INTERVIEWS', 'SCHEDULE_CONFLICTS']);
    await shortlist(m, 'A01');
    assert.deepEqual(await blockers(), ['APPLICATIONS_OPEN', 'UNREVIEWED_APPLICATIONS', 'UNASSIGNED_INTERVIEWS', 'SCHEDULE_CONFLICTS']);
    await m.patch('/api/applications/A02', { ...EXEC, json: { screeningStatus: 'rejected' } });
    assert.deepEqual(await blockers(), ['APPLICATIONS_OPEN', 'UNASSIGNED_INTERVIEWS', 'SCHEDULE_CONFLICTS']);
    await m.post('/api/schedule/generate', { ...EXEC, json: GENERATE });
    assert.deepEqual(await blockers(), ['APPLICATIONS_OPEN', 'UNASSIGNED_INTERVIEWS']);
    await m.put('/api/schedule/draft', { ...EXEC, json: { rows: [{ applicationId: 'A06', startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] } });
    assert.deepEqual(await blockers(), ['APPLICATIONS_OPEN']);
    const config = await configuration(m);
    await m.put('/api/campaign/draft', { ...EXEC, json: { ...config, description: `${config.description} Updated.` } });
    assert.deepEqual(await blockers(), ['APPLICATIONS_OPEN', 'UNPUBLISHED_CAMPAIGN_CHANGES']);
    const refused = await m.post('/api/schedule/confirm', EXEC);
    assert.deepEqual([refused.status, refused.code, codesOf(refused.body.error.details)], [409, 'CONFIRMATION_BLOCKED', ['APPLICATIONS_OPEN', 'UNPUBLISHED_CAMPAIGN_CHANGES']]);
    await m.post('/api/campaign/close-applications', EXEC);
    assert.deepEqual(await blockers(), ['UNPUBLISHED_CAMPAIGN_CHANGES']);
    assert.equal((await m.post('/api/schedule/confirm', EXEC)).code, 'CONFIRMATION_BLOCKED');
    assert.equal((await m.post('/api/campaign/publish', { ...EXEC, json: await configuration(m) })).status, 200);
    assert.deepEqual(await blockers(), []);
    // with every application of a campaign rejected there is nothing to confirm
    const none = await start();
    for (const id of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06']) await none.patch(`/api/applications/${id}`, { ...EXEC, json: { screeningStatus: 'rejected' } });
    await none.post('/api/campaign/close-applications', EXEC);
    assert.deepEqual(codesOf((await none.get('/api/schedule', EXEC)).body.blockers), ['NO_SHORTLISTED_APPLICATIONS']);
    assert.equal((await none.post('/api/schedule/confirm', EXEC)).code, 'CONFIRMATION_BLOCKED');
    assert.equal((await none.post('/api/schedule/generate', { ...EXEC, json: GENERATE })).code, 'NO_SHORTLISTED_APPLICATIONS');
    await none.stop();
  });
  await t('confirmation makes every row official and opens the next steps', async () => {
    const before = (await m.get('/api/my/applications/A01', { as: 'studentA' })).body;
    assert.deepEqual(Object.values(before.interview), [null, null, null, null, null], 'a draft slot is not shown to the applicant');
    assert.equal((await m.get('/api/applications/A01/cv', { as: 'int-content' })).status, 403);
    const r = await m.post('/api/schedule/confirm', EXEC);
    assert.equal(r.status, 200);
    assert.deepEqual([r.body.state, r.body.confirmedAt, r.body.blockers], ['confirmed', '2026-11-12T09:00:00+07:00', []]);
    assert.deepEqual(r.body.rows.map((x) => x.status), Array(5).fill('confirmed'));
    const mine = (await m.get('/api/my/applications', { as: 'studentA' })).body.items;
    assert.deepEqual(mine[0].interview, { date: '2026-11-24', startTime: '09:00', endTime: '09:20', roomName: 'A101', interviewerName: 'Phạm Quang Huy' });
    assert.deepEqual(Object.values(mine[1].interview), [null, null, null, null, null], 'the rejected application of the same student has no interview');
    assert.equal((await m.get('/api/applications/A01/cv', { as: 'int-content' })).status, 200);
    const c = (await m.get('/api/campaign')).body;
    assert.deepEqual([c.scheduleConfirmedAt, c.serverTime], ['2026-11-12T09:00:00+07:00', '2026-11-25T09:00:00+07:00']);
    assert.equal((await m.get('/api/interview-setup', EXEC)).body.locked, true);
    assert.equal((await m.get('/api/campaign/draft', EXEC)).body.locks.all, true);
  });
  await t('afterwards the campaign, the setup, the screening decisions and the schedule are read-only', async () => {
    const config = await configuration(m);
    const setup = await setupBody(m);
    const writes = [
      ['PUT', '/api/campaign/draft', config], ['POST', '/api/campaign/publish', config], ['PUT', '/api/interview-setup', setup],
      ['PATCH', '/api/applications/A07', { screeningStatus: 'shortlisted' }], ['PATCH', '/api/applications/A01', { internalNote: 'late' }],
      ['POST', '/api/schedule/generate', GENERATE], ['POST', '/api/schedule/draft/check', { rows: [] }], ['PUT', '/api/schedule/draft', { rows: [] }],
      ['POST', '/api/schedule/confirm', undefined], ['PUT', '/api/campaign/draft', { broken: true }],
    ];
    for (const [method, target, json] of writes) {
      const r = await m.call(method, target, { ...EXEC, json });
      assert.deepEqual([r.status, r.code], [409, 'SCHEDULE_CONFIRMED'], `${method} ${target}`);
    }
    assert.equal((await m.post('/api/campaign/close-applications', EXEC)).code, 'APPLICATIONS_ALREADY_CLOSED');
    assert.equal((await m.get('/api/schedule', EXEC)).body.state, 'confirmed');
    assert.equal((await m.get('/api/exports/schedule', EXEC)).bytes.toString('utf8').split('\r\n').filter((l) => l.endsWith('"confirmed"')).length, 5);
  });
});

group('demo clock: step', {}, async (m, t) => {
  await t('confirming writes confirmedAt first, then the clock stands at 09:00 on the day after the interviews', async () => {
    const s = await confirmed(m);
    assert.equal(s.confirmedAt, '2026-11-12T09:00:00+07:00');
    assert.equal((await m.get('/api/campaign')).body.serverTime, '2026-11-25T09:00:00+07:00');
    const interviews = (await m.get('/api/interviews', { as: 'int-content' })).body.items;
    assert.deepEqual(interviews.map((i) => [i.applicationId, i.finished, i.outcome]), [['A01', true, 'pending'], ['A04', true, 'pending']]);
    const a = await m.post('/api/interviews/A01/assessment', { as: 'int-content', json: { comments: 'Good.' } });
    assert.deepEqual([a.status, a.body.assessment.submittedAt], [201, '2026-11-25T09:00:00+07:00']);
  });
  const late = await start({ DEMO_NOW: '2026-12-01T10:00:00+07:00' });
  await t('the clock never moves backward: started after the interview date it stays where it is', async () => {
    assert.equal((await late.get('/api/campaign')).body.applicationState, 'closed');
    for (const id of ['A01', 'A02']) await shortlist(late, id);
    await late.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, windowEnd: '16:00' } });
    const r = await late.post('/api/schedule/confirm', EXEC);
    assert.deepEqual([r.status, r.body.confirmedAt], [200, '2026-12-01T10:00:00+07:00']);
    assert.equal((await late.get('/api/campaign')).body.serverTime, '2026-12-01T10:00:00+07:00');
  });
  await late.stop();
  await t('start-up options that are not valid stop the mock with a message', async () => {
    for (const env of [{ MOCK_MODE: 'fast' }, { MOCK_FIXTURE: 'other' }, { DEMO_CLOCK: 'tick' }, { DEMO_NOW: 'tomorrow' }]) {
      await assert.rejects(start(env), /is not valid|is not an instant/, JSON.stringify(env));
    }
    const other = await start({ DEMO_NOW: '2026-11-12T02:00:00Z' });
    assert.equal((await other.get('/api/campaign')).body.serverTime, '2026-11-12T09:00:00+07:00', 'an instant in another offset is read as the same moment');
    await other.stop();
  });
});

group('demo clock: fixed, the interview-end precondition', { DEMO_CLOCK: 'fixed' }, async (m, t) => {
  await t('after confirmation the clock has not moved and no interview is finished', async () => {
    const s = await confirmed(m);
    assert.equal(s.state, 'confirmed');
    assert.equal((await m.get('/api/campaign')).body.serverTime, '2026-11-12T09:00:00+07:00');
    assert.deepEqual((await m.get('/api/interviews', { as: 'int-content' })).body.items.map((i) => i.finished), [false, false]);
    assert.deepEqual((await m.get('/api/results', EXEC)).body.items.map((i) => i.finished), Array(6).fill(false));
  });
  await t('an assessment and an outcome are refused with INTERVIEW_NOT_FINISHED, by the interviewer and by the Executive', async () => {
    const a = await m.post('/api/interviews/A01/assessment', { as: 'int-content', json: { comments: 'Too early.' } });
    assert.deepEqual([a.status, a.code], [409, 'INTERVIEW_NOT_FINISHED']);
    assert.equal(a.body.error.message, 'The interview of A01 ends at 2026-11-24T09:20:00+07:00. Its assessment or outcome can be recorded after that.');
    assert.equal((await m.put('/api/interviews/A01/outcome', { as: 'int-content', json: { outcome: 'no_show' } })).code, 'INTERVIEW_NOT_FINISHED');
    assert.equal((await m.put('/api/interviews/A03/outcome', { ...EXEC, json: { outcome: 'completed' } })).code, 'INTERVIEW_NOT_FINISHED');
    assert.equal((await m.post('/api/interviews/A04/assessment', { as: 'int-content', json: {} })).code, 'INTERVIEW_NOT_FINISHED', '409 comes before 400');
    assert.equal((await m.get('/api/interviews/A01', { as: 'int-content' })).body.outcome, 'pending');
  });
  await t('a decision has no time condition, but publication waits for the outcomes', async () => {
    for (const id of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06']) assert.equal((await m.put(`/api/results/${id}`, { ...EXEC, json: { decision: 'pass' } })).status, 200);
    const r = await m.post('/api/results/publish', EXEC);
    assert.deepEqual([r.code, codesOf(r.body.error.details)], ['PUBLICATION_BLOCKED', ['UNPROCESSED_INTERVIEWS']]);
    assert.equal((await m.get('/api/my/applications/A01', { as: 'studentA' })).body.finalResult.decision, null);
  });
  const edge = await start({ DEMO_CLOCK: 'fixed', DEMO_NOW: '2026-11-24T09:20:00+07:00' });
  await t('an interview is finished at exactly its end, not a slot earlier', async () => {
    for (const id of ['A01', 'A02']) await shortlist(edge, id);
    await edge.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, windowEnd: '16:00' } });
    assert.equal((await edge.post('/api/schedule/confirm', EXEC)).status, 200);
    const items = (await edge.get('/api/results', EXEC)).body.items;
    assert.deepEqual(items.map((i) => [i.applicationId, i.endTime, i.finished]), [['A01', '09:20', true], ['A02', '09:40', false], ['A03', '09:20', true], ['A04', '10:20', false], ['A05', '09:40', false], ['A06', '15:20', false]]);
    assert.equal((await edge.post('/api/interviews/A01/assessment', { as: 'int-content', json: { comments: 'Done.' } })).status, 201);
    assert.equal((await edge.post('/api/interviews/A04/assessment', { as: 'int-content', json: { comments: 'Not yet.' } })).code, 'INTERVIEW_NOT_FINISHED');
  });
  await edge.stop();
});

group('interviews: assigned only, one assessment, outcomes', {}, async (m, t) => {
  await t('an interviewer sees only their own interviews and CVs; no e-mail, phone or internal note', async () => {
    await m.patch('/api/applications/A03', { ...EXEC, json: { internalNote: 'SECRET-FOR-EXEC' } });
    await confirmed(m);
    const mine = (await m.get('/api/interviews', { as: 'int-design' })).body;
    assert.deepEqual(mine.items.map((i) => [i.applicationId, i.startTime, i.interviewerId]), [['A03', '09:00', 'u-int-design'], ['A05', '09:20', 'u-int-design']]);
    for (const key of ['email', 'phone', 'internalNote', 'decision']) assert.equal(hasKey(mine, key), false, key);
    assert.equal(JSON.stringify(mine).includes('SECRET-FOR-EXEC'), false);
    assert.deepEqual((await m.get('/api/interviews', { as: 'int-comms' })).body.items.map((i) => i.applicationId), ['A02', 'A06']);
    assert.equal((await m.get('/api/interviews/A01', { as: 'int-design' })).status, 403);
    assert.equal((await m.get('/api/interviews/A07', { as: 'int-design' })).status, 404, 'a rejected application has no interview');
    assert.equal((await m.get('/api/applications/A03/cv', { as: 'int-design' })).status, 200);
    assert.equal((await m.get('/api/applications/A01/cv', { as: 'int-design' })).status, 403);
    assert.equal((await m.get('/api/applications/A07/cv', { as: 'int-design' })).status, 403);
    assert.equal((await m.post('/api/interviews/A01/assessment', { as: 'int-design', json: { comments: 'Not mine.' } })).status, 403);
    assert.equal((await m.put('/api/interviews/A01/outcome', { as: 'int-design', json: { outcome: 'no_show' } })).status, 403);
    assert.equal((await m.put('/api/interviews/A01/outcome', { as: 'studentA', json: { outcome: 'completed' } })).status, 403);
  });
  await t('scores and recommendation are optional; left out and null are the same; invalid values are refused', async () => {
    const bad = await m.post('/api/interviews/A03/assessment', { as: 'int-design', json: { comments: 'x'.repeat(2001), positionFitScore: 0, communicationScore: 2.5, motivationScore: '5', recommendation: 'PASS' } });
    assert.deepEqual(fieldsOf(bad), ['comments', 'positionFitScore', 'communicationScore', 'motivationScore', 'recommendation']);
    assert.equal((await m.get('/api/interviews/A03', { as: 'int-design' })).body.outcome, 'pending');
    const ok = await m.post('/api/interviews/A03/assessment', { as: 'int-design', json: { comments: '  Solid portfolio.  ', communicationScore: 4, motivationScore: null } });
    assert.equal(ok.status, 201);
    assert.deepEqual(ok.body.assessment, { submittedAt: '2026-11-25T09:00:00+07:00', comments: 'Solid portfolio.', positionFitScore: null, communicationScore: 4, motivationScore: null, recommendation: null });
    assert.equal(ok.body.outcome, 'completed');
    assert.equal((await m.post('/api/interviews/A03/assessment', { as: 'int-design', json: { comments: 'Again.' } })).code, 'ASSESSMENT_EXISTS');
    assert.equal((await m.put('/api/interviews/A03/outcome', { as: 'int-design', json: { outcome: 'no_show' } })).code, 'ASSESSMENT_EXISTS');
    const noted = await m.put('/api/interviews/A03/outcome', { as: 'int-design', json: { outcome: 'completed', note: 'Ran ten minutes late.' } });
    assert.deepEqual([noted.status, noted.body.outcomeNote, noted.body.assessment.comments], [200, 'Ran ten minutes late.', 'Solid portfolio.']);
  });
  await t('an outcome can change between completed and no_show; a no-show takes no assessment', async () => {
    const absent = await m.put('/api/interviews/A05/outcome', { as: 'int-design', json: { outcome: 'no_show', note: '  ' } });
    assert.deepEqual([absent.body.outcome, absent.body.outcomeNote], ['no_show', null]);
    assert.equal((await m.post('/api/interviews/A05/assessment', { as: 'int-design', json: { comments: 'Absent.' } })).code, 'APPLICANT_ABSENT');
    const came = await m.put('/api/interviews/A05/outcome', { ...EXEC, json: { outcome: 'completed', note: 'Arrived late; interviewed after all.' } });
    assert.deepEqual([came.body.outcome, came.body.outcomeNote], ['completed', 'Arrived late; interviewed after all.']);
    assert.equal((await m.post('/api/interviews/A05/assessment', { as: 'int-design', json: { comments: 'Interviewed late.' } })).status, 201, 'completed without an assessment can still be assessed');
    assert.deepEqual(fieldsOf(await m.put('/api/interviews/A06/outcome', { ...EXEC, json: { outcome: 'pending', note: 5 } })), ['outcome', 'note']);
    assert.deepEqual(fieldsOf(await m.put('/api/interviews/A06/outcome', { ...EXEC, json: {} })), ['outcome']);
    assert.equal((await m.put('/api/interviews/A99/outcome', { ...EXEC, json: { outcome: 'completed' } })).status, 404);
  });
});

group('results: decisions, publication, notifications', {}, async (m, t) => {
  const decide = (id, decision) => m.put(`/api/results/${id}`, { ...EXEC, json: { decision } });
  await t('before confirmation nothing can be decided or published', async () => {
    assert.equal((await decide('A03', 'pass')).code, 'SCHEDULE_NOT_CONFIRMED');
    assert.equal((await decide('A99', 'pass')).status, 404);
    const r = await m.post('/api/results/publish', EXEC);
    assert.deepEqual([r.code, codesOf(r.body.error.details)], ['PUBLICATION_BLOCKED', ['SCHEDULE_NOT_CONFIRMED']]);
  });
  await t('a decision needs no assessment and no outcome, can be changed, and is not shown to the applicant', async () => {
    await m.patch('/api/applications/A02', { ...EXEC, json: { screeningStatus: 'rejected', screeningMessage: 'Not shortlisted.' } });
    await shortlist(m, 'A01');
    await m.post('/api/schedule/generate', { ...EXEC, json: { ...GENERATE, windowEnd: '16:00' } });
    await m.post('/api/campaign/close-applications', EXEC);
    assert.equal((await m.post('/api/schedule/confirm', EXEC)).status, 200);
    const first = await decide('A01', 'fail');
    assert.deepEqual([first.status, first.body.decision, first.body.decidedAt, first.body.outcome, first.body.assessment.submittedAt], [200, 'fail', '2026-11-25T09:00:00+07:00', 'pending', null]);
    assert.equal((await decide('A01', 'pass')).body.decision, 'pass');
    assert.deepEqual(fieldsOf(await decide('A01', null)), ['decision']);
    assert.deepEqual(fieldsOf(await decide('A01', 'PASS')), ['decision']);
    assert.equal((await decide('A02', 'pass')).code, 'NOT_SHORTLISTED');
    assert.equal((await decide('A07', 'pass')).code, 'NOT_SHORTLISTED');
    const mine = (await m.get('/api/my/applications', { as: 'studentA' })).body.items;
    assert.deepEqual(mine.map((a) => a.finalResult), [{ decision: null, publishedAt: null }, { decision: null, publishedAt: null }]);
    assert.deepEqual((await m.get('/api/notifications', { as: 'studentA' })).body.items, []);
  });
  await t('publication is blocked by a missing decision and by a pending interview, not by a missing assessment', async () => {
    for (const id of ['A03', 'A04', 'A05']) await decide(id, 'fail');
    let r = await m.post('/api/results/publish', EXEC);
    assert.deepEqual(r.body.error.details.map((d) => [d.code, d.ids]), [['MISSING_DECISIONS', ['A06']], ['UNPROCESSED_INTERVIEWS', ['A01', 'A03', 'A04', 'A05', 'A06']]]);
    await decide('A06', 'pass');
    await m.post('/api/interviews/A01/assessment', { as: 'int-content', json: { comments: 'Strong.', recommendation: 'pass' } });
    await m.put('/api/interviews/A03/outcome', { ...EXEC, json: { outcome: 'completed' } });
    await m.put('/api/interviews/A04/outcome', { as: 'int-content', json: { outcome: 'no_show' } });
    await m.put('/api/interviews/A05/outcome', { as: 'int-design', json: { outcome: 'completed' } });
    r = await m.post('/api/results/publish', EXEC);
    assert.deepEqual(r.body.error.details.map((d) => [d.code, d.ids]), [['UNPROCESSED_INTERVIEWS', ['A06']]]);
    const view = (await m.get('/api/results', EXEC)).body;
    assert.deepEqual(view.warnings.map((w) => [w.code, w.ids]), [['MISSING_ASSESSMENTS', ['A03', 'A05']]]);
    assert.deepEqual(view.items.map((i) => `${i.applicationId} ${i.outcome} ${i.decision}`), ['A01 completed pass', 'A03 completed fail', 'A04 no_show fail', 'A05 completed fail', 'A06 pending pass']);
    await m.put('/api/interviews/A06/outcome', { ...EXEC, json: { outcome: 'no_show', note: 'Absent.' } });
    const ready = (await m.get('/api/results', EXEC)).body;
    assert.deepEqual([ready.blockers, codesOf(ready.warnings)], [[], ['MISSING_ASSESSMENTS']]);
  });
  await t('publishing shows each result to its applicant and creates one notification per decided application, once', async () => {
    const r = await m.post('/api/results/publish', EXEC);
    assert.deepEqual([r.status, r.body.publishedAt, r.body.blockers, codesOf(r.body.warnings)], [200, '2026-11-25T09:00:00+07:00', [], ['MISSING_ASSESSMENTS']]);
    assert.equal((await m.get('/api/campaign')).body.resultsPublishedAt, '2026-11-25T09:00:00+07:00');
    const mine = (await m.get('/api/my/applications', { as: 'studentA' })).body.items;
    assert.deepEqual(mine.map((a) => [a.id, a.screening.status, a.finalResult.decision, a.finalResult.publishedAt]), [['A01', 'shortlisted', 'pass', '2026-11-25T09:00:00+07:00'], ['A02', 'rejected', null, null]]);
    for (const key of ['assessment', 'recommendation', 'internalNote', 'outcome']) assert.equal(hasKey(mine, key), false, key);
    const notes = (await m.get('/api/notifications', { as: 'studentA' })).body.items;
    assert.deepEqual(notes, [{ id: 'N01', type: 'final_result', applicationId: 'A01', title: 'Final result for Content Writer', message: 'Your application A01 for Content Writer was successful. Welcome to HCS!', createdAt: '2026-11-25T09:00:00+07:00' }]);
    for (const who of ['exec', 'studentB', 'int-content', 'int-comms', 'int-design']) assert.deepEqual((await m.get('/api/notifications', { as: who })).body.items, [], who);
    assert.equal((await m.post('/api/results/publish', EXEC)).code, 'RESULTS_PUBLISHED');
    assert.equal((await m.get('/api/notifications', { as: 'studentA' })).body.items.length, 1, 'no second notification');
  });
  await t('after publication assessments, outcomes and decisions are read-only', async () => {
    assert.equal((await decide('A01', 'fail')).code, 'RESULTS_PUBLISHED');
    assert.equal((await m.post('/api/interviews/A03/assessment', { as: 'int-design', json: { comments: 'Late.' } })).code, 'RESULTS_PUBLISHED');
    assert.equal((await m.put('/api/interviews/A03/outcome', { ...EXEC, json: { outcome: 'no_show' } })).code, 'RESULTS_PUBLISHED');
    const view = (await m.get('/api/results', EXEC)).body;
    assert.deepEqual([view.blockers, view.items.find((i) => i.applicationId === 'A01').decision], [[], 'pass']);
  });
});

group('publication: one slot duration gives every window a slot of its own; serverTime in the working copy', { MOCK_FIXTURE: 'clean' }, async (m, t) => {
  // A campaign created from nothing, as the clean-start group does, with windows chosen per test.
  const campaign = (windows) => ({
    name: 'HCS Recruitment 2026 — Window test', club: 'HCMUS Creative Society (HCS)',
    description: 'A campaign created from nothing to check the publication rule for availability windows.',
    instructions: 'Choose one position, upload a PDF CV, write a short statement and pick at least three windows.',
    opensOn: '2026-11-12', closesOn: '2026-11-20', interviewDate: '2026-11-24',
    positions: [{ id: null, department: 'Design & Media', title: 'Visual Designer', quota: 2, description: 'Design posts.', requirements: 'A small portfolio.' }],
    availabilityWindows: windows.map(([startTime, endTime]) => ({ id: null, startTime, endTime })),
  });
  const message = (earliest, slot, minutes = 15) => `No slot duration of 15, 20 or 30 minutes gives every window an interview slot of its own. With ${minutes} minutes, `
    + `slots are counted every ${minutes} minutes from ${earliest}, the start of the earliest window, and this window holds none: make it cover one, for example ${slot}.`;
  await t('the working copy carries serverTime, the demo clock, also before the first publication', async () => {
    const draft = (await m.get('/api/campaign/draft', EXEC)).body;
    assert.equal(draft.serverTime, '2026-11-12T09:00:00+07:00');
  });
  await t('three windows of 10 minutes: refused, one message on the end of each window, nothing stored', async () => {
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: campaign([['09:00', '09:10'], ['10:00', '10:10'], ['11:00', '11:10']]) });
    assert.equal(r.status, 400);
    assert.deepEqual(r.body.error.fields, [
      { field: 'availabilityWindows[0].endTime', message: message('09:00', '09:00–09:15') },
      { field: 'availabilityWindows[1].endTime', message: message('09:00', '10:00–10:15') },
      { field: 'availabilityWindows[2].endTime', message: message('09:00', '11:00–11:15') },
    ]);
    assert.equal((await m.get('/api/campaign')).status, 404, 'still nothing published');
  });
  await t('a window of 15 minutes off the grid of every duration is refused; Save as Draft keeps it', async () => {
    const body = campaign([['09:00', '10:00'], ['10:05', '10:20'], ['11:00', '12:00']]);
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: body });
    assert.deepEqual(r.body.error.fields, [{ field: 'availabilityWindows[1].endTime', message: message('09:00', '10:15–10:30') }]);
    assert.equal((await m.put('/api/campaign/draft', { ...EXEC, json: body })).status, 200, 'a draft may hold it');
  });
  await t('every window holds a slot with some duration, but no one duration fits them all: refused, on the window that 15 minutes misses', async () => {
    // 15 minutes misses 11:20–11:40, 20 minutes misses 10:45–11:00, 30 minutes misses all three
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: campaign([['09:00', '09:20'], ['10:45', '11:00'], ['11:20', '11:40']]) });
    assert.equal(r.status, 400);
    assert.deepEqual(r.body.error.fields, [{ field: 'availabilityWindows[2].endTime', message: message('09:00', '11:30–11:45') }]);
  });
  await t('windows that hold a 20-minute slot of their own but not a 15-minute one are published', async () => {
    for (const windows of [[['09:00', '09:20'], ['10:20', '10:40'], ['11:00', '11:20']], [['09:00', '09:20'], ['09:20', '09:40'], ['09:40', '10:00']]]) {
      const r = await m.post('/api/campaign/publish', { ...EXEC, json: campaign(windows) });
      assert.equal(r.status, 200, JSON.stringify(r.body));
      assert.deepEqual((await m.get('/api/campaign')).body.availabilityWindows.map((w) => [w.startTime, w.endTime]), windows);
    }
  });
  await t('windows of exactly 15 minutes on the grid are published; 20 and 30 minutes then have no slot, 15 has', async () => {
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: campaign([['09:00', '09:15'], ['10:00', '10:15'], ['11:00', '11:15']]) });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.serverTime, '2026-11-12T09:00:00+07:00');
    const pub = (await m.get('/api/campaign')).body;
    const fd = form({ positionId: pub.positions[0].id, availabilityWindowIds: pub.availabilityWindows.map((w) => w.id) });
    const applied = await m.post('/api/my/applications', { as: 'studentA', form: fd });
    assert.equal(applied.status, 201);
    assert.equal((await shortlist(m, applied.body.id)).status, 200);
    let schedule = (await m.get('/api/schedule', EXEC)).body;
    assert.deepEqual([schedule.parameters.slotMinutes, schedule.slots], [20, []], 'the setup default of 20 minutes fits no window');
    const generate = (slotMinutes) => m.post('/api/schedule/generate', { ...EXEC, json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '11:15', slotMinutes } });
    for (const minutes of [20, 30]) {
      const refused = await generate(minutes);
      assert.deepEqual(refused.body.error.fields, [{ field: 'windowEnd', message: `No interview slot of ${minutes} minutes lies between 09:00 and 11:15.` }]);
    }
    const ok = await generate(15);
    assert.equal(ok.status, 200);
    assert.deepEqual(ok.body.slots.map((s) => s.startTime), ['09:00', '10:00', '11:00']);
    schedule = (await m.get('/api/schedule', EXEC)).body;
    assert.equal(schedule.parameters.slotMinutes, 15);
  });
});

group('publication: the closing date and serverTime (default fixture)', {}, async (m, t) => {
  await t('the working copy and the published campaign carry the same serverTime; a closing date before its date is refused', async () => {
    const [draft, pub] = [(await m.get('/api/campaign/draft', EXEC)).body, (await m.get('/api/campaign')).body];
    assert.deepEqual([draft.serverTime, pub.serverTime, draft.locks.closesOn], ['2026-11-12T09:00:00+07:00', '2026-11-12T09:00:00+07:00', false]);
    const body = { ...(await configuration(m)), closesOn: '2026-11-11' };
    const r = await m.post('/api/campaign/publish', { ...EXEC, json: body });
    assert.deepEqual(r.body.error.fields, [{ field: 'closesOn', message: 'The closing date cannot be before today (2026-11-12).' }]);
  });
});

// ---------------------------------------------------------------- runner

const only = process.argv[2];
let passed = 0;
const failures = [];
const started = Date.now();
for (const g of groups.filter((x) => !only || x.name.includes(only))) {
  console.log(`\n${g.name}`);
  let mock;
  const t = async (name, fn) => {
    try {
      let timer;
      await Promise.race([fn(), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('no result within 120 s')), 120000); })]).finally(() => clearTimeout(timer));
      passed++;
      console.log(`  ok    ${name}`);
    } catch (error) {
      failures.push(`${g.name} > ${name}`);
      console.log(`  FAIL  ${name}\n        ${String(error.message).split('\n').slice(0, 12).join('\n        ')}`);
    }
  };
  try {
    mock = await start(g.env);
    await g.fn(mock, t);
  } catch (error) {
    failures.push(`${g.name} (group)`);
    console.log(`  FAIL  the group stopped: ${error.stack}`);
  }
  if (mock && running.has(mock.child)) await mock.stop();
}
for (const child of running) child.kill();
console.log(`\n${passed} passed, ${failures.length} failed, ${((Date.now() - started) / 1000).toFixed(1)} s`);
for (const f of failures) console.log(`failed: ${f}`);
process.exit(failures.length ? 1 : 0);
