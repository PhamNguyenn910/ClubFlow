# AI Usage Log — ClubFlow PA#2

**Course:** CSC13008 Web Application Development — 24KTPM1, Semester 1 (2026–2027)
**Project:** ClubFlow — Responsive Prototype
**Tool:** ChatGPT (OpenAI)

This log records the main development requests, the proposed results, what was changed or rejected, and the evidence used to evaluate those decisions. The prompts are translated from Vietnamese; their sequence and context are recorded in `brief.md`.

## 1. Requirement analysis and choice of implementation

**Asked:** Analyze the Session 5 materials, PA#2 rubric and ClubFlow brief before generating code. Identify the three Executive screens, the eight **Fix these** issues, and the constraints that could cause a prototype to fail grading.

**AI output:** A three-page flow, **Campaign → Review → Scheduling**, with suggested screen content and implementation options.

**Kept:** We chose static HTML and a shared plain-CSS system. This fits the rubric's direct-file, JavaScript-disabled checks without depending on a build process or remote resources. All main navigation uses relative file links.

**Changed / rejected:** We did not turn PA#2 into a React or backend project. We also did not copy the reference screens literally: the sample dates, scheduling totals, application details and conflict scenarios had to follow the actual ClubFlow rules rather than reproducing errors shown in the references.

**How checked:** `index.html`, `review.html`, `schedule.html`; `PROTOTYPE.md` sections 3–4; `python3 tools/check_consistency.py`.

## 2. Three-screen implementation and functional review

**Asked:** Implement the code for the three screens, organize the shared files, and then inspect the result for unfinished controls or missing workflow states.

**AI output:** Three static pages, reusable styles, eight application records, sample CV PDFs and CSV exports. The initial implementation emphasized layout but did not fully connect all draft, decision and scheduling controls.

**Kept:** Independent application IDs for applicants applying to multiple positions; realistic sample data across the three screens; navigation that works when JavaScript is off.

**Changed / rejected:** We did not accept visible buttons as proof of functionality. A later implementation added browser-local draft handling, application filtering and decisions, interview assignment validation, and a confirmed read-only state. These remain prototype enhancements rather than server-backed features.

**How checked:** `js/shared.js`, `js/campaign.js`, `js/review.js`, `js/schedule.js`; `checks/browser-interactions-local.txt` and `checks/local-core-tests.txt`.

## 3. Design revision and responsive regression

**Asked:** Improve visual consistency using Warm Cream, Soft Sage and Dark Espresso; inspect all layouts, including mobile, rather than relying on a desktop screenshot.

**AI output:** Shared color and spacing tokens, card and table layouts, responsive breakpoints, and a calmer interface across all three screens.

**Kept:** Shared CSS in `css/base.css`, with separate stylesheets for Campaign, Review and Scheduling; a deeper sage accent for readable primary buttons.

**Changed / rejected:** In an earlier mobile layout, table-row styling risked overriding rows hidden by the review filters. The styles were adjusted to keep hidden rows hidden. A responsive audit also found applicant-name links shorter than the 44 px standalone-target requirement; `css/review.css` was updated with a 44 px minimum height. We avoided hiding page-level horizontal overflow as a substitute for fixing it.

**How checked:** Nine JS-disabled Chromium viewport captures at 360, 768 and 1280 px; `checks/responsive-summary.md`, `checks/responsive-results.json`, `screenshots/`, and `checks/contrast-results.txt`.

## 4. Application decisions and interview constraints

**Asked:** Recheck functional edge cases, particularly individual application decisions, actual scheduling conflicts, unassigned candidates, and whether an invalid draft can be confirmed.

**AI output:** Local state management for applicant status and notes; generation and editing of interview slots; rules for availability, room/interviewer overlap and approval.

**Kept:** Each application is reviewed independently. Shortlisted means eligible for scheduling, not final acceptance. The initial example has 2 Proposed, 1 Conflict and 1 Unassigned assignment; A001 and A002 genuinely overlap because they belong to the same applicant.

**Changed / rejected:** We rejected treating a Conflict banner as sufficient without a matching conflict in the timetable. We also rejected enabling confirmation while required assignments are invalid, and rejected updating both applications simply because the applicant is the same person. During the static-screen audit, the placeholder Edit/Resolve/Assign slot buttons were non-interactive when JavaScript was disabled; we replaced them with native links to specific resolution examples, without changing the working JavaScript-based editor.

**How checked:** `node tools/test_core_v3.mjs` reports 14 domain checks covering counts, overlapping assignments, generation, constraints, persistence and reset; `node tools/test_interactions.mjs` checks the shared module and page scripts. `checks/browser-interactions-local.txt` also records the visible blocked-confirmation state. The Node scripts overlap and should not be counted as 28 independent domain tests.

