# PA#6 checks: sign-in, roles and concurrent sessions (F2)

`auth-session-isolation.mjs` drives the built front end (`client/dist`) in Chromium against the
**real Express app on a real PostgreSQL**. It uses no mock and writes no token into the browser.

It serves `server/src` itself on port 3001, in a schema of its own with a random name
(`server/testing/fixture.js`, the fixture of the server tests), and drops that schema at the end.
It never runs `npm run seed` and never touches the tables of the database it is given; still, give
it a database made for tests.

| Group      | Tests                                                     | What it stands for                                                                                           |
| ---------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `official` | AUTH-01 to AUTH-07, AUTH-11a                              | What the PA#6 rubric asks of F2: each role in its own signed-in window, one browser context per account      |
| `shared`   | AUTH-08a, AUTH-08b, AUTH-09a, AUTH-09b, AUTH-10, AUTH-11b | A quality goal of the team, not a line of the rubric: three accounts in three windows of one browser context |

## Run

Node.js 22, a PostgreSQL server, ports 3001 and 4173 free. From the repository root:

```sh
npm ci --ignore-scripts
npm ci --prefix server --ignore-scripts
npm ci --prefix client --ignore-scripts
npx playwright install chromium

export DATABASE_URL=postgresql://postgres@localhost:5432/clubflow_test
node client/tests/pa6/auth-session-isolation.mjs
node client/tests/pa6/auth-session-isolation.mjs official
node client/tests/pa6/auth-session-isolation.mjs shared
```

`DATABASE_URL` names a database made for tests. Without an argument both groups run; with one, only
that group.

`APP_URL` tests an app that is already running (it must send `/api` to port 3001), and `OUT_DIR`
saves the report, as for the checks in `client/tests/browser/`.

## Read the result

| Exit code | Meaning                                                                                                                                                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0         | Every test passed                                                                                                                                                                       |
| 1         | An assertion failed: a statement about the product                                                                                                                                      |
| 2         | `BLOCKED`: the environment is not ready (dependencies, database, browser, a busy port), or the run was interrupted (Ctrl+C may also end it with 130). Nothing is said about the product |

The assertions are about the account a window shows, the records on it and the account the server
takes its requests for. They do not say where the front end keeps its session. The `INFO` line is
an observation, not a test.

This script is not part of `npm test`, `npm run test:browser` or CI.
