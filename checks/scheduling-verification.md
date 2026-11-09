# Interview Scheduling — Verification Record

## Scope

Scheduling domain rules for the four shortlisted applications, including conflict detection, slot generation, interviewer/room constraints, persistence and reset.

## Commands and observed results

| Command | Result |
|---|---|
| `node tools/test_core_v3.mjs` | PASS — 14 domain checks (counts, duplicates, overlaps, generation, constraints, persistence, reset). |
| `node tools/test_interactions.mjs` | PASS — the same domain suite plus the shared-state and per-page script reference checks. |

The two command outputs overlap; they are not 28 independent domain scenarios. The scripted results cover the local scheduling model, not every possible manual browser interaction. See `local-core-tests.txt` and `browser-interactions-local.txt` for supporting records.
