# ClubFlow mock API

The PA#3 stand-in for the server. It answers the contract in [`docs/api/`](../docs/api/README.md)
and nothing else: when the mock and the contract disagree, the contract is right and the mock is
fixed. It uses Node's built-in modules only (Node 18 or newer), needs no `npm install` and no
network, and keeps every change in memory: restarting it restores the fixture.

## Run

From the repository root:

```sh
node mock/server.mjs
```

It listens on <http://localhost:3001> and prints one line per request: method, path, status.
This is the configuration that is marked. The start-up options are environment variables
(`docs/api/README.md`, section 11):

| Variable | Default | Values |
|---|---|---|
| `PORT` | `3001` | The port. |
| `MOCK_MODE` | `normal` | `normal` (about 150 ms per answer), `slow` (about 2 s), `error` (every request except sign-in answers `500`), `empty` (every list of a successful JSON answer is `[]`). |
| `MOCK_FIXTURE` | `default` | `default`: the published sample campaign in the middle of its story. `clean`: no campaign yet, to create one from nothing. |
| `DEMO_NOW` | `2026-11-12T09:00:00+07:00` | The instant the demo clock starts at. |
| `DEMO_CLOCK` | `step` | `step`: confirming the schedule sets the demo clock to 09:00 on the day after the interview date. `fixed`: the clock never moves. |

```sh
MOCK_MODE=slow node mock/server.mjs
MOCK_FIXTURE=clean node mock/server.mjs
DEMO_CLOCK=fixed node mock/server.mjs
```

On Windows PowerShell: `$env:MOCK_MODE = "slow"; node mock/server.mjs` (and
`Remove-Item Env:MOCK_MODE` to go back).

## Check

The official check, on a freshly started mock in the default configuration:

```sh
node mock/server.mjs                 # terminal 1
node tools/contract-check.mjs        # terminal 2
```

The behaviour tests go beyond the examples of the contract (authorisation of every endpoint, both
fixtures, the four modes, uploads, closing, First-Fit, overlaps, the slot duration, confirmation,
the demo clock, results and notifications). They start their own mocks on ports 3101 and up, so
no mock has to be running:

```sh
node mock/test/api-test.mjs          # every group, about two minutes
node mock/test/api-test.mjs clock    # only the groups whose name contains "clock"
```

## Files

| Path | Content |
|---|---|
| `server.mjs` | Start-up options, the HTTP server, the request log, the delay and the modes. |
| `lib/routes.mjs` | The 31 endpoints and the roles that may call each. |
| `lib/auth.mjs`, `lib/campaign.mjs`, `lib/setup.mjs`, `lib/applications.mjs`, `lib/schedule.mjs`, `lib/interviews.mjs` | The endpoints, one module per part of the contract. `interviews.mjs` also holds results and notifications. |
| `lib/clock.mjs` | The one function the mock reads time from: the demo clock. |
| `lib/http.mjs` | The error shape, reading JSON and multipart bodies, small validation helpers. |
| `lib/store.mjs` | Builds the in-memory state from `data/`. |
| `data/accounts.json`, `data/rooms.json` | The accounts and the room list, the same in both fixtures. Demo passwords are fictional. |
| `data/fixture-default.json`, `data/fixture-clean.json` | The two fixtures of `docs/api/README.md`, section 9. |
| `data/cv/A01-CV.pdf` … `A08-CV.pdf` | The sample CVs of the eight seeded applications. |
| `test/api-test.mjs` | The behaviour tests. |

Each fact is stored once: an application takes its applicant's name from `accounts.json`, its
`cvSizeBytes` from the size of its PDF, and the schedule its date and slot duration from the
campaign and the interview setup.

## The sample CVs

The eight PDFs are generated documents with fictional people. Each names its application id, its
applicant and its position, and has exactly the size the contract documents for it. They were
produced once, at build time, with Python (ReportLab) and the DejaVu Sans font, whose licence
allows embedding; the mock itself only serves the files. A CV uploaded while the mock runs is kept
in memory and is served only through `GET /api/applications/:id/cv`, with the same access rules
(`docs/api/04-applications.md`). There is no static route to any file.
