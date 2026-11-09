# ClubFlow PA#2 — code verification checklist (not a submission report)

## Run locally

Open `index.html` directly in Chrome or Edge; no network, build step or package installation is needed. Follow the relative links to `review.html` and `schedule.html`. All supplied files are local. Python 3 and Node 22 are **optional** for the checks below, not required for the pages to open.

```bash
python3 tools/check_consistency.py
node tools/test_interactions.mjs
node tools/test_core_v3.mjs
```

## With JavaScript enabled (local interactive demonstration)

1. **Campaign:** Edit required fields; enter a closing date earlier than the opening date and confirm Publish is blocked. Restore dates, save a draft, refresh, and confirm it restores. Add a position and confirm preview reflects it. Publish to navigate to Review. Sample submitted applications are not created by publishing.
2. **Review:** Search by `A002`, filter Shortlisted/Rejected, sort, use Previous/Next, open the matching details panel and its PDF CV. Change A001 to Rejected; verify A002 stays Shortlisted. Change it back; save an internal note and export CSV.
3. **Schedule:** Initially expect **2 Proposed, 1 Conflict, 1 Unassigned**. A001 and A002 overlap for the **same applicant**. Generate a fresh draft; with the Content interviewer available only 09:00–09:20, A004 should stay Unassigned. Extend **Phạm Quang Huy** availability to 11:00, then regenerate; expect all four Proposed and zero conflicts. You can also manually Edit/Resolve/Assign Slot and inspect automatic conflict detection.
4. Change the duration between 15, 20 and 30 minutes, or disable rooms; the draft should be revalidated and approval blocked when any assignment is invalid or missing.
5. When four valid assignments exist, use Approve & Confirm. The schedule should show Confirmed and become read-only. Return to the Campaign and Review pages: edits must also be locked. `Reset local demo` on Scheduling restores the original sample.

**Data storage:** Interactions use browser `localStorage` only. There is no server-side database, authentication, email/notification or real room booking. The sample is intentionally set in a simulated post-closing phase; it does not represent the actual current date. Some browsers block localStorage on `file://`: if so, the UI remains available but state will not persist across pages. For a consistent cross-page interactive demo, use a simple local static server such as `python3 -m http.server 5050` and open `http://localhost:5050`. The static PA#2 pages do **not** require a server to render.

## With JavaScript disabled (lecturer's static-page mode)

In Chrome DevTools open Command Menu and choose **Disable JavaScript**, then reload each page directly. All three pages, the main links, all eight application records, the CV links and CSV sample downloads must still be visible. The native HTML form on Screen 1 must still navigate to `review.html`; its required fields should be checked by the browser. Status radio filters on Screen 2 and native `<details>` on Screens 1 and 3 should still function. Interactive local CRUD and the scheduling engine are **enhancements only** and will not run in this mode.

## Required responsive & accessibility evidence

For every page at **360, 768 and 1280 CSS pixels** with JS off, verify:

```js
document.documentElement.scrollWidth > document.documentElement.clientWidth // false
document.documentElement.clientWidth // same as device toolbar width
[...document.querySelectorAll('body *')].filter(
  e => e.getBoundingClientRect().right > document.documentElement.clientWidth
) // [] except descendants of intentionally scrolling table wrappers
```

Check long Vietnamese names, drawer/detail readability, table wrappers, 44 px standalone buttons/links, one `h1`, label associations, landmark roles, keyboard access and text contrast. Nine full-page screenshots are already in `screenshots/`, captured with JavaScript disabled from the exact source HTML/CSS using Chromium with local stylesheet content temporarily inlined for browser restrictions. Compare them against the original files on your own browser and recapture any differences; see `screenshots/README.md`.

**The official W3C Nu results are still pending.** Validate each HTML page with the **W3C Nu HTML Checker** and put the *actual* results in `checks/` as `validator-index.png`, `validator-review.png`, `validator-schedule.png` (or `.txt`). See `checks/W3C_ACTION_REQUIRED.md`. The supplied Python tests check only basic HTML structure, link existence, and sample-data consistency; they do **not** certify 0 W3C errors or browser layout.

## Manual review before final submission

- Check all 8 items in the Final Project Brief's **Fix these** list.
- Do not treat the illustration of a resolved schedule as evidence that a *user action* has saved real recruitment data.
- Main-flow file links must be relative (no `/review.html`), and JS-off navigation must succeed.
- `PROTOTYPE.md`, `brief.md`, `AI-LOG.md` and the provisional 100-point `SELF_ASSESSMENT_REPORT.md` are present. Official W3C evidence and actual teammate review/commit contributions remain to be completed before final submission.
- This package has an AI-assisted local preparation `.git/`, not three classmates' authenticated work. Keep it, then add genuine teammate review/fix commits in the team repository before submitting a ZIP containing the real `.git/` directory.
