# PA#6 Phase 02: F5 Apply, F6 My applications, F7 Application Review

These files belong to PA#6. They say nothing about, and change nothing in, the records in the
folders beside this one. The logs are the unedited output of the commands; the paths in them are
those of the machine that ran them. The pictures are screenshots of the running app with the
synthetic data of the repository, cut to the part they are about and made smaller.

## What was tested

|                          |                                                                                                                                                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Date                     | 27 December 2026                                                                                                                                                                                                                                            |
| Starting point           | the source delivered at the end of Phase 01 (`FINAL_SOURCE` of `ClubFlow_PA6_Phase01_Implementation.zip`), that is commit `197cd295de320feefdbc87353bfe1105f1927f8a` of `pa6/final` and the seven packages of Phase 01                                      |
| Application code changed | `server/src/uploads.js`; `client/src/pages/ApplicationReviewPage.jsx`, `pages/review/ReviewDrawer.jsx`, `pages/ApplyPage.jsx`, `pages/apply/ApplicationForm.jsx`, `utils/dates.js`, `styles/components.css`; `client/dist` rebuilt with every client change |
| Not changed              | the API contract, the schema, both seeds and their fixtures, every test and browser suite that existed, the mock, sign-in and session storage, scheduling, assessments, results, CI, every dependency                                                       |
| Machine                  | the AI assistant's Linux container. **Not yet repeated on a team member's machine**                                                                                                                                                                         |
| Node.js, npm             | 22.24.0, 10.9.9                                                                                                                                                                                                                                             |
| PostgreSQL               | **16.16**, not the 17 that CI and the team use, which was not available there                                                                                                                                                                               |
| Browser                  | Chromium of Playwright 1.63.0, headless; Google Chrome, headless, for the older suites, some of which look for the PDF viewer that the first one does not have                                                                                              |
| Data                     | every test and check creates its own schema in a test database and drops it at the end                                                                                                                                                                      |

## Defects found, and what shows each one

All of them were in the product before this phase. Each was reproduced by a check first; the same
check passes after the change.

