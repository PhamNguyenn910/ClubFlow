# Phase 09.2 evidence: the note of Interview setup with windows that touch, and the final regression

A second review of the corrected build (`../phase09-1-review-fixes/`) found that the note of
Interview setup (C4) named every availability window without a slot of its own as holding no
interview. `06-schedule.md` places an applicant in a slot that lies inside the windows they
chose, windows that touch counting as one span, so a slot may lie across two windows: an
applicant who chose both can be placed there. The note now names the slots that lie across windows,
with every window each one needs, apart from the windows that no slot reaches. Only the front end
changed (`client/src/utils/slots.js`, `client/src/pages/setup/SetupEditor.jsx`), with its checks
(`client/tests/slots.check.mjs`, new, and `client/tests/browser/review-fixes.mjs`); the contract and
the mock did not change.

These files are the outputs of the checks, kept as they were written, produced on 30 November 2026
in the assistant's Linux environment (not on a team member's machine): Node 22.23.5 (and 18.20.8
for the build), Chrome for Testing 153.0.8010.12 driven by Playwright 1.63.0, `vnu.jar` 26.11.28,
every address except localhost blocked in the browser. Labels as in
`../phase08-final-audit/README.md`.

| File or folder | What it is | Command (from the repository root) |
|---|---|---|
| `unit/slots-check.txt` | The helpers of the note against the mock's own functions (`daySlots` and `assignmentProblems` of `mock/lib/schedule.mjs`): 10 passed, 0 failed. Nine fixed cases, the review's example among them, and 2000 random campaigns of windows that never overlap and often touch, at 15, 20 and 30 minutes: 30414 windows with a duration, 8607 of them without a slot of their own, 8156 slots across windows, 1021 windows that no slot reaches. Every slot said to lie across windows takes an applicant who chose all of its windows and nobody who chose one fewer; no window said to hold none takes anybody | `node client/tests/slots.check.mjs` |
| `unit/publish-crosscheck.txt` | The checks of the campaign form before publishing (`validate` of `client/src/utils/campaignForm.js`) against the mock's answers to the same 400 random publications (windows that never overlap, 1599 pairs that touch): the same fields and the same messages in every case | a one-off Node script (not in the repository) against a freshly started mock |
| `unit/setup-risks.txt` | When Interview setup asks before saving: 11 passed, 0 failed | `node client/tests/setup-risks.check.mjs` |
| `review-fixes/review-fixes.txt` | `client/tests/browser/review-fixes.mjs` on the final build: 16 passed, 0 failed. The 13 checks of Phase 09.1 (the first check of C4 now also reads the whole note) and three new checks: the note with windows that touch at 20, 30 and 15 minutes; its two other forms (no slot at all with windows that touch, a slot across windows with every window reached); and the mock placing Student A, who chose both windows, at 09:00–09:30. *Integration*; states prepared through the API, as the script says | `node client/tests/browser/review-fixes.mjs` |
| `review-fixes/review-fixes-on-phase09-1-build.txt` | The same script on the Phase 09.1 build (`index-Lj2YfNoL.js`, served on port 4174, with this repository's mock): 13 passed, 3 failed. The three checks of the note fail there; the check made through the API passes on both builds, since the mock did not change | `APP_URL=http://localhost:4174 node client/tests/browser/review-fixes.mjs` |
| `review-fixes/html/`, `review-fixes/nu-result.json`, `review-fixes/shots/` | The two C4 screens with a note (no slot at all; windows that touch), the W3C Nu answer for them (0 messages) and their screenshots at 1280 and 360 px | `java -jar vnu.jar --format json review-fixes/html/*.html` |
| `contract-mock/` | The unchanged contract and mock, checked again: the official checker on a freshly started mock (124/124 examples, 31/31 endpoints, 0 FAIL, exit 0); `--strict-values` (the same 5 file answers fail as in Phase 09.1, and every JSON value matches); the mock's behaviour tests (93 passed, 0 failed); the shared API module (18/18) | `node tools/contract-check.mjs --base http://localhost:<port>`; `node mock/test/api-test.mjs`; `node client/tests/api-client.check.mjs` |
| `final-regression/` | Every browser check on the final build, each with its own freshly started mock: `summary.txt` (31 runs, 507 checks passed, 0 failed, 0 requests to addresses other than localhost), the report of each script, the UI-only walkthroughs (`walkthrough-c1-c11/`, `walkthrough-clean-start/`), the routes audit with the rendered HTML of 26 screens and the Nu answer for them (0 errors, 1 warning: `lang="en"` on Vietnamese text, as before), the C1–C2 checks of Phase 03 (`phase03-*.txt`) and the development server under React's StrictMode | `node client/tests/browser/<script>.mjs` |
| `build/` | `npm ci` and the build with Node 18.20.8 and Node 22.23.5 in clean copies; `dist.sha256`: both builds are byte-identical to `client/dist` (`assets/index-B4b76rtS.js`, `assets/index-Cx2hTDcQ.css`) | `npm ci && npm run build` in `client/` |

Notes:

- `review-fixes.mjs` is the only browser script changed in this step; every other script is as in
  Phase 09.1 and passed on the final build without a change.
- `review-fixes.mjs` was changed once more after the full run. Run on the Phase 09.1 build, one of
  its new checks stopped before publishing the first windows again, and the next check then failed
  for that reason alone. It now publishes them again even when it fails. The script was run again on
  the final build, as `summary.txt` records, and `review-fixes/review-fixes.txt` is that run. The
  application did not change between those runs.
- The Phase 03 scripts count the browser's own "Failed to load resource" lines: `phase03-flow.txt` 5 (the expected 401 answers) and `phase03-modes.txt` 13 (nine 500, two 404 and two lines for the network loss that one check simulates), the same kind of lines as in Phase 08 and Phase 09.1.
  Every other report records 0 console errors and page errors.

Nothing here was edited after it was written, apart from copying it into this folder.
