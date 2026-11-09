# AI-LOG — ClubFlow PA#2 Responsive Prototype

**Course:** CSC13008 Web Application Development, 24KTPM1 (HK1 2026–27)  
**Project:** ClubFlow, the three-screen Executive flow  
**AI tool:** ChatGPT (OpenAI); the assistant generated and revised the source and supporting documentation in this chat.  
**Logging convention:** Requests below are faithful English translations or close excerpts of requests actually made in Vietnamese in this conversation. They are not newly invented prompt transcripts. The complete chronological record is reflected in `brief.md`. A result marked "observed" is supported by a named file or test; the AI's assertion by itself is not proof.  
**Authorship and handoff:** The three students are the project team. This prepared copy has a new local `.git/` repository with **no commits**; each student must create genuine commits for their own verified integration or changes. The code was AI-assisted, as stated in this log, and author identities are not retroactively fabricated.

## Entry 1 — Requirements and the limits of a static milestone

**Asked for (translated from actual request):** "Read the Session 5 slides and PA#2 rubric carefully," then "analyze the lecturer's assignment notice in detail" together with the ClubFlow final project brief.

**Why the request mattered:** The rubric and the product brief serve different purposes. The rubric defines the deliverables and browser checks; the ClubFlow brief defines the three Executive screens, their state transitions and eight defects to avoid. A visually attractive page is insufficient if the data or main-flow links contradict the specification.

**AI result / kept:** Requirements were organized into Campaign → Application Review → Interview Scheduling. Static HTML/CSS was chosen because the rubric explicitly allows it and the pages must remain visible when JavaScript is disabled. Navigation uses relative file URLs, with `index.html` first. The team is represented as working on one club and one campaign.

**Changed / rejected:** Rejected the assumption that a React/backend implementation was needed for PA#2. Also rejected treating the supplied reference screenshots as flawless designs to copy. The design must avoid incorrect dates, an obscuring drawer, mismatched totals, a fake conflict, role overlap, unsupported "Verified" claims, an incorrect page title and template footer links.

**Verification / evidence:** `index.html`, `review.html`, `schedule.html`, `PROTOTYPE.md` §§2–4; `tools/check_consistency.py` reports PASS for the three page structures and cross-screen ClubFlow fixture. The full requirements were provided as attachments to the actual conversation; this log does not claim independently reproducing the lecturer's grading run.

**Decision:** Keep static HTML as the graded baseline; allow small vanilla JavaScript only as an enhancement.

## Entry 2 — First three-screen implementation and missing interactions

**Asked for (translated):** "Implement the code first," and split it into work packages for three people; AI-LOG and Self-Assessment could be written later.

**AI result / kept:** Produced three separate pages, shared CSS, local CV PDFs and CSV samples. Kept distinct application IDs so one student applying to two positions is not treated as one record. Used the same dates and campaign identity throughout.

**Observed limitation:** The early version included visible controls that were not fully wired: draft save, review decisions and schedule generation/confirmation. Merely putting disabled controls on a page did not demonstrate all of the intended user states.

**Changed / rejected:** The follow-up explicitly challenged the incomplete functions. Rejected the claim that the early bundle was a complete working application. The solution was to add browser-local behavior without introducing backend requirements or replacing the static JavaScript-off content.

**Verification / evidence:** The current result is documented in `PROTOTYPE.md` §4 and `TEST_GUIDE.md`. `js/campaign.js`, `js/review.js`, `js/schedule.js` and `js/shared.js` implement optional local state; `node tools/test_core_v3.mjs` executes 14 domain checks. The original early versions are part of the chat history, not included as historical Git revisions in this newly packaged directory.

**Decision:** Treat the source as a demonstrable prototype, not a production recruitment service.

## Entry 3 — Pastel design and a responsive regression

**Asked for (translated):** "Recheck all the code carefully ... improve the interface to be more modern and attractive" using Warm Cream `#FDFBF7`, Soft Sage `#C2D9CD`, white, and dark espresso-brown.

**AI result / kept:** Adopted a design system using Warm Cream background, Soft Sage surfaces, Deep Sage primary actions and Dark Espresso text, with a common spacing scale, visible focus indicators and responsive card/table layouts.

**Observed problem / changed:** During the V2 review, the mobile layout risked showing rows that JavaScript had marked hidden, because the small-screen table styles made table rows `display: block`. The CSS was corrected so hidden rows remain hidden. A subsequent evidence pass also detected applicant-name links below the 44-px mobile target; `.applicant-name` was given a minimum height of 44 px and the page screenshots were recaptured.

**Rejected:** Rejected page-wide `overflow-x: hidden` as a shortcut to disguise overflow. Rejected using pale Sage behind white button text: a deeper accent is needed for readable button text. `#4338CA` was not used as "espresso" because it is an indigo/purple color, not brown.

**Observed verification / evidence:** `checks/responsive-summary.md` reports nine measured layouts with `clientWidth == target`, no horizontal scrolling, no detected off-right elements and no detected sub-44-px standalone targets, in a Chromium in-memory rendering of the exact source HTML/CSS with JavaScript off. `screenshots/` contains the corresponding nine full-page PNGs. `checks/contrast-results.txt` records calculated ratios for selected foreground/background pairs. The screenshot capture method was not a direct `file://` navigation test; see `screenshots/README.md`.

**Decision:** Keep the pastel design only with explicit legibility and responsive checks.

## Entry 4 — Complete the workflow while retaining a JS-off baseline

**Asked for (translated):** "Review all remaining cases and improve the missing features and interfaces as completely as possible."

