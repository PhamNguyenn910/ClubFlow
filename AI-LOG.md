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

**Changed / rejected:** We rejected treating a Conflict banner as sufficient without a matching conflict in the timetable. We also rejected enabling confirmation while required assignments are invalid, and rejected updating both applications simply because the applicant is the same person.

**How checked:** `node tools/test_core_v3.mjs` reports 14 domain checks covering counts, overlapping assignments, generation, constraints, persistence and reset; `node tools/test_interactions.mjs` checks the shared module and page scripts. `checks/browser-interactions-local.txt` also records the visible blocked-confirmation state. The Node scripts overlap and should not be counted as 28 independent domain tests.

## 5. Evidence review and limitations

**Asked:** Prepare responsive evidence, run consistency and interaction checks, and organize the documentation for the PA#2 submission.

**AI output:** Nine full-page screenshots, test outputs under `checks/`, a documented prototype and a rubric-aligned assessment.

**Kept:** Observed local test outputs are saved rather than merely listing expected results. The responsive records include viewport width, page overflow and a mobile tap-target audit. The screenshot capture used the source HTML and exact CSS content in Chromium with JavaScript disabled; the CSS was temporarily inlined in the capture browser because local URL navigation was restricted in that environment.

**Changed / rejected:** The local structural checker cannot certify W3C HTML validity. No official Nu checker results are included in the archive, so we do not describe the three pages as independently confirmed to have zero W3C errors. Similarly, the local demonstration is not evidence of production authentication or server-side persistence.

**How checked:** `checks/local-structure-results.txt`, `checks/local-core-tests.txt`, `checks/responsive-summary.md`, `screenshots/README.md`, and `TEST_GUIDE.md`.

## 6. Final review of documentation and version history

**Asked:** Complete AI-LOG and Self-Assessment using the earlier IA feedback: show real prompts, concrete AI mistakes, observed checks and decisions rather than generic approval. Preserve working source files and package the repository with Git history.

**AI output:** A task-based log, a seven-criterion team assessment and a documented project structure.

**Kept:** Each entry states a specific request, a decision and where that decision can be verified. The final repository records the rules file, the three screens, responsive evidence, documentation, and a scheduling verification note in separate commits.

**Changed / rejected:** We removed inaccurate statements that the repository had no commits after the Git history was created. We also separated verified local test results from checks that have not been evidenced by an official validator.

**How checked:** `git log --oneline` (seven commits, beginning with the rules file), `git status`, and the files referenced throughout this log.

## Reflection

The most useful AI assistance was in generating a structured starting point and exposing alternatives. The important quality decisions came from checking those results against the rubric and the ClubFlow rules: keeping the JavaScript-off flow, fixing mobile interaction details, ensuring the scheduling conflict is real, and withholding claims that cannot be backed by the available test evidence.
