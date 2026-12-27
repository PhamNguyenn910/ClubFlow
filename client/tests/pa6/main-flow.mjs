// PA#6: the main flow through the screens, on the real back end, from the PA6 demonstration
// dataset. One campaign from its publication to the result: the Executive publishes, a student
// applies for two positions, both applications are reviewed, applications close, the draft
// schedule is generated, the two interviews are put at the same time and the conflict is seen,
// resolved and the schedule confirmed, each interviewer assesses, Pass and Fail are recorded and
// published, and the student sees each result and its notification. See README.md beside this file.
//
// Every change is made by pressing the app's own links, buttons and forms, each person in a
// browser context of their own. The script itself only reads the API (GET) to compare. F5 to F11
// are walked here to show that the dataset and F1 to F4 carry the whole flow; their own cases are
// in client/tests/browser/ (on the mock) and in server/test/.
import { startPa6 } from './real-backend.mjs';

const pa6 = await startPa6();
const { lib, APP, read } = pa6;
const { ACCOUNTS, check, equal, expect, fileOf, finish, makePdf, newContext, say, sentDuring } = lib;

const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const nav = (page, name) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
const mainText = (page) => page.locator('main').innerText();
const changes = (sent) => sent.filter((r) => r.method !== 'GET').map((r) => `${r.method} ${r.path}`);
const addressOf = (page) => page.url().slice(APP.length);

