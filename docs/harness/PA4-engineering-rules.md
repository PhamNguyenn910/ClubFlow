# ClubFlow PA#4 engineering rules (reference)

These are the rules `AGENTS.md` held from commit `d77b145` (4 December 2026) until PA#5, kept word for
word below for the detail of the contract, the screens and the server rules. `AGENTS.md` is the rules
file the assistant reads first; where the two differ, `AGENTS.md` wins.

---

# ClubFlow — project rules (PA#4: Express back end and React integration)

These rules are for every member of the team and for every assistant that works in this
repository. Read them before a task. If a request conflicts with them, stop and say so.

ClubFlow is the CSC13008 final project: one club, HCMUS Creative Society (HCS), runs one
recruitment campaign. PA#4 implements the PA#3 API contract in Express and PostgreSQL, with
JWT authentication and private CV storage. The existing React app must complete C1-C11 on the
real API. A direct HTTP request must obey the same rules as a click in the app.

## 1. What to follow, in this order

1. The PA#4 rubric: technical requirements, R1-R8, S1-S5, deliverables and grading.
2. The ClubFlow final project brief: product scope, main flow and the *Fix these* list.
3. Applicable product-owner decisions recorded in `FRONTEND.md` and later `BACKEND.md`.
   Distinguish a cited decision from a team interpretation (notably PO-10). Do not invent or
   independently expand the scope; apply the milestone cut-off in the brief.
4. `docs/api/`: the agreed API specification, updated and committed first if a justified
   PA#4 requirement needs a change. Preserve the PA#3 API unless a change is approved.
5. The PA#3 rubric's C1-C11 walkthrough and the existing client; PA#2 is a design reference.

When sources conflict or leave a material decision open, stop, explain the options, and obtain
team approval. The PA#4 brief and this rules file do not authorize arbitrary changes to the
contract or a new product-owner decision.

## 2. Contract first, tests first

For each resource or rule, use this order:

**Review the contract -> approve and commit any justified changes -> write the HTTP test -> run
and observe RED for the intended reason -> commit the test -> implement -> review the diff ->
run GREEN and regression checks -> record the actual evidence -> commit the implementation.**

- Before each assistant request, start from a clean, committed state. If another member has
  changes, coordinate rather than overwrite them. Each request has its own diff.
- Every change to `docs/api/` gets a dated `## Changes` entry describing what and why. Commit
  the approved contract change before its implementation. Each contract file and each
  `BACKEND.md` rule check must establish its own prerequisites through API requests and work
  on a fresh seed; record the setup under `## Changes`. Update new application IDs for the
  extra seed application. Do not delete cases or use broad wildcards to conceal a mismatch.
- The front end calls only endpoints listed in `docs/api/README.md`. A missing endpoint,
  field or error is a decision to report, not permission to invent it or use fake client data.
- Name tests in English, beginning with the ID for R1-R8 or S1-S5, and send real HTTP requests
  to the app with a real test database. Include a successful authorized request in negative
  access, CORS and missing-route-prone tests so an unimplemented route cannot pass vacuously.
  Use deterministic setup and teardown, not assumptions about previously seeded rows. The
  committed test must be runnable at its RED commit, not fail merely from a missing import or
  missing infrastructure. S2 also requires startup and all-history checks.
- Never change an existing test, contract or seed merely to make a failing check pass. Stop
  and explain the disagreement. A genuine change to a rule must be approved, documented in
  `## Changes` and `AI-LOG.md`, and committed in the correct order. No `.skip`, `.only` or todo
  tests in the final suite. Keep the first committed tests compatible with the final code.
- After every assistant request, inspect `git status --short`, `git diff --stat`,
  `git diff -- server/test`, `git diff -- docs/api mock`, `git diff --cached` and the content of
  any new files. Review changes to the schema and seed too. Reject changes not requested.
- `tools/contract-check.mjs` is the lecturer's checker. Keep it unchanged. Run it in full and
  with `--only` per resource on separately reset databases; read NOTES as well as FAIL lines.

## 3. Stack and decisions

