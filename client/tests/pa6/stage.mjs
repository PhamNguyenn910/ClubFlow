// Shared by the F8–F11 scripts of this folder (schedule, interviews-results, recovery, layout and
// the final flow): one environment on the real back end, people in browser contexts of their
// own, and requests "from outside the screens" for the checks that need them.
//
// Two ways of changing data are kept apart on purpose:
//  - person() and signIn(): a browser context per person, signed in through the login form; what
//    happens there is what the user does on the screens.
//  - send() and applyAs(): one real HTTP request to the real server, with the token a demo
//    account gets from POST /api/auth/login. The checks use it (1) to prepare a starting point
//    for a case that is not the main flow, the same requests the screens would send, and (2) to
//    ask the API directly what it refuses. Nothing is written to the database and no answer is
//    mocked. final-flow.mjs changes data through the screens only.
import path from 'node:path';
import { startPa6 } from './real-backend.mjs';

/** The widths of AGENTS.md, "Responsive layouts and text integrity", in CSS pixels. */
export const WIDTHS = [360, 390, 768, 820, 1024, 1100, 1280, 1440];
export const GENERATION = { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 };
const STUDENT_EMPTY = ['studentempty@clubflow.test', 'studentempty-demo']; // BACKEND.md, section 3

export async function openStage(options) {
  const pa6 = await startPa6(options);
  const { lib, API, APP, tokenOf, read } = pa6;
  const { ACCOUNTS, newContext, makePdf, OUT } = lib;
  if (!ACCOUNTS.studentEmpty) ACCOUNTS.studentEmpty = STUDENT_EMPTY; // the seventh demo account; lib.mjs lists six

  // ---------------------------------------------------------------- requests from outside the screens
  /** One request of a demo account; `account` null sends no token. Answers { status, body, text }. */
  async function send(account, method, pathname, json) {
    const headers = {};
    if (account) headers.Authorization = await tokenOf(account);
    if (json !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(`${API}/api/${pathname}`, { method, headers, body: json === undefined ? undefined : JSON.stringify(json) });
    const text = await response.text();
    let body = text;
    try {
      body = JSON.parse(text);
    } catch {
      // a CSV or a PDF: the text is the body
    }
    return { status: response.status, body, text };
  }
  /** `send` that must succeed: a starting point that cannot be reached is an error of the script, said at once. */
  async function done(account, method, pathname, json) {
    const answer = await send(account, method, pathname, json);
    if (answer.status >= 300) throw new Error(`${account} ${method} /api/${pathname} answered ${answer.status}: ${answer.text.slice(0, 200)}`);
    return answer.body;
  }
  /** One application as the form sends it: multipart, a synthetic PDF. Answers the created application. */
  async function applyAs(account, positionId, { windows = ['win-1', 'win-2', 'win-3'], motivation = 'I would like to contribute to the club in this position.', fileName = 'synthetic-cv.pdf' } = {}) {
    const form = new FormData();
    form.append('positionId', positionId);
    form.append('email', ACCOUNTS[account][0]);
    form.append('phone', '0901234501');
    form.append('motivation', motivation);
    for (const id of windows) form.append('availabilityWindowIds', id);
    form.append('cv', new File([makePdf(40 * 1024, `Synthetic CV for ${positionId}`)], fileName, { type: 'application/pdf' }));
    const response = await fetch(`${API}/api/my/applications`, { method: 'POST', headers: { Authorization: await tokenOf(account) }, body: form });
    const body = await response.json();
    if (response.status !== 201) throw new Error(`${account} could not apply for ${positionId}: ${response.status} ${JSON.stringify(body).slice(0, 200)}`);
    return body;
  }

  /**
   * A starting point for the cases that are not the main flow, up to the named stage:
   * published -> shortlisted -> draft -> closed -> confirmed.
   * Student A applies for Content Writer and Communications Officer, Student B for Content
   * Writer; the three are shortlisted; the draft is 09:00–12:00 in slots of 20 minutes.
   * @returns {{ ids: string[] }} the ids the server gave, in order of submission
   */
  async function prepare(stage, { positions = { 'u-int-comms': ['pos-comms'], 'u-int-content': ['pos-content'] } } = {}) {
    const order = ['published', 'shortlisted', 'draft', 'closed', 'confirmed'];
    const reach = (name) => order.indexOf(stage) >= order.indexOf(name);
    if (!order.includes(stage)) throw new Error(`unknown stage ${stage}`);
    const draft = await done('exec', 'GET', 'campaign/draft');
    await done('exec', 'POST', 'campaign/publish', {
      name: draft.name, club: draft.club, description: draft.description, instructions: draft.instructions,
      opensOn: draft.opensOn, closesOn: draft.closesOn, interviewDate: draft.interviewDate,
      positions: draft.positions.map(({ id, department, title, quota, description, requirements }) => ({ id, department, title, quota, description, requirements })),
      availabilityWindows: draft.availabilityWindows.map(({ id, startTime, endTime }) => ({ id, startTime, endTime })),
    });
    const setup = await done('exec', 'GET', 'interview-setup');
    await done('exec', 'PUT', 'interview-setup', {
      slotMinutes: setup.slotMinutes,
      roomIds: setup.rooms.filter((room) => room.selected).map((room) => room.id),
      interviewers: setup.interviewers.map(({ id, availability }) => ({ id, positionIds: positions[id] || [], availability })),
    });
    const ids = [];
    if (reach('shortlisted')) {
      ids.push((await applyAs('studentA', 'pos-content', { fileName: 'cv-content-writer.pdf', motivation: 'I write for my faculty newsletter and would like to tell member stories for the club.' })).id);
      ids.push((await applyAs('studentA', 'pos-comms', { fileName: 'cv-communications.pdf', motivation: 'I answer questions in my class group every day and would like to keep members informed.' })).id);
      ids.push((await applyAs('studentB', 'pos-content', { fileName: 'cv-student-b.pdf', motivation: 'I edit short videos and captions and would like to learn to write longer pieces.' })).id);
      for (const id of ids) await done('exec', 'PATCH', `applications/${id}`, { screeningStatus: 'shortlisted' });
    }
    if (reach('draft')) await done('exec', 'POST', 'schedule/generate', GENERATION);
    if (reach('closed')) await done('exec', 'POST', 'campaign/close-applications');
    if (reach('confirmed')) await done('exec', 'POST', 'schedule/confirm');
    return { ids };
  }

  // ---------------------------------------------------------------- people in browser contexts of their own
  const answers = []; // every /api answer a page received: { who, method, path, status }
  const pending = new WeakMap(); // page -> the /api requests it is still waiting for
  /** A page in a new browser context: its own storage, so its own session. */
  async function person(who, viewport) {
    const context = await newContext(viewport);
    context.on('response', (response) => {
      const url = new URL(response.url());
      if (url.pathname.startsWith('/api/')) answers.push({ who, method: response.request().method(), path: url.pathname, status: response.status() });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    // the /api requests of this page that have not been answered, failed or cancelled yet
    const out = new Set();
    pending.set(page, out);
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/api/')) out.add(request);
    });
    for (const event of ['requestfinished', 'requestfailed']) page.on(event, (request) => out.delete(request));
    return page;
  }
  /** Fills the login form the page shows and waits for the screen behind it. */
  async function signInHere(page, account) {
    const [email, password] = ACCOUNTS[account];
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.locator('button[type="submit"]').click();
    await page.waitForFunction(() => !location.pathname.startsWith('/login'));
    await page.locator('h1').waitFor();
  }
  /** A person signed in through the form, on the address asked for. */
  async function signedIn(account, target, viewport) {
    const page = await person(account, viewport);
    await page.goto(`${APP}/login`);
    await signInHere(page, account);
    if (target) await open(page, target);
    return page;
  }
  /** Opens an address of the app and waits until its requests have been answered. */
  async function open(page, target) {
    await page.goto(APP + target);
    await page.locator('h1').waitFor();
    await settled(page);
  }
  /**
   * No /api request of the page is out and nothing says "Loading": the screen shows what it was
   * sent. Waits for that state to hold for 200 ms, at most 10 seconds.
   */
  async function settled(page) {
    const out = pending.get(page);
    const deadline = Date.now() + 10000;
    let quietSince = null;
    for (;;) {
      const quiet = out.size === 0 && (await page.locator('main .state[role="status"]').count()) === 0;
      if (!quiet) quietSince = null;
      else if (quietSince === null) quietSince = Date.now();
      else if (Date.now() - quietSince >= 200) return;
      if (Date.now() > deadline) throw new Error(`the screen did not settle within 10 seconds: ${out.size} request(s) still out (${[...out].map((r) => new URL(r.url()).pathname).join(', ')})`);
      await page.waitForTimeout(50);
    }
  }
  const addressOf = (page) => page.url().slice(APP.length);
  const button = (page, name) => page.getByRole('button', { name, exact: true });
  const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
  const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
  const changes = (sent) => sent.filter((r) => r.method !== 'GET').map((r) => `${r.method} ${r.path}`);
  /** A screenshot in OUT_DIR (when one is named); `name` without the extension. */
  async function picture(page, name, { fullPage = true } = {}) {
    if (!OUT) return null;
    const file = path.join(OUT, `${name}.png`);
    await page.screenshot({ path: file, fullPage });
    return file;
  }

  /**
   * Runs the checks of a script. An error outside a check (a starting point that could not be
   * reached, a screen that never came) is reported as a failed check instead of ending the
   * process, so the server, the schema and the upload folder of the run are always removed.
   */
  async function run(reportName, body) {
    try {
      await body();
    } catch (error) {
      await lib.check('the script reached its end', () => {
        throw error;
      });
    }
    await pa6.stop();
    await lib.finish(reportName);
  }

  return { run, pa6, lib, API, APP, read, tokenOf, send, done, applyAs, prepare, answers, person, signInHere, signedIn, open, settled, addressOf, button, inDialog, nav, changes, picture };
}

/** The rows of Interview Scheduling as the screen shows them. */
export const scheduleRows = (page) => page.locator('.schedule-list > .schedule-row').evaluateAll((list) => list.map((li) => {
  const facts = Object.fromEntries([...li.querySelectorAll('.schedule-row-facts > div')].map((d) => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]));
  return {
    id: li.querySelector('.review-row-id').textContent,
    status: li.dataset.status,
    badges: [...li.querySelectorAll('.schedule-row-head .badge')].map((b) => b.textContent),
    position: facts.Position,
    interview: facts.Interview,
    interviewer: facts.Interviewer,
    room: facts.Room,
    reason: li.querySelector('[data-reason]') ? li.querySelector('[data-reason]').dataset.reason : null,
    reasonText: li.querySelector('[data-reason]') ? li.querySelector('[data-reason]').textContent : null,
    conflicts: [...li.querySelectorAll('[data-conflict]')].map((c) => `${c.dataset.conflict}:${c.dataset.with}`),
    action: li.querySelector('.button-row button') ? li.querySelector('.button-row button').textContent : null,
  };
}));

