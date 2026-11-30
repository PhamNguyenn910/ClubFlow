# Phase 06 (C8 and C9, and three corrections to C5–C7): outputs of the checks

Outputs of checks that were run on 30 November 2026, after the last change to `client/`.
**They were produced by the AI assistant in its own Linux environment, not on a team member's
machine.** Before the team relies on them or cites them, a member repeats the checks locally.
The outputs are unedited, with two exceptions: in `build.txt` the path of the temporary folder of
the builds is written as `<temporary folder>`, and its *npm ci* section is the complete output of
a second `npm ci` in the same folder, run only to record the lines the first run's shortened log
had left out.

The browser checks drove Google Chrome for Testing 153 with Playwright 1.63.0, against the real
mock and the built app behind `npx vite preview`. Every network request to an address other than
`localhost` was blocked; the browser's own PDF viewer (a `chrome-extension:` page) was let through,
because it is not the network. The scripts named `c3-…` to `c9-…` are in `client/tests/browser/`
(optional tools; Playwright is not in `client/package.json`). The C1 and C2 regression scripts are
the ones of Phase 03, kept in the assistant's environment and not in this repository.

| File | What was run | Result |
|---|---|---|
| `build.txt` | `npm ci`, `npm run build` in a copy of `client/` without `node_modules` and `dist` (Node 22.23.5), and the same source built with Node 18.20.8 | Build succeeds; both builds are byte-identical to `client/dist` of this package. `npm ci` reports audit advisories for pinned versions (see below). |
| `setup-risks-check.txt` | `node client/tests/setup-risks.check.mjs` (no server) | 11 passed, 0 failed. |
| `api-client-check.txt` | `node client/tests/api-client.check.mjs` against a freshly started mock | 18 passed, 0 failed. |
| `contract-check-regression.txt` | `node tools/contract-check.mjs` on a mock started again for it, and `diff -r` of `docs/api/`, `mock/` and `tools/` against the approved Phase 05 package | 124/124 examples, 31/31 endpoints, exit code 0; the frozen paths are identical. |
| `browser-c8-schedule.txt` | `c8-schedule.mjs`: the seeded draft, generating through the screens, the slot editor, conflicts, a refused assignment, Save Changes, Discard, leaving with unsaved changes, the CSV of a draft | 21 passed, 0 failed. |
| `browser-c9-confirm.txt` | `c9-confirm.mjs`: every blocker produced and cleared through the screens, a real 409 `CONFIRMATION_BLOCKED` from a second tab, the confirmation, read-only screens opened before and after it, the CSV, what Student A sees | 17 passed, 0 failed. |
| `browser-c8-c9-modes.txt` | `c8-c9-modes.mjs`: the clean fixture (no campaign, no application, nothing shortlisted, no draft, a first draft), `MOCK_MODE=empty`, `slow` and `error`, and 500 answers while unsaved changes are on the screen | 10 passed, 0 failed. |
| `browser-c5-c7-corrections.txt` | `c5-c7-corrections.mjs`: Save note keeps a message typed for a later rejection; answers kept with the query or application they were asked for | 7 passed, 0 failed. |
| `browser-c5-c7-corrections-on-phase05-build.txt` | The same script against the Phase 05 build (`client/dist` of the approved package), to show what it detects | 4 passed, 3 failed, as expected: the message is cleared by Save note (2 checks), and the rows of the previous query stay on the screen while a new query loads (1 check). |
| `browser-c5-identity.txt` | `c5-identity.mjs`, extended: a restored session corrected by `GET /api/auth/me` while the form is open, for the same account and for another person's | 2 passed, 0 failed. |
| `browser-c5-identity-on-phase05-build.txt` | The same script against the Phase 05 build | 1 passed, 1 failed, as expected: for another person's account, the motivation, the windows and the CV were kept. |
| `browser-c5-c6-applicant.txt`, `browser-c5-api-errors.txt`, `browser-c6-later-stages.txt`, `browser-c7-review.txt`, `browser-c5-c7-modes.txt` | The Phase 05 checks of C5 to C7, run again on this build (`c7-review.mjs` with the expectation of its check 21 updated: see below) | 23, 3, 6, 28 and 24 passed, 0 failed. |
| `browser-c4-adjacent-spans.txt`, `browser-c3-c4-default.txt`, `-clean`, `-readonly`, `-modes` | The checks of C3 and C4, run again on this build | 4, 28, 15, 8 and 14 passed, 0 failed. |
| `browser-regression-c1-c2-flow.txt`, `-modes`, `-states`, `-semantic` | The Phase 03 checks of C1, C2 and routing, run again on this build | 33, 13, 3 and 37 passed, 0 failed. |
| `browser-dev-server.txt` | The screens of C5 to C8 under `npm run dev` (React StrictMode), reading the console from the start | 5 passed, 0 failed. |
| `w3c-nu-rendered-html.txt` | The W3C Nu HTML Checker (`vnu.jar` 26.11.28, run locally) on the rendered HTML of 74 screens and states, 14 of them of Interview Scheduling | 0 errors, 1 warning (see below). |
| `screenshots/` | Twelve full-page screenshots of Interview Scheduling taken during the checks, at the width in the file name | — |

