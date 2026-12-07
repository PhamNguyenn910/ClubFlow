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
| DATABASE_URL | Required PostgreSQL connection string, left empty in .env.example. Sole database locator. |
| JWT_SECRET | Required signing secret, left empty in .env.example. Use a long randomly generated value. |
| UPLOAD_DIR | Private filesystem directory, default ./uploads relative to server/. Keep outside server/src and all static roots. |
| DEMO_NOW | Initial demonstration instant at seed. Example 2026-11-12T09:00:00+07:00. Remove for real business time. Reseed when changing demonstrations. |
| DEMO_CLOCK | step (default) moves persisted time forward on confirmation to 09:00 Vietnam time on the day after interview; fixed keeps the instant. JWT uses real time in both modes. |

Run Vite in client/ with npm ci --ignore-scripts, npm run build and npm run preview. The dev and preview proxies forward /api to port 3001. Start the real API first. Developer verification used native Node 22.23.5 and PostgreSQL 17.12 with loopback TCP and SCRAM. A container reproduction on 7 December 2026 used locally built stand-in images (Node 22.23.5, PostgreSQL 16.15), because the official images could not be pulled in that environment: one CPU, 1 GB and 256 processes for the Node containers, an internal Docker network without Internet access, and the marking order of npm ci --ignore-scripts, npm test, npm run seed and npm start. The team subsequently reported a successful API-level marking reproduction with the official node:22-slim (Node 22.23.5) and postgres:17 (PostgreSQL 17.12) images on Docker Desktop 4.57.0 (Apple silicon, linux/arm64), against the same candidate archive at 0a4c5d5. See [the team-supplied official-image summary](docs/verification/pa4/official-docker-run-20261207.txt) and [the earlier cloud report](docs/verification/pa4/container-acceptance-20261207.md). Subsequent changes are documentation only.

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

Start each rule on its own default demonstration seed. In a disposable database, stop the API, run `npm run seed` from server/ and run `npm start` again. Use the step clock from .env.example. The test command below also works with the server stopped: each named test creates its own schema, seeds it, and sends HTTP to Express. From server/:

~~~sh
rule=R7   # choose R1–R8 or S1–S5
node --env-file-if-exists=.env --test --test-name-pattern="^$rule "
~~~

For complete byte-for-byte request examples, run the unchanged checker from the repository root with a single file after each fresh seed. For example, `node tools/contract-check.mjs --base http://127.0.0.1:3001 --only 06-schedule.md`. A file's earlier requests create the prerequisites for its later requests. A continuous run across files shares mutations and is diagnostic.

### Request conventions and shared setup

Paths below start at `http://127.0.0.1:3001/api`. An actor signs in by sending `POST /auth/login` with JSON `{"email":"exec@clubflow.test","password":"exec-demo"}` (replace both values from section 3 for other actors). Expect 200 and a nonempty signed token. Send `Authorization: Bearer <returned token>` on subsequent requests. Send JSON with Content-Type application/json. The following setup steps use only the API:

| Step | Executive request | Expected result |
|---|---|---|
| Review | PATCH /applications/A01 and /applications/A02, each with {"screeningStatus":"shortlisted"}; PATCH /applications/A09 with {"screeningStatus":"rejected"}. | Three 200 responses; six shortlisted. |
| Generate | After Review, POST /schedule/generate with {"date":"2026-11-24","windowStart":"09:00","windowEnd":"12:00","slotMinutes":20}. | 200; six rows, A06 unassigned. |
| Ready | After Generate, PUT /schedule/draft with {"rows":[{"applicationId":"A06","startTime":"15:00","interviewerId":"u-int-comms","roomId":"room-a101"}]}; POST /campaign/close-applications with no body. | Both 200. A06 assigned; application period closed. |
| Confirm | After Ready, POST /schedule/confirm with no body. | 200, six confirmed interviews. Step clock advances past the interview day. |

For multipart checks use the following command from the repository root after signing in as Student B and assigning the returned token to TOKEN. Use a newly seeded campaign for each rule. Replace the position, motivation, filename or input bytes as described in the rule.

~~~sh
curl -si http://127.0.0.1:3001/api/my/applications -H "Authorization: Bearer $TOKEN" \
  -F positionId=pos-events -F email=studentb@clubflow.test -F phone=0901234502 \
  -F 'motivation=Help organize events.' -F availabilityWindowIds=win-1 \
  -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 \
  -F 'cv=@server/src/fixtures/cv/A09-CV.pdf;type=application/pdf'
~~~

### Business rules

**R1 — Campaign publication.** Enforced by server/src/domain/campaign.mjs. Test: `R1 campaign draft validation, publication and closing follow the approved HTTP examples`. As executive GET /campaign/draft (200). Use the returned configuration as the JSON body of POST /campaign/publish: omit name, use a closing date earlier than opensOn, or omit positions[0].quota. Each invalid case returns 400 VALIDATION_FAILED with the respective field. GET /campaign still returns the previous published configuration. Publish the original valid configuration and expect 200. The default seed already has a published campaign.