const answers = []; // every /api answer a page received: { who, method, path, status }
async function person(who) {
  const context = await newContext();
  context.on('response', (response) => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/api/')) answers.push({ who, method: response.request().method(), path: url.pathname, status: response.status() });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  return page;
}
async function signInHere(page, account) {
  const [email, password] = ACCOUNTS[account];
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForFunction(() => !location.pathname.startsWith('/login'));
  await page.locator('h1').waitFor();
}
const reviewSettled = (page) => page.waitForFunction(() => {
  const results = document.querySelector('.review-results');
  return results && !results.hasAttribute('aria-busy');
});
const scheduleRows = (page) => page.locator('.schedule-row').evaluateAll((list) => list.map((li) => ({
  id: li.querySelector('.review-row-id').textContent,
  status: li.dataset.status,
  interview: [...li.querySelectorAll('.schedule-row-facts dd')].map((d) => d.textContent)[3],
  conflicts: [...li.querySelectorAll('[data-conflict]')].map((c) => `${c.dataset.conflict}:${c.dataset.with}`),
})));
async function editRow(page, id, { startTime, roomId }) {
  await page.locator(`#row-action-${id}`).click();
  await page.locator('#editor-title').waitFor();
  const title = await page.locator('#editor-title').innerText();
  if (startTime) await page.locator('#startTime').selectOption(startTime);
  if (roomId) await page.locator('#roomId').selectOption(roomId);
  const answered = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/schedule/draft/check');
  await button(page, 'Apply and check').click();
  const answer = await (await answered).json();
  await page.locator('#changes-message .alert').waitFor();
  await page.waitForTimeout(150);
  return { title, answer };
}
const apiRows = async () => (await read('/api/schedule')).body.rows.map((r) => `${r.applicationId} ${r.status} ${r.startTime} ${r.interviewerId} ${r.roomId}`);

say('PA#6 main flow through the screens. Real back end: Express (server/src/start.js) on PostgreSQL, in a schema of this run.');
say(`App: ${APP} (client/dist behind vite preview). Every network address except localhost is blocked. ${new Date().toISOString()}`);
say(`Seed: ${pa6.seedOutput.split('\n').join(' ')}`);
say('');

const exec = await person('exec');
const student = await person('studentA');
const content = await person('int-content');
const comms = await person('int-comms');

await check('FLOW-01 the starting point: nothing is published, no application exists, and each of the four people signs in in a window of their own', async () => {
  await student.goto(`${APP}/`);
  await student.getByText('No campaign has been published yet').waitFor();
  equal([(await read('/api/campaign', null)).status, (await read('/api/applications')).body.items.length, (await read('/api/schedule')).body.state], [404, 0, 'none'], 'the API');
  for (const [page, who, home] of [[exec, 'exec', '/executive'], [content, 'int-content', '/interviewer'], [comms, 'int-comms', '/interviewer']]) {
    await page.goto(`${APP}/login`);
    await signInHere(page, who);
    equal(addressOf(page), home, `the home of ${who}`);
  }
});
await check('FLOW-02 the Executive publishes the prepared campaign; the visitor sees it and Apply asks to sign in', async () => {
  await nav(exec, 'Manage campaign').click();
  await exec.locator('#name').waitFor();
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Publish Campaign').click();
    await exec.getByText('Campaign published').waitFor();
  });
  equal(changes(sent), ['POST /api/campaign/publish'], 'requests');
  const campaign = (await read('/api/campaign', null)).body;
  equal([campaign.applicationState, campaign.positions.map((p) => p.title)], ['open', ['Content Writer', 'Communications Officer', 'Visual Designer', 'Event Coordinator']], 'the public campaign');
  await student.getByRole('button', { name: 'Check again' }).click();
  await student.locator('li.position').first().waitFor();
  equal(await student.locator('h1').innerText(), campaign.name, 'the public page');
});
await check('FLOW-03 the Executive assigns an interviewer to each of the two positions; rooms, spans and 20 minutes were prepared; a reload shows the saved setup', async () => {
  await exec.getByRole('link', { name: 'Continue to Interview setup' }).click();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  await exec.locator('#interviewers-0-positionIds-pos-comms').check(); // Trương Mỹ Duyên
  await exec.locator('#interviewers-1-positionIds-pos-content').check(); // Phạm Quang Huy
  await button(exec, 'Save Changes').click();
  await exec.getByText('Interview setup saved').waitFor();
  await exec.reload();
  await exec.getByRole('heading', { name: 'Interviewers' }).waitFor();
  const setup = (await read('/api/interview-setup')).body;
  equal([setup.interviewers.map((i) => i.positionIds), setup.slotMinutes, setup.rooms.filter((r) => r.selected).map((r) => r.name),
    await exec.locator('#interviewers-0-positionIds-pos-comms').isChecked(), await exec.locator('#interviewers-1-positionIds-pos-content').isChecked()],
  [[['pos-comms'], ['pos-content'], []], 20, ['A101', 'B203'], true, true], 'the stored setup');
});
await check('FLOW-04 Student A applies for two positions with a PDF CV: two applications are created now, A01 and A02; the same position again opens A01', async () => {
  const applyFor = async (positionId, title, motivation) => {
    await nav(student, 'Campaign').click();
    await student.locator('li.position').first().waitFor();
    await student.locator('li.position', { has: student.locator(`#position-${positionId}`) }).getByRole('link', { name: 'Apply' }).click();
    if (addressOf(student).startsWith('/login')) await signInHere(student, 'studentA'); // the first Apply asks to sign in
    await student.locator('#motivation').waitFor();
    await student.locator('#motivation').fill(motivation);
    for (const id of ['win-1', 'win-2', 'win-3']) await student.locator(`#window-${id}`).check();
    await student.locator('#cv').setInputFiles(fileOf(`sample-cv-${title}.pdf`, makePdf(48 * 1024, `Sample CV, ${title} (synthetic)`)));
    await student.getByText('It is a PDF within the limit').waitFor();
    const sent = await sentDuring(student, async () => {
      await button(student, 'Submit application').click();
      await student.getByText('Application submitted').waitFor();
    });
    equal(changes(sent), ['POST /api/my/applications'], `requests for ${positionId}`);
  };
  await applyFor('pos-content', 'content', 'I write for my faculty newsletter and would like to tell member stories for the club.');
  equal(addressOf(student), '/applicant/applications/A01', 'the first application');
  await applyFor('pos-comms', 'communications', 'I answer questions in my class group every day and would like to keep members informed.');
  equal(addressOf(student), '/applicant/applications/A02', 'the second application');
  const mine = (await read('/api/my/applications', 'studentA')).body.items;
  equal(mine.map((a) => [a.id, a.positionTitle, a.screening.status, a.cvFileName]),
    [['A01', 'Content Writer', 'submitted', 'sample-cv-content.pdf'], ['A02', 'Communications Officer', 'submitted', 'sample-cv-communications.pdf']], 'the two applications');
  // the same position again: the existing application is opened and nothing is sent
  await nav(student, 'Campaign').click();
  await student.locator('li.position').first().waitFor();
  const again = await sentDuring(student, async () => {
    await student.locator('li.position', { has: student.locator('#position-pos-content') }).getByRole('link', { name: 'Apply' }).click();
    await student.waitForURL('**/applicant/applications/A01');
    await student.getByText('You have already applied for this position').waitFor();
  });
  equal(changes(again), [], 'requests of the second Apply for the same position');
  await nav(student, 'My applications').click();
  await student.locator('.my-application').nth(1).waitFor();
  const cards = await student.locator('.my-application').allInnerTexts();
  expect(cards.length === 2 && cards[0].includes('A01') && cards[1].includes('A02') && cards.every((c) => c.includes('Submitted')), `My applications: ${cards.join(' | ')}`);
});
await check('FLOW-05 the Executive reviews both: the CV and the statement beside the list; Shortlist Candidate on A01 changes A01 only, then A02 is shortlisted', async () => {
  await nav(exec, 'Applications').click();
  await exec.locator('.review-row').first().waitFor();
  await reviewSettled(exec);
  equal(await exec.locator('.review-row-id').allInnerTexts(), ['A01', 'A02'], 'the list');
  await exec.locator('#row-A01').click();
  await exec.locator('#internalNote').waitFor();
  await exec.locator('.cv-viewer object, .cv-viewer .cv-fallback').first().waitFor();
  expect((await exec.locator('.drawer').innerText()).includes('I write for my faculty newsletter'), 'the statement of A01 is not in the drawer');
  await button(exec, 'Shortlist Candidate').click();
  await exec.getByText('Application shortlisted').waitFor();
  await reviewSettled(exec);
  const status = async () => (await read('/api/applications')).body.items.map((a) => `${a.id} ${a.screeningStatus}`);
  equal(await status(), ['A01 shortlisted', 'A02 submitted'], 'after A01');
  await exec.locator('#row-A02').click();
  await exec.locator('.drawer #drawer-title:has-text("Application A02")').waitFor();
  await button(exec, 'Shortlist Candidate').click();
  await exec.getByText('Application shortlisted').waitFor();
  await reviewSettled(exec);
  equal(await status(), ['A01 shortlisted', 'A02 shortlisted'], 'after A02');
});
await check('FLOW-06 applications close through Close Applications; the student is told so and no form is offered', async () => {
  await nav(exec, 'Manage campaign').click();
  await exec.locator('#name').waitFor();
  await button(exec, 'Close Applications').click();
  await exec.locator('dialog[open]').getByText('This cannot be undone').waitFor();
  await inDialog(exec, 'Close Applications').click();
  await exec.getByText('Applications closed', { exact: true }).waitFor();
  equal((await read('/api/campaign', null)).body.applicationState, 'closed', 'the public campaign');
  await student.goto(`${APP}/applicant/apply/pos-design`);
  await student.getByText('Applications are closed', { exact: true }).waitFor();
  equal(await student.locator('#motivation').count(), 0, 'the form');
});
let generated = [];
await check('FLOW-07 Generate Draft places both interviews of the student without an overlap: First-Fit keeps them apart', async () => {
  await nav(exec, 'Schedule').click();
  await exec.locator('#rows-title').waitFor();
  await exec.locator('#windowStart').fill('09:00');
  await exec.locator('#windowEnd').fill('12:00');
  await exec.locator('#slotMinutes').selectOption('20');
  const sent = await sentDuring(exec, async () => {
    await button(exec, 'Generate Draft').click();
    await exec.getByText('Draft generated').waitFor();
  });
  equal([changes(sent), sent.find((r) => r.method === 'POST').body], [['POST /api/schedule/generate'], { date: '2026-11-24', windowStart: '09:00', windowEnd: '12:00', slotMinutes: 20 }], 'request');
  generated = await apiRows();
  equal(generated, ['A01 proposed 09:00 u-int-content room-a101', 'A02 proposed 09:20 u-int-comms room-a101'], 'the generated draft');
  equal((await scheduleRows(exec)).map((r) => `${r.id} ${r.status} ${r.interview}`), ['A01 proposed 09:00–09:20', 'A02 proposed 09:20–09:40'], 'the rows on the screen');
});
await check('FLOW-08 both interviews at 09:00, with different interviewers in different rooms: the server marks both rows Conflict for the applicant only, each naming the other; saved, it blocks the confirmation', async () => {
  const { title, answer } = await editRow(exec, 'A02', { startTime: '09:00', roomId: 'room-b203' });
  equal(title, 'Edit the interview of A02', 'the editor');
  equal(answer.rows.map((r) => [r.applicationId, r.status, r.conflicts.map((c) => `${c.type}:${c.withApplicationId}`)]),
    [['A01', 'conflict', ['applicant:A02']], ['A02', 'conflict', ['applicant:A01']]], 'the answer of the check');
  equal((await scheduleRows(exec)).map((r) => [r.id, r.status, r.conflicts]), [['A01', 'conflict', ['applicant:A02']], ['A02', 'conflict', ['applicant:A01']]], 'the rows on the screen');
  expect((await exec.locator('#row-A02').innerText()).includes('is also scheduled for A01 at 09:00–09:20'), 'the conflict does not name what overlaps');
  equal(await apiRows(), generated, 'nothing stored by the check');
  await button(exec, 'Save Changes').click();
  await exec.getByText('Changes saved').waitFor();
  const schedule = (await read('/api/schedule')).body;
  equal([schedule.rows.map((r) => r.status), schedule.blockers.map((b) => [b.code, b.ids]), await button(exec, 'Approve & Confirm Schedule').isDisabled()],
    [['conflict', 'conflict'], [['SCHEDULE_CONFLICTS', ['A01', 'A02']]], true], 'stored, and the confirmation is off');
  const blocker = await exec.locator('[data-blocker="SCHEDULE_CONFLICTS"]').innerText();
  expect(blocker.includes('A01') && blocker.includes('A02'), `the blocker does not name both applications: ${blocker}`);
});
await check('FLOW-09 the Executive resolves the conflict and confirms once, after the summary; the schedule is Confirmed and read-only, after a reload too', async () => {
  const { title } = await editRow(exec, 'A02', { startTime: '09:20' });
  equal(title, 'Resolve the conflict of A02', 'the editor');
  await button(exec, 'Save Changes').click();
  await exec.getByText('Changes saved').waitFor();
  equal([await apiRows(), (await read('/api/schedule')).body.blockers], [['A01 proposed 09:00 u-int-content room-a101', 'A02 proposed 09:20 u-int-comms room-b203'], []], 'resolved');
  await button(exec, 'Approve & Confirm Schedule').click();
  const summary = await exec.locator('dialog[open]').innerText();
  for (const part of ['2 interviews on Tue, 24 Nov 2026, in slots of 20 minutes', '2 proposed, no conflict, none unassigned']) expect(summary.includes(part), `the summary lacks "${part}": ${summary}`);
  const sent = await sentDuring(exec, async () => {
    await inDialog(exec, 'Approve & Confirm Schedule').click();
    await exec.getByText('Schedule confirmed', { exact: true }).waitFor();
  });
  equal(changes(sent), ['POST /api/schedule/confirm'], 'requests');
  const readOnly = async () => [(await scheduleRows(exec)).map((r) => r.status), await button(exec, 'Generate Draft').count(), await exec.locator('.schedule-row button').count(), await button(exec, 'Save Changes').count()];
  equal([(await read('/api/schedule')).body.state, await readOnly()], ['confirmed', [['confirmed', 'confirmed'], 0, 0, 0]], 'confirmed');
  await exec.reload();
  await exec.locator('#rows-title').waitFor();
  equal(await readOnly(), [['confirmed', 'confirmed'], 0, 0, 0], 'after a reload');
});
await check('FLOW-10 after the confirmation Manage campaign and Interview setup can be read but not changed', async () => {
  await nav(exec, 'Manage campaign').click();
  await exec.getByText('This campaign is read-only').waitFor();
  equal([await button(exec, 'Save as Draft').count(), await button(exec, 'Publish Campaign').count(), await exec.locator('#name').isDisabled()], [0, 0, true], 'campaign');
  await nav(exec, 'Interview setup').click();
  await exec.getByText('This setup is read-only').waitFor();
  equal([await button(exec, 'Save Changes').count(), await exec.locator('#slotMinutes-20').isDisabled()], [0, true], 'setup');
});
await check('FLOW-11 the student sees each interview on its own application; each interviewer sees their own interview and its CV, and is refused the other one', async () => {
  await nav(student, 'My applications').click();
  await student.locator('.my-application').nth(1).waitFor();
  const cards = await student.locator('.my-application').allInnerTexts();
  expect(cards.every((c) => c.includes('Interview scheduled')), `My applications: ${cards.join(' | ')}`);
  for (const [title, line] of [['Content Writer', 'Tue, 24 Nov 2026, 09:00–09:20, room A101, with Phạm Quang Huy.'], ['Communications Officer', 'Tue, 24 Nov 2026, 09:20–09:40, room B203, with Trương Mỹ Duyên.']]) {
    await student.getByRole('link', { name: title }).click();
    await student.locator('.stage-list').waitFor();
    expect((await student.locator('.stage-list').innerText()).includes(line), `${title}: "${line}" is not shown`);
    await student.getByRole('link', { name: 'All my applications' }).click();
    await student.locator('.my-application').nth(1).waitFor();
  }
  for (const [page, who, own, other] of [[content, 'int-content', 'A01', 'A02'], [comms, 'int-comms', 'A02', 'A01']]) {
    await nav(page, 'My interviews').click();
    await page.locator('.my-application').first().waitFor();
    equal(await page.locator('.my-application h2 a').allInnerTexts(), [`${own} · Nguyễn Trần Bảo Anh`], `the list of ${who}`);
    const sent = await sentDuring(page, async () => {
      await page.goto(`${APP}/interviewer/interviews/${other}`);
      await page.locator('.state-empty, .state-error').first().waitFor();
    });
    equal([sent.some((r) => r.path === `/api/applications/${other}/cv`), (await read(`/api/interviews/${other}`, who)).status, (await read(`/api/applications/${other}/cv`, who)).status],
      [false, 403, 403], `${who} and ${other}`);
  }
});
await check('FLOW-12 each interviewer submits one assessment for their interview, after reading the CV', async () => {
  for (const [page, who, id, comments, recommendation] of [[content, 'int-content', 'A01', 'Clear writing samples and thoughtful answers about editing for students.', 'pass'],
    [comms, 'int-comms', 'A02', 'Friendly and well prepared, but the sample announcements were unclear about dates.', 'fail']]) {
    await nav(page, 'My interviews').click();
    await page.locator('.my-application').first().waitFor();
    await page.locator('.my-application h2 a', { hasText: `${id} · ` }).click();
    await page.locator('#outcome-title').waitFor();
    await page.locator('.cv-viewer object, .cv-viewer .cv-fallback').first().waitFor();
    await page.locator('#comments').fill(comments);
    await page.locator(`#recommendation-${recommendation}`).check();
    await button(page, 'Submit Assessment').click();
    await page.locator('dialog[open]').waitFor();
    const answered = page.waitForResponse((r) => new URL(r.url()).pathname === `/api/interviews/${id}/assessment`);
    await inDialog(page, 'Submit Assessment').click();
    equal((await answered).status(), 201, `the assessment of ${id}`);
    await page.getByText('Assessment submitted', { exact: true }).first().waitFor();
    const stored = (await read(`/api/interviews/${id}`, who)).body;
    equal([stored.outcome, stored.assessment.comments, stored.assessment.recommendation, await page.locator('#comments').count()], ['completed', comments, recommendation, 0], `stored for ${id}`);
  }
});
await check('FLOW-13 the Executive records Pass for A01 and Fail for A02; the student sees nothing before the publication', async () => {
  await nav(exec, 'Results').click();
  await exec.locator('#results-title').waitFor();
  for (const [id, label] of [['A01', 'Pass'], ['A02', 'Fail']]) {
    const reread = exec.waitForResponse((r) => new URL(r.url()).pathname === '/api/results' && r.request().method() === 'GET');
    await exec.getByRole('button', { name: `Record ${label} for ${id}` }).click();
    await reread;
    await exec.getByText(`Decision recorded for ${id}: ${label}`).waitFor();
  }
  const results = (await read('/api/results')).body;
  equal([results.items.map((i) => `${i.applicationId} ${i.decision}`), results.blockers, results.publishedAt], [['A01 pass', 'A02 fail'], [], null], 'the decisions');
  await nav(student, 'Notifications').click();
  await student.locator('.state-empty').waitFor();
  equal([(await read('/api/notifications', 'studentA')).body.items, (await read('/api/my/applications', 'studentA')).body.items.map((a) => a.finalResult.decision)], [[], [null, null]], 'nothing for the student yet');
});
await check('FLOW-14 Publish Results, once, after the summary; the student then sees Passed on A01, Not selected on A02 and one notification for each', async () => {
  await button(exec, 'Publish Results').click();
  const summary = await exec.locator('dialog[open]').innerText();
  expect(summary.includes('2 applications: 1 pass, 1 fail.'), `the summary: ${summary}`);
  const sent = await sentDuring(exec, async () => {
    await inDialog(exec, 'Publish Results').click();
    await exec.locator('#publish-message').getByText('Results published', { exact: true }).waitFor();
  });
  equal(changes(sent), ['POST /api/results/publish'], 'requests');
  await nav(student, 'Notifications').click();
  await student.locator('.notification').nth(1).waitFor();
  const notices = (await read('/api/notifications', 'studentA')).body.items;
  equal([notices.map((n) => n.applicationId), await student.locator('.notification h2').allInnerTexts()], [['A01', 'A02'], notices.map((n) => n.title)], 'notifications');
  for (const [id, label] of [['A01', 'Passed'], ['A02', 'Not selected']]) {
    await student.getByRole('link', { name: `Open application ${id}` }).click();
    await student.locator('.stage-list').waitFor();
    equal([addressOf(student), (await student.locator('.page-intro .badge').allInnerTexts()).at(-1)], [`/applicant/applications/${id}`, label], id);
    await student.goBack();
    await student.locator('.notification').first().waitFor();
  }
  const text = JSON.stringify([notices, (await read('/api/my/applications', 'studentA')).body]);
  for (const hidden of ['Clear writing samples', 'unclear about dates', 'recommendation']) expect(!text.includes(hidden), `the student's answers contain "${hidden}"`);
});
await check('FLOW-15 the server is stopped and started again on the same database: the results, the notifications and the sessions are still there', async () => {
  const before = { mine: (await read('/api/my/applications', 'studentA')).body, results: (await read('/api/results')).body };
  await pa6.restart();
  equal({ mine: (await read('/api/my/applications', 'studentA')).body, results: (await read('/api/results')).body }, before, 'the API after the restart');
  await student.reload();
  await student.locator('.notification').nth(1).waitFor();
  await exec.reload();
  await exec.locator('#results-title').waitFor();
  const controls = await exec.evaluate(() => [...document.querySelectorAll('button')].filter((b) => /^(Record Pass|Record Fail|Publish Results)/.test(b.textContent.trim()) && !b.disabled && !b.closest('dialog:not([open])')).length);
  equal([controls, await exec.locator('.account-name').innerText(), await student.locator('.account-name').innerText()], [0, 'Đỗ Ngọc Minh Thư', 'Nguyễn Trần Bảo Anh'], 'read-only, and both still signed in');
});

