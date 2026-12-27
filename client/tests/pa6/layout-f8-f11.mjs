// PA#6, F8–F11: the screens of the schedule, the interviews, the results and the notifications at
// the eight widths of AGENTS.md ("Responsive layouts and text integrity"), on the real back end.
// Every state is first reached with real requests (stage.mjs), then opened by the person it
// belongs to and measured at 360, 390, 768, 820, 1024, 1100, 1280 and 1440 px: page overflow,
// headings, labels, tap targets, duplicate ids, and whether a word is broken, a text leaves its
// box or a control cuts its value. Pictures of the states at 360 and 1280 px go to OUT_DIR.
//
// The data is the PA6 demonstration dataset with its long names ("Communications Officer",
// "Nguyễn Trần Bảo Anh", "Mathematics and Computer Science") and four applications of two students.
import { GENERATION, WIDTHS, layoutProblems, openStage } from './stage.mjs';

const stage = await openStage();
const { lib, done, applyAs, prepare, signedIn, open, settled, button, picture } = stage;
const { check, say } = lib;

let measured = 0;
let withFinding = 0;
/** One state at the eight widths; fails with every finding and the width it was found at. */
async function atEveryWidth(name, page) {
  const found = [];
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150); // the layout after the resize; nothing is requested
    const problems = await layoutProblems(lib, page);
    measured += 1;
    if (problems.length) {
      withFinding += 1;
      found.push(`${width} px: ${problems.slice(0, 5).join('; ')}${problems.length > 5 ? `; and ${problems.length - 5} more` : ''}`);
    }
    if (width === 360 || width === 1280) await picture(page, `${name}-${width}`);
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  if (found.length) throw new Error(found.join('\n'));
  return `${WIDTHS.length} widths`;
}
const state = (id, title, page) => check(`LAYOUT-${id} ${title}`, () => atEveryWidth(`${id}-${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 40)}`, page));

say('PA#6 F8–F11 at 360, 390, 768, 820, 1024, 1100, 1280 and 1440 px. Real back end: Express on PostgreSQL, a schema of this run.');
say(`Seed: ${stage.pa6.seedOutput.split('\n').join(' ')}`);
say('');

