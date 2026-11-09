# Verification evidence and status

This folder contains **real local verification outputs** for ClubFlow PA#2; it does not manufacture official W3C results.

| Evidence file | Contents | Result |
|---|---|---|
| `responsive-summary.md` | Browser layout results at 360, 768, 1280 px with JS disabled | 9 measured layouts PASS |
| `responsive-results.json` | Raw viewport, overflow and tap-target results | 9 records |
| `local-structure-results.txt` | Static document structure, IDs, links, labels and anchor checks | PASS on all 3 |
| `local-html-index.txt`, `local-html-review.txt`, `local-html-schedule.txt` | Per-page summaries of local structural checks | PASS in the local checker |
| `local-core-tests.txt` | Captured execution output from the three supplied test scripts | PASS |
| `browser-interactions-local.txt` | Chromium JavaScript-on smoke tests for local Save Draft, Add Position, search, pagination and schedule blocking | PASS (in-memory rendering) |
| `contrast-results.txt` | Calculated ratios for four selected color pairs | All >= 4.5:1 |
| `W3C_ACTION_REQUIRED.md` | Official W3C Nu checker upload instructions and unfinished status | **PENDING** |

**Not in this directory yet:** `validator-index.png/.txt`, `validator-review.png/.txt`, `validator-schedule.png/.txt`. Add them only after running the actual W3C Nu service and capturing its results.

The responsive screenshots are in `../screenshots/`, with capture-method details in `../screenshots/README.md`.
