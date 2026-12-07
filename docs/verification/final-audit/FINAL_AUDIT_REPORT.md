# ClubFlow PA4 final audit

The submitted-for-review candidate was independently recovered from the original review ZIP. Its working tree and full set of 16 branch refs matched the original bundle at 66ac958. The original PA3 submission's 17 main commits match by object ID. The candidate had 60 reachable commits. The approved contract was compared with ee7b6cf and the checker with PA3 main. The revised archive, patch and supplemental branch bundle are verified in ARCHIVE_VERIFICATION.md.

Four behavioral defects were reproduced using authorized HTTP controls. Three concerned input handling. A fourth was found by reading the sign-in scoring language: the signed token lacked the role claim. The implementation now signs the role and checks that the current account still has it. The locked contract needed no edit. ISSUE_REGISTER.md lists the actual failures and corresponding corrections.

Nine independently seeded files reproduce all 173 examples on both candidates. The extra tests address gaps in those examples: 145 unauthenticated/invalid-token responses, 432 note-disclosure probes, a transaction that actually fails partway through publication, distinct waiting PostgreSQL sessions, a closing-time boundary, invalid parameters and signed-role freshness. See TEST_RESULTS.md and raw logs for native test and browser results.

The strongest historical rule-specific RED is S2: the server actually accepted a request without its signing secret. Most early resource additions instead failed on a missing route. Their positive controls and unchanged assertions establish test-before-route order. They do not prove a previously implemented route violated the individual business predicate. See RED_GREEN_RULE_AUDIT.md for every rule and the separate later failures.

The provisional native estimate is 92/100. Direct evidence supports the full published structure/database/seed criterion. The original score of 91 and all remaining deductions are itemized in RUBRIC_MATRIX.md. Docker validation remains a release blocker. A production load test or recovery from a host power failure was outside the observed native evidence.

BACKEND, FRONTEND, AGENTS, brief, AI-LOG and the self-assessment were reviewed for the required language, accounts, setup, source links, constraints, prior entries, checks and references. PA4-16 records this task. The original user-supplied class Q&A links are retained; the team-design interpretations still apply. The static client uses relative API paths and the browser verifies local-only requests. The PA3 mock, original checker, approved contract, historical test files and previously built client remain intact.

## Update — 7 December 2026

The earlier pending statements above are historical, not the current status. The team reported a passing API-level run with official node:22-slim and postgres:17 images on linux/arm64: 49/49 tests (16 s), startup 1.22 s, 173/173 fresh-file examples, 19 HTTP check groups without failures and fail-fast without JWT_SECRET. The official-image summary is [here](../pa4/official-docker-run-20261207.txt); the current consolidated status is [here](../pa4/FINAL_ACCEPTANCE_STATUS.md). Browser walkthrough, restart and rotation passed in the earlier stand-in container run. No official-image amd64 or browser rerun was performed. The earlier native and cloud figures remain historical evidence.
