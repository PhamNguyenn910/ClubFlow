# Final documentation: the checks of the documents

These files record the checks Claude ran on the final documents (`AI-LOG.md`, entry 16), on
30 November 2026, in its own Linux environment, not on a team member's machine. The application
itself was not changed: the final build is `client/dist/assets/index-B4b76rtS.js`, checked in
`../phase09-2-c4-touching-windows/`.

| File | What it is |
|---|---|
| `contract-check.txt` | The official checker (`tools/contract-check.mjs`, unchanged) on a freshly started mock in the default configuration, after two explanatory sentences of `docs/api/02-campaign.md` and `docs/api/README.md` were reworded (documentation only, each with its `## Changes` line): 124/124 examples, 31/31 endpoints, 0 FAIL, exit 0 |
| `brief-blocks.txt` | Each text block of `brief.md` compared with the text it was copied from (the attachments and the typed messages): 20 blocks, all identical |
| `routes-table.txt` | The Routes table of `FRONTEND.md` parsed as `client/tests/browser/routes-audit.mjs` parses it: the 17 paths |
| `demo-accounts.txt` | The Demo accounts section of `FRONTEND.md` compared with the approved Phase 08 file: byte-identical |
| `self-assessment-total.txt` | The rows of `SELF_ASSESSMENT_REPORT.md` added up: 9 criteria, 95 of 100 |
| `placeholders.txt` | The fill-ins left for the team when the documents were delivered (links, commit references, review tools), with file and line. It records the state at delivery; the team removes each fill-in from the documents as it fills it in |

Nothing here was edited after it was written, apart from copying it into this folder.