**R2 — Submission requirements.** Enforced by domain/applications.mjs and uploads.js in server/src. Test: `R2 validates submission fields, open period and applicant projections`. As Student B run the multipart request above first with 301 whitespace-separated words, then with an unknown window. Each returns 400 with field motivation or availabilityWindowIds; GET /my/applications still contains only A09. A valid request returns 201, A10. In a separate fresh run, close applications as executive before sending the valid request; expect 409 CAMPAIGN_CLOSED. The boundary test also checks exactly 300 words and the close instant.

**R3 — Duplicate application.** Enforced by domain/applications.mjs, db/schema.sql and the campaign transaction in db/recruitment.js. Test: `R3 concurrent submissions produce one application and one duplicate linked to it`. As Student A send the multipart request with pos-content: 409 DUPLICATE_APPLICATION, error.details contains A01. Change to pos-events: 201 A10. For a race send the two Events requests concurrently from that fresh seed; expect one 201 and one 409 naming A10.

**R4 — Independent screening.** Enforced by domain/screening.mjs. Test: `R4 independently screens applications and protects their internal notes`. As executive GET /applications/A02 (200), PATCH /applications/A01 with {"internalNote":"review control"} (200; status unchanged), then {"screeningStatus":"shortlisted"} (200). GET /applications/A02 again: same screening state and note. As Student A GET /my/applications/A01 (200); screening is shortlisted and the private note is absent.

**R5 — First-fit generation.** Enforced by domain/schedule.mjs and domain/availability.mjs. Test: `R5 first-fit schedules shortlisted applicants deterministically and explains A06`. Perform Review and Generate above, then repeat Generate. Both 200 responses have identical rows; A06 has NO_COMMON_TIME. Assigned rows use eligible interviewers, available rooms and the configured slot length. See 06-schedule.md for the expected concrete rows.

**R6 — Conflict detection.** Enforced by domain/schedule.mjs and domain/availability.mjs. Test: `R6 preview reports symmetric conflicts without changing draft rows`. Perform Review and Generate. POST /schedule/draft/check with {"rows":[{"applicationId":"A01","startTime":"09:00","interviewerId":"u-int-content","roomId":"room-a101"},{"applicationId":"A02","startTime":"09:00","interviewerId":"u-int-comms","roomId":"room-a101"}]}. Expect 200; both rows name each other in applicant and room conflicts. GET /schedule still shows the prior rows. PUT /schedule/draft with the same body returns 200 and stores the preview. Independently, GET /schedule directly after seed: A03 and A05 name each other in an interviewer conflict.

**R7 — Confirmation and locking.** Enforced by domain/schedule.mjs, campaign.mjs, screening.mjs, setup.mjs and db/recruitment.js. Test: `R7 open campaign blocks confirmation; two eligible confirmations succeed exactly once`. After Generate, POST /schedule/confirm returns 409 CONFIRMATION_BLOCKED with open-period and unassigned blockers. Complete Ready and Confirm. Repeat confirmation, PATCH /applications/A01 with {"screeningStatus":"rejected"}, PUT /campaign/draft using its prior configuration, and PUT /schedule/draft using the Ready body: each returns 409 SCHEDULE_CONFIRMED. GET /schedule retains the confirmed rows.

**R8 — Assessment and publication.** Enforced by domain/interviews.mjs, domain/results.mjs and db/recruitment.js. Tests: `R8 S4 assigned interviewer records one completed assessment while private notes remain hidden`; `R8 and S4 publication is atomic, single-success and scoped to each applicant`. Perform Confirm. As int-content POST /interviews/A01/assessment with {"comments":"Well prepared."}: 201, then 409 on repeat. Executive POST /results/publish before completing outcomes and decisions: 409. For each of the six application IDs returned by Confirm, PUT /interviews/{id}/outcome with {"outcome":"completed"} and PUT /results/{id} with {"decision":"pass"} (200). Student A GET /my/applications/A01 still has null final decision. Executive POST /results/publish succeeds once (200, repeat 409). Student A GET /notifications sees A01 and A02; GET /my/applications/A01 shows pass.

### Security checks

**S1 — Request data and query construction.** Enforced by auth.js (bound sign-in query), domain/screening.mjs (literal matching and sort/status allowlists), db/recruitment.js (parameterized writes). Test: `S1 credentials, searches, filters and sorts treat SQL-like text as data`. First verify executive login and GET /applications/A01 both return 200. Use the literal `O'Brien; SELECT 'clubflow-canary'` in each login field separately while keeping the other valid: both POST /auth/login responses must be 401 INVALID_CREDENTIALS. As executive send that same literal separately as q, positionId, status and sort to **both** /applications and /exports/applications. q and positionId give 200, zero matching items or header-only CSV. status and sort give 400 naming the parameter. Confirm A01 remains readable and nine records remain. Sample executable filter check:

