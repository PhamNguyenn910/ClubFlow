// Optional browser check of how the application form (C5) places the API's own field messages.
// The form refuses the same values itself before sending, so a 400 of the API cannot be reached
// through the screen: the answer is changed inside the browser for this check only (TEST-ONLY).
// See README.md beside this file.
import { APP, check, equal, errorOf, expect, fileOf, finish, focused, makePdf, mark, sameDocument, say, sentDuring, signedInPage, startApp, startMock } from './lib.mjs';

const button = (page, name) => page.getByRole('button', { name, exact: true });
const heldFile = (page) => page.locator('#cv').evaluate((input) => (input.files.length ? [input.files[0].name, input.files[0].size] : null));

say(`C5, the API's field messages. App: ${APP}; mock API (default fixture) started by this script. ${new Date().toISOString()}`);
await startMock();
await startApp();
const { page } = await signedInPage('studentB', '/applicant/apply/pos-design');
await page.locator('#motivation').waitFor();
await page.locator('#motivation').fill('I take photos for my class and want to learn layout with the design team.');
for (const id of ['win-1', 'win-2', 'win-3']) await page.locator(`#window-${id}`).check();
await page.locator('#cv').setInputFiles(fileOf('cv.pdf', makePdf(64 * 1024, 'CV for the API messages')));
await page.getByText('It is a PDF within the limit').waitFor();

await check('TEST-ONLY intercepted answer (400 VALIDATION_FAILED with six fields): each message is next to its field, the one without a field is listed, every value stays', async () => {
  await page.route('**/api/my/applications', (route) => (route.request().method() !== 'POST' ? route.continue() : route.fulfill({
    status: 400,
    contentType: 'application/json',
    body: JSON.stringify({ error: {
      code: 'VALIDATION_FAILED',
      message: 'TEST-ONLY: Some fields are not valid.',
      fields: [
        { field: 'email', message: 'TEST-ONLY: message for the e-mail' },
        { field: 'phone', message: 'TEST-ONLY: message for the phone' },
        { field: 'motivation', message: 'TEST-ONLY: message for the statement' },
        { field: 'availabilityWindowIds', message: 'TEST-ONLY: message for the windows' },
        { field: 'cv', message: 'TEST-ONLY: message for the CV' },
        { field: 'positionId', message: 'TEST-ONLY: a message for a part with no input' },
      ],
      details: [],
    } }),
  })));
  await mark(page);
  const sent = await sentDuring(page, async () => {
    await button(page, 'Submit application').click();
    await page.getByText('The application was not sent').waitFor();
  });
  equal(sent.filter((r) => r.method === 'POST').length, 1, 'one POST');
  equal([await errorOf(page, 'email'), await errorOf(page, 'phone'), await errorOf(page, 'motivation'), await errorOf(page, 'cv'), await page.locator('#availabilityWindowIds-error').innerText()],
    ['TEST-ONLY: message for the e-mail', 'TEST-ONLY: message for the phone', 'TEST-ONLY: message for the statement', 'TEST-ONLY: message for the CV', 'TEST-ONLY: message for the windows'], 'placed messages');
  const alert = await page.locator('[data-message]').innerText();
  expect(alert.includes('TEST-ONLY: a message for a part with no input') && alert.includes('The messages are next to the fields'), `the alert: ${alert}`);
  equal([await focused(page), await heldFile(page), await page.locator('[id^="window-"]:checked').count(), await sameDocument(page)], ['email', ['cv.pdf', 64 * 1024], 3, true], 'focus and kept values');
});
await check('a corrected field loses its message; the others keep theirs', async () => {
  await page.locator('#email').fill('quan.huynh@clubflow.test'); // a change: typing the same value again is not one
  equal([await errorOf(page, 'email'), await errorOf(page, 'phone')], [null, 'TEST-ONLY: message for the phone'], 'after editing the e-mail');
});
await check('without the interception the same form is accepted by the API (201)', async () => {
  await page.unroute('**/api/my/applications');
  await button(page, 'Submit application').click();
  await page.getByText('Application submitted').waitFor();
  equal(new URL(page.url()).pathname.startsWith('/applicant/applications/A'), true, 'the new application');
});
await finish('c5-api-errors.txt');
