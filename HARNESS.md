# HARNESS.md — ClubFlow

The harness of ClubFlow: the rules file the assistant reads (`AGENTS.md`), the gates that run
without us, and `AI-LOG.md`. This file says what each part holds, what it caught and what we
changed afterwards. Commits are named by their short hash; dates are Vietnam time.

## 1. Team

| Member | Student ID | Parts of ClubFlow |
|---|---|---|
| Phạm Hoàng Khôi Nguyên | 24127295 | **PA#2:** the Campaign screen, the shared components, integration and documentation (`PROTOTYPE.md`, section 1; commits `72177bb`, `adf19c2`, `2230ba0`, `3b370b4`, `e2bd220`, `8ef8ea0`). **PA#3:** phases 01 to 03: the API contract, the mock, the React foundation, sign-in and the public campaign (C1–C2), and the final review of the source with Khôi (`FRONTEND.md`; `AI-LOG.md` PA#3 entries 1–4, 11–15, 17–18; commits `6759c70`, `1bfe4b1`, `90ef7ed`). **PA#4:** the Express back end and its integration, built and tested together with the team; the PA#4 commits are under his name (`AI-LOG.md` PA4-20, PA4-21). **PA#5:** team preparation and initial implementation (PA5-01 and PA5-02), and harness integration (PA5-03 to PA5-14). |
| Vũ Huỳnh Đăng Khôi | 24127431 | **PA#2:** Application Review and the applicant data (`568d4ae`). **PA#3:** phases 04 to 06: Manage campaign, Interview setup, the application form, My applications, Application Review, Interview Scheduling and its confirmation (C3–C9), and the final review of the source with Nguyên (entries 5–7, 11–15, 17–18; commit `f1d3c5c`, the final PA#3 verification results). **PA#4:** the back end, built and tested together with the team (PA4-20). **PA#5:** reviewed incident 2 and the hook fix `72a57ad` (`AI-LOG.md` PA5-15). |
| Lại Phan Nhật Nam | 24127455 | **PA#2:** Interview Scheduling and the domain-rule checks (`215916d`). **PA#3:** phases 07 to 09: interviews, assessments, results and notifications (C10–C11), the final audit and the first documentation, and the final check of the Markdown files (entries 8–10, 16; commits `56a4f3c`, `0cd11af`, `dd0ff46`). **PA#4:** the back end, built and tested together with the team (PA4-20). **PA#5:** reviewed incident 4 and PostgreSQL text validation (`2dc1331`, `AI-LOG.md` PA5-16). |

## 2. The gates

| Gate | What it checks | Tool | Command | Where it runs | Commit that added it | A run or commit where it went red |
|---|---|---|---|---|---|---|
| Format | The layout of the JavaScript, JSX and CSS in `client/src`, `client/vite.config.js`, `server/src` and `eslint.config.mjs` | Prettier 3.10.2, `.prettierrc.json` | `npm run format:check` | CI, step *Format check*, on every push and pull request; by hand before a commit | `82f6d10` | `checks/gates-first-run.txt`: 90 files on the PA#4 code. CI: [run on `82f6d10`](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47767543346) and [run on `acf8e81`](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47767721859), 90 files each |
| Lint | ESLint's recommended rules on the same files (among them `no-unused-vars`, `no-undef`, `no-control-regex`), and `react-hooks/rules-of-hooks` and `react-hooks/exhaustive-deps` on `client/src`; a warning fails too (`--max-warnings 0`) | ESLint 10.16.0, `eslint-plugin-react-hooks` 7.1.1, `eslint.config.mjs` | `npm run lint` | CI, step *Lint*; by hand before a commit | `82f6d10` | `checks/gates-first-run.txt`: 26 errors (incident 5). CI: [run on `82f6d10`](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47767543346), 26 errors; [run on `0c19cac`](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47767895915), the formatting commit, 1 error and 1 warning (incident 6) |
| Tests | `client/tests/slots.check.mjs` and `setup-risks.check.mjs` compare the client's slot and setup rules with the mock's own functions; then 49 server tests send real HTTP to Express on PostgreSQL: R1–R8, S1–S5, the error envelope, the seed and startup | `node:test`, Supertest, PostgreSQL 17 | `npm test` | CI, step *Tests*, with a `postgres:17` service; by hand before a commit | Server tests `a80ea70`; client checks `6759c70`; the root command `82f6d10` | `4b26080` (2 failing tests) and `48ff5f3` (5 failing tests), each committed with its test failing before the fix (incidents 3 and 4) |
| Browser regression | Campaign publication, slot rules, delayed navigation and stale queries | Playwright 1.63.0 | `npm run test:browser` | CI, Browser regression job | `c743db8` | Historical PA3 Phase 09.2: 17 passes, 5 failures; the CI gate itself was added in PA5 |

