# ClubFlow PA4 backend

## 1. Team

Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455).

## 2. Running the server

Use Node.js 22 and a dedicated PostgreSQL 17 database accessible through DATABASE_URL. The DB user needs table creation and schema creation privileges for the isolated tests. Start from server/. The seed resets ClubFlow tables in the configured database. Use a disposable development or marking database. Startup never seeds. For local development set the following variables in an ignored .env after copying .env.example.

~~~sh
npm ci --ignore-scripts
cp .env.example .env
# Supply the database URL and a freshly generated JWT secret in .env.
npm test
npm run seed
npm start
~~~

| Variable | Meaning |
|---|---|
| PORT | TCP port, default 3001. Listen on all interfaces. |
| DATABASE_URL | Required PostgreSQL connection string. Sole database locator. |
| JWT_SECRET | Required signing secret; replace the placeholder. Use a long randomly generated value. |
| UPLOAD_DIR | Private filesystem directory, default ./uploads relative to server/. Keep outside server/src and all static roots. |
| DEMO_NOW | Initial demonstration instant at seed. Example 2026-11-12T09:00:00+07:00. Remove for real business time. Reseed when changing demonstrations. |
| DEMO_CLOCK | step (default) moves persisted time forward on confirmation to 09:00 Vietnam time on the day after interview; fixed keeps the instant. JWT uses real time in both modes. |

Run Vite in client/ with npm ci --ignore-scripts, npm run build and npm run preview. The dev and preview proxies forward /api to port 3001. Start the real API first. Developer verification used native Node 22.23.5 and PostgreSQL 17.12 with loopback TCP and SCRAM. Docker verification remains pending.

## 3. Demo accounts

Fictional development logins. Only bcrypt password hashes are stored in the accounts table.

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| `exec` | Executive | `exec@clubflow.test` | `exec-demo` |
| `studentA` | Applicant | `studenta@clubflow.test` | `studenta-demo` |
| `studentB` | Applicant | `studentb@clubflow.test` | `studentb-demo` |
| `studentEmpty` | Applicant | `studentempty@clubflow.test` | `studentempty-demo` |
| `int-content` | Interviewer (Content Writer) | `int-content@clubflow.test` | `int-content-demo` |
| `int-comms` | Interviewer (Communications Officer, Event Coordinator) | `int-comms@clubflow.test` | `int-comms-demo` |
| `int-design` | Interviewer (Visual Designer) | `int-design@clubflow.test` | `int-design-demo` |

Student B starts with A09 (Visual Designer, Submitted). studentEmpty has no applications. Student A owns A01 and A02. After a fresh seed the next IDs are A10 and A11.

## 4. Data model

The application serves one campaign. Each request reads a PostgreSQL snapshot under a shared campaign-row lock for a read or an exclusive lock for a mutation. A transaction commits the result and the matching dependent records together. Campaign configurations contain ordered position/window lists, setup and schedule settings in JSONB. Positions also have relational IDs for application references. List filtering and sorting use checked application fields; request values never become SQL identifiers.

| Relations | Keys and responsibilities |
|---|---|
| accounts, rooms | Stable account and room IDs; unique case-folded email, role, password hash and account profile. |
| campaigns, positions | Campaign ID; draft and published configuration, real/demo timing, counters, publication timestamps. Composite campaign/position key. |
| applications, cv_files, screening | One application per campaign/applicant/position; owner/time index, submitted profile, motivation and windows. One file and one screening row per application. |
| draft_assignments, interviews | Application key and interviewer/room foreign keys. Drafts can conflict; all blockers are evaluated again inside confirmation before the immutable assignments are stored. |
| assessments, decisions | One assessment per interview and one editable final decision per eligible application; publication seals decisions. |
| notifications | Recipient and application foreign keys, unique notification type per application and recipient; inserted together with the publication marker. |

## 5. Rules and independent checks

Use the default seed with the demo step clock. Stop the server, run npm run seed, start the server again for **each contract resource file**. Run the original checker at repository root with the filename in the table. Each file contains the normal HTTP setup requests, full request bodies and expected responses in execution order. Running without --only deliberately shares state across files; its results are reported separately.

