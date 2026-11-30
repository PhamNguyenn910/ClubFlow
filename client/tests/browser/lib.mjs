// Shared helpers of the optional browser checks in this folder. See README.md beside this file.
// Nothing here is needed to run or build the application.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(here, '../../..');
export const APP = process.env.APP_URL || 'http://localhost:4173';
export const API = 'http://localhost:3001';
export const OUT = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : null; // reports, screenshots, rendered HTML
export const ACCOUNTS = {
  exec: ['exec@clubflow.test', 'exec-demo'],
  studentA: ['studenta@clubflow.test', 'studenta-demo'],
  studentB: ['studentb@clubflow.test', 'studentb-demo'],
  'int-content': ['int-content@clubflow.test', 'int-content-demo'],
  'int-comms': ['int-comms@clubflow.test', 'int-comms-demo'],
  'int-design': ['int-design@clubflow.test', 'int-design-demo'],
};
export const EXEC_TOKEN = 'token-u-exec';
export const TOKENS = {
  exec: 'token-u-exec', studentA: 'token-u-studenta', studentB: 'token-u-studentb',
  'int-content': 'token-u-int-content', 'int-comms': 'token-u-int-comms', 'int-design': 'token-u-int-design',
};

// Playwright is not a dependency of the application: it is taken from where the tester has it.
const playwrightModule = process.env.PLAYWRIGHT_MODULE ? pathToFileURL(path.resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright';
const { chromium } = await import(playwrightModule);

// ---- the mock API: started and restarted by the checks, because they need several configurations
let mock = null;
export const requestLines = () => (mock ? mock.log : '').split('\n').filter((line) => /^(GET|POST|PUT|PATCH|DELETE) /.test(line));
export const mutationLines = () => requestLines().filter((line) => !line.startsWith('GET '));
export async function stopMock() {
  if (!mock) return;
  await new Promise((resolve) => {
    mock.child.on('close', resolve);
    mock.child.kill();
  });
  mock = null;
}
export async function startMock(env = {}) {
  await stopMock();
  const child = spawn(process.execPath, ['mock/server.mjs'], { cwd: REPO, env: { PATH: process.env.PATH, ...env } });
  mock = { child, log: '' };
  child.stderr.on('data', (data) => { mock.log += data; });
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`the mock did not start (is port 3001 in use?): ${mock.log}`)), 5000);
    child.stdout.on('data', (data) => {
      mock.log += data;
      if (mock.log.includes('ClubFlow mock API')) {
        clearTimeout(timer);
        resolve();
      }
    });
  });
}
/** A request straight to the mock, for preparing a state and for comparing with what the screen shows. */
export async function apiCall(method, url, { token = EXEC_TOKEN, json } = {}) {
  const response = await fetch(API + url, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(json ? { 'Content-Type': 'application/json' } : {}) },
    body: json ? JSON.stringify(json) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

/**
 * Prepares a confirmed schedule through the documented API, as the Executive would on the C7 and
 * C8 screens: A01 and A02 shortlisted (two applications of Student A, each with its own
 * interview), a draft generated for 09:00–12:00 in 20-minute slots, A06 assigned at 15:00 (the
 * only free time of its interviewer that the applicant chose), applications closed, confirmed.
 * Returns the status of each request. With DEMO_CLOCK=step (the default) the confirmation moves
 * the demo clock to the morning after the interview date, so every interview has ended.
 */
export async function prepareConfirmed() {
  const steps = [];
  for (const id of ['A01', 'A02']) steps.push((await apiCall('PATCH', `/api/applications/${id}`, { json: { screeningStatus: 'shortlisted' } })).status);
  steps.push((await apiCall('POST', '/api/schedule/generate', { json: { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 } })).status);
  steps.push((await apiCall('PUT', '/api/schedule/draft', { json: { rows: [{ applicationId: 'A06', startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' }] } })).status);
  steps.push((await apiCall('POST', '/api/campaign/close-applications')).status);
  steps.push((await apiCall('POST', '/api/schedule/confirm')).status);
  return steps;
}

// ---- the application: the built client/dist behind `vite preview`, started here unless it already answers
let preview = null;
export async function startApp() {
  const answers = () => fetch(APP).then((r) => r.ok, () => false);
  if (await answers()) return;
  if (process.env.APP_URL) throw new Error(`nothing answers at ${APP}`);
  preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], { cwd: path.join(REPO, 'client'), stdio: 'ignore' });
  for (let i = 0; i < 50; i += 1) {
    if (await answers()) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('vite preview did not start: run `npm ci` and `npm run build` in client/ first');
}

// ---- the browser: every network address except localhost is blocked and counted
export const external = [];
export const consoleErrors = [];
export const browserRequests = []; // every request a page sent to /api: { method, path, authorization }
let browser = null;
export async function newContext(viewport = { width: 1280, height: 900 }) {
  if (!browser) {
    browser = await chromium.launch({
      executablePath: process.env.CHROME_PATH || undefined,
      args: process.env.CHROME_NO_SANDBOX ? ['--no-sandbox'] : [],
    });
  }
  const context = await browser.newContext({ viewport });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    // Only network requests are judged. The browser's own pages (its PDF viewer is a
    // chrome-extension: page) and blob: addresses in memory are not the network.
    const network = ['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol);
    if (!network || url.hostname === 'localhost' || url.hostname === '127.0.0.1') return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  context.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/api/')) browserRequests.push({ method: request.method(), path: url.pathname, authorization: request.headers().authorization || null });
  });
  context.on('page', (page) => {
    page.on('pageerror', (error) => consoleErrors.push(`pageerror ${page.url()}: ${error.message}`));
    page.on('console', (message) => {
      // a refused request is reported by the browser itself; the checks look at those answers on purpose
      if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) consoleErrors.push(`console ${page.url()}: ${message.text()}`);
    });
  });
  return context;
}
export async function shutdown() {
  if (browser) await browser.close();
  browser = null;
  await stopMock();
  if (preview) preview.kill();
}

/** Signs in through the sign-in form and waits for the screen that follows. `target` null: the form is open already. */
export async function signIn(page, name, target = '/login') {
  const [email, password] = ACCOUNTS[name];
  if (target) await page.goto(APP + target);
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(() => !location.pathname.startsWith('/login'));
}
/** A context signed in as `name` through the sign-in form, and its page on `target`. */
export async function signedInPage(name, target, viewport) {
  const context = await newContext(viewport);
  const page = await context.newPage();
  await signIn(page, name, `/login?returnTo=${encodeURIComponent(target)}`);
  await page.locator('h1').waitFor();
  return { context, page };
}
/** A context that is already signed in as the Executive, and its page on `target`. */
export const executivePage = (target, viewport) => signedInPage('exec', target, viewport);

/**
 * A valid one-page PDF document of exactly `size` bytes: a page with `title` on it, and a filler
 * stream that brings the file to the size. It starts with %PDF- and ends with %%EOF, so it is a
 * PDF for the form, for the API and for a PDF viewer.
 */
export function makePdf(size, title = 'Test CV') {
  const build = (fill) => {
    const text = `BT /F1 16 Tf 56 760 Td (${title.replace(/[^\x20-\x7e]|[()\\]/g, '?')}) Tj ET`;
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
      `<< /Length ${text.length} >>\nstream\n${text}\nendstream`,
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${fill} >>\nstream\n${' '.repeat(fill)}\nendstream`,
    ];
    let pdf = '%PDF-1.4\n';
    const offsets = objects.map((object, i) => {
      const at = pdf.length;
      pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
      return at;
    });
    const xref = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return pdf;
  };
  let fill = 0;
  for (let i = 0; i < 12; i += 1) {
    const pdf = build(fill);
    if (pdf.length === size) return Buffer.from(pdf, 'latin1');
    fill += size - pdf.length;
    if (fill < 0) throw new Error(`a PDF cannot be as small as ${size} bytes`);
  }
  throw new Error(`no PDF of exactly ${size} bytes could be built`);
}
/** A file for an <input type="file">, in the form Playwright's setInputFiles takes. */
export const fileOf = (name, buffer, mimeType = 'application/pdf') => ({ name, mimeType, buffer });
/** The parts of a multipart body, in order: [{ name, fileName }] (fileName is null for a text part). */
export function multipartParts(buffer) {
  const text = buffer ? buffer.toString('latin1') : '';
  return [...text.matchAll(/Content-Disposition: form-data; name="([^"]*)"(?:; filename="([^"]*)")?/g)].map((m) => ({ name: m[1], fileName: m[2] ?? null }));
}
/**
 * Records what the page sends to /api while `action` runs:
 * [{ method, path, search, authorization, contentType, body, parts }].
 */
export async function sentDuring(page, action) {
  const sent = [];
  const listener = (request) => {
    const url = new URL(request.url());
    if (!url.pathname.startsWith('/api/')) return;
    const contentType = request.headers()['content-type'] || null;
    let body = null;
    let parts = null;
    if (contentType && contentType.startsWith('multipart/form-data')) parts = multipartParts(request.postDataBuffer());
    else {
      try { body = request.postDataJSON(); } catch { body = request.postData(); }
    }
    sent.push({ method: request.method(), path: url.pathname, search: url.search, authorization: request.headers().authorization || null, contentType, body, parts });
  };
  page.on('request', listener);
  try { await action(); } finally { page.off('request', listener); }
  return sent;
}

/** The id of the element that has the keyboard focus, or how it is marked when it has no id. */
export const focused = (page) => page.evaluate(() => {
  const el = document.activeElement;
  return el.id || (el.hasAttribute('data-message') ? '[data-message]' : el.tagName.toLowerCase());
});
/** The message under a field, checked to be tied to it: null when the field has none. */
export async function errorOf(page, id) {
  const text = (await page.locator(`#${id}-error`).count()) ? await page.locator(`#${id}-error`).innerText() : null;
  const field = page.locator(`#${id}`);
  if (text !== null && (await field.count())) {
    const described = (await field.getAttribute('aria-describedby')) || '';
    if (!described.split(' ').includes(`${id}-error`)) throw new Error(`#${id} is not tied to its message with aria-describedby`);
    if ((await field.getAttribute('aria-invalid')) !== 'true') throw new Error(`#${id} has a message but not aria-invalid`);
  }
  return text;
}
/** True while the document is the one `mark` was called in: no full page reload has happened. */
export const mark = (page) => page.evaluate(() => { window.__sameDocument = true; });
export const sameDocument = (page) => page.evaluate(() => window.__sameDocument === true);
/** Checks what the pages of this run sent: only the allowed endpoints, each with the token (sign-in aside). */
export function checkBrowserRequests(allowed, token = EXEC_TOKEN) {
  const kinds = [...new Set(browserRequests.map((r) => `${r.method} ${r.path}`))].sort();
  const other = kinds.filter((kind) => !allowed.includes(kind));
  if (other.length) throw new Error(`requests to endpoints outside the list: ${other.join(', ')}`);
  // token null: the run also has a visitor who is not signed in, so the header is checked where that visitor is
  const bare = token ? browserRequests.filter((r) => r.path !== '/api/auth/login' && r.authorization !== `Bearer ${token}`) : [];
  if (bare.length) throw new Error(`requests without the Bearer token: ${bare.map((r) => `${r.method} ${r.path}`).join(', ')}`);
  return `${browserRequests.length} requests, all of: ${kinds.join(', ')}`;
}

// ---- reporting
const lines = [];
let failed = 0;
export function say(text = '') {
  lines.push(text);
  console.log(text);
}
export async function check(name, fn) {
  try {
    const note = await fn();
    say(`PASS  ${name}${note ? `  [${note}]` : ''}`);
  } catch (error) {
    failed += 1;
    say(`FAIL  ${name}\n      ${String(error.message).split('\n').slice(0, 8).join('\n      ')}`);
  }
}
export function expect(condition, message) {
  if (!condition) throw new Error(message);
}
export function equal(actual, expected, what) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
export function save(name, content) {
  if (!OUT) return;
  fs.mkdirSync(path.dirname(path.join(OUT, name)), { recursive: true });
  fs.writeFileSync(path.join(OUT, name), content);
}
export async function finish(reportName) {
  say('');
  say(`${lines.filter((line) => line.startsWith('PASS')).length} passed, ${failed} failed`);
  say(`requests to addresses other than localhost: ${external.length}`);
  say(`browser console errors and page errors: ${consoleErrors.length}`);
  for (const error of consoleErrors.slice(0, 20)) say(`  ${error}`);
  save(reportName, `${lines.join('\n')}\n`);
  await shutdown();
  process.exit(failed || consoleErrors.length ? 1 : 0);
}

// ---- what is measured on a rendered screen at 360, 768 and 1280 px
export const WIDTHS = [360, 768, 1280];
export async function measure(page) {
  return page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
    };
    const root = document.documentElement;
    const levels = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible).map((h) => Number(h.tagName[1]));
    const inputs = [...document.querySelectorAll('input,select,textarea')].filter(visible);
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    const targets = [...document.querySelectorAll('a[href], button')].filter(visible).map((el) => {
      const text = el.innerText.trim();
      const around = el.parentElement ? el.parentElement.innerText.trim() : '';
      // part of a sentence: an inline link with other text beside it in the same block
      const inSentence = getComputedStyle(el).display === 'inline' && around.length > text.length;
      return { text: text.slice(0, 28), height: Math.round(el.getBoundingClientRect().height * 10) / 10, inSentence };
    }).filter((t) => !t.inSentence);
    return {
      clientWidth: root.clientWidth,
      scrollWidth: root.scrollWidth,
      beyondRight: [...document.querySelectorAll('body *')].filter((el) => visible(el) && el.getBoundingClientRect().right > root.clientWidth + 0.5).length,
      h1: document.querySelectorAll('h1').length,
      headings: levels.join(' '),
      skippedLevel: levels.some((level, i) => i > 0 && level > levels[i - 1] + 1),
      inputs: inputs.length,
      unlabelled: inputs.filter((input) => !(input.labels && [...input.labels].some(visible))).length,
      duplicateIds: ids.filter((id, i) => ids.indexOf(id) !== i),
      targets: targets.length,
      minTarget: targets.length ? Math.min(...targets.map((t) => t.height)) : null,
      small: targets.filter((t) => t.height < 44).map((t) => `${t.text} (${t.height}px)`),
      title: document.title,
    };
  });
}
/** Measures the screen at the three widths; fails on anything the rubric does not allow. */
export async function atThreeWidths(page, name) {
  const slug = name.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const report = [];
  const problems = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    await page.waitForTimeout(150);
    const m = await measure(page);
    if (m.clientWidth !== width) problems.push(`@${width}: clientWidth ${m.clientWidth}`);
    if (m.scrollWidth > m.clientWidth) problems.push(`@${width}: horizontal overflow (scrollWidth ${m.scrollWidth})`);
    if (m.beyondRight) problems.push(`@${width}: ${m.beyondRight} element(s) reach past the right edge`);
    if (m.h1 !== 1) problems.push(`@${width}: ${m.h1} h1`);
    if (m.skippedLevel) problems.push(`@${width}: skipped heading level (${m.headings})`);
    if (m.unlabelled) problems.push(`@${width}: ${m.unlabelled} input(s) without a visible label`);
    if (m.duplicateIds.length) problems.push(`@${width}: duplicate ids ${m.duplicateIds.join(', ')}`);
    if (width === 360 && m.small.length) problems.push(`@360: tap targets under 44 px: ${m.small.join(', ')}`);
    report.push(`${name} @${width}: clientWidth=${m.clientWidth} scrollWidth=${m.scrollWidth} h1=${m.h1} headings=[${m.headings}] inputs=${m.inputs} unlabelled=${m.unlabelled} standalone targets=${m.targets} min height=${m.minTarget}px title="${m.title}"`);
    if (OUT && (width === 360 || width === 1280)) await page.screenshot({ path: path.join(OUT, 'shots', `${slug}-${width}.png`), fullPage: true });
    if (width === 1280) save(`html/${slug}.html`, await page.evaluate(() => `<!DOCTYPE html>\n${document.documentElement.outerHTML}`));
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  if (problems.length) throw new Error(`${report.join('\n      ')}\n      ${problems.join('; ')}`);
  return `\n      ${report.join('\n      ')}`;
}
