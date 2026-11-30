// Optional browser check of C11 (Final Results, publication and the applicants' notifications)
// with the default fixture: before the confirmation, then on a schedule confirmed through the API
// with four kinds of interview (completed with an assessment, completed without one, no-show,
// pending). Decisions, outcomes recorded by the Executive, blockers and the warning, the one
// publication, stale screens of the Executive and of interviewers after it, what Student A and
// Student B see, and a real 409 PUBLICATION_BLOCKED on an out-of-date screen. See README.md.
import {
  API, APP, TOKENS, apiCall, atThreeWidths, check, checkBrowserRequests, equal, expect, finish, focused, mutationLines, requestLines,
  makePdf, prepareConfirmed, say, sentDuring, signedInPage, startApp, startMock,
} from './lib.mjs';

const kinds = (sent) => sent.map((r) => `${r.method} ${r.path}`);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const inDialog = (page, name) => page.locator('dialog[open]').getByRole('button', { name, exact: true });
const results = async () => (await apiCall('GET', '/api/results')).body;
const stats = (page) => page.locator('[data-stat]').evaluateAll((list) => Object.fromEntries(list.map((dd) => [dd.dataset.stat, Number(dd.textContent)])));
const cards = (page) => page.locator('.result-row').evaluateAll((list) => list.map((li) => ({
  id: li.id.replace('result-', ''), decision: li.dataset.decision, outcome: li.dataset.outcome, case: li.dataset.case,
  badge: li.querySelector('.schedule-row-head .badge').textContent, text: li.innerText,
})));
const codes = (page, attribute) => page.locator(`[data-${attribute}]`).evaluateAll((list, a) => list.map((li) => li.dataset[a]), attribute);
const card = (list, id) => list.find((c) => c.id === id);
async function openResults(page) {
  await page.goto(`${APP}/executive/results`);
  await page.locator('#results-title, .state-empty, .state-error').first().waitFor();
}
/** Presses a card's button and waits for its decision and the results read again. */
async function decided(page, id, decision) {
  const label = decision === 'pass' ? 'Pass' : 'Fail';
  const sent = await sentDuring(page, async () => {
    const reread = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/results' && r.request().method() === 'GET');
    await page.getByRole('button', { name: `Record ${label} for ${id}` }).click();
    await reread;
    await page.waitForFunction(() => !document.querySelector('#counts-title').textContent.includes('updating'));
  });
  await page.getByText(`Decision recorded for ${id}: ${label}`).waitFor();
  return sent;
}
/** The controls that change something, counted on a results screen: enabled, and not inside a closed dialog. */
const changeControls = (page) => page.evaluate(() => [...document.querySelectorAll('button')]
  .filter((b) => /^(Record Pass|Record Fail|Mark .* completed|Mark .* as no-show|Publish Results)$/.test(b.textContent.trim()) && !b.disabled && !b.closest('dialog:not([open])')).length);
const notificationsOf = async (token) => (await apiCall('GET', '/api/notifications', { token })).body.items;
const ASSESSMENTS = {
  A01: { comments: 'Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.', positionFitScore: 5, communicationScore: 4, motivationScore: 5, recommendation: 'pass' },
  A02: { comments: 'Friendly and well prepared, but the sample announcements were unclear about dates and places.', positionFitScore: 2, communicationScore: 3, motivationScore: 4, recommendation: 'fail' },
};

say(`C11 with the default fixture. App: ${APP} (the built client behind vite preview); mock API started by this script.`);
say(`Every network address except localhost is blocked. ${new Date().toISOString()}`);
await startMock();
await startApp();

say('');
say('Before the schedule is confirmed');
const exec = await signedInPage('exec', '/executive/results');
const studentA = await signedInPage('studentA', '/applicant/notifications');
await check('Final Results before the confirmation: the prerequisite in the API\'s words, a link to Interview Scheduling, no item and no control', async () => {
  const p = exec.page;
  await p.locator('.state-empty').waitFor();
  const api = await results();
  equal([api.scheduleConfirmedAt, api.items, api.blockers.map((b) => b.code)], [null, [], ['SCHEDULE_NOT_CONFIRMED']], 'the API');
  equal([await p.locator('h1').innerText(), await p.title(), await p.locator('.state-empty .state-title').innerText(), await p.locator('.result-row').count(), await changeControls(p)],
    ['Final Results', 'Final Results | ClubFlow', 'The interview schedule is not confirmed yet', 0, 0], 'the screen');
  expect((await p.locator('.state-empty').innerText()).includes(api.blockers[0].message), 'the API\'s message');
  const shots = await atThreeWidths(p, 'c11 results before confirmation');
  await p.getByRole('link', { name: 'Go to Interview Scheduling' }).click();
  await p.locator('#rows-title').waitFor();
  await p.goBack();
  await p.locator('.state-empty').waitFor();
  equal(new URL(p.url()).pathname, '/executive/results', 'Back from Interview Scheduling');
  return shots;
});
await check('Notifications before publication: none, in the API and on the screen, with a way to the applications', async () => {
  const p = studentA.page;
  await p.locator('.state-empty').waitFor();
  equal([await notificationsOf(TOKENS.studentA), await p.locator('h1').innerText(), await p.title(), await p.locator('.state-empty .state-title').innerText(), await p.getByRole('link', { name: 'See my applications' }).getAttribute('href')],
    [[], 'Notifications', 'Notifications | ClubFlow', 'No notifications', '/applicant/applications'], 'empty');
  return atThreeWidths(p, 'c11 notifications before publication');
});

