# SELF_ASSESSMENT_REPORT — ClubFlow PA#2 Responsive Prototype

**Course:** CSC13008 — Web Application Development (24KTPM1, Semester 1, 2026–27)  
**Milestone:** PA#2 — Responsive Prototype (3% of course grade)  
**Team:** Phạm Hoàng Khôi Nguyên — 24127295; Vũ Huỳnh Đăng Khôi — 24127431; Lại Phan Nhật Nam — 24127455  
**Requested team self-assessment target:** **100 / 100**  
**Status:** **DRAFT / PROVISIONAL.** This is the team's requested maximum target, **not an assertion that every requirement has already been independently verified**. Official W3C Nu outputs and genuine team commit history are still missing in this handoff. Reassess the score and rename the submission ZIP if those checks do not justify the target.

## 1. Rubric-aligned scorecard

The lecturer's rubric asks for **one row per criterion**, an explicit mark, concrete evidence and a short account of what was not achieved. The seven marks below are a proposed *team* total; they are **not individual member grades**.

| Criterion (lecturer's rubric) | Target | Evidence in the project | Evidence strength / remaining check |
|---|---:|---|---|
| **1. Three linked screens** | **20 / 20** | `index.html`, `review.html`, `schedule.html`; `PROTOTYPE.md` §3–4; `data/clubflow-fixture.json`; `checks/local-structure-results.txt` | Local link/fixture checks passed. Team must verify the actual three-page navigation and the eight *Fix these* exclusions on the original files. |
| **2. Responsive: 360, 768, 1280 px** | **25 / 25** | Nine PNGs in `screenshots/`; `checks/responsive-results.json`; `checks/responsive-summary.md`; `css/` | Nine local Chromium geometry cases passed with JavaScript off. Captures used an in-memory rendering of actual HTML/CSS; original `file://` usability and no-clipping checks remain to be confirmed by the team. |
| **3. Semantic, valid HTML** | **20 / 20** | `checks/local-html-index.txt`, `checks/local-html-review.txt`, `checks/local-html-schedule.txt`; `checks/local-structure-results.txt`; `checks/W3C_ACTION_REQUIRED.md` | Local semantics/structure passed. **Official W3C Nu 0-error evidence is absent**. This 20/20 target is not yet fully substantiated. |
| **4. Design you can check** | **10 / 10** | `css/base.css`, `css/campaign.css`, `css/review.css`, `css/schedule.css`; `PROTOTYPE.md` §4 and §6; `checks/contrast-results.txt` | Consistent CSS tokens, typography and selected contrast pairs were measured. Team still needs to confirm contrast/focus states for all visible interactive elements. |
| **5. Brief and rules file** | **10 / 10** | `brief.md`, `AGENTS.md`; `AI-LOG.md` | The supplied lecturer requirements and actual conversation requests are traced. Prompts are labeled **English translations**, not falsely described as verbatim English messages. Team should reconcile the brief against its actual messages before final submission. |
| **6. AI-LOG.md** | **10 / 10** | `AI-LOG.md`; `brief.md`; `checks/browser-interactions-local.txt`; `checks/local-core-tests.txt`; `screenshots/README.md` | Task-level entries document what was asked, what was retained, what was changed/rejected and how it was checked. No invented W3C outcomes or teammate contributions. |
| **7. Commit history** | **5 / 5** | Local `.git/` *after* genuine member commits; `GIT_INTEGRATION_GUIDE.md` | **Not yet earned by the supplied Git history:** this handoff contains a clean repository with **zero commits**. The actual contributors must create and integrate their own commits; they must include a rules-file-first commit, commits for each page and a responsive-pass commit based on real work. |
| **TOTAL — requested target** | **100 / 100** | Seven entries above | **Conditional 100-point target, pending official validation and actual team Git evidence.** |

## 2. Criterion-by-criterion rationale and verification

### Criterion 1 — Three linked screens (target 20/20)

**Design decision.** We used three independent, static HTML entry points rather than a single JavaScript-driven view. The rubric opens each page directly with JavaScript disabled, so the user must be able to see the required content without prior interactions or client-side rendering. Relative links such as `review.html` and `schedule.html` preserve local-folder navigation. The pages cover exactly the ClubFlow Executive flow: campaign preparation, application review, then interview scheduling. The sample is one club and one campaign, not three unrelated dashboard mockups.

**Specification trace.** Screen 1 includes campaign metadata, application dates/instructions, departments, positions, quota and requirements, with Draft, Preview and Publish representations. Screen 2 includes applicant/application statistics, a reviewable list, per-application details and CV sample links, internal notes, review decisions and CSV. Screen 3 includes scheduling parameters, interview assignments, statuses, conflicts, the unassigned case, edit/resolve affordances, export and confirmation criteria. Optional JavaScript enhances the demonstration; it does not replace the static-page content.

**The eight *Fix these* checks.** The sample uses a consistent opening/closing/interview timeline; page 2 has its own correct heading; the list and application details are both readable; scheduling counters match the initial table; the flagged conflict corresponds to a real same-applicant overlap; example interviewers and applicants are distinct people; the UI omits unsupported student-verification claims; and template footer/legal links have been removed. Local fixture assertions and page scans support these observations. The final human check must verify the visible original pages, not just pass a script.

**Evidence:** `PROTOTYPE.md` §§3–4, `data/clubflow-fixture.json`, `checks/local-structure-results.txt`, and `tools/check_consistency.py`.

### Criterion 2 — Responsive at three widths (target 25/25)

**Implementation.** Styles use fluid grids, wrapping and breakpoints rather than fixed desktop dimensions. Review rows become card-style layouts on a narrow screen; details stack where necessary; schedule tables are handled within constrained layouts. The common design defines minimum 44-px targets for standalone links/buttons and preserves readable body text. We did not use global `overflow-x: hidden` to conceal clipping.

**Observed result.** The recorded `checks/responsive-results.json` contains nine cases: three pages multiplied by 360, 768 and 1280 CSS pixels. The supplied Chromium rendering measured the requested `clientWidth`, found no page-wide horizontal overflow or detected elements beyond the right edge, and did not identify sub-44-px standalone targets in the audited set. The nine corresponding full-page PNGs are in `screenshots/`.

**Evidence boundary.** These are real local browser measurements of the source HTML/CSS, but the capture environment rendered the exact CSS in memory because local URL navigation was restricted. They do not prove that an independently opened `file://` page on a team member's machine has no issues. The team should re-run the rubric's Console expressions on the actual files, inspect clipping/overlaps and recapture any changed pages.

**Evidence:** all nine `screenshots/<page>-<width>.png` files; `screenshots/README.md`; `checks/responsive-results.json`; `checks/responsive-summary.md`.

### Criterion 3 — Semantic and valid HTML (target 20/20)

**Implementation.** Each page has a single `h1`, structured headings, navigation and main landmarks, real anchors for navigation, and associated visible labels on inputs. Images and resource links are treated appropriately; buttons are reserved for actions instead of masquerading as navigation. The local checker found unique IDs, matching fragment targets and existing linked files.

**Observed versus unverified.** The local structural checks passed for all three pages. They **are not the official W3C Nu HTML Checker** and cannot establish the rubric's strict requirement of zero errors. This project deliberately contains no fake validator screenshot or invented `0 errors` statement.

**To substantiate 20/20:** Upload each *original* `index.html`, `review.html` and `schedule.html` via the W3C Nu **File upload** option; fix every error, save the three actual result screenshots or text files under `checks/validator-index.*`, `checks/validator-review.*` and `checks/validator-schedule.*`, then recheck the affected pages. Also inspect headings, label activation, keyboard focus and the Accessibility pane in DevTools.

**Evidence now:** `checks/local-html-*.txt`, `checks/local-structure-results.txt`, `checks/W3C_ACTION_REQUIRED.md`. **Missing:** official three-page W3C results.

### Criterion 4 — Design you can check (target 10/10)

**Design rationale.** Warm Cream `#FDFBF7` and Soft Sage `#C2D9CD` establish a calm visual hierarchy for an academic club administration tool. Dark Espresso `#3E2723` is used for text; Deep Sage `#315847` supports strong primary actions and readable white-on-accent contrast. The palette is intentionally not the indigo color `#4338CA` mistakenly described as brown in an earlier suggestion. Shared tokens in `css/base.css` minimize page-to-page drift; page-specific CSS files handle only their respective content.

**Implementation discipline.** A documented spacing scale uses 4, 8, 12, 16, 20, 24, 32 and 40 px; body text is intended to remain at least 16 px; no second CSS framework or external CDN is loaded. Primary actions receive clear emphasis. The stylesheet avoids author-level `!important` and layout shortcuts that would simply hide overflow.

**Observed result / boundary.** `checks/contrast-results.txt` shows measured contrast ratios for selected text/button pairs above 4.5:1. That file does not certify **every** control or transient state; the team should verify low-emphasis labels, hover/focus and disabled states in DevTools before claiming the top band.

**Evidence:** `css/`, `PROTOTYPE.md` §6, `checks/contrast-results.txt`, nine screenshots.

### Criterion 5 — Brief and rules file (target 10/10)

**Reasoned prompting.** The implementation was not prompted with only “make a responsive page.” The requests specified the official ClubFlow main flow, semantic structure, browser widths, no missing routes, static HTML with JavaScript disabled, evidence, sample-data consistency, and the eight reference defects to avoid. Later requests specifically required correcting incomplete interactions, improving the visual system and validating the final source rather than accepting the first AI output.

**Rules and trace.** `AGENTS.md` records the technology choice, offline/no-build requirement, mobile-first approach, semantic HTML, relative navigation, sample-data constraints and checks. `brief.md` lists the actual requirements supplied to the assistant in chronological order, identifying English translations of original Vietnamese user messages. The reviewer should not mistake the English text for literal copies of Vietnamese-language prompts; the original conversation remains the source of truth.

**Verification:** Compare `AGENTS.md` and `brief.md` to the rendered pages and the sources. Reject an AI change that adds a CDN, fixed page width, JavaScript-only navigation, incorrect ClubFlow roles or unexplained dependencies.

**Evidence:** `AGENTS.md`, `brief.md`, `AI-LOG.md` entries 1–5.

### Criterion 6 — AI-LOG.md (target 10/10)

**Human judgment rather than passive acceptance.** The log identifies actual tasks and assistant proposals, then records concrete reasons for keeping, changing or rejecting results. It does not claim the model is correct because it generated code. The initial source had visible but inactive workflow controls; subsequent work added local interaction. A mobile CSS `display:block` rule risked overriding hidden rows; this was corrected. An applicant-name link was discovered below the 44-px tap-target requirement and was adjusted. An invalid schedule could not be treated as confirmed simply because the UI had a Confirm button. A proposed “0 W3C errors” claim was rejected because the official checker was inaccessible.

**Evidence and method.** Every substantive observation names an artifact or a reproducible test: `checks/browser-interactions-local.txt` documents specific browser results; `checks/local-core-tests.txt` reports domain scenarios; `checks/responsive-results.json` contains the nine measured viewport results. The repeated 14-case outputs of two Node scripts are overlapping tests, **not 28 independent cases**. Any check not executed is labeled pending. Prompts in `brief.md` are translated records, not fabricated exact English transcripts.

**What remains:** Team members must review the log for accuracy against their actual work, add genuine corrections or rejected suggestions only when they occurred, and align final documentation with real Git commits. Do not manufacture an AI failure or a personal contribution merely to make an entry appear stronger.

**Evidence:** `AI-LOG.md` entries 1–6, `brief.md`, `checks/` and `TEST_GUIDE.md`.

### Criterion 7 — Commit history (target 5/5)

**Rubric expectation.** The first meaningful commit should establish the project rules. Later commits should cover each page and a distinct responsive pass, with descriptive messages and the `.git` folder present in the submitted ZIP. The lecturer can inspect author names and emails from the actual commits. Merely changing `git config user.name` or `git config user.email` after committing does not rewrite existing authorship.

**Current evidence gap.** This packaged handoff intentionally provides a **new, empty local Git repository**, not fabricated commits attributed to three students. Therefore **there is no completed team commit history to justify 5/5 yet**. The members need to inspect their assigned areas, integrate/modify files and commit what they actually did, retaining their true identities and observed times. The suggested ownership below is a division of responsibility, **not an assertion of already completed contributions**.

**To substantiate 5/5:** Follow `GIT_INTEGRATION_GUIDE.md` for one local rules commit, genuine work commits for all three pages, a real responsive verification/fix commit, and documentation/evidence commits after the checks exist. Use Git bundles if the three people work on separate machines; verify with `git log --format='%h %an <%ae> %s'`, `git status`, and `git ls-files`. Zip the real folder with `.git`.

**Evidence now:** `GIT_INTEGRATION_GUIDE.md` and clean `.git/`; **missing:** team commit log and actual verification commits.

## 3. Team roles and individual contribution records

The rubric asks for a *team-level score* and gives all members the same mark unless the team explicitly asks the lecturer to split the grade. It does **not** require individual 100-point self-assessments. The following is an allocation for **future verification/integration**, not an invented history of who typed code or performed tests.

| Member | Proposed focus | Required verifiable output before final submission |
|---|---|---|
| **Phạm Hoàng Khôi Nguyên (24127295)** | Campaign and shared stack; integrate three pages, coordinate rubric and final ZIP | Verify Campaign dates/fields/preview/navigation and JS-off behavior; inspect shared code/rules; merge real Git bundles and prepare final ZIP |
| **Vũ Huỳnh Đăng Khôi (24127431)** | Application Review | Inspect eight applications, independent A001/A002 decisions, CV links, search/filter and list-detail layout; own the official W3C Nu and semantic/label verification on all three pages; document and commit actual findings |
| **Lại Phan Nhật Nam (24127455)** | Interview Scheduling | Inspect Shortlisted-only inputs, true conflict/unassigned cases, scheduling constraints and read-only state; own the nine-width responsive and keyboard/tap-target verification, recapturing evidence if necessary; commit actual findings |

The team may record additional real tasks/checks by each person in `AI-LOG.md` and the commit log. File ownership alone does not establish individual contribution.

## 4. Tests actually recorded

| Test/evidence | Observed output | What it does **not** establish |
|---|---|---|
| `python3 tools/check_consistency.py` | All three page structures, paths/labels/IDs/h1 and shared fixture passed | Formal Nu validation, accessibility audit or full user acceptance |
| `node tools/test_interactions.mjs` | 14 domain assertions passed; enhancement scripts detected | All possible browser behavior or production correctness |
| `node tools/test_core_v3.mjs` | 14 overlapping domain assertions passed | 14 additional distinct scenarios beyond the preceding suite |
| `checks/browser-interactions-local.txt` | Draft feedback, added position, A002 search, 2/1/1 schedule and blocked invalid confirmation observed; no errors in exercised smoke tests | All possible sequences of user actions or all deployment environments |
| `checks/responsive-results.json` | Nine measured local viewport cases passed the documented geometry checks | Independent original-file browser inspection on teammate machines |
| `checks/contrast-results.txt` | Sampled foreground/background ratios exceed 4.5:1 | Automatic universal WCAG compliance for every text/state |
| W3C Nu File upload | **Not run / no official result** | Cannot claim 0 errors until actual proof is saved |
| Local Git author history | **Not yet created by team members** | Cannot claim three-person contribution history in this handoff |

## 5. What we did not manage / outstanding before submission

1. **W3C Nu:** The assistant environment could not retrieve official File Upload results for the three pages. Run the real checker, remedy errors if any, and save authentic evidence in `checks/`.
2. **Original-file browser review:** The screenshot method used the original HTML/CSS rendered in-memory because the test environment blocked local navigation. Open the actual files and retest JavaScript-off layout and links at all three widths; re-capture any affected pages.
3. **Student-created Git history:** This handoff contains a fresh empty local Git repository, not an established history. Each teammate must perform/verify the assigned integration, use their own `git config --local` identity, and contribute real commits before the final ZIP is submitted.
4. **Production functions outside PA#2:** Server-side storage, authentication, private CV handling, real notifications and backend scheduling were intentionally not built. The interactive features remain browser-local demonstrations; this is allowed by the static-prototype option and must not be represented as a deployed production system.

## 6. Final scoring calibration

**100/100 is the requested goal, not a verified grade.** The rubric's honesty adjustment penalizes unsupported claims and large gaps between self-assessment and observed performance. The official W3C results and genuine Git history are particularly important. Before submission, revise any overclaimed criterion, ensure the seven numbers add to the actual chosen total, and rename the ZIP so the suffix matches that total. Do not delete or soften these limitations unless the required checks were actually performed and evidenced.
