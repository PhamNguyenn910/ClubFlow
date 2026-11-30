# Phase 07 (C10 and C11, and two corrections to C8–C9): outputs of the checks

Outputs of checks that were run on 30 November 2026, after the last change to `client/`.
**They were produced by the AI assistant in its own Linux environment, not on a team member's
machine.** Before the team relies on them or cites them, a member repeats the checks locally.
The outputs are unedited.

The browser checks drove Google Chrome for Testing 153 with Playwright 1.63.0, against the real
mock and the built app behind `npx vite preview` (the development server only for
`browser-dev-server.txt`). Every network request to an address other than `localhost` was
blocked; the browser's own PDF viewer (a `chrome-extension:` page) was let through, because it is
not the network. The scripts named `c3-…` to `c11-…` are in `client/tests/browser/` (optional
tools; Playwright is not in `client/package.json`). The C1 and C2 regression scripts are the ones
of Phase 03, kept in the assistant's environment and not in this repository.

Where a check needs a state that an earlier step creates (a confirmed schedule, an assessment, an
outcome, a decision), the script prepares it through the documented API and says so in its
output. This is not a walkthrough of those earlier screens; the complete C1–C11 walkthrough
through the screens is not part of this phase.

| File | What was run | Result |
|---|---|---|
| `build.txt` | `npm ci`, `npm run build` in a copy of `client/` without `node_modules` and `dist` (Node 22.23.5), and the same source built with Node 18.20.8 | Build succeeds; both builds are byte-identical to `client/dist` of this package. `npm ci` reports audit advisories for pinned versions (see below). |
| `setup-risks-check.txt` | `node client/tests/setup-risks.check.mjs` (no server) | 11 passed, 0 failed. |
| `api-client-check.txt` | `node client/tests/api-client.check.mjs` against a freshly started mock | 18 passed, 0 failed. |
| `contract-check-regression.txt` | `node tools/contract-check.mjs` on a mock started again for it, then `diff -r` of `docs/api/`, `mock/` and `tools/`, and `cmp` of `client/package.json` and `client/package-lock.json`, against the approved Phase 06 package | 124/124 examples, 31/31 endpoints, 0 FAIL lines, exit code 0; the frozen paths and both package files are identical. |
| `browser-c10-interviews.txt` | `c10-interviews.mjs`: C10 before the confirmation, then each interviewer's list, the detail (link, reload, Back, Forward, direct address), privacy, another interviewer's interview and CV refused, the CV with the Bearer token, the assessment form, No-show, a stale tab answered `APPLICANT_ABSENT`, outcome changes, role guards; then `DEMO_CLOCK=fixed` | 27 passed, 0 failed. |
| `browser-c11-results.txt` | `c11-results.mjs`: Final Results and Notifications before the confirmation; four kinds of interview; decisions, outcomes, blockers, the warning, the summary, one publication, read-only afterwards; stale tabs answered `RESULTS_PUBLISHED`; Student A and Student B after publication; a real 409 `PUBLICATION_BLOCKED` | 31 passed, 0 failed. |
| `browser-c10-c11-modes.txt` | `c10-c11-modes.mjs`: `MOCK_MODE=slow`, `error` and `empty`, and 500 answers to the four kinds of change while values are typed | 10 passed, 0 failed. |
| `browser-c8-corrections.txt` | `c8-corrections.mjs`: invalid assignments not sent, valid overlaps sent, a real 400 from data out of date, a screen locked after `409 SCHEDULE_CONFIRMED` | 9 passed, 0 failed. |
| `browser-c8-corrections-on-phase06-build.txt` | The same script against the Phase 06 build (`client/dist` of the approved package) | 6 passed, 3 failed, as expected: the two invalid assignments are sent (2 checks), and the screen still offers every change after the 409 (1 check). |
| `browser-c8-schedule.txt`, `browser-c9-confirm.txt`, `browser-c8-c9-modes.txt` | The Phase 06 checks of C8 and C9 (two expectations updated: see below) | 21, 17 and 10 passed, 0 failed. |
| `browser-c5-c6-applicant.txt`, `browser-c5-api-errors.txt`, `browser-c5-identity.txt`, `browser-c5-c7-corrections.txt`, `browser-c6-later-stages.txt`, `browser-c7-review.txt`, `browser-c5-c7-modes.txt` | The checks of C5 to C7, run again on this build | 23, 3, 2, 7, 6, 28 and 24 passed, 0 failed. |
| `browser-c4-adjacent-spans.txt`, `browser-c3-c4-default.txt`, `-clean`, `-readonly`, `-modes` | The checks of C3 and C4, run again on this build | 4, 28, 15, 8 and 14 passed, 0 failed. |
| `browser-regression-c1-c2-flow.txt`, `-modes`, `-states`, `-semantic` | The Phase 03 checks of C1, C2 and routing, run again on this build | 33, 13, 3 and 37 passed, 0 failed. |
| `browser-dev-server.txt` | The screens of C5 to C8, C10 and C11 under `npm run dev` (React StrictMode), reading the console from the start | 6 passed, 0 failed. |
| `w3c-nu-rendered-html.txt` | The W3C Nu HTML Checker (`vnu.jar` 26.11.28, run locally) on the rendered HTML of 104 screens and states, 28 of them of C10 and C11 | 0 errors, 1 warning (see below). |
| `npm-audit.txt` | `npm audit` in the copy of `client/` used for `build.txt` | Four advisories of the pinned versions (see below). Not resolved in this phase. |
| `screenshots/` | Fourteen full-page screenshots taken during the checks, at the width in the file name | — |

