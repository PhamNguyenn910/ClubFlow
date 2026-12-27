// PA#6, F8–F11: recovery from failed requests on Interview Scheduling, the interview of an
// interviewer, Final Results, My interviews and Notifications, on the real back end. The rule is
// AGENTS.md, "Recovery from partial API failures": one action retries every failed resource,
// what was loaded and what the user chose stays, no request is sent twice, and partial failure,
// complete failure and recovery with an open detail panel are all checked.
//
// A complete failure is real: the server process is stopped (goDown) and started again
// (comeBack). A partial failure cannot be produced with a running server, so those checks cut
// single requests in the browser (page.route … abort) and say TEST-ONLY in their names; the
// answers that do arrive are the server's own.
import { openStage, scheduleRows } from './stage.mjs';

const stage = await openStage();
const { lib, pa6, done, prepare, signedIn, open, settled, button, read } = stage;
const { check, equal, expect, say, sentDuring } = lib;

const gets = (sent) => sent.filter((r) => r.method === 'GET' && r.path !== '/api/auth/me').map((r) => r.path).sort();
const writes = (sent) => sent.filter((r) => r.method !== 'GET').map((r) => `${r.method} ${r.path}`);
const retryButtons = (page) => page.getByRole('button', { name: 'Retry', exact: true });
const signedInAs = (page) => page.locator('.account-name').innerText();
/** Cuts the listed GET requests of a page until the returned function is called. */
async function cut(page, paths) {
  const handler = (route) => (paths.includes(new URL(route.request().url()).pathname) && route.request().method() === 'GET' ? route.abort('failed') : route.continue());
  await page.route('**/api/**', handler);
  return () => page.unroute('**/api/**', handler);
}
/** A check that always leaves the server running and the page without a cut, whatever happened in it. */
const scenario = (name, page, fn) => check(name, async () => {
  try {
    return await fn();
  } finally {
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await pa6.comeBack();
  }
});

say('PA#6 F8–F11: recovery from failed requests. Real back end: Express on PostgreSQL, a schema of this run.');
say(`Seed: ${pa6.seedOutput.split('\n').join(' ')}`);
say('');