~~~sh
node tools/contract-check.mjs --base http://127.0.0.1:3001 --only 06-schedule.md
~~~

| Rule | Server implementation under server/src | Test name prefix and file in server/test | HTTP check from fresh seed |
|---|---|---|---|
| R1 | domain/campaign.mjs | R1 campaign draft validation (campaign.test.js) | 02-campaign.md: public GET, PUT draft, POST publish and close. Check field-level denials and published projection. |
| R2 | domain/applications.mjs, uploads.js | R2 validates submission fields (applications.test.js) | 04-applications.md: authenticated multipart POST; validate position, motivation, windows, dates and valid creation. |
| R3 | db/schema.sql, db/recruitment.js, domain/applications.mjs | R3 concurrent submissions (applications.test.js) | 04-applications.md: submit same position twice, 409 with the existing ID. Concurrent requests give one new row. |
| R4 | domain/screening.mjs | R4 independently screens applications (screening.test.js) | 05-screening.md: PATCH note, shortlist/reject, GET executive and applicant views; check isolated changes. |
| R5 | domain/schedule.mjs, domain/availability.mjs | R5 first-fit (schedule.test.js) | 06-schedule.md: execute its prerequisites then POST /api/schedule/generate; examine A06 unassigned and its reason. |
| R6 | domain/schedule.mjs | R6 preview reports symmetric conflicts (schedule.test.js) | 06-schedule.md: POST draft/check, GET unchanged draft, PUT draft; inspect A01 and A02 counterpart IDs. |
| R7 | resources.js, domain/schedule.mjs, db/recruitment.js | R7 open campaign (schedule.test.js); R7 a concurrent schedule edit (verification.test.js) | 06-schedule.md: blocked POST confirm, resolve blockers, close, confirm, attempt to edit locked resources. |
| R8 | domain/interviews.mjs, domain/results.mjs, db/recruitment.js | R8 tests in interviews.test.js and results.test.js | 07-interviews.md, 08-results.md and 09-notifications.md independently: confirmed assignment, one assessment, outcomes, private decisions and single publication. |
| S1 | auth.js, db/recruitment.js, domain/screening.mjs | S1 login treats credentials as data (auth.test.js); S1 and S4 executive-only screening (screening.test.js) | Successful login/list controls, literal apostrophe search and typed invalid login; exact cases below and in tests. |
| S2 | config.js, start.js | S2 valid environment / S2 missing JWT_SECRET (startup.test.js) | Run the child-process test and separate all-history scanner below. |
| S3 | app.js (same origin) | S3 successful login and rejected login (auth.test.js) | POST login with Origin: https://untrusted.example on successful and rejected login; no arbitrary CORS allowance. |
| S4 | auth.js and resource-level ownership checks | S4 verified bearer (auth.test.js); S4 protected mutation (errors.test.js); owner/assignment checks in applications, interviews and results tests | 01-auth.md, 04-applications.md, 07-interviews.md: valid account, missing/invalid token, other owner's detail/CV, wrong interviewer. Each file starts fresh. |
| S5 | uploads.js, domain/applications.mjs, db/recruitment.js | S5 verifies exact file boundaries (applications.test.js); S5 failed CV metadata write (verification.test.js) | 04-applications.md: POST valid multipart PDF and disguised/oversized bytes, GET CV as owner and other user; verify zero partial row/file. |

Direct checks use fictional credentials. From the repository root:

~~~sh
curl -si -H 'Content-Type: application/json' -H 'Origin: https://untrusted.example' \
  -d '{"email":"exec@clubflow.test","password":"exec-demo"}' http://127.0.0.1:3001/api/auth/login
# Expect 200, a token and an executive profile, with no Access-Control-Allow-Origin header.
curl -si http://127.0.0.1:3001/api/auth/me
# Expect 401 UNAUTHENTICATED.
python3 tools/audit-pa4-history.py
(cd server && node --env-file-if-exists=.env --test test/startup.test.js)
~~~