| Part | Approved choice or existing implementation |
|---|---|
| Runtime / server | Node.js 22, Express, `server/`, relative API base `/api` |
| Database | PostgreSQL 17; relational tables, foreign keys, unique constraints and transactions |
| Data access | `pg`; parameterized SQL; allowlisted sort/filter fields |
| Authentication | JWT with `JWT_SECRET`; `bcryptjs` password hashing |
| Uploads | Private local storage in `UPLOAD_DIR`, outside `server/src/` |
| Validation | Zod; body, path and query validation; one contract error handler |
| Testing | `node:test` and Supertest; real HTTP and PostgreSQL |
| Development DB | Docker; the marking environment provides its own database |
| Front end | Existing React with Vite, JavaScript, BrowserRouter, plain CSS, controlled forms and React Context |
| HTTP and session | Native Fetch; preserve PA#3 token storage if suitable after review |
| Mock | Retain `mock/` for PA#3 history and optional front-end checks; never use it as PA#4 runtime storage |
| Business clock | Configurable demo and real clock; retain the contract's Vietnam-time interface and persist demo progression in the DB |
| Seed | Preserve the PA#3 story, add Student B's A09 for Visual Designer (Submitted), next new ID A10; add a private internal note on A01 |
| Git | `pa4/develop` and feature branches, preserving genuine commits |

Specific new package choices and versions not yet approved must be presented to the team
before installation. No package with an install script or reliance on native compilation,
downloaded engines, or external runtime services. In particular no native bcrypt, SQLite or
ORM that requires an engine download. The server must work after `npm ci --ignore-scripts`.
Do not add any dependency or external service without team approval; document why.

## 4. Repository layout

| Path | Content |
|---|---|
| `server/package.json`, `server/package-lock.json` | Server dependencies and scripts |
| `server/.env.example` | All variables read by the server, with placeholders for secrets and runnable non-secret defaults |
| `server/src/` | Express app, central config, routes, middleware, repositories, services, validation and one error handler |
| `server/src/db/` | Schema or migrations and deterministic seed (planned location) |
| `server/test/` | Real HTTP integration tests with English names |
| `server/uploads/` | Proposed default local upload location, ignored by Git; actual location comes from UPLOAD_DIR |
| `client/`, `client/dist/` | Existing React app and the rebuilt production bundle |
| `docs/api/` | Contract with independent examples and change history |
| `tools/contract-check.mjs` | Lecturer's checker, unchanged |
| `docs/verification/pa4/` | Actual verification evidence; identify command, scope, environment and result |
| `BACKEND.md`, `brief.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`, `AGENTS.md` | PA#4 documents, in English |
| `FRONTEND.md`, `mock/`, `client/tests/`, PA#2 prototype and earlier evidence | Preserve previous milestone files; update only if needed and approved |

Planned server paths are not a claim that the modules already exist. Keep `node_modules/`, real
`.env` files, `marking.env`, and uploaded files out of Git. Keep the example env file and
`client/dist/` in the repository.

## 5. Data and API rules for the front end

- Relative paths only: `/api/...`, never `http://localhost:3001/...`. `client/vite.config.js`
  forwards `/api` to `http://localhost:3001` in both `server.proxy` and `preview.proxy`.
- Nothing a user sees on a main-flow screen is written into a component: no campaign, position,
  application, interviewer, room, slot, schedule row, count or date. Do not import the mock's
  data into the front end.
- Counts are counted from what the API returned (the `stats` list, the schedule rows), never
  typed in and never kept from an earlier answer.
- `localStorage` is the existing PA#3 session storage. Retain it only if the integration review
  confirms it is suitable; document the choice, XSS exposure and sign-out behavior in
  `BACKEND.md`. It never holds business data.
- Every request after sign-in carries `Authorization: Bearer <token>`. CVs and CSV exports are
  fetched with the header too, never opened as a bare link.
- Every screen that loads data has four states: loading, error with a **Retry** button that loads
  again without reloading the page, empty with a message, and loaded.
- One request per thing a screen loads. No request in a loop, no repeated request while waiting.
  The search box waits (debounce) or cancels the earlier request; it does not send one request
  per key.
- After an action (shortlisting, saving the draft) the screen updates from the API's answer,
  without a page reload.
