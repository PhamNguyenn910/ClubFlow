# Phase 08 evidence: final integration, rubric audit and final build

These files are the outputs of the Phase 08 checks, kept as they were written. They were produced
on 30 November 2026 in the assistant's Linux environment (not on a team member's machine):

- Node 22.23.5 (and Node 18.20.8 for the build check), npm 10.9.9;
- Chrome for Testing 153.0.8010.12, headless, driven by Playwright 1.63.0 (not a dependency of
  the application, see `client/tests/browser/README.md`);
- the production build `client/dist` (`assets/index-Bq89i7Wg.js`, `assets/index-Cx2hTDcQ.css`)
  behind `vite preview` on port 4173, which forwards `/api` to the mock on port 3001, unless a
  file says otherwise;
- the mock `node mock/server.mjs`, started by each script with the fixture, mode and clock it
  names; every network address except localhost blocked in the browser.

Labels: **UI-only** — every business change made through the screens, the script only read the
API (GET); **Integration** — a real browser or Node against the real mock and the build, no
answer changed, states of earlier steps sometimes prepared through the documented API (said in
each script); **TEST-ONLY** — an answer changed, held back or forced, or a control pressed by a
script, inside the browser. Expected HTTP 400/403/404/409/500 answers are answers; "browser
console errors and page errors" counts JavaScript errors and console errors of the app.

| Folder or file | What it is | Command (from the repository root) |
|---|---|---|
| `walkthrough-c1-c11/` | **UI-only**, default fixture, one mock process never restarted, six demo accounts: the report (55 checks), the 98 UI interactions in order (`walkthrough-ui-actions.txt`), every `/api` answer each page received with step and account (`walkthrough-page-requests.txt`), the mock's whole request log (`walkthrough-mock-log.txt`, pages and the script's read-only GETs), the endpoints of `docs/api/README.md` §8 with their status codes (`walkthrough-endpoints.txt`), both CSV files as downloaded, 8 screenshots at 1280 px | `node client/tests/browser/walkthrough-c1-c11.mjs` |
| `walkthrough-clean-start/` | **UI-only**, `MOCK_FIXTURE=clean`: report (10 checks), UI interactions, mock log | `node client/tests/browser/walkthrough-clean-start.mjs` |
| `routes-audit/` | **Integration**: every path of `FRONTEND.md` §4 (29 checks); `routes-landmarks.json` (h1, the two Console lines, landmarks, headings, labels, buttons of each screen); `html/` the rendered HTML of 26 screens at 1280 px (`document.documentElement.outerHTML` after loading); `nu-result.json` the W3C Nu checker's answer for those 26 files (vnu.jar 26.11.28, run locally: 0 errors, 1 warning); 8 screenshots at 360 px. The after-C9 screens were prepared through the API (labelled in the report) | `node client/tests/browser/routes-audit.mjs`, then `java -jar vnu.jar --format json routes-audit/html/*.html` |
| `grading-stand-in/` | The walkthrough and the routes audit again, against a stand-in of the grading environment's static server (not part of the app or the repository: `client/dist`, any other path to `index.html`, `/api` forwarded to the mock), with the static server, the mock and the browser pinned to one CPU (`taskset -c 0`); `summary.txt` has the stand-in's answers, the results, the peak memory of the mock and the CPU affinity of each process. Memory was measured, not limited | `APP_URL=http://localhost:8080 taskset -c 0 node client/tests/browser/<script>.mjs` |
| `phase08-regressions/` | The three Phase 08 regression scripts on the final build, and two of them on the Phase 07 build (`…-on-phase07-build.txt`, served on port 4174), which show the defects D1, D2 and D3 of the report | `node client/tests/browser/revisit-refresh.mjs`, `c10-c11-coordination.mjs`, `c10-c11-late-answers.mjs`; `APP_URL=http://localhost:4174 …` for the Phase 07 build |
| `final-regression/` | `summary.txt`: exit code and counts of every script of the final run, in order; the report of each earlier browser script (C3–C11); `dev-strictmode.txt` (the flow under `vite` dev server with React's StrictMode); `phase03-*.txt` the C1–C2 checks of Phase 03, which are kept outside the repository, and the Nu answer for the 15 screens they saved (`phase03-states-nu-result.json`: 0 messages) | `node client/tests/browser/<script>.mjs` |
| `contract-mock/` | `api-test.txt` (88 passed), `api-client.txt` (18), `setup-risks.txt` (11), `contract-check.txt` (124/124, 31/31, 0 FAIL, exit 0, with its 5 value notes), `contract-check-strict-values.txt` (the same 5 as failures with `--strict-values`), `mock-behaviour.txt` (port, fixtures, reset, tokens, modes), the SHA-256 of the 40 files of `docs/api/`, `mock/`, `tools/` in Phase 07 and Phase 08 (identical) | `node mock/test/api-test.mjs`; `node client/tests/api-client.check.mjs` and `node tools/contract-check.mjs --base http://localhost:3001`, each on a freshly started mock |
| `dependencies/` | `npm audit --json` and `npm audit --omit=dev` of 30 Nov 2026 | in `client/` |
| `build/` | `npm ci` and the build with Node 18.20.8 and Node 22.23.5 in clean copies; `dist.sha256`: both builds are byte-identical to `client/dist` | `npm ci && npm run build` in `client/` |

Nothing here was edited after it was written, apart from copying it into this folder. The
analysis is in the Phase 08 report, which is not part of the repository.
