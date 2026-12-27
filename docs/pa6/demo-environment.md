# PA#6 demonstration environment

How to prepare, reset and run ClubFlow for the PA#6 main flow: a dataset of its own
(`npm run seed:pa6`), the demo clock, and the steps of the flow. The default seed
(`npm run seed`) and everything that is tested on it are unchanged. The run sheets for the slot
and the recording are in `final-demo.md`, beside this file.

## 1. Why a second dataset

The default seed starts in the middle of a campaign: it is already published, nine applications
exist (A01 and A02 among them), some are shortlisted or rejected, and a draft schedule holds a
conflict and an unassigned row. That suits the PA#4 and PA#5 checks. The PA#6 rubric asks for
something else: the Executive publishes the campaign during the demonstration, and the two
applications of the example "and everything that happens to them" are created during it. Seed data
may hold accounts, positions, interviewers, their availability and rooms.

## 2. What `npm run seed:pa6` creates

Source: `server/src/db/seed-pa6.js` and `server/src/fixtures/pa6-demo.json`. Accounts and rooms
are read from the fixtures of the default seed (`accounts.json`, `rooms.json`).

| Part                                                                 | PA6 demonstration dataset                                                                                                                                                                             | Default seed, for comparison                                                          |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Campaign                                                             | `camp-2026-pa6-demo`, the configuration of the November story saved as a **draft**: status `draft`, nothing public (`GET /api/campaign` answers 404) until the Executive presses Publish Campaign     | `camp-2026-autumn`, published and open                                                |
| Dates of the draft                                                   | Opens 2 Nov 2026, closes 20 Nov 2026, interviews 24 Nov 2026                                                                                                                                          | The same, published                                                                   |
| Positions                                                            | Content Writer, Communications Officer, Visual Designer, Event Coordinator, in three departments, with quotas, descriptions and requirements (`pos-content`, `pos-comms`, `pos-design`, `pos-events`) | The same, published                                                                   |
| Availability windows                                                 | 09:00–10:00, 10:00–11:00, 11:00–12:00, 14:00–15:00, 15:00–16:00 (`win-1` to `win-5`)                                                                                                                  | The same                                                                              |
| Accounts                                                             | The seven demo accounts that can sign in: `exec`, `studenta`, `studentb`, `studentempty`, `int-comms`, `int-content`, `int-design` (passwords as in `BACKEND.md`, section 3)                          | The same seven, and six applicants without a password who own the seeded applications |
| Rooms                                                                | A101, A103, B203, C305 in the list; A101 and B203 selected                                                                                                                                            | The same                                                                              |
| Slot duration                                                        | 20 minutes                                                                                                                                                                                            | 20 minutes                                                                            |
| Interviewers' availability                                           | Trương Mỹ Duyên 09:00–11:00 and 15:00–16:00; Phạm Quang Huy 09:00–11:00; Vũ Thanh Trúc 09:00–10:00 and 14:00–15:00                                                                                    | The same                                                                              |
| Interviewers' positions                                              | **None.** An interviewer is assigned to published positions only (`docs/api/03-interview-setup.md`), so the Executive assigns them in Interview setup after publishing                                | Assigned                                                                              |
| Applications, CVs, screening                                         | **None.** The next application is A01, then A02                                                                                                                                                       | A01 to A09                                                                            |
| Schedule, interviews, assessments, decisions, results, notifications | **None** (`state` `none`)                                                                                                                                                                             | A draft schedule with a conflict and an unassigned row                                |

Nothing in this dataset says that something happened: no publication, no decision, no result. Every
later state comes from a request the app sends.

## 3. The reset is guarded

`npm run seed:pa6` replaces the data of the database in `DATABASE_URL`. Before it creates or
removes anything it checks that the database is its own to reset:

- **an empty database** (no ClubFlow table holds a row), or
- **a database it seeded before** (the only campaign is `camp-2026-pa6-demo`).

Anywhere else it stops with exit code 1 and a message, for example on a database that holds the
default dataset: `this database holds the campaign camp-2026-autumn, which is another dataset`.
Nothing is changed then.

