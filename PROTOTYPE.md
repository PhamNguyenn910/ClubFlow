# ClubFlow — PA#2 Responsive Prototype

## 1. Team

**Course:** CSC13008 — Web Application Development, 24KTPM1, HK1 2026–27  
**Project:** ClubFlow — Executive recruitment flow  
**Milestone:** PA#2 — Responsive Prototype

| Member | Full name | Student ID | Main responsibility |
|---|---|---|---|
| 1 | Phạm Hoàng Khôi Nguyên | 24127295 | Proposed responsibility: Campaign + shared integration, Git handoff and final packaging |
| 2 | Vũ Huỳnh Đăng Khôi | 24127431 | Proposed responsibility: Application Review + W3C/semantic checks across three pages |
| 3 | Lại Phan Nhật Nam | 24127455 | Proposed responsibility: Interview Scheduling + 9 responsive/keyboard checks |

**Attribution note:** These roles are a division of responsibility proposed for team verification. They do not establish who wrote the AI-generated source or who made any Git commit. Student contributions should be reflected by their actual review, edits, tests, and commits.

## 2. How to open it

This is an **HTML5 + plain CSS responsive prototype** with optional vanilla JavaScript. No React, npm packages, build step, CDN, external font, Internet connection, or backend is required to **view** the three screens.

1. Unzip the working project folder without changing its internal paths.
2. Open `index.html` directly in Chrome or Edge.
3. Follow the relative file links to `review.html` and `schedule.html`.
4. In DevTools, disable JavaScript and reload each page. Every page still displays its static content, native controls and navigation links.

When JavaScript is enabled, a **browser-local interactive demonstration** is available. The demo persists draft settings, individual review decisions, notes, schedule edits and confirmation to `localStorage`; it does **not** save anything to a server. Some browsers restrict storage on `file://` pages. For reliable *interactive demo persistence*, optionally start a local server from the project root:

```sh
python3 -m http.server 5050
```

Then open `http://localhost:5050/index.html` in the same browser. This local server is **optional for the prototype** and is **not** needed for the lecturer's JavaScript-off static-page marking.

**Resetting the interactive sample:** Use **Reset local demo** on Interview Scheduling. This restores original sample statuses, dates and scheduling data in that browser.

## 3. Screens and links

The signed-in user is a **Club Executive** managing **one club and one recruitment campaign**. The core path is:

**Create Recruitment Campaign → Application Review → Interview Scheduling.**

| Page / path | ClubFlow reference screen | What the Executive can see or demonstrate | Where its main links/actions lead |
|---|---|---|---|
| `index.html` | Screen 1 — Create Recruitment Campaign | Campaign name, host, description, instructions, opening/closing dates, departments, positions, quotas, descriptions, requirements; Save as Draft, Preview, Publish | **Publish campaign · View applications** uses form `action="review.html"`; **Preview campaign** jumps to its on-page preview (`#campaign-preview`); sidebar points to both other HTML files |
| `review.html` | Screen 2 — Application Review | Application statistics; eight sample applications; status filter; applicant detail/CV; individual notes and decisions; CSV sample export; browser-local search, sort and pagination | **Continue to interview scheduling** opens `schedule.html`; **Review** and applicant names open an on-page detail section (`#detail-A001`, etc.); CV links open supplied PDF files; sidebar returns to `index.html` or continues to `schedule.html` |
| `schedule.html` | Screen 3 — Interview Scheduling | Interview date, window, 15/20/30-minute slot duration, interviewer availability, room choices; Proposed/Conflict/Unassigned draft; editable schedule and conflict reasons; CSV sample export; confirmation criteria, Confirmed example | **Back to Application Review** opens `review.html`; **Confirmed example** expands an on-page `<details>` section; export links open supplied local CSV files; sidebar links to both other HTML files |

**Main-flow links always use relative HTML file paths.** Nothing requires client-side routing or `onclick` navigation.

### Sample-data continuity

- Club: **HCMUS Creative Society (HCS)**; campaign: **HCS Recruitment 2026 — Autumn Intake**.
- Applications open **2 Nov 2026**, close **20 Nov 2026**; interview date **24 Nov 2026**, after the closing date.
- **Eight applications from seven students**. Four begin Shortlisted and four Rejected. One person holds two independent application records, A001 and A002.
- The initial interview draft includes **2 Proposed, 1 Conflict and 1 Unassigned**; the overlap for A001 and A002 is real (same applicant, overlapping times).
- The separate final-schedule illustration has **four valid Confirmed assignments**. A Shortlisted record is *not* a final Pass decision.
- Student applicants and interviewers are separate sample identities. The interface does not claim student-account verification.

`data/clubflow-fixture.json` documents the canonical sample; `js/shared.js` contains the corresponding browser-local snapshot so direct file opening does not require fetching JSON. The static HTML contains the same sample content for marking with JavaScript disabled.

## 4. Design choices and changes from the reference screens