## 5. Evidence review and limitations

**Asked:** Prepare responsive evidence, run consistency and interaction checks, and organize the documentation for the PA#2 submission.

**AI output:** Nine full-page screenshots, test outputs under `checks/`, a documented prototype and a rubric-aligned assessment.

**Kept:** Observed local test outputs are saved rather than merely listing expected results. The responsive records include viewport width, page overflow and a mobile tap-target audit. The screenshot capture used the source HTML and exact CSS content in Chromium with JavaScript disabled; the CSS was temporarily inlined in the capture browser because local URL navigation was restricted in that environment.

**Changed / rejected:** The local structural checker cannot certify W3C HTML validity. We therefore added a separate official Nu API check (`tools/validate_w3c.py`), and treat its three saved responses as evidence only if the service actually returned results. The local demonstration is not evidence of production authentication or server-side persistence.

**How checked:** `checks/local-structure-results.txt`, `checks/local-core-tests.txt`, `checks/responsive-summary.md`, `screenshots/README.md`, and `TEST_GUIDE.md`.

## 6. Final review of documentation and version history

**Asked:** Complete AI-LOG and Self-Assessment using the earlier IA feedback: show real prompts, concrete AI mistakes, observed checks and decisions rather than generic approval. Preserve working source files and package the repository with Git history.

**AI output:** A task-based log, a seven-criterion team assessment and a documented project structure.

**Kept:** Each entry states a specific request, a decision and where that decision can be verified. The final repository records the rules file, the three screens, responsive evidence, documentation, and a scheduling verification note in separate commits.

**Changed / rejected:** We removed inaccurate statements that the repository had no commits after the Git history was created. We also separated verified local test results from checks that have not been evidenced by an official validator.

**How checked:** `git log --oneline` (rules-file commit first, followed by feature, testing and documentation commits), `git status`, and the files referenced throughout this log.

## Reflection

The most useful AI assistance was in generating a structured starting point and exposing alternatives. The important quality decisions came from checking those results against the rubric and the ClubFlow rules: keeping the JavaScript-off flow, fixing mobile interaction details, ensuring the scheduling conflict is real, and withholding claims that cannot be backed by the available test evidence.

## PA#3

**Tool** for every request below: Claude (Anthropic), in the claude.ai app; the model version was
not recorded. The requests are pasted as sent in `brief.md`; each entry gives its number there.
The assistant's checks ran in its own Linux environment (Node 22.23.5 and 18.20.8, Chrome for
Testing 153 driven by Playwright 1.63.0, `vnu.jar` 26.11.28), not on the team's machines; the
`README.md` of each folder of `docs/verification/` says so. Labels as in
`docs/verification/phase08-final-audit/README.md`: *UI-only* (every change made through the
screens), *Integration* (no answer changed), *TEST-ONLY* (one answer changed, held back or forced,
or a control pressed by a script), *Inspection* (read in the source, not run).

**How this part was written.** Entries 1 to 10 were assembled on 30 November 2026, during the
documentation request (entry 10), from the requests in `brief.md`, the assistant's phase reports
(kept outside the repository) and the outputs in `docs/verification/`; they were not written entry
by entry as each task ended, as `AGENTS.md` §12 asks. Entry 11 was written at the end of its own
task. "The team's review" in an entry is what the team wrote about
its review in the next request.

> **PENDING TEAM ACTION.** (1) Replace each `[TEAM: commit]` with the hash or hashes from
> `git log`. (2) Replace each `[TEAM: review tool]` with the tool used for that review (for
> example ChatGPT), or "none". A review made with another assistant is a task of its own: give it
> its own entry, with its actual prompt and output. (3) Fill in entries 10 and 11 after reading the
> packages.

### 1. Phase 01 — requirement analysis, PA#2 audit and API contract

- **Task:** Analyse the rubric, the brief, the product owners' decisions and the PA#2 repository;
  write the API contract in `docs/api/` and the PA#3 rules file before any mock or front-end code.
- **Request:** `brief.md`, request 1 (29 Nov 2026, 17:25, UTC+7).
- **AI output:** `docs/api/README.md` and `01-auth.md` … `09-notifications.md` (31 endpoints, 114
  executable examples); `AGENTS.md` rewritten for React and the contract; `FRONTEND.md` started
  (Demo accounts final, the other sections placeholders, the decisions without links); a report
  with an audit of PA#2 and 14 points for the team. No mock, no front end, no commit.
