# PA#6 checks on the real back end

These scripts drive the built front end (`client/dist`) in Chromium against the **real Express app
on a real PostgreSQL**. They use no mock, write no token into the browser and edit no row in the
database: every change is made by pressing the app's own links, buttons and forms, each person in
a browser context of their own. A script only reads the API (GET) to compare what a screen shows
with what the server stores.

| Script                       | Starts from                                                                                  | What it covers                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `auth-session-isolation.mjs` | The default dataset with a confirmed schedule (`server/testing/schedule.js`)                 | F2: sign-in, role guards, sign-out, and what happens to each window when several accounts are signed in at the same time                                                                                                                                                                                                                                                                                                                   |
| `campaign-setup.mjs`         | The PA6 demonstration dataset (`npm run seed:pa6`)                                           | F1 to F4: nothing public before the publication, the role guards of the Executive's screens, refused publications with a message per field, rows added and removed, Save as Draft, Preview, Publish, the public page, Apply through sign-in, draft and public version apart, the interview setup (positions, spans, rooms, 15, 20 and 30 minutes), a restart of the server, a refusal by the server shown on its field, Close Applications |
| `main-flow.mjs`              | The PA6 demonstration dataset                                                                | The PA#6 main flow, once: publish, two applications of one student, review, closing, Generate Draft, the same-applicant conflict seen and resolved, confirmation, read-only afterwards, both interviewers' assessments, Pass and Fail, publication, the student's results and notifications, a restart of the server                                                                                                                       |
| `applications.mjs`           | The PA6 demonstration dataset                                                                | F5, F6 and F7: every kind of CV and statement a person may try in the form, two applications of one student with a CV each (their file names in Vietnamese), the same position again, statistics, search and filters, the drawer, the note, Shortlist and Reject on one application only, what each role may see, another account in the same window, a restart of the server, and a campaign that closes while a form is open             |
| `review-list.mjs`            | The default dataset and eight more applications, sent through the API before the first check | F7: four pages in every order without a gap or a repeat, filters, search and page size from the last page, the drawer opened from a page, by the keyboard too, a page emptied by a decision, Export CSV against the API; and the layout of the F5 to F7 screens at eight widths from 360 to 1440 px with the longest values the form accepts                                                                                               |
| `review-retry.mjs`           | The default dataset (`npm run seed`)                                                         | F7, the feedback on PA#3 about two Retry buttons: the server is stopped and started again under Application Review, and one press of Retry loads everything that had failed (campaign, list, open application), once each; one request failing, recovering or late on its own; leaving the screen meanwhile. Its checks named TEST-ONLY make one request fail or wait inside the browser                                                   |

The scripts added for the final phase, F8 to F11 and the whole flow. They start from the PA6
demonstration dataset; `stage.mjs` is their helper.

| Script | What it covers |
| --- | --- |
| `schedule-confirm.mjs` | F8 and F9 on the screens: the generation form, every row with its status, reason or overlap, Edit, Resolve, + Assign Slot, Save Changes, Export CSV, the blockers of the confirmation, the one confirmation, the read-only state, a stale window, and what the API refuses afterwards |
| `interviews-results.mjs` | F10 and F11 on the screens: two interviewers in windows of their own, a foreign interview by its address and through the API, the CV, the one assessment, Pass and Fail, nothing visible before the publication, the one publication, results and notifications of two students |
| `recovery-f8-f11.mjs` | AGENTS.md, "Recovery from partial API failures", on Interview Scheduling, an interview, Final Results, My interviews and Notifications: one Retry for everything that failed, no request twice, the open editor and typed text kept |
| `layout-f1-f7.mjs`, `layout-f8-f11.mjs` | AGENTS.md, "Responsive layouts and text integrity": 24 and 23 states at 360, 390, 768, 820, 1024, 1100, 1280 and 1440 px; page overflow, headings, labels, tap targets, broken words, text outside its box, cut controls |
| `final-flow.mjs` | The final end-to-end flow, F1 to F11, through the screens only, with a reload at every key point and a comparison with the back end at the end |
| `w3c-nu.mjs` | The W3C Nu HTML Checker, run on this computer, on `client/index.html`, `client/dist/index.html` and 26 rendered screens. Needs `VNU_JAR` or `VNU_CMD`; without a checker it ends `BLOCKED` |