- The front end never compares a date with the browser's clock and never decides from it what a
  user may do. Whether applications are open is `applicationState`, whether an interview has
  ended is `finished`, and the closing time shown is `closesAt`: all three come from the API.
- Errors have one shape. A `400` shows each `error.fields` message next to its field; other
  errors show `error.message`.
- The marked API is the Express server, not the mock. No screen or route may depend on a mock
  fixture, mock mode or an exposed clock switch.

## 6. Routing and sign-in

- Every route opens directly and after a reload. An unknown path shows a not-found screen.
- Moving between screens is a router link (`<a href>`) or a form's submit button, and the
  browser's Back button goes back.
- Signed out, a protected route goes to sign-in and, after sign-in, back to that route.
- Each role lands on its own home and sees only its own screens; another role's route is turned
  away. The role comes from the signed-in user the API returned, never from the URL or a control
  on the page.
- Signing out is done in the front end: it clears the context and the stored session. There is
  no sign-out request.
- A route that needs an earlier step of the flow (for example, results before confirmation)
  shows a message, never a blank screen.

### The session when a request fails

A server restart with the same JWT secret does not by itself invalidate a valid, unexpired
token. A restart with a different JWT secret must reject the old token with 401. **Retry**
works after transient failures without signing in again:

| What comes back | What the front end does |
|---|---|
| `401 UNAUTHENTICATED` | The session is not valid: clear it, go to sign-in, return to the requested route after sign-in. |
| `403` | Keep the session. Show that this screen or record is not available to this account. |
| `500` | Keep the session. Show the error state with **Retry**. |
| No answer (network failure, server restarting) | Keep the session. Show the error state with **Retry**. |

- A failure of `GET /api/auth/me` that is not a `401` is never read as an invalid token.
- After a reload the session is restored from what was stored at sign-in, before any request
  answers, so a protected route opened directly can show its own loading, error or empty state,
  not the sign-in screen unless the session is invalid.
- No redirect loop and no request loop: a failure is shown once, Retry sends one request when
  the user presses it, and nothing retries by itself.

## 7. Forms

- Every input has a visible `<label>`.
- Before sending, the form checks what the contract requires. After the first try it shows one
  message per field, next to the field and tied to it (`aria-describedby`), including fields
  inside repeated rows.
- What the user typed stays after an error. The submit button cannot send twice while a request
  is out. Submitting never reloads the page.
- The application form refuses, before sending, a CV that is not a PDF or is larger than 5 MB,
  a statement over 300 words and fewer than three availability windows.

## 8. Design, responsive and semantic rules (kept from PA#2)

- Identity: HCMUS Creative Society (HCS), campaign *HCS Recruitment 2026 — Autumn Intake*. Warm
  Cream `#FDFBF7`, Soft Sage `#C2D9CD`, White `#FFFFFF`, Dark Espresso `#3E2723`, deep sage
  `#315847` for primary actions, and the 4/8/12/16/20/24/32/40 px spacing scale.
- Mobile first. Every route works at **360, 768 and 1280** CSS pixels with no page-wide horizontal
  scroll and nothing cut off; a wide table scrolls inside its own wrapper. Never hide overflow to
  conceal a bug, never set a page-wide fixed width, no `!important`.
- Links and buttons that stand on their own are at least 44 px tall at 360 px. Body text is at
  least 16 px; text and buttons reach a contrast of 4.5:1.
- Landmarks (`header`, `nav`, `main`), exactly one `<h1>` per screen, no skipped heading level,
  actions as `<button>`, navigation as `<a href>`. No clickable `<div>`.
- Each screen sets its own document title.

## 9. The eight problems that must never appear (*Fix these*)

1. Dates that do not fit together: one timeline on every screen, taken from the API.
2. A screen with another screen's title.
3. A drawer that covers the list: the application list and the review drawer are both readable at
   every width.
4. Counts that do not add up.
5. A conflict that is not a real overlap.
6. A person who is both an applicant and an interviewer.
7. Anything that says "verified" or suggests the university checked an account.
8. A template footer (copyright line, Privacy Policy, Terms of Service, Support Center).

## 10. Never