- **Kept:** the endpoint structure, one error shape, the demo accounts and privacy rules, genuine
  First-Fit, applications closed before confirmation, a published version beside a working copy,
  sign-out in the client with no endpoint, and immediate visibility of a screening decision as a
  provisional team decision (request 2, §8.1 items 1, 2 and 4–10).
- **Changed:** the team's review ("an independent review has identified several issues", request 2)
  sent back eight issues: no way to create a campaign from nothing for C3 (01); when CV screening
  results become visible was not stated (02); the demo clock's step at confirmation was written as
  a business rule, and an interview could be assessed before it had ended (03); the working copy
  and the published version did not follow the same rules (04); required, optional and nullable
  were mixed up (05); the slot duration could change in two places with no rule for the draft
  (06); a `500` or a lost connection could end the session (07); `AGENTS.md` lacked the
  verification requirements (08). Also §8.2: natural and early closing told apart.
- **Rejected:** (a) the report's point that PA#4's server must implement the same clock step at
  confirmation: "PA#4 must not automatically advance real business time when a schedule is
  confirmed" (§8.1 item 3). (b) An alternative the report offered without recommending it, that
  *Generate* keep hand-placed rows so that a conflict shows right after generation: "Do not
  deliberately generate overlapping assignments" (§8.1 item 1). (c) The audit line "8 commits in
  31 minutes" about the PA#2 history as a ground for any conclusion: "Do not infer that old commits
  were fabricated solely because their timestamps are close together" (§8.5).
- **How checked:** by the assistant: the checker byte-identical to the lecturer's file; the
  official checker against a throwaway replay stub, 114/114 and 31/31, which shows only that the
  examples are well-formed (the report says so); the example payloads recomputed from the start
  data by a scratch script. No mock existed, so no behaviour was verified. By the team: the review
  behind request 2 (`[TEAM: review tool]`).
- **Evidence:** `brief.md`, requests 1 and 2. The stub and the scratch script were not kept; there
  is no evidence folder for this phase.
- **Commit reference:** `[TEAM: commit]`

### 2. Phase 01.1 — contract corrections

- **Task:** Correct the eight issues and apply §8.1–8.6 in the contract; no mock, no front end.
- **Request:** `brief.md`, request 2 (30 Nov 2026, 04:56), two texts sent together.
- **AI output:** the corrected contract: 31 endpoints, 124 examples, 23 error codes (new
  `INTERVIEW_NOT_FINISHED`), new fields `closedEarly` and `finished`, start-up options
  `MOCK_FIXTURE` and `DEMO_CLOCK`; `docs/api/README.md` §12 with the team decisions and the open
  reading of PO-10; `AGENTS.md` §11 with the checks of "done"; each change with its line in
  `## Changes`. The report also withdrew the Phase 01 remark on the PA#2 commit times.
- **Kept:** all of it: "The Phase 01.1 API Contract is approved as the implementation baseline"
  (request 3).
- **Changed:** none.
- **Rejected:** none.
- **How checked:** by the assistant: static and replay-based only (124/124 and 31/31 against a
  replay stub, a scratch lint of the ten files, table rows, error codes against the table); its
  report says that none of it is the official verification. By the team: the review behind request
  3 (`[TEAM: review tool]`).
- **Evidence:** `docs/api/*.md`, sections `## Changes`; `docs/api/README.md` §12.
- **Commit reference:** `[TEAM: commit]`

### 3. Phase 02 — mock server and official contract verification

- **Task:** The stateful mock: `mock/server.mjs`, `mock/data/`, Node's built-in modules only, four
  modes, two fixtures, the demo clock; the official checker against it; no React.
- **Request:** `brief.md`, request 3 (30 Nov 2026, 05:20).
- **AI output:** `mock/server.mjs`, `mock/lib/`, `mock/data/` with eight regenerated sample CVs,
  `mock/test/api-test.mjs`, `mock/README.md`, two rows added to `AGENTS.md`; `docs/api/` unchanged.
- **Kept:** all of it: "The mock implementation is approved"; "We accept the two additions to
  AGENTS.md" (request 4).
- **Changed:** none by the team. Found and fixed by the assistant in the same run, without a
  separate instruction: a CV layout embedding two fonts, which could not keep the contracted file
  sizes; two lines past the right margin of a CV, seen by rendering A01 to an image; a behaviour
  test that hung because it never read its socket (a fault of the test); `readBody` waiting for
  ever when a client disconnected in the middle of a body (by reading the code; no test covers
  it); `savedAt` not set when a rejection removed an assignment.
