# Phase 04 (C3 Manage campaign, C4 Interview setup): outputs of the checks

Outputs of checks that were run on 30 November 2026, after the last change to `client/`.
**They were produced by the AI assistant in its own Linux environment, not on a team member's
machine.** Before the team relies on them or cites them, a member repeats the checks locally.
The outputs are unedited, with one exception: in `build.txt` the path of the temporary folder of
the second build is written as `<temporary folder>`.

The browser checks drove Google Chrome for Testing 153 with Playwright 1.63.0, with every address
except `localhost` blocked, against the real mock and the built app behind `npx vite preview`.
The C3 and C4 scripts are in `client/tests/browser/` (optional tools; Playwright is not in
`client/package.json`). The C1 and C2 regression scripts are the ones of Phase 03, kept in the
assistant's environment and not in this repository.

| File | What was run | Result |
|---|---|---|
| `build.txt` | `npm ci`, `npm run build` in `client/` (Node 22.23.5), and the same source built with Node 18.20.8 | Build succeeds; the two builds are byte-identical. |
| `browser-c3-c4-default.txt` | `client/tests/browser/c3-c4-default.mjs`: default fixture, both screens | 28 passed, 0 failed. |
| `browser-c3-c4-clean.txt` | `client/tests/browser/c3-c4-clean.mjs`: `MOCK_FIXTURE=clean`, a campaign created from nothing | 15 passed, 0 failed. |
| `browser-c3-c4-readonly.txt` | `client/tests/browser/c3-c4-readonly.mjs`: after the schedule was confirmed through the API; after applications closed by the calendar (`DEMO_NOW`) | 8 passed, 0 failed. |
| `browser-c3-c4-modes.txt` | `client/tests/browser/c3-c4-modes.mjs`: `MOCK_MODE=slow`, `error`, `empty` | 14 passed, 0 failed. |
| `browser-regression-c1-c2-flow.txt` | The Phase 03 check of C1, C2, routing and the stored session, with one check moved to a route that is still a placeholder and one added for Manage campaign | 33 passed, 0 failed. |
| `browser-regression-c1-c2-modes.txt` | The Phase 03 check of the four modes on the public campaign and sign-in | 13 passed, 0 failed. |
| `browser-regression-c1-c2-states.txt` | The Phase 03 check of the campaign screen in its other application states | 3 passed, 0 failed. |
| `browser-regression-c1-c2-semantic.txt` | The Phase 03 measurements of 11 screens at 360, 768 and 1280 px | 37 passed, 0 failed. |
| `browser-dev-server.txt` | Both new screens under `npm run dev` (React StrictMode), reading the console for React warnings | 4 passed, 0 failed. |
| `w3c-nu-rendered-html.txt` | The W3C Nu HTML Checker (`vnu.jar` 26.11.28, run locally) on the rendered HTML of 31 screens and states, 16 of them of C3 and C4 | 0 errors, 0 warnings. |
| `api-client-check.txt` | `node client/tests/api-client.check.mjs` against a freshly started mock | 18 passed, 0 failed. |
| `contract-check-regression.txt` | `node tools/contract-check.mjs` on a freshly started mock, and `diff -r` of `docs/api/`, `mock/` and the checker against the approved Phase 03 package | 124/124, exit code 0; identical. |
| `screenshots/` | Eight full-page screenshots taken during the C3 and C4 checks, at the width in the file name | — |

Three checks are named `TEST-ONLY`. They replace one answer of the API inside the browser
(`page.route`) to show the screen an answer that cannot be reached through the screens of this
phase; `client/tests/browser/README.md` lists them. Everything else ran against the mock as it is.

In the regression outputs, "browser console errors" lists the lines Chrome itself prints when a
request is answered 401, 404 or 500. Those answers are what the checks provoke on purpose. The
C3 and C4 scripts leave those lines out of their count and report page errors and other console
errors only: there were none.

The Nu checker ran as the released `vnu.jar` on this machine, not through validator.w3.org,
which the environment cannot reach. It is the same checker.