It removes only the CV files that the applications of its own previous run stored in `UPLOAD_DIR`
(their generated names are read from the database before the reset). Seed files of the default
dataset and any other file in the folder stay. The server never seeds at start-up, and no endpoint
resets anything.

`npm run seed` is not guarded in this way: it still resets whatever database `DATABASE_URL`
names, as before. Keep the two datasets in two databases.

## 4. The clock

The dates of the draft are those of the November story, and the demonstration takes place at the
end of December. The server's demo clock makes that work; it is the clock the PA#4 marking used
(`docs/api/README.md`, section 5.3).

| Setting      | Value for PA#6                                            | What it does                                                                                                                                                                 |
| ------------ | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DEMO_NOW`   | `2026-11-12T09:00:00+07:00` (as in `server/.env.example`) | Business time starts at this instant when the database is seeded, and is stored in PostgreSQL. With it, the prepared campaign is open as soon as it is published             |
| `DEMO_CLOCK` | `step`                                                    | When the schedule is confirmed, business time moves to 09:00 on the day after the interview date (25 Nov 2026), so the interviews have ended and assessments can be recorded |

Limits to know before the demonstration:

- The clock does not tick. Every time written before the confirmation is 12 Nov 2026 09:00, every
  time after it 25 Nov 2026 09:00.
- The stored instant wins: changing `DEMO_NOW` after seeding changes nothing. Seed again.
- Sign-in does not use it: a token expires 24 real hours after sign-in.
- Without `DEMO_NOW` the server uses the real clock. Publish Campaign then refuses the prepared
  closing date (it is in the past) and, with later dates, an assessment has to wait for the real
  end of the interview: `409 INTERVIEW_NOT_FINISHED`. The seed command prints a note when the
  clock does not fit the prepared dates.
- The step at confirmation is a behaviour of the demo clock, not a rule of ClubFlow, and it skips
  no rule: the interview still has to have ended, by the server's clock, before it is assessed.

## 5. Commands (macOS, Docker Desktop, zsh)

Use a shell in which `node -v` prints v22. Nothing below changes `server/.env`, another
database or another container.

Use a terminal in which none of the six settings is already set. A variable of the shell wins over
the same name in a file given with `--env-file`, so after `export DATABASE_URL=…` for the tests the
commands below would seed and serve the test database instead:

```sh
unset PORT DATABASE_URL JWT_SECRET UPLOAD_DIR DEMO_NOW DEMO_CLOCK
```

One database for the demonstration, on a port of its own:

```sh
docker run -d --name clubflow-pa6-demo -p 127.0.0.1:5434:5432 \
  -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=clubflow_pa6_demo postgres:17
