# PA4 self-assessment after final audit

Team: Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455).

| Criterion | Estimate | Evidence and remaining deduction |
|---|---:|---|
| 1. Contract | 14/15 | 173/173 independently and typed request tests. Malformed path and two query defects fixed. No exhaustive validation of every possible input. The 43 continuous failures are outside primary acceptance. |
| 2. R1–R8 | 14/15 | All eight exercised over HTTP with real PostgreSQL. Boundary, duplicate, locking, conflict and publication tests pass. All 19 HTTP check groups passed in the reported official-image run; see docs/verification/pa4/official-docker-run-20261207.txt. |
| 3. Full flow | 9/10 | C1–C11 on Chromium and client/dist; restart and secret rotation passed. The container reproduction repeated them through a static server that forwards /api, with browser time zones Asia/Saigon and UTC; the official-image run covered API-level acceptance, not the browser walk. |
| 4. Structure / DB / seed | 5/5 | Separate config, routes, DB and domain modules, checked-in schema, DATABASE_URL, equal logical seeds, nine matching PDFs. The volume/crash observations are outside these five stated points. |
| 5. Auth / JWT / roles | 10/10 | HS256 expiry <=24h; signature, signed role, DB role recheck, bcrypt, identical credential denials, session clearance, 145 protected-route denials. Original 10 included an overlooked missing role claim, now corrected. |
| 6. S1–S5 | 14/15 | Parameterized SQL and checked application sort, history scan, startup fail-fast, restrictive origin behavior, ownership and upload checks. Finite input/history-pattern checks. |
| 7. Tests | 8/10 | 49 passing native; original tests intact; initial 404s and grouped controls do not prove independent historical rule defects. Official images on linux/arm64 (team-supplied summary): 49/49 in 16 s; stand-in images on amd64: 49/49 in 17.7 s, both with one CPU, 1 GB and 256 processes; each R1–R8 and S1–S5 test fails at the commit that added it. |
| 8. Brief and rules | 5/5 | English prompts in brief.md, test-first policy and never-list in AGENTS.md, approved stack and environment/check commands. |
| 9. AI log | 9/10 | Prior entries retained, traceable failures and corrections including syntax error, missing result helper and genuine signed-role RED. Earlier autonomous subtasks were grouped; some historical user correction evidence is limited. |
| 10. Git history | 4/5 | Original contract precedes implementation, named RED/GREEN pairs and protected baseline. Several graded rules share resource commits. The team confirms joint development and testing; all 58 pre-finalization PA4 commits are recorded under one member's identity. The history is preserved, and individual contributions are not inferred from the shared work. |
| **Total** | **92/100** | Team self-assessment, not the lecturer's mark. |

The previous 91 was 14 + 14 + 9 + 4 + 10 + 14 + 8 + 5 + 9 + 4. The one-point revision reflects direct confirmation of the five published structure/database/seed requirements. The signed-role correction restores support for the previous sign-in claim. No points were added for a diagnostic shared seed. See BACKEND.md, server/test and docs/verification/final-audit for reproducible evidence.

**What we did not manage.** A container reproduction with locally built stand-in images (Node 22.23.5, PostgreSQL 16.15) enforced the resource ceilings and the offline network and passed; the subsequent team-reported API-level run with the official node:22-slim and postgres:17 images on linux/arm64 also passed. The official images were not rerun on linux/amd64 or with the browser walkthrough, and the full official-run logs were not independently inspected in this documentation update. Historical route-level REDs cannot be upgraded retrospectively; file/SQL reconciliation following an abrupt host failure was not tested.

PA4-17 retains the provisional 92/100. Two input-validation corrections, three new test files and expanded independent HTTP instructions improve the evidence for existing claims. The team keeps 92/100 after the reported official-image API-level pass. The remaining deductions reflect finite coverage, the distinct browser environment, and the historical test-first and process limitations; no automatic point increase is claimed.

Evidence: [team-supplied official-image summary](docs/verification/pa4/official-docker-run-20261207.txt), [cloud acceptance report](docs/verification/pa4/container-acceptance-20261207.md), and [current verification status](docs/verification/pa4/FINAL_ACCEPTANCE_STATUS.md).
