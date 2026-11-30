# Phase 09.3 evidence: the third review — the publication rule of C3 and leaving the C5 form

A third review of the Phase 09.2 build (`../phase09-2-c4-touching-windows/`) found two problems.

- **C3.** The windows 09:00–09:20, 10:20–10:40 and 11:00–11:20 were refused at publication: the
  rule of Phase 09.1 asked every window for a slot of its own of 15 minutes, counted from 09:00,
  and 10:20–10:40 holds none, although 20 minutes gives each of the three windows a slot of its
  own. The rule is now that one slot duration of 15, 20 or 30 minutes, the same for all the
  windows, gives every window an interview slot of its own (`docs/api/02-campaign.md`, with its
  `## Changes` line; `06-schedule.md` and `README.md` §12 follow). It changed in the mock
  (`mock/lib/campaign.mjs`) and in the form (`client/src/utils/slots.js`), with a new message.
  The note of Interview Scheduling (C8) now names the durations that give every window a slot of
  its own instead of always 15 minutes (`client/src/pages/schedule/ScheduleWorkspace.jsx`).
- **C5.** An applicant who left the application form while it was being sent was moved to the
  new application when the answer came. The form now moves the applicant only while it is still
  open (`client/src/pages/apply/ApplicationForm.jsx`), after a `201` and after `409
  DUPLICATE_APPLICATION`. The application is created either way.

These files are the outputs of the checks, kept as they were written, produced on 30 November 2026
in the assistant's Linux environment (not on a team member's machine): Node 22.23.5 (and 18.20.8
for the build), Chrome for Testing 153.0.8010.12 driven by Playwright 1.63.0, `vnu.jar` 26.11.28,
every address except localhost blocked in the browser. Labels as in
`../phase08-final-audit/README.md`.

