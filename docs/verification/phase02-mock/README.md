# Phase 02 (mock server): outputs of the checks

These files are the unedited outputs of commands that were run on 30 November 2026, when the mock
in `mock/` was written. **They were produced by the AI assistant in its own Linux environment, not
on a team member's machine.** They show what the commands printed there. Before the team relies on
them, or cites them in a report, a member runs the same commands locally and keeps that output.

| File | Command | Result |
|---|---|---|
| `environment.txt` | — | Node version, kernel and UTC time of the main run. |
| `contract-check.txt` | `node mock/server.mjs` freshly started, then `node tools/contract-check.mjs --base http://localhost:3001` | 124/124 examples, 31/31 endpoints, 0 FAIL, exit code 0. Five notes, all for answers that are files (three PDFs, two CSVs). |
| `mock-request-log.txt` | the output of the mock during that run | One line per request: 124 examples and the checker's 6 sign-ins. |
| `mock-memory.txt` | `/proc/<pid>/status` of the mock at the end of that run | Peak resident memory about 80 MB (the run includes a 6 MB upload). |
| `contract-check-strict-values.txt` | another freshly started mock, then the checker with `--strict-values` | 119/124, exit code 1. The five failures are the five file answers: their examples show no body, and a file always has one. Every value of every JSON answer matches its example. |
| `api-test.txt` | `node mock/test/api-test.mjs` | 88 passed, 0 failed, exit code 0. |
| `modes.txt` | the mock started on port 3001 in `normal`, `slow`, `error` and `empty`, seven requests with `curl` in each | Status, time and a summary of each answer, and the mock's request log. |
| `node18-contract-check.txt`, `node18-api-test.txt` | the same two commands with Node 18.20.8 running the mock, the checker and the tests | 124/124 with exit code 0; 88 passed. The `ExperimentalWarning` lines come from Node 18's `FormData` in the checker and the test script, not from the mock. |

Nothing here was typed by hand. A check that was not run is not listed.
