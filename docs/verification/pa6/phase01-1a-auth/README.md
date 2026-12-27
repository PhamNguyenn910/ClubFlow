# PA#6 Phase 01.1A: sign-in, roles and concurrent sessions

These files belong to PA#6. They say nothing about, and change nothing in, the PA#4 and PA#5
records in the folders beside `pa6/`.

| File | What it is |
|---|---|
| `auth-session-isolation.txt` | The unedited report of one complete run of `client/tests/pa6/auth-session-isolation.mjs` |

## The run

| | |
|---|---|
| Date | 27 December 2026, 03:02 UTC (10:02 in Ho Chi Minh City) |
| Code tested | commit `fa82d68dabccb2fb5a8767dc9a189c35074b436b`, no tracked file changed; `client/dist` as committed |
| Machine | the AI assistant's Linux container. **Not yet repeated on a team member's machine** |
| Node.js | 22.24.0 |
| PostgreSQL | **16.16**, not the 17 that CI uses, which was not available there |
| Browser | the Chromium installed by Playwright 1.63.0 |
| Data | the seed of the repository and one confirmed schedule, in a disposable schema dropped at the end |
| Command | `node client/tests/pa6/auth-session-isolation.mjs` with `DATABASE_URL` and `OUT_DIR` set |
| Exit code | 1: three assertions failed |

## Result

| Group | Passed | Failed |
|---|---|---|
| `official`: one browser context per account, what the PA#6 rubric asks of F2 | 8 of 8 | none |
| `shared`: three accounts in three windows of one browser context, a quality goal of the team | 3 of 6 | AUTH-08b, AUTH-09b, AUTH-11b |

The three failures are one behaviour of the application at this commit, seen from three sides. The
front end keeps one session per browser context (`clubflow.session` in `localStorage`,
`client/src/auth/session.js`). A window that is already open keeps its own account in memory; when
it is reloaded it reads the session stored last, which may be another account's, or none after a
Sign out in another window.

AUTH-10 passed: in every state observed, the account shown and the account of the requests were the
same one.

No application file was changed in this phase, so the three tests are expected to fail until the
team decides whether to change this behaviour.

The report contains account aliases, record ids, addresses and screen titles of the demo data. It
contains no password, token or secret.
