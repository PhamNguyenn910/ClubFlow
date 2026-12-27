# PA#6 Phase 01: F1–F4, the demonstration dataset and the main flow on the real back end

These files belong to PA#6. They say nothing about, and change nothing in, the PA#4 and PA#5
records in the folders beside `pa6/`. The logs are the unedited output of the commands; the paths
in them are those of the machine that ran them.

## What was tested

|                          |                                                                                                                                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Date                     | 27 December 2026; the final run 05:14–05:17 UTC (12:14–12:17 in Ho Chi Minh City)                                                                                                                                                                        |
| Code                     | commit `197cd295de320feefdbc87353bfe1105f1927f8a` of `pa6/final`, plus the files of this phase: the PA6 seed (`server/src/db/seed-pa6.js`, `server/src/fixtures/pa6-demo.json`, the script `seed:pa6`), its tests, the tests named below and `docs/pa6/` |
| Application code changed | **None.** No file of `client/src`, and no file of `server/src` other than the two new seed files, was changed: the review found no defect in F1–F4. `client/dist` is the committed build; a rebuild gives the same files                                 |
| Machine                  | the AI assistant's Linux container. **Not yet repeated on a team member's machine**                                                                                                                                                                      |
| Node.js, npm             | 22.24.0, 10.9.9                                                                                                                                                                                                                                          |
| PostgreSQL               | **16.16**, not the 17 that CI and the team use, which was not available there                                                                                                                                                                            |
| Browser                  | the headless Chromium installed by Playwright 1.63.0. No other browser                                                                                                                                                                                   |
| Data                     | every test and check creates its own schema in a test database and drops it at the end                                                                                                                                                                   |

## Result of the final run

"Real" means the Express app of `server/src` on PostgreSQL. "Mock" means `mock/server.mjs`, the
stand-in back end that the older browser suites use; a mock result is no evidence for the real one.

| Check                                    | Command                                                     | Back end | Client           | Passed                                      | Failed                          | Log                                             |
| ---------------------------------------- | ----------------------------------------------------------- | -------- | ---------------- | ------------------------------------------- | ------------------------------- | ----------------------------------------------- |
| Format                                   | `npm run format:check`                                      | –        | source           | clean                                       | –                               | `gates/format-check.txt`                        |
| Lint                                     | `npm run lint`                                              | –        | source           | clean, 0 warnings                           | –                               | `gates/lint.txt`                                |
| Slot and setup checks                    | `npm test`, first two parts                                 | –        | source functions | 13 and 11                                   | 0                               | `gates/npm-test.txt`                            |
| Server tests                             | `npm test`, third part                                      | real     | –                | 68 (49 as before and 19 new)                | 0                               | `gates/npm-test.txt`                            |
| Client build                             | `npm --prefix client run build`                             | –        | –                | built; equal to the committed `client/dist` | –                               | `gates/client-build.txt`                        |
| Browser regression of CI                 | `npm run test:browser`                                      | mock     | `client/dist`    | 22 and 7                                    | 0                               | `gates/test-browser-mock.txt`                   |
| F1–F4 through the screens                | `node client/tests/pa6/campaign-setup.mjs`                  | real     | `client/dist`    | 22                                          | 0                               | `campaign-and-setup/browser-campaign-setup.txt` |
| Main flow through the screens            | `node client/tests/pa6/main-flow.mjs`                       | real     | `client/dist`    | 16                                          | 0                               | `integration/browser-main-flow.txt`             |
| Sign-in, one browser context per account | `node client/tests/pa6/auth-session-isolation.mjs official` | real     | `client/dist`    | 8                                           | 0                               | `integration/browser-auth-official.txt`         |
| Sign-in, three accounts in one context   | `node client/tests/pa6/auth-session-isolation.mjs shared`   | real     | `client/dist`    | 3                                           | 3: AUTH-08b, AUTH-09b, AUTH-11b | `integration/browser-auth-shared.txt`           |

The three failures are the known behaviour recorded in `../phase01-1a-auth/README.md`: one browser
context holds one session. The team decided to keep it and to give each role a browser profile or
window group of its own; nothing was changed to make these three pass, and no assertion was removed.

In the browser runs no request left localhost, and the browser reported no console error or page
error. The answers that were not 2xx are listed in each log: they are the refusals the run asked for.

## What the new tests cover