- **Rejected:** none. Request 4 told the assistant not to "fix" the five `--strict-values`
  failures (PDF and CSV bodies) with empty files or a changed checker; it had not proposed that.
- **How checked:** by the assistant, on Node 22.23.5 and 18.20.8: the official checker on a freshly
  started mock 124/124, 31/31, 0 FAIL, exit 0 (5 notes on file answers); `--strict-values`
  119/124, the 5 file answers failing; behaviour tests 88 passed. By the team (request 4): the same
  four results "reproduced" against the delivered ZIP, the contract and the checker unchanged
  (`[TEAM: review tool]`).
- **Evidence:** `docs/verification/phase02-mock/` (`contract-check.txt`,
  `contract-check-strict-values.txt`, `api-test.txt`, `node18-contract-check.txt`,
  `node18-api-test.txt`, `modes.txt`, `mock-request-log.txt`).
- **Commit reference:** `[TEAM: commit]`

### 4. Phase 03 — React foundation, routing, sign-in and the public campaign (C1–C2)

- **Task:** The React app in `client/` with the approved stack; routes and role guards; sign-in,
  the stored session and `returnTo`; the shared API module; C1 and C2.
- **Request:** `brief.md`, request 4 (30 Nov 2026, 07:18).
- **AI output:** `client/` with `client/src/api/client.js`, `client/src/auth/AuthContext.jsx`,
  `RequireRole.jsx`, `client/src/hooks/useApiData.js`, the loading, error and empty states, C1 and
  C2, placeholders for C3–C11, `client/dist/` and `client/tests/api-client.check.mjs`.
- **Kept:** the architecture ("suitable for the remaining phases") and the Forbidden screen for
  another role's route (request 5).
- **Changed:** the team's review found that `client/src/api/campaign.js` called `GET /api/campaign`
  with `auth: false`, so a signed-in user's request carried no token, while rubric criterion 2 asks
  for `Authorization: Bearer` on every request after sign-in. We told it to remove the override and
  to extend the API-module test to signed-out and signed-in use (request 5, §3); done in entry 5.
  Found and fixed by the assistant in its own run: `api/client.js` reported a wrong path in the
  code as "The server could not be reached" (`api-client.check.mjs`, 15 of 16 on its first run);
  two Executive links both named "Campaign" (seen on the 360 px screenshot); `PageHeader` rendering
  a `<header>` inside `<main>`; `Object.hasOwn`, which older Safari lacks.
- **Rejected:** none.
- **How checked:** by the assistant: the build on Node 22 and 18, byte-identical; 32 checks of C1,
  C2 and routing on `vite preview` and again on a plain static server; four modes, the mock
  stopped and the browser offline (13); 11 screens at 360, 768 and 1280 px (37); Nu 0 errors on 15
  rendered screens; API module 16/16; checker 124/124. By the team (request 5): checker 124/124 and
  31/31, API module 16/16, contract, mock and checker unchanged, build checksums matching
  (`[TEAM: review tool]`).
- **Evidence:** `docs/verification/phase03-frontend/`.
- **Commit reference:** `[TEAM: commit]`

### 5. Phase 04 — Manage campaign and Interview setup (C3–C4)

- **Task:** C3 and C4 on the existing foundation, and the correction of entry 4.
- **Request:** `brief.md`, request 5 (30 Nov 2026, 08:17).
- **AI output:** `/executive/campaign` (`client/src/pages/campaign/`: rows of positions and
  windows, Save as Draft, Preview Campaign, Publish Campaign, Close Applications) and
  `/executive/interview-setup` (`client/src/utils/setupForm.js`: a question before saving when the
  stored availability may no longer cover interviews); `client/src/api/campaign.js` without
  `auth: false`; `api-client.check.mjs` extended to 18 checks.
- **Kept:** the six decisions the report put to the team (campaign editing, publication, keyboard
  submission, server-time validation, setup warnings, incomplete empty-mode answers), accepted in
  request 6.
- **Changed:** the team's review compared `stillCovers()` in `client/src/utils/setupForm.js` with
  the availability check in `mock/lib/schedule.mjs`: the screen joined touching interviewer spans
  (09:00–09:30 and 09:30–10:00 counted as 09:00–10:00), while the mock requires an interview to fit
  inside one span, so an interview at 09:20–09:40 could be cleared with no warning. We told it to
  follow the mock's rule and add a focused regression check (request 6, §3); done in entry 6.
