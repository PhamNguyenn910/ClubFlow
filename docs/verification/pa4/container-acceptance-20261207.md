# ClubFlow PA4 — container acceptance report

**Candidate:** `24127295-24127431-24127455_92.zip`, sha256 `96aebac7294dc33780634a264b8fae2e03425832361bc2ef4f29ba1287f91298`, `pa4/develop` at `0a4c5d5b6266ea10b598c9a4b9877d145960b0ec`.
**Run by:** Claude (claude.ai, Claude Opus 5.5) in a cloud workspace, 7 December 2026, 09:27–10:10 (UTC+7).
**Repository changes:** none. Every run used a fresh extract of the candidate ZIP; no commit, push or submission was made. The assistant is not a Git author of this repository.

## 1. Verdict

| Item | Result | Evidence |
|---|---|---|
| Handover checksums (8 files) | PASS | `sha256sum -c SHA256SUMS.txt`: 8/8 OK |
| Baseline: HEAD, 75 commits, clean tree, fsck, `main` at `90ef7ed` | PASS | section 2 |
| Run with the **official** `node:22-slim` and `postgres:17` images | **BLOCKED** | Docker Hub is refused by this environment's egress proxy (`registry-1.docker.io`: "Forbidden (agent proxy: no rule or network setting allows this host)"). See section 3 and `official-docker-check/` to run it elsewhere |
| Container reproduction with stand-in images (limits + no Internet) | PASS | sections 3–8 |
| `npm ci --ignore-scripts` | PASS | exit 0, 123 packages, about 2 s |
| `npm test` on an empty database, 1 CPU / 1 GB / 256 processes, offline, 300 s limit | PASS | 49/49, 0 fail, 0 skipped, 0 todo, 17.7 s, exit 0 |
| Seed on an empty database, then again on a seeded one | PASS | identical rows in all 12 tables |
| `npm start` ready within 30 s, startup writes nothing | PASS | 0.58–0.72 s; database digest unchanged after startup |
| Nine contract files, each on its own fresh seed, original checker | PASS | 173/173 examples, 31/31 endpoint pairs, exit 0 for every file |
| Shared-state continuous run (diagnostic only) | as expected | 130/173, 43 FAIL lines, all state conflicts (409 duplicates, frozen campaign, repeated confirm/publish) — same numbers as the team's native run |
| R1–R8 independent HTTP checks on fresh seeds | PASS | 12 groups, 79 assertions |
| S1, S3, S4, S5 independent HTTP checks | PASS | 5 groups, 140 assertions, including 855 GET answers scanned for the A01 note |
| S2 history scan and startup without `JWT_SECRET` | PASS | 0 real findings; exit 1 with `Invalid environment settings: JWT_SECRET` (missing, empty and placeholder) |
| Criterion 1 probes (broken JSON, wrong types, missing ids, unknown fields) | PASS | 25 assertions |
| Criterion 5 probes (exp, bad tokens, roles, identical denials) | PASS | 45 assertions |
| C1–C11 from the submitted `client/dist` through a static server that forwards `/api` | PASS | browser time zone Asia/Saigon and UTC, no external request, no console error |
| Restart without seeding; `JWT_SECRET` rotation sends the browser to sign-in with the message | PASS | section 7 |
| Server reasons on screen (Unassigned reason, 09:00–09:20 conflict, confirmation blockers) | PASS | section 7, screenshots |
| Criterion 7 history: each R/S test fails at the commit that added it; tests not weakened | PASS (mechanical check) | 13/13 ids RED on assertions; every test file has exactly one commit; no `.skip`/`.only`/todo |
| Submission ZIP contents | PASS | `.git`, `client/dist`, the four required `.md` files present; no `node_modules`, `server/.env` or uploads |

**No application defect was found. No test or code patch is proposed.** The only open acceptance item is the run with the official images.

## 2. Baseline