**What is real and what is not.** Every check talks to the real mock. The answers of the
following checks are real server answers produced by real state changes, not interceptions: the
400 of a room deselected in another session and the 409 `SCHEDULE_CONFIRMED` after a confirmation
made through the API (`c8-corrections.mjs`); the 409 `APPLICANT_ABSENT` of a tab opened before a
no-show (`c10-interviews.mjs`); the 409 `RESULTS_PUBLISHED` of Final Results and interviewer tabs
opened before the publication (`c11-results.mjs`); the 409 `INTERVIEW_NOT_FINISHED` of
`DEMO_CLOCK=fixed`, sent through the API because the screens never offer those changes before an
interview ends. The 409 `PUBLICATION_BLOCKED` of `c11-results.mjs` is the real mock's answer to a
screen left out of date by restarting the mock underneath it (the restarted mock holds the default
fixture, whose schedule is not confirmed): no answer through the API can make a blocker come back
once it is cleared, because a decision cannot be removed and an outcome cannot return to
*pending*. The 500 answers of `c10-c11-modes.mjs` come from the mock restarted in error mode under
loaded screens.

**Checks marked TEST-ONLY.** One check of this phase changes an answer inside the browser
(`page.route`): in `c10-c11-modes.mjs`, the interviewer's CV is answered 500 to show its error
with Retry and that nothing is downloaded. Its name starts with `TEST-ONLY`, and so does the message
it injects. The TEST-ONLY checks of earlier phases are unchanged and listed in
`client/tests/browser/README.md`.

**Changes to the earlier checks.** Where a check looked at a placeholder that is a real screen
now, or at behaviour this phase corrects, its expectation was changed and the reason written next
to it; the behaviour it protects is the same. `c9-confirm.mjs`: after *Continue to Final Results*
the h1 is "Final Results" with the six interviews (it was the placeholder's "Final results"), and
`GET /api/results` was added to the allowed requests. `c8-schedule.mjs`: an invalid assignment is
now refused on its field before sending (it was sent and refused by the API); the check also asks
the API directly and finds the same message. In the Phase 03 scripts: the check that a refused
stored token leads to sign-in no longer counts exactly one request on `/executive/results`, which
loads its own data now. It checks that `GET /api/auth/me` is answered 401 once, that only the
screen's own request is added, that the stored session is cleared once, that there is one
redirect and no request afterwards, and that sign-in returns to Final Results.

**The Nu warning.** The page of an application whose statement is the test's 300 words
"word1 word2 … word300" is guessed to be in Afrikaans by the checker's language detection. It is a
warning about that test text, not about the markup.

**Console lines.** In the C1–C2 regression outputs, "browser console errors" lists the lines Chrome
itself prints when a request is answered 401, 404 or 500, or when the browser is offline. Those
answers are what the checks provoke on purpose; the flow check has one more than in Phase 06, the
401 of `GET /api/results` described above. The scripts of `client/tests/browser/` leave those
lines out and report page errors and other console errors only: there were none. Under the
development server, React Router prints its two "Future Flag" warnings, as in earlier phases.

**Audit advisories.** `npm ci` and `npm audit` report four advisories for the pinned versions:
`vite` (high) and `esbuild` (moderate) in development only, `react-router` and `react-router-dom`
(moderate) in the app. `client/package.json` and `client/package-lock.json` are byte-identical to
the Phase 06 package; no dependency was added, changed or upgraded, and `npm audit fix --force`
was not run. Reviewing these advisories is an open task for Phase 08; they are not resolved.

**Hyphenation.** The Chrome used here has no hyphenation dictionary, so at 360 px a long word in
the two columns of a result card ("Communications") may be broken without a hyphen. The CSS asks
for hyphens (`hyphens: auto`), as on the schedule rows of Phase 06.

**Chrome's own connections.** While the browser ran, Chrome tried to reach Google services
(`accounts.google.com` and others) for its own purposes; the environment refused them. They are
not requests of the pages, which sent nothing outside `localhost`.

The Nu checker ran as the released `vnu.jar` on this machine, not through validator.w3.org, which
the environment cannot reach. It is the same checker.