- **Visual language:** Warm Cream (`#FDFBF7`) canvas, Soft Sage (`#C2D9CD`) surfaces and selected states, Deep Sage (`#315847`) primary actions, Dark Espresso (`#3E2723`) text, and white content cards. Pale surfaces are paired with darker text to maintain readable contrast.
- **Screen 1:** Campaign sections are grouped into compact cards for dates, recruitment positions and publishing; the live preview appears in its own semantic area. Date entry and required fields are visible, not hidden behind navigation.
- **Screen 2:** The oversized overlay drawer from the supplied screenshot is replaced with a **readable list/detail layout**: alongside the list on wide screens and stacked on narrow screens. The detail pane contains a profile, statement, downloadable sample CV and internal notes. The correct page title is shown rather than the campaign's Draft-mode title.
- **Screen 3:** The initial Conflict banner has a **real matching conflict** in the table, and the status totals match the table. A separate read-only confirmed example demonstrates the desired resolution without pretending that the initial conflicting draft was approved.
- **Across screens:** One consistent timeline, no university-credential-verification claims, no conflicting applicant/interviewer sample identities, and no template footer links such as Privacy Policy or Terms of Service.
- **Accessibility:** Semantic navigation, one `h1` per page, associated labels, visible focus styles, 44-px-or-taller standalone mobile links/buttons, and meaningful HTML elements rather than clickable `<div>` elements.

### Notes on prototype functionality

When JavaScript is enabled, the interface additionally supports local draft persistence, campaign-date validation, applicant search/sort/pagination, individual Shortlist/Reject decisions and notes, scheduling changes, conflict detection, schedule approval constraints and read-only confirmation. These are **browser-local simulations**, not an operational club-recruitment service. With JavaScript disabled, native/static content remains accessible and navigation still works; dynamic data modification is intentionally unavailable.

## 5. Not wired yet

PA#2 covers only the Executive's three-screen prototype. The following are **outside this milestone's functional wiring**:

- Actual account sign-in and role-based backend authorization; applicant submission and outcome screens; interviewer assessment screens.
- Server-side campaign persistence, real PDF uploads, protected CV storage, emails, in-app notifications and database APIs.
- Real club-room booking, synchronization with calendars or other campaigns, and any production-grade scheduling service.
- Search/settings/help/navigation destinations outside the three prototype pages. No broken placeholder links to nonexistent pages are presented as working navigation.
- Real student identity verification; multi-club administration; final Pass/Fail decisions after interviews.

Local sample PDFs/CSVs are **demonstration assets** and must not be described as live exports from production data.

## 6. CSS system

- **Choice:** Plain CSS, no framework or CDN dependency. `css/base.css` holds shared tokens, components, responsive navigation, typography and core layout. `css/campaign.css`, `css/review.css` and `css/schedule.css` hold page-specific rules.
- **Spacing scale:** 4, 8, 12, 16, 20, 24, 32 and 40 CSS pixels through `--space-*` properties. A small number of other values describe borders or component constraints, not arbitrary layout gaps.
- **Responsive approach:** Mobile-first, with fluid widths, `minmax(0, 1fr)`, wrapping and internal table/card layouts. The principal wider-layout threshold is **1180 px** for Campaign and Review; Review converts tabular rows to mobile cards at **700 px and below**; Scheduling uses a **700 px** layout threshold. The exact grading widths are **360, 768 and 1280 px**, not necessarily the CSS breakpoint values themselves.
- **Tap targets:** Shared `.btn` minimum 48 px and `.btn-small` minimum 44 px; review applicant-name links are at least 44 px high.
- **Contrast and typography:** 16 px minimum body text and high-contrast foreground/background pairs for paragraphs, buttons and navigation. Color complements explicit labels, not replaces them.
- **Never:** page-wide `overflow-x: hidden` to conceal overflow, `!important` in author CSS, fixed page widths, JavaScript-only layout, or JavaScript-dependent file navigation.

## Verification and evidence

- `screenshots/` contains 9 full-page screenshots, named `index-360.png` through `schedule-1280.png`. Captured from the source HTML and **identical local CSS file contents**, with JavaScript disabled, using headless Chromium and the specified CSS viewport widths. CSS was inlined *during the evidence capture only*, because this execution environment blocked local/file URL navigation; the submitted source files still link to their actual CSS files. See `screenshots/README.md` for the method and limitations.
- `checks/responsive-summary.md` and `checks/responsive-results.json` record the viewport measurements, right-edge overflow checks and sampled mobile tap-target audit for that render. All nine measured layouts passed those checks.
- `checks/local-structure-results.txt`, `checks/local-core-tests.txt` and `checks/contrast-results.txt` contain additional reproducible **local** verification, not a substitute for an official W3C check.
- **Official W3C Nu results:** Must be added for each real `.html` file using File upload to `https://validator.w3.org/nu/` before claiming 0 errors. This environment cannot upload to the checker. Do not mark an unchecked page as validated. Follow `checks/W3C_ACTION_REQUIRED.md`.
- `TEST_GUIDE.md` lists the browser-based manual checks including the JavaScript-off flow and the locally simulated on/off interactions.

This prototype is ready for team review and integration; final acceptance and self-assessment require the members' own browser checks and genuine Git history in the team repository.
