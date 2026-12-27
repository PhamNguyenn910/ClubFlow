# PA#6 final verification, F1 to F11

What was checked on the final build, with what, and what the result was. Every number below comes
from a file in this folder; a suite that was not run is said to be not run. Nothing here is a
result of the team's computers or of GitHub Actions: those runs are still to be made (section 12).

## 1. Baseline, version and environment

| | |
| --- | --- |
| Baseline | The content of `ClubFlow_PA6_Baseline_030b8b7.zip` (62,366,332 bytes, SHA-256 `6ba3d931a78c69f4cb448ecbb9900b2e37a9bbfca843952d518182ae07c1bfb0`). The archive holds no `.git`, so the commit `030b8b7` itself could not be read; its Git tree, computed from the files with every file as a regular file, is `27caa8e08be549a199c426c13e8d57db53e47690`. Compare with `git rev-parse 030b8b7^{tree}` |
| Version checked | The baseline with the nineteen checkpoints of this phase (the patch series of the delivery). Section 3 was run on a fresh clone of it, with `npm ci --ignore-scripts` at the root, in `server/` and in `client/` |
| Node.js, npm | v22.24.0, 10.9.9 |
| PostgreSQL | 17.12 (the binaries of the npm package `@embedded-postgres/linux-x64`, installed outside the repository), a database made for the tests |
| Browser | Playwright 1.63.0 with its own headless Chromium; Google Chrome (headless) for the older suites that need the PDF viewer |
| Operating system | Linux x86-64, in a container. Not macOS, not Safari, not Firefox |
| Baseline run before any change | `baseline/summary.txt`: format and lint clean; 13 + 11 + 81 tests; the build equal to the committed one; 22 + 7; 22, 16, 19, 14, 11; `official` 8; `shared` 3 passed, 3 failed |

The pictures in this folder are the screenshots of the runs, saved again with a palette of 256
colours to keep the repository small; the logs are as the runs wrote them, without trailing spaces.

`AI-LOG.md`, `brief.md` and `AGENTS.md` are byte for byte those of the baseline (`unchanged-files.txt`).
No inherited test, helper, fixture or checker was changed, removed or skipped; `package.json`
and the three lockfiles are unchanged; nothing under `server/src` changed.

## 2. What this phase changed

Four defects were found by new tests and fixed; each has a failing run before the fix and a
passing run after it. No defect was found in the back end of F8 to F11.

| # | Defect | Where it showed | Test first | Fix | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | At 360 px the two columns of a row were narrower than "Communications", which broke inside the word. Seen in every state of Interview Scheduling and Final Results, not only after confirmation | `.schedule-row-facts` | `layout-f8-f11.mjs` | One fact per line below 400 px of row width, two columns from 400 px, three from 720 px (`components.css`) | `layout/f8-f11-before-the-fix.txt`: 16 of 184 measurements with a finding; `layout/f8-f11-after-the-fix.txt`: 0 of 184; pictures in `layout/` |
| 2 | In the slot editor the chosen interviewer ("Trương Mỹ Duyên, available 09:00–11:00, 15:00–16:00") was cut by its select at all eight widths | `AssignmentEditor.jsx` | the same script | The three choices one per line, and the chosen interviewer written out under the select, where the text wraps. The option text is unchanged | the same two logs |
| 3 | On an interview, when the campaign request and the CV failed together, each had its own Retry: the CV's Retry loaded only the CV, the other loaded the interview, the campaign and the CV again and took the open interview off the screen. A double click on any Retry sent every request twice | `InterviewPage.jsx`, `CvViewer.jsx`, `DataStates.jsx` | `recovery-f8-f11.mjs` | The campaign is a request of its own; one action retries what failed, each once, and the interview stays; `ErrorState` passes one press per failure on | `recovery/before-the-fix.txt`: 4 passed, 5 failed; `recovery/after-the-fix.txt`: 9 passed |
| 4 | On the application form a long faculty ("Mathematics and Computer Science") was cut by its read-only field at seven of eight widths, and a name at 1024 px. Reported and not fixed in Phase 02 | `ApplicationForm.jsx` | `layout-f1-f7.mjs` | The three read-only fields are text areas of one line that grow and wrap (`field-sizing: content`); a browser without it shows one line, as before | `layout/f1-f7-before-the-fix.txt`: 14 of 192; `layout/f1-f7-after-the-fix.txt`: 0 of 192 |

Also new: 27 server tests, eight browser scripts, their helper `stage.mjs`, a third CI job, and
`docs/pa6/final-demo.md`.

## 3. Results of the final run

One run on the fresh clone, in this order (`results/summary.txt`, one log per suite in `results/`).

