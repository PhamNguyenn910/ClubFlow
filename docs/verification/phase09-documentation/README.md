# Phase 09 evidence: documentation checks

Outputs of the checks made while the documentation was completed, on 30 November 2026, in the AI
assistant's Linux environment (Node 22.23.5), not on a team member's machine. Nothing in
`client/`, `mock/` or `tools/` was changed in this phase; `docs/api/README.md` received the one
documentation-only link correction recorded in its `## Changes`.

| File | What it is | Command (from the repository root) |
|---|---|---|
| `contract-check.txt` | The official checker after the link correction, on a freshly started mock in the default configuration: 124/124 examples, 31/31 endpoints, 0 FAIL, exit 0, with the same 5 notes on PDF and CSV bodies as before | `node mock/server.mjs`, then `node tools/contract-check.mjs` |
| `routes-table.txt` | The Routes table of `FRONTEND.md` §4 read as `client/tests/browser/routes-audit.mjs` reads it, compared with that script's 17 paths: identical | a short Node script reproducing lines 67–68 of `routes-audit.mjs` |
| `demo-accounts.txt` | The Demo accounts section of `FRONTEND.md` compared with the Phase 08 version (unchanged), and each row matched to `mock/data/accounts.json` | `diff`, and a short script |

The browser checks were not run again in this phase: the app, its build and the mock are
unchanged, and the one check of `routes-audit.mjs` that reads `FRONTEND.md` is reproduced in
`routes-table.txt`. The line `exit code: 0` at the end of `contract-check.txt` was added by the
command that ran the checker (`echo "exit code: $?"`).

These records describe the repository as Phase 09 left it. The contract, the mock and the front end
were changed afterwards, after a review of the final build; the checks of the final state are in
`../phase09-1-review-fixes/`.