say('');
say('Preparation through the API (not a browser walkthrough): the confirmed schedule, then four kinds of interview');
const note = await apiCall('PATCH', '/api/applications/A02', { json: { internalNote: 'Executive only: unclear dates in the samples.' } });
// Student B applies (C5's endpoint) and is rejected at CV screening (C7's), before the confirmation
const form = new FormData();
form.append('positionId', 'pos-design');
form.append('email', 'studentb@clubflow.test');
form.append('phone', '0901234502');
form.append('motivation', 'I design posters for my faculty and would like to learn from the HCS design team.');
for (const w of ['win-1', 'win-2', 'win-3']) form.append('availabilityWindowIds', w);
form.append('cv', new Blob([makePdf(4096, 'Student B CV')], { type: 'application/pdf' }), 'cv.pdf');
const applied = await fetch(`${API}/api/my/applications`, { method: 'POST', headers: { Authorization: `Bearer ${TOKENS.studentB}` }, body: form });
const rejectedId = (await applied.json()).id;
const rejected = await apiCall('PATCH', `/api/applications/${rejectedId}`, { json: { screeningStatus: 'rejected', screeningMessage: 'Thank you for applying. We are looking for more design experience this time.' } });
const steps = await prepareConfirmed();
const cases = [
  (await apiCall('POST', '/api/interviews/A01/assessment', { token: TOKENS['int-content'], json: ASSESSMENTS.A01 })).status,
  (await apiCall('POST', '/api/interviews/A02/assessment', { token: TOKENS['int-comms'], json: ASSESSMENTS.A02 })).status,
  (await apiCall('PUT', '/api/interviews/A04/outcome', { token: TOKENS['int-content'], json: { outcome: 'completed', note: 'Took place; the assessment was not written.' } })).status,
  (await apiCall('PUT', '/api/interviews/A05/outcome', { token: TOKENS['int-design'], json: { outcome: 'no_show', note: 'Did not attend and did not answer the reminder call.' } })).status,
];
await check('preparation: Student B\'s application rejected at screening; A01 and A02 assessed by their interviewers, A04 completed without an assessment, A05 a no-show, A03 and A06 left pending', async () => {
  equal([note.status, applied.status, rejected.status, steps, cases], [200, 201, 200, [200, 200, 200, 200, 200, 200], [201, 201, 200, 200]], 'statuses');
  return `Student B's application: ${rejectedId}`;
});