/**
 * What a reader would call broken on the screen as it is drawn now, beyond page overflow
 * (AGENTS.md, "Responsive layouts and text integrity"):
 *  - BROKEN: a word of letters drawn on more than one line (broken inside the word);
 *  - SPILL: text wider than the box that holds it, in a box that does not scroll;
 *  - CUT: a select, or a read-only, time or date field, whose value is wider than the control,
 *    unless the whole value is also written in the text the control is described by; and a
 *    read-only text area whose text needs more room than its box;
 *  - DIALOG: an open dialog wider than the viewport.
 * Looks at the open dialog when there is one, else at <main>.
 */
export const textProblems = (page) => page.evaluate(() => {
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  const problems = new Set();
  const dialog = document.querySelector('dialog[open]');
  const root = dialog || document.querySelector('main');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const { data, parentElement: el } = walker.currentNode;
    if (!el || el.tagName === 'OPTION' || !shown(el)) continue;
    for (const m of data.matchAll(/(?<!\S)[\p{L}\p{M}]{2,24}(?=[,.;:!?)]*(?:\s|$))/gu)) {
      const range = document.createRange();
      range.setStart(walker.currentNode, m.index);
      range.setEnd(walker.currentNode, m.index + m[0].length);
      if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) problems.add(`BROKEN "${m[0]}" in <${el.tagName.toLowerCase()}${el.className ? ` class="${el.className}"` : ''}>`);
    }
  }
  for (const el of root.querySelectorAll(':is(dt, dd, p, h1, h2, h3, h4, li, button, .btn, .badge, label, legend, th, td)')) {
    const style = getComputedStyle(el);
    if (shown(el) && el.clientWidth && style.overflowX === 'visible' && style.display !== 'inline' && el.scrollWidth > el.clientWidth + 1) {
      problems.add(`SPILL <${el.tagName.toLowerCase()}> "${el.textContent.trim().slice(0, 30)}" needs ${el.scrollWidth}px, has ${el.clientWidth}px`);
    }
  }
  const pen = document.createElement('canvas').getContext('2d');
  for (const el of root.querySelectorAll('select, input[readonly], input[type="time"], input[type="date"]')) {
    if (!shown(el)) continue;
    const style = getComputedStyle(el);
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const text = el.tagName === 'SELECT' ? (el.selectedOptions[0] || {}).text || '' : el.value;
    const control = el.tagName === 'SELECT' ? 22 : el.type === 'text' ? 0 : 26; // the arrow of a select, the picker of a time or a date
    const needed = Math.ceil(pen.measureText(text).width) + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) + control;
    if (needed <= el.clientWidth) continue;
    const described = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).map((id) => document.getElementById(id)).filter((d) => d && shown(d));
    if (!described.some((d) => d.textContent.includes(text))) problems.add(`CUT "${text}" in <${el.tagName.toLowerCase()} id="${el.id}"> needs ${needed}px, has ${el.clientWidth}px`);
  }
  // a read-only text area shows a value too: it is cut when its text needs more room than the box has
  for (const el of root.querySelectorAll('textarea[readonly]')) {
    if (shown(el) && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) {
      problems.add(`CUT "${el.value.slice(0, 40)}" in <textarea id="${el.id}"> needs ${el.scrollWidth}x${el.scrollHeight}px, has ${el.clientWidth}x${el.clientHeight}px`);
    }
  }
  if (dialog) {
    const r = dialog.getBoundingClientRect();
    if (r.right > innerWidth + 0.5 || r.left < -0.5) problems.add('DIALOG wider than the viewport');
  }
  return [...problems];
});

/**
 * One screen at one width: page overflow, headings, labels, tap targets and duplicate ids
 * (lib.measure), and the text problems above. [] when nothing is wrong.
 */
export async function layoutProblems(lib, page) {
  const m = await lib.measure(page);
  const found = [];
  if (m.scrollWidth > m.clientWidth || m.beyondRight) found.push(`OVERFLOW the page is ${m.scrollWidth}px wide in ${m.clientWidth}px${m.beyondRight ? `; beyond the right edge: ${m.beyondRight}` : ''}`);
  if (m.h1 !== 1 || m.skippedLevel) found.push(`HEADINGS ${m.headings}`);
  if (m.unlabelled) found.push(`UNLABELLED ${m.unlabelled}`);
  if (m.small.length) found.push(`SMALL ${m.small.join(' | ')}`);
  if (m.duplicateIds.length) found.push(`DUPLICATE IDS ${m.duplicateIds}`);
  found.push(...(await textProblems(page)));
  return found;
}
