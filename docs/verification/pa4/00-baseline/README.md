# PA#4 baseline audit (4 December 2026)

Source: the uploaded PA#3 repository `24127295-24127431-24127455_95.zip`, commit
`90ef7ed7fb34652dd0eee8d94b6d8a111adf9bd2` on `main`. These are the existing outputs of the ChatGPT audit, copied from its
scratch results without changing the checker or mock. They are **PA#3 mock** results, not PA#4
backend test results. The raw text records the checker base address and observed outcomes.

The audit used the supplied `tools/contract-check.mjs` against a freshly started mock.
Equivalent reproduction from the PA#3 baseline (use separate terminals):

```sh
PORT=3301 node mock/server.mjs
```

```sh
node tools/contract-check.mjs --base http://127.0.0.1:3301
```

For each resource file, stop the mock, start it fresh, and run the checker with `--only`
(e.g. `--only 05-screening.md`). The captured outputs use separate loopback ports. The
commands here are reproduction instructions, not an additional test run.

| Scope | Passed | Total | Failures |
|---|---:|---:|---:|
| All files, shared state (`contract.txt`) | 124 | 124 | 0 |
| Endpoint coverage (full run) | 31 | 31 | 0 |
| 01-auth | 6 | 6 | 0 |
| 02-campaign | 12 | 12 | 0 |
| 03-interview-setup | 4 | 4 | 0 |
| 04-applications | 17 | 17 | 0 |
| 05-screening | 16 | 18 | 2 |
| 06-schedule | 20 | 32 | 12 |
| 07-interviews | 3 | 14 | 11 |
| 08-results | 7 | 18 | 11 |
| 09-notifications | 2 | 3 | 1 |
| Independent files total | 87 | 124 | 37 |

The mock examples are designed for the PA#3 continuous run. The independent-run failures
and value notes expose prerequisite state that must be addressed in PA#4 before implementing
those endpoints. The approved seed changes also require updating IDs and expected values.
Do not remove examples or change the checker to suppress failures. The default checker does
not fail on every value difference; review the notes.

Rechecked at Step 01: `git status --short` was empty, `git rev-list --all --count` returned
17, and the Git branch tips were `main` at `90ef7ed` and `backup-pa3-phase09-2` at `dd0ff46`.
`git check-ignore server/.env.example` printed that path before the fix. A path-history
search for env files returned no matches; this is not a complete secret scan. The scratch
runtime reported Node v22.16.0, npm 10.9.2 and Git 2.47.3. Docker and psql were not found on
its PATH. No real PA#4 database, server tests, browser walkthrough or remote Git verification
was performed at this step. Product-owner links remain those recorded in the PA#3 documents;
no independent verification of their posts is claimed.
