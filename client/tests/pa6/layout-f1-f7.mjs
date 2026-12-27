// PA#6, F1–F7: the public page, sign-in, the campaign, the interview setup, the application form,
// My applications and Application Review at the eight widths of AGENTS.md ("Responsive layouts
// and text integrity"), on the real back end. With layout-f8-f11.mjs this covers every screen.
// Every state is first reached with real requests (stage.mjs), then opened by the person it
// belongs to and measured at 360, 390, 768, 820, 1024, 1100, 1280 and 1440 px: page overflow,
// headings, labels, tap targets, duplicate ids, and whether a word is broken, a text leaves its
// box or a control cuts its value. Pictures of the states at 360 and 1280 px go to OUT_DIR.
//
// The data is the PA6 demonstration dataset with its long names ("Communications Officer",
// "Nguyễn Trần Bảo Anh", "Mathematics and Computer Science") and three applications of two students.
import { WIDTHS, layoutProblems, openStage } from './stage.mjs';

const stage = await openStage();
const { lib, APP, prepare, person, signedIn, open, settled, button, picture } = stage;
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

say('PA#6 F1–F7 at 360, 390, 768, 820, 1024, 1100, 1280 and 1440 px. Real back end: Express on PostgreSQL, a schema of this run.');
say(`Seed: ${stage.pa6.seedOutput.split('\n').join(' ')}`);
say('');

await stage.run('layout-f1-f7.txt', async () => {
  const visitor = await person('visitor');
  await visitor.goto(`${APP}/`);
  await visitor.locator('h1').waitFor();
  await settled(visitor);
  await state('01', 'Public page, nothing published', visitor);
  await visitor.goto(`${APP}/login`);
  await visitor.getByLabel('E-mail').waitFor();
  await state('02', 'Sign in', visitor);
  await visitor.getByLabel('E-mail').fill('nobody@clubflow.test');
  await visitor.getByLabel('Password').fill('wrong-password');
  await visitor.locator('button[type="submit"]').click();
  await visitor.locator('[role="alert"]').first().waitFor();
  await state('03', 'Sign in refused', visitor);
  await visitor.goto(`${APP}/no-such-page`);
  await visitor.locator('h1').waitFor();
  await state('04', 'Page not found', visitor);

  const exec = await signedIn('exec', '/executive');
  await state('05', 'Executive home before the publication', exec);
  await open(exec, '/executive/campaign');
  await exec.locator('#name').waitFor();
  await state('06', 'Manage campaign, the prepared draft', exec);
  await button(exec, 'Preview Campaign').click();
  await exec.getByText('Preview of unpublished form content').waitFor();
  await state('07', 'Campaign preview', exec);
  await open(exec, '/executive/interview-setup');
  await state('08', 'Interview setup before the publication', exec);

  const { ids } = await prepare('shortlisted');
  await visitor.goto(`${APP}/`);
  await visitor.locator('li.position').first().waitFor();
  await settled(visitor);
  await state('09', 'Public campaign with its positions', visitor);
  const studentB = await signedIn('studentB', '/applicant/apply/pos-comms');
  await studentB.locator('#motivation').waitFor();
  await state('10', 'Application form of a student with a long faculty name', studentB);
  await button(studentB, 'Submit application').click();
  await studentB.locator('[aria-invalid="true"]').first().waitFor();
  await state('11', 'Application form with its messages', studentB);
  const studentA = await signedIn('studentA', '/applicant');
  await state('12', 'Applicant home', studentA);
  await open(studentA, '/applicant/applications');
  await state('13', 'My applications, two shortlisted', studentA);
  await open(studentA, `/applicant/applications/${ids[1]}`);
  await studentA.locator('.cv-viewer').getByRole('button', { name: 'Download CV' }).waitFor();
  await state('14', 'My application with its CV', studentA);
  await open(studentA, `/applicant/apply/pos-content`);
  await state('15', 'Apply for a position already applied for', studentA);
  await studentA.goto(`${APP}/executive/applications`);
  await studentA.getByText('This screen is not available to your account').waitFor();
  await state('16', 'A screen of another role', studentA);

  await open(exec, '/executive');
  await state('17', 'Executive home with applications', exec);
  await open(exec, '/executive/campaign');
  await exec.locator('#name').waitFor();
  await state('18', 'Manage campaign, published with applications', exec);
  await open(exec, '/executive/interview-setup');
  await state('19', 'Interview setup with assigned interviewers', exec);
  await open(exec, '/executive/applications');
  await exec.locator('.review-row').first().waitFor();
  await state('20', 'Application Review, the list', exec);
  await open(exec, `/executive/applications/${ids[2]}`);
  await exec.locator('#internalNote').waitFor();
  await exec.locator('.cv-viewer').getByRole('button', { name: 'Download CV' }).waitFor();
  await state('21', 'Application Review with an application open', exec);
  await button(exec, 'Reject').click();
  await exec.locator('dialog[open]').waitFor();
  await state('22', 'Application Review, the question before rejecting', exec);
  await exec.keyboard.press('Escape');
  await open(exec, '/executive/applications?status=rejected');
  await state('23', 'Application Review, a filter without a match', exec);
  const interviewer = await signedIn('int-design', '/interviewer');
  await state('24', 'Interviewer home', interviewer);
  say('');
  say(`Measurements: ${measured} (${measured / WIDTHS.length} states at ${WIDTHS.length} widths). With at least one finding: ${withFinding}.`);
});