say('');
say('Executive checks');
await check('1 every confirmed shortlisted application has its own card, by application id; none rejected at CV screening; Student A\'s two are apart', async () => {
  const p = exec.page;
  await openResults(p);
  const api = await results();
  const list = await cards(p);
  equal(list.map((c) => c.id), api.items.map((i) => i.applicationId), 'the ids, in the API\'s order');
  equal(list.map((c) => c.id), ['A01', 'A02', 'A03', 'A04', 'A05', 'A06'], 'the six interviews');
  for (const item of api.items) {
    const c = card(list, item.applicationId);
    for (const part of [item.applicantName, item.studentId, item.positionTitle, `${item.startTime}–${item.endTime}, room ${item.roomName}`, item.interviewerName]) expect(c.text.includes(part), `${item.applicationId}: "${part}" missing`);
  }
  expect(!list.some((c) => ['A07', 'A08', rejectedId].includes(c.id)) && !(await p.locator('main').innerText()).includes('A07') && !(await p.locator('main').innerText()).includes(rejectedId), 'an application rejected at screening is listed');
  expect(card(list, 'A01').text.includes('S241001') && card(list, 'A02').text.includes('S241001'), 'A01 and A02 both of Student A');
  return atThreeWidths(p, 'c11 results with four kinds');
});
await check('2 the assessments as the API gives them: comments, scores out of 5, the recommendation as advice and never as the decision', async () => {
  const p = exec.page;
  const a01 = await p.locator('#result-A01 .assessment-view').innerText();
  const a02 = await p.locator('#result-A02 .assessment-view').innerText();
  for (const part of [ASSESSMENTS.A01.comments, '5 of 5', '4 of 5', 'Recommendation (advice only)', 'Recommends pass']) expect(a01.includes(part), `A01: "${part}" missing`);
  for (const part of [ASSESSMENTS.A02.comments, '2 of 5', '3 of 5', '4 of 5', 'Recommends fail']) expect(a02.includes(part), `A02: "${part}" missing`);
  const list = await cards(p);
  equal([card(list, 'A01').badge, card(list, 'A01').decision, card(list, 'A02').badge, card(list, 'A02').decision], ['No final decision yet', '', 'No final decision yet', ''], 'a recommendation is not a decision');
});
await check('3 the four cases are told apart; a missing score is never 0, a missing recommendation never Fail; the counts add up', async () => {
  const p = exec.page;
  const list = await cards(p);
  equal(list.map((c) => `${c.id} ${c.case} ${c.outcome}`), ['A01 assessed completed', 'A02 assessed completed', 'A03 pending pending', 'A04 missing completed', 'A05 absent no_show', 'A06 pending pending'], 'cases');
  const label = (id) => card(list, id).text;
  expect(label('A04').includes('Completed without assessment') && label('A04').includes('Took place; the assessment was not written.'), 'A04');
  expect(label('A05').includes('No assessment: no-show') && label('A05').includes('No-show') && label('A05').includes('Did not attend and did not answer the reminder call.'), 'A05');
  expect(label('A03').includes('Interview not dealt with yet') && label('A03').includes('Outcome pending'), 'A03');
  for (const id of ['A03', 'A04', 'A05', 'A06']) expect(!/\b0 of 5\b/.test(label(id)) && !label(id).includes('Recommends fail') && !label(id).includes('Recommends pass'), `${id} shows a score or a recommendation it does not have`);
  equal(await stats(p), { total: 6, decided: 0, undecided: 6, pass: 0, fail: 0, pending: 2, assessed: 2, missing: 1, absent: 1 }, 'statistics');
  equal(await p.locator('#decision-sum').innerText(), '0 decided + 6 undecided = 6; 0 pass + 0 fail = 0 decided.', 'the sums');
});
await check('8 and 9 missing decisions and pending outcomes block publication: the API\'s blockers with their applications; the missing assessment is only a warning', async () => {
  const p = exec.page;
  const api = await results();
  equal([await codes(p, 'blocker'), await codes(p, 'warning')], [api.blockers.map((b) => b.code), api.warnings.map((w) => w.code)], 'as the API sent them');
  equal(api.blockers.map((b) => `${b.code} ${b.ids.join(',')}`), ['MISSING_DECISIONS A01,A02,A03,A04,A05,A06', 'UNPROCESSED_INTERVIEWS A03,A06'], 'the API');
  const blockers = await p.locator('#blockers-title ~ .blocker-list').first().innerText();
  for (const b of api.blockers) expect(blockers.includes(b.message) && blockers.includes(`Applications: ${b.ids.join(', ')}`), `${b.code} not shown`);
  expect((await p.locator('[data-warning="MISSING_ASSESSMENTS"]').innerText()).includes('A warning does not stop publication.'), 'the warning');
  equal([await button(p, 'Publish Results').isDisabled(), await p.locator('#publish-note').innerText()],
    [true, '2 blockers stop publication; each is listed under “Before publishing” with where to deal with it.'], 'Publish Results is off');
});
await check('4 Pass without an assessment (A04, completed without one): only the decision is sent; the item is updated, then the results are read again', async () => {
  const p = exec.page;
  const sent = await decided(p, 'A04', 'pass');
  equal([kinds(sent), sent[0].body], [['PUT /api/results/A04', 'GET /api/results'], { decision: 'pass' }], 'requests');
  const c = card(await cards(p), 'A04');
  equal([c.badge, c.decision, await focused(p)], ['Final decision: Pass', 'pass', 'result-message-A04'], 'the card and the focus');
  expect((await p.locator('#result-message-A04').innerText()).includes('Not visible to the applicant until the results are published.'), 'not visible yet');
  equal((await stats(p)).decided, 1, 'decided');
  equal((await results()).blockers.find((b) => b.code === 'MISSING_DECISIONS').ids, ['A01', 'A02', 'A03', 'A05', 'A06'], 'the blocker read again');
  equal((await p.locator('[data-blocker="MISSING_DECISIONS"]').innerText()).includes('A01, A02, A03, A05, A06'), true, 'the blocker on the screen');
});
await check('5 decisions while the outcome is pending (A06) and after a no-show (A05)', async () => {
  const p = exec.page;
  await decided(p, 'A06', 'fail');
  await decided(p, 'A05', 'fail');
  const list = await cards(p);
  equal([card(list, 'A06').decision, card(list, 'A06').outcome, card(list, 'A05').decision, card(list, 'A05').outcome], ['fail', 'pending', 'fail', 'no_show'], 'recorded');
});
await check('6 a decision changes (A04 Pass to Fail) but is never removed: no control for it, and the API refuses null', async () => {
  const p = exec.page;
  await decided(p, 'A04', 'fail');
  const c = p.locator('#result-A04');
  equal([await c.locator('.schedule-row-head .badge').innerText(), await p.getByRole('button', { name: 'Record Fail for A04' }).isDisabled(), await p.getByRole('button', { name: 'Record Pass for A04' }).isDisabled(),
    await c.getByRole('button', { name: /remove|clear|undo|undecided/i }).count()], ['Final decision: Fail', true, false, 0], 'changed, not removable');
  const refused = await apiCall('PUT', '/api/results/A04', { json: { decision: null } });
  equal([refused.status, refused.body.error.fields], [400, [{ field: 'decision', message: 'Use pass or fail.' }]], 'the API');
});
await check('the blockers lead to their controls: Decide A01 moves the focus to A01\'s decision; Pass for A01, Fail for A02', async () => {
  const p = exec.page;
  await p.getByRole('button', { name: 'Decide A01', exact: true }).click();
  equal(await focused(p), 'decision-A01', 'focus');
  await decided(p, 'A01', 'pass');
  await decided(p, 'A02', 'fail');
});
await check('7 applicants do not see unpublished decisions: Student A\'s screens and API, and no notification', async () => {
  const p = studentA.page;
  await p.goto(`${APP}/applicant/applications`);
  await p.locator('.my-application').nth(1).waitFor();
  const texts = await p.locator('.my-application').allInnerTexts();
  expect(texts.every((t) => t.includes('Not published yet') && !t.includes('Passed') && !t.includes('Not selected')), `cards: ${texts.join(' | ')}`);
  const mine = await apiCall('GET', '/api/my/applications', { token: TOKENS.studentA });
  equal([mine.body.items.map((i) => i.finalResult), await notificationsOf(TOKENS.studentA)], [[{ decision: null, publishedAt: null }, { decision: null, publishedAt: null }], []], 'the API');
});
await check('10 the Executive records outcomes without creating an assessment: A03 completed with a note, A06 a no-show after a question; the results are read again', async () => {
  const p = exec.page;
  await p.getByRole('button', { name: 'Record the outcome of A03', exact: true }).click();
  equal(await focused(p), 'outcome-A03', 'the blocker moves the focus to the outcome');
  await p.locator('#outcome-note-A03').fill('Interview took place; the interviewer has not sent an assessment.');
  const sent = await sentDuring(p, async () => {
    const reread = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/results' && r.request().method() === 'GET');
    await button(p, 'Mark A03 completed').click();
    await reread;
    await p.getByText('Outcome of A03 recorded: Completed').waitFor();
  });
  equal([kinds(sent), sent[0].body], [['PUT /api/interviews/A03/outcome', 'GET /api/results'], { outcome: 'completed', note: 'Interview took place; the interviewer has not sent an assessment.' }], 'requests');
  await p.waitForFunction(() => document.querySelector('#result-A03').dataset.case === 'missing');
  const api = await results();
  equal([api.items.find((i) => i.applicationId === 'A03').assessment.submittedAt, api.warnings.map((w) => `${w.code} ${w.ids.join(',')}`)], [null, ['MISSING_ASSESSMENTS A03,A04']], 'no assessment created; the warning');
  const no = await sentDuring(p, async () => {
    await button(p, 'Mark A06 as no-show').click();
    expect((await p.locator('dialog[open]').innerText()).includes('Record A06 as a no-show?'), 'asked first');
    const reread = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/results' && r.request().method() === 'GET');
    await inDialog(p, 'Record no-show').click();
    await reread;
    await p.getByText('Outcome of A06 recorded: No-show').waitFor();
  });
  equal([kinds(no), no[0].body], [['PUT /api/interviews/A06/outcome', 'GET /api/results'], { outcome: 'no_show', note: null }], 'the no-show');
  await p.waitForFunction(() => document.querySelector('#result-A06').dataset.case === 'absent');
  equal(await stats(p), { total: 6, decided: 5, undecided: 1, pass: 1, fail: 4, pending: 0, assessed: 2, missing: 2, absent: 2 }, 'statistics');
});
await check('11 and 12 the last decision clears the last blocker; the missing assessments stay a warning and do not stop publication', async () => {
  const p = exec.page;
  await decided(p, 'A03', 'pass');
  const api = await results();
  equal([api.blockers, api.warnings.map((w) => w.code), await codes(p, 'blocker'), await codes(p, 'warning')], [[], ['MISSING_ASSESSMENTS'], [], ['MISSING_ASSESSMENTS']], 'blockers and warnings');
  equal([await button(p, 'Publish Results').isDisabled(), await p.locator('#publish-note').innerText(), (await p.locator('section[aria-labelledby="blockers-title"]').innerText()).includes('Nothing blocks publication.')],
    [false, 'Every application has a decision and every interview an outcome: the results can be published.', true], 'Publish Results is on');
  equal(await stats(p), { total: 6, decided: 6, undecided: 0, pass: 2, fail: 4, pending: 0, assessed: 2, missing: 2, absent: 2 }, 'statistics');
  return atThreeWidths(p, 'c11 results ready to publish');
});

