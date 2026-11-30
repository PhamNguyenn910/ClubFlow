// Optional browser check of the student details of C5 when a session restored from the browser's
// storage is corrected by GET /api/auth/me after the form is on the screen. See README.md.
import { APP, check, equal, fileOf, finish, makePdf, newContext, say, startApp, startMock } from './lib.mjs';

const KEY = 'clubflow.session';
const value = (page, id) => page.locator(`#${id}`).inputValue();
const STUDENT_B = { fullName: 'Huỳnh Lê Minh Quân', studentId: 'S241507', faculty: 'Mathematics and Computer Science', email: 'studentb@clubflow.test', phone: '0901234502' };

/**
 * A browser whose stored session holds Student B's token with `user` as the stored user object,
 * on the form of Visual Designer. TEST-ONLY delay: GET /api/auth/me is held back 1.5 s, its answer
 * unchanged, so that the form is on the screen before the correction arrives.
 */
async function restoredWith(user) {
  const context = await newContext();
  await context.addInitScript(([key, stored]) => {
    if (location.protocol !== 'http:') return; // the blank page a new tab starts with has no storage
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(key, stored);
      sessionStorage.setItem('seeded', '1');
    }
  }, [KEY, JSON.stringify({ token: 'token-u-studentb', user })]);
  const page = await context.newPage();
  await page.route('**/api/auth/me', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue().catch(() => {});
  });
  await page.goto(`${APP}/applicant/apply/pos-design`);
  await page.locator('#motivation').waitFor();
  return { context, page };
}
const corrected = (page) => page.waitForFunction((name) => {
  const field = document.querySelector('#fullName');
  return Boolean(field) && field.value === name;
}, STUDENT_B.fullName, { timeout: 5000 });
/** Everything the student can enter besides the read-only details: what must stay or go. */
async function entered(page) {
  return {
    email: await value(page, 'email'),
    phone: await value(page, 'phone'),
    motivation: await value(page, 'motivation'),
    windows: await page.locator('.choice input:checked').evaluateAll((list) => list.map((input) => input.id)),
    cv: (await page.locator('#cv-hint').innerText()).startsWith('Selected: cv-before-correction.pdf'),
  };
}
/** Fills the motivation, two windows and a CV while the outdated session is still on the screen. */
async function fillBeforeCorrection(page) {
  await page.locator('#motivation').fill('Typed before the account was confirmed by the server.');
  await page.locator('#window-win-1').check();
  await page.locator('#window-win-2').check();
  await page.locator('#cv').setInputFiles(fileOf('cv-before-correction.pdf', makePdf(4096)));
  await page.getByText('It is a PDF within the limit').waitFor();
}

say(`C5, a restored session corrected by GET /api/auth/me. App: ${APP}; mock API (default fixture) started by this script. ${new Date().toISOString()}`);
await startMock();
await startApp();

await check('TEST-ONLY delay: the same account with outdated details: the read-only fields and the untouched e-mail follow the API; the edited phone, the motivation, the windows and the CV stay', async () => {
  const { context, page } = await restoredWith({ id: 'u-studentb', role: 'applicant', fullName: 'Outdated Name', studentId: 'S000000', faculty: 'Old Faculty', email: 'old@clubflow.test', phone: '0900000000' });
  const before = [await value(page, 'fullName'), await value(page, 'email')];
  await page.locator('#phone').fill('0911111111');
  await fillBeforeCorrection(page);
  await corrected(page);
  equal(before, ['Outdated Name', 'old@clubflow.test'], 'the outdated details were on the screen first');
  equal([await value(page, 'fullName'), await value(page, 'studentId'), await value(page, 'faculty')],
    [STUDENT_B.fullName, STUDENT_B.studentId, STUDENT_B.faculty], 'the read-only details after the correction');
  equal(await entered(page), {
    email: STUDENT_B.email, phone: '0911111111', motivation: 'Typed before the account was confirmed by the server.', windows: ['window-win-1', 'window-win-2'], cv: true,
  }, 'what the student entered, after the correction');
  equal(await page.getByText('The form was started again').count(), 0, 'no notice: the account is the same');
  await context.close();
});
await check('TEST-ONLY delay: the stored user was another student: the form starts again for the account, keeps nothing entered under the other identity and says so', async () => {
  const { context, page } = await restoredWith({ id: 'u-studenta', role: 'applicant', fullName: 'Nguyễn Trần Bảo Anh', studentId: 'S241001', faculty: 'Information Technology', email: 'studenta@clubflow.test', phone: '0901234501' });
  const before = await value(page, 'fullName');
  await page.locator('#phone').fill('0922222222');
  await fillBeforeCorrection(page);
  await corrected(page);
  equal(before, 'Nguyễn Trần Bảo Anh', 'the other identity was on the screen first');
  equal([await value(page, 'fullName'), await value(page, 'studentId'), await value(page, 'faculty')],
    [STUDENT_B.fullName, STUDENT_B.studentId, STUDENT_B.faculty], 'the read-only details after the correction');
  equal(await entered(page), { email: STUDENT_B.email, phone: STUDENT_B.phone, motivation: '', windows: [], cv: false }, 'what was entered before, after the correction');
  await page.getByText('The form was started again for the account you are signed in with').waitFor({ timeout: 5000 });
  const notice = await page.locator('.alert', { hasText: 'The form was started again' }).innerText();
  equal([notice.includes(STUDENT_B.fullName), notice.includes(STUDENT_B.studentId), await page.locator('.alert', { hasText: 'The form was started again' }).getAttribute('role')], [true, true, 'alert'], 'the notice names the account and is announced');
  equal(JSON.parse(await page.evaluate((key) => localStorage.getItem(key), KEY)).user.id, 'u-studentb', 'the stored session');
  await context.close();
});
await finish('c5-identity.txt');