- **Rejected:** none.
- **How checked:** by the assistant: the public campaign wrapper sends no `Authorization` header
  signed out and the Bearer token signed in (`api-client.check.mjs`, 18/18); C3 and C4 in the
  default and clean fixtures, read-only and in the four modes, three of the checks TEST-ONLY; Nu 0
  errors on 31 screens; checker 124/124. By the team (request 6): checker 124/124, API module 18/18
  on a freshly started mock, the correction "implemented correctly" (`[TEAM: review tool]`).
- **Evidence:** `docs/verification/phase04-campaign-setup/` (`api-client-check.txt`, lines 5–6;
  `browser-c3-c4-*.txt`).
- **Commit reference:** `[TEAM: commit]`

### 6. Phase 05 — application form, My applications and Application Review (C5–C7)

- **Task:** C5, C6 and C7, and the correction of entry 5.
- **Request:** `brief.md`, request 6 (30 Nov 2026, 09:16).
- **AI output:** `client/src/pages/ApplyPage.jsx` and `apply/ApplicationForm.jsx` (multipart; a PDF
  of at most 5 MB, checked by its content; at most 300 words; at least three windows),
  `MyApplicationsPage.jsx`, `MyApplicationPage.jsx`, Application Review with its drawer
  (`client/src/pages/review/`), `client/src/components/CvViewer.jsx`; `setupRisks()` no longer
  joins touching spans; `client/tests/setup-risks.check.mjs`.
- **Kept:** the report's decisions on responsive lists, drawer placement, screening actions,
  in-memory drafts, address history, page sizes and the disabled scheduling link, accepted in
  request 7 "subject to the targeted corrections below" (the account change is one of them, 3.3).
- **Changed:** the team's review sent back three points (request 7, §3), each with a regression
  check that fails on the old code: `client/src/pages/review/ReviewDrawer.jsx` computed
  `nextMessage` in `send()` from the returned status, so *Save note* on a shortlisted application
  discarded an unsaved rejection message (3.1); in the render where its deps change,
  `client/src/hooks/useApiData.js` could still hand out the previous id's or query's data (3.2);
  when `/api/auth/me` names another account, `apply/ApplicationForm.jsx` could keep the previous
  account's CV, statement, windows and contact data (3.3). Done in entry 7.
- **Rejected:** none.
- **How checked:** by the assistant: the adjacent-spans regression fails on the Phase 04 build
  (2 passed, 2 failed) and passes here (4 passed); setup risks 11/11; A01 and A02 apart through
  both decisions and the later stages (the later stages prepared through the API); the CV bytes
  equal to the mock's files; four modes; Nu 0 errors on 60 screens, 1 warning. The form's API
  `400` was reached only TEST-ONLY, since the form refuses the same values first. By the team
  (request 7): checker 124/124, API module 18/18, setup risks 11/11, the correction "implemented
  correctly" (`[TEAM: review tool]`).
- **Evidence:** `docs/verification/phase05-applications-review/` (`browser-c4-adjacent-spans.txt`,
  `browser-c4-adjacent-spans-on-phase04-build.txt`, `setup-risks-check.txt`,
  `browser-c5-c6-applicant.txt`, `browser-c7-review.txt`).
- **Commit reference:** `[TEAM: commit]`

### 7. Phase 06 — Interview Scheduling and confirmation (C8–C9)

- **Task:** C8 and C9, and the three corrections of entry 6.
- **Request:** `brief.md`, request 7 (30 Nov 2026, 10:38).
- **AI output:** `/executive/schedule` (`client/src/pages/schedule/`: Generate Draft, the editor,
  Apply and check, Save Changes, Resolve and + Assign Slot, the blockers with where each is cleared,
  Approve & Confirm Schedule, Export CSV; `client/src/hooks/useLeaveGuard.js`); the confirmed
  interview on the applicant's screens. Corrections: the message is cleared only when the request
  carried it or was a Shortlist (`ReviewDrawer.jsx`); each answer is kept under a key made from the
  deps (`useApiData.js`); the form is keyed by the account id, with a notice (`ApplyPage.jsx`,
  `ApplicationForm.jsx`).
- **Kept:** the schedule cards, editor placement, empty-mode restrictions and the use of the
  statistics endpoint; and, as an accepted limitation, that Back, Forward and *Sign out* are not
  intercepted with unsaved schedule changes, with no change of router (request 8).
- **Changed:** the team's review sent back two points (request 8, §3): the editor let through
  slots and interviewers that the returned data already showed to be invalid and relied on the
  API's `400`; we asked for a local refusal that still sends valid overlaps, so that real conflicts
  can be shown (3.1). After `409 SCHEDULE_CONFIRMED`, change controls stayed available on the stale
  draft; we asked to lock the screen, keep the unsaved changes visible as not saved and offer
  *Load the confirmed schedule* (3.2). Done in entry 8.