say('');
say('Screens opened before the publication (other tabs of the same accounts)');
const staleExec1 = await exec.context.newPage();
const staleExec2 = await exec.context.newPage();
for (const s of [staleExec1, staleExec2]) await openResults(s);
const design = await signedInPage('int-design', '/interviewer/interviews/A03');
const comms = await signedInPage('int-comms', '/interviewer/interviews/A06');
await check('the stale screens are loaded: two Final Results tabs ready to publish; A03 open for an assessment; A06 offering Mark completed', async () => {
  await design.page.locator('#comments').waitFor();
  await comms.page.locator('#outcome-title').waitFor();
  equal([await button(staleExec1, 'Publish Results').isDisabled(), await button(staleExec2, 'Publish Results').isDisabled(), await button(comms.page, 'Mark A06 completed').count()], [false, false, 1], 'offered');
});

say('');
say('Publication');
await check('14 the confirmation summary: totals, pass and fail, the warning with its applications, what follows, and that it happens once', async () => {
  const p = exec.page;
  await button(p, 'Publish Results').click();
  const dialog = await p.locator('dialog[open]').innerText();
  for (const part of ['Publish the final results?', '6 applications: 2 pass, 4 fail.', 'Warning: 2 completed interviews have no assessment. Publication is still allowed. (A03, A04)',
    'Each applicant then sees the final result on that application and receives an in-app notification.', 'Decisions, outcomes and assessments become read-only.', 'The results are published once, for the whole campaign; this cannot be undone or repeated.']) {
    expect(dialog.includes(part), `"${part}" missing from: ${dialog}`);
  }
});
await check('15 publication: two presses send one POST without a body; the answer replaces the results; publishedAt and the notifications are told', async () => {
  const p = exec.page;
  let status = null;
  const sent = await sentDuring(p, async () => {
    const answered = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/results/publish');
    await inDialog(p, 'Publish Results').evaluate((b) => { b.click(); b.click(); });
    status = (await answered).status();
    await p.locator('#publish-message').getByText('Results published', { exact: true }).waitFor();
    await p.waitForTimeout(300);
  });
  equal([kinds(sent), sent[0].body, status, requestLines().filter((l) => l.startsWith('POST /api/results/publish'))], [['POST /api/results/publish'], null, 200, ['POST /api/results/publish 200']], 'one request');
  const api = await results();
  const message = await p.locator('#publish-message').innerText();
  expect(message.includes('Published at 25 Nov 2026, 09:00: 6 applications, 2 pass and 4 fail.') && message.includes('The server created an in-app notification for each applicant with a final decision.'), `the message: ${message}`);
  equal([api.publishedAt, await p.locator('#results-state').innerText(), await focused(p)], ['2026-11-25T09:00:00+07:00', 'Published', 'publish-message'], 'published');
  expect((await p.locator('section[aria-labelledby="publish-title"]').innerText()).includes('25 Nov 2026, 09:00'), 'publishedAt on the screen');
});
await check('16 read-only after publication: no decision, outcome or publication control; assessments and decisions stay readable, after a reload too; the API refuses every change', async () => {
  const p = exec.page;
  const readOnly = async () => {
    equal([await changeControls(p), await p.locator('#blockers-title').count(), await p.locator('#result-A01 .assessment-view').count()], [0, 0, 1], 'controls');
    const list = await cards(p);
    expect(list.every((c) => c.text.includes('Published to the applicant.') && c.text.includes('The results are published: the outcome is read-only.')), 'each card says it is published');
    equal(list.map((c) => c.badge), ['Final decision: Pass', 'Final decision: Fail', 'Final decision: Pass', 'Final decision: Fail', 'Final decision: Fail', 'Final decision: Fail'], 'decisions');
  };
  await readOnly();
  await p.reload();
  await p.locator('#results-title').waitFor();
  await readOnly();
  const refused = [
    await apiCall('POST', '/api/results/publish'), await apiCall('PUT', '/api/results/A01', { json: { decision: 'fail' } }),
    await apiCall('PUT', '/api/interviews/A03/outcome', { json: { outcome: 'no_show' } }), await apiCall('POST', '/api/interviews/A03/assessment', { token: TOKENS['int-design'], json: { comments: 'Late.' } }),
  ];
  equal(refused.map((r) => `${r.status} ${r.body.error.code}`), Array(4).fill('409 RESULTS_PUBLISHED'), 'the API');
  return atThreeWidths(p, 'c11 results published');
});

