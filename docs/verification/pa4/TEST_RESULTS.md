# Native verification results

**Node 22.23.5, npm 10.9.9, PostgreSQL 17.12, Linux x86_64.** Development server and PostgreSQL used loopback TCP; PostgreSQL used SCRAM. No external runtime service was installed. All figures below are native measurements.

| Independent contract file | Passed / total |
|---|---:|
| 01-auth.md | 6/6 |
| 02-campaign.md | 12/12 |
| 03-interview-setup.md | 4/4 |
| 04-applications.md | 18/18 |
| 05-screening.md | 20/20 |
| 06-schedule.md | 40/40 |
| 07-interviews.md | 21/21 |
| 08-results.md | 29/29 |
| 09-notifications.md | 23/23 |

The unchanged original checker reported 173/173 across 31 unique method/path pairs. Five notes identified actual PDF/CSV bytes where a response example had no body block. No independent JSON-value mismatch was reported. The separate continuous run on one seed covered 31/31 endpoint pairs and returned exit 1, 130/173 and 43 FAIL lines. Its earlier mutations conflict with subsequent files’ own prerequisites. The review package includes both forms of output and the per-example JSON.

| Verification | Executed command or procedure | Outcome |
|---|---|---|
| Clean native install and tests | Exported tracked files at 962b458 into a new directory. Created a new empty database and a private .env. Unset DB and signing environment variables before npm ci --ignore-scripts and npm test. | 26 passed, 0 failed, 0 skipped; 3.733 s wall time. Seed command then passed. |
| Deterministic seed | npm run seed twice; compared pg_dump --data-only --no-owner after stripping its per-run restrict tokens | Equal logical data. Nine applications, seeded A09 document parsed as one page at exactly 1390 bytes. |
| File rollback and duplicates | applications.test.js and verification.test.js | 5 MiB acceptance, over-limit rejection, byte equality, unique owner/position, one concurrent creation; DB write failure left no extra bytes or record. Reseed kept unrelated files. |
| Scheduling and publication | schedule.test.js, verification.test.js, interviews.test.js, results.test.js | Concurrent double confirmation, edit/confirm, double assessment and double publication respected the contract. One notification per eligible application. Fixed-mode early assessment rejected; real clock independent of persisted demo time. |
| Browser production build | npm ci --ignore-scripts; npm run build in client/ | Vite built in 1.32 s. Production assets matched the existing tracked dist. |
| C1–C11 | Chromium headless shell, real React production preview + Express, one fresh seed. Browser actions saved/published a campaign, edited setup, applied, screened, resolved the schedule, confirmed, assessed and published. | Six interviews. Student B received A10 in addition to A09; protected A09 PDF 1390 bytes. Student A received two notifications. Loading, actual interrupted request, Retry, empty and loaded states observed. |
| Restart and token rotation | client/tests/pa4/restart.mjs with no seed between API restarts | Restart retained published notifications. A rotated signing key triggered the browser sign-in message and cleared its old session. Cluster stop/start also retained the database between executions. |
| Git checks | git fsck --full --no-dangling; comparison with ee7b6cf and PA3 original checker; tools/audit-pa4-history.py | History intact. Original checker, historical mock and tests preserved; scan results in review logs. The scanner identifies listed patterns, not every possible secret. |
| RED replay | Archived each original test commit and ran its original file with Node 22 and the verified dependency installation. Compared original test bytes to final test bytes. | See RED_GREEN_HISTORY.md and RED-replay-summary.txt. |

The clean native rehearsal is evidence for local behavior. PostgreSQL persistence, JWT security and browser observations here come from the real server. Docker timings, isolation, limits and packaging acceptance are pending.

## Update — 7 December 2026

The earlier pending statements above are historical, not the current status. The team reported a passing API-level run with official node:22-slim and postgres:17 images on linux/arm64: 49/49 tests (16 s), startup 1.22 s, 173/173 fresh-file examples, 19 HTTP check groups without failures and fail-fast without JWT_SECRET. The official-image summary is [here](official-docker-run-20261207.txt); the current consolidated status is [here](FINAL_ACCEPTANCE_STATUS.md). Browser walkthrough, restart and rotation passed in the earlier stand-in container run. No official-image amd64 or browser rerun was performed. The earlier native and cloud figures remain historical evidence.
