# ClubFlow PA#2 — project rules

This repository implements **three static HTML/CSS prototype pages** for the ClubFlow Executive flow:
Create Recruitment Campaign -> Application Review -> Interview Scheduling.

## Stack
- HTML5, plain CSS and small optional vanilla JavaScript enhancements only; no React, JavaScript framework, build step, CDN, web fonts or added dependencies.
- JavaScript is not required for rendering, navigation, layout, or main-flow information. Optional `js/shared.js` supplies an offline browser-local sample state; `js/campaign.js`, `js/review.js` and `js/schedule.js` add draft saving, review decisions, search, pagination, scheduling, conflict checks and confirmation when enabled. Without JavaScript, all static sample content and main-flow navigation remain available.
- All pages work by opening `index.html` directly from the project folder.
- Root pages: `index.html`, `review.html`, `schedule.html`. Shared CSS is in `css/base.css`, and screen-specific CSS in `css/*.css`.

## Design and implementation rules
- Mobile-first. Verify widths **360, 768 and 1280 CSS pixels**.
- Use the shared 4/8/12/16/20/24/32/40-pixel spacing scale and the Warm Cream (#FDFBF7) / Soft Sage (#C2D9CD) / Dark Espresso (#3E2723) color palette. Use deep sage for accessible button text/background contrast.
- Never set page-wide fixed widths, hide horizontal overflow to conceal bugs, or use `!important` in custom CSS.
- Default body type is at least 16 px; body and button contrast should reach 4.5:1.
- Independent links/buttons are at least 44 px high on mobile.
- Use semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, correctly nested headings, actual buttons for actions and anchors/forms for navigation.
- Give every form field a visible associated label, and every image appropriate alt text.
- Do not add `href="#"` or buttons that fake navigation. Use relative file links only for the main flow.
- Keep all necessary content available when JavaScript is disabled. Native HTML `details`, links, and form validation may be used.

## ClubFlow scenario contract
- One club: HCMUS Creative Society (HCS).
- One campaign: HCS Recruitment 2026 — Autumn Intake.
- Applications open Nov 2, 2026; close Nov 20, 2026; interviews Nov 24, 2026.
- Eight applications from seven students; four Shortlisted, four Rejected.
- Student Nguyen Tran Bao Anh has two independent applications (A001 and A002).
- Draft schedule: four shortlisted applications = two Proposed + one Conflict + one Unassigned.
- A001 and A002 overlap at 09:10–09:20 on the draft; the conflict is real.
- The approved example reschedules A002 and assigns A004, leaving four Confirmed interviews and no conflict.
- Applicant and interviewer sample identities are distinct. Do not claim university credential verification.
- Nothing should imply confirmed interviews are recruitment pass/fail decisions.

## Never list
- Do not invent a backend, API, authentication, server-side persistence or working actions that do not exist. The optional interactive demonstration saves to browser `localStorage` only, not to a server.
- Do not create, link to, or depend on missing files.
- Do not copy erroneous counts, dates, conflicting identities, fake conflict banners, verification labels or footer placeholders from the reference screens.
- Do not use AI assistance to conceal provenance or invent Git activity; commits must reflect genuine work and verification.

## Verification before a commit
- Check each page at 360, 768, 1280 px, and disable JavaScript.
- Verify `document.documentElement.scrollWidth > document.documentElement.clientWidth` is `false`.
- Verify viewport `clientWidth` equals the selected width; inspect any element beyond the right edge.
- Run the W3C Nu checker (0 errors expected) and inspect labels/headings/accessibility.
- Compare all sample timeline values, counts, person/role assignments, and links with ClubFlow's final project brief.

## Fixture maintenance
- `data/clubflow-fixture.json` is the documented canonical sample. `js/shared.js` embeds a synchronized snapshot so the demo can open from `file://` without fetching JSON. If changing fixture records, regenerate or update the embedded snapshot and rerun both tests.
- Never rewrite the initial static HTML to be empty shells; the lecturer disables JavaScript for grading.