~~~sh
curl -siG http://127.0.0.1:3001/api/applications -H "Authorization: Bearer $TOKEN" \
  --data-urlencode "sort=O'Brien; SELECT 'clubflow-canary'"
~~~

**S2 — Secret handling.** Enforced by src/config.js and src/start.js. Test: `S2 missing JWT_SECRET exits before listening and identifies the missing setting`; control: `S2 valid environment starts the HTTP listener`. From the root run the two commands below. The startup test starts the real executable in a temporary directory, first with a random signing secret and then without it. Expect an HTTP listener for the former and a nonzero exit naming JWT_SECRET for the latter. The test command itself exits 0. The scanner visits every reachable branch/commit and reports matching types and object IDs. Expect exit 0 and zero matches.

~~~sh
python3 tools/audit-pa4-history.py
(cd server && node --env-file-if-exists=.env --test test/startup.test.js)
~~~

**S3 — CORS.** Enforced by src/app.js (same-origin setup). Test: `S3 successful login and rejected login do not allow arbitrary origins`. Send POST /auth/login as above with Origin: http://attacker.example. Expect 200 for valid executive credentials, 401 with a wrong password. Both responses omit Access-Control-Allow-Origin.

**S4 — Roles, ownership and sensitive projections.** Enforced by auth.js, resources.js, domain/applications.mjs, interviews.mjs, screening.mjs and results.mjs. Tests: `S4 ownership denies wrong-role mutations and other participants’ records`; `S4 every contracted GET hides A01 internal notes across three workflow stages`. Perform Confirm for the ownership checks. Authenticate separately as the actors below.

| Actor | HTTP requests | Expected |
|---|---|---|
| Student B | GET /my/applications/A01, /applications/A01/cv, /applications | All 403. GET /my/applications returns 200 with only own records. |
| int-comms | GET /interviews/A01, /applications/A01/cv; POST /interviews/A01/assessment with {"comments":"Prepared."} | All 403; no assessment inserted. GET /interviews lists only this interviewer's assignments. |
| Student A | PATCH /applications/A01 with {"screeningStatus":"shortlisted"} and then {"screeningStatus":"rejected"}; PUT /schedule/draft with the Ready rows; POST /schedule/confirm; PUT /results/A01 with {"decision":"pass"} | All 403, no decision or schedule mutation. GET /my/applications/A01 and /applications/A01/cv both return 200. |
| Anonymous | GET /applications/A01/cv | 401 UNAUTHENTICATED. |
| Student A, int-content, int-comms | In a fresh run, perform Ready. Make every contracted GET for each actor, including each seeded record ID. Repeat after Confirm, then after int-content POST /interviews/A01/assessment with {"comments":"Prepared."} (201). | No response contains the exact private note “Executive review only — A01 indigo folder 47.” Executive GET /applications/A01 returns that note as the control. |

**S5 — Private PDF storage.** Enforced by uploads.js, domain/applications.mjs and db/recruitment.js. Tests: `S5 a valid PDF with an untrusted filename uses private generated storage`; `S5 verifies exact file boundaries, private bytes and clean rejection; S4 enforces owner access`. Use the multipart template above as Student B. Send 5,242,881 bytes beginning with %PDF-, then HTML bytes named cv.pdf declared application/pdf. Both requests return 400 with field cv; no new file or application. Send the actual seed PDF using the file part below: 201 A10. The tool-supplied name is display metadata; the database key is generated, contains no path separators and the file resides in UPLOAD_DIR. GET /applications/A10/cv as its owner returns application/pdf and byte-identical content. The separate boundary test accepts exactly 5,242,880 bytes.

~~~sh
-F 'cv=@server/src/fixtures/cv/A09-CV.pdf;filename=../../index.js;type=application/pdf'
~~~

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

## 9. Verification results and remaining limits

The native suite, independent contracts and browser evidence are summarized in docs/verification/pa4. In the container reproduction with stand-in images (section 2), npm test passed 49 of 49 tests in 17.7 seconds on an empty database, the seed gave identical rows in all 12 tables when run twice, the API answered 0.6 seconds after npm start, each of the nine contract files passed on its own fresh seed (173 of 173 examples, 31 of 31 endpoints), the checks of section 5 passed, and C1–C11, the restart without seeding and the JWT_SECRET rotation passed from the submitted client/dist through a static server that forwards /api. The team-supplied official-image summary records 49/49 tests in 16 s, startup in 1.22 s, 173/173 contract examples on independent fresh seeds, all 19 HTTP check groups with no failures, and startup refused when JWT_SECRET was missing. The official-image run was linux/arm64; the official images were not rerun as linux/amd64 and the browser walkthrough was not repeated with them. The cloud browser/restart/rotation evidence is from the stand-in environment. The original full logs for the official-image run were not independently inspected in the documentation update. See the self-assessment for the separate continuous diagnostic. The application has no third-party runtime service.
