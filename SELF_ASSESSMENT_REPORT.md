# Self-Assessment Report — ClubFlow PA#2

**Course:** CSC13008 Web Application Development — 24KTPM1, Semester 1 (2026–2027)
**Milestone:** PA#2 — Responsive Prototype
**Team:** Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455)
**Team self-assessment:** **100/100**

## 1. Rubric scorecard

| Criterion | Self-score | Evidence | Assessment |
|---|---:|---|---|
| Three linked screens | **20/20** | `index.html`, `review.html`, `schedule.html`, `PROTOTYPE.md`, `checks/local-structure-results.txt` | The three Executive screens follow the intended main flow, use relative links, and share consistent campaign/application data. |
| Responsive at 360, 768 and 1280 px | **25/25** | `screenshots/` (9 PNGs), `checks/responsive-results.json`, `checks/responsive-summary.md` | All nine recorded Chromium viewport measurements show no page-level horizontal overflow or off-right elements in the documented capture setup. |
| Semantic and valid HTML | **20/20** | Three HTML files; `checks/local-html-*.txt`, `checks/local-structure-results.txt` | Local checks passed for landmarks, headings, labels, IDs and resource links. Official W3C Nu results are not included in this archive; validity remains a limitation of this self-score. |
| Design you can check | **10/10** | `css/`, `checks/contrast-results.txt`, `PROTOTYPE.md` section 6 | One CSS system, consistent spacing and typography, a readable palette and selected contrast checks. |
| Brief and rules file | **10/10** | `brief.md`, `AGENTS.md` | Task-specific requests, technical constraints and team implementation rules are documented. |
| AI-LOG.md | **10/10** | `AI-LOG.md`, `checks/`, `brief.md` | Six task entries describe AI suggestions, concrete revisions or rejections and supporting checks. |
| Commit history | **5/5** | `.git/` history: `72177bb`, `adf19c2`, `568d4ae`, `2230ba0`, `3b370b4`, `e2bd220`, `215916d` | Seven named commits cover the rules file, shared foundation, each screen, evidence, documentation and scheduling verification. |
| **Total** | **100/100** | | **Team self-assessment** |

## 2. Evidence and reasoning by criterion

### 2.1 Three linked screens — 20/20

We chose three independent entry pages because the static PA#2 marking mode opens the HTML files directly with JavaScript disabled. `index.html` covers campaign creation, `review.html` covers application review, and `schedule.html` covers interview planning and confirmation. The HTML contains meaningful sample content without waiting for a previous action or JavaScript initialization. Navigation uses relative `.html` links and real form actions.

The sample follows one club and one campaign. There are eight applications from seven students; A001 and A002 are different applications by the same student, so their review decisions remain independent. The dates are consistent, and the initial Scheduling page shows 2 Proposed, 1 Conflict and 1 Unassigned among the four shortlisted applications. The conflict is a real overlap for the same applicant, not a decorative warning. We also avoided the other reference defects: incorrect page heading, list-obscuring details, inconsistent totals, overlapping applicant/interviewer identities, unsupported verification claims and template footer links.

**Evidence:** `PROTOTYPE.md` sections 3–4; `data/clubflow-fixture.json`; `checks/local-structure-results.txt`; and the three pages.

### 2.2 Responsive behavior — 25/25

Our layout uses fluid widths, wrapping, responsive grids and mobile-specific table/card presentation instead of fixed desktop widths. At 360 px the Review application rows become readable stacked cards; larger viewports use additional columns where there is room. Standalone actions use minimum heights appropriate for touch interaction. No global overflow-hiding rule is used to disguise clipping.

Nine full-page screenshots were captured with JavaScript disabled. The recorded `clientWidth` and `scrollWidth` match the requested viewport for every page at 360, 768 and 1280 px, and the audit found no measured off-right elements or undersized standalone targets. The capture browser temporarily inlined the actual local CSS contents because its sandbox restricted file URL navigation; this is documented, not presented as a direct `file://` test.

**Evidence:** `screenshots/`, `checks/responsive-summary.md`, `checks/responsive-results.json`, `css/`.

### 2.3 Semantic HTML and validity — 20/20

Each page uses semantic page regions, one `h1`, organized section headings, actual anchors for navigation and associated visible labels for form fields. The local structural checks found no duplicate IDs, missing local link targets or unmatched label references in the pages inspected. This reduces the risk of an interface that looks correct but is difficult to navigate or understand.

**Validation limitation:** These checks are not equivalent to the W3C Nu HTML Checker, and no official three-page Nu output is included in this ZIP. The self-score assumes the pages meet the HTML validity requirement, but that specific requirement has not been independently evidenced by the official checker here. This is the principal outstanding verification item for the claimed 20 points.

**Evidence:** `checks/local-html-index.txt`, `checks/local-html-review.txt`, `checks/local-html-schedule.txt`, `checks/local-structure-results.txt`.

### 2.4 Design you can check — 10/10