| Suite | Kind | Result | Inherited or new |
| --- | --- | --- | --- |
| `npm run format:check`, `npm run lint` | gate | clean | inherited |
| `npm test` | gate | 13 + 11 client checks; 108 of 108 server tests | 81 inherited, 27 new |
| `npm --prefix client run build` | gate | the fresh build is the committed `client/dist` (`git status` empty) | |
| `npm run test:browser` (mock) | gate | 22 + 7 | inherited |
| `campaign-setup.mjs` | real back end | 22 of 22 | inherited |
| `main-flow.mjs` | real back end | 16 of 16 | inherited |
| `applications.mjs` | real back end | 19 of 19 | inherited |
| `review-list.mjs` | real back end | 14 of 14 | inherited |
| `review-retry.mjs` | real back end | 11 of 11 | inherited |
| `auth-session-isolation.mjs official` | real back end | 8 of 8 | inherited |
| `schedule-confirm.mjs` | real back end | 13 of 13 | new |
| `interviews-results.mjs` | real back end | 15 of 15 | new |
| `recovery-f8-f11.mjs` | real back end | 9 of 9 | new |
| `layout-f1-f7.mjs` | layout, real back end | 24 of 24 states; 192 measurements, 0 with a finding | new |
| `layout-f8-f11.mjs` | layout, real back end | 23 of 23 states; 184 measurements, 0 with a finding | new |
| `final-flow.mjs`, run 1 | real back end | 16 of 16; 15 seconds from the seed to the last check | new |
| `final-flow.mjs`, run 2, from a fresh seed | real back end | 16 of 16; 15 seconds | new |
| `auth-session-isolation.mjs shared` | diagnostic | 3 passed, 3 failed: AUTH-08b, AUTH-09b, AUTH-11b (section 11) | inherited |
| `w3c-nu.mjs` | W3C | 28 of 28 inputs without an error or a warning | new |
| 26 older suites on the PA#3 mock | mock, diagnostic | First run: one suite passed, `c10-c11-late-answers.mjs` ended on an error of its own helper and the 24 suites after it could not start (section 12). Second run, one by one: 26 suites, 421 checks passed, 0 failed (`results/old-suites-summary.txt`) | inherited |

The 224 checks that passed on the previous version pass again: 13 + 11 + 81 + 22 + 7 + 22 + 16 +
19 + 14 + 11 + 8 = 224. New in this phase: 27 server tests and 116 checks of browser scripts
(13 + 15 + 9 + 24 + 23 + 16 + 16), and the 28 inputs of the W3C checker. Both runs of
`final-flow.mjs` passed at the first attempt; no run was repeated to get a pass.

## 4. F1 to F11

Status "verified" means: seen through the screens on the real back end in the role's own browser
context, with the data read back after a reload, in the run of section 3. Screens were driven in
headless Chromium on Linux only.