| Check | Expected | Actual |
|---|---|---|
| `git rev-parse HEAD` | `0a4c5d5b6266ea10b598c9a4b9877d145960b0ec` | same |
| `git rev-list --count --all` | 75 | 75 |
| `git status --short` | empty | empty |
| `git fsck --full --no-dangling` | no errors | exit 0, no output |
| `main` | `90ef7ed` | `90ef7ed docs: complete Phase 09.3 review records…` |
| `tools/contract-check.mjs` | the lecturer's checker | sha256 `d232d042…7658`, identical to the checker attached to the assignment |
| Test files | 21, unchanged | 21; each was touched by exactly one commit (the one that added it) |

## 3. Environment

| Item | Value |
|---|---|
| Host | Ubuntu 24.04.5 LTS, x86_64, 2 vCPU, 8 GB RAM, Linux 6.18 (VM) |
| Docker | Engine 29.9.3 (client and server), containerd 2.4.2, cgroup v1 (cgroupfs) |
| Node image | `cfmark/node22-local:22.23.5`, ID `sha256:912e8c6ee64c2e03ffb408eb9f887260f8412b957d84807fdb3e0dda5f2669cb`: Node v22.23.5, npm 10.9.9, `/bin/sh`, `/usr/bin/env`, no TZ (UTC) |
| Database image | `cfmark/pg16-local:16.15`, ID `sha256:54f30df2030e1924290fe5bfc1e0ec88e817270744589094c0359be973e557e8`: PostgreSQL 16.15 (Ubuntu package), initialised like the official image (superuser `postgres` with a password, `scram-sha-256` for every host, `listen_addresses='*'`, UTF8, UTC); data in tmpfs, so every start is a new empty cluster |
| Browser | Google Chrome for Testing 158.0.8127.88 through Playwright 1.63.0 (both preinstalled), headless |
| Limits on every Node container (install, tests, seed, API) | `--cpus=1 --memory=1g --memory-swap=1g --pids-limit=256`; read inside the container: `cpu.cfs_quota_us=100000/period=100000`, `memory.limit_in_bytes=1073741824`, `pids.max=256` |
| Network | install on a normal bridge network; everything else on `docker network create --internal` (`internal=true`) |
| Credentials | generated per run with `openssl rand`; kept outside the workspace; replaced by placeholders in every log |

**Deviations from the rubric's marking environment, and why they matter little here:**

1. *Stand-in images instead of `node:22-slim` / `postgres:17`.* Docker Hub cannot be reached from this workspace. The images were built `FROM scratch` with the software already installed here. What the marking cares about was reproduced: Node 22, the three limits, a container with no Internet, a separate PostgreSQL container reached as `db:5432` with a password, UTC in both containers, the marking order of commands. Not reproduced: Debian bookworm userland, the exact official image IDs.
2. *PostgreSQL 16.15 instead of 17.* A first attempt to use PostgreSQL 17.12 binaries from the npm package `@embedded-postgres/linux-x64` was refused by this environment's safety check, so the Ubuntu 16.15 package was used. The team's native run already used PostgreSQL 17.12, so both majors are now covered. Sorting of names is done in JavaScript (`domain/screening.mjs`), not with database collation, so the official image's `en_US.utf8` locale does not change results.
3. *Browser on the host.* Chrome ran on the host and reached a small static server (`scripts/static-proxy.mjs`) that serves the submitted `client/dist` and forwards `/api` to the API container. Like the rubric's Chromium, every request to an address other than `localhost` was aborted and counted (the repository's own `client/tests/browser/lib.mjs` does this); the count stayed 0.

**Network isolation evidence** (`logs/t2/03-netcheck.txt`), from a container on the internal network:

```text
dns registry.npmjs.org: EAI_AGAIN
dns example.com: EAI_AGAIN
tcp 1.1.1.1:443: ENETUNREACH
tcp 8.8.8.8:53: ENETUNREACH
tcp 104.16.0.35:443: ENETUNREACH
tcp db:5432: CONNECTED
```

Both name resolution and direct connections to public addresses fail, while the database stays reachable.

## 4. Install and tests