**AI result / kept:** Added browser-local campaign draft/preview and date validation, application search/sort/pagination and per-application Shortlist/Reject/notes, and scheduling edit/recheck/save/confirm logic. Local browser storage is used to demonstrate the states, not to suggest that a backend exists.

**Reasoning and checks:** A Shortlisted application is eligible for interview scheduling, but it is not a final acceptance. The initial draft has two Proposed, one Conflict and one Unassigned item. The Conflict is a genuine overlap for the same applicant; the Confirm action is blocked until all required assignments are valid. After confirmation, editing becomes read-only in the local demo. These distinguish a proposed schedule from a valid approved schedule.

**Changed / rejected:** Rejected announcing a confirmed schedule while a Conflict or Unassigned item remained. Rejected updating all applications belonging to a student when only one application ID was reviewed. Rejected creating sample applicants as an accidental side effect of navigating from Campaign to Review.

**Observed verification / evidence:** `checks/local-core-tests.txt` and the newly rerun checks show PASS for 14 domain scenarios, including overlap, constraint and reset cases. `checks/browser-interactions-local.txt` contains observed outcomes: draft-save feedback, four positions after Add Position, search `A002` matching 1 of 8, a visible 2/1/1 schedule tally, Confirm disabled with conflicts, and zero captured JavaScript exceptions in the in-memory smoke test. Run `node tools/test_interactions.mjs` and `node tools/test_core_v3.mjs` to reproduce. These do not prove production-level storage, authentication or server-side validation.

**Decision:** Preserve the functional enhancement, while ensuring HTML/CSS remains meaningful when scripts are disabled.

## Entry 5 — Evidence and verification methodology

**Asked for (translated):** "Check responsive at three widths, run the W3C validator, take nine full-page screenshots, store test results and complete Markdown documents ... except AI-LOG and Self-Assessment, which we will do later."

**AI result / kept:** Captured nine full-page Chromium screenshots at 360, 768 and 1280 CSS pixels, JavaScript disabled; saved test outputs under `checks/`; prepared `PROTOTYPE.md`, `brief.md` and `TEST_GUIDE.md`.

**Observed results:** The local consistency script reported three page PASS results and a fixture PASS. The Node domain tests reported 14 PASS checks. The browser smoke-test output recorded no JavaScript errors in the cases exercised. Raw responsive measurements are in `checks/responsive-results.json`.

**Changed / rejected:** Rejected saying "0 W3C errors" without running the official checker. The W3C Nu endpoint was not reachable from the assistant environment. `checks/W3C_ACTION_REQUIRED.md` explains the exact File Upload procedure; no `validator-index.*`, `validator-review.*` or `validator-schedule.*` result has been invented. Rejected equating a local structural check with HTML Nu conformance.

**Remaining human check:** From the final working repository, upload each `.html` to https://validator.w3.org/nu/ and save the genuine result. Open the actual files with JS disabled on a student's browser and compare against the screenshots. If a fix is necessary, recapture affected evidence and update the score accordingly.

**Decision:** Keep the evidence with its provenance and limitations explicitly attached.

## Entry 6 — Assessment, prior instructor feedback and Git handoff

**Asked for (translated from actual user requests):** Complete the `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md`, using the earlier IA#1–IA#3 feedback, and prepare the local Git repository for the three named students. A further request asked that prior assistant-preparation commits be replaced with the students' names and emails.

**Why the request mattered:** The prior IA#2 feedback emphasized that a prompt log must not be only an after-the-fact summary, test evidence must distinguish expected from observed outcomes, and meaningful AI review must show real Changed/Rejected decisions. PA#2 additionally grades the actual Git history and requires a one-row-per-criterion self-assessment with evidence. The team prefers to work locally on three separate computers, without needing GitHub.

**AI result / kept:** Expanded the seven-criterion team assessment with links to files, tests and limits, while retaining the **requested 100/100 only as a provisional target**. The group is identified by the three actual student names, IDs and emails in `PROTOTYPE.md`, the assessment and `GIT_INTEGRATION_GUIDE.md`. The latter explains genuine local Git commits and `git bundle` transfers between the three separate computers.

**Changed / rejected:** Rejected the earlier synthetic seven-commit preparation history as a misleading substitute for students' actual work. Rebuilt the `.git/` directory as a **new repository with zero commits**, so the students can perform the real rules-first, page integration, responsive review and documentation commits in their own names. Rejected attributing a pre-existing AI-created diff to a named classmate solely by changing `git config`. `git config --local user.email` configures *future* commits only; it does not identify the actual computer or verify authorship. No commit date was manipulated.

**Verification / evidence:** `GIT_INTEGRATION_GUIDE.md` includes the exact names/emails and separate-machine bundle workflow. The handoff state is accurately recorded in `PRE_SUBMISSION_STATUS.md`. The source files and nine screenshots were preserved from the supplied bundle without editing. The local consistency checks and 14-scenario domain suite still pass; official W3C Nu results remain outstanding. No team-member commit is claimed to exist in this handoff.

**Decision:** Keep the requested team self-score as a **conditional goal**, not a verified full-mark statement. Require real contributor commits and official Nu outputs before final submission.

## Reflection on the human verification gate

The strongest decisions in this project were not changes made because the assistant sounded confident. The static HTML stack was selected after reading the grading mode; the original Reference UI was not copied because its timeline, drawer, totals and alleged conflict were wrong; insufficiently functional controls prompted a second implementation pass; an actual mobile hidden-row issue and a sub-44-px link were corrected; and official Nu conformance was **not asserted** without evidence. This record describes the observed development process, not work invented for the purpose of the log. Each teammate should append only tests or decisions that they themselves actually perform.