**CI.** `.github/workflows/ci.yml` runs on every push and pull request: the original job on `ubuntu-latest`
with Node 22 and a `postgres:17` service, `npm ci --ignore-scripts` at the root and in `server/`,
then the three commands above as three steps. A failing step makes the run red; the later gate
steps still run, so one run shows all three results. The database exists only inside the run and
has no password; the JWT secret is generated and masked in each run. On the PA#5 commits the runs
were red on `82f6d10` (format and lint), `acf8e81` (format) and `0c19cac` (lint), and green from
`72a57ad` on ([run](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47768034079)); the tests passed in every run, 49/49.

**Scope.** The tests (`server/test`, `server/testing`, `client/tests`), the PA#3 mock, the PA#2
prototype, the lecturer's `tools/contract-check.mjs` and the Markdown files are outside the
formatter and the linter, and have been since the first run. A change to a test file is a change
to a gate, so the history of each test shows only changes to what it tests; the checker must stay
unchanged; and Prettier would rewrite the tables of the earlier `AI-LOG.md` entries.

**Nothing weakened.** No rule is switched off, no test is skipped, and every CI step can fail.
The source holds no `eslint-disable` comment: the four it had were removed (incident 6). The only
rule options, `argsIgnorePattern` and `caughtErrorsIgnorePattern` set to `^_`, were in the first
configuration before its first run: a parameter named with a leading underscore is unused on
purpose, as `_req` in `server/src/app.js`.

All four gates passed in a fresh checkout of `ef34c3d` with Node.js 22 and a disposable PostgreSQL 17 database. The complete observed output is in `checks/gates-final.txt`. Both jobs passed on the subsequently tagged release `02b8abf` ([CI run 47829352214](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47829352214)). In a separate release review shared by Nguyên on 7 December, Claude reported all four gates passing again from a fresh clone of that tag (13 + 11 client checks, 49 server tests, 22 + 7 browser checks), with the rebuilt client matching the tracked `dist`. The raw transcript of that separate review was not supplied; its result is a reported check, distinct from the retained raw output at `ef34c3d` and the directly checked CI result. This closing revision changes documentation only; the tested source, dependencies, contracts, build, tests and gate configuration are unchanged. See PA5-24 and `git diff --name-only 02b8abf final` for the release delta.

**Additional browser gate.** Commit `c743db8` adds a separate Chromium job. It builds the client and runs `review-fixes.mjs` and `c5-c7-corrections.mjs` against the PA3 mock. Both CI jobs passed in [run 47817622243](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47817622243). The Mac run passed 22/22 and 7/7 checks with zero browser console/page errors and zero external network requests (`checks/pa5-enhancement/browser-regression-mac.txt`). This supplements the Express/PostgreSQL tests; it is not an end-to-end test against Express.

## 3. How to run them

From a fresh copy, with Node.js 22 and Docker (any PostgreSQL 17 server works instead). The submitted ZIP contains the Git history and tag; the grader can clone the extracted repository locally without access to the private GitHub repository:

```sh
git clone --no-local /path/to/extracted/ClubFlow ClubFlow
cd ClubFlow && git checkout --detach final
npm ci --ignore-scripts                    # Prettier and ESLint (root package-lock.json)
npm ci --prefix server --ignore-scripts    # the server's dependencies, for the tests
docker run -d --name clubflow-db -p 127.0.0.1:5432:5432 \
  -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=clubflow postgres:17
cp server/.env.example server/.env
```

In `server/.env`, give the two empty variables a value and keep the other four (`PORT`,
`UPLOAD_DIR`, `DEMO_NOW`, `DEMO_CLOCK`) as they are:

```sh
DATABASE_URL=postgresql://postgres@localhost:5432/clubflow   # an empty database whose user may create schemas
JWT_SECRET=                                                   # the output of: openssl rand -hex 32
```

Run the original three gates from the repository root (the fourth, browser regression, follows below):

```sh
npm run format:check
npm run lint
npm test
```

`npm test` creates and drops its own schema for each server test and needs no `npm run seed`.

For the browser gate, with ports 3001 and 4173 free:

```sh
npm ci --prefix client --ignore-scripts
npx playwright install chromium
npm --prefix client run build
npm run test:browser
```

Ubuntu CI installs Chromium with `--with-deps`.

Actions page: <https://github.com/PhamNguyenn910/ClubFlow/actions> (a private repository; the
runs are also in `checks/ci-runs.png`).

## 4. Rules file timeline

`git log --follow -p -- AGENTS.md` shows every row. The PA#4 text replaced in PA#5 is kept word
for word in `docs/harness/PA4-engineering-rules.md`.

| Date | Commit | Line added, changed or removed | What made us change it |
|---|---|---|---|
| 2026-11-09 | `72177bb` | Created: the PA#2 rules (static HTML and CSS, the JavaScript-off main flow, the ClubFlow scenario, a never list). | Team decision: the rules file was the first commit of the project (`AI-LOG.md` PA#2 section 6). |
| 2026-11-09 | `8ef8ea0` | Removed "Do not use AI assistance to conceal provenance or invent Git activity; commits must reflect genuine work and verification." Added "Do not claim a feature or test passed unless the corresponding behavior or check has been verified." | `AI-LOG.md` PA#2 sections 5 and 6: no official W3C result was available, so the pages could not be called W3C-valid, and verified local results had to be kept apart from checks never run. |
| 2026-11-30 | `6759c70` | Rewritten for PA#3 inside the PA#3 integration commit: React and Vite, contract first in `docs/api/`, the mock, relative `/api` paths, the four states of a screen, routing and sign-in. | The PA#3 architecture (`AI-LOG.md` PA#3 entries 1–4). |
| 2026-11-30 | `0cd11af` | Added `slots.check.mjs` to the list of checks, and "After a change to the slot rules of the front end (`client/src/utils/slots.js`), also `node client/tests/slots.check.mjs`". | `AI-LOG.md` PA#3 entry 15: the C4 note ignored windows that touch; `slots.check.mjs` was written to compare the client's slot rules with the mock's. |
| 2026-12-04 | `d77b145` | Rewritten for PA#4, with section 2 "Contract first, tests first": "Never change an existing test, contract or seed merely to make a failing check pass", "No `.skip`, `.only` or todo tests", the lecturer's checker kept unchanged; the server rules R1–R8 and S1–S5. | Team decision for PA#4 to work test-first (`AI-LOG.md` PA4-04, PA4-05). |
| 2026-12-07 | `9314f2e` | Shortened to one page; the PA#4 text moved to `docs/harness/PA4-engineering-rules.md`. Kept: "Never claim a check passed unless it was run and its output read" and "Never edit, skip or loosen a test, the contract or the seed to make a check pass". Changed: the `slots.check.mjs` line of `0cd11af` became part of `npm test`, with the three gate commands. | The rubric's two-minute rules file; the gates of section 2 (`AI-LOG.md` PA5-10). |
| 2026-12-07 | `9314f2e` | Added "Never add `eslint-disable`, switch a lint rule off or make a CI step unable to fail. Fix the code, or give the reason in HARNESS.md and the commit message." | Incidents 5 and 6. |
| 2026-12-07 | `9314f2e` | Added "A protected route checks the token before it reads the body: no valid token means 401, even for a broken body." | Incident 3. |
| 2026-12-07 | `9314f2e` | Added "Text PostgreSQL cannot store (U+0000, a lone surrogate) gets a 400 or a denied sign-in, never a 500." | Incident 4. |
| 2026-12-07 | `9314f2e` | Added "A screen acts on an answer only while the user is still on it: a late answer never navigates." | Incident 2. |
| 2026-12-07 | `9314f2e` | Added "The assistant commits or pushes only when a member asks, under that member's name with a `Co-Authored-By` line. It never merges into `main`, tags `final`, force-pushes or rewrites history." | Team decision for PA#5 (`AI-LOG.md` PA5-13 and PA5-14). |
| 2026-12-07 | `ef34c3d` | Added browser regression command and rule; check both CI jobs before tagging. | Verified gate in `c743db8`, especially incidents 1 and 2. |