- Never write the front end first and derive the contract from it.
- Never call an endpoint that is not in the contract, and never guess a field name.
- Never edit `docs/api/`, `mock/` or `tools/contract-check.mjs` in a front-end task.
- Never put data, counts or dates into components, and never read the mock's files from the
  front end.
- Never use `localStorage` in place of the API.
- Never add a dependency, a framework or an external service without approval. No e-mail service,
  no cloud database or cloud upload storage for this PA#4 design.
- Never create a person who is both applicant and interviewer, never claim verification, never
  add a template footer.
- Never create applicants or approve applications as a side effect of moving between screens.
- Never bypass a rule of the flow (publication, closing, confirmation, publication of results)
  to make a demo easier, and never add a hidden shortcut for grading.
- Never sign the user out because of a `403`, a `500` or a lost connection, and never retry a
  request in a loop.
- Never claim that a check passed unless it was run and its output was read. Never invent a
  prompt, a test result, a W3C report, a screenshot, a test log, a commit or an entry of
  `AI-LOG.md`.
- Never rewrite, squash, back-date or rebuild Git history, and never commit under someone else's
  name. The PA#2 and PA#3 history stays as it is.

## 11. Server requirements and never list

**Configuration and persistence**

- Read environment variables through one configuration module. Find PostgreSQL only via
  `DATABASE_URL`. No cloud DB, database file, hardcoded connection string or in-memory source
  of truth. Listen on `PORT` on every interface. Require `JWT_SECRET` with no fallback and
  fail clearly before listening if configuration is invalid. Do not log secret values.
- List every variable in `server/.env.example`. `PORT`, `DATABASE_URL`, `JWT_SECRET`,
  `UPLOAD_DIR`, `DEMO_NOW` and `DEMO_CLOCK` are the planned configuration names; any additional
  name requires review, documentation and a safe default/placeholder as appropriate. No CORS
  variable is needed if same-origin proxying is used and no CORS headers are enabled. The
  demo-time default must keep the seed story usable on grading day. Keep business time distinct
  from the real time used for JWT expiry.
- `npm run seed` creates the schema and resets the complete deterministic state both on an
  empty and an already-seeded test database, including the demo clock and stable IDs. Make
  synthetic seed CVs available without committing uploaded files. Never delete data on normal
  startup. Tests create their own prerequisites; do not require a manual seed before `npm test`.

**Contract, authentication and security**

- Validate every body, query and path value before use. Use one error shape and centralized
  middleware; broken JSON and invalid input get 400 with field messages where applicable;
  missing IDs get 404; never return stack traces. Ignore or reject unknown fields, never store
  them. Enforce the contract's precise status codes and response fields.
- R1-R8 are server-side invariants. Enforce them for direct API calls. Use transactions and
  constraints where operations are related. The rule checklist must cover publication, valid
  applications, duplicate prevention, isolated screening, scheduling, symmetric conflict
  detection, confirmation locks, assessments, results and notifications. Confirmed campaign,
  application and schedule data cannot be edited; the authorized post-confirmation assessment
  and outcome workflow remains available as specified by R8 and the contract.
- S1: Never construct a SQL query by concatenating or interpolating request values. Bind values
  using placeholders. Sort and filter identifiers must come from a fixed server allowlist.
- S2: Never commit real `.env`, `marking.env`, database passwords, JWT secrets or credentials,
  including temporary branches or deleted files. No fallback secret. Inspect all branches and
  commits, not just HEAD. Document only fictional demo credentials; persist their hashes.
- S3: Never use `cors()` with no options, `*` or reflection of arbitrary Origin. Prefer no
  CORS middleware with the same-origin Vite/static proxy. If an allowed origin becomes
  necessary, obtain approval, read `CORS_ORIGIN` and document the exact restriction.
- S4: Verify JWT signature, allowed algorithm and expiry; expiry is at most 24 hours. A wrong
  password and an unknown email return the same answer. Missing, expired, forged, unsigned
  and payload-edited tokens return 401 on protected endpoints. The verified token supplies the
  role, never the request body. Apply per-resource ownership and assigned-interview checks to
  every detail, list, CV, export, mutation and assessment. Never expose internal screening
  notes to applicants or interviewers, even after confirmation or assessment. Role checks
  are not a substitute for resource ownership.
