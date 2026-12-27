// PA#6, F10 and F11 through the screens, on the real back end: two interviewers with different
// interviews, each in a window of their own; what each of them can open by a link, by an address
// and through the API; the one assessment of an interview; Pass or Fail for each application;
// what the applicants see before and after the one publication, and their notifications.
//
// The starting point is prepared with real requests (stage.mjs): the confirmed schedule of three
// applications. Student A has two (Content Writer with Phạm Quang Huy, Communications Officer
// with Trương Mỹ Duyên), Student B one (Content Writer with Phạm Quang Huy). From there on every
// change of the F10 and F11 checks is made on the screens.
import fs from 'node:fs';
import { openStage } from './stage.mjs';

const stage = await openStage();
const { lib, pa6, APP, read, send, done, prepare, person, signInHere, signedIn, open, settled, addressOf, button, inDialog, nav, changes, picture } = stage;
const { check, equal, expect, say, sentDuring, errorOf } = lib;

const NOTE = 'private screening note: ask about the newsletter deadline';
const titles = async (page) => (await page.locator('.my-application-title').allInnerTexts()).map((t) => t.split(' · ')[0]);
const mainText = (page) => page.locator('main').innerText();
const refusedAccess = async (account, method, pathname, body) => {
  const answer = await send(account, method, pathname, body);
  return [answer.status, answer.body && answer.body.error ? answer.body.error.code : null];
};

say('PA#6 F10 and F11 through the screens. Real back end: Express on PostgreSQL, a schema of this run.');
say(`Seed: ${pa6.seedOutput.split('\n').join(' ')}`);
say('');