| Row | Observable behaviour | Role and window | Through | After a reload | Tests | Evidence | Status | Missing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F1 Public campaign (3) | Nothing is public before the publication; afterwards a visitor reads the campaign and its four positions; Apply asks to sign in | Visitor, not signed in | UI; `GET /api/campaign` 404 then 200 | The public page shows the same campaign | `campaign-setup.mjs`, `final-flow.mjs` FINAL-01, 03 | `results/pa6-campaign-setup.txt`, `final-flow/run-1/` | verified | — |
| F2 Sign-in and roles (6) | Each role signs in through the form and reaches its own screens; a screen or an address of another role is refused; Sign out ends the session of that window | Every role, one browser context each | UI; 401 and 403 from the API | The window stays signed in as the same account | `auth-session-isolation.mjs official` (8), `interviews-results.mjs` INT-08, `schedule-confirm.mjs` SCH-13 | `results/pa6-auth-official.txt` | verified, with one browser context per person | Several accounts in one browser profile: section 11 |
| F3 Campaign (6) | Preview sends nothing; Publish Campaign publishes once; Close Applications closes; after confirmation the campaign is read-only | Executive | UI; `POST /api/campaign/publish`, `…/close-applications` | Published, then closed, then read-only | `campaign-setup.mjs`, `final-flow.mjs` FINAL-02, 07, 11, `pa6-campaign.test.js` | `final-flow/run-1/final-02-campaign-published.png` | verified | — |
| F4 Interview setup (4) | Interviewers are assigned to published positions; duration, rooms and availability are saved | Executive | UI; `PUT /api/interview-setup` | The saved setup | `campaign-setup.mjs`, `final-flow.mjs` FINAL-04, `pa6-interview-setup.test.js` | `results/pa6-campaign-setup.txt` | verified | — |
| F5 Apply (7) | Two applications of one student with a PDF CV each; invalid input is refused on its field; a second application for the same position opens the first | Applicant | UI; `POST /api/my/applications` | Both applications | `applications.mjs` (19), `final-flow.mjs` FINAL-05, `pa6-applications.test.js` | `final-flow/run-1/final-05-two-applications.png` | verified | — |
| F6 My applications (4) | The applicant sees each application with its stage: submitted, shortlisted, interview, result; never another person's | Applicant | UI; `GET /api/my/applications` | The same stages | `applications.mjs`, `interviews-results.mjs` RES-03, 05, 06, `final-flow.mjs` FINAL-12, 15 | `results/pa6-interviews-results.txt` | verified | — |
| F7 Application Review (7) | List, filters, drawer with CV and statement, internal note, Shortlist and Reject for one application at a time, export | Executive | UI; `PATCH /api/applications/:id` | Decisions and the note | `review-list.mjs` (14), `review-retry.mjs` (11), `applications.mjs`, `final-flow.mjs` FINAL-06 | `final-flow/run-1/final-06-review-drawer-shortlisted.png` | verified | — |
| F8 Draft schedule (8) | Date, window and one duration of 15, 20 or 30; First-Fit in order of submission; each row Proposed, Unassigned with its reason, or Conflict naming the other row and what they share; Edit, Resolve, + Assign Slot; a check stores nothing, Save Changes does; export of the saved draft | Executive | UI; `POST /api/schedule/generate`, `…/draft/check`, `PUT …/draft`, `GET /api/exports/schedule` | The saved draft, conflicts included | `pa6-schedule.test.js` (10), `schedule-confirm.mjs` SCH-01 to 08, `final-flow.mjs` FINAL-08, 09 | `final-flow/run-1/final-09-conflict-on-both-rows.png`, `sensitivity/server-defects.txt` S01 to S13 | verified | "No room" has no reason code of its own: section 13 |
| F9 Confirmation (6) | A summary first; refused while applications are open, an application is unreviewed, or a row is Unassigned or in Conflict, alone or together, naming the applications with a way to each; one confirmation; afterwards campaign, setup, screening and schedule are read-only and the API answers 409 with the data unchanged | Executive; then Applicant and Interviewer | UI; `POST /api/schedule/confirm`; direct requests of the Executive account | Confirmed and read-only | `pa6-confirmation.test.js` (6), `schedule-confirm.mjs` SCH-09 to 13, `final-flow.mjs` FINAL-10, 11 | `final-flow/run-1/final-10-schedule-confirmed.png` | verified | — |
| F10 Interviews and assessments (5) | Two interviewers with different interviews; each sees their own list, interview and CV; a foreign interview is refused by address and by API; one assessment per interview, after the interview has ended on the server's clock; no internal note, e-mail or phone | Two interviewers, one window each | UI; `GET /api/interviews`, `POST …/assessment`, `GET /api/applications/:id/cv` | The assessment, read-only | `pa6-interviews.test.js` (5), `interviews-results.mjs` INT-01 to 08, `final-flow.mjs` FINAL-12, 13 | `final-flow/run-1/final-13-assessment-submitted.png` | verified | — |
| F11 Results (4) | Pass or Fail per application; nothing visible to the applicant before the publication; one publication; the result on each application and one notification per application that opens it; a second applicant sees only their own | Executive, then two applicants | UI; `PUT /api/results/:id`, `POST /api/results/publish`, `GET /api/notifications` | Decisions, results, notifications | `pa6-results.test.js` (6), `interviews-results.mjs` RES-01 to 07, `final-flow.mjs` FINAL-14 to 16 | `final-flow/run-1/final-15-notifications.png` | verified | — |

## 5. The final end-to-end flow

`client/tests/pa6/final-flow.mjs`, sixteen checks, twice from a fresh seed (`final-flow/run-1/`,
`final-flow/run-2/`). `main-flow.mjs` was read first and kept as it is; the new script adds what
it leaves out: the preview, the visitor, the ids of the two applications read from the screen
(A01 and A02 in both runs, because the dataset is empty before), the internal note, a reload at
every key point, the notifications and their links, and a comparison with the back end.

- Five browser contexts: the visitor, the Executive, Student A and the two interviewers. Each
  signs in through the form.
- Every change is a press on a screen. The last check lists every change the pages sent, by the
  person whose page sent it: 15 by the Executive, 2 by Student A, 1 by each interviewer, and no
  answer with a server error.
- The conflict is made by Edit: the second interview to 09:00 in room B203 with its own
  interviewer, so only the student is in two places. First-Fit itself keeps the two apart.