| Command (in `server/`) | Network | Exit | Time | Result |
|---|---|---|---|---|
| `npm ci --ignore-scripts` | bridge | 0 | 1.8 s | added 123 packages; lockfile unchanged; `git status` clean |
| `npm test` (= `node --env-file-if-exists=.env --test`) on an empty database | internal | 0 | 17.7 s (limit 300 s) | `# tests 49 # pass 49 # fail 0 # cancelled 0 # skipped 0 # todo 0` |

`.env` was made the marker's way: copy of `.env.example`, then `PORT=3001`, `DATABASE_URL=postgresql://postgres:<pg-password>@db:5432/cf_test`, `JWT_SECRET=<random 96 hex>`; `UPLOAD_DIR=./uploads`, `DEMO_NOW=2026-11-12T09:00:00+07:00` and `DEMO_CLOCK=step` kept from the example. The tests left no tracked change.

Note: `--env-file-if-exists` exists from Node 22.9.0. Any current `node:22-slim` is far newer; only a very old cached image would fail on it.

## 5. Seed, startup and initial state (new empty database `cf_seed`)

| Check | Result |
|---|---|
| User tables before seed | 0 |
| `npm run seed` on the empty database / on the seeded database | exit 0 / exit 0 (0.6–0.7 s each) |
| Per-table row count and content hash, seed 1 vs seed 2 | identical in all 12 tables (`accounts` 13, `applications` 9, `campaigns` 1, `cv_files` 9, `draft_assignments` 3, `positions` 4, `rooms` 4, `screening` 9; `assessments`, `decisions`, `interviews`, `notifications` 0) |
| `npm start`, first HTTP answer | 0.59 s (`GET /api/campaign` 200) |
| Database after startup | unchanged (startup does not seed) |
| Initial applications (executive list) | A01–A09 |
| A01 internal note (executive) | `Executive review only — A01 indigo folder 47.` |
| A09 CV metadata | `{"cvFileName":"A09-CV.pdf","cvSizeBytes":1390}` |
| `GET /api/applications/A09/cv` | anonymous 401; studentA 403; studentB (owner) 200 `application/pdf` `%PDF-`; exec 200; int-content 403 (not assigned before confirmation) |
| `UPLOAD_DIR` | `server/uploads`, mode `drwx------`, files `-rw-------`, outside `server/src` and `client/dist` |
| Demo passwords stored as text | none of the 7 demo passwords appears in any `accounts` row (`password_hash` column) |
| Orphaned files after reseeding | none: in run t4 each seed retired the CVs uploaded by the previous check group; at the end only `seed-A01.pdf`…`seed-A09.pdf` remained |

## 6. Contract files, each on its own fresh seed

Before each file: stop the API, `npm run seed`, `npm start`; then from the repository root, in a container on the internal network: `node tools/contract-check.mjs --base http://api:3001 --only <file> --json …`.

| File | Exit | Examples | API ready |
|---|---|---|---|
| 01-auth.md | 0 | 6/6 | 0.59 s |
| 02-campaign.md | 0 | 12/12 | 0.62 s |
| 03-interview-setup.md | 0 | 4/4 | 0.65 s |
| 04-applications.md | 0 | 18/18 | 0.64 s |
| 05-screening.md | 0 | 20/20 | 0.68 s |
| 06-schedule.md | 0 | 40/40 | 0.65 s |
| 07-interviews.md | 0 | 21/21 | 0.66 s |
| 08-results.md | 0 | 29/29 | 0.65 s |
| 09-notifications.md | 0 | 23/23 | 0.68 s |
| **Total** | | **173/173**; union of covered endpoints 31/31 | |

Five value notes, all for bodies the examples leave out on purpose (three PDF answers, two CSV exports). The continuous diagnostic run (one seed, all files) gave 130/173 and 43 FAIL lines, all of them refusals caused by state left by earlier files; the README of `docs/api` describes this.

## 7. Rules, security and criterion probes (independent harness `scripts/checks.mjs`)