await stage.run('interviews-results.txt', async () => {
  const { ids } = await prepare('closed');
  const [a01, a02, a03] = ids;
  await done('exec', 'PATCH', `applications/${a01}`, { internalNote: NOTE });
  const content = await signedIn('int-content', '/interviewer/interviews');
  const comms = await signedIn('int-comms', '/interviewer/interviews');

  await check('INT-01 before the confirmation an interviewer sees no interview, and the API gives none: no list entry, no interview, no CV, no assessment', async () => {
    await content.getByText('The interview schedule is not confirmed yet').waitFor();
    equal(await content.locator('.my-application').count(), 0, 'cards');
    equal([(await read('/api/interviews', 'int-content')).body.items, await refusedAccess('int-content', 'GET', `interviews/${a01}`), await refusedAccess('int-content', 'GET', `applications/${a01}/cv`),
      await refusedAccess('int-content', 'POST', `interviews/${a01}/assessment`, { comments: 'Too early.' })], [[], [404, 'NOT_FOUND'], [403, 'FORBIDDEN'], [404, 'NOT_FOUND']], 'the API');
  });

  await done('exec', 'POST', 'schedule/confirm');
  say(`      The schedule was confirmed with a request of the Executive account; the demo clock (DEMO_CLOCK=step) moved from 12 Nov 2026 09:00 to ${(await read('/api/results')).body.items.every((i) => i.finished) ? '25 Nov 2026 09:00: every interview has ended' : 'a time before the end of an interview'}.`);

  await check('INT-02 after the confirmation each interviewer, in their own window, sees their own interviews and no other', async () => {
    for (const page of [content, comms]) {
      await page.reload();
      await page.locator('.my-application').first().waitFor();
    }
    equal([await titles(content), await titles(comms)], [[a01, a03], [a02]], 'the lists');
    expect(!(await mainText(comms)).includes('Content Writer') && !(await mainText(content)).includes('Communications Officer'), 'a list shows a position of the other interviewer');
    equal([(await read('/api/interviews', 'int-content')).body.items.map((i) => i.applicationId), (await read('/api/interviews', 'int-comms')).body.items.map((i) => i.applicationId)], [[a01, a03], [a02]], 'the API');
  });

  await check('INT-03 an interview of someone else, opened by its address: the screen refuses it, asks for no CV and keeps the interviewer signed in; the API refuses the interview, the CV and an assessment for it with 403', async () => {
    const sent = await sentDuring(comms, async () => {
      await comms.goto(`${APP}/interviewer/interviews/${a01}`);
      await comms.getByRole('heading', { level: 1, name: 'This interview is not yours' }).waitFor();
      await settled(comms);
    });
    expect(!sent.some((r) => r.path.endsWith('/cv')), 'a CV was asked for');
    const text = await mainText(comms);
    expect(!text.includes('Nguyễn Trần Bảo Anh') && !text.includes('newsletter'), `the refusal shows something of the application: ${text.slice(0, 200)}`);
    equal(await comms.locator('.account-name').innerText(), 'Trương Mỹ Duyên', 'still signed in');
    for (const [account, foreign] of [['int-comms', a01], ['int-comms', a03], ['int-content', a02], ['int-design', a01]]) {
      equal([await refusedAccess(account, 'GET', `interviews/${foreign}`), await refusedAccess(account, 'GET', `applications/${foreign}/cv`), await refusedAccess(account, 'POST', `interviews/${foreign}/assessment`, { comments: 'Not mine.' })],
        [[403, 'FORBIDDEN'], [403, 'FORBIDDEN'], [403, 'FORBIDDEN']], `${account} asks for ${foreign}`);
    }
    equal((await read('/api/results')).body.items.map((i) => i.assessment.submittedAt), [null, null, null], 'no assessment was stored');
  });

  await check('INT-04 the interviewer opens their interview from the list: the statement, the facts of the interview and the CV that was uploaded; no internal note, e-mail or phone on the screen or in the answer', async () => {
    await open(content, '/interviewer/interviews');
    await content.getByRole('link', { name: `${a01} · Nguyễn Trần Bảo Anh` }).click();
    await content.locator('#statement-title').waitFor();
    await content.getByRole('button', { name: 'Download CV' }).waitFor();
    equal(addressOf(content), `/interviewer/interviews/${a01}`, 'the address');
    const text = await mainText(content);
    for (const part of ['I write for my faculty newsletter', 'Tue, 24 Nov 2026', '09:00–09:20', 'A101', 'Content Writer', 'cv-content-writer.pdf']) expect(text.includes(part), `the screen lacks "${part}"`);
    const answer = await send('int-content', 'GET', `interviews/${a01}`);
    for (const hidden of [NOTE, 'studenta@clubflow.test', '0901234501']) expect(!text.includes(hidden) && !answer.text.includes(hidden), `"${hidden}" reaches the interviewer`);
    const [download] = await Promise.all([content.waitForEvent('download'), content.getByRole('button', { name: 'Download CV' }).click()]);
    const file = fs.readFileSync(await download.path());
    const stored = Buffer.from(await (await fetch(`${stage.API}/api/applications/${a01}/cv`, { headers: { Authorization: await stage.tokenOf('exec') } })).arrayBuffer());
    equal([download.suggestedFilename(), file.length, file.equals(stored), file.subarray(0, 5).toString('latin1')], ['cv-content-writer.pdf', stored.length, true, '%PDF-'], 'the downloaded file');
    await picture(content, 'int-04-interview-with-cv');
  });

  await check('INT-05 an assessment without text, or with a score of 6, is refused on its field and nothing is sent; what was typed stays', async () => {
    await content.locator('#positionFitScore').fill('6');
    const sent = await sentDuring(content, async () => {
      await button(content, 'Submit Assessment').click();
      await content.locator('#comments-error').waitFor();
    });
    equal(changes(sent), [], 'requests');
    equal([await errorOf(content, 'comments'), await errorOf(content, 'positionFitScore'), await content.locator('#comments').getAttribute('aria-invalid'), await content.locator('#positionFitScore').inputValue(), await content.locator('dialog[open]').count()],
      ['Write the assessment.', 'A score must be a whole number from 1 to 5, or left empty.', 'true', '6', 0], 'the messages');
    equal((await read(`/api/interviews/${a01}`, 'int-content')).body.assessment.submittedAt, null, 'nothing stored');
  });

  const assessment = 'Clear writing samples and a concrete plan for the first member story.';
  await check('INT-06 a valid assessment is asked about once, a double click submits it with one request, and after a reload it is shown read-only with no form; a second one is refused by the API', async () => {
    await content.locator('#comments').fill(assessment);
    await content.locator('#positionFitScore').fill('5');
    await content.locator('#communicationScore').fill('4');
    await content.locator('#recommendation-pass').check();
    await button(content, 'Submit Assessment').click();
    await content.locator('dialog[open]').waitFor();
    const sent = await sentDuring(content, async () => {
      await inDialog(content, 'Submit Assessment').dblclick();
      await content.locator('#interview-message').getByText('Assessment submitted', { exact: true }).waitFor();
      await settled(content);
    });
    equal([changes(sent), sent.find((r) => r.method === 'POST').body], [[`POST /api/interviews/${a01}/assessment`], { comments: assessment, positionFitScore: 5, communicationScore: 4, motivationScore: null, recommendation: 'pass' }], 'the one request');
    await content.reload();
    await content.locator('#assessment-title').waitFor();
    await settled(content);
    const text = await content.locator('section[aria-labelledby="assessment-title"]').innerText();
    expect(text.includes(assessment), `the assessment is not shown after a reload: ${text.slice(0, 200)}`);
    equal([await content.locator('#comments').count(), await button(content, 'Submit Assessment').count()], [0, 0], 'no form any more');
    equal(await refusedAccess('int-content', 'POST', `interviews/${a01}/assessment`, { comments: 'A second opinion.' }), [409, 'ASSESSMENT_EXISTS'], 'a second assessment through the API');
    const stored = (await read('/api/results')).body.items.map((i) => [i.applicationId, i.outcome, i.assessment.comments]);
    equal(stored, [[a01, 'completed', assessment], [a02, 'pending', null], [a03, 'pending', null]], 'the stored assessments: only this interview changed');
  });

  await check('INT-07 the second interviewer assesses their own interview in their own window; the first interviewer\'s assessment is untouched', async () => {
    await open(comms, `/interviewer/interviews/${a02}`);
    await comms.locator('#comments').fill('Friendly, but unsure about the weekly announcements.');
    await comms.locator('#recommendation-fail').check();
    await button(comms, 'Submit Assessment').click();
    await inDialog(comms, 'Submit Assessment').click();
    await comms.locator('#interview-message').getByText('Assessment submitted', { exact: true }).waitFor();
    const items = (await read('/api/results')).body.items.map((i) => [i.applicationId, i.assessment.comments, i.assessment.recommendation]);
    equal(items, [[a01, assessment, 'pass'], [a02, 'Friendly, but unsure about the weekly announcements.', 'fail'], [a03, null, null]], 'the stored assessments');
  });

  await check('INT-08 two interviewers one after the other in the same browser profile: after Sign out the next one sees their own interviews only, and the address of the other one\'s interview is refused', async () => {
    const shared = await person('shared profile');
    await shared.goto(`${APP}/login`);
    await signInHere(shared, 'int-content');
    await open(shared, `/interviewer/interviews/${a01}`);
    await shared.locator('#statement-title').waitFor();
    await button(shared, 'Sign out').click();
    await shared.waitForFunction(() => location.pathname === '/'); // Sign out leads to the public campaign
    equal(await shared.locator('.account-name').count(), 0, 'nobody is signed in after Sign out');
    await shared.goto(`${APP}/login`);
    await signInHere(shared, 'int-comms');
    await open(shared, '/interviewer/interviews');
    await shared.locator('.my-application').first().waitFor();
    equal([await shared.locator('.account-name').innerText(), await titles(shared)], ['Trương Mỹ Duyên', [a02]], 'the second interviewer');
    await shared.goto(`${APP}/interviewer/interviews/${a01}`);
    await shared.getByRole('heading', { level: 1, name: 'This interview is not yours' }).waitFor();
    expect(!(await mainText(shared)).includes(assessment), 'the assessment of the first interviewer is shown to the second');
  });

  // ---------------------------------------------------------------- F11
  const exec = await signedIn('exec', '/executive/results');
  const studentA = await signedIn('studentA', '/applicant/applications');
  const studentB = await signedIn('studentB', '/applicant/applications');
  const decisions = async () => (await read('/api/results')).body.items.map((i) => i.decision);
  const resultOnScreen = (page) => page.locator('.my-application').evaluateAll((cards) => cards.map((card) => [card.querySelector('.my-application-title').textContent.trim(), [...card.querySelectorAll('.badge')].map((b) => b.textContent).join('|')]));

  await check('RES-01 Final Results lists the three interviews with what the interviewers recorded; Record Pass on one application changes that application only, and Record Fail on the student\'s other application is a decision of its own; a reload shows both', async () => {
    await exec.locator(`#result-${a01}`).waitFor();
    equal(await exec.locator('.result-row').evaluateAll((rows) => rows.map((li) => [li.id, li.dataset.decision, li.dataset.outcome])), [[`result-${a01}`, '', 'completed'], [`result-${a02}`, '', 'completed'], [`result-${a03}`, '', 'pending']], 'the cards');
    expect((await exec.locator(`#result-${a01}`).innerText()).includes(assessment), 'the assessment of the first interview is not shown to the Executive');
    const pass = await sentDuring(exec, async () => {
      await exec.getByRole('button', { name: `Record Pass for ${a01}`, exact: true }).click();
      await exec.locator(`#result-${a01}[data-decision="pass"]`).waitFor();
      await settled(exec);
    });
    equal([changes(pass), pass.find((r) => r.method === 'PUT').body, await decisions()], [[`PUT /api/results/${a01}`], { decision: 'pass' }, ['pass', null, null]], 'after Record Pass');
    await exec.getByRole('button', { name: `Record Fail for ${a02}`, exact: true }).click();
    await exec.locator(`#result-${a02}[data-decision="fail"]`).waitFor();
    await settled(exec);
    equal(await decisions(), ['pass', 'fail', null], 'after Record Fail');
    await exec.reload();
    await exec.locator(`#result-${a01}`).waitFor();
    await settled(exec);
    equal(await exec.locator('.result-row').evaluateAll((rows) => rows.map((li) => li.dataset.decision)), ['pass', 'fail', ''], 'the cards after a reload');
    equal([await exec.locator('[data-stat="decided"]').innerText(), await exec.locator('[data-stat="undecided"]').innerText(), await exec.locator('[data-stat="pass"]').innerText(), await exec.locator('[data-stat="fail"]').innerText()], ['2', '1', '1', '1'], 'the counts');
  });

  await check('RES-02 the publication is refused while a decision is missing and an interview has no outcome: Publish Results is off, the blockers name the application, and the API refuses it without storing anything', async () => {
    equal(await exec.locator('[data-blocker]').evaluateAll((list) => list.map((li) => li.dataset.blocker)), ['MISSING_DECISIONS', 'UNPROCESSED_INTERVIEWS'], 'the blockers on the screen');
    for (const code of ['MISSING_DECISIONS', 'UNPROCESSED_INTERVIEWS']) expect((await exec.locator(`[data-blocker="${code}"]`).innerText()).includes(a03), `${code} does not name ${a03}`);
    equal(await button(exec, 'Publish Results').isDisabled(), true, 'Publish Results is off');
    const answer = await send('exec', 'POST', 'results/publish');
    equal([answer.status, answer.body.error.code, answer.body.error.details.map((d) => [d.code, d.ids])], [409, 'PUBLICATION_BLOCKED', [['MISSING_DECISIONS', [a03]], ['UNPROCESSED_INTERVIEWS', [a03]]]], 'POST /api/results/publish');
    equal([(await read('/api/results')).body.publishedAt, (await read('/api/notifications', 'studentA')).body.items], [null, []], 'nothing was published');
  });

  await check('RES-03 before the publication the applicants see no result and no notification, on their screens and in the answers of the API, although two decisions are recorded', async () => {
    for (const [page, account, own] of [[studentA, 'studentA', [a01, a02]], [studentB, 'studentB', [a03]]]) {
      await open(page, '/applicant/applications');
      await page.locator('.my-application').first().waitFor();
      const text = await mainText(page);
      expect(!/Passed|Not selected/.test(text), `${account} sees a result on My applications: ${text.slice(0, 300)}`);
      await open(page, `/applicant/applications/${own[0]}`);
      expect(!/Passed\.|Not selected\./.test(await mainText(page)), `${account} sees a result on the application`);
      await open(page, '/applicant/notifications');
      equal(await page.locator('.notification').count(), 0, `notifications of ${account}`);
      const mine = (await read('/api/my/applications', account)).body.items;
      equal([mine.map((a) => a.id), mine.map((a) => a.finalResult.decision), (await read('/api/notifications', account)).body.items], [own, own.map(() => null), []], `the API for ${account}`);
    }
    equal(await refusedAccess('studentA', 'GET', 'results'), [403, 'FORBIDDEN'], 'GET /api/results as an applicant');
  });

  await check('RES-04 the last interview is marked completed and decided on the screen; Publish Results asks once, a double click publishes with one request, and afterwards the results are read-only, after a reload too', async () => {
    await open(exec, '/executive/results');
    await button(exec, `Mark ${a03} completed`).click(); // a first outcome is recorded at once; only a no-show or a change is asked about
    await exec.locator(`#result-${a03}[data-outcome="completed"]`).waitFor();
    await settled(exec);
    await exec.getByRole('button', { name: `Record Fail for ${a03}`, exact: true }).click();
    await exec.locator(`#result-${a03}[data-decision="fail"]`).waitFor();
    await settled(exec);
    equal([await decisions(), await exec.locator('[data-blocker]').count(), await exec.locator('[data-warning]').evaluateAll((list) => list.map((li) => li.dataset.warning))], [['pass', 'fail', 'fail'], 0, ['MISSING_ASSESSMENTS']], 'ready, with the warning for the interview without an assessment');
    await button(exec, 'Publish Results').click();
    const question = await exec.locator('dialog[open]').innerText();
    expect(question.includes('3 applications: 1 pass, 2 fail'), `the question: ${question}`);
    const sent = await sentDuring(exec, async () => {
      await inDialog(exec, 'Publish Results').dblclick();
      await exec.locator('#publish-message').getByText('Results published', { exact: true }).waitFor();
      await settled(exec);
    });
    equal(changes(sent), ['POST /api/results/publish'], 'requests of the double click');
    const readOnly = async () => [await exec.getByRole('button', { name: /^Record (Pass|Fail)/ }).count(), await exec.getByRole('button', { name: /^Mark / }).count(), await button(exec, 'Publish Results').count()];
    equal(await readOnly(), [0, 0, 0], 'no action is offered any more');
    await exec.reload();
    await exec.locator(`#result-${a01}`).waitFor();
    await settled(exec);
    equal([await readOnly(), await exec.locator('.result-row').evaluateAll((rows) => rows.map((li) => li.dataset.decision)), (await read('/api/results')).body.publishedAt], [[0, 0, 0], ['pass', 'fail', 'fail'], '2026-11-25T09:00:00+07:00'], 'after a reload');
    await picture(exec, 'res-04-results-published');
  });

  await check('RES-05 Student A sees each result on its own application, Passed for one and Not selected for the other, and one notification for each; every notification opens the application it is about; a reload shows the same', async () => {
    await open(studentA, '/applicant/applications');
    await studentA.locator('.my-application').nth(1).waitFor();
    const cards = await resultOnScreen(studentA);
    expect(cards.length === 2 && cards[0][0].includes('Content Writer') && cards[0][1].includes('Passed') && cards[1][0].includes('Communications Officer') && cards[1][1].includes('Not selected'), `My applications: ${JSON.stringify(cards)}`);
    await nav(studentA, 'Notifications').click();
    await studentA.locator('.notification').nth(1).waitFor();
    const api = (await read('/api/notifications', 'studentA')).body.items;
    equal(api.map((n) => n.applicationId).sort(), [a01, a02], 'the notifications of the API');
    for (const n of api) {
      const card = studentA.locator('.notification', { hasText: n.title });
      expect((await card.innerText()).includes(n.message) && (await card.innerText()).includes(`Application ${n.applicationId}`), `the notification of ${n.applicationId} is not shown as the API sent it`);
      await card.getByRole('link').click();
      await studentA.locator('.stage-list').waitFor();
      await settled(studentA);
      const expected = n.applicationId === a01 ? 'Passed. Published 25 Nov 2026, 09:00.' : 'Not selected. Published 25 Nov 2026, 09:00.';
      equal(addressOf(studentA), `/applicant/applications/${n.applicationId}`, `the link of the notification for ${n.applicationId}`);
      expect((await mainText(studentA)).includes(expected), `${n.applicationId}: "${expected}" is not shown`);
      await studentA.reload();
      await studentA.locator('.stage-list').waitFor();
      // Complete the reloaded CV before navigating to the next notification.
      await studentA.getByRole('button', { name: 'Download CV', exact: true }).waitFor({ timeout: 10000 });
      await settled(studentA);
      expect((await mainText(studentA)).includes(expected), `${n.applicationId}: the result is gone after a reload`);
      await open(studentA, '/applicant/notifications');
      await studentA.locator('.notification').nth(1).waitFor();
    }
    await picture(studentA, 'res-05-notifications-of-student-a');
  });

  await check('RES-06 Student B, in a window of their own, sees their one result and one notification and nothing of Student A; the address and the API of another student\'s application are refused', async () => {
    await open(studentB, '/applicant/applications');
    await studentB.locator('.my-application').first().waitFor();
    const cards = await resultOnScreen(studentB);
    expect(cards.length === 1 && cards[0][1].includes('Not selected'), `My applications of Student B: ${JSON.stringify(cards)}`);
    await open(studentB, '/applicant/notifications');
    equal(await studentB.locator('.notification').count(), 1, 'notifications of Student B');
    const text = await mainText(studentB);
    expect(text.includes(`Application ${a03}`) && !text.includes(a01) && !text.includes(a02) && !text.includes('Welcome'), `the notification of Student B: ${text.slice(0, 300)}`);
    await studentB.goto(`${APP}/applicant/applications/${a01}`);
    await studentB.getByRole('heading', { level: 1, name: 'This application is not available to you' }).waitFor();
    expect(!(await mainText(studentB)).includes('Passed'), 'the refusal shows the result of Student A');
    equal([await refusedAccess('studentB', 'GET', `my/applications/${a01}`), await refusedAccess('studentB', 'GET', `applications/${a01}/cv`)], [[403, 'FORBIDDEN'], [403, 'FORBIDDEN']], 'the API for Student B');
  });

  await check('RES-07 a second publication, a changed decision and a late assessment are refused by the API with 409 RESULTS_PUBLISHED; no notification is added: two for Student A, one for Student B, none for anybody else', async () => {
    const count = async () => Promise.all(['studentA', 'studentB', 'studentEmpty', 'exec', 'int-content'].map(async (account) => (await read('/api/notifications', account)).body.items.length));
    equal(await count(), [2, 1, 0, 0, 0], 'before');
    equal([await refusedAccess('exec', 'POST', 'results/publish'), await refusedAccess('exec', 'PUT', `results/${a02}`, { decision: 'pass' }), await refusedAccess('int-content', 'POST', `interviews/${a03}/assessment`, { comments: 'Late.' })],
      [[409, 'RESULTS_PUBLISHED'], [409, 'RESULTS_PUBLISHED'], [409, 'RESULTS_PUBLISHED']], 'the refusals');
    equal([await count(), await decisions()], [[2, 1, 0, 0, 0], ['pass', 'fail', 'fail']], 'after');
  });
});