| File                                      | Tests     | Covers                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `server/test/pa6-seed.test.js`            | 7         | The starting state of the PA6 dataset; the reset is repeatable and removes only its own CV files; refusal on another dataset; the command and its exit codes, also through a symbolic link; the notes about the clock; the default seed still gives nine applications and thirteen accounts                                      |
| `server/test/pa6-campaign.test.js`        | 7         | F1, F3: the draft is private until the first publication; Save as Draft never changes the public campaign; every refusal with its field and message; one slot duration of 15, 20 or 30 minutes must fit every window; only the Executive; Close Applications; the locks after the first application; persistence after a restart |
| `server/test/pa6-interview-setup.test.js` | 3         | F4: positions only after the publication, one interviewer with two positions, invalid setups by field, the durations 15, 20 and 30 as the schedule reads them, persistence after a restart                                                                                                                                       |
| `server/test/pa6-main-flow.test.js`       | 2         | The PA#6 flow by HTTP from the PA6 dataset, from the first publication to the published results; and the fixed clock, which does not let the interviews end                                                                                                                                                                      |
| `client/tests/pa6/campaign-setup.mjs`     | 22 checks | F1–F4 through the screens, three signed-in windows and a visitor, with a server restart in the middle                                                                                                                                                                                                                            |
| `client/tests/pa6/main-flow.mjs`          | 16 checks | The flow of `docs/pa6/demo-environment.md`, section 6, through the screens: four people in four browser contexts, every change sent by a page                                                                                                                                                                                    |

The browser checks read the database through the API only (`GET`); they never write to it beside the
screens, never set React state and never put a token into storage. They start the real server as a
process (`node server/src/start.js`) and seed it with the PA6 command.

## The order of the work

Code was written in two places, and in both the test came first.

| Step                                                                                                                | Log                                            | Result                                                          |
| ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| Tests of the PA6 seed, before the seed existed                                                                      | `demo-seed/01-seed-tests-before-the-seed.txt`  | 6 of 6 fail: `ERR_MODULE_NOT_FOUND`, `seed-pa6.js`              |
| The same tests with the seed                                                                                        | `demo-seed/02-seed-tests-with-the-seed.txt`    | 6 of 6 pass                                                     |
| A seventh test, after a run showed the command doing nothing when the repository is reached through a symbolic link | `demo-seed/03-symlink-test-before-the-fix.txt` | 6 pass, 1 fails: "the command ended without saying what it did" |
| The same seven tests after the fix in `seed-pa6.js`                                                                 | `demo-seed/04-symlink-test-after-the-fix.txt`  | 7 of 7 pass                                                     |

The tests of the campaign, the interview setup and the main flow were written against the
implementation that already existed, and it passed them. They are therefore **not** a record of a
failing test followed by a fix, and nothing here claims that. What shows that they can fail is the
next section.

## Can these tests fail?

Each line of `sensitivity/` is one deliberate defect put into a copy of the code outside the
repository, the tests run against it, and the copy thrown away. Nothing of it is in the delivery.

| Log                              | Defects tried                                              | Caught |
| -------------------------------- | ---------------------------------------------------------- | ------ |
| `sensitivity/server-tests.txt`   | 16 in `server/src` (M1–M16)                                | 16     |
| `sensitivity/browser-checks.txt` | 5: two in the server, three in the client, rebuilt (B1–B5) | 5      |

M5 was missed at first: the test still passed with blank text accepted, because another rule
refused the same request. The refusal cases then got an assertion on the message, and M5 was
caught. These runs were made before the seventh seed test was added; the tests they exercise did
not change afterwards.

## Limits of this evidence

- One machine, Linux, PostgreSQL 16.16, headless Chromium. **Not verified**: macOS, PostgreSQL 17,
  Safari, Firefox, a phone. The commands to repeat it are below.
- The Docker commands of `docs/pa6/demo-environment.md` were **not run**: the container has no
  Docker. The seed and start commands of that document were run there against a local PostgreSQL.
- Of the browser suites in `client/tests/browser/`, only the two that `npm run test:browser` runs
  were repeated. The others use the mock and `client/dist`, and neither changed.
- Nothing waits in real time: the 24-hour life of a token was not tested.
- With `DEMO_NOW` set the clock does not tick, so both applications of one student get the same
  `submittedAt`; the application number orders them.
- `dependencies/` is a review, not a fix: see `dependencies/README.md`.

## To repeat it

A PostgreSQL database that may be emptied, named in `DATABASE_URL`, and Node.js 22. The test
database must not be the one of the demonstration.

```sh
npm ci --ignore-scripts
npm ci --prefix server --ignore-scripts
npm ci --prefix client --ignore-scripts
npx playwright install chromium

npm run format:check
npm run lint
npm test
npm --prefix client run build
npm run test:browser
node client/tests/pa6/campaign-setup.mjs
node client/tests/pa6/main-flow.mjs
node client/tests/pa6/auth-session-isolation.mjs official
```

`npm test` needs `JWT_SECRET` as well as `DATABASE_URL` (from `server/.env` or the shell). The three
`client/tests/pa6` commands need `DATABASE_URL` only and ports 3001 and 4173 free; they end with
exit code 2 and the word BLOCKED when the database or a port is not available.