`stage.mjs` keeps two ways of changing data apart. `person()` and `signedIn()` give a browser
context per person, signed in through the login form: what happens there is what a user does.
`send()`, `done()`, `applyAs()` and `prepare()` send real HTTP requests to the real server with
the token a demo account gets from `POST /api/auth/login`; the scripts use them to prepare the
starting point of a case that is not the main flow, and to ask the API directly what it refuses.
No answer is mocked and the database is never written to directly. A check that cuts a single
request in the browser, to produce a partial failure, says `TEST-ONLY` in its name.
`final-flow.mjs` uses neither: every change in it is a press on the screen.

`real-backend.mjs` is the helper of all but the first. It prepares the environment with the two
commands a person uses before the demonstration, `node server/src/db/seed-pa6.js`
(`npm run seed:pa6`) and `node server/src/start.js` (`npm start`), in a schema of its own with a
random name, and drops that schema at the end. Its `restart()` stops the server process and starts
a new one on the same database, without seeding; `goDown()` and `comeBack()` are the two halves
of it, for what a screen does while the server is away. `dataset: 'default'` seeds the default
dataset (`node server/src/db/seed.js`) instead, for the checks that need more applications than the
main flow creates.

The groups of `auth-session-isolation.mjs`:

| Group      | Tests                                                     | What it stands for                                                                                                                                                                                                                                                 |
| ---------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `official` | AUTH-01 to AUTH-07, AUTH-11a                              | What the PA#6 rubric asks of F2: each role in its own signed-in window, one browser context per account                                                                                                                                                            |
| `shared`   | AUTH-08a, AUTH-08b, AUTH-09a, AUTH-09b, AUTH-10, AUTH-11b | A quality goal of the team, not a line of the rubric: three accounts in three windows of one browser context. AUTH-08b, AUTH-09b and AUTH-11b fail at this commit: the session is kept once per browser profile (`client/src/auth/session.js`), a known limitation |

## Run

Node.js 22, a PostgreSQL server, ports 3001 and 4173 free. From the repository root:

```sh
npm ci --ignore-scripts
npm ci --prefix server --ignore-scripts
npm ci --prefix client --ignore-scripts
npx playwright install chromium

export DATABASE_URL=postgresql://postgres@localhost:5432/clubflow_test
node client/tests/pa6/campaign-setup.mjs
node client/tests/pa6/main-flow.mjs
node client/tests/pa6/applications.mjs
node client/tests/pa6/review-list.mjs
node client/tests/pa6/review-retry.mjs
node client/tests/pa6/schedule-confirm.mjs
node client/tests/pa6/interviews-results.mjs
node client/tests/pa6/recovery-f8-f11.mjs
node client/tests/pa6/layout-f1-f7.mjs
node client/tests/pa6/layout-f8-f11.mjs
node client/tests/pa6/final-flow.mjs
node client/tests/pa6/auth-session-isolation.mjs official
node client/tests/pa6/auth-session-isolation.mjs shared
VNU_JAR=/path/to/vnu.jar node client/tests/pa6/w3c-nu.mjs
```

The scripts run one after the other: each uses ports 3001 and 4173. The job `pa6-real-backend`
of `.github/workflows/ci.yml` runs all of them except the `shared` group and `w3c-nu.mjs`.

`DATABASE_URL` names a database made for tests. No script runs `npm run seed` or touches the
tables of that database: each works in a schema it creates and drops. `auth-session-isolation.mjs`
without an argument runs both groups.

`APP_URL` tests an app that is already running (it must send `/api` to port 3001), and `OUT_DIR`
saves the report, as for the checks in `client/tests/browser/`. After a change in `client/src/`,
build first (`npm --prefix client run build`): the scripts serve `client/dist`.

## Read the result

| Exit code | Meaning                                                                                                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0         | Every check passed                                                                                                                                                                      |
| 1         | An assertion failed: a statement about the product                                                                                                                                      |
| 2         | `BLOCKED`: the environment is not ready (dependencies, database, browser, a busy port), or the run was interrupted (Ctrl+C may also end it with 130). Nothing is said about the product |

The checks are about what a person sees and what the server answers. They do not say where the
front end keeps its session. The `INFO` line of `auth-session-isolation.mjs` is an observation, not
a test.

The server gate keeps the same story without a browser: `server/test/pa6-seed.test.js`,
`pa6-campaign.test.js`, `pa6-interview-setup.test.js` and `pa6-main-flow.test.js` run in
`npm test` and in CI. The browser scripts of this folder are not part of `npm test`,
`npm run test:browser` or CI.