- The demo clock: 12 Nov 2026 09:00 from the seed; it moves once, at the confirmation, to
  25 Nov 2026 09:00 (`DEMO_CLOCK=step`). The script says so in its output. The clock of the
  computer was not touched.
- Run sheets for the slot and the recording: `docs/pa6/final-demo.md`.

## 6. The rules of AGENTS.md, "PA6 regression rules from observed incidents"

| Rule, as written | Applied to | Test | Result |
| --- | --- | --- | --- |
| "Check changed screens at 360, 390, 768, 820, 1024, 1100, 1280 and 1440 CSS pixels." | Every screen of F1 to F11, 47 states | `layout-f1-f7.mjs`, `layout-f8-f11.mjs` | 376 measurements, 0 with a finding |
| "Verify that long department names, position titles, dates, status badges and action labels remain inside their containers." | "Communications Officer", "Nguyễn Trần Bảo Anh", "Mathematics and Computer Science", the availability of an interviewer | `textProblems()` in `stage.mjs`: a word on two lines, text wider than its box, a control that cuts its value | Defects 1, 2 and 4 found and fixed |
| "Preserve readable text. Do not hide content or reduce font sizes merely to satisfy a layout check." | The three fixes | the diffs of `components.css` | Text wraps or gets a line of its own; no size, no `overflow: hidden`, no ellipsis was added |
| "Save before-and-after evidence for the affected state." | The four states | `layout/` | Two logs and two pictures per defect |
| "When several resources on a screen fail together, one user action retries all relevant failed resources." | An interview: campaign and CV | `recovery-f8-f11.mjs` REC-04, REC-05 | Failed before the fix, pass after |
| "Preserve successful data, selected records and active filters." | The open interview; the slot editor with an unsaved change; a written assessment | REC-03, REC-04, REC-06 | pass |
| "Prevent duplicate requests while recovery is in progress." | Retry on Interview Scheduling, an interview, My interviews, Final Results, Notifications | REC-01, REC-05, REC-07 (double clicks) | Failed before the fix, pass after |
| "Verify partial failure, complete failure and recovery with an open detail panel." | The same screens | REC-01, 04, 05 (partial, marked TEST-ONLY); REC-02, 07, 08 (the server stopped); REC-03, 06 (editor and form open) | 9 of 9 |
| "Verify the resulting database state and expected records." "Preserve the symbolic-link regression check for the PA6 seed." "Run destructive seed checks only against disposable databases." | The PA6 seed, unchanged in this phase | `server/test/pa6-seed.test.js` (7, inherited, among them the run through a symbolic link); every script reads the seeded state back before its first check (`final-flow.mjs` FINAL-01) | 7 of 7; every database of the runs was a schema made and dropped by the run |

No evidence for rubric row W3.3 was made up: these are checks, with their own logs.

## 7. Layout: what was measured

Phase 02 measured 30 addresses at 9 widths, 270 measurements, 2 with a finding (the two at
360 px). This phase measures states, not addresses, at the 8 widths of AGENTS.md:
24 states of F1 to F7 and 23 states of F8 to F11, 376 measurements. Before the fixes 30 of them
had a finding (16 + 14); after them none. Each measurement looks at page overflow, headings,
labels, tap targets of 44 px, duplicate ids, broken words, text outside its box, cut selects and
read-only fields, and an open dialog wider than the screen. Keyboard and focus are checked where a
script moves through a form (`schedule-confirm.mjs` SCH-02, 04; `interviews-results.mjs` INT-05).

## 8. W3C Nu HTML Checker

`w3c/w3c-nu.txt`, with the checker's own output in `w3c/w3c-nu-raw.json`. Version 26.12.22
(`vnu.jar` of the npm package `vnu-jar`, installed outside the repository), run on this
computer: `java -jar vnu.jar --format json <files>`. Nothing was sent to a validation service.

| Input | Files | Errors | Warnings |
| --- | --- | --- | --- |
| HTML as served: `client/index.html`, `client/dist/index.html` | 2 | 0 | 0 |
| Rendered DOM of 26 screens of F1 to F11, saved with a doctype | 26 | 0 | 0 |

The checker was shown to work on a control file with three deliberate errors, which it reported.
A rendered DOM does not hold what React sets as a property, such as the value of an input.
ESLint and the layout checks are not the W3C checker and are not counted here.

## 9. Dependencies

`dependencies/`: `npm audit` at the root and in `server/` reports 0 findings. In `client/` it
reports 4, the same as in Phase 01 and Phase 02:

| Package | Severity | Runtime or development | Direct or transitive | Installed | Fix offered |
| --- | --- | --- | --- | --- | --- |
| `vite` | critical | development (dev server and build) | direct | 5.4.21, the last 5.x | 8.4.6, a major upgrade |
| `esbuild` | moderate | development | transitive, of `vite` | 0.21.5 | with `vite` 8 |
| `react-router` | high | runtime | transitive, of `react-router-dom` | 6.30.6, the last 6.x | 7.18.8, a major upgrade |
| `react-router-dom` | moderate | runtime | direct | 6.30.6 | 7.18.8, a major upgrade |

No patch inside the installed major versions exists, so nothing was changed: no `audit fix
--force`, no major upgrade, no override. The trial of Vite 6.4.6 from Phase 01
(`../phase01-f1-f4/dependencies/vite-6.4.6-trial.txt`) passed on a copy but is a major upgrade
and would not clear the finding, whose range now reaches 6.4.5 and whose fix is 8.4.6.

## 10. CI

`.github/workflows/ci.yml` keeps its two jobs unchanged and gains a third, `pa6-real-backend`:
a `postgres:17` service, Chromium, a build, then the scripts of `client/tests/pa6` one after the
other on ports 3001 and 4173, each as a step that can fail the job; no `continue-on-error`. The
`shared` diagnostic and `w3c-nu.mjs` are not in it. The file parses as YAML and every command of
the job passed here in section 3. **The hosted run of this version has not happened: it is
pending until the team pushes.** `HARNESS.md`, section 2, still describes two jobs; it was not
edited (section 13).

## 11. Sensitivity of the new tests

`sensitivity/`. On a scratch copy, one deliberate defect at a time:

- 36 defects in the scheduling, interview and results rules of the server: all 36 made at least
  one new server test fail (`server-defects.txt`).
- 8 defects in the client: 7 made a check of the script that should notice fail. One did not:
  removing one of the two guards against a second confirmation changes nothing a user can see,
  because the other guard still sends one request; with both removed the check fails
  (`client-defects.txt`, C06 and C06b).

## 12. Limits of this verification

- Not run on macOS, with Docker's PostgreSQL 17, in Safari or in Firefox. Run
  `scripts/verify-final-macos.sh` of the delivery on the Mac before the slot.
- Hosted CI for this version: pending.
- `auth-session-isolation.mjs shared`: AUTH-08b, AUTH-09b and AUTH-11b fail, as before. They ask
  for three accounts in three windows of one browser profile to survive a reload; the session is
  kept once per profile (`localStorage`), by a decision of the team that this phase had to keep.
  Looked at again: no change inside that design makes them pass. The demonstration uses one
  profile per person. `interviews-results.mjs` INT-08 adds the case of two interviewers one
  after the other in one profile, with Sign out between them: that works.
- The older suite `c10-c11-late-answers.mjs` (mock) can end with `route.continue: Route is
  already handled!` instead of its result. The cause is in the suite's helper: it removes a
  request interception while Chrome's PDF viewer is loading its own files. On the baseline it
  happened in 2 of 60 repetitions of the first scenario and in 0 of 12 whole runs; on this
  version in 6 of 60 and in 2 of 17 (`inherited-suite-race.txt`). When it happens the suite
  leaves its mock and preview running, and every suite started after it fails at once until they
  are stopped. The suite and its helper were not changed. It is not a CI gate.
- `field-sizing: content` (defect 4) is not supported by every browser; where it is not, a long
  faculty is cut as before. Chrome, used for the demonstration, supports it.
- Times of one run are all 12 Nov 2026 09:00 before the confirmation, because the demo clock does
  not tick; applications of one run are ordered by id.

## 13. Decisions that need a person

- **A reason of its own for "no room".** The contract (`docs/api/06-schedule.md`) has
  `NO_INTERVIEWER`, `NO_COMMON_TIME`, `NO_FREE_SLOT` and `NOT_GENERATED`. When every room is taken
  the row says `NO_FREE_SLOT`, "Every slot … is already taken by another interview", without
  naming the room (`pa6-schedule.test.js`, the test of the reasons). A code of its own would be a
  change of the contract; the approved behaviour was kept.
- **`HARNESS.md`, section 2** says CI has two jobs. A sentence about the third belongs there, and
  this phase was not allowed to write that file.
- **`docs/harness/PA4-engineering-rules.md`, section 6** says "Retry sends one request when the
  user presses it"; one press now sends one request for each resource that failed. The sentence
  was not edited.
- **`AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md`**: the entries for this phase are the team's to
  write, from `FINAL_AI_WORKFLOW_EVIDENCE.md` of the delivery and from their own Mac run.
- **Dependencies**: whether to move to Vite 8 and React Router 7 after the course.