await stage.run('recovery-f8-f11.txt', async () => {
  const { ids } = await prepare('draft');
  const [a01, a02, a03] = ids;
  const exec = await signedIn('exec', '/executive/schedule');
  const FOUR = ['/api/applications', '/api/campaign', '/api/interview-setup', '/api/schedule'];

  await scenario('REC-01 TEST-ONLY Interview Scheduling, one of its four requests fails: one Retry is offered, and a double click on it asks for each of the four once', exec, async () => {
    const restore = await cut(exec, ['/api/interview-setup']);
    await exec.reload();
    await exec.getByText('The interview schedule could not be loaded').waitFor();
    equal(await retryButtons(exec).count(), 1, 'Retry buttons');
    await restore();
    const sent = await sentDuring(exec, async () => {
      await retryButtons(exec).dblclick();
      await exec.locator('#rows-title').waitFor();
      await settled(exec);
    });
    equal(gets(sent), FOUR, 'requests of the double click');
    equal((await scheduleRows(exec)).map((r) => r.id), ids, 'the rows');
  });

  await scenario('REC-02 Interview Scheduling while the server is away: the screen says so with one Retry; pressed while it is still away, the failure is shown again and nothing is sent by itself; once it is back one press loads the screen', exec, async () => {
    await pa6.goDown();
    await exec.reload();
    await exec.getByText('The interview schedule could not be loaded').waitFor();
    equal(await retryButtons(exec).count(), 1, 'Retry buttons');
    const away = await sentDuring(exec, async () => {
      await retryButtons(exec).click();
      await exec.getByText('The interview schedule could not be loaded').waitFor();
      await exec.waitForTimeout(3000); // nothing may be sent without a press: three seconds of silence
    });
    equal(gets(away), FOUR, 'requests of the press while the server is away');
    equal([await retryButtons(exec).count(), await signedInAs(exec)], [1, 'Đỗ Ngọc Minh Thư'], 'still one Retry, still signed in');
    await pa6.comeBack();
    const back = await sentDuring(exec, async () => {
      await retryButtons(exec).click();
      await exec.locator('#rows-title').waitFor();
      await settled(exec);
    });
    equal(gets(back), FOUR, 'requests of the press after the server came back');
  });

  await scenario('REC-03 the slot editor is open with an earlier unsaved change when the server goes away: the check and Save Changes fail with a message, the choices and the earlier change stay, and after the server is back one Save Changes stores both', exec, async () => {
    const edit = async (id, startTime) => {
      await exec.locator(`#row-action-${id}`).click();
      await exec.locator('#editor-title').waitFor();
      await exec.locator('#startTime').selectOption(startTime);
    };
    await edit(a02, '10:00');
    await button(exec, 'Apply and check').click();
    await exec.locator('#changes-message .alert').waitFor();
    await edit(a03, '10:20');
    await pa6.goDown();
    await button(exec, 'Apply and check').click();
    await exec.getByText('The change was not accepted').waitFor();
    const kept = async () => [await exec.locator('#startTime').inputValue(), await exec.locator('#editor-title').innerText(),
      (await scheduleRows(exec)).map((r) => `${r.id} ${r.interview}${r.badges.includes('Changed, not saved') ? ' unsaved' : ''}`)];
    const expected = ['10:20', `Edit the interview of ${a03}`, [`${a01} 09:00–09:20`, `${a02} 10:00–10:20 unsaved`, `${a03} 09:20–09:40`]];
    equal(await kept(), expected, 'after the failed check');
    await button(exec, 'Save Changes').click();
    await exec.getByText('The changes were not saved').waitFor();
    equal(await kept(), expected, 'after the failed save');
    equal(await signedInAs(exec), 'Đỗ Ngọc Minh Thư', 'still signed in');
    await pa6.comeBack();
    equal((await read('/api/schedule')).body.rows.map((r) => r.startTime), ['09:00', '09:20', '09:20'], 'nothing was stored meanwhile');
    await button(exec, 'Apply and check').click();
    await exec.locator('#changes-message .alert').getByText(`${a03}: change checked, not saved yet`).waitFor();
    const sent = await sentDuring(exec, async () => {
      await button(exec, 'Save Changes').click();
      await exec.getByText('Changes saved').waitFor();
    });
    equal(writes(sent), ['PUT /api/schedule/draft'], 'requests of Save Changes');
    equal((await read('/api/schedule')).body.rows.map((r) => `${r.applicationId} ${r.startTime} ${r.status}`), [`${a01} 09:00 proposed`, `${a02} 10:00 proposed`, `${a03} 10:20 proposed`], 'the stored draft');
  });

  // ---- the schedule is confirmed: interviews, results and notifications exist from here on
  await done('exec', 'POST', 'campaign/close-applications');
  await done('exec', 'POST', 'schedule/confirm');
  const interviewer = await signedIn('int-content', `/interviewer/interviews/${a01}`);
  const CAMPAIGN_ALERT = 'Whether the final results are published could not be checked';
  const cvPath = `/api/applications/${a01}/cv`;
  const failedTwo = async () => {
    const restore = await cut(interviewer, ['/api/campaign', cvPath]);
    await interviewer.reload();
    await interviewer.getByText(CAMPAIGN_ALERT).waitFor();
    await interviewer.getByText('The CV could not be loaded').waitFor();
    await interviewer.evaluate(() => {
      document.querySelector('#statement-title').dataset.kept = 'yes';
    });
    await restore();
  };
  const recovered = async () => {
    await interviewer.locator('#comments').waitFor(); // the assessment form: the campaign is known again
    await interviewer.getByRole('button', { name: 'Download CV' }).waitFor(); // the CV is there
    await settled(interviewer);
  };
  for (const [where, press] of [['the CV', () => interviewer.locator('.cv-viewer').getByRole('button', { name: 'Retry', exact: true })], ['the campaign message', () => interviewer.locator('.alert', { hasText: CAMPAIGN_ALERT }).getByRole('button', { name: 'Retry', exact: true })]]) {
    await scenario(`REC-04 TEST-ONLY an interview is open, and the campaign and the CV have both failed: one press of Retry at ${where} loads both with one request each; the interview is not asked for again and stays on the screen`, interviewer, async () => {
      await failedTwo();
      const sent = await sentDuring(interviewer, async () => {
        await press().click();
        await recovered();
      });
      equal(gets(sent), [cvPath, '/api/campaign'].sort(), 'requests of the one press');
      equal([await retryButtons(interviewer).count(), await interviewer.getByText(CAMPAIGN_ALERT).count()], [0, 0], 'nothing is left to retry');
      equal(await interviewer.evaluate(() => document.querySelector('#statement-title').dataset.kept || null), 'yes', 'the statement was never taken off the screen');
    });
  }
  await scenario('REC-05 TEST-ONLY one press, the campaign comes back and the CV fails again: one Retry is left and it asks for the CV only; a double click on it sends one request', interviewer, async () => {
    await failedTwo();
    const restore = await cut(interviewer, [cvPath]);
    const first = await sentDuring(interviewer, async () => {
      await interviewer.locator('.alert', { hasText: CAMPAIGN_ALERT }).getByRole('button', { name: 'Retry', exact: true }).click();
      await interviewer.locator('#comments').waitFor();
      await interviewer.getByText('The CV could not be loaded').waitFor();
      await settled(interviewer);
    });
    equal(gets(first), [cvPath, '/api/campaign'].sort(), 'requests of the first press');
    equal(await retryButtons(interviewer).count(), 1, 'Retry buttons left');
    await restore();
    const second = await sentDuring(interviewer, async () => {
      await retryButtons(interviewer).dblclick();
      await interviewer.getByRole('button', { name: 'Download CV' }).waitFor();
      await settled(interviewer);
    });
    equal(gets(second), [cvPath], 'requests of the double click');
  });
  await scenario('REC-06 an assessment is being written when the server goes away: Submit Assessment fails with a message and the text stays; after the server is back the same text is submitted with one request', interviewer, async () => {
    await open(interviewer, `/interviewer/interviews/${a01}`);
    const text = 'Clear writing samples, and a concrete plan for the first member story.';
    await interviewer.locator('#comments').fill(text);
    await pa6.goDown();
    await button(interviewer, 'Submit Assessment').click();
    await interviewer.locator('dialog[open]').getByRole('button', { name: 'Submit Assessment', exact: true }).click();
    await interviewer.getByText('The assessment was not submitted').waitFor();
    equal([await interviewer.locator('#comments').inputValue(), await signedInAs(interviewer)], [text, 'Phạm Quang Huy'], 'the text and the session');
    await pa6.comeBack();
    equal((await read(`/api/interviews/${a01}`, 'int-content')).body.assessment.submittedAt, null, 'nothing was stored meanwhile');
    const sent = await sentDuring(interviewer, async () => {
      await button(interviewer, 'Submit Assessment').click();
      await interviewer.locator('dialog[open]').getByRole('button', { name: 'Submit Assessment', exact: true }).click();
      await interviewer.locator('#interview-message').getByText('Assessment submitted', { exact: true }).waitFor();
    });
    equal(writes(sent), [`POST /api/interviews/${a01}/assessment`], 'requests of the second attempt');
    equal((await read(`/api/interviews/${a01}`, 'int-content')).body.assessment.comments, text, 'the stored assessment');
  });
  await scenario('REC-07 an interview, My interviews, Final Results and Notifications while the server is away: each says so with one Retry, and after the server is back one double click loads it with one request for each resource', interviewer, async () => {
    const student = await signedIn('studentA', '/applicant/notifications');
    const screens = [
      [interviewer, `/interviewer/interviews/${a03}`, 'The interview could not be loaded', [`/api/applications/${a03}/cv`, '/api/campaign', `/api/interviews/${a03}`].sort()],
      [interviewer, '/interviewer/interviews', 'Your interviews could not be loaded', ['/api/interviews']],
      [exec, '/executive/results', 'The results could not be loaded', ['/api/results']],
      [student, '/applicant/notifications', null, ['/api/notifications']],
    ];
    for (const [page, address, title, expected] of screens) {
      await open(page, address);
      await pa6.goDown();
      await page.reload();
      await retryButtons(page).waitFor();
      if (title) await page.getByText(title).waitFor();
      equal(await retryButtons(page).count(), 1, `${address}: Retry buttons`);
      await pa6.comeBack();
      const sent = await sentDuring(page, async () => {
        await retryButtons(page).dblclick();
        await page.waitForFunction(() => !document.querySelector('main .state-error'));
        await settled(page);
      });
      equal(gets(sent), expected, `${address}: requests of the double click`);
      expect((await retryButtons(page).count()) === 0, `${address}: a Retry is still offered`);
    }
  });
  await scenario('REC-08 a final decision is pressed while the server is away: the screen says it was not recorded and keeps the card; after the server is back the same press records it once', exec, async () => {
    await open(exec, '/executive/results');
    const pass = exec.getByRole('button', { name: `Record Pass for ${a01}`, exact: true });
    await pass.waitFor();
    await pa6.goDown();
    await pass.click();
    await exec.locator(`#result-message-${a01} .alert`).waitFor();
    const message = await exec.locator(`#result-message-${a01}`).innerText();
    expect(/not recorded|could not/i.test(message), `the message does not say that nothing was recorded: ${message}`);
    await pa6.comeBack();
    equal((await read('/api/results')).body.items.map((i) => i.decision), [null, null, null], 'nothing was stored meanwhile');
    const sent = await sentDuring(exec, async () => {
      await pass.click();
      await exec.locator(`#result-${a01}[data-decision="pass"]`).waitFor();
    });
    equal(writes(sent), [`PUT /api/results/${a01}`], 'requests of the second press');
    equal((await read('/api/results')).body.items.map((i) => i.decision), ['pass', null, null], 'the stored decisions');
  });
});