Each group ran on its own fresh seed against the API container (limits on, internal network). The requests follow BACKEND.md section 5 and the rubric's own wording.

| Group | Assertions | What was sent and required |
|---|---|---|
| R1 | 7 | publish without `name` / with `closesOn` before `opensOn` / without `positions[0].quota` / all three: 400 with each field; published campaign and draft unchanged; valid publish 200 |
| R2 | 7 | 301 words → 400 `motivation`; unknown window → 400 `availabilityWindowIds`; HTML as CV and missing CV → 400 `cv`; nothing stored (applications and files); valid → 201 A10 |
| R2closed | 3 | close applications, then a valid application → 409 `CAMPAIGN_CLOSED`, no file stored |
| R3 | 2 | Student A, Content again → 409 `DUPLICATE_APPLICATION` naming A01; Events → 201 A10 |
| R3race | 2 | two concurrent Events applications → one 201, one 409 naming A10; one row stored |
| R4 | 6 | note and shortlist on A01 leave A02 byte-identical; the note stays on A01; rejecting A01 leaves A02; applicant view without note |
| R5 | 13 | generate twice identical; only and all shortlisted scheduled; every placed row: interviewer qualified for the position and free, a selected free room, inside one of the applicant's windows, 20 minutes; no room/interviewer/applicant overlap; Student A's two interviews apart; A06 unassigned with `NO_COMMON_TIME` and a reason, still shortlisted |
| R6 | 7 | A01 and A02 at 09:00 in A101 → both Conflict, applicant and room conflicts naming each other; preview leaves the draft; storing keeps both Conflict; one interviewer at 09:00 twice → interviewer conflict both ways |
| R7 | 12 | open period + unassigned → 409 `CONFIRMATION_BLOCKED` naming A06 and the open period; after Ready → 200; then confirm again, PATCH A01, PUT campaign draft, PUT schedule draft, regenerate, publish, PUT interview-setup → all refused (409/400); schedule unchanged |
| R7unreviewed | 1 | A09 left unreviewed → confirmation 409 naming A09 |
| R7conflict | 1 | stored A01/A02 conflict → confirmation 409 naming both |
| R8 | 18 | assessment before confirmation refused; confirmation lists six interviews; int-comms cannot assess A01; int-content 201 then 409; publish before decisions 409; six outcomes + decisions 200; applicant sees null before publication; publish 200 then 409; Student A sees pass and notifications for A01 and A02; Student B sees none of them |
| S1 | 95 | `' OR '1'='1`, `'; DROP TABLE users; --`, `O'Brien; SELECT 'clubflow-canary'`, `admin'--`, `%`, `_` in each login field and both; `{"$ne": null}` and arrays as credentials; the same literals as `q`, `positionId`, `status`, `sort`, `page`, `pageSize` on `/applications` and `/exports/applications`: logins 401/400, lists 0 items or 400, never 5xx; all 9 applications and sign-in intact afterwards. Static: no SQL built with template strings or `+` in `server/src`; sort checked against a list in `domain/screening.mjs` |
| S3 | 4 | `Origin: http://attacker.example` on valid login, wrong password, public campaign, preflight → no `Access-Control-Allow-Origin` (no CORS middleware at all) |
| S4 | 27 | after confirmation: Student B, int-comms and Student A refused on every request the rubric lists (403); nothing changed (snapshot of A01, schedule, results, draft identical); anonymous CV 401; owner and assigned interviewer open the CV |
| S4notes | 6 | the note text sought in 285 GET answers × 3 stages (after Ready, after Confirm, after an assessment) for studentA, studentB, int-content, int-comms, int-design over every contracted GET with A01–A11: 0 leaks, 0 5xx; executive control sees it |
| S5 | 8 | 5,242,881 bytes starting `%PDF-` → 400 `cv`; HTML named `cv.pdf` as `application/pdf` → 400 `cv`; nothing stored; real PDF named `../../index.js` → 201, stored as `<uuid>.pdf` in `UPLOAD_DIR`, no `index.js` written; served `application/pdf`, byte-identical, `Content-Disposition: inline; filename="index.js"`; exactly 5 MiB → 201 |
| C1 | 25 | broken JSON on 10 JSON endpoints → 400 error shape; wrong types/limits → 400 naming the field; A99 / `zzz` → 404; unknown fields not stored; unknown route 404 |
| JWT | 45 | HS256; `exp` 86,400 s ahead at most (real time); no token, other secret, `alg: none`, expired (signed with the real secret), edited payload, garbage → 401 on six protected endpoints; validly signed token claiming another role not trusted; wrong password = unknown e-mail (same status and body); five wrong-role requests → 403 |