await stage.run('layout-f8-f11.txt', async () => {
  // ---- the starting point: three shortlisted applications, and a fourth that First-Fit cannot place
  const { ids } = await prepare('shortlisted', { positions: { 'u-int-comms': ['pos-comms', 'pos-events'], 'u-int-content': ['pos-content'] } });
  const [a01, a02, a03] = ids;
  const a04 = (await applyAs('studentB', 'pos-events', { windows: ['win-3', 'win-4', 'win-5'], fileName: 'cv-events.pdf' })).id;
  await done('exec', 'PATCH', `applications/${a04}`, { screeningStatus: 'shortlisted' });

  const exec = await signedIn('exec', '/executive/schedule');
  const interviewer = await signedIn('int-content', '/interviewer/interviews');
  const student = await signedIn('studentA', '/applicant/notifications');

  await state('01', 'Interview Scheduling, no draft yet, four shortlisted', exec);
  await state('02', 'My interviews before the confirmation', interviewer);
  await state('03', 'Notifications, none yet', student);

  await done('exec', 'POST', 'schedule/generate', GENERATION);
  await open(exec, '/executive/schedule');
  await state('04', 'Interview Scheduling, draft with proposed rows and an unassigned row with its reason', exec);

  await done('exec', 'PUT', 'schedule/draft', { rows: [{ applicationId: a02, startTime: '09:00', interviewerId: 'u-int-comms', roomId: 'room-b203' }] });
  await open(exec, '/executive/schedule');
  await state('05', 'Interview Scheduling, saved conflict and blockers', exec);

  await exec.locator(`#row-action-${a02}`).click();
  await exec.locator('#editor-title').waitFor();
  await settled(exec);
  await state('06', 'Interview Scheduling, Resolve open in the slot editor', exec);

  await exec.locator('#startTime').selectOption('09:20');
  await button(exec, 'Apply and check').click();
  await exec.locator('#changes-message .alert').waitFor();
  await state('07', 'Interview Scheduling, a checked change that is not saved', exec);

  await done('exec', 'POST', 'campaign/close-applications');
  await done('exec', 'PUT', 'schedule/draft', { rows: [
    { applicationId: a02, startTime: '09:20', interviewerId: 'u-int-comms', roomId: 'room-a101' },
    { applicationId: a04, startTime: '15:00', interviewerId: 'u-int-comms', roomId: 'room-a101' },
  ] });
  await open(exec, '/executive/schedule');
  await button(exec, 'Approve & Confirm Schedule').click();
  await exec.locator('dialog[open]').waitFor();
  await state('08', 'Interview Scheduling, the summary before confirming', exec);
  await exec.keyboard.press('Escape');

  await done('exec', 'POST', 'schedule/confirm');
  await open(exec, '/executive/schedule');
  await state('09', 'Interview Scheduling, confirmed and read-only', exec);
  await open(exec, '/executive/results');
  await state('10', 'Final Results, nothing recorded yet', exec);
  await open(interviewer, '/interviewer/interviews');
  await state('11', 'My interviews, two assigned', interviewer);
  await open(interviewer, `/interviewer/interviews/${a01}`);
  await state('12', 'Interview with the statement, the CV and the assessment form', interviewer);
  await open(interviewer, `/interviewer/interviews/${a02}`);
  await state('13', 'An interview assigned to someone else, refused', interviewer);
  await open(student, '/applicant/applications');
  await state('14', 'My applications with two interviews', student);
  await open(student, `/applicant/applications/${a02}`);
  await state('15', 'My application with its interview', student);

  await done('int-content', 'POST', `interviews/${a01}/assessment`, { comments: 'Clear writing samples and a thoughtful plan for the member stories. '.repeat(5).trim(), positionFitScore: 5, communicationScore: 4, motivationScore: 5, recommendation: 'pass' });
  await done('int-comms', 'PUT', `interviews/${a02}/outcome`, { outcome: 'no_show', note: 'Did not come and sent no message.' });
  await done('exec', 'PUT', `interviews/${a03}/outcome`, { outcome: 'completed' });
  await done('exec', 'PUT', `results/${a01}`, { decision: 'pass' });
  await done('exec', 'PUT', `results/${a02}`, { decision: 'fail' });
  await open(interviewer, `/interviewer/interviews/${a01}`);
  await state('16', 'Interview with its submitted assessment', interviewer);
  await open(exec, '/executive/results');
  await state('17', 'Final Results, partly recorded, with blockers and a warning', exec);

  await done('exec', 'PUT', `interviews/${a04}/outcome`, { outcome: 'completed' });
  await done('exec', 'PUT', `results/${a03}`, { decision: 'pass' });
  await done('exec', 'PUT', `results/${a04}`, { decision: 'fail' });
  await open(exec, '/executive/results');
  await button(exec, 'Publish Results').click();
  await exec.locator('dialog[open]').waitFor();
  await state('18', 'Final Results, the question before publishing', exec);
  await exec.keyboard.press('Escape');

  await done('exec', 'POST', 'results/publish');
  await open(exec, '/executive/results');
  await state('19', 'Final Results, published and read-only', exec);
  await open(student, '/applicant/applications');
  await state('20', 'My applications with a Pass and a Fail', student);
  await open(student, `/applicant/applications/${a01}`);
  await state('21', 'My application with its published result', student);
  await open(student, '/applicant/notifications');
  await state('22', 'Notifications, one per application', student);
  await open(interviewer, `/interviewer/interviews/${a01}`);
  await state('23', 'Interview after the publication, read-only', interviewer);
  say('');
  say(`Measurements: ${measured} (${measured / WIDTHS.length} states at ${WIDTHS.length} widths). With at least one finding: ${withFinding}.`);
});