The exact private screening note is **Executive review only — A01 indigo folder 47.** Only the executive screening detail and successful update include it. Applicants see a screening decision as soon as it is recorded; a note alone does not publish a decision. Final decisions stay private until campaign-wide publication.

### Executable rule checks

Run each selected file from its own new seed as described above. The unchanged checker resolves the token and file placeholders with ordinary login and multipart requests. Each row below identifies the exact request, expected status and preceding setup sequence in that file. Run the full file to compare the full response and its subsequent state.

| Rule | Request and response | Exact input and prerequisites |
|---|---|---|
| R1 | `POST /api/campaign/publish` → 400 | [Full request and response](docs/api/02-campaign.md#L622), example 7. Run examples 1–6 first. |
| R2 | `POST /api/my/applications` → 400 | [Full request and response](docs/api/04-applications.md#L307), example 8. Run examples 1–7 first. |
| R3 | `POST /api/my/applications` → 409 | [Full request and response](docs/api/04-applications.md#L416), example 12. Run examples 1–11 first. |
| R4 | `PATCH /api/applications/A01` → 200 | [Full request and response](docs/api/05-screening.md#L445), example 11. Run examples 1–10 first. |
| R5 | `POST /api/schedule/generate` → 200 | [Full request and response](docs/api/06-schedule.md#L832), example 12. Run examples 1–11 first. |
| R6 | `POST /api/schedule/draft/check` → 200 | [Full request and response](docs/api/06-schedule.md#L981), example 14. Run examples 1–13 first. |
| R7 | `POST /api/schedule/confirm` → 409 | [Full request and response](docs/api/06-schedule.md#L1223), example 17. Run examples 1–16 first. |
| R8 | `POST /api/interviews/A01/assessment` → 409 | [Full request and response](docs/api/07-interviews.md#L928), example 16. Run examples 1–15 first. |
| S1 | `GET /api/applications?status=archived&page=0&pageSize=500` → 400 | [Full request and response](docs/api/05-screening.md#L275), example 6. Run examples 1–5 first. |
| S4 | `GET /api/applications/A03/cv` → 403 | [Full request and response](docs/api/04-applications.md#L561), example 16. Run examples 1–15 first. |
| S5 | `POST /api/my/applications` → 400 | [Full request and response](docs/api/04-applications.md#L384), example 11. Run examples 1–10 first. |
| S2 | Start with and without JWT_SECRET. Valid environment serves HTTP; missing setting exits before listen. | Startup and history commands above. |
| S3 | POST /api/auth/login with the untrusted Origin → 200 for the signed-in executive, without an Access-Control-Allow-Origin header. | Exact curl request above. |

For one independently seeded HTTP test per rule, from server/ run the following. Each invocation creates its own schema and private upload directory in the disposable PostgreSQL database specified in .env.

~~~sh
for rule in R1 R2 R3 R4 R5 R6 R7 R8 S1 S2 S3 S4 S5; do
  node --env-file-if-exists=.env --test --test-name-pattern="^$rule " || exit 1
done
~~~

The original exact test names and their commit hashes are in [the rule audit](docs/verification/final-audit/RED_GREEN_RULE_AUDIT.md). Additional probes cover a literal question mark in an application search, malformed path encoding, the exact closing instant, all protected method/path pairs, the note before/after assessment and database rollback during publication.

## 6. Uploads

Multipart field cv accepts one PDF, 1–5,242,880 bytes with a %PDF- signature. Multer applies separate transport limits. The server uses a generated UUID storage key, restrictive file permissions and PostgreSQL metadata. GET /api/applications/:id/cv requires a valid executive, owning applicant or assigned interviewer after confirmation. Client downloads use a bearer-protected fetch. Rejected requests roll back; write failures clean up newly created files. A hard process/host crash between file creation and database commit is a remaining reconciliation risk.

## 7. Sign-in

Real-time HS256 JWTs expire in 24 hours. Verification checks signature, algorithm, expiry and the signed role against the current database account. A role change or an older token without a role requires a fresh sign-in. The frontend retains the PA3 localStorage session for reloads. It stores no business data or password; scripts running on the origin can access a token, so avoiding XSS matters. Sign-out clears the session. A protected request receiving 401 UNAUTHENTICATED clears it and preserves the intended route. 403 or a network error does not sign out the user.

## 8. Product-owner decisions

The historical frontend record identifies the source post and which parts are team interpretations. These are the recorded decisions for this backend.

| Decision | Recorded scope | Contract | Source |
|---|---|---|---|
| PO-01 | First-Fit scheduling of shortlisted applications only, in ascending submission time (the application id breaks ties): for each, the earliest eligible slot, then qualified interviewers and rooms in a fixed order, the first combination where applicant, interviewer and room are free and nothing overlaps; otherwise *Unassigned* with its reason. No global optimisation. | `README.md`, `06-schedule.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-02 | Vietnam time (UTC+7), one explicit time format across the API. Applications are accepted before the closing instant and refused from it on; a closing date covers that whole day and closes at 00:00 the next day. | `README.md`, `02-campaign.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-03 | A published campaign may be edited: while applications are open, positions may be added, quotas changed, the deadline extended, or applications closed early. A position with applications stays. The interview date and the offered windows lock at the first valid application; after the schedule is confirmed, the campaign, the applications and the schedule are read-only. | `README.md`, `02-campaign.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-04 | Five student fields, prefilled from the account: full name, student ID and faculty read-only; e-mail and phone editable for the application. | `01-auth.md`, `04-applications.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-05 | The CV is a PDF of at most 5 MB; the motivation statement has at most 300 words; the contract defines how both are counted. | `04-applications.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/); project brief |
| PO-06 | The Executive sets the interview date and the windows; each applicant chooses at least three distinct windows, which say when the applicant is free, not the interview slot. Locked after the first valid application. | `02-campaign.md`, `04-applications.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-07 | One assessment per completed interview, by its interviewer; a written assessment is enough; scores 1–5 for position fit, communication and motivation, and a Pass/Fail recommendation, are optional; the Executive decides. | `07-interviews.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-08 | A final Pass/Fail decision does not need an assessment; a missing assessment is told apart from an applicant's absence and from other unprocessed interviews. | `README.md`, `07-interviews.md`, `08-results.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-09 | Final results are published together, for the whole campaign, when every shortlisted application has a final decision and every interview case has been processed; applications rejected at CV screening or withdrawn need none; no partial or batch publication. | `05-screening.md`, `08-results.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-10 | Once CV screening results are published, the applicant sees "Rejected at CV screening" on that application, with an applicant-facing reason if one is given; internal notes never reach applicants or interviewers. The team designs the visibility rule; screening publication is not final-result publication. | `README.md`, `04-applications.md`, `05-screening.md`, `07-interviews.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-11 | A missing assessment alone does not block publication, but the Executive is told about it; for an interview whose outcome is unrecorded, the Executive must confirm that the case has been handled. | `README.md`, `07-interviews.md`, `08-results.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-12 | Editing or withdrawing an application, and editing an assessment, are optional, and the product owners prefer leaving them out of this milestone; they are left out. A confirmed schedule is never editable. | `README.md`, `07-interviews.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-13 | In-app notifications are mandatory when the final results are published; automated e-mail, Brevo and other external e-mail services are outside the scope. | `README.md`, `09-notifications.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |
| PO-14 | Applicants open only their own CVs, interviewers only those of their assigned applications, the Executive those of the campaign; the check also applies to a direct file address. Local, mock-compatible storage; no external storage. | `README.md`, `04-applications.md` | [Class Q&A](https://www.facebook.com/share/p/1JooJQbTs3/) |

The instant per-application visibility of CV screening and the campaign-wide final publication are the team's explicit PO-09/PO-10 interpretation. No additional owner answers were obtained in this run.

## 9. Outstanding verification

The native suite, independent contracts and browser evidence are summarized in docs/verification/pa4. Docker image IDs, egress isolation, resource limits and cold-copy time limits still require the marking environment. See the self-assessment for the separate continuous diagnostic. The application has no third-party runtime service.