**S2.** `python3 tools/audit-pa4-history.py`: 75 commits, 957 blobs, 0 matches, exit 0. An independent scan (`scripts/history_scan.py`: every blob of every ref for JWT secret assignments, fallback secrets, string keys in `jwt.sign/verify`, password-bearing database URLs, private keys, JWT literals, provider tokens, and env-like paths) found no env file ever tracked and four pattern hits, each a false positive (a variable passed as `JWT_SECRET`, the zod schema in `config.js`, `randomBytes(48)` in `testing/fixture.js`). Starting the server in the container without `JWT_SECRET`, with an empty one and with the placeholder from `.env.example`: exit 1 each time, before listening, with `Error: Invalid environment settings: JWT_SECRET`.

## 8. Browser: C1–C11, reasons on screen, restart, rotation

Procedure: fresh seed; API container started; `scripts/static-proxy.mjs` serves the **submitted** `client/dist` (sha256 of `index.html` `a73f4b26…f908`, `assets/index-CFOZkQ4U.js` `1d6e68ef…7025`, unchanged from the commit) on `localhost:4173` and forwards `/api`; the repository's `client/tests/pa4/walkthrough.mjs` ran unchanged with `APP_URL`, `PLAYWRIGHT_MODULE` and `CHROME_PATH` set.

| Run | Browser time zone | Result |
|---|---|---|
| t5 | Asia/Saigon | C1–C11 printed, exit 0, 7 s; external requests 0; console errors 0 |
| t6 | UTC | C1–C11 printed, exit 0, 6 s; external requests 0; console errors 0 |