say('');
await check('the answers that were not 2xx are the refusals this run asked for; every change was sent by a page of the role that may make it', async () => {
  const refused = answers.filter((a) => a.status >= 400).map((a) => `${a.who} ${a.method} ${a.path} ${a.status}`);
  // 404: the public campaign before the publication (the visitor's page, and Manage campaign, which reads it too)
  equal([...new Set(refused)].sort(), ['exec GET /api/campaign 404', 'int-comms GET /api/interviews/A01 403', 'int-content GET /api/interviews/A02 403', 'studentA GET /api/campaign 404'], 'refusals');
  const made = answers.filter((a) => a.method !== 'GET' && a.path !== '/api/auth/login');
  const byRole = { exec: [], studentA: [], 'int-content': [], 'int-comms': [] };
  for (const a of made) if (!byRole[a.who].includes(`${a.method} ${a.path}`)) byRole[a.who].push(`${a.method} ${a.path}`);
  equal(byRole.studentA, ['POST /api/my/applications'], 'changes by the student');
  equal([byRole['int-content'], byRole['int-comms']], [['POST /api/interviews/A01/assessment'], ['POST /api/interviews/A02/assessment']], 'changes by the interviewers');
  return `${answers.length} answers to the pages; ${made.length} changes: ${byRole.exec.join(', ')} by the Executive`;
});

await pa6.stop();
await finish('main-flow.txt');