say('');
say('The stale screens after the publication');
await check('a stale Final Results tab: Publish Results is answered RESULTS_PUBLISHED; it locks at once and offers the published results', async () => {
  const p = staleExec1;
  await button(p, 'Publish Results').click();
  const sent = await sentDuring(p, async () => {
    await inDialog(p, 'Publish Results').click();
    await p.getByText('The results were published in the meantime', { exact: true }).waitFor();
  });
  equal(kinds(sent), ['POST /api/results/publish'], 'the attempt');
  expect((await p.locator('#publish-message').innerText()).includes('The final results are published and can no longer be changed.'), 'the API\'s message');
  equal([await changeControls(p), await p.locator('#publish-note').innerText(), (await p.locator('#results-state').innerText()).includes('Published elsewhere: this view is out of date')],
    [0, 'The server says the results are already published. Load the latest results.', true], 'locked');
  const shots = await atThreeWidths(p, 'c11 stale results refused');
  await button(p, 'Load the published results').click();
  await p.waitForFunction(() => document.querySelector('#results-state') && document.querySelector('#results-state').innerText === 'Published');
  equal([await p.locator('#results-state').innerText(), await changeControls(p), await p.getByText('The results were published in the meantime').count()], ['Published', 0, 0], 'after loading');
  return shots;
});
await check('a stale Final Results tab: a decision is refused with RESULTS_PUBLISHED; a note typed in another card stays for reference', async () => {
  const p = staleExec2;
  await p.locator('#outcome-note-A05').fill('Typed before the publication was known.');
  const sent = await sentDuring(p, async () => {
    await p.getByRole('button', { name: 'Record Pass for A02' }).click();
    await p.getByText('The decision for A02 was not recorded', { exact: true }).waitFor();
  });
  equal(kinds(sent), ['PUT /api/results/A02'], 'the attempt');
  expect((await p.locator('#result-message-A02').innerText()).includes('The final results are published and can no longer be changed.'), 'the API\'s message');
  equal([await changeControls(p), await p.locator('#outcome-note-A05').inputValue(), await p.locator('#outcome-note-A05').isDisabled(), await p.locator('#result-A02 .schedule-row-head .badge').innerText()],
    [0, 'Typed before the publication was known.', true, 'Final decision: Fail'], 'locked, the note kept, A02 unchanged');
  await button(p, 'Load the published results').click();
  await p.waitForFunction(() => document.querySelector('#results-state') && document.querySelector('#results-state').innerText === 'Published');
  equal([await changeControls(p), await p.locator('#outcome-note-A05').count()], [0, 0], 'after loading: published, read-only');
});
await check('a stale interviewer tab (A03): the assessment is refused with RESULTS_PUBLISHED; the text stays, nothing more can be submitted or recorded', async () => {
  const p = design.page;
  await p.locator('#comments').fill('Written before the publication was known.');
  await button(p, 'Submit Assessment').click();
  const sent = await sentDuring(p, async () => {
    await inDialog(p, 'Submit Assessment').click();
    await p.getByText('The assessment was not submitted', { exact: true }).waitFor();
  });
  equal(kinds(sent), ['POST /api/interviews/A03/assessment'], 'the attempt');
  equal([await p.locator('#comments').inputValue(), await p.locator('#comments').isDisabled(), await button(p, 'Submit Assessment').count(), await button(p, 'Mark A03 as no-show').count()],
    ['Written before the publication was known.', true, 0, 0], 'kept, nothing offered');
  expect((await p.locator('main').innerText()).includes('The final results are published and can no longer be changed.'), 'the API\'s message');
  const shots = await atThreeWidths(p, 'c10 stale interview after publication');
  await button(p, 'Load the current state').first().click();
  await p.waitForFunction(() => !document.querySelector('#comments') && document.querySelector('#outcome-title'));
  const text = await p.locator('main').innerText();
  expect(text.includes('The final results are published: no assessment can be submitted any more.') && text.includes('The final results are published: the outcome is read-only.'), 'read-only after loading');
  return shots;
});
await check('a stale interviewer tab (A06): the outcome is refused with RESULTS_PUBLISHED; the note stays', async () => {
  const p = comms.page;
  await p.locator('#outcome-note-A06').fill('The applicant came late; typed before the publication was known.');
  await button(p, 'Mark A06 completed').click();
  const sent = await sentDuring(p, async () => {
    await inDialog(p, 'Record completed').click();
    await p.getByText('The outcome of A06 was not recorded', { exact: true }).waitFor();
  });
  equal(kinds(sent), ['PUT /api/interviews/A06/outcome'], 'the attempt');
  equal([await p.locator('#outcome-note-A06').inputValue(), await p.locator('#outcome-note-A06').isDisabled(), await button(p, 'Mark A06 completed').count(), (await p.locator('.page-intro .badge').allInnerTexts())[0]],
    ['The applicant came late; typed before the publication was known.', true, 0, 'No-show'], 'kept, nothing offered, the outcome unchanged');
});
for (const s of [design, comms]) await s.context.close();
await check('after publication an interviewer\'s screen is read-only from the start (A01: the assessment stays readable)', async () => {
  const { context, page } = await signedInPage('int-content', '/interviewer/interviews/A01');
  await page.locator('.assessment-view').waitFor();
  const text = await page.locator('main').innerText();
  equal([text.includes('The final results are published'), text.includes(ASSESSMENTS.A01.comments), await page.locator('#comments').count(), await page.locator('.outcome-controls').count()], [true, true, 0, 0], 'read-only');
  await context.close();
});

