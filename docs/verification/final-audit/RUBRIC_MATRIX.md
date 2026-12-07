# PA4 self-assessment after final audit

Team: Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455).

| Criterion | Estimate | Evidence and remaining deduction |
|---|---:|---|
| 1. Contract | 14/15 | 173/173 independently and typed request tests. Malformed path and two query defects fixed. No exhaustive validation of every possible input. The 43 continuous failures are outside primary acceptance. |
| 2. R1–R8 | 14/15 | All eight exercised over HTTP with real PostgreSQL. Boundary, duplicate, locking, conflict and publication tests pass; final marking rerun outstanding. |
| 3. Full flow | 9/10 | C1–C11 on Chromium and client/dist; restart and secret rotation passed. Official isolated static proxy remains untested. |
| 4. Structure / DB / seed | 5/5 | Separate config, routes, DB and domain modules, checked-in schema, DATABASE_URL, equal logical seeds, nine matching PDFs. The volume/crash observations are outside these five stated points. |
| 5. Auth / JWT / roles | 10/10 | HS256 expiry <=24h; signature, signed role, DB role recheck, bcrypt, identical credential denials, session clearance, 145 protected-route denials. Original 10 included an overlooked missing role claim, now corrected. |
| 6. S1–S5 | 14/15 | Parameterized SQL and checked application sort, history scan, startup fail-fast, restrictive origin behavior, ownership and upload checks. Finite input/history-pattern checks. |
| 7. Tests | 8/10 | 35 passing native; original tests intact; initial 404s and grouped controls do not prove independent historical rule defects. Container timing pending. |
| 8. Brief and rules | 5/5 | English prompts in brief.md, test-first policy and never-list in AGENTS.md, approved stack and environment/check commands. |
| 9. AI log | 9/10 | Prior entries retained, traceable failures and corrections including syntax error, missing result helper and genuine signed-role RED. Earlier autonomous subtasks were grouped; some historical user correction evidence is limited. |
| 10. Git history | 4/5 | Original contract precedes implementation, named RED/GREEN pairs and protected baseline. Several graded rules share resource commits. |
| **Total** | **92/100** | Provisional native assessment. |

The previous 91 was 14 + 14 + 9 + 4 + 10 + 14 + 8 + 5 + 9 + 4. The one-point revision reflects direct confirmation of the five published structure/database/seed requirements. The signed-role correction restores support for the previous sign-in claim. No points were added for a diagnostic shared seed. See BACKEND.md, server/test and docs/verification/final-audit for reproducible evidence.

**What we did not manage.** The official offline Docker cold run, deadlines and enforced resource ceilings remain open. Historical route-level REDs cannot be upgraded retrospectively; file/SQL reconciliation following an abrupt host failure was not tested.

## Update — 7 December 2026

The earlier pending statements above are historical, not the current status. The team reported a passing API-level run with official node:22-slim and postgres:17 images on linux/arm64: 49/49 tests (16 s), startup 1.22 s, 173/173 fresh-file examples, 19 HTTP check groups without failures and fail-fast without JWT_SECRET. The official-image summary is [here](../pa4/official-docker-run-20261207.txt); the current consolidated status is [here](../pa4/FINAL_ACCEPTANCE_STATUS.md). Browser walkthrough, restart and rotation passed in the earlier stand-in container run. No official-image amd64 or browser rerun was performed. The earlier native and cloud figures remain historical evidence.