Then `scripts/restart-check.mjs` (uses the repository's browser helpers): state after the walk — schedule `confirmed` with 6 interviews, results published, Student B owns A09 and A10, A10's CV 200. The API container was restarted **without seeding** with the same secret: the browser shows the same notifications and the API the same state. It was restarted again with a **different** `JWT_SECRET`: opening `/applicant/applications` led to `/login?returnTo=%2Fapplicant%2Fapplications` with "Your session is no longer valid. Sign in again to continue.", `clubflow.session` cleared; signing in again returned to the page. Passed in both runs.

`scripts/reasons-check.mjs` (fresh seed, executive in the browser):
- after Generate Draft, A06 is Unassigned with the server's reason: "No slot between 09:00 and 12:00 suits both the applicant and an interviewer for Event Coordinator…" (`screenshots/schedule-unassigned-reason.png`);
- A01 and A02 moved to 09:00 in A101: both rows Conflict, each naming the other ("Same applicant as A02…", "Same room as A02…", and the reverse) (`screenshots/schedule-conflict-0900.png`);
- the confirmation panel lists what the server says still blocks it ("Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.", "A02 is in conflict in the checked draft…"), and *Approve & Confirm Schedule* is disabled.

## 9. Test history (criterion 7, as the rubric describes the check)

For each id the commit that first added a test named with it was extracted (`git archive`), installed with its own lockfile, and its tests filtered by `--test-name-pattern="^<id> "` were run on an empty database in the limited container.

| Id | First test commit | Tests with the id failing there | First failing assertion |
|---|---|---|---|
| R1 | 53480e4 | 1 | expected 200, got 404 |
| R2 | 7e1c039 | 1 | expected 200, got 404 |
| R3 | 7e1c039 | 1 | expected [201, 409], got [404, 404] |
| R4 | ef87fd1 | 1 | expected 200, got 404 |
| R5 | bf845f3 | 1 | expected 200, got 404 |
| R6 | bf845f3 | 1 | expected 200, got 404 |
| R7 | bf845f3 | 1 | expected 409, got 404 |
| R8 | 6410784 | 1 | expected 403, got 404 |
| S1 | 3799ccb | 1 | expected 401, got 404 |
| S2 | ec0afa2 | 1 (1 control passing) | "server accepted HTTP without JWT_SECRET" |
| S3 | 3799ccb | 1 | expected 200, got 404 |
| S4 | 3799ccb | 1 | expected 401, got 404 |
| S5 | 7e1c039 | 1 | expected 400, got 404 |

All failures are assertion failures (`testCodeFailure`), not load errors. Each test also contains requests that must succeed, so none of them would pass against a missing endpoint, which is the rubric's exclusion. **Not weakened:** every file in `server/test` has exactly one commit, so the first committed version is the final one, and it passes. **No** `.skip`, `.only` or todo. Each `test(...)` commit precedes its `feat(...)` commit.

## 10. Issue register

| # | Severity | Item | Expected / actual | Files | Criterion | Action |
|---|---|---|---|---|---|---|
| I-01 | Blocker for this run only | Official images cannot be pulled here | pull `node:22-slim`, `postgres:17` / proxy refuses `registry-1.docker.io` | — | all run-based | Run `official-docker-check/run-official-docker-check.sh` on a machine that can pull from Docker Hub |
| I-02 | Info | PostgreSQL 16.15 instead of 17 | same major as marking / one below | — | 1–7 | Covered by the team's native PostgreSQL 17.12 run and by I-01 |
| I-03 | Process risk | 58 of 58 PA4 commits are authored by one member; the implementation commits of 4 Dec are minutes apart (19:38–19:49), produced by the autonomous request PA4-14 | — | Git history, AI-LOG PA4-14 | 9, 10 | Nothing to change in history. Make sure AI-LOG PA4-14/15 says plainly that one request produced these commits, so the timing is not read as a rebuilt history. If teammates did PA4 work, the rubric asks for their own commits |
| I-04 | Low, optional | CV answers have no `X-Content-Type-Options: nosniff` | — | `server/src/domain/applications.mjs` | 6 (S5) | Not required: only `%PDF-` files are stored and they are served as `application/pdf`. Do not change it on the deadline day |
| I-05 | Cosmetic | The confirmation panel shows the closing instant as raw ISO text (`2026-11-21T00:00:00+07:00`) | — | client schedule screen | 3 | None needed |
| A-01 | Assistant error, corrected | Its first seed comparison read "identical" because both digests were the same psql error (`\gexec` inside `-c`) | — | `logs/t3/10…14-digest-*.txt` | — | Fixed (SQL on stdin), rerun: 12 real tables identical |
| A-02 | Assistant error, corrected | Its R8 check took "A10" out of the room id "A101" and reported a 404 | — | `logs/t4/52-check-R8.first-attempt.log` | — | Fixed (ids from `applicationId`), rerun 18/18 |
| A-03 | Assistant error, corrected | Its S1 check expected the export to apply `page`/`pageSize`, which only the list defines | — | `logs/t4/52-check-S1.first-attempt.log` | — | Expectation corrected, rerun 95/95 |
| A-04 | Assistant environment | First stand-in database image lacked `/usr/local/lib/libz.so.1`, so run t1 had no database (46 of 49 tests failed for that reason) | — | `logs/t1/` | — | Image rebuilt; runs t2+ used it |

## 11. Evidence matrix and self-assessment

| # | Criterion | Team claim | Evidence from this run | Residual risk | Supported range |
|---|---|---:|---|---|---:|
| 1 | The contract, served | 14 | 173/173 on fresh seeds, 31/31 endpoints; 25 validation probes | marker's own validation probes | 14–15 |
| 2 | Rules R1–R8 | 14 | 79 assertions, BACKEND.md checks reproduced | none seen | 14–15 |
| 3 | Whole flow | 9 | C1–C11 in two time zones through a marking-style proxy; restart, rotation, reasons on screen | official static server not used | 9–10 |
| 4 | Structure, DB, seed | 5 | modules split; `db/schema.sql`; reseed identical; `DATABASE_URL` only | none seen | 5 |
| 5 | Sign-in, JWT, roles | 10 | 45 assertions incl. `alg: none`, expired, edited, other secret; no text passwords | sign-out button not driven in this run (BACKEND.md and the 401 path clear the session) | 9–10 |
| 6 | S1–S5 | 14 | 140 assertions + S2 scans and startup | marker's search patterns | 14–15 |
| 7 | Tests | 8 | 49/49 in 17.7 s in the container; 13/13 ids RED at their first commit; files never edited | REDs are all "endpoint missing" 404s; ids grouped in commits | 8–10 |
| 8 | Brief and rules file | 5 | brief.md gives the stack, `npm ci --ignore-scripts`, the test-first order and the checks; AGENTS.md has the never list and "Stop and explain" | brief.md speaks of the JWT secret but never spells `JWT_SECRET`, and does not literally forbid packages with install scripts (AGENTS.md does) | 4–5 |
| 9 | AI-LOG | 9 | 19 PA4 entries (PA4-01 to PA4-17, with 04a and 04b) with tool, Changed, Rejected and RED/GREEN records | PA4-14 is one autonomous request for the whole implementation | 7–9 |
| 10 | Commit history | 4 | contract before code; test commit before each feat commit | I-03 (timing, one author), grouped rules | 3–4 |
| | **Total** | **92** | | | **87–98** |

**Recommendation:** keep **92**. Nothing in this run lowers a claim, and the container evidence does not justify raising the process criteria (7–10), which depend on the marker's reading of the history. 92 stays within ±10 of any mark from 82 to 100.

## 12. What the team still has to do

1. Run the official images on a machine that can pull from Docker Hub: `bash official-docker-check/run-official-docker-check.sh <path to the candidate ZIP>` (about 3–5 minutes after the pulls; prints a summary and writes sanitized logs). With Docker Desktop on Apple silicon the images are arm64; the rubric names no platform.
2. Decide on `0001-docs-container-acceptance-PROPOSED.patch` (applies cleanly to `0a4c5d5` with `git apply`). It updates BACKEND.md sections 2 and 9 and three self-assessment sentences, and appends PA4-18 to brief.md and AI-LOG.md. It keeps the score at 92 and does not claim an official Docker pass. If you apply it, commit it under your own name, add your own review line to the AI-LOG entry, and update it again after step 1.
3. If anything changes, rebuild the ZIP from the repository folder itself (with `.git` and `client/dist`, without `node_modules`, `server/.env`, uploads) and name it `24127295-24127431-24127455_<total>.zip`.

## 13. Contents of this package

| Path | What |
|---|---|
| `FINAL_DOCKER_REPORT.md` | this report |
| `0001-docs-container-acceptance-PROPOSED.patch` | proposed documentation changes, not applied |
| `official-docker-check/` | script for the official-image run, with `checks.mjs`, `netcheck.mjs`, `wait-ready.mjs` |
| `scripts/` | every script used here (image build, run orchestration, checks, proxy, browser checks, history scan) |
| `logs/t1 … t7`, `logs/official-script-test` | sanitized logs of every run, failed attempts included |
| `screenshots/` | schedule reasons, conflict, restart, sign-in after rotation |
| `SHA256SUMS.txt` | checksums of every file in the package |

Runs: t1 failed attempt (no database), t2 install + tests, t3 seed + contract files + diagnostic, t4 rule/security/criteria groups and S2, t5 browser (Asia/Saigon), t6 browser (UTC) + reasons, t7 test history, and a full test of the official-image script with the stand-in images.