- **Rejected:** keeping known-invalid choices sendable "so that the server decides and its 400 is
  shown", which the report had put to the team as a decision to confirm (request 8, §3.1).
- **How checked:** by the assistant, each correction on this build and on the Phase 05 build:
  `browser-c5-c7-corrections` 7 passed here, 4 passed and 3 failed on the old build (the message
  lost on *Save note*; under `?status=rejected` the rows of the previous query, TEST-ONLY delay);
  `browser-c5-identity` 2 passed here, 1 passed and 1 failed on the old build. The stale data of
  `MyApplicationPage` did not show on the old build (React rendered both states in one task), so
  that part of 3.2 rests on inspection. C8 and C9 checks, four modes, Nu 0 errors on 74 screens,
  1 warning. By the team (request 8): checker, API module, setup risks, and "All three targeted
  Phase 05 corrections are present in the actual source code" (`[TEAM: review tool]`).
- **Evidence:** `docs/verification/phase06-interview-scheduling/` (`browser-c5-c7-corrections.txt`,
  `browser-c5-c7-corrections-on-phase05-build.txt`, `browser-c5-identity.txt`,
  `browser-c5-identity-on-phase05-build.txt`, `browser-c8-schedule.txt`, `browser-c9-confirm.txt`).
- **Commit reference:** `[TEAM: commit]`

### 8. Phase 07 — interviews, assessments, final results and notifications (C10–C11)

- **Task:** C10 and C11, and the two corrections of entry 7; no dependency change.
- **Request:** `brief.md`, request 8 (30 Nov 2026, 11:56).
- **AI output:** `/interviewer/interviews` and an interview (`client/src/pages/InterviewPage.jsx`,
  `interviews/AssessmentForm.jsx`, `client/src/components/OutcomeControls.jsx`),
  `/executive/results` (`ResultsPage.jsx`, `results/ResultCard.jsx`), `/applicant/notifications`;
  `assignmentProblems()` in `client/src/utils/schedule.js`, used by `AssignmentEditor.jsx`; a lock
  in `ScheduleWorkspace.jsx` that stays after `SCHEDULE_CONFIRMED`.
- **Kept:** the four decisions the report put to the team (the restart-based real
  `PUBLICATION_BLOCKED` check; Interview Detail reading `GET /api/campaign` only for
  `resultsPublishedAt`; refused forms kept and locked; the confirmation policy for outcomes),
  accepted in request 9.
- **Changed:** the team's review raised two concerns for the next run (request 9, §4.1 and §4.2):
  `AssessmentForm` and `OutcomeControls` kept their pending requests apart, so find out whether an
  assessment and an outcome could be sent together, and lock them together if so; and whether
  *Publish Results* could stay available while an outcome or the reading after a change was out.
  Results in entry 9. Found and fixed by the assistant in its own run: 26 Nu errors on five result
  screens, because each card's outcome dialog `h2` sat inside the card and skipped a heading level
  (the dialog is now rendered into `document.body` with `createPortal`); links of a warning wrapped
  so that they counted as 20 px standalone tap targets at 360 px; text typed in the assessment form
  lost on `RESULTS_PUBLISHED`; focus taken back by a closing dialog; a busy button's `aria-label`
  that did not match its text.
- **Rejected:** none.
- **How checked:** by the assistant: `browser-c8-corrections` 9 passed here, 6 passed and 3 failed
  on the Phase 06 build (both invalid assignments were sent; the screen still offered changes after
  the `409`); C10 27, C11 31, the four modes 10; Nu 0 errors on 104 screens, 1 warning; `npm audit`
  recorded, nothing upgraded, as instructed. By the team (request 9): checker, API module, setup
  risks, the frozen files byte-identical, the JavaScript checksum, both corrections in the source
  (`[TEAM: review tool]`).
- **Evidence:** `docs/verification/phase07-assessments-results-notifications/`
  (`browser-c8-corrections.txt`, `browser-c8-corrections-on-phase06-build.txt`,
  `browser-c10-interviews.txt`, `browser-c11-results.txt`, `browser-c10-c11-modes.txt`,
  `w3c-nu-rendered-html.txt`, `npm-audit.txt`).
- **Commit reference:** `[TEAM: commit]`

### 9. Phase 08 — final integration audit, corrections and final build

- **Task:** No new feature: walk C1–C11 through the screens alone, audit criteria 1–6 by running
  the app, settle the concerns of §4.1–4.3, correct real defects, rebuild `client/dist/`.