say('');
say('Applicants after the publication');
await check('Student A: A01 "Passed" and A02 "Not selected", each on its own application', async () => {
  const p = studentA.page;
  await p.goto(`${APP}/applicant/applications`);
  await p.locator('.my-application').nth(1).waitFor();
  const texts = await p.locator('.my-application').allInnerTexts();
  expect(texts[0].includes('A01') && texts[0].includes('Passed') && texts[1].includes('A02') && texts[1].includes('Not selected'), `cards: ${texts.join(' | ')}`);
  for (const [id, label] of [['A01', 'Passed'], ['A02', 'Not selected']]) {
    await p.goto(`${APP}/applicant/applications/${id}`);
    await p.locator('.stage-list').waitFor();
    equal((await p.locator('.page-intro .badge').allInnerTexts()).at(-1), label, id);
  }
});
await check('Student A has two notifications, in the API\'s order, each opening its own application', async () => {
  const p = studentA.page;
  const api = await notificationsOf(TOKENS.studentA);
  equal(api.map((n) => `${n.id} ${n.type} ${n.applicationId}`), ['N01 final_result A01', 'N02 final_result A02'], 'the API');
  await p.goto(`${APP}/applicant/notifications`);
  await p.locator('.notification').nth(1).waitFor();
  const shown = await p.locator('.notification').evaluateAll((list) => list.map((li) => ({ title: li.querySelector('h2').textContent, text: li.innerText })));
  equal(shown.map((n) => n.title), api.map((n) => n.title), 'titles in order');
  for (const [i, n] of api.entries()) expect(shown[i].text.includes(n.message) && shown[i].text.includes('25 Nov 2026, 09:00') && shown[i].text.includes(`Application ${n.applicationId}`), `notification ${n.id}`);
  expect(!(await p.locator('main').innerText()).match(/unread|mark as read|delete/i), 'no unread state or deletion is offered');
  const shots = await atThreeWidths(p, 'c11 notifications published');
  for (const n of api) {
    await p.getByRole('link', { name: `Open application ${n.applicationId}` }).click();
    await p.locator('.stage-list').waitFor();
    equal([new URL(p.url()).pathname, await p.locator('.page-intro .eyebrow').textContent()], [`/applicant/applications/${n.applicationId}`, `Application ${n.applicationId}`], `the link of ${n.id}`);
    await p.goBack();
    await p.locator('.notification').first().waitFor();
  }
  return shots;
});
await check('nothing private reaches the applicant: no assessment, recommendation, outcome note or internal note on the screens or in the API', async () => {
  const p = studentA.page;
  const texts = [];
  for (const target of ['/applicant/applications', '/applicant/applications/A01', '/applicant/applications/A02', '/applicant/notifications']) {
    await p.goto(APP + target);
    await p.locator('h1').waitFor();
    await p.waitForTimeout(400);
    texts.push(await p.locator('main').innerText());
  }
  for (const hidden of [ASSESSMENTS.A01.comments, ASSESSMENTS.A02.comments, 'Recommend', 'Executive only', 'of 5']) expect(!texts.some((t) => t.includes(hidden)), `"${hidden}" is shown to the applicant`);
  const one = (await apiCall('GET', '/api/my/applications/A02', { token: TOKENS.studentA })).body;
  equal([['assessment', 'outcome', 'outcomeNote', 'internalNote', 'recommendation'].filter((k) => k in one), Object.keys(one.screening).sort(), one.finalResult], [[], ['message', 'status'], { decision: 'fail', publishedAt: '2026-11-25T09:00:00+07:00' }], 'the API');
});
await check('Student B: no notification for the application rejected at CV screening, which stays "Rejected at CV screening"; none of Student A\'s results', async () => {
  const { context, page } = await signedInPage('studentB', '/applicant/notifications');
  await page.locator('.state-empty').waitFor();
  equal([await page.locator('.state-empty .state-title').innerText(), await notificationsOf(TOKENS.studentB)], ['No notifications', []], 'notifications');
  await page.goto(`${APP}/applicant/applications/${rejectedId}`);
  await page.locator('.stage-list').waitFor();
  equal([(await page.locator('.page-intro .badge').allInnerTexts()).at(-1), (await apiCall('GET', `/api/my/applications/${rejectedId}`, { token: TOKENS.studentB })).body.finalResult],
    ['Rejected at CV screening', { decision: null, publishedAt: null }], `${rejectedId} after publication`);
  await page.goto(`${APP}/applicant/applications/A01`);
  await page.locator('.state-empty').waitFor();
  const text = await page.locator('main').innerText();
  expect(['This application is not available to you', 'Application not found'].includes(await page.locator('h1').innerText()) && !text.includes('Passed') && !text.includes('Content Writer'), `A01 as Student B: ${text.slice(0, 200)}`);
  await context.close();
});
await check('one notification per decided application of each account that can sign in, none for staff, no duplicate after the repeated attempts', async () => {
  // Only the demo accounts have a token (docs/api/01-auth.md); the other applicants of the fixture cannot be asked.
  const of = {};
  for (const name of ['studentA', 'studentB', 'exec', 'int-content', 'int-comms', 'int-design']) {
    of[name] = (await notificationsOf(TOKENS[name])).map((n) => `${n.id} ${n.applicationId} ${n.message.includes('was successful') ? 'pass' : 'fail'}`);
  }
  equal(of, { studentA: ['N01 A01 pass', 'N02 A02 fail'], studentB: [], exec: [], 'int-content': [], 'int-comms': [], 'int-design': [] }, 'notifications by account');
  const studentA = await notificationsOf(TOKENS.studentA);
  equal(new Set(studentA.map((n) => n.applicationId)).size, studentA.length, 'one per application');
});
await check('the Executive and applicant screens used only their documented endpoints, with the token of their account', async () => checkBrowserRequests([
  'POST /api/auth/login', 'GET /api/auth/me', 'GET /api/campaign', 'GET /api/results', 'POST /api/results/publish', 'GET /api/notifications',
  'GET /api/schedule', 'GET /api/interview-setup', 'GET /api/applications', 'GET /api/my/applications',
  `GET /api/my/applications/${rejectedId}`, `GET /api/applications/${rejectedId}/cv`,
  ...['A01', 'A02', 'A03', 'A04', 'A05', 'A06'].flatMap((id) => [`PUT /api/results/${id}`, `PUT /api/interviews/${id}/outcome`, `GET /api/interviews/${id}`, `GET /api/applications/${id}/cv`, `POST /api/interviews/${id}/assessment`, `GET /api/my/applications/${id}`]),
], null));
for (const s of [exec, studentA]) await s.context.close();

