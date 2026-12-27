// Stages of the PA6 flow for the F8–F11 tests, reached with the same HTTP requests the screens
// send, each as the demo account that is allowed to send it. Nothing is written to the database
// directly: a stage that the API refuses cannot be reached here either.
import { apply, executive, pa6Fixture, setupBodyOf } from './pa6.js';
import { login } from './login.js';

export const GENERATION = { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 };
/** The assignment of the PA6 main flow; `u-int-design` interviews for no position. */
export const POSITIONS = { 'u-int-comms': ['pos-comms'], 'u-int-content': ['pos-content'], 'u-int-design': [] };

/**
 * The prepared campaign published and the interview setup saved.
 * @param {object} [options]
 * @param {object} [options.settings]   overrides of the demo clock (DEMO_CLOCK: 'fixed')
 * @param {object} [options.positions]  interviewer id -> position ids
 * @param {string[]} [options.roomIds]  the selected rooms (default: as prepared, A101 and B203)
 * @param {Function} [options.configure] changes the configuration before it is published
 */
export async function published(t, { settings, positions = POSITIONS, roomIds, configure } = {}) {
  const fx = await pa6Fixture(t, settings);
  const exec = await executive(fx.http);
  const configuration = await exec.draft();
  if (configure) configure(configuration);
  await exec.call('post', 'campaign/publish', configuration).expect(200);
  const body = setupBodyOf((await exec.call('get', 'interview-setup').expect(200)).body);
  body.interviewers = body.interviewers.map((i) => ({ ...i, positionIds: positions[i.id] || [] }));
  if (roomIds) body.roomIds = roomIds;
  await exec.call('put', 'interview-setup', body).expect(200);

  const tokens = { exec: exec.token };
  /** The Authorization header of a demo account, signed in through POST /api/auth/login. */
  const as = async (account) => (tokens[account] ||= await login(fx.http, account));
  /** One request of a demo account; `account` null sends no token. */
  const send = async (account, method, path, json) => {
    const request = fx.http[method]('/api/' + path);
    if (account) request.set('Authorization', await as(account));
    return request.send(json);
  };
  const applyAs = async (account, positionId, windowIds) =>
    (await apply(fx.http, await as(account), positionId, windowIds).expect(201)).body;
  const screen = (id, screeningStatus) => exec.call('patch', 'applications/' + id, { screeningStatus }).expect(200);
  const rows = async () => (await exec.call('get', 'schedule').expect(200)).body.rows;
  return { ...fx, call: exec.call, as, send, applyAs, screen, rows };
}

/**
 * Student A applied for Content Writer (A01) and Communications Officer (A02), Student B for
 * Content Writer (A03); all three are shortlisted. Applications are still open.
 */
export async function shortlisted(t, options) {
  const fx = await published(t, options);
  const a01 = await fx.applyAs('studenta', 'pos-content');
  const a02 = await fx.applyAs('studenta', 'pos-comms');
  const a03 = await fx.applyAs('studentb', 'pos-content');
  for (const a of [a01, a02, a03]) await fx.screen(a.id, 'shortlisted');
  return { ...fx, ids: [a01.id, a02.id, a03.id] };
}

/** The draft generated for 09:00–12:00 in slots of 20 minutes and applications closed: nothing blocks confirmation. */
export async function draftReady(t, options) {
  const fx = await shortlisted(t, options);
  await fx.call('post', 'schedule/generate', GENERATION).expect(200);
  await fx.call('post', 'campaign/close-applications').expect(200);
  return fx;
}

/** The schedule confirmed: A01 and A03 with Phạm Quang Huy (int-content), A02 with Trương Mỹ Duyên (int-comms). */
export async function confirmedSchedule(t, options) {
  const fx = await draftReady(t, options);
  const { body } = await fx.call('post', 'schedule/confirm').expect(200);
  return { ...fx, confirmed: body };
}

/** [code, ids] of each blocker or detail. */
export const issues = (list) => list.map((b) => [b.code, b.ids]);
/** "A01 proposed 09:00 u-int-content room-a101", one per row. */
export const lines = (rows) => rows.map((r) => [r.applicationId, r.status, r.startTime, r.interviewerId, r.roomId].join(' '));