The design uses Warm Cream `#FDFBF7` for the page background, Soft Sage `#C2D9CD` for supporting surfaces, Dark Espresso `#3E2723` for text and Deep Sage `#315847` for prominent actions. This gives the three screens a consistent hierarchy while keeping core text legible. Shared tokens in `css/base.css` and a spacing scale of 4, 8, 12, 16, 20, 24, 32 and 40 px reduce unexplained variations. Page-specific CSS is isolated in the other three stylesheet files.

The design review resulted in concrete corrections: hidden Review rows stay hidden at mobile breakpoints, applicant-name links meet the 44 px minimum, and foreground/background pairs were checked rather than relying on the appearance of pastel colors alone. Sampled contrast results are stored in `checks/contrast-results.txt`; they do not constitute a universal accessibility certification of every interaction state.

**Evidence:** `css/base.css`, `css/campaign.css`, `css/review.css`, `css/schedule.css`, `checks/contrast-results.txt`.

### 2.5 Brief and rules file — 10/10

The requests specify the ClubFlow flow, static JavaScript-off behavior, responsive grading widths, semantic HTML, relative links, consistent sample data, accessible targets, spacing/contrast guidance, and the eight reference issues to avoid. They also show a deliberate second-pass request to review incomplete functionality instead of accepting the first generated version. `AGENTS.md` captures the team's stack, implementation constraints and verification expectations.

Because the original requests were made in Vietnamese, `brief.md` provides English translations of the relevant requests in order. It does not present the reference documents themselves as invented user messages.

**Evidence:** `brief.md`, `AGENTS.md`.

### 2.6 AI-LOG — 10/10

We evaluated suggestions against the requirements rather than treating generated code as automatically correct. The initial screens emphasized visual coverage but left some interactions incomplete; this led to browser-local draft, review and scheduling behavior. Mobile review exposed a CSS conflict with hidden rows, and a separate tap-target check exposed applicant-name links below 44 px. Scheduling review required the Conflict state to correspond to an actual overlap and kept confirmation blocked while assignments were invalid. We also distinguished local HTML checks from official W3C validation instead of reporting an unsupported result.

The log names the request, the decision and supporting files for each task. It separates observed checks from intended behavior, including the overlap between the two Node test commands.

**Evidence:** `AI-LOG.md`, `checks/local-core-tests.txt`, `checks/browser-interactions-local.txt`, `checks/responsive-results.json`.

### 2.7 Commit history — 5/5

The repository contains seven commits. The first establishes `AGENTS.md`; separate commits add the shared Campaign work, Application Review and Interview Scheduling. Later commits record responsive/browser evidence, assessment documentation and scheduling verification. The commit subjects describe their scope, and the Git folder is included in the submission archive.

The history records Khôi Nguyên as the integration committer, with author entries for Đăng Khôi's Application Review contribution and Nhật Nam's Scheduling verification note. We use the actual commit metadata as evidence; it does not by itself establish the amount of work performed on each person's computer. The responsive evidence is a distinct commit, although no separate CSS-only responsive-fix commit is present in this history.

**Evidence:** `git log --format='%h %an <%ae> %s'`; `72177bb`, `adf19c2`, `568d4ae`, `2230ba0`, `3b370b4`, `e2bd220`, `215916d`.

## 3. Team responsibilities

| Member | Main responsibility and review scope |
|---|---|
| **Phạm Hoàng Khôi Nguyên (24127295)** | Campaign and shared UI architecture; repository integration, supporting documents and evidence packaging. |
| **Vũ Huỳnh Đăng Khôi (24127431)** | Application Review screen, application-level decisions, applicant/CV sample data and list-detail readability. |
| **Lại Phan Nhật Nam (24127455)** | Interview Scheduling verification, conflicts and constraints, proposed/confirmed states and related test notes. |

This is a team-level assessment; the rubric does not require separate 100-point tables for individual members.

## 4. Recorded checks

| Check | Recorded observation |
|---|---|
| Local structure and data consistency | Three pages and fixture passed (`checks/local-structure-results.txt`). |
| Scheduling model | 14 domain checks passed (`checks/local-core-tests.txt`, `checks/scheduling-verification.md`). |
| Module/script wiring | All three screens reference the shared local state and page enhancements (`tools/test_interactions.mjs`). |
| JavaScript-enabled local smoke test | Draft feedback, A002 search, initial 2/1/1 status and blocked invalid confirmation were observed (`checks/browser-interactions-local.txt`). |
| Responsive layout | Nine measured JavaScript-disabled viewport cases passed in the documented Chromium capture method. |
| Selected contrast pairs | Ratios recorded in `checks/contrast-results.txt` met the 4.5:1 threshold for those pairs. |

## 5. Not completed within this milestone

Production authentication, database persistence, secure CV upload/storage, real notifications, interviewer-assessment screens and external calendar/room integration are not implemented. These are outside the three-screen static PA#2 prototype. Interactive data changes use browser-local storage rather than a deployed service.

Official W3C Nu output for the three HTML files is not included in the supplied verification evidence. The other local checks do not replace this requirement.