- **Request:** `brief.md`, request 9 (30 Nov 2026, 13:28).
- **AI output:** the corrections below; new scripts in `client/tests/browser/` with their outputs;
  the final build.
- **Kept:** all of it: "Phase 08 is approved as the final technical implementation baseline"
  (request 10).
- **Changed:**
  - D1, observed with normal clicks in slow mode on the Phase 07 build: *Mark completed* followed by
    *Submit Assessment* while the first request was out sent `PUT /api/interviews/A01/outcome` and
    `POST /api/interviews/A01/assessment` together. One change lock in `InterviewPage.jsx`, taken
    by `AssessmentForm.jsx` and `OutcomeControls.jsx`.
  - D2, TEST-ONLY and not reachable with normal clicks: `publish()` in `ResultsPage.jsx` did not
    check again that the reading after the last change had arrived; a decision pressed by a script
    behind the open publication dialog let `POST /api/results/publish` go out. Now one change at a
    time (decision, outcome, publication), eligibility checked again before sending, and "(may be
    out of date)" when the reading after a change failed.
  - D3, found by the UI-only walkthrough and fixed in the same run without a separate team
    instruction: pressing the link of the screen already shown kept it with its old data
    (Notifications still said "No notifications" after publication). `client/src/hooks/useVisit.js`
    (the location key) is now in the deps of `CampaignPage`, `MyApplicationsPage`,
    `NotificationsPage` and `MyInterviewsPage`.
  - The Routes table of `FRONTEND.md`, written by the assistant in earlier phases, had
    `:positionId` and `:applicationId` placeholders that the grading script cannot open. Found by
    comparing it with the rubric's grading text; replaced with ids of the fresh mock, "(after C9)"
    and what the screen shows before.
- **Rejected:** none.
- **How checked:** by the assistant: `c10-c11-coordination` 0 passed and 5 failed on the Phase 07
  build, 5 passed on the final one; `revisit-refresh` 1 passed and 4 failed on the Phase 07 build,
  5 passed; `c10-c11-late-answers` 8 passed (TEST-ONLY); the UI-only walkthrough, 55 checks (98 UI
  interactions, every change from a page, 31/31 endpoints used, A01 and A02 apart), and the clean
  start, 10; the routes audit, 29 (17 paths directly and after a reload at three widths; Nu 0
  errors on 26 screens, 1 warning); a stand-in of the grading server on one CPU; the final
  regression, 30 runs and 491 checks, 0 failed; checker 124/124 and 31/31; the 40 frozen files
  byte-identical to Phase 07. By the team (request 10): the ZIP and JavaScript checksums, the 40
  frozen files, the checker byte-identical, contract check 124/124 and 31/31, API module 18/18,
  setup risks 11/11, D1–D3 present (`[TEAM: review tool]`).
- **Evidence:** `docs/verification/phase08-final-audit/` (`phase08-regressions/`,
  `walkthrough-c1-c11/`, `walkthrough-clean-start/`, `routes-audit/`, `grading-stand-in/`,
  `final-regression/summary.txt`, `contract-mock/`).
- **Commit reference:** `[TEAM: commit]`

### 10. Phase 09 — documentation and submission readiness

- **Task:** Complete `FRONTEND.md`, `brief.md`, this part of `AI-LOG.md` and
  `SELF_ASSESSMENT_REPORT.md`, and audit `AGENTS.md`; no change to the app, the contract or the mock
  apart from the one documentation fix allowed.
- **Request:** `brief.md`, request 10 (30 Nov 2026, 15:24).
- **AI output:** `brief.md` (requests 1–10 as sent); `FRONTEND.md` sections 1–7 (the Draft notice
  removed, Demo accounts unchanged, preconditions added to the routes, the decisions with link
  placeholders, Libraries, Not done); this part of the log; the PA#3 self-assessment; in
  `AGENTS.md`, two rows of the layout table (`client/tests/`, `docs/verification/`) and the PA#2
  row completed; the broken link `#6-validation` of `docs/api/README.md` pointed at section 6,
  with its `## Changes` line (documentation only); `docs/verification/phase09-documentation/`.
- **Kept / Changed / Rejected:** `[TEAM: after reading this package]`. Before delivery the
  assistant corrected three points of its own draft, found by its consistency checks: the index of
  `brief.md` named the wrong section of request 9 for the frozen paths; a sentence of `brief.md`
  said that the team committed between requests, which the materials do not show; the first text
  of `FRONTEND.md` §5 placed the product owners' answers in a named post, which the materials do not
  state.
