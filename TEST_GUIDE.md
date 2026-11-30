# ClubFlow PA#2 — Test Guide

## Open and run

Open `index.html` directly in Chrome or Edge. The three static pages require no build, external network or package installation. Follow the navigation links to `review.html` and `schedule.html`.

For the optional JavaScript-enabled interactive demo, browser `localStorage` stores changes locally. If the browser restricts storage for `file://` pages, run `python3 -m http.server 5050` in the project directory and open `http://localhost:5050/index.html`. The static HTML pages themselves do not require a server.

## Automated checks

```bash
python3 tools/check_consistency.py
node tools/test_core_v3.mjs
node tools/test_interactions.mjs
```

The first command checks local document structure, links and fixture consistency. The Node scripts exercise shared domain rules and script references; the second script invokes the first domain suite, so their 14-case output overlaps.

## Browser checks with JavaScript enabled

1. **Campaign:** Test required fields and date validation; save a draft; add a position; inspect Preview; follow Publish to Review.
2. **Application Review:** Search for A002, filter by status, open applicant details and CV files. Change A001's status and check that A002 remains independent; inspect notes and CSV export.
3. **Interview Scheduling:** Confirm the initial 2 Proposed / 1 Conflict / 1 Unassigned summary. Check the A001/A002 overlap, unavailable interviewer slots, room/interviewer conflicts and blocked confirmation. After a valid schedule is generated, confirm that the approved state becomes read-only.
4. **Reset:** Use `Reset local demo` to restore the original sample and repeat any state-dependent check.

## Browser checks with JavaScript disabled

Disable JavaScript in DevTools and reload each page directly. Confirm that its headings, sample records, major sections and relative page links remain visible. Native links, forms, radio inputs and `<details>` elements should retain their HTML behavior; dynamic local-state actions are not expected to run.

For each page at **360, 768 and 1280 CSS pixels**, check the following Console expressions:

```js
document.documentElement.clientWidth
document.documentElement.scrollWidth > document.documentElement.clientWidth
```

Check for clipped/overlapping content, long names, 44 px standalone targets, readable text, heading hierarchy, input labels and keyboard focus. The nine captured screenshots and measured viewport results are in `screenshots/` and `checks/responsive-summary.md`.

## HTML validation

Use the [W3C Nu HTML Checker](https://validator.w3.org/nu/) with **File Upload** for each of `index.html`, `review.html` and `schedule.html`. Alternatively, run `python3 tools/validate_w3c.py` from the repository root while online to save all three official responses to `checks/validator-<page>.txt`. The output is an official result only when it comes from a successful Nu response for the matching source file; the recorded source SHA-256 identifies the checked version. Structural checks alone do not demonstrate zero Nu errors.

## Evidence files

- `checks/local-structure-results.txt` — local structure and fixture results.
- `checks/local-core-tests.txt` — Node test output.
- `checks/browser-interactions-local.txt` — captured Chromium interaction checks.
- `checks/responsive-results.json` — nine viewport measurements.
- `checks/contrast-results.txt` — selected color contrast ratios.
- `screenshots/` — nine JS-disabled full-page captures; see `screenshots/README.md` for capture method.