## 5. Self-review

Six incidents where the assistant got something wrong, from PA#3, PA#4 and the final build. Four
were caught by an automated check: incidents 3 and 4 by a test, 5 and 6 by the linter.

### Incident 1 — PA#3, C3: publication refused windows that 20-minute slots serve

- **What the assistant produced.** Claude's PA#3 publication rule (`docs/api/02-campaign.md`,
  `mock/lib/campaign.mjs`, `client/src/utils/slots.js`): every availability window had to hold
  a 15-minute slot counted from the start of the earliest window. Windows 09:00–09:20,
  10:20–10:40 and 11:00–11:20 were refused with 400 on the second window, although the mock's own
  scheduling places a 20-minute interview in each.
- **Caught by.** An outside review of the Phase 09.2 build (the third GPT review, `brief.md`
  request 16), reproduced with the client's and the mock's own functions. On that build
  `client/tests/browser/review-fixes.mjs` gave 17 passed and 5 failed; on the fixed one 22
  passed (`AI-LOG.md` PA#3 entries 17 and 18).
- **Fix.** A campaign is published when one slot duration of 15, 20 or 30 minutes gives every
  window a slot of its own. The contract (with a `## Changes` line), the mock and the client
  changed together; `slots.check.mjs` gained the 20- and 30-minute grids.
- **Fix commit.** `1bfe4b1`
- **Rule.** None added: the contract-first rule made the fix start in `docs/api/`, and the line
  of `0cd11af` already sent every change of `slots.js` through `slots.check.mjs`, which now runs
  in `npm test` and in CI.

### Incident 2 — PA#3, C5: a late answer moved the applicant to another page

- **What the assistant produced.** Claude's `client/src/pages/apply/ApplicationForm.jsx`
  navigated to the new application when the `201` arrived, even after the applicant had left
  the form: with `MOCK_MODE=slow`, Student B sent an application, opened Notifications while
  it was being sent, and was taken to `/applicant/applications/A09`.
- **Caught by.** The same outside review; confirmed by reading the form, then by two checks of
  `review-fixes.mjs` in slow mode that failed on the old build and pass on the fixed one.
- **Fix.** The form keeps a `mounted` ref and acts on the answer only while it is still on the
  screen, for a new application and for `409 DUPLICATE_APPLICATION`.
- **Fix commit.** `1bfe4b1`
- **Rule.** Added in PA#5: "A screen acts on an answer only while the user is still on it: a
  late answer never navigates."

### Incident 3 — PA#4, S4: no token and a broken body gave 400 instead of 401

- **What the assistant produced.** Codex's `server/src/app.js` parsed JSON for the whole app
  with `app.use(express.json(...))` before any route checked the token, so
  `PATCH /api/applications/A01` with no token and the body `{` answered 400; an unknown `/api`
  path answered with Express's HTML page.
- **Caught by.** A test: `server/test/errors.test.js`, committed failing in `4b26080`
  (`expected 401 "Unauthorized", got 400 "Bad Request"`; `AI-LOG.md` PA4-15, row "P13 access
  regression"; `docs/verification/pa4/RED_GREEN_HISTORY.md`).
- **Fix.** Each route checks the token first and parses JSON after `authorize`; unknown `/api`
  paths get the JSON error envelope.
- **Fix commit.** `1bb2185`
- **Rule.** Added in PA#5: "A protected route checks the token before it reads the body: no
  valid token means 401, even for a broken body."

### Incident 4 — PA#4: text PostgreSQL cannot store gave 500

- **What the assistant produced.** Codex's validation let through strings with U+0000 or a lone
  surrogate. PostgreSQL refused them on write and the server answered 500: screening notes and
  messages, campaign texts, multipart application fields, assessments, and the sign-in.
- **Caught by.** An independent review (F06 in `brief.md`, PA4-17: screening accepted an
  internal note with an escaped NUL), then `server/test/persisted-text.test.js`, committed
  failing in `48ff5f3`: five tests got 500 where they expected 400.
- **Fix.** `isStorageText` in `server/src/domain/http.mjs`: such text gets a field error 400, or
  a denied sign-in, before the database is reached.
- **Fix commit.** `2dc1331`
- **Rule.** Added in PA#5: "Text PostgreSQL cannot store (U+0000, a lone surrogate) gets a 400 or
  a denied sign-in, never a 500."

### Incident 5 — final build: imports copied from the mock and never used

- **What the assistant produced.** Codex ported the PA#3 mock's `mock/lib/schedule.mjs` to the
  server as two files, `server/src/domain/availability.mjs` (`0d29b30`) and `schedule.mjs`
  (`b453dd4`), and copied the mock's whole import block into both: 15 imported names in
  `availability.mjs` and `mergeSpans` in `schedule.mjs` were never used. `applications.mjs`
  (`scheduleConfirmed`), `interviews.mjs` (`issue`, `plural`) and `results.mjs` (`forbidden`)
  had the same leftovers.
- **Caught by.** The linter on its first run: `no-unused-vars`, 20 of the 26 errors
  (`checks/gates-first-run.txt`).
- **CI run.** [Run on `82f6d10`](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47767543346): *Lint* failed with the same 26 errors.
- **Fix.** The 20 names removed. The six other errors were not defects and were fixed without
  changing a rule (`AI-LOG.md` PA5-05).
- **Fix commit.** `acf8e81`
- **Rule.** Added in PA#5: the three gates pass before every commit, and "Never add
  `eslint-disable`, switch a lint rule off or make a CI step unable to fail".

### Incident 6 — final build: a hook rule silenced in advance

- **What the assistant produced.** Claude's PA#3 code had four `eslint-disable` comments for
  `react-hooks/exhaustive-deps`, one in `client/src/hooks/useApiData.js` and three in
  `client/src/pages/ApplicationReviewPage.jsx` (`6759c70`), written while the project had no
  linter. The first lint run passed because the comments hid the rule.
- **Caught by.** The linter on the formatting commit: Prettier moved the dependency array of
  `onDecided` to its own line, the `eslint-disable-line` comment no longer covered it, and
  ESLint reported the missing dependency and the unused directive. A search for
  `eslint-disable` found the other three.
- **Formatting commit and its CI run.** `0c19cac`, [run](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47767895915): *Lint* failed (1 error, 1
  warning).
- **Fix.** The four comments removed and the code changed so that the rule holds (`AI-LOG.md`
  PA5-07). The PA#3 browser suites and the C1–C11 walkthrough pass on the rebuilt
  `client/dist` (PA5-08).
- **Fix commit.** `72a57ad`, [run](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47768034079) green.
- **Rule.** Added in PA#5: "Never add `eslint-disable`, switch a lint rule off or make a CI step
  unable to fail. Fix the code, or give the reason in HARNESS.md and the commit message."

### 5.1. Consolidated regression evidence

| Incident | RED evidence | GREEN evidence | Preventive gate |
|---|---|---|---|
| 1 — publication | PA3 Phase 09.2 historical browser failures | `1bfe4b1`; Phase 09.3 browser log | Browser regression and slot tests |
| 2 — late navigation | PA3 Phase 09.2, two C5 failures | `1bfe4b1`; both C5 checks pass | Browser regression |
| 3 — auth precedence | `4b26080` | `1bb2185` | Server tests |
| 4 — invalid stored text | `48ff5f3` | `2dc1331` | Server tests |
| 5 — unused imports | `82f6d10`, lint errors | `acf8e81`, lint corrections | ESLint |
| 6 — hook dependencies | `0c19cac`, lint failure | `72a57ad`, green CI | ESLint and browser regression |

The team inspected the retained PA3 RED report (17 passes, 5 failures) and GREEN report (22 passes, no failures). The `errors.test.js` blobs at `4b26080` and `1bb2185` match exactly; so do `persisted-text.test.js` at `48ff5f3` and `2dc1331`. The Mac browser run has 29 passing checks, and the browser CI job passed.

Evidence: `checks/pa5-enhancement/incident-evidence.txt`, `checks/pa5-enhancement/browser-regression-mac.txt` and [CI run 47817622243](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47817622243).

Historical runs were inspected, not rerun in this enhancement. Incidents 1 and 2 were initially found by external review and later reproduced by automated checks, not originally caught by PA5 CI.

## 6. Human gates

Steps in ClubFlow that one command cannot undo:

| Step | Who ran it | Where it is recorded or enforced |
|---|---|---|
| `npm run seed`: drops and rebuilds every ClubFlow table of the database in `DATABASE_URL` | Only on databases made for it: the assistants on throwaway databases (Codex, PA4-14 to PA4-17; Claude, PA4-18 and PA5-08), the team on its Mac in the official-image run (PA4-19) | `AGENTS.md` never list ("never run `npm run seed` on a database that may not be wiped"); `BACKEND.md`, section 2; each test seeds its own schema (`server/testing/fixture.js`) |
| Confirming a schedule (the interviews become read-only) and publishing results (every applicant is notified) | An Executive account, in the app; tests and checks only on throwaway schemas and databases | Server rules R6–R8 and their tests (`server/test/schedule.test.js`, `results.test.js`); `docs/harness/PA4-engineering-rules.md`, section 10 ("never bypass a rule of the flow … never add a hidden shortcut for grading") |
| Uploading a CV | Only the nine synthetic PDFs of `server/src/fixtures/cv/` and files made by the tests; no real student's CV | `AGENTS.md` never list ("never put a real student's CV or personal data in a prompt, the seed or a test") |
| Committing and pushing the PA#5 work to GitHub | Claude, at Nguyên's request, for the earlier harness commits; Nguyên personally integrated the screenshot and later documentation | `git log` (author and trailer of each commit); `AGENTS.md` never list ("only when a member asks"); `AI-LOG.md` PA5-13 |
| Release tag and submission | Nguyên, the team representative, owns these actions; the tag on `02b8abf` was verified on GitHub and in the prior archive. No merge to `main` is needed. | `AGENTS.md` never list; `AI-LOG.md` PA5-14, PA5-23 and PA5-24; the `final` Git ref identifies the submitted revision |

Work we did not hand to the assistant:

- **The tag `final`, the screenshot of the Actions page and the submission.** The tag decides
  which commit PA#6 runs, and a submission cannot be taken back with one command. `AI-LOG.md`
  PA5-14, human operations with ChatGPT guidance.
- **The score we claim.** The assistant proposes, the team decides: PA#3 entry 16, *Rejected*
  (the proposed 95 was not kept on the assistant's word), PA4-20 (the team kept 92).
- **The official-image run of PA#4,** done by the team on a team Mac (PA4-19), after the
  assistant's run with stand-in images (PA4-18).

**Secrets.** Retained history scans found no matches requiring review under their configured secret patterns. No `.env` file was ever tracked. On 7 December
2026, before the PA#5 commits, `python3 tools/audit-pa4-history.py` read every blob of every ref
(76 commits, 983 blobs) and reported 0 matches; a wider scan, which also flags any `JWT_SECRET`
assignment, found five lines, all variable names or a log line, not secrets (`AI-LOG.md`
PA5-09). The files added in PA#5 hold no secret value. `server/.env.example` lists the six
variables; `DATABASE_URL` and `JWT_SECRET` have no value, and the four with a value are settings
without secrets that the demo needs (the port, the upload folder, the demo clock). CI uses a
database without a password that exists only in the run and a JWT secret generated for each run.

**Additional human verification, 7 December 2026.** Nguyên ran `python3 tools/audit-pa4-history.py` on the Mac at HEAD `c743db8`: 90 reachable commits, 1,111 unique blobs, 908 unique paths and zero matches requiring review. Output: `checks/pa5-enhancement/history-audit.txt`. This is a pattern-based audit, not a guarantee that every possible secret is absent.

The closing review confirmed the prior release tag `02b8abf`, the successful CI run on that commit and the matching 93-point assessment. PA5-24 closes the historical status notes for this verification and records the documentation-only correction. The human release boundary remains the same: the representative controls the `final` ref and Classroom submission; `git rev-parse final` identifies the exact build, rather than a self-referential hash embedded in this document.

**Recovered human approval evidence (7 December 2026).** S1 entry 02 records the requester's choice to keep responsibility for selecting options and reviewing errors. S2 section 2 quotes the approval of the proposed harness configuration. S3 p. 21 records Nguyên's later express authorization for Claude to create the repository, commit and push; this superseded the earlier plan for manual integration of those initial changes. Nguyên retained the screenshot task and later performed the Git integration and fresh-copy verification (`ccc6373`, `923c4fc`), because these establish the evidence and the intended build. Release approval, tagging and Classroom submission are distinct human responsibilities; the earlier authorization to let Claude push did not delegate them. PA5-21–23 and `docs/verification/pa5/conversation-evidence/Conversation_Evidence.md` link these actions to the supplied records. The original logs do not establish individual PA4 authorship or prove that the member reviews were performed without assistance.


## 7. What we would change

On our next project we would set up CI with the formatter, the linter and the tests on the first
day, before the first feature. The linter arrived here in PA#5, and its first runs found the 20
imports Codex had copied from the mock in PA#4 (incident 5) and a hook rule Claude had silenced in
PA#3 (incident 6); on the first day, each would have been a red run in front of the commit that
caused it, while the change was still fresh. CI from the start would also have given us an
Actions history across the milestones, which this dossier cannot show: our first run is from
PA#5.

The browser regression suite was promoted to a recurring CI gate in `c743db8`. This improves future defect detection but does not create a CI history before PA5.

## PA6 verification update — 27 December 2026

The PA5 records above describe the two jobs at that release. The current .github/workflows/ci.yml adds a third job, pa6-real-backend, for PA6 UI tests against Express and PostgreSQL. Check all three jobs on the revision to be demonstrated. The local shared-context diagnostic and W3C checks are separate.

The PA6 Retry rule in AGENTS.md clarifies the earlier PA4 wording. One user action retries each relevant failed resource once and preserves successful data. See 134cc48 and a6dd9f7.
