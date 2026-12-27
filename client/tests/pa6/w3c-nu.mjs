// PA#6: the W3C Nu HTML Checker on the HTML ClubFlow serves and on the DOM it renders, for the
// screens of F1 to F11 in the states of the main flow, on the real back end.
//
// The checker runs on this computer; nothing is sent to a validation service. Name it with one of
//   VNU_JAR=/path/to/vnu.jar        (run as: java -jar "$VNU_JAR"; the npm package vnu-jar holds one)
//   VNU_CMD=vnu                     (a command, for example from `brew install vnu`)
// Without either the script ends BLOCKED (exit code 2) and checks nothing: a lint run or a
// structural check of our own is not the W3C checker and is not reported as one.
//
// Two kinds of input, reported apart:
//   input HTML    the files as they are served: client/index.html and client/dist/index.html
//   rendered DOM  document.documentElement.outerHTML of a screen after its requests were answered,
//                 saved with a doctype. Attributes React sets as properties (the value of an
//                 input, for one) are not in it; what the checker reads is what the files hold.
// The saved pages, the checker's own output (JSON) and this report go to OUT_DIR when one is named.
// The data is the PA6 demonstration dataset with synthetic applications; no real person is in it.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { GENERATION, openStage } from './stage.mjs';
import { blocked } from './real-backend.mjs';

const run = promisify(execFile);
const checker = process.env.VNU_JAR ? ['java', ['-jar', process.env.VNU_JAR]] : process.env.VNU_CMD ? [process.env.VNU_CMD, []] : null;
if (!checker) await blocked('no W3C Nu checker is named: set VNU_JAR to a vnu.jar (npm package vnu-jar) or VNU_CMD to a vnu command (brew install vnu); see the head of this file');
/** Runs the checker; its messages come on the error stream. */
async function vnu(args) {
  try {
    const { stdout, stderr } = await run(checker[0], [...checker[1], ...args], { maxBuffer: 64 * 1024 * 1024 });
    return (stdout + stderr).trim();
  } catch (error) {
    if (error.code === 'ENOENT') await blocked(`the W3C Nu checker could not be started (${checker[0]}): ${error.message.split('\n')[0]}`);
    return `${error.stdout || ''}${error.stderr || ''}`.trim(); // exit code 1: messages were found
  }
}
const version = (await vnu(['--version'])).split('\n').filter((line) => !line.startsWith('Picked up')).pop();
if (!/^\d/.test(version || '')) await blocked(`the W3C Nu checker did not answer its version: ${String(version).slice(0, 120)}`);

const stage = await openStage();
const { lib, pa6, done, prepare, person, signedIn, open, settled, button, APP } = stage;
const { check, say, OUT, REPO } = lib;
const folder = OUT ? path.join(OUT, 'w3c-pages') : fs.mkdtempSync(path.join(os.tmpdir(), 'clubflow-w3c-'));
fs.mkdirSync(folder, { recursive: true });

const pages = []; // { name, kind, file }
/** Saves the DOM of the screen as it is rendered now. */
async function rendered(page, name) {
  await settled(page);
  const html = await page.evaluate(() => `<!DOCTYPE html>\n${document.documentElement.outerHTML}\n`);
  const file = path.join(folder, `${String(pages.length + 1).padStart(2, '0')}-${name}.html`);
  fs.writeFileSync(file, html);
  pages.push({ name, kind: 'rendered DOM', file });
}

say(`W3C Nu HTML Checker ${version}, run on this computer: ${checker[0]} ${[...checker[1], '--format', 'json', '<files>'].join(' ')}`);
say(`Real back end: Express on PostgreSQL, a schema of this run. Seed: ${pa6.seedOutput.split('\n')[0]}`);
say('');

