# ClubFlow PA#2 — Verification Evidence

| File | Recorded check |
|---|---|
| `responsive-summary.md`, `responsive-results.json` | Nine Chromium viewport measurements at 360, 768 and 1280 px, JavaScript disabled. |
| `local-structure-results.txt` | Three HTML files: local references, labels, unique IDs, headings and fixture consistency. |
| `local-html-index.txt`, `local-html-review.txt`, `local-html-schedule.txt` | Local per-page structural summaries. |
| `local-core-tests.txt` | Output of consistency and domain test commands. |
| `browser-interactions-local.txt` | Browser-local campaign/review/scheduling smoke-test observations. |
| `contrast-results.txt` | Calculated contrast ratios for selected foreground/background pairs. |
| `scheduling-verification.md` | Scheduling domain checks and their scope. |

The corresponding full-page screenshots are in `../screenshots/`.

The local HTML structure tests do not replace the W3C Nu checker. For the official checker, run `python3 tools/validate_w3c.py` from the repository root with an Internet connection. This saves the actual service responses as `checks/validator-index.txt`, `checks/validator-review.txt` and `checks/validator-schedule.txt`. Keep the results only if the request succeeds and the errors have been reviewed.