**Checks marked TEST-ONLY.** A few checks change or hold back one answer inside the browser
(`page.route`), because the mock cannot be brought to give it through the screens, or to make an
answer arrive late; their names start with `TEST-ONLY` and `client/tests/browser/README.md` lists
them. In this phase: four held-back answers in `c5-c7-corrections.mjs`, and in `c8-schedule.mjs`
one export answered 500 and one export held back 1 s. The 409 `CONFIRMATION_BLOCKED` of
`c9-confirm.mjs` is real (a campaign change saved in a second tab), and so are the 409
`SCHEDULE_CONFIRMED` answers of the screens opened before the confirmation. The 500 answers of
`c8-c9-modes.mjs` are real too: the mock was restarted in error mode under a loaded screen.

**Changes to the earlier checks.** Where a check looked at the schedule placeholder that is a
real screen now, its expectation was changed and the reason written next to it; the behaviour it
checks is the same. `c7-review.mjs`, check 21: the h1 after *Continue to Interview Scheduling* is
"Interview Scheduling" (was the placeholder's "Interview schedule"), and the screen's own requests
(`GET /api/schedule`, `GET /api/interview-setup`) were added to the list of allowed requests. In
the Phase 03 scripts: the h1 of `/executive/schedule` after sign-in and in slow mode; and the check
that a refused stored token leads to exactly one request moved from `/executive/schedule` to
`/executive/results`, which is still a placeholder that loads nothing. `c5-identity.mjs` now
expects the form to start again for another person's account (the correction of this phase) and
checks more of what is kept for the same account.

**The Nu warning.** The page of an application whose statement is the test's 300 words
"word1 word2 … word300" is guessed to be in Afrikaans by the checker's language detection. It is a
warning about that test text, not about the markup.

**Console lines.** In the C1–C2 regression outputs, "browser console errors" lists the lines Chrome
itself prints when a request is answered 401, 404 or 500, or when the browser is offline. Those
answers are what the checks provoke on purpose. The scripts of `client/tests/browser/` leave those
lines out and report page errors and other console errors only: there were none.

**Audit advisories.** `npm ci` reports four advisories for the pinned versions: `vite` (high) and
`esbuild` (moderate) in development only, `react-router` and `react-router-dom` (moderate) in the
app. `client/package-lock.json` is byte-identical to the Phase 05 package; no dependency was added
or changed in this phase.

**Chrome's own connections.** While the browser ran, Chrome tried to reach Google services
(`accounts.google.com` and others) for its own purposes; the environment refused them. They are
not requests of the pages, which sent nothing outside `localhost`.

The Nu checker ran as the released `vnu.jar` on this machine, not through validator.w3.org, which
the environment cannot reach. It is the same checker.