await stage.run('w3c-nu.txt', async () => {
  for (const [name, file] of [['client/index.html', path.join(REPO, 'client/index.html')], ['client/dist/index.html', path.join(REPO, 'client/dist/index.html')]]) pages.push({ name, kind: 'input HTML', file });

  // ---- the screens, in the states of the main flow
  const visitor = await person('visitor');
  await visitor.goto(`${APP}/`);
  await visitor.locator('h1').waitFor();
  await rendered(visitor, 'public-page-nothing-published');
  await visitor.goto(`${APP}/login`);
  await visitor.getByLabel('E-mail').waitFor();
  await rendered(visitor, 'login');
  await visitor.goto(`${APP}/no-such-page`);
  await visitor.locator('h1').waitFor();
  await rendered(visitor, 'not-found');

  const exec = await signedIn('exec', '/executive/campaign');
  await exec.locator('#name').waitFor();
  await rendered(exec, 'manage-campaign-draft');
  await button(exec, 'Preview Campaign').click();
  await exec.getByText('Preview of unpublished form content').waitFor();
  await rendered(exec, 'campaign-preview');

  const { ids } = await prepare('shortlisted');
  const [a01, a02] = ids;
  await visitor.goto(`${APP}/`);
  await visitor.locator('li.position').first().waitFor();
  await rendered(visitor, 'public-campaign');
  const student = await signedIn('studentB', '/applicant/apply/pos-comms');
  await student.locator('#motivation').waitFor();
  await rendered(student, 'apply-form');
  const studentA = await signedIn('studentA', '/applicant/applications');
  await studentA.locator('.my-application').first().waitFor();
  await rendered(studentA, 'my-applications');
  await open(studentA, `/applicant/applications/${a01}`);
  await rendered(studentA, 'my-application');
  await open(exec, '/executive');
  await rendered(exec, 'executive-home');
  await open(exec, '/executive/campaign');
  await exec.locator('#name').waitFor();
  await rendered(exec, 'manage-campaign-published');
  await open(exec, '/executive/interview-setup');
  await rendered(exec, 'interview-setup');
  await open(exec, `/executive/applications/${a01}`);
  await exec.locator('#internalNote').waitFor();
  await rendered(exec, 'application-review-with-drawer');
  await studentA.goto(`${APP}/executive/schedule`);
  await studentA.getByText('This screen is not available to your account').waitFor();
  await rendered(studentA, 'screen-of-another-role');

  await done('exec', 'POST', 'schedule/generate', GENERATION);
  await done('exec', 'PUT', 'schedule/draft', { rows: [{ applicationId: a02, startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }] });
  await open(exec, '/executive/schedule');
  await exec.locator(`#row-action-${a02}`).click();
  await exec.locator('#editor-title').waitFor();
  await rendered(exec, 'schedule-draft-conflict-editor-open');
  await done('exec', 'PUT', 'schedule/draft', { rows: [{ applicationId: a02, startTime: '10:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }] });
  await done('exec', 'POST', 'campaign/close-applications');
  await open(exec, '/executive/schedule');
  await button(exec, 'Approve & Confirm Schedule').click();
  await exec.locator('dialog[open]').waitFor();
  await rendered(exec, 'schedule-confirm-dialog');
  await exec.keyboard.press('Escape');
  await done('exec', 'POST', 'schedule/confirm');
  await open(exec, '/executive/schedule');
  await rendered(exec, 'schedule-confirmed');
  await open(exec, '/executive/results');
  await rendered(exec, 'results-before-publication');

  const interviewer = await signedIn('int-content', '/interviewer/interviews');
  await interviewer.locator('.my-application').first().waitFor();
  await rendered(interviewer, 'my-interviews');
  await open(interviewer, `/interviewer/interviews/${a01}`);
  await interviewer.getByRole('button', { name: 'Download CV' }).waitFor();
  await rendered(interviewer, 'interview-with-assessment-form');
  await open(interviewer, `/interviewer/interviews/${a02}`);
  await rendered(interviewer, 'interview-of-someone-else');
  await done('int-content', 'POST', `interviews/${a01}/assessment`, { comments: 'Clear writing samples.', positionFitScore: 5, recommendation: 'pass' });
  await open(interviewer, `/interviewer/interviews/${a01}`);
  await rendered(interviewer, 'interview-assessed');

  for (const id of ids) {
    if (id !== a01) await done('exec', 'PUT', `interviews/${id}/outcome`, { outcome: 'completed' });
    await done('exec', 'PUT', `results/${id}`, { decision: id === a01 ? 'pass' : 'fail' });
  }
  await done('exec', 'POST', 'results/publish');
  await open(exec, '/executive/results');
  await rendered(exec, 'results-published');
  await open(studentA, '/applicant/applications');
  await rendered(studentA, 'my-applications-with-results');
  await open(studentA, '/applicant/notifications');
  await studentA.locator('.notification').first().waitFor();
  await rendered(studentA, 'notifications');
  await open(studentA, `/applicant/applications/${a01}`);
  await rendered(studentA, 'my-application-with-result');

  // ---- the checker, once for every file
  const output = await vnu(['--format', 'json', ...pages.map((p) => p.file)]);
  const json = output.slice(output.indexOf('{'));
  let messages;
  try {
    ({ messages } = JSON.parse(json));
  } catch {
    throw new Error(`the checker did not answer JSON: ${output.slice(0, 300)}`);
  }
  if (OUT) fs.writeFileSync(path.join(OUT, 'w3c-nu-raw.json'), `${json}\n`);
  let errors = 0;
  let warnings = 0;
  for (const p of pages) {
    const mine = messages.filter((m) => decodeURIComponent(m.url || '').endsWith(p.file) || decodeURIComponent(m.url || '').endsWith(path.basename(p.file)));
    const bad = mine.filter((m) => m.type === 'error' || m.type === 'non-document-error');
    const warned = mine.filter((m) => m.type === 'info' && m.subType === 'warning');
    errors += bad.length;
    warnings += warned.length;
    await check(`W3C ${p.kind}: ${p.name}: no error`, () => {
      if (bad.length) throw new Error(bad.slice(0, 6).map((m) => `line ${m.lastLine}: ${m.message}${m.extract ? `  [${m.extract.replace(/\s+/g, ' ').slice(0, 90)}]` : ''}`).join('\n'));
      return `${warned.length} warning${warned.length === 1 ? '' : 's'}${warned.length ? `: ${[...new Set(warned.map((m) => m.message))].slice(0, 3).join(' | ')}` : ''}`;
    });
  }
  say('');
  say(`Checked: ${pages.filter((p) => p.kind === 'input HTML').length} input HTML files and ${pages.filter((p) => p.kind === 'rendered DOM').length} rendered screens. Errors: ${errors}. Warnings: ${warnings}.`);
});