say('');
say('A real 409 PUBLICATION_BLOCKED on a screen that is out of date');
say('The mock is restarted under a loaded Final Results screen. It then holds the default fixture again (a draft schedule), so');
say('its answer is the real server\'s answer to a screen whose data is out of date. No answer is intercepted.');
await startMock();
const again = await prepareConfirmed();
for (const id of ['A01', 'A02', 'A03', 'A04', 'A05', 'A06']) {
  again.push((await apiCall('PUT', `/api/interviews/${id}/outcome`, { json: { outcome: 'completed' } })).status);
  again.push((await apiCall('PUT', `/api/results/${id}`, { json: { decision: id === 'A02' ? 'fail' : 'pass' } })).status);
}
const late = await signedInPage('exec', '/executive/results');
await check('preparation through the API: every interview completed (no assessment) and every application decided; the screen offers Publish Results', async () => {
  await late.page.locator('#results-title').waitFor();
  equal([again.every((s) => s === 200), again.length, await button(late.page, 'Publish Results').isDisabled()], [true, 18, false], 'ready');
});
await check('the mock restarted underneath: Publish Results gets the real 409 PUBLICATION_BLOCKED; the screen lists error.details with where to go, nothing is published', async () => {
  const p = late.page;
  await startMock();
  await button(p, 'Publish Results').click();
  let status = null;
  const sent = await sentDuring(p, async () => {
    const answered = p.waitForResponse((r) => new URL(r.url()).pathname === '/api/results/publish');
    await inDialog(p, 'Publish Results').click();
    status = (await answered).status();
    await p.getByText('The results were not published: something blocks it now', { exact: true }).waitFor();
  });
  equal([kinds(sent), status], [['POST /api/results/publish'], 409], 'the attempt');
  const message = await p.locator('#publish-message').innerText();
  expect(message.includes('The final results cannot be published yet.') && message.includes('The interview schedule is not confirmed') && message.includes('Final decisions open after the interview schedule is confirmed.'), `the message: ${message}`);
  equal([await p.locator('#publish-message [data-blocker]').evaluateAll((l) => l.map((b) => b.dataset.blocker)), await p.locator('#publish-message').getByRole('link', { name: 'Go to Interview Scheduling' }).getAttribute('href'), (await results()).publishedAt],
    [['SCHEDULE_NOT_CONFIRMED'], '/executive/schedule', null], 'the blockers of error.details; nothing published');
  const shots = await atThreeWidths(p, 'c11 publication blocked');
  await button(p, 'Load the latest results').click();
  await p.locator('.state-empty').waitFor();
  equal(await p.locator('.state-empty .state-title').innerText(), 'The interview schedule is not confirmed yet', 'the server\'s state after loading');
  return shots;
});
await late.context.close();

say('');
say('Requests that changed something in the last mock run, as it logged them:');
for (const line of mutationLines()) say(`  ${line}`);
await finish('c11-results.txt');