| File or folder | What it is | Command (from the repository root) |
|---|---|---|
| `review-fixes/review-fixes.txt` | `client/tests/browser/review-fixes.mjs` on the final build, as the first run of the full regression: 22 passed, 0 failed. The 16 checks of Phase 09.2 (the first C3 check now expects the new message, for the same windows and the same examples) and six new ones. Finding 7: the windows of the review published from the form, with nothing refused before sending; through the API, three 20-minute windows that touch published and three 10-minute windows still refused; Interview setup with no note at 20 minutes and, at 15 minutes, a note naming 10:20–10:40 and saying that 20 minutes gives every window a slot of its own; Interview Scheduling at 30 minutes pointing to 20 minutes, and a draft of 20 minutes placing Student A at 10:20–10:40, the only time of the interviewer. Finding 8, with `MOCK_MODE=slow`: Student B sends an application and opens Notifications while it is sent; after the `201` they stay on Notifications and the application is in their list; the same after a `409 DUPLICATE_APPLICATION`. *Integration*; states prepared through the API, as the script says | `node client/tests/browser/review-fixes.mjs` |
| `review-fixes/review-fixes-on-phase09-2-build.txt` | The same script on the Phase 09.2 build (`index-B4b76rtS.js`, served on port 4174, with this repository's mock): 17 passed, 5 failed. The form refuses the windows of the review before sending; the C8 note still says that every window holds a slot of 15 minutes; Student B is moved to `/applicant/applications/A09` and, after the `409`, to `/applicant/applications/A10`; and the first C3 check fails on the words of the message only (the same three windows are refused). The checks made through the API pass on both builds, since both runs use this repository's mock | `APP_URL=http://localhost:4174 node client/tests/browser/review-fixes.mjs` |
| `review-fixes/html/`, `review-fixes/nu-result.json`, `review-fixes/shots/` | The C4 note and the C8 note with the windows of the review, the W3C Nu answer for them (0 messages) and their screenshots at 1280 and 360 px | `java -jar vnu.jar --format json review-fixes/html/*.html` |
| `unit/slots-check.txt` | The slot helpers and the publication rule against the mock's own functions (`daySlots` and `assignmentProblems` of `mock/lib/schedule.mjs`): 13 passed, 0 failed. Three new fixed cases (the windows of the review; three 20-minute windows that touch and three 10-minute windows; windows that each fit some duration but no one duration fits all of them, refused on the window 15 minutes misses) and 3000 random campaigns, 1000 of them on a 20- or 30-minute grid: the windows the rule refuses are exactly those where the mock places nobody who chose that window alone, with the duration that leaves fewest of them; 1507 campaigns can be published, 98 of them only with 20 or 30 minutes | `node client/tests/slots.check.mjs` |
| `unit/publish-crosscheck.txt` | The checks of the campaign form before publishing (`validate` of `client/src/utils/campaignForm.js`) against the mock's answers to the same 600 random publications, half of them on a 20- or 30-minute grid: 237 published, 43 of them only because 20 or 30 minutes fits every window; the same fields and the same messages in every case | a one-off Node script (not in the repository) against a freshly started mock |
| `unit/setup-risks.txt` | When Interview setup asks before saving: 11 passed, 0 failed (unchanged) | `node client/tests/setup-risks.check.mjs` |
| `contract-mock/` | The official checker on a freshly started mock after the contract change: 124/124 examples, 31/31 endpoints, 0 FAIL, exit 0; `--strict-values`: the same 5 file answers fail as in Phase 09.2 (the CV and CSV bytes), every JSON value matches; the mock's behaviour tests (95 passed, 0 failed), with the publication group rewritten for the new rule and two new cases; the shared API module (18/18) | `node tools/contract-check.mjs --base http://localhost:<port>`; `node mock/test/api-test.mjs`; `node client/tests/api-client.check.mjs` |
| `final-regression/` | Every browser check on the final build, each with its own freshly started mock: `summary.txt` (31 runs, 513 checks passed, 0 failed, 0 requests to addresses other than localhost), the report of each script, the UI-only walkthroughs (`walkthrough-c1-c11/`, `walkthrough-clean-start/`), the routes audit with the rendered HTML of 26 screens and the Nu answer for them (0 errors, 1 warning: `lang="en"` on Vietnamese text, as before), the C1–C2 checks of Phase 03 (`phase03-*.txt`) and the development server under React's StrictMode | `node client/tests/browser/<script>.mjs` |
| `docs-check.txt` | After `docs-update.mjs` (the script handed to the team with this fix): the three new blocks of `brief.md` are identical to the messages as sent; every `R93/` path of the self-assessment exists and none of `R92/` is left; 9 criteria, 100 possible, 95 claimed; 18 log entries, 17 requests; the places left for the team | a one-off Python check (not in the repository) |
| `build/` | The build with Node 18.20.8 and Node 22.23.5 into a temporary folder, from the installed `node_modules` (`package.json` and `package-lock.json` did not change); `dist.sha256`: both builds are byte-identical to `client/dist` (`assets/index-CFOZkQ4U.js`, `assets/index-Cx2hTDcQ.css`, the same CSS as Phase 09.2) | `npm run build` in `client/` |

Notes:

- The scripts changed in this step are `client/tests/browser/review-fixes.mjs`,
  `client/tests/slots.check.mjs` and `mock/test/api-test.mjs` (the publication group). Every other
  script is as in Phase 09.2 and passed on the final build without a change.
- The first run of the new C8 check, before the full regression, failed: its applicant chose only
  10:20–10:40, and the mock refused the application, since an applicant chooses at least three
  windows. The check was corrected (the applicant chooses the three windows; the interviewer is free
  only from 10:20 to 10:40) before the full run. `AI-LOG.md`, entry 18, records it.
- The Phase 03 scripts count the browser's own "Failed to load resource" lines: `phase03-flow.txt` 5 (the expected 401 answers) and `phase03-modes.txt` 13 (nine 500, two 404 and two lines for the network loss that one check simulates), as in Phase 09.2. Every other report records 0 console errors and page errors.

Nothing here was edited after it was written, apart from copying it into this folder.
