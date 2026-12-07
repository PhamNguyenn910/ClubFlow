# PA4 final acceptance status — 7 December 2026

**Team self-assessment: 92/100.** This is not the official grade. The team confirms that development and testing were shared work. Historical authorship is preserved; specific individual contributions not evidenced by the repository are not inferred.

## Candidate and evidence provenance

- Tested candidate: `24127295-24127431-24127455_92.zip`, SHA-256 `96aebac7294dc33780634a264b8fae2e03425832361bc2ef4f29ba1287f91298`, HEAD `0a4c5d5b6266ea10b598c9a4b9877d145960b0ec`, 75 reachable commits.
- [Cloud container acceptance report](container-acceptance-20261207.md): earlier amd64 stand-in images; all 275 manifest entries of the supplied external evidence package matched when checked for this update. Selected original logs are retained in [container-acceptance-evidence](container-acceptance-evidence/) with their own SHA-256 manifest. The full external evidence package is retained separately by the team.
- [Official-image summary](official-docker-run-20261207.txt): supplied by the team in the updated report, run ID 20261207103447, Docker Desktop 4.57.0, linux/arm64. The candidate hash and HEAD match the original archive. Full official-run logs and independent registry/image verification were not available in this documentation update.
- Changes after the tested candidate are documentation and evidence only. Do not treat this record as a new application execution.

| Acceptance item | Evidence | Status |
|---|---|---|
| Native Node 22 / PostgreSQL 17 | Earlier native reports | PASS (earlier) |
| amd64 cloud stand-in container | Node 22.23.5 / PostgreSQL 16.15, offline limits | PASS (cloud logs) |
| Official Node 22 / PostgreSQL 17 | linux/arm64, Node 22.23.5 / PostgreSQL 17.12 | PASS (team summary) |
| Clean dependency installation | npm ci --ignore-scripts, exit 0 | PASS (team summary) |
| Limits and isolated network | 1 CPU, 1 GiB, 256 processes; public DNS/TCP denied; DB reachable | PASS (team summary) |
| Empty DB tests | 49/49 in 16 s, no fail/skip/todo | PASS (team summary) |
| Seed and startup | 12 tables identical, ready 1.22 s, no startup writes | PASS (team summary) |
| Fresh-file contract | 173/173, nine files; 31 endpoint pairs previously confirmed | PASS (team summary / cloud logs) |
| Business/security checks | 19 HTTP groups, 0 failures; missing JWT_SECRET refused; earlier S2 history scan clean | PASS (team summary / cloud logs) |
| Browser C1–C11, persistence, JWT rotation | Submitted dist, Asia/Saigon and UTC, cloud stand-ins | PASS (cloud logs) |
| Shared-seed checker | 130/173; 43 expected state conflicts, diagnostic only | Preserved, not a primary pass |
| Official-image amd64 / official-image browser run | Not executed | Not claimed |

## Final limitations

The initial route-level REDs and grouped commits remain historical evidence, with their limitations. All 58 pre-finalization PA4 commits are recorded under one member's identity; do not fabricate separate authorship or contributions. Abrupt host-crash file/SQL reconciliation and high-volume operation remain untested. The current 92/100 retains conservative deductions; official-image acceptance does not establish 100/100. No source correction is proposed. The user authorized the documentation-only commit in PA4-21 using the established PA4 Git identity. AI assistance is disclosed in AI-LOG.md. Submission remains the team's responsibility.