| Defect                                                                                                                                                                                                                                                                                                                 | Before                                                                                                              | After                                                                                 | Pictures                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Two Retry buttons on Application Review** (the feedback on PA#3). After an outage the campaign and the list each had a Retry that loaded only itself; with an application open there were three                                                                                                                      | `retry/01-checks-before-the-fix.txt`: 3 passed, 8 failed                                                            | `retry/02-checks-after-the-fix.txt`: 11 passed                                        | `retry/before.png`, `after.png`, and the two `-with-the-drawer` |
| **The name of a CV in Vietnamese was broken** on the real back end, for the student, for the Executive and as the name of the download                                                                                                                                                                                 | `cv-name/01-test-before-the-fix.txt`: 1 failed                                                                      | `cv-name/02-test-after-the-fix.txt`: 1 passed                                         | `cv-name/before.png`, `after.png`                               |
| **A form refused because the campaign had closed still said "Applications open"** at the top of the page, and showed the time of the closing as `2026-11-12T09:00:00+07:00`                                                                                                                                            | `campaign-closes/01-checks-before-the-fix.txt`: 18 passed, 1 failed (CLOSED-01)                                     | `campaign-closes/02-checks-after-the-fix.txt`: 19 passed                              | `campaign-closes/before.png`, `after.png`                       |
| **A row of the application list was too narrow for its facts** where the list is 720 to 860 px wide (a 768 px tablet, a 1100 px window): "Communications Officer" broke inside the word, the time of the submission left its column. At 1280 px the order "Submitted, newest first" lost its last letter in its select | `layout/01-rows-before-the-fix.txt`: 12 passed, 2 failed; `layout/03-order-before-the-fix.txt`: 13 passed, 1 failed | `layout/02-rows-after-the-fix.txt` and `layout/04-order-after-the-fix.txt`: 14 passed | `layout/before-768.png`, `after-768.png`                        |

Everything else that was looked at in F5, F6 and F7 worked as the contract says, and was left as
it is. The tests written for it passed the first time against the existing code; they are
regression tests, and nothing here claims that they once failed. What shows that they can fail is
the section "Can these tests fail?".

## Result of the final run

"Real" means the Express app of `server/src` on PostgreSQL. "Mock" means `mock/server.mjs`, the
stand-in back end of the older browser suites; a mock result is no evidence for the real one.

| Check                                    | Command                                                     | Back end                          | Passed                                      | Failed                          | Log                           |
| ---------------------------------------- | ----------------------------------------------------------- | --------------------------------- | ------------------------------------------- | ------------------------------- | ----------------------------- |
| Format                                   | `npm run format:check`                                      | –                                 | clean                                       | –                               | `gates/format-check.txt`      |
| Lint                                     | `npm run lint`                                              | –                                 | clean, 0 warnings                           | –                               | `gates/lint.txt`              |
| Client slot and setup checks             | `npm test`, first two parts                                 | –                                 | 13 and 11                                   | 0                               | `gates/npm-test.txt`          |
| Server tests                             | `npm test`, third part                                      | real                              | 81 (68 as before and 13 new)                | 0                               | `gates/npm-test.txt`          |
| Client build                             | `npm --prefix client run build`                             | –                                 | built; equal to the committed `client/dist` | –                               | `gates/client-build.txt`      |
| Browser regression of CI                 | `npm run test:browser`                                      | mock                              | 22 and 7                                    | 0                               | `gates/test-browser-mock.txt` |
| F1 to F4 through the screens             | `node client/tests/pa6/campaign-setup.mjs`                  | real                              | 22                                          | 0                               | `browser/campaign-setup.txt`  |
| Main flow through the screens            | `node client/tests/pa6/main-flow.mjs`                       | real                              | 16                                          | 0                               | `browser/main-flow.txt`       |
| F5 to F7 through the screens             | `node client/tests/pa6/applications.mjs`                    | real                              | 19                                          | 0                               | `browser/applications.txt`    |
| List, export and layout                  | `node client/tests/pa6/review-list.mjs`                     | real                              | 14                                          | 0                               | `browser/review-list.txt`     |
| Retry                                    | `node client/tests/pa6/review-retry.mjs`                    | real, and six controlled failures | 11                                          | 0                               | `browser/review-retry.txt`    |
| Sign-in, one browser context per account | `node client/tests/pa6/auth-session-isolation.mjs official` | real                              | 8                                           | 0                               | `browser/auth-official.txt`   |
| Sign-in, three accounts in one context   | `node client/tests/pa6/auth-session-isolation.mjs shared`   | real                              | 3                                           | 3: AUTH-08b, AUTH-09b, AUTH-11b | `browser/auth-shared.txt`     |
| The 26 older suites                      | `node client/tests/browser/<name>.mjs`                      | mock                              | 421                                         | 0                               | `browser/older-suites.txt`    |

**The first final run had one more failure**, kept in
`browser/applications-first-final-run-one-failure.txt`: REVIEW-02 read the focus before the app had
moved it to the row. Measured apart, the focus came back in 240 of 240 closings within 23 ms, on
this build and on the one before it, so the check was wrong and not the screen. The new checks now
wait for the focus, and still fail when it does not come (defect B13). The table is the run after
that change; the older suites are from the run before it, on the same application files.

The three failures of the shared browser context are the known behaviour recorded in
`../phase01-1a-auth/README.md`. The team decided to keep it; nothing was changed for them and no
assertion was removed.

## What the new tests cover

| File                                   | Tests     | Covers                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `server/test/pa6-applications.test.js` | 8         | F5, F6 by HTTP from the PA6 dataset: the name of a CV; its size and content, with no row, file or number left by a refusal; words counted alike by the form and the server; the windows, and that First-Fit schedules by them; identity from the account; a burst of submissions; a late submission; one student's two applications apart up to the result; another student's access |
| `server/test/pa6-review.test.js`       | 5         | F7 by HTTP from the default dataset with nine more applications: every page of every order and filter, eighteen applications of which nine share one instant; the search; the statistics under decisions; one screening record per decision; the export                                                                                                                              |
| `client/tests/pa6/applications.mjs`    | 19 checks | F5 to F7 through the screens from the PA6 dataset: scenario B (one application shortlisted, one rejected, only the first scheduled), scenario C (the campaign closes while a form is open), scenario F (restart: applications, CVs, note, decision), and the first half of the main flow in detail                                                                                   |
| `client/tests/pa6/review-list.mjs`     | 14 checks | scenario E: seventeen applications on four pages, filters, orders, search, the drawer, a page emptied by a decision, Export CSV; the layout of five screens at eight widths                                                                                                                                                                                                          |
| `client/tests/pa6/review-retry.mjs`    | 11 checks | scenario D: the server stopped and started again under Application Review                                                                                                                                                                                                                                                                                                            |

Scenario A, the whole main flow, is `client/tests/pa6/main-flow.mjs` of Phase 01, unchanged.

### Real failures and controlled ones

`review-retry.mjs` checks five things with a **real outage**: the Express process is stopped and
started again and nothing is intercepted (RETRY-01, 02, 03 twice, 04). The six checks named
TEST-ONLY need one of two requests to fail, or an answer to be late, which an outage cannot give:
they answer that request with a 500, or hold it back, inside the browser (`page.route`). They say
something about the front end only. No failure was put into the code of the application.

## Can these tests fail?

Each line of `sensitivity/` is one deliberate defect put into a copy of the code outside the
repository, the tests run against it, and the copy thrown away. Nothing of it is in the delivery.

| Log                              | Defects tried                                        | Caught |
| -------------------------------- | ---------------------------------------------------- | ------ |
| `sensitivity/server-tests.txt`   | 25 in `server/src` (M1 to M25)                       | 25     |
| `sensitivity/browser-checks.txt` | 13: eleven in the client, rebuilt, two in the server | 13     |

A first version of B8 was not caught because it changed nothing a person can see: another guard
does the same work. The log keeps it, and the version with both guards removed, which was caught.
A 26th server defect could not be applied, because the text it was to replace is not in the file;
it is not counted.

## The other screens

`all-screens.txt`: thirty addresses of F1 to F11, before and after the confirmation of the
schedule, at nine widths from 360 to 1440 px, looked at with the same measure as the layout checks.
268 of 270 have nothing to report. The two others are for the phase of F8 and F11: at 360 px, on
Interview Scheduling and on Final Results once the schedule is confirmed, "Communications" breaks
inside the word. They were not changed here.

## Limits of this evidence

- One machine, Linux, PostgreSQL 16.16, Chromium. **Not verified**: macOS, PostgreSQL 17, Safari,
  Firefox, a phone in the hand, a screen reader. The W3C validator was not run.
- The embedded PDF viewer belongs to the browser. The checks compare the bytes of the CV a screen
  offers with the bytes that were sent; whether the pages of the PDF are drawn was looked at in
  Chrome only. Where a browser has no viewer the screen offers Download CV and a new tab.
- A Chromium on Linux without a UTF-8 locale saves every file with a Vietnamese name as
  "download". `applications.mjs` sets a locale there for its own browser. This is the container,
  not the product.
- `DEMO_NOW` stops the clock, so applications sent in one run share their `submittedAt`. The lists
  order them by id, which the tests check; the clock was not changed.
- A CV stored before the name was fixed keeps the broken name. The PA6 dataset has none.

## To repeat it

Node.js 22 and a PostgreSQL database that may be emptied, not the one of the demonstration.

```sh
npm ci --ignore-scripts
npm ci --prefix server --ignore-scripts
npm ci --prefix client --ignore-scripts
npx playwright install chromium

export DATABASE_URL=postgresql://postgres@127.0.0.1:5435/clubflow_pa6_test
export JWT_SECRET=$(openssl rand -hex 32)
npm run format:check
npm run lint
npm test
npm --prefix client run build
npm run test:browser
node client/tests/pa6/campaign-setup.mjs
node client/tests/pa6/main-flow.mjs
node client/tests/pa6/applications.mjs
node client/tests/pa6/review-list.mjs
node client/tests/pa6/review-retry.mjs
node client/tests/pa6/auth-session-isolation.mjs official
```

The browser scripts use the ports 3001 and 4173: one at a time. An older suite runs with
`node client/tests/browser/<name>.mjs`; those that look for the PDF viewer need an installed Chrome
named in `CHROME_PATH` (`client/tests/browser/README.md`).