until docker exec clubflow-pa6-demo pg_isready -h 127.0.0.1 -U postgres; do sleep 1; done
```

The settings of the demonstration in a file of their own. `server/.env.pa6` is ignored by Git
(`.env.*` in `.gitignore`). `JWT_SECRET` is not in it: it is still read from `server/.env`. On a
computer without a `server/.env`, add one more line to `.env.pa6`: `JWT_SECRET=` followed by the
output of `openssl rand -hex 32`.

```sh
cd server
cat > .env.pa6 <<'EOF'
PORT=3001
DATABASE_URL=postgresql://postgres@127.0.0.1:5434/clubflow_pa6_demo
UPLOAD_DIR=./uploads/pa6
DEMO_NOW=2026-11-12T09:00:00+07:00
DEMO_CLOCK=step
EOF
```

Seed, then start the server (terminal 1, in `server/`):

```sh
node --env-file=.env.pa6 src/db/seed-pa6.js
node --env-file=.env.pa6 src/start.js
```

The first command is `npm run seed:pa6` with these settings and must print
`PA6 demonstration dataset ready in clubflow_pa6_demo on 127.0.0.1:5434`,
`campaign camp-2026-pa6-demo as an unpublished draft` and `Demo clock starts at
2026-11-12T09:00:00+07:00 (DEMO_CLOCK=step)` without a `Note:` line. Another database name or
port in the first line means a setting of the shell was used: stop, `unset` it and seed again. The front end (terminal 2,
repository root), from the committed build:

```sh
npm --prefix client run preview
```

Open <http://localhost:4173>. One browser profile per person who is signed in, because one
profile keeps one session: the Executive, Student A and the two interviewers of the main flow, so
four profiles, for example four Chrome profiles; the visitor can be a private window. The checks of
this repository gave each person a browser context of their own and ran in Chromium only. Two
interviewers taking turns in one profile (Sign out, then sign in) was not checked.

**Reset between two runs:** run the seed command again in another terminal (the server can stay
up), then reload the windows. The accounts and the signing secret are the same, so the windows stay
signed in.

**Afterwards:** `docker rm -f clubflow-pa6-demo` removes the database of the demonstration and
nothing else.

## 6. The main flow on this dataset

Each step is a screen of the app. `client/tests/pa6/main-flow.mjs` walks exactly these steps on
the real back end; `server/test/pa6-main-flow.test.js` sends the same requests in `npm test`.

| #   | Who                     | What                                                                                                                                   | What to expect                                                                                                                         |
| --- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Visitor                 | Open the app                                                                                                                           | "No campaign has been published yet"                                                                                                   |
| 2   | Executive               | Manage campaign: Preview Campaign if wanted, then Publish Campaign                                                                     | "Campaign published"; the public page shows the campaign, open                                                                         |
| 3   | Executive               | Continue to Interview setup: tick Communications Officer for Trương Mỹ Duyên and Content Writer for Phạm Quang Huy; Save Changes       | "Interview setup saved"                                                                                                                |
| 4   | Student A               | Apply for Content Writer, then for Communications Officer: a statement, the windows 09:00–10:00, 10:00–11:00 and 11:00–12:00, a PDF CV | A01 and A02, both Submitted in My applications                                                                                         |
| 5   | Executive               | Applications: open A01, Shortlist Candidate; open A02, Shortlist Candidate                                                             | A02 stays Submitted until its own decision                                                                                             |
| 6   | Executive               | Manage campaign: Close Applications                                                                                                    | Closed; Apply is no longer offered                                                                                                     |
| 7   | Executive               | Schedule: Generate Draft (the time window offered and 20 minutes)                                                                      | A01 at 09:00 with Phạm Quang Huy in A101; A02 at 09:20 with Trương Mỹ Duyên in A101. First-Fit never puts one student in two places    |
| 8   | Executive               | Edit A02: start 09:00, room B203; Apply and check; Save Changes                                                                        | Both rows Conflict, "Nguyễn Trần Bảo Anh is also scheduled for …"; Approve & Confirm Schedule is off and the blocker names A01 and A02 |
| 9   | Executive               | Resolve A02: start 09:20; Apply and check; Save Changes; Approve & Confirm Schedule                                                    | Confirmed; the schedule, the campaign and the setup are read-only                                                                      |
| 10  | Student A, Interviewers | My applications; My interviews                                                                                                         | The student sees both interviews; each interviewer sees only their own, with its CV                                                    |
| 11  | Interviewers            | Open the interview, write the assessment, Submit Assessment                                                                            | One assessment each                                                                                                                    |
| 12  | Executive               | Results: Record Pass for A01, Record Fail for A02, Publish Results                                                                     | Published once                                                                                                                         |
| 13  | Student A               | Notifications, My applications                                                                                                         | One notification for each application; Passed on A01, Not selected on A02                                                              |

If step 3 is skipped, Generate Draft still answers: both rows are Unassigned with the reason "No
interviewer is assigned to Content Writer. Assign one in the interview setup." Assign the
interviewers and generate again.

Both interviews can be put at 09:00 with different interviewers in different rooms because the
student chose 09:00–10:00 for both applications and both interviewers are free then. The only
thing the two interviews then share is the applicant, so the conflict the server reports is the
applicant's.

## 7. Known limitation

Three windows of **one** browser profile share one stored session: after a reload each window is
whoever signed in last. The rubric asks for each role in its own signed-in window, which separate
profiles give. `client/tests/pa6/auth-session-isolation.mjs` shows both: the group `official`
passes, three checks of the group `shared` fail.
