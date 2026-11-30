# Phase 09.1 evidence: the review of the final build, its corrections, and the final regression

A review of the Phase 08 build (`brief.md`, request 11) reported five findings. Each was first
reproduced, then corrected in the contract, the mock, the front end and the checks (`AI-LOG.md`,
entry 11). These files are the outputs of those checks, kept as they were written, produced on
30 November 2026 in the assistant's Linux environment (not on a team member's machine): Node
22.23.5 (and 18.20.8 for the build), Chrome for Testing 153.0.8010.12 driven by Playwright 1.63.0,
`vnu.jar` 26.11.28, every address except localhost blocked in the browser. Labels as in
`../phase08-final-audit/README.md`.

| File or folder | What it is | Command (from the repository root) |
|---|---|---|
| `api-reproduction-on-phase08.txt` | Findings 1 and 4 reproduced through the API on the **Phase 08** mock: three 10-minute windows published (200), an application (201), a shortlisting (200), then *Generate Draft* refused for 15, 20 and 30 minutes with the windows locked; a closing date before the server's date refused only by the API; and what the Phase 08 `validate()` of the campaign form returned for both (`{}`) | a one-off Node script (not in the repository) against `node mock/server.mjs` of the Phase 08 package |
| `api-reproduction-final.txt` | The same requests on the final mock: the windows are refused at publication; the working copy now carries `serverTime`; the form's `validate()` now returns the API's messages | the same script, on this repository |
| `slots-crosscheck.txt` | The front end's slot counting (`client/src/utils/slots.js`) compared with the mock's (`mock/lib/schedule.mjs`, `daySlots`) on 3000 random sets of windows for 15, 20 and 30 minutes, and the per-window 15-minute rule compared with the slots: 0 mismatches | a one-off Node script (not in the repository) |
| `review-fixes/review-fixes.txt` | `client/tests/browser/review-fixes.mjs` on the final build: 13 passed, 0 failed. *Integration*; states of earlier steps prepared through the API, as the script says | `node client/tests/browser/review-fixes.mjs` |
| `review-fixes/review-fixes-on-phase08-build.txt` | The same script on the **Phase 08** build (served on port 4174, with this repository's mock): 1 passed, 12 failed. The one that passes is the control (valid windows are published on both builds) | `APP_URL=http://localhost:4174 node client/tests/browser/review-fixes.mjs` |
| `review-fixes/html/`, `review-fixes/nu-result.json`, `review-fixes/shots/` | The rendered HTML of the 8 changed screens (empty answers of C3, C4, C5 and C8, the C8 date field, C8 without a slot of the duration, the C4 duration note, C3 windows without a slot), the W3C Nu answer for them (0 messages) and their screenshots at 1280 px | `java -jar vnu.jar --format json review-fixes/html/*.html` |
| `contract-mock/` | The official checker on a freshly started mock after the contract changes (124/124 examples, 31/31 endpoints, 0 FAIL, exit 0, the same 5 value notes as before); `--strict-values` (the same 5 file answers fail, every JSON value matches, the new `serverTime` values included); the mock's behaviour tests (93 passed, 0 failed: the 88 of Phase 08 and 5 in two new groups for the publication rule and `serverTime`); the shared API module (18/18); the setup-risk checks (11/11) | `node tools/contract-check.mjs --base http://localhost:<port>` on a freshly started mock; `node mock/test/api-test.mjs`; `node client/tests/api-client.check.mjs`; `node client/tests/setup-risks.check.mjs` |
| `final-regression/` | Every browser check again on the final build, each with its own freshly started mock: `summary.txt` (31 runs, 504 checks passed, 0 failed, 0 requests outside localhost), the report of each script, the UI-only walkthroughs (`walkthrough-c1-c11/`, `walkthrough-clean-start/`), the routes audit with the rendered HTML of 26 screens and the Nu answer for them (0 errors, 1 warning: `lang="en"` on Vietnamese text), the C1–C2 checks of Phase 03 (`phase03-*.txt`) and the development server under React's StrictMode | `node client/tests/browser/<script>.mjs` |
| `build/` | `npm ci` and the build with Node 18.20.8 and Node 22.23.5 in clean copies; `dist.sha256`: both builds are byte-identical to `client/dist` (`assets/index-Lj2YfNoL.js`, `assets/index-Cx2hTDcQ.css`) | `npm ci && npm run build` in `client/` |

Notes on the regression:

- Four scripts were changed because the forms now refuse, before sending, values they used to send
  for the API to refuse (`walkthrough-c1-c11.mjs`, `walkthrough-clean-start.mjs` and
  `c3-c4-default.mjs` for the closing date; `c8-schedule.mjs` for a time window without a slot).
  The two walkthroughs and `c8-schedule.mjs` had failed on their old expectations in the full run
  and were run again after the change, as `summary.txt` records. `c3-c4-default.mjs` was changed
  while the full run was going on, before its turn came, so its result there is that of the changed
  script. The application was not changed between those runs. A real API `400` on a field is still
  shown by `c8-corrections.txt` (a room deselected in another session).
- The expectations of `c3-c4-modes.mjs`, `c5-c7-modes.mjs`, `c8-c9-modes.mjs` and
  `c10-c11-modes.mjs` were changed to the new empty messages before the full run, and
  `c8-schedule.mjs` now requires an editable date field limited to the interview date.
- The Phase 03 scripts count the browser's own "Failed to load resource" lines: `phase03-flow.txt`
  3 (the expected 401 answers), `phase03-modes.txt` 13 (nine 500, two 404 and two lines for the
  network loss one check simulates), the same kind of lines as in Phase 08 (5 and 13 there). Every
  other report records 0 console errors and page errors.

Nothing here was edited after it was written, apart from copying it into this folder.