- **How checked:** by the assistant: the Routes table still parses to the 17 paths of
  `routes-audit.mjs`; the Demo accounts section byte-identical and each row matched to
  `mock/data/accounts.json`; each block of `brief.md` compared with its source text; every file
  cited in `FRONTEND.md`, this log and the self-assessment checked to exist; the official checker
  on a freshly started mock after the link fix, 124/124, 31/31, 0 FAIL, exit 0. By the team:
  `[TEAM: its review of this package]`.
- **Evidence:** `docs/verification/phase09-documentation/` (`contract-check.txt`,
  `routes-table.txt`, `demo-accounts.txt`).
- **Commit reference:** `[TEAM: commit]`

### 11. Phase 09.1 — a review of the final build: five findings checked and fixed

- **Task:** Check five findings of a review of the Phase 08 package that the team forwarded, one by
  one, and fix the real ones in the contract, the mock, the front end and the checks.
- **Request:** `brief.md`, request 11 (30 Nov 2026, 16:54), typed in Vietnamese; the message
  attributes the review to GPT (`[TEAM: review tool, e.g. ChatGPT, and whose account]`). The
  review itself is a task given to another assistant; its prompt is not in these materials.
- **AI output:** in the contract, a publication rule (every availability window holds an interview
  slot of 15 minutes), `serverTime` in the working copy, the note that `slots` may be `[]`, and the
  origin of the scheduling `date`, each with its `## Changes` line; the same rules in the mock
  (`mock/lib/campaign.mjs`) and its tests; in the front end `client/src/utils/slots.js`, the checks
  of `client/src/utils/campaignForm.js` and `client/src/utils/schedule.js`, the date field of
  `GenerateCard.jsx`, empty messages on C3, C4, C5, C8 and C11, a duration note on C4, and the text
  of `NotificationsPage.jsx`; a new check `client/tests/browser/review-fixes.mjs`; the build.
- **Kept:** the single interview date (PO-03, PO-06), which the contract already enforced; the
  server as the last word on every rule; saving and confirming switched off on an empty answer.
- **Changed** (each finding was first reproduced; all five were real):
  1. *Windows that hold no slot.* Reproduced through the API on the Phase 08 mock: three windows of
     10 minutes were published (200), Student A applied (201), A01 was shortlisted (200), and
     *Generate Draft* answered 400 for 15, 20 and 30 minutes, with the windows locked. Now
     publication refuses such a window (400 on `availabilityWindows[i].endTime`), the form refuses
     it before sending with the same words, Interview setup points out a duration that fits no
     window, and Interview Scheduling refuses a window without a slot before sending.
  2. *The date of Interview Scheduling.* `GenerateCard.jsx` showed it read-only and
     `c8-schedule.mjs` required that. It is now a date field limited to the campaign's interview
     date (the contract's rule, `06-schedule.md`); another date is refused next to it before
     anything is sent, with the API's words. The check was changed to require an editable field.
  3. *Empty answers shown as failures.* In `empty` mode C5 said "could not be loaded", and C3, C4,
     C8 (and C11, changed in the same way) showed warnings. They now show empty messages; nothing
     that would overwrite stored data is offered. On C8 an empty `slots` in normal mode was also
     taken for a missing part and switched generation off: the screen now says that no slot of the
     duration fits, and *Generate Draft* stays available with a shorter one.
  4. *The closing date.* `validate()` returned `{}` for a closing date before the server's date and
     the API refused it. The working copy now carries `serverTime`, and the form checks the date of
     it before sending unless the closing date is locked. The walkthroughs and `c3-c4-default.mjs`,
     which had shown this case as the API's 400, now expect no request.
  5. *Notifications.* The two texts now say one notification per application with a published
     final decision, none after a rejection at CV screening.
- **Rejected:** none of the findings. One suggestion was applied differently: the duration check
  of Interview setup is a note, not a refusal, because the contract accepts every duration and a
  shorter one can be chosen when generating.
- **How checked:** by the assistant: the API reproduction on the Phase 08 mock; `review-fixes.mjs`
  13 passed on the new build, and 1 passed, 12 failed on the Phase 08 build (the check that passes
  is the control: valid windows are published on both); the mock's tests with two new groups; the
  official checker 124/124 and 31/31, and `--strict-values` with only the same 5 file answers
  failing; the full browser regression on the new build: 31 runs, 504 checks passed, 0 failed,
  once three scripts that had failed on their old expectations were changed and run again, as
  `summary.txt` records. By the team: `[TEAM: its review]`.
- **Evidence:** `docs/verification/phase09-1-review-fixes/`.
- **Commit reference:** `[TEAM: commit]`