- S5: Enforce a 5 MiB (5 * 1024 * 1024 bytes) maximum and the `%PDF-` magic bytes. Do not trust
  filename or declared MIME type. Generate a safe storage name; store only under UPLOAD_DIR,
  never expose an upload directory as static files. A refused upload leaves neither a file nor
  a partial application; remove any temporary file on failure. Serve permitted downloads as
  application/pdf through authenticated, ownership-checked routes.

## 12. How "done" is checked

Report only checks actually run, with their output and scope. If a check cannot be run, report
why and give the team a reproducible command. Never invent a log, test result, review or score.

1. In a clean copy, install server dependencies with `npm ci --ignore-scripts` and use Node
   22-slim, PostgreSQL 17, one CPU and 1 GB RAM as closely as possible. No runtime access to the
   external network. Copy `server/.env.example` to `.env` and supply the marking-style values
   for `PORT=3001`, `DATABASE_URL` and a long random `JWT_SECRET`.
2. `npm test` on an empty database, finishing within 5 minutes. Confirm that the original
   versions of each committed rule test fail before implementation and pass on final code.
3. On a new empty database, `npm run seed` twice, compare the logical state, then `npm start`.
   The server must answer within 30 seconds. Do not reset the database while testing persistence.
4. Run the full `node tools/contract-check.mjs --base http://localhost:3001` and read all notes;
   also stop, reseed, restart and run `--only <file.md>` for each contract file. Verify all
   endpoint coverage in the full run. Replay every independent check in `BACKEND.md` the same way.
5. Directly exercise R1-R8 and S1-S5, JWT negatives, authorization and upload boundaries. Scan
   all Git refs and commit contents for secrets; separately prove that startup without a
   JWT_SECRET (including no value in the env file) fails clearly.
6. Rebuild the client with `npm run build` in `client/`. Preview `client/dist/` through Vite,
   on the real API, with external network access blocked. Walk C1-C11 with demo accounts; verify
   the specific Unassigned, Conflict and confirmation refusal reasons; test authorized CV
   upload/read, direct routes, role guards and the 401 redirect after JWT secret rotation.
7. Restart the server without seeding and verify that created data and demo clock progression
   remain. Verify the PA#3 responsive/semantic requirements and the brief's *Fix these* list.
   Run applicable prior frontend checks after changes, but do not substitute mock evidence for
   PA#4 server verification.
8. Verify `BACKEND.md` has the nine rubric sections and a row for each R1-R8/S1-S5 including file,
   test name and reproducible request(s). Include the exact seed note, demo accounts, env vars,
   owner decisions with citations, and known limitations. Complete the ten self-assessment rows
   with real evidence; the file name total must match. Do not claim 100 without evidence.
9. Inspect the final ZIP: repository folder with hidden `.git/`, current `client/dist/`, server
   lockfile and `.env.example`, all documents; no `node_modules/`, real `.env`, uploaded files
   or secrets. Use the actual repository, not `git archive` or GitHub Download ZIP.

## 13. Git and AI log

- Use `pa4/develop` and feature branches. Preserve actual RED and GREEN commits during merges;
  no squash, history reconstruction, backdating, or commits under another person's identity.
  Each member checks `git config user.name` and `git config user.email` on their own machine.
- One commit per resource or rule and one committed state before each assistant request. Keep
  approved contract changes and failing tests in separate commits before implementation. Never
  stage unrelated teammate changes or sensitive files. Do not force-push or rewrite history.
- A package supplied by an assistant is a patch or a set of files; its `.git` never replaces
  the team's real repository. Record the actual commit when the team applies the change.
- `brief.md` contains actual prompts in chronological order, translated into English where
  necessary, not a retrospective summary. Under `## PA#4` in `AI-LOG.md`, log one entry per
  assistant task, including tool, request, changed/rejected items, verification and actual
  commit reference. Keep all PA#2/PA#3 entries. Record mistakes discovered by real tests or
  review and the specific follow-up prompt; do not manufacture mistakes to satisfy the rubric.
