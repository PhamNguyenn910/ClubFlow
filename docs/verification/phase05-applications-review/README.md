# Phase 05 (C5 to C7, and the correction to C4): outputs of the checks

Outputs of checks that were run on 30 November 2026, after the last change to `client/`.
**They were produced by the AI assistant in its own Linux environment, not on a team member's
machine.** Before the team relies on them or cites them, a member repeats the checks locally.
The outputs are unedited, with one exception: in `build.txt` the path of the temporary folder of
the second build is written as `<temporary folder>`.

The browser checks drove Google Chrome for Testing 153 with Playwright 1.63.0, against the real
mock and the built app behind `npx vite preview`. Every network request to an address other than
`localhost` was blocked; the browser's own PDF viewer (a `chrome-extension:` page) was let through,
because it is not the network. The scripts named `c3-…` to `c7-…` are in `client/tests/browser/`
(optional tools; Playwright is not in `client/package.json`). The C1 and C2 regression scripts are
the ones of Phase 03, kept in the assistant's environment and not in this repository.

| File | What was run | Result |
|---|---|---|
| `build.txt` | `npm ci`, `npm run build` in `client/` (Node 22.23.5), and the same source built with Node 18.20.8 | Build succeeds; the two builds are byte-identical. |
| `setup-risks-check.txt` | `node client/tests/setup-risks.check.mjs` (no server): when Interview setup asks before saving | 11 passed, 0 failed. The same file run against the Phase 04 `setupForm.js` fails the two checks of a split span (recorded in `PHASE05_REPORT.md`). |
| `api-client-check.txt` | `node client/tests/api-client.check.mjs` against a freshly started mock | 18 passed, 0 failed. |
| `contract-check-regression.txt` | `node tools/contract-check.mjs` on a mock started again for it, and `diff -r` of `docs/api/`, `mock/` and the checker against the approved Phase 04 package | 124/124, 31/31 endpoints, exit code 0; identical. |
| `browser-c5-c6-applicant.txt` | `c5-c6-applicant.mjs`: My applications of Student A; Student B applies (17 steps of the request, section 10.1) | 23 passed, 0 failed. |
| `browser-c5-api-errors.txt` | `c5-api-errors.mjs`: the API's field messages placed on the form (TEST-ONLY 400), then a real submission | 3 passed, 0 failed. |
| `browser-c5-identity.txt` | `c5-identity.mjs`: a restored session corrected by `GET /api/auth/me` while the form is open | 2 passed, 0 failed. |
| `browser-c6-later-stages.txt` | `c6-later-stages.mjs`: a draft schedule, a confirmed schedule, recorded and then published results, prepared through the API | 6 passed, 0 failed. |
| `browser-c7-review.txt` | `c7-review.mjs`: Application Review (the 22 steps of section 10.3, and errors) | 28 passed, 0 failed. |
| `browser-c5-c7-modes.txt` | `c5-c7-modes.mjs`: `MOCK_MODE=slow`, `error`, `empty`; no campaign; before opening; after closing | 24 passed, 0 failed. |
| `browser-c4-adjacent-spans.txt` | `c4-adjacent-spans.mjs`: a split availability span, against the real mock | 4 passed, 0 failed. |
| `browser-c4-adjacent-spans-on-phase04-build.txt` | The same script against the Phase 04 build (`client/dist` of the approved package), to show that it detects the defect | 2 passed, 2 failed, as expected: no question before saving. |
| `browser-c3-c4-default.txt`, `-clean`, `-readonly`, `-modes` | The Phase 04 checks of C3 and C4, run again on this build | 28, 15, 8 and 14 passed, 0 failed. |
| `browser-regression-c1-c2-flow.txt`, `-modes`, `-states`, `-semantic` | The Phase 03 checks of C1, C2 and routing, run again on this build | 33, 13, 3 and 37 passed, 0 failed. |
| `browser-dev-server.txt` | The new screens under `npm run dev` (React StrictMode), reading the console from the start | 4 passed, 0 failed. |
| `w3c-nu-rendered-html.txt` | The W3C Nu HTML Checker (`vnu.jar` 26.11.28, run locally) on the rendered HTML of 60 screens and states | 0 errors, 1 warning (see below). |
| `screenshots/` | Ten full-page screenshots taken during the checks, at the width in the file name | — |

**Checks marked TEST-ONLY.** A few checks change or hold back one answer inside the browser
(`page.route`), because the mock cannot be brought to give it through the screens; their names
start with `TEST-ONLY` and `client/tests/browser/README.md` lists them. The application
submissions, duplicates, the closed campaign, the decisions, the CV downloads, the CSV export and
its failure, and the confirmed schedule all ran against the mock as it is.

**Changes to the earlier checks.** Where a check of Phase 03 or 04 looked at a placeholder that is
a real screen now, its expectation was changed and the reason written next to it; the behaviour it
checks is the same. The Phase 03 library also blocked the browser's PDF viewer as if it were the
network; it was changed like the library of this folder.

**The Nu warning.** The page of an application whose statement is the test's 300 words
"word1 word2 … word300" is guessed to be in Afrikaans by the checker's language detection. It is a
warning about that test text, not about the markup.

**Console lines.** In the C1–C2 regression outputs, "browser console errors" lists the lines Chrome
itself prints when a request is answered 401, 404 or 500, or when the browser is offline. Those
answers are what the checks provoke on purpose. The scripts of `client/tests/browser/` leave those
lines out and report page errors and other console errors only: there were none.

**Chrome's own connections.** While the browser ran, Chrome tried to reach Google services
(`accounts.google.com` and others) for its own purposes; the environment refused them. They are
not requests of the pages, which sent nothing outside `localhost`.

The Nu checker ran as the released `vnu.jar` on this machine, not through validator.w3.org, which
the environment cannot reach. It is the same checker.
