# ClubFlow PA#4 - requests given to the assistant

This file records the actual requests in chronological order. English requests are retained;
Vietnamese requests are translated into English as requested by the team. Headings and
attachment notes are editorial metadata, not additional prompts. The PA#3 brief remains in
Git at `90ef7ed7fb34652dd0eee8d94b6d8a111adf9bd2`.

## Request 1 - Assignment handover and working process (4 December 2026)

Attachments: `PA4-rubric-express-back-end.pdf`, `ClubFlow-final-project-brief (1).pdf`,
`contract-check-README.md (1).pdf`, `contract-check.mjs (1).pdf`.

Original English assignment text supplied by the user:

```text
Build the Express server behind ClubFlow in server/: it implements the contract your team wrote in docs/api/ for PA#3, keeps its data in a database reached only through DATABASE_URL (PostgreSQL by default, MongoDB allowed), signs users in with JWT, takes CV uploads (stored in the folder named by UPLOAD_DIR or in a private bucket of an object store with the S3 API, such as Cloudflare R2), and enforces the rules of the ClubFlow brief on the server, so that a request sent around your front end gets the same answer as a click inside it. Your PA#3 front end then runs on this server instead of the mock. Sessions 8, 9 and 10 cover the spec, tests written first, uploads, JWT and the five security flaws S1–S5 that the rubric sends to your server.

contract-check.mjs and its README are attached again: it is the tool we run against your server. Before you hand in, run what we run from a clean copy, as the Notes at the end of the rubric say.

Use your assistant. You are scored on what the server answers when we send it requests, what your tests prove, what you told the assistant, and how you checked what it wrote.

Hand in by Monday, December 7, 2026, 22:00: ONE zip per team, submitted by one member from their <StudentID>@student.hcmus.edu.vn account, of the repository folder including its hidden .git folder and client/dist/, without node_modules/, server/.env or uploaded files, named <StudentID1>-<StudentID2>-<StudentID3>_<self-assessed total>.zip with IDs in ascending order (e.g. 24127001-24127042-24127117_75.zip), containing BACKEND.md, brief.md, AI-LOG.md and SELF_ASSESSMENT_REPORT.md for PA#4. If you store uploads in an object store, also attach marking.env beside the zip, never in git, with the bucket's credentials under the variable names in .env.example. Late: under 2 hours −20%, 2–24 hours −50%, after 24 hours not accepted.
```

English translation of the user's accompanying Vietnamese request:

```text
I want to complete this assignment with a target score of 100/100. Please help me step by step to achieve that score. Whenever something needs my decision, list the available options for me instead of making all the decisions yourself. Review in advance where points might easily be lost, for example Git pull history, or final tests if you cannot run them yourself. Please translate my prompts into English when recording them in the README or similar assessment files. Help me with this assignment.
```

## Request 2 - Architecture selections and audit (4 December 2026)

English translation, with the selected technical names preserved:

```text
My PA#4 selections:
Database: PostgreSQL 17
Data access: pg + parameterized SQL
Upload: Local UPLOAD_DIR
Password hashing: bcryptjs
Testing: node:test + Supertest
Validation: Zod
Token storage: Keep PA#3 if suitable
Development database: Docker
Git workflow: Feature branches, preserve commits
Continue the repository audit before implementation.
```

## Request 3 - PA#3 repository handover (4 December 2026)

Attachment: `24127295-24127431-24127455_95.zip` (the PA#3 submission).

English translation:

```text
Here is my PA#3 file.
```

## Request 4 - Confirm decisions and continue Step 01 (4 December 2026)

English translation, with the selected option names preserved:

```text
I confirm the PA#4 decisions:
Seed Student B: A - Visual Designer
Business Clock: A - Configurable demo and real clock
Database Design: A - Relational database
Git Workflow: A - pa4/develop + feature branches
Continue STEP 01, following the test-first process and preserving Git history.
```

## Request 5 - Prepare the Codex handoff (4 December 2026)

English translation recorded in `CHATGPT_HANDOVER_RECORD.md`:

```text
Which parts of the work can you use Codex for, and which tasks can be automated? Please help me with the automation, for example by creating a detailed plan and the necessary materials so that I can use them and hand them over to Codex.
```

The handoff record reports a clean PA#3 baseline at `90ef7ed` with 17 commits and a matching checker hash. The patch applicability, guard checks, shell syntax and ZIP auditor checks passed. Docker rehearsal and PA#4 runtime checks were pending.

## Request 6 - Start PA#4 from the handoff (4 December 2026)

Original user message:

```text
bạn dựa vào các file từ phiên trò chuyện hướng dẫn đạt điểm tối đa và thực hiện theo yêu cầu môn này cho tôi đi
```

English translation:

```text
Please use the files from the conversation about how to achieve the maximum score and carry out this course assignment for me.
```

The assistant began with the P00 read-only audit and reported the results before the user authorized applying STEP01.

## Request 7 - Approve STEP01 application and review (4 December 2026)

```text
Approved. Proceed with STEP01 using the verified PA#3 submission repository (24127295-24127431-24127455_95.zip) at commit 90ef7ed.

Follow these requirements:

1. Preserve the original main branch and all existing Git history.
2. Create pa4/develop from the verified baseline, then create feature/pa4-baseline from pa4/develop.
3. Apply the STEP01 patch after verifying it with git apply –check.
4. Review all 15 changed files, including newly created files.
5. Verify that the changes are limited to AGENTS.md, brief.md, AI-LOG.md, .gitignore, and the PA#3 baseline verification evidence.
6. Confirm that the API contract, frontend, mock, contract checker, and existing tests remain unchanged.
7. Verify that .env.example can be tracked while real environment files and uploaded CVs are ignored.
8. Preserve all previous AI-LOG entries and record this actual request in English.
9. Run git diff –check and report all verification results.
10. Report the missing Docker environment and the difference between the installed Node.js version and the required Node.js 22 marking environment.

Do not implement backend features, modify the API contract, commit, push, or rewrite Git history yet.

Return the changed-file summary, Git diff, verification results, current branch, and any remaining risks.

Stop at the review checkpoint before committing.
```

## Request 8 - Independent review approval and STEP01 commit instructions (4 December 2026)

```text
I approve the STEP01 review patch following an independent review by ChatGPT against the original PA#3 submission at commit 90ef7ed.

Before committing, complete these documentation corrections:

1. Read CHATGPT_HANDOVER_RECORD.md from the Codex handoff package. Record the actual ChatGPT handoff request and its verification results in brief.md and AI-LOG.md in chronological order.
2. Record the actual P00 request and its observed audit results as a separate AI-LOG entry. Recover the original request from the conversation; do not invent or reconstruct it if it is unavailable.
3. Add the missing Rejected field to PA4-05. Report truthfully whether any changes were rejected.
4. Record the independent review findings and this actual English request. Keep request references and numbering consistent.
5. Preserve every previous PA#2 and PA#3 AI-LOG entry.

After these corrections:

* Verify the current Git author with the actual team member. Stop if the identity cannot be confirmed.
* Confirm that main remains at 90ef7ed and all original commits are preserved.
* Confirm that the changed paths remain limited to the approved 15 files.
* Verify that the API contract, frontend, mock, original contract checker and existing tests remain unchanged.
* Stage only the approved files.
* Run git diff –cached –check and review the staged diff.
* If all checks pass, commit with the message:

docs(pa4): establish development baseline and test-first rules

* Switch to pa4/develop and merge feature/pa4-baseline using –no-ff, preserving the feature commit.
* Verify that the working tree is clean and report the actual commit hashes, branch references, Git history and verification results.

Do not push, rewrite Git history, modify the API contract, implement backend features or proceed to P01 yet.

Docker and Node.js 22 compatibility remain unresolved environment checks. Do not claim that PA#4 runtime tests have passed.

Stop after completing the STEP01 commit and merge.
```

### Follow-up to request 8 — Git identity confirmation

The user asked how their teammate could confirm the configured Git identity. After receiving instructions for checking with the teammate, the user replied “Bạn tôi đồng ý” (“My friend agrees”).

## Request 9 — P01 read-only API contract audit

```text
STEP01 is complete. I approve proceeding to P01 — API Contract Audit only.

The expected repository state is:

* pa4/develop: 755468cf3d0c369e912a4952a387fb54a3103313
* feature/pa4-baseline: d77b145cb73caa47682d7106a7f6b2df3a35afc7
* main: 90ef7ed7fb34652dd0eee8d94b6d8a111adf9bd2
* All 17 original PA#3 commits preserved.
* Clean working tree.

Read AGENTS.md, brief.md, AI-LOG.md, PA4_PLAN.md, CODEX_PROMPTS.md, the PA#4 rubric, the ClubFlow final project brief, all files in docs/api/, FRONTEND.md, the existing mock implementation and seed data, and the existing frontend tests.

Perform the following read-only audit:

1. Git verification

Verify the expected branch, commit ancestry, author, clean working tree, and original contract checker. Confirm that STEP01 is complete and that the previous requests and verification results have been recorded accurately.

2. API endpoint inventory

Audit all 31 endpoints. For each endpoint, identify its method, path, permitted roles, ownership requirements, request parameters, validation rules, response fields, error codes, state prerequisites, frontend consumers, and relevant R1–R8, S1–S5 and C1–C11 requirements.

3. Independent contract execution

Analyze the 37 contract examples that failed when their files were executed independently from a fresh mock state.

Identify the exact file, request, expected response, observed response, missing prerequisite, and proposed correction.

If the existing evidence is insufficient, rerun the unchanged original contract checker against the PA#3 mock in an isolated process. Distinguish PA#3 baseline behavior from unimplemented PA#4 behavior.

Propose API-based prerequisites for each contract file so that it can run independently after a fresh seed.

Preserve the original checker and all required scenarios. Do not introduce reset endpoints or grading-specific shortcuts.

4. Seed data and application IDs

Use the approved decision that Student B starts with application A09 for Visual Designer, with Submitted status.

Identify every affected application ID, application count, statistic, example, walkthrough, and schedule confirmation prerequisite. Review the semantic meaning of existing A09 and A10 references rather than replacing them blindly.

Propose a distinctive internal screening note for A01 and identify every response from which that note must be excluded.

5. Database design

Propose a relational PostgreSQL 17 schema using pg and parameterized SQL.

Identify tables, primary keys, foreign keys, unique constraints, transaction boundaries, indexes, deterministic seed requirements, and persistence requirements.

Pay particular attention to duplicate applications, schedule conflicts, confirmation locking, assessment uniqueness, results and notifications.

Do not implement the schema yet.

6. Business clock and state transitions

Review the existing DEMO_NOW and DEMO_CLOCK behavior.

Propose how configurable demo and real clocks should operate while preserving the required application, closing, scheduling, confirmation, assessment and publication flow.

JWT expiration must use real time.

Identify every conflicting or ambiguous state transition, especially the distinction between locked applications after confirmation and permitted assessment and result operations.

7. Security and validation

Produce a role and ownership matrix covering all endpoints.

Identify potential injection, secret handling, CORS, access control, upload validation and internal note disclosure risks.

Identify the RED tests required before implementing each relevant rule.

8. Frontend compatibility

Review existing API consumers, token storage, 401 handling, CV uploads and viewing, and browser tests that depend on the mock.

Identify the minimum frontend changes required for PA#4.

9. Audit deliverables

Return:

* A complete 31-endpoint audit matrix.
* A detailed analysis of the 37 independent contract failures.
* A proposed relational database schema.
* A business-state transition and authorization matrix.
* A file-by-file list of proposed contract revisions.
* A prioritized list of blockers and risks.
* Any unresolved decisions, with alternatives and your recommendation.
* Proposed P02 acceptance criteria.
* Actual commands executed and verification results.
* The actual English request and proposed AI-LOG entry, ready for recording in the next approved documentation commit.

Clearly distinguish confirmed requirements, existing implementation, proposed decisions and unverified assumptions.

The environment currently lacks Docker and uses Node.js 24 rather than the required Node.js 22 marking environment. Do not claim PostgreSQL or PA#4 runtime verification.

Do not modify any repository file, test, contract, mock, seed, checker or frontend during this audit.

Do not create commits, branches, merge, push, implement backend code or proceed to P02.

Stop after returning the complete P01 audit report for my review.
```

## Request 10 — P02 API contract revision (5 December 2026)

```text
I approve the P01 audit and authorize P02 — API Contract Revision, subject to the following decisions and constraints.

Approved decisions

1. Retain the previously approved technology stack. Resolve exact dependency versions and installation compatibility during P03.
2. Preserve the configurable demo clock and real clock. Use DEMO_NOW and DEMO_CLOCK with documented step and fixed modes. Persist demo clock advancement in PostgreSQL. JWT expiration must always use real time.
3. Adopt the proposed Student B fixture:
    * A09, Visual Designer, Submitted.
    * Preserve A01–A08 and their intended states.
    * Newly submitted applications become A10 and A11.
    * Reject A09 during the six-interview walkthrough to preserve the original six shortlisted interviews.
    * Seed A01’s internal note with the exact text: “Executive review only — A01 indigo folder 47.”
4. Approve the proposed relational database design in principle. Allow conflicts in draft schedules. Prefer transaction-based validation and campaign-level locking for confirmation and competing mutations. Do not require unverified PostgreSQL extensions.
5. Make each contract file independently executable from the default fresh seed using documented normal HTTP requests. Fresh-file execution is the primary PA4 acceptance procedure. Preserve the original contract checker. Continuous checker execution remains a diagnostic and must not be misreported as passing when it fails. Preserve a separate continuous C1–C11 acceptance walkthrough.
6. Preserve the existing PA3 interpretation of PO-09 and PO-10:
    * Screening decisions are visible per application immediately.
    * Saving an internal screening note does not publish a decision.
    * Final decisions remain private until campaign-wide publication.
    * Publication is allowed only after all required decisions and interview outcomes are recorded.
    * Publication succeeds once and creates applicant-specific notifications atomically.
    * Clearly distinguish the team’s interpretation from confirmed product-owner requirements.
7. Add a documented synthetic applicant account with no applications if needed to preserve the original empty-list scenario. This account must not alter application IDs, application counts or scheduling fixtures. Report its proposed demo credentials and fixture details for review.

P02 execution

Verify that pa4/develop is clean at 755468c, that main remains at 90ef7ed, and that all 19 existing commits are preserved.

Create feature/pa4-contract from pa4/develop.

Read AGENTS.md, the original rubric, the P01 audit report, the approved handoff plan and all existing contract files.

Revise the contract according to the approved P01 findings:

* Preserve all 31 endpoint method/path pairs.
* Account for all 124 original scenarios, including negative cases.
* Correct application IDs, ownership, counts, pagination, blocker IDs and seed-dependent values.
* Add the minimum necessary successful API prerequisites inside each resource file.
* Preserve meaningful request and response examples. Do not weaken assertions or replace meaningful expected values with broad wildcards.
* Maintain the existing error envelope, validation requirements, role restrictions and ownership rules.
* Preserve single-success confirmation and publication semantics.
* Preserve all R1–R8, S1–S5 and C1–C11 requirements.
* Ensure internal screening notes cannot appear in unauthorized responses.
* Add dated Changes entries to every affected contract file.
* Update FRONTEND.md documentation where necessary for demo accounts and the revised walkthrough.
* Record the exact P01 and P02 requests in English in brief.md and AI-LOG.md. Preserve all historical entries and distinguish actual findings from proposals.

Do not add reset endpoints, grading shortcuts, direct database prerequisites or fake successful responses.

Do not modify the existing mock, frontend source, tests or original contract checker. Do not implement server code, database schema or seed scripts during P02.

Verification and deliverables

Return:

1. A complete Git diff for review.
2. A mapping of all 124 original scenarios to their revised counterparts.
3. A summary of new prerequisite requests in each contract file.
4. Verification of all 31 endpoint pairs and executable example syntax.
5. A revised seed specification and demo account table.
6. A list of all changed expected IDs, counts and blocker values.
7. An explanation of any remaining continuous-run conflicts.
8. Actual verification commands and results.
9. The updated AI-LOG entries, including Changed, Rejected and How checked.
10. The proposed P02 commit message and remaining P03 decisions.

Run whitespace checks and confirm that protected files remain unchanged.

Do not claim PA4 runtime success based on the old PA3 mock. Docker, PostgreSQL 17 and Node.js 22 compatibility remain unverified.

Stop before committing, merging or proceeding to P03. Return the report and diff for review.
```

## Request 11 — P02 independent review and commit approval

The independent review used Node.js 22.16.0, unchanged PA3 mock logic and checker, and temporary PA4 fixture data. Its nine fresh-file logs report 173/173, identical roles and paths on 31 rows, and preserved statuses for all 124 original cases. It used a 1390-byte header placeholder for A09 and did not rerun the continuous diagnostic. Actual PA4 dependencies, PostgreSQL persistence, Docker, JWTs, PDF storage and browser integration await runtime verification.

```text
I approve P02 following ChatGPT’s independent review of ClubFlow_P02_Review.html and ClubFlow_P02_Review.patch.

The independent review reproduced 173/173 passing examples on Node.js 22.16.0 using the original PA3 mock logic, the original checker, and temporary PA4 fixtures. All 31 endpoint-table rows are unchanged, and all 124 original scenarios retain their expected HTTP status.

The independent review evidence is provided in ClubFlow_P02_Independent_Review.zip.

Approved decisions

* Approve the synthetic studentEmpty account with the proposed demo credentials and zero applications.
* Approve A09 for Student B, and the revised A10/A11 identifiers.
* Approve the four invalid multipart requests using the Events position to reach their intended validation.
* Approve the independent fresh-seed contract execution procedure.
* Retain the 43 continuous diagnostic failures as documented state conflicts. Do not weaken business rules to eliminate them.
* Preserve the separate continuous C1–C11 browser acceptance walkthrough.

Final documentation corrections

1. Update sections 9 and 11 of docs/api/README.md to clearly distinguish the historical PA3 mock from the PA4 Express marking environment.
2. Update the stale wording in section 5.3 concerning unchanged contract examples.
3. Use the original checker’s supported dynamic-value placeholder for the login token instead of the literal “”. Preserve the explicit JWT security requirements.
4. Record the requirement for a valid synthetic A09 PDF with matching metadata and the documented 1390-byte size in the future seed.
5. Record this actual English request and the independent review findings in brief.md and AI-LOG.md. Accurately describe the actual corrections and rejected alternatives.
6. Preserve the 124 original scenarios and all 49 added scenarios. Do not weaken any expected business behavior.

Verification and commit

* Confirm the current Git author.
* Confirm that the original 19 commits remain preserved and main remains at 90ef7ed.
* Verify that only the approved documentation paths are changed.
* Preserve the mock, frontend source, tests and original contract checker.
* Verify all 31 endpoint pairs and the 173 executable examples.
* Run git diff –check and review the staged diff.
* If verification passes, commit with:

docs(pa4): make API contract examples independent on the revised seed

* Merge feature/pa4-contract into pa4/develop using –no-ff.
* Verify a clean working tree and report the actual commit hashes, Git history, changed files and verification results.

Do not push, rewrite history or start backend implementation yet.

The independent mock reproduction on Node.js 22 does not establish PA4 dependency compatibility, PostgreSQL persistence, Docker execution, real JWT security, or successful browser integration.

Stop after the P02 commit and merge.
```

### PA4-10 — P03.1 runtime environment verification

**Actual request**

```text
I approve the completed P02 commit and merge. Proceed with P03.1 — Runtime Environment Verification.

Confirmed baseline

* pa4/develop: ee7b6cfa3000cf60dec9f2016c915bcf37be09ec
* feature/pa4-contract: a07ccff6e88a54381bd8e732a5ab0caebbcabf91
* main: 90ef7ed7fb34652dd0eee8d94b6d8a111adf9bd2
* 21 existing Git commits.
* Clean working tree.
* 31 API endpoints and 173 contract examples.

The selected environment is Option A: Docker, Node.js 22 and PostgreSQL 17.

Read AGENTS.md, the PA4 handoff plan, approved contract, PA4 rubric and previous verification records.

Tasks

1. Verify the repository baseline, Git ancestry, current author and working tree.
2. Detect the host operating system, architecture, memory and Docker Engine availability.
3. If Docker is unavailable, provide installation instructions appropriate for the detected host and stop. Do not silently substitute another environment.
4. Pull the official node:22-slim and postgres:17 images if necessary.
5. Verify the actual runtime versions and image identifiers.
6. Create an isolated, disposable internal Docker network.
7. Start PostgreSQL 17 with temporary credentials and verify database readiness.
8. Verify SQL connectivity through a separate container and network connectivity from Node.js 22.
9. Verify the marking resource limits: one CPU, 1 GB memory and 256 processes.
10. Verify that the runtime network prevents external Internet access.
11. Investigate exact compatible versions of Express, pg, bcryptjs, jsonwebtoken, Zod, Multer and Supertest. Review security advisories, engine requirements and installation scripts.
12. Propose the exact P03.2 dependency list, minimal Express skeleton and test infrastructure.

Constraints

* Preserve all existing commits and protected files.
* Do not modify the repository or implement backend features yet.
* Do not create commits or branches.
* Do not modify the API contract, existing tests, mock, frontend or original checker.
* Do not expose temporary credentials or real secrets in logs.
* Do not use production databases.
* Clean up only Docker resources created by this task.
* Never run a global Docker prune.
* Dependencies must work with npm ci –ignore-scripts.

Deliverables

Return a P03.1 report with actual commands, exit codes, runtime versions, resource limits, database connectivity results, network isolation results, recommended exact dependency versions, remaining blockers and proposed P03.2 scope.

Include this actual English request and a truthful AI-LOG entry for subsequent recording.

Distinguish verified results from proposed configurations. The previous 173/173 mock results do not establish PA4 backend correctness.

Stop after P03.1. Do not proceed to implementation without approval.
```

### PA4-11 — P03.1 Docker recovery attempt

**Actual request**

```text
Resume P03.1 — Runtime Environment Verification on a Docker-enabled local machine.

The previous Debian 13 audit environment was blocked because Docker CLI, Docker daemon and the checked Docker sockets were unavailable.

Retain Option A: Docker, Node.js 22 and PostgreSQL 17.

Repository recovery

If necessary, restore the approved PA4 branches from ClubFlow_P02.bundle using the original PA3 repository.

Verify the bundle before importing it. Inspect its advertised refs and preserve all existing Git history.

Expected baseline:

* pa4/develop: ee7b6cfa3000cf60dec9f2016c915bcf37be09ec
* feature/pa4-contract: a07ccff6e88a54381bd8e732a5ab0caebbcabf91
* main: 90ef7ed7fb34652dd0eee8d94b6d8a111adf9bd2
* 21 existing commits.
* Clean working tree.
* 31 endpoints and 173 contract examples.

Do not overwrite unrelated branches or use destructive Git commands.

Runtime verification

1. Confirm Docker Client and Server availability.
2. Verify that the current Codex session has authorized access to Docker Engine.
3. Pull node:22-slim and postgres:17 if necessary.
4. Record actual image identifiers, platform and runtime versions.
5. Create a disposable private internal Docker network.
6. Start PostgreSQL 17 with temporary credentials.
7. Verify database readiness, SQL connectivity and Node-to-PostgreSQL connectivity.
8. Verify one CPU, 1 GB memory and 256-process limits.
9. Verify offline runtime network isolation. Distinguish DNS failure from actual external connectivity failure.
10. Clean up only resources created for this task.

Dependency verification

Use a temporary workspace outside the repository to investigate and test the proposed dependency set:

* Express
* pg
* bcryptjs
* jsonwebtoken
* Zod
* Multer
* Supertest

Select exact compatible versions based on security advisories and Node.js 22 compatibility.

Generate a temporary lockfile and perform a real clean installation using npm ci –ignore-scripts inside Node.js 22.

Verify that the installed packages can be loaded and that basic Express, PostgreSQL and Supertest smoke checks work.

Internet access is permitted during dependency preparation. Runtime verification must take place on the isolated network.

Do not copy temporary implementation files or lockfiles into the project repository yet.

Reporting

Preserve the previous blocked P03.1 report. Record this recovery attempt as a separate actual AI task.

Return:

* Actual commands and exit codes.
* Git verification and recovery results.
* Docker and PostgreSQL verification evidence.
* Offline connectivity and resource-limit results.
* Exact recommended dependency versions.
* Clean installation and smoke-test results.
* Remaining blockers.
* Proposed P03.2 scope.
* The actual English request and truthful AI-LOG entry.

Do not implement backend features, modify the approved contract, create implementation commits, push or rewrite history.

Stop after the P03.1 recovery report for review.
```

### PA4-12 — Direct runtime verification and P03.2 foundation

**Actual request**

```text
I cannot prepare Docker immediately.

Authorize a revised execution order for PA4. Defer Docker-specific verification without abandoning Option A or changing the approved technology stack.

Continue from pa4/develop at ee7b6cfa3000cf60dec9f2016c915bcf37be09ec, preserving all 21 existing commits.

Track A — Environment investigation without Docker

1. Check whether Node.js 22 can run directly in the current environment.
2. Investigate exact compatible versions of Express, pg, bcryptjs, jsonwebtoken, Zod, Multer and Supertest.
3. In a temporary workspace, verify dependency installation using npm ci –ignore-scripts under Node.js 22, if available.
4. Check whether a real PostgreSQL 17 instance can run directly in the current environment without Docker.
5. Report available PostgreSQL binaries, installation permissions and potential runtime restrictions. Do not install system services or change the approved database without authorization.

Track B — P03.2 Server Foundation

If Node.js 22 and dependency installation are verified:

* Create feature/pa4-foundation from the approved pa4/develop baseline.
* Prepare the minimal Express application structure.
* Create package.json and package-lock.json using verified dependency versions.
* Separate Express app construction from process startup.
* Prepare the minimal node:test and Supertest infrastructure.
* Run all applicable smoke checks that do not require PostgreSQL.
* Do not implement graded business rules yet.

Track C — Prepare subsequent tasks

Prepare implementation-ready designs for:

* P03.3: environment configuration and S2 RED/GREEN tests.
* P03.4: relational PostgreSQL schema, constraints and transaction boundaries.
* P03.5: deterministic seed, demo accounts, business clock and valid PDF fixtures.
* P03.6: HTTP integration test infrastructure.
* P04–P11: endpoint-level implementation and test cases.
* P12: frontend integration and C1–C11 browser verification.

Reuse the approved contract and existing audit reports. Avoid unnecessary redesign.

For database-independent business logic, identify tests that can genuinely execute without Docker or PostgreSQL. Keep these separate from required real HTTP integration tests.

Mandatory constraints

* Preserve the approved API contract, frontend, mock, checker and existing tests.
* Do not substitute SQLite, an in-memory database or mocked PostgreSQL for real integration verification.
* Preserve the RED test commit before implementing each graded rule.
* Do not fabricate test failures, successful results or Git history.
* Do not commit unverified implementation as completed work.
* Record this actual request and observed results in the AI-LOG.
* Keep Docker verification explicitly pending.

Return the P03.2 working-tree diff, actual dependency and smoke-test results, PostgreSQL availability findings, proposed subsequent task designs and remaining blockers.

Stop before committing or implementing graded business rules.

If the current runtime cannot execute a task, continue with other authorized tasks instead of stopping the entire investigation.
```

### PA4-13 — P03.2 foundation approval and verification

**Actual request**

```text
I approve the P03.2 foundation following ChatGPT’s review of ClubFlow_P03_2.patch and ClubFlow_P03_2_Review.md.

Approve the seven pinned dependency versions and the temporary native Node.js 22.23.5 and PostgreSQL 17.12 development environment.

Docker remains the mandatory final verification environment.

Before committing:

* Verify the Git author, approved baseline and all 21 existing commits.
* Confirm that only the seven approved files have changed.
* Verify package.json and package-lock.json consistency.
* Run npm ci –ignore-scripts and npm test under the verified Node.js 22 runtime.
* Review all staged and untracked files for secrets, downloaded binaries, node_modules and temporary database artifacts.
* Preserve all previous brief and AI-LOG entries.
* Record this actual approval request and its verification results.

If all checks pass, commit with:

chore(pa4): initialize Express foundation and verified dependencies

Remain on feature/pa4-foundation. Do not merge into pa4/develop yet.

Return the actual commit hash, verification results and clean working-tree status.

Do not implement business rules during this task.
```

### PA4-14 — Autonomous implementation and verification

Actual English request (received after the foundation commit at a80ea70).

```text
CLUBFLOW PA4 — AUTONOMOUS IMPLEMENTATION MASTER PROMPT

1. Objective

Complete the remaining ClubFlow PA4 implementation from P03.2 through P14, targeting full compliance with the official 100-point grading rubric.

I authorize autonomous execution of all previously approved implementation tasks without requiring separate approval after every phase.

Read and follow:

* Official PA4 grading rubric.
* ClubFlow final project brief.
* AGENTS.md.
* brief.md and AI-LOG.md.
* PA4_PLAN.md.
* CODEX_PROMPTS.md.
* EVIDENCE_AND_SCORING.md.
* Approved P01, P02 and P03.2 reports.
* All approved docs/api/ contracts.
* FRONTEND.md and existing frontend source.

The official rubric, approved API contract and explicitly approved product decisions take precedence over implementation convenience.

2. Starting state

The approved P02 baseline is:

* pa4/develop: ee7b6cfa3000cf60dec9f2016c915bcf37be09ec
* main: 90ef7ed7fb34652dd0eee8d94b6d8a111adf9bd2
* feature/pa4-foundation: P03.2 working-tree changes pending commit.
* 21 existing commits before the foundation commit.
* 31 approved API endpoints.
* 173 independent contract examples.

P03.2 has been reviewed and is approved for commit after its verification checks pass.

Verify the actual repository state before making changes. If some authorized tasks are already complete, resume from the verified checkpoint rather than repeating them.

Preserve all existing commits.

3. Approved technology and runtime

Use the approved stack:

* Node.js 22
* Express 5.3.0
* PostgreSQL 17
* pg 8.23.1
* bcryptjs 3.0.3
* jsonwebtoken 9.0.3
* Zod 4.6.7
* Multer 2.5.0
* Supertest 7.3.2
* node:test
* Local private CV storage
* Relational database and parameterized SQL
* Configurable demo clock and real business clock

The verified native development environment is Node.js 22.23.5 and PostgreSQL 17.12.

Recreate the temporary native runtime if necessary. Use a disposable PostgreSQL cluster with TCP loopback and SCRAM authentication.

Do not install system services, use production databases or change the approved stack without approval.

Docker remains the mandatory final acceptance environment. Its current unavailability must not block tasks that can be genuinely implemented and verified using the native PostgreSQL environment.

4. Autonomous execution policy

You are authorized to:

* Create feature branches.
* Write and execute tests.
* Implement backend and frontend changes.
* Install verified dependencies.
* Create disposable test databases and upload directories.
* Diagnose and fix implementation failures.
* Perform regression testing.
* Stage and commit verified changes under the confirmed team member’s Git identity.
* Merge completed feature branches into pa4/develop using –no-ff.
* Update project documentation and AI logs.
* Prepare verification evidence and submission candidates.

Do not stop merely to request routine approval for each task.

Stop the affected task when encountering:

* A contradiction in the approved requirements.
* A necessary API contract change.
* A materially new product-owner decision.
* An unavailable essential dependency.
* A security-sensitive architecture change.
* A test failure that cannot be resolved without weakening approved requirements.

Continue other independent tasks when possible.

Never push, force-push, rewrite Git history, squash existing commits or submit the assignment without explicit authorization.

5. Mandatory test-first workflow

For every graded business or security rule:

1. Establish working prerequisites.
2. Write meaningful executable tests before implementing the rule.
3. Run the tests and observe RED.
4. Verify that the failure is caused by the missing or incorrect intended behavior, not missing infrastructure.
5. Commit the failing tests.
6. Implement the rule.
7. Run the original tests unchanged.
8. Run regression tests.
9. Review Git diff and actual results.
10. Commit the GREEN implementation.
11. Continue automatically to the next authorized task.

Required graded coverage:

* R1, R2, R3, R4, R5, R6, R7, R8.
* S1, S2, S3, S4, S5.

Use real HTTP integration tests with actual PostgreSQL wherever database or authorization behavior is involved.

Unit tests are supplementary, not substitutes for required integration tests.

Include successful authorized control cases alongside negative security cases.

Do not fabricate RED failures, deliberately introduce defects to manufacture history, weaken assertions, skip tests or modify committed tests merely to achieve GREEN.

If a rule already passes before implementation, investigate and report its actual history rather than fabricating a failure.

Preserve the evidence and hashes of genuine RED and GREEN commits.

6. Execution roadmap

P03 — Server Foundation

Complete and commit the reviewed P03.2 foundation.

Then implement:

* Centralized environment configuration.
* S2 missing-secret startup tests and implementation.
* PostgreSQL connection and transaction helpers.
* Relational schema and integrity constraints.
* Deterministic database seed.
* Demo accounts and password hashes.
* A01–A09 fixtures and subsequent A10/A11 allocation.
* studentEmpty account.
* Valid synthetic PDF fixtures.
* A09-CV.pdf with exact 1390-byte size and matching metadata.
* A01 internal note exactly as approved.
* Persistent demo clock.
* Real PostgreSQL HTTP test infrastructure.

Verify seed idempotency, database persistence, startup behavior, cleanup and test isolation.

Sequence constraints and infrastructure carefully so that graded rules are not silently implemented before their required RED tests.

P04 — Authentication and Security

Implement actual signed JWT authentication, password verification, role authorization and protected-route middleware.

Validate missing, invalid, expired, tampered, unsigned and wrong-secret tokens.

Use real time for JWT expiration, independent of demo time.

Implement the relevant S1–S4 requirements and retain the remaining rule-specific security tests for their corresponding resources.

P05 — Campaign Management

Implement all campaign endpoints according to the approved contract.

Verify R1, request validation, publication prerequisites, application deadlines and locked-state restrictions.

P06 — Interview Setup

Implement interviewer eligibility, availability, interview duration and room configuration.

Verify invalid references, configuration changes and post-confirmation restrictions.

P07 — Applications and CV Uploads

Implement R2, R3 and S5.

Cover application validation, duplicate submissions, concurrent duplicate prevention, PDF signature and size checks, safe generated filenames, private storage, rollback cleanup and authorized CV retrieval.

P08 — Screening

Implement R4 and the relevant S1/S4 requirements.

Verify filtering, sorting, pagination, SQL injection resistance, independent application decisions, internal-note confidentiality and role restrictions.

P09 — Scheduling

Implement R5, R6 and R7.

Verify deterministic first-fit assignment, applicant availability, interviewer eligibility, room availability, unassigned reasons, overlapping interviews, conflict identification and schedule confirmation prerequisites.

Allow conflicts in draft schedules but never confirm an invalid schedule.

Use transaction-based validation and campaign-level locking.

Test concurrent confirmations and competing schedule mutations using independent database connections.

P10 — Interview Assessment

Implement assigned-interviewer access, assessment uniqueness, interview completion prerequisites, outcome transitions and internal-note confidentiality.

P11 — Results and Notifications

Complete R8 and remaining S4 coverage.

Preserve private final decisions before publication.

Implement campaign-wide single-success publication and atomic applicant-specific notifications.

Verify concurrent publication, result ownership and notification isolation.

P12 — Frontend Integration

Connect the existing React frontend to the real backend.

Preserve the approved UI and workflows.

Verify:

* Real login and JWT authentication.
* Relative API paths.
* Loading, empty and error states.
* File upload and authenticated CV access.
* Executive, applicant and interviewer workflows.
* The official C1–C11 walkthrough.
* Session reload behavior.
* 401 handling after token expiry or JWT secret rotation.
* Persistence across backend restarts.

Preserve the historical PA3 mock tests.

Create separate PA4 browser verification where necessary.

Build client/dist and record actual build results.

P13 — Comprehensive Verification

Execute every available verification task using the native Node.js 22 and PostgreSQL 17 environment.

Run:

* Clean dependency installation using npm ci –ignore-scripts.
* Full npm test.
* All R1–R8 and S1–S5 checks.
* All nine contract files from independent fresh seeds.
* All 173 contract examples using the original checker.
* Endpoint coverage verification.
* Database restart persistence.
* Seed idempotency.
* Security and concurrency checks.
* Upload cleanup and file integrity checks.
* Frontend production build.
* C1–C11 browser acceptance if Chromium is available.
* Git history and secret audit.

Keep the continuous contract-checker diagnostic separate. Do not weaken business rules to eliminate expected state conflicts.

If Docker becomes available, run the approved Docker verification workflow using node:22-slim and postgres:17.

Otherwise, mark the following checks explicitly pending:

* Actual Docker image versions and identifiers.
* Offline runtime network isolation.
* One CPU, 1 GB memory and 256-process limits.
* Full grading-environment startup and test time limits.
* Cold-copy Docker acceptance.

Do not treat native verification as equivalent to Docker acceptance.

P14 — Documentation and Submission Preparation

Prepare or update:

* BACKEND.md.
* FRONTEND.md where required.
* brief.md.
* AGENTS.md where authorized and necessary.
* AI-LOG.md.
* SELF_ASSESSMENT_REPORT.md.
* Verification documentation.
* Test and rule mapping.
* Demo account instructions.
* Database and environment setup instructions.
* Required independent HTTP checks.

Record this actual master prompt in English.

Maintain truthful AI-LOG entries for each executed subtask, including Changed, Rejected, How checked, actual outcomes and commit references.

Do not invent separate user requests, AI mistakes, correction instructions or verification evidence.

Perform an honest criterion-by-criterion self-assessment supported by actual evidence.

Prepare a submission candidate with the required Git history and client/dist.

Exclude node_modules, real environment files, uploaded user CVs, temporary runtimes, database artifacts and secrets.

Do not submit the assignment or claim the candidate is final while mandatory verification remains pending.

7. Self-correction and failure handling

When a task fails:

1. Record the exact failing command, assertion and observed output.
2. Identify the likely root cause.
3. Review the implementation and approved requirements.
4. Fix the implementation without weakening tests.
5. Rerun the relevant tests.
6. Rerun regression tests.
7. Record the actual correction and outcome.

Do not conceal unsuccessful attempts.

For unresolved failures, provide a minimal reproducible case, affected files, relevant commit hashes and proposed solutions.

Do not spend the entire execution session on a single noncritical blocker when other independent work remains available.

8. Required final handover

Return one consolidated review package:

1. IMPLEMENTATION_STATUS.md — P03–P14 completion status.
2. REVIEW_REPORT.md — architecture review and identified issues.
3. TEST_RESULTS.md — actual test results and coverage.
4. RUBRIC_MATRIX.md — evidence for every grading criterion.
5. RED_GREEN_HISTORY.md — rule-to-test-to-commit mapping.
6. KNOWN_ISSUES.md — unresolved defects and limitations.
7. DOCKER_PENDING.md — remaining marking-environment checks.
8. Git diff or patch against ee7b6cf.
9. Git bundle containing all completed development branches and commits.
10. Relevant sanitized execution logs.
11. Submission candidate ZIP if its preparation requirements are satisfied.

For every unresolved issue, include severity, reproducible steps, expected behavior, actual behavior, affected files, related rubric criteria and recommended correction.

Verify the Git bundle and submission archive before returning them.

If the execution session ends before completion, produce the same status and handover information for the actual checkpoint. Do not fabricate completion.

Proceed autonomously through all authorized tasks. Stop only for material decisions or blockers, or after completing the maximum verifiable scope.

The goal is maximum rubric compliance supported by genuine implementation, testing and Git evidence, not an unsupported claim of 100/100.
```

### PA4-15 — Resume the active task

Original request: “Tiếp tục”. English translation: “Continue.”

### PA4-16 — Final audit and bulk fix

```text
CLUBFLOW PA4 — FINAL AUDIT AND BULK FIX

Objective

Independently audit the implemented PA4 candidate at pa4/develop commit 66ac958 against the official 100-point grading rubric.

Identify actual defects, missing requirements, insufficient evidence and submission risks. Fix all verifiable implementation defects autonomously while preserving the genuine Git history.

The reported 91/100 self-assessment is provisional, not an accepted score.

1. Baseline verification

Verify the candidate ZIP, Git bundle, current repository, all existing commits, protected PA3 baseline, approved API contract and original checker.

Confirm that the submission candidate corresponds to the reported implementation commit.

Do not assume that the previous implementation report is correct.

2. Critical RED/GREEN history audit

Audit all R1–R8 and S1–S5 individually.

For each rule, identify:

* The first committed test and exact test name.
* The original RED commit.
* The actual RED assertion and failure reason.
* Whether a successful authorized control case existed.
* The implementation commit.
* The final unchanged test result.
* Whether the evidence satisfies the official rubric.

Pay particular attention to RED failures caused by missing endpoints returning 404 rather than incorrect business or security behavior.

Do not count missing-route failures as automatically sufficient test-first evidence.

Do not rewrite history, fabricate earlier tests, deliberately introduce defects, backdate commits or manufacture RED failures.

If genuine remaining defects are discovered, write meaningful failing regression tests, commit them, implement the corrections and verify GREEN.

Report historical deficiencies that cannot legitimately be repaired.

3. API contract audit

Verify all 31 endpoints and 173 approved scenarios using the original checker.

Additionally inspect:

* Missing required fields.
* Invalid types and malformed JSON.
* Invalid path and query parameters.
* Nonexistent resource identifiers.
* Unknown request fields.
* Error envelope consistency.
* Response-field correctness.
* Validation precedence.
* Dynamic-value differences that the checker might not enforce.

Keep the continuous-run diagnostic separate from independent fresh-seed acceptance.

Do not weaken business rules or contract expectations to eliminate the 43 documented continuous-state failures.

4. Business-rule audit

Independently verify every R1–R8 requirement.

Include boundary conditions, invalid states, successful controls and persisted database assertions.

Give special attention to:

* Application closing-time boundaries.
* PDF size limits and motivation word counts.
* Concurrent duplicate submissions.
* Independent screening decisions.
* Deterministic scheduling order.
* Applicant, interviewer and room overlap.
* Unassigned interview reasons.
* Confirmation blockers.
* Post-confirmation immutability.
* Assessment uniqueness.
* Result-publication atomicity.
* Applicant-specific notifications.

Verify concurrency-sensitive operations using independent database connections.

5. Security audit

Verify every S1–S5 requirement using real HTTP requests and PostgreSQL.

Inspect SQL query construction, filter and sort allowlists, JWT verification, token expiry, password hashing, CORS, secret handling, role checks, ownership checks and uploaded-file handling.

Test:

* Missing, expired, tampered and unsigned JWTs.
* Tokens signed with another secret.
* Role escalation attempts.
* Cross-applicant application and CV access.
* Unauthorized interviewer access.
* Internal-note disclosure in every unauthorized response.
* Path traversal through uploaded filenames.
* Oversized or invalid PDF uploads.
* File and database cleanup after failed requests.

Scan all Git refs and historical commits for real secrets without exposing their values.

6. Database and runtime audit

Use Node.js 22 and real PostgreSQL 17.

Verify:

* Clean installation using npm ci –ignore-scripts.
* Schema initialization from an empty database.
* Deterministic seed and seed idempotency.
* Correct demo accounts and application fixtures.
* Valid synthetic CV files and exact metadata.
* Persistence across server restarts.
* Transaction rollback behavior.
* Test database isolation and resource cleanup.
* Startup validation.
* Business-clock persistence.

Measure native startup and test durations, but do not represent them as Docker acceptance evidence.

7. Frontend audit

Run C1–C11 against the actual backend and production client/dist.

Verify real login, role-specific navigation, application submission, authenticated CV retrieval, screening, scheduling, assessment, final decisions and notification visibility.

Test loading, empty, error and retry states.

Verify session reload, JWT rotation handling and restart persistence.

Confirm that the frontend does not depend on mock APIs, hardcoded mock tokens or external runtime services.

8. Documentation and scoring audit

Review BACKEND.md, FRONTEND.md, AGENTS.md, brief.md, AI-LOG.md and SELF_ASSESSMENT_REPORT.md against every required rubric section.

Check that:

* Actual prompts are recorded accurately.
* Previous AI-log entries remain preserved.
* Every AI task has truthful verification evidence.
* Actual AI mistakes and corrections are distinguished from proposals.
* Every R1–R8 and S1–S5 check can be reproduced independently.
* Setup instructions work from a clean submission.
* Environment variables and demo credentials are documented.
* Every self-assessment score has supporting evidence.

Explain exactly why the current self-assessment is 91/100.

Do not award unsupported points or artificially inflate the score.

9. Submission ZIP audit

Verify the candidate archive itself, not only the development repository.

Extract it into a fresh directory and verify:

* Required submission filename and folder structure.
* Complete usable .git history.
* Built client/dist.
* Required backend source, schema, seed and tests.
* package-lock.json consistency.
* Tracked .env.example.
* No node_modules.
* No real .env files or marking secrets.
* No uploaded user CVs.
* No downloaded temporary runtimes or database artifacts.
* No accidental sensitive files.

Run clean-copy native verification from the extracted candidate.

10. Autonomous correction policy

Fix every confirmed defect that can be resolved within the approved contract and architecture.

Use genuine test-first regression commits for newly discovered behavioral defects.

Preserve all existing commits and tests.

Do not change the approved API contract, grading checker or product decisions without approval.

Do not push or submit.

If a material decision is required, isolate the affected task, document it and continue other independent work.

11. Docker acceptance

If Docker becomes available, execute the official marking-environment verification using node:22-slim and postgres:17, with the required resource limits, network isolation and timing constraints.

Otherwise, retain Docker acceptance as explicitly pending.

Native test success must not be represented as complete Docker verification.

12. Consolidated deliverables

Return:

1. FINAL_AUDIT_REPORT.md.
2. ISSUE_REGISTER.md with severity, reproduction, expected behavior, actual behavior, affected files and rubric impact.
3. RED_GREEN_RULE_AUDIT.md covering all 13 graded rules.
4. Updated TEST_RESULTS.md.
5. Updated RUBRIC_MATRIX.md with evidence and remaining deductions.
6. Updated SELF_ASSESSMENT_REPORT.md.
7. DOCKER_PENDING.md.
8. Git diff and commit list since 66ac958.
9. Verified Git bundle.
10. Revised submission candidate, if appropriate.

For each issue, distinguish Confirmed and fixed, Confirmed and unresolved, Historical limitation, and Pending environment verification.

Provide actual commands, exit codes and sanitized logs.

Return a single consolidated review package instead of stopping after each routine correction.

The target is maximum legitimate rubric compliance, supported by reproducible evidence, not a fabricated 100/100 result.
```

### PA4-17 — Targeted independent audit corrections

```text
CLUBFLOW PA4 — TARGETED INDEPENDENT AUDIT CORRECTIONS

Continue from the revised PA4 candidate at pa4/develop commit debb44e08a2908ac31c08bc7022707e4b00f557a.

ChatGPT independently extracted ClubFlow_PA4_Final_Audit.zip and verified:

* All three artifact SHA-256 checksums.
* 68 reachable commits and 17 bundle refs.
* Clean candidate working tree and successful Git integrity checks.
* All 18 test files unchanged from their first committed versions.
* Approved P02 contract and original PA3 checker preserved.
* Zero matches from the existing history-pattern scanner across 941 reachable blobs.
* No prohibited runtime files in the submission ZIP.

Do not repeat the entire implementation.

F05 — Confirmed input-validation defect

Independent execution of the domain handlers under Node.js 22 reproduced TypeError: Cannot convert object to primitive value when invalid object values containing non-callable toString and valueOf properties were passed as identifiers.

Affected locations include:

* server/src/domain/setup.mjs:36,53,60
* server/src/domain/schedule.mjs:200
* server/src/domain/availability.mjs:68,79

The valid controls succeeded. Ordinary invalid string IDs produced the correct 400 validation response, but the malformed object IDs threw a TypeError. The application error middleware maps unexpected errors to 500.

Write real HTTP regression tests with valid authorized controls before fixing this defect.

Cover roomIds, interviewer IDs, position IDs, applicationId, interviewerId and roomId using invalid JSON types.

Observe the actual HTTP RED, commit the tests, then implement type-safe field validation and error-message construction.

Require field-specific 400 responses and no state changes. Preserve existing expected responses.

F06 — PostgreSQL text validation

Independent domain execution confirmed that PATCH application screening accepts internalNote containing an escaped NUL character.

Verify the behavior through real HTTP requests and PostgreSQL. Inspect other persisted user-controlled strings and JSONB values, including campaign configuration, application contact details and motivation, assessment comments and outcome notes.

Test NUL characters and other text values PostgreSQL cannot represent.

Use the appropriate contract validation or authentication denial response. No malformed input should cause an unintended 500 or persist invalid data.

Create genuine RED/GREEN commits for confirmed defects. Distinguish domain-only observations from HTTP and database evidence.

D02 — BACKEND.md completeness

Strengthen section 5 to satisfy the official requirement for independently reproducible checks.

For every R1–R8 and S1–S5 rule, include the exact test name, enforcement location, normal HTTP setup requests, target requests and expected responses.

Provide explicit injection checks for login, search, filter and sort parameters, rather than only pagination validation.

Include the exact S4 ownership scenarios from the rubric, S5 upload boundary and filename checks, and reproducible S2 startup and history commands.

Preserve the approved contract and original checker.

Verification and delivery

Run the complete native regression suite, all 173 independent contract examples and the applicable browser checks.

Record the actual audit findings, this request, the observed RED failures, rejected changes, GREEN results and test diffs in brief.md and AI-LOG.md.

Preserve all 68 existing commits and all existing test files.

Do not manufacture historical evidence or change existing tests to make them pass.

Reassess the score only on verified evidence.

If Docker remains unavailable, keep Docker acceptance explicitly pending.

Return a concise consolidated correction report, commit hashes, verified bundle and revised candidate ZIP.

Do not push or submit.
```

Verification record for PA4-17: F05 six HTTP type-diagnostic assertions failed at 2de2b3e and passed with e0c403f. The independent reviewer supplied the domain TypeError observation; the local REDs used ordinary invalid JSON types. F06 five HTTP/PostgreSQL tests returned 500 at 48ff5f3; the same tests passed with 2dc1331. Commit 40421b3 added three passing security marking checks. All original test files remained byte-identical. The native suite passed 49/49, independently seeded checker 173/173, shared-state diagnostic 130/173, and production browser C1–C11 and restart/key rotation passed. No prior RED was recreated or reclassified. See PA4-17 in AI-LOG.md for commands and decisions.


### PA4-18 — Docker acceptance handover to Claude

Attachments: in the first message, the rubric, the project brief, `contract-check.mjs` and its README; in the second, `ClubFlow_PA4_Docker_Handoff.zip` (`00_DOC_TRUOC.txt`, `01_CODEX_PROMPT.txt`, the candidate `24127295-24127431-24127455_92.zip`, the rubric, the project brief, the checker README and the latest correction report).

English translation of the user's first Vietnamese message (the PA#4 assignment text it quoted is retained in Request 1):

```text
Below are the PA4 requirements of my web application development course: [the PA#4 assignment text]. Just look through them and confirm that you have looked through them first; you do not need to return anything yet.
```

English translation of the user's second Vietnamese message, sent with the handover ZIP:

```text
Your friend only needs to do 4 steps:
Unzip the handoff package and read 00_DOC_TRUOC.txt.
Start Docker and unzip the project.
Open the ClubFlow folder with Codex Local.
Copy the whole of 01_CODEX_PROMPT.txt into Codex.
The prompt already includes the Docker acceptance procedure, testing, fixing defects if any are found, preserving the Git history and packaging the result to return.
You only need to send this one ZIP file. I kept the candidate version at commit 0a4c5d5 and verified the checksum. This is a handoff package for the helper, not the ZIP to submit to the lecturer, because the Docker acceptance has not been completed yet.
```

The English prompt in the package, `01_CODEX_PROMPT.txt`, verbatim:

```text
# CLUBFLOW PA4 — FINAL DOCKER ACCEPTANCE (LOCAL HANDOVER)

## Scope and verified candidate
Run the final Docker acceptance of the supplied ClubFlow PA4 candidate, not a new implementation. The handover contains the original candidate ZIP, PA4 grading rubric, final project brief, original checker README, and the latest correction report. Read the official rubric first and follow AGENTS.md, BACKEND.md, FRONTEND.md, brief.md, AI-LOG.md, SELF_ASSESSMENT_REPORT.md, docs/api/, and tools/contract-check.mjs in the extracted repository. Official grading instructions take precedence over this prompt. If a needed document is inaccessible, report the limitation, request that file, and continue independently verifiable work.

Expected baseline: pa4/develop at 0a4c5d5b6266ea10b598c9a4b9877d145960b0ec, main at 90ef7ed, 75 reachable commits, clean tree, approved P02 contract with 31 endpoints and 173 independent examples. All 21 existing test files must remain unchanged. The previous native report recorded 49/49 tests and the C1–C11 walkthrough, but it is not proof of Docker success. The candidate's 92/100 self-assessment is provisional. Verify the supplied ZIP checksum and baseline; do not overwrite a different working repository.

## Environment and grading reproduction
1. Confirm that this is a LOCAL Codex session and that Docker Client and Server work. Record host architecture, platform, Docker version, actual image IDs/digests and in-container versions of official node:22-slim and postgres:17. If the host platform differs from any platform specified by the rubric, report the difference and verify that platform if practical. If Docker is unavailable, stop Docker tasks and report the blocker without claiming a pass.
2. Use a fresh extracted candidate workspace and unique, disposable database/network/container/volume names. Reproduce the official marking environment, not the team's development Compose file. Do not use a production database, mount the Docker socket into application containers, expose PostgreSQL publicly, or access unrelated Docker resources. Use randomly generated temporary credentials; sanitize logs and keep real .env files out of all deliverables. Take .env.example as the basis, override the marking PORT=3001, DATABASE_URL and JWT_SECRET, and retain the other approved example defaults as required by the rubric.
3. Apply and inspect one CPU, 1 GB memory, and 256-process limits on the Node marking container. Prepare dependencies in the connected installation stage with npm ci --ignore-scripts, without changing lockfiles. Prepare any external browser test tooling separately, outside the application dependencies. After preparation, run on an isolated internal Docker network, verify actual external Internet blocking (DNS and direct external connectivity) while retaining database connectivity. Record configuration and results; a failed DNS lookup alone is not sufficient evidence.
4. Execute npm test against an empty dedicated PostgreSQL 17 database using the exact marking command and a five-minute deadline. Record elapsed time, exit code, test count, failures/skips, actual container limits and logs. Do not count native runs as Docker runs.
5. Use a separate empty database for seeded marking checks. Verify seed from empty DB, repeated seed logical equivalence, startup/readiness within 30 seconds, and correct CV fixtures and demo accounts. Do not reseed on server startup. Verify the expected initial application IDs, A01 private note and A09 CV metadata; confirm that uploaded data remains private.
6. Run all nine approved contract files individually: stop the API, reseed the disposable database and restart before each file, using the original checker from the repository root, e.g. node tools/contract-check.mjs --base http://127.0.0.1:3001 --only 06-schedule.md. Use the appropriate base URL inside the test network. Collect each exit code and JSON/text report; verify 173 examples and aggregate coverage of all 31 method/path pairs. Treat a shared-state continuous run as a separate diagnostic; the previous 130/173 and 43 failures were state conflicts. Do not weaken requirements to force it green.
7. Run every documented independent R1–R8 and S1–S5 check in BACKEND.md with a fresh seed and ordinary HTTP setup requests for each. Inspect authorization controls, error fields, injection handling, upload boundaries, scheduling/confirmation, atomic results and notifications. Run the history scanner tools/audit-pa4-history.py using its documented arguments and verify all refs. Do not disclose secret values.
8. Use submitted client/dist first, not a rebuilt replacement. Serve it through a marking-style static server/proxy forwarding relative /api calls to the real backend. Prepare Chromium/Playwright before offline execution; keep test tooling outside the submission. Run the official C1–C11 continuous workflow and browser checks with real login, six confirmed interviews, result publication, and no external runtime network. Existing client/tests/pa4/walkthrough.mjs and restart.mjs can help; inspect their prerequisites (the helper accepts PLAYWRIGHT_MODULE and APP_URL; restart.mjs owns its API process and expects the already published data, no reseed). If adapting the harness to the marking topology, do it externally or in a separate new test, not by weakening existing assertions or using mock tokens. Verify persistence across server restart without reseeding, then JWT secret rotation causes a 401 and login redirect. Record the actual procedure, network isolation and screenshots/logs. If browser tools or offline browser acceptance cannot run, report them as pending, not passing.

## Correction and Git policy
Preserve the original candidate and all 75 existing commits, approved contract, original checker, historical mock and 21 existing test files. Do not refactor or add features speculatively. Only fix confirmed reproducible defects. For a behavioral defect, reproduce it with an executable failing regression test before the fix, include a valid control when applicable, preserve the genuine RED and GREEN evidence, and rerun original tests unchanged plus the affected marking checks. Never fabricate history, alter tests to achieve a pass, or backdate AI requests. Confirm that the person making changes is an authorized team member with their own correct Git author/committer identity before committing. If this cannot be confirmed (e.g. a friend is only providing the machine), make no commits under another person's identity: return the reproducible RED test patch and separate fix patch plus logs for the team to review and commit in order. Do not push, submit, force-push, squash, or rewrite history. Stop only affected tasks for genuine contract contradictions, permissions or material new decisions. Continue independent verification where possible.

## Reporting and return package
Produce ONE consolidated handover ZIP outside the project, including:
- FINAL_DOCKER_REPORT.md: expected vs actual baseline, platform, image identifiers, resource limits, network evidence, elapsed timings, each marking command and result, totals, C1–C11, persistence and JWT rotation. Mark each item PASS, FAIL, or BLOCKED with reason. Clearly distinguish earlier native evidence from this run.
- Sanitized logs and issue register: severity, repro, expected/actual, files, rule/criterion, fixes and remaining limitations. Preserve logs of failed attempts.
- Evidence matrix for all ten criteria of the rubric, including honest assessment of the historical RED/GREEN limitations. Docker success does not automatically justify 100/100. Distinguish actual requests and observed AI mistakes from proposed tasks; never invent entries.
- If authorized to modify the repository, record this exact English request and actual verification in brief.md and AI-LOG.md, update BACKEND.md and the self-assessment consistently, keep genuine commits, and produce a verified Git bundle and final candidate ZIP named with the evidence-supported score. Retain .git, server source, docs, tests, tracked .env.example, and client/dist; exclude node_modules, real env files, uploaded CVs, temporary runtimes, DB artifacts and secrets. Validate archive contents, hashes and clean extraction. If not authorized, return the report and proposed documentation/implementation patches for the team instead; do not misrepresent the unchanged 92-point archive as a newly finalized submission.

Clean up only the temporary Docker resources created for this task; no global prune. Do not disclose secrets or credentials. Do not push or submit. If Docker or a required test remains unavailable, return the actual checkpoint and remaining blockers rather than asserting final acceptance.
```

### PA4-19 — Official-image run on the team's Mac

English translations of the user messages reproduced in the team's supplied PA4-19 proposed patch (not independently retrieved). Messages about PA5 belong to PA5.

```text
About the two PA4 files you returned earlier: if I let you use the Docker on my machine, or some plugin that has Docker, could you finish it completely?
"Because Claude's cloud cannot reach Docker Hub, the acceptance with the official images is not complete yet. That does not mean PA4 is broken. The earlier native run used PostgreSQL 17.12, and this run confirmed that it works in containers with resource limits."
```

```text
Show me the terminal command to type so that you can connect to the Docker on my machine.
```

```text
Show me how to type the command to find the file's path with the terminal as well. [with an excerpt of the assistant's previous message]
```

```text
Which part do I paste? [with an excerpt of the assistant's previous message and a Terminal screenshot]
```

```text
It returned this. [with the Terminal output of run-official-docker-check.sh]
```

### PA4-20 — Documentation-only finalization and team attribution

Actual request to ChatGPT, translated from Vietnamese:

```text
Please revise it for me. Our team worked on it and tested it together.
```

The user supplied the updated container acceptance report and proposed documentation changes immediately before this request. The request concerns the final documentation, not a new implementation or a retrospective change to commit authorship.


### PA4-21 — Final documentation commit and submission archive

Actual user request to ChatGPT, translated from Vietnamese:

```text
Just put my name as the creator, because that way we can see who worked on each PA, making the oral defense more convenient.
```

The user authorized finalizing the documentation commit and archive directly rather than running the local handoff script. Preserve the actual history and the team attribution; the approval does not assign earlier shared work to any one person.


## PA#5 — Harness and AI dossier

The following is a retrospective request record. Earlier original
prompts were unavailable when this section was assembled. Descriptions
are summaries of the work, not verbatim quotations.

| Reference | Tool | Request or work summary |
|---|---|---|
| PA5-01 | ChatGPT | PA#5 preparation, 5–6 December; team work |
| PA5-02 | Codex | Initial PA#5 implementation, 7 December; team work |
| PA5-03–04 | Claude | Establish the harness and run the initial gates |
| PA5-05–07 | Claude | Resolve lint and formatting findings without weakening rules |
| PA5-08 | Claude | Rebuild and verify the application after the fixes |
| PA5-09 | Claude | Correct environment examples and review secret handling |
| PA5-10 | Claude | Update AGENTS.md and prepare HARNESS.md |
| PA5-11 | ChatGPT | Preserve the original PA#2 log and disclose later corrections |
| PA5-12–13 | Claude / ChatGPT | Record final verification and retain the assessment of 81 |
| PA5-14 | ChatGPT | Guide centralized Git integration and final packaging |

### Actual team confirmation — 7 December 2026

Original Vietnamese request:

> Xác nhận thông tin PA5: Gói chuẩn bị ChatGPT 5–6/12: cả nhóm.
> Bản Codex sáng 7/12: cả nhóm. Review Khôi và Nam: cả hai đã
> review và xác nhận. Hãy hướng dẫn tôi hoàn thiện tài liệu
> và commit tập trung trên MacBook.

English translation:

> PA5 confirmation: the ChatGPT preparation on 5–6 December
> was done by the whole team. The Codex version on the morning
> of 7 December was also team work. Both Khoi and Nam completed
> and confirmed their reviews. Please guide me in completing
> the documentation and centralizing commits on my MacBook.

### PA5-17 — Request to improve PA5

English translation of the actual user request:

> What else do I need to do now? The final task? Why is the self-assessment only 81? Can anything be improved to raise the score toward 95? Guide me through changes or additions so that I can commit them and revise the self-assessment.

The assistant proposed browser regression CI, historical evidence verification, improved AI records and human gates. The team implemented the browser gate.

### PA5-18 and PA5-19 — Verification follow-up

The user supplied actual Mac Terminal output. The assistant checked historical test references, confirmed the CI result through GitHub and proposed documentation updates. These are summaries, not verbatim transcripts.

### PA5-20 — Official rubric and final verification

The user supplied the official PA5 rubric and the Classroom submission notice following the request for a rubric-based reassessment. The assistant compared the repository evidence with the six scoring criteria and recommended 91/100, subject to the team's approval and fresh-copy verification. The original rubric and the notice, rather than an invented prompt transcript, are the basis of this record.

### PA5-21–23 — Recovered actual requests and decisions (7 December 2026)

The team supplied three conversation records after PA5-20. The selected original-language excerpts and source locations are in `docs/verification/pa5/conversation-evidence/Conversation_Evidence.md`. They are recovered excerpts, not a complete original prompt transcript.

The ChatGPT requester explicitly said “Tôi sẽ chịu trách nhiệm lựa chọn phương án và kiểm duyệt qua lại nếu có lỗi xảy ra” (S1 entry 02: the requester will select options and review errors). The Codex record quotes “Start ClubFlow PA5 in PREPARATION ONLY mode.”, “Approve these proposals” and “Use as the same with PA4” (S2 §§1–2). These identify preparation scope and actual configuration/identity approval, not final release authorization.

In the Claude chat (S3 p. 21), the user asked “Bạn push lên github của tôi luôn được không”, then “Bạn tự tạo repo cho tôi đi được không” and “Author là tôi”. The choice was Claude commit and push. On pp. 22–23 the user asked whether the red CI runs should be fixed; Claude explained the distinction between historical failing runs and the corrected current commit. See PA5-22 and the evidence index for the resulting commits.

The three supplied sources are retrospective summaries (S1/S2) and a printed conversation (S3). Original historical entries are retained; the external Codex candidate is not part of the submitted branch. No new runtime result or release action is asserted by recovering these excerpts.

### PA5-24 — Closing document review (7 December 2026)

After supplying Claude's separate review of the tagged ZIP, the user requested the final documentation correction. Original request in Vietnamese:

> nộp thì chưa, vạy giờ chỉnh lại những thứ cần chỉnh giúp tôi đi. Nhớ chỉnh cho logic và hoàn thiện giùm

English translation: the submission has not been made; correct the remaining necessary items and make the result logically consistent and complete. ChatGPT checked the prior archive and GitHub tag/CI, retained historical entries, and distinguished Claude's reported fresh-clone results from the saved raw log. The correction leaves the 93-point assessment and all executable files unchanged; submission remains a human action.

---

# PA#6 — Final build and individual oral

The requests below are retained in their original language and wording.
Each request is associated with its development task and verification
evidence in AI-LOG.md.

# CLUBFLOW – PA6 | PHASE 00: PROJECT CONTEXT AND REQUIREMENT ANALYSIS

Bạn sẽ đồng hành cùng tôi trong quá trình hoàn thiện đồ án cuối kỳ ClubFlow của môn Web Application Development tại Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM.

Đây là lần nộp cuối cùng của đồ án, được gọi là PA#6 – Final Demo and Individual Oral.

Trước khi bắt đầu bất kỳ công việc lập trình, chỉnh sửa source code, kiểm thử bổ sung, phân chia công việc hay viết báo cáo nào, tôi muốn bạn dành giai đoạn đầu tiên này để nghiên cứu thật kỹ toàn bộ bối cảnh dự án.

Bạn cần hiểu được:

- Đề bài ban đầu yêu cầu xây dựng sản phẩm gì.
- Dự án đã phát triển như thế nào qua từng milestone.
- Nhóm đã thực hiện những gì từ PA2 đến PA5.
- Những chức năng nào đã được triển khai.
- Kiến trúc hiện tại của hệ thống.
- Những vấn đề mà nhóm từng gặp phải.
- Cách giảng viên kiểm tra và chấm điểm.
- Những sai lầm đã khiến nhóm bị trừ điểm.
- Những yêu cầu chính xác của PA6.
- Những bằng chứng cần có để chứng minh sản phẩm và quy trình phát triển.
- Những điểm cần đặc biệt lưu ý khi tiếp tục phát triển dự án.

Mục tiêu của prompt này là xây dựng sự hiểu biết đầy đủ và chính xác về dự án trước khi chuyển sang những giai đoạn tiếp theo.

Đây chỉ là PHASE 00 – Research, Context Acquisition and Requirement Analysis.

CHƯA thực hiện code ở giai đoạn này.

==================================================
1. THÔNG TIN CHUNG VỀ DỰ ÁN
==================================================

Course: CSC13008 – Web Application Development
Class: 24KTPM1
University: VNUHCM – University of Science
Semester: Semester 1, Academic Year 2026–2027
Project: ClubFlow

Nhóm gồm 3 thành viên:

1. Phạm Hoàng Khôi Nguyên – 24127295
2. Vũ Huỳnh Đăng Khôi – 24127431
3. Lại Phan Nhật Nam – 24127455

Tôi là Phạm Hoàng Khôi Nguyên, MSSV 24127295.

Tên repository của nhóm là ClubFlow.

Repository được đề cập trong tài liệu dự án:

https://github.com/PhamNguyenn910/ClubFlow

Đây là dự án được phát triển xuyên suốt nhiều milestone của môn học.

- PA1: Project proposal.
- PA2: Static prototype, HTML, CSS, responsive design và các màn hình nghiệp vụ chính.
- PA3: React frontend, API Contract, Mock API và toàn bộ main flow.
- PA4: Real backend, PostgreSQL, authentication, authorization, business rules, security checks và integration.
- PA5: Development harness, automated checks, CI, AI workflow, human gates và AI dossier.
- PA6: Final build, final demonstration, LLM workflow presentation và individual oral examination.

Các con số 100, 95, 92 và 93 trong tên file ZIP là điểm nhóm tự đánh giá tại thời điểm nộp bài.

Đây không phải điểm chính thức do giảng viên chấm.

Đặc biệt, PA2 và PA3 đã có feedback chính thức từ giảng viên. Tôi sẽ cung cấp nguyên văn ở phần sau của prompt.

==================================================
2. DANH SÁCH TÀI LIỆU ĐÍNH KÈM
==================================================

Tôi gửi kèm cho bạn 7 file.

FILE 01 – ClubFlow-final-project-brief (3).pdf

Đây là đề bài gốc của toàn bộ dự án.

Bạn cần đọc kỹ:

- Problem statement.
- Users and access limitations.
- Main flow.
- Prototype purpose.
- End-to-end example.
- Exception flows.
- Building scope.
- Not Building scope.
- Screen requirements.
- Fix these list.
- Product Owners và những quy định về quyết định nghiệp vụ.

FILE 02 – PA6-rubric-final-demo-and-oral.pdf

Đây là rubric chính thức và quan trọng nhất của lần nộp cuối.

Bạn phải đọc toàn bộ nội dung, bao gồm các bảng điểm, ghi chú, ngoại lệ, quy định thay đổi so với phiên bản rubric cũ và các ví dụ tính điểm.

Không được bỏ qua các đoạn giải thích nằm ngoài bảng rubric.

FILE 03 – PA6-SELF_ASSESSMENT_REPORT-template-24ktpm1.md

Đây là template tự đánh giá nhóm được cung cấp cho PA6.

Bạn cần hiểu chính xác:

- Cấu trúc báo cáo.
- Các mục bắt buộc.
- Cách tự đánh giá.
- Cách tính tổng điểm.
- Phân chia tỷ lệ đóng góp.
- Những minh chứng cần có để bảo vệ điểm tự đánh giá.
- Những điều kiện có thể khiến nhóm bị áp dụng Honesty Adjustment.

Chưa điền template ở giai đoạn này.

FILE 04 – 24127295-24127431-24127455_100 21.53.59 (3).zip

Đây là bài nộp PA2.

FILE 05 – 24127295-24127431-24127455_95 (2).zip

Đây là bài nộp PA3.

FILE 06 – 24127295-24127431-24127455_92 (1).zip

Đây là bài nộp PA4.

FILE 07 – 24127295-24127431-24127455_93(1).zip

Đây là bài nộp PA5 và là baseline gần nhất để nghiên cứu cho PA6.

Yêu cầu khi đọc các file ZIP:

- Giải nén từng bài nộp vào thư mục độc lập nếu môi trường hỗ trợ.
- Không ghi đè các phiên bản lên nhau.
- Giữ nguyên nội dung của từng bài nộp.
- Giữ nguyên các thư mục ẩn, đặc biệt là .git.
- Xác định cấu trúc thư mục và các thành phần chính.
- Đọc source code thực tế thay vì chỉ đọc README hoặc báo cáo.
- Đọc lịch sử Git nếu có.
- Đọc các tài liệu kiểm thử.
- Đọc AI-LOG.md, brief.md, AGENTS.md và HARNESS.md nếu tồn tại.
- Đọc các file SELF_ASSESSMENT_REPORT tương ứng.
- Đối chiếu những gì nhóm khai trong báo cáo với những gì thực sự tồn tại trong source code.
- Phân biệt source code, generated files, build artifacts, test fixtures, mock data và verification evidence.
- Không cần đọc từng dòng của thư viện bên thứ ba, dependency hoặc các file minified nếu đã có source tương ứng.
- Với những file lớn, có thể đọc theo từng phần để đảm bảo không bỏ qua nội dung quan trọng.

Nếu file nào bị thiếu, bị lỗi, không thể mở, không thể đọc đầy đủ hoặc vượt quá giới hạn môi trường thì phải nêu rõ.

Không được tự nhận đã kiểm tra những nội dung mà bạn chưa thực sự truy cập.

==================================================
3. NGUYÊN TẮC XÁC ĐỊNH NGUỒN THÔNG TIN
==================================================

Khi nghiên cứu dự án, cần phân biệt các nguồn thông tin sau.

A. Yêu cầu chính thức của giảng viên

- ClubFlow Final Project Brief.
- PA6 Rubric.
- PA6 Classroom Assignment.
- PA6 Self Assessment Template.

B. Quyết định nghiệp vụ của Product Owners

- Những câu trả lời hoặc clarification đã được nhóm lưu lại và dẫn nguồn trong repository.
- Những quyết định phù hợp với quy định về phạm vi và thời hạn áp dụng của đề bài.

C. Minh chứng kỹ thuật thực tế

- Source code.
- Git history.
- Database schema.
- API implementation.
- Test files.
- Saved test outputs.
- CI workflow.
- CI run references.
- Browser verification evidence.
- Các tài liệu kỹ thuật có thể kiểm chứng.

D. Nội dung do nhóm tự khai

- SELF_ASSESSMENT_REPORT.md.
- AI-LOG.md.
- HARNESS.md.
- Các báo cáo tổng hợp và mô tả kết quả.

Không mặc định rằng nội dung ở nhóm D luôn chính xác.

Cần đối chiếu nhóm D với nhóm C.

Khi có sự khác biệt giữa rubric cũ và rubric cập nhật, ưu tiên yêu cầu mới nhất được giảng viên xác nhận.

Không tự bổ sung những yêu cầu không có trong đề bài.

Nếu đề bài có điểm chưa rõ, hãy đánh dấu và giải thích sự chưa rõ đó.

Nếu repository có quyết định nghiệp vụ đã được Product Owners xác nhận, hãy xác định nguồn và phạm vi áp dụng trước khi đánh giá.

Không xem một quy định nội bộ do AI hoặc nhóm từng đề xuất là quy định chính thức của giảng viên.

==================================================
4. TỔNG QUAN NGHIỆP VỤ CLUBFLOW
==================================================

ClubFlow là hệ thống hỗ trợ quản lý quá trình tuyển thành viên cho một câu lạc bộ.

Hệ thống tập trung quản lý:

- Recruitment campaigns.
- Departments.
- Positions.
- Applications.
- CV screening.
- Interviewer assignments.
- Interviewer availability.
- Interview scheduling.
- Interview assessments.
- Recruitment results.
- In-app notifications.

Các vai trò chính:

1. Executive

- Tạo và quản lý chiến dịch.
- Quản lý phòng ban và vị trí.
- Cấu hình phỏng vấn.
- Xét duyệt hồ sơ.
- Tạo và xác nhận lịch phỏng vấn.
- Ghi nhận và công bố kết quả.

2. Applicant

- Xem chiến dịch.
- Nộp hồ sơ.
- Upload CV.
- Chọn thời gian rảnh.
- Ứng tuyển nhiều vị trí.
- Theo dõi trạng thái từng hồ sơ.
- Xem lịch phỏng vấn và kết quả.

3. Interviewer

- Xem lịch được phân công.
- Xem CV được phân công.
- Gửi đánh giá ứng viên.

4. Visitor

- Xem chiến dịch công khai.
- Phải đăng nhập để ứng tuyển.

Một số giới hạn phạm vi cần chú ý:

- Một câu lạc bộ.
- Một chiến dịch tuyển dụng hoạt động tại một thời điểm.
- Một ngày phỏng vấn cho mỗi chiến dịch.
- Tài khoản được cung cấp trước.
- Một vòng xét duyệt CV cho mỗi hồ sơ.
- Tối đa một buổi phỏng vấn cho mỗi hồ sơ.
- Một Interviewer cho mỗi buổi phỏng vấn.
- Một đánh giá cho mỗi buổi phỏng vấn.

Bạn phải kiểm tra lại toàn bộ nội dung này với đề bài gốc và các quyết định của Product Owners.

Đặc biệt cần phân biệt những chức năng thuộc Building và Not Building.

Không đề xuất mở rộng hệ thống ngoài phạm vi PA6 chỉ vì những chức năng đó có thể hữu ích trong một sản phẩm thương mại.

==================================================
5. BỐI CẢNH LỊCH SỬ PHÁT TRIỂN CỦA NHÓM
==================================================

Những thông tin dưới đây nhằm giúp bạn định hướng khi đọc source code.

Bạn vẫn phải tự kiểm chứng bằng tài liệu và lịch sử thực tế trong các file ZIP.

--------------------------------------------------
5.1. PA2
--------------------------------------------------

PA2 tập trung vào ba màn hình:

- Create Recruitment Campaign.
- Application Review.
- Interview Scheduling.

Nhóm sử dụng HTML, CSS và JavaScript để xây dựng prototype.

Các thành viên từng phụ trách:

- Nguyên: Campaign, shared components, integration và documentation.
- Khôi: Application Review và dữ liệu ứng viên.
- Nam: Interview Scheduling và kiểm tra các ràng buộc nghiệp vụ.

Nhóm tự đánh giá 100/100.

Điểm giảng viên chấm trước Honesty Adjustment là 75/100.

Điểm chính thức sau điều chỉnh là 69/100.

Cần kiểm tra kỹ nguyên nhân chênh lệch giữa báo cáo tự đánh giá và kết quả thực tế.

--------------------------------------------------
5.2. PA3
--------------------------------------------------

PA3 chuyển sang React, xây dựng API Contract, Mock API và main flow C1–C11.

Theo tài liệu nhóm từng ghi nhận:

- Nguyên phụ trách API Contract, Mock API, nền tảng React, Sign-in, Published Campaign và integration.
- Khôi phụ trách Campaign Management, Interview Setup, Apply, My Applications, Application Review và Interview Scheduling.
- Nam phụ trách Interviews, Assessments, Results, Notifications và một số công việc kiểm tra, tài liệu.

Nhóm tự đánh giá 95/100.

Điểm giảng viên chấm trước Honesty Adjustment là 78/100.

Điểm chính thức sau điều chỉnh là 75/100.

Một vấn đề quan trọng của PA3 là phần lớn API Contract, Mock API, Client và verification evidence được tích hợp trong cùng một commit.

Commit cần đặc biệt kiểm tra:

6759c70

Commit này được ghi nhận có quy mô khoảng:

- 651 files changed.
- 58,096 insertions.
- 192 deletions.

Điều này khiến giảng viên không thể xác nhận đầy đủ quy trình Contract-first thông qua lịch sử Git.

Một commit khác có thể hữu ích để nghiên cứu quy trình sửa lỗi:

1bfe4b1

Commit này liên quan đến:

- Campaign publication.
- Interview slot duration.
- Stale navigation trong application form.
- Các regression tests.
- Request 17 trong brief.md.
- Những nội dung liên quan trong AI-LOG.md.

Hãy tự kiểm tra các thông tin trên.

--------------------------------------------------
5.3. PA4
--------------------------------------------------

PA4 tập trung vào Backend và tích hợp hệ thống thật.

Những thành phần đã được nhóm ghi nhận:

- Node.js.
- Express.
- PostgreSQL.
- JWT Authentication.
- Role-based Authorization.
- Password hashing.
- Database schema.
- Seed data.
- Real API.
- Business Rules R1–R8.
- Security Checks S1–S5.
- Native backend tests.
- HTTP integration tests.
- Browser verification.
- RED/GREEN development history.

Nhóm tự đánh giá 92/100.

Hiện tôi chưa cung cấp feedback chính thức của giảng viên cho PA4.

Không được coi 92/100 là điểm đã được giảng viên xác nhận.

Hãy kiểm tra ít nhất:

- BACKEND.md.
- server/src/.
- server/src/domain/.
- server/src/db/.
- server/src/fixtures/.
- server/test/.
- server/testing/.
- docs/api/.
- docs/verification/pa4/.
- Authentication and authorization implementation.
- Upload validation.
- Database transactions.
- Campaign state management.
- Scheduling and conflict detection.
- Assessment and result publication.

Commit cuối được ghi nhận trong bài nộp PA4:

79e015d

Theo tài liệu nhóm, Backend được xây dựng và kiểm thử cùng nhau nhưng các commit PA4 đứng dưới tên Nguyên.

Phân biệt giữa người đứng tên commit và công việc thực tế đã được chứng minh.

--------------------------------------------------
5.4. PA5
--------------------------------------------------

PA5 tập trung vào Harness and AI Dossier.

Nhóm tự đánh giá 93/100.

Hiện tôi chưa cung cấp feedback chính thức của giảng viên cho PA5.

Các thành phần quan trọng:

- AGENTS.md.
- AI-LOG.md.
- HARNESS.md.
- brief.md.
- Format check.
- ESLint.
- Prettier.
- Automated tests.
- Browser regression.
- GitHub Actions CI.
- Human gates.
- Incident analysis.
- Rules file evolution.
- Historical verification evidence.

Bốn lệnh kiểm tra được ghi nhận trong dự án:

npm run format:check
npm run lint
npm test
npm run test:browser

Hãy kiểm tra chính xác từng lệnh thực hiện những gì, sử dụng môi trường nào và phạm vi kiểm thử đến đâu.

Không được mặc định rằng một CI run thành công có nghĩa toàn bộ F1–F11 đã được kiểm thử đầy đủ trên Backend thật.

Commit cuối được ghi nhận trong file ZIP PA5:

fa82d68

Một số commit khác cần chú ý:

- 82f6d10: bổ sung các automated gates.
- acf8e81: sửa lỗi lint.
- 0c19cac: formatting.
- 72a57ad: sửa vấn đề liên quan đến React Hooks và lint.
- c743db8: browser regression checks trong CI.
- 02b8abf: bổ sung minh chứng hội thoại và human approval records.
- fa82d68: hoàn thiện tài liệu xác minh cuối.

Hãy xác định rõ:

- Commit nào thực sự thay đổi source code.
- Commit nào chỉ thay đổi tài liệu.
- Commit nào được chạy CI.
- Kết quả kiểm thử tương ứng với phiên bản nào.
- Có sự khác biệt nào giữa commit được test và commit cuối bài nộp hay không.
- Các hạn chế đã được nhóm thừa nhận trong báo cáo PA5.
- Những minh chứng nào có thể tái sử dụng hợp lệ cho PA6.

PA5 là baseline để tiếp tục nghiên cứu PA6.

Không lấy phiên bản PA2, PA3 hoặc PA4 làm phiên bản phát triển chính khi đã có phiên bản PA5 mới hơn.

==================================================
6. FEEDBACK CHÍNH THỨC CỦA GIẢNG VIÊN – PA2
==================================================

Dưới đây là nguyên văn email feedback mà nhóm nhận được.

--- BEGIN ORIGINAL PA2 FEEDBACK ---

Hi team,

Your team's mark: 69/100.

Feedback:

69/100 (screens 20/20, responsive 19/25, HTML 8/20, design 9/10, brief
7/10, AI-LOG 8/10, commits 4/5), honesty adjustment −6.
Your three static pages cover the whole ClubFlow flow even with
JavaScript off: the review page keeps the list and the details side by
side with notes and CV links, and the schedule shows a real conflict
(A001 and A002 of the same student overlapping at 09:10–09:20), an
Unassigned row with its reason and Resolve/Assign actions, with counts
that add up to the four rows. The timeline is consistent across all
pages, the tables turn into cards at 360 px, and your CSS uses one
shared spacing scale.
Most marks were lost on HTML validity. The W3C checker reports 8
errors on review.html (the text inside each <time> element is not a
valid datetime, so add a datetime attribute such as
datetime="2026-11-05") and 3 errors on schedule.html (a required
<select> needs an empty first <option>). Your checks/ folder holds no
checker result at all, only a script that was never run, so these
errors went unnoticed although your report claims full marks for this
criterion. At 360 px the Conflict and Unassigned badges on
schedule.html break letter by letter, some labels split mid-word, and
the "Back to application list" link is only 19 px tall.
Your brief.md paraphrases translated requests rather than pasting what
you actually gave the assistant, and it leaves out the spacing scale,
the breakpoints and the Accessibility pane check. For the next
milestone, run the W3C checker on every page before you commit, save
each result in checks/, and paste your real prompts into brief.md as
you send them.
You claimed 100: a gap of +25 — −6 under the honesty adjustment table.

If you have a question about the mark, reply to this email within a
week and name the criterion and the file.

Nguyễn Huy Khánh

--- END ORIGINAL PA2 FEEDBACK ---

Sau khi đọc feedback PA2, hãy trực tiếp đối chiếu với file ZIP PA2.

Tôi muốn bạn hiểu rõ:

1. Tại sao nhóm có giao diện và chức năng tương đối đầy đủ nhưng chỉ nhận 69 điểm.
2. Những lỗi kỹ thuật nào đã thực sự tồn tại.
3. Minh chứng nào được báo cáo đề cập nhưng không có trong bài nộp.
4. Sự khác biệt giữa có script kiểm tra và có kết quả kiểm tra.
5. Tại sao prompt bị đánh giá là chưa đúng yêu cầu.
6. Những vấn đề về responsive và semantic HTML.
7. Cách giảng viên áp dụng Honesty Adjustment.
8. Những bài học nào còn liên quan trực tiếp đến PA6.

==================================================
7. FEEDBACK CHÍNH THỨC CỦA GIẢNG VIÊN – PA3
==================================================

Dưới đây là nguyên văn email feedback PA3.

--- BEGIN ORIGINAL PA3 FEEDBACK ---

Hi team,

Your team's mark: 75/100.

Feedback:

75/100 (main flow 23/25, routing and sign-in 10/10, data from the API
9/10, forms 9/10, contract and mock 8/15, responsive and semantic 5/5,
brief and rules file 9/10, AI-LOG 4/10, commit history 1/5).
You claimed 95 against 78 earned: a gap of +17, so the honesty adjustment is -3.
Your contract is detailed, the mock answered all 124 examples as
written with only Node's built-in modules and all four modes, and
brief.md keeps the requests exactly as you sent them, with an index of
where each rule is stated. The run confirmed sign-in redirects back to
the route asked for, role guards, Bearer headers, loading and error
states on every data screen, no horizontal scroll at any width and no
W3C errors, and your forms tie each message to its field and check the
CV and the statement before sending. On the application review screen
the campaign and the list each have their own Retry, so after a
failure the user must click twice. What cost the most was the history:
the contract, the mock and the whole client arrived in one commit, so
contract-first cannot be shown and most of the AI-LOG was written
afterwards. For PA#4, commit each contract change before the server
code that uses it, commit each step as it is done, and write each log
entry when its task ends.

If you have a question about the mark, reply to this email within a
week and name the criterion and the file.

Nguyễn Huy Khánh

--- END ORIGINAL PA3 FEEDBACK ---

Sau khi đọc feedback PA3, hãy trực tiếp đối chiếu với source code và Git history của PA3.

Cần phân tích:

1. Những lỗi của PA2 đã được khắc phục trong PA3.
2. Những điểm PA3 được giảng viên đánh giá tốt.
3. Tại sao API Contract và Mock API hoạt động tốt nhưng chỉ được 8/15.
4. Tại sao AI-LOG chỉ được 4/10.
5. Tại sao Commit History chỉ được 1/5.
6. Vấn đề lịch sử phát triển không chứng minh được Contract-first.
7. Vấn đề AI-LOG được ghi nhận sau khi công việc đã hoàn thành.
8. Trường hợp Application Review có hai nút Retry.
9. Những vấn đề này đã được xử lý trong PA4 và PA5 hay chưa.
10. Những rủi ro tương tự có thể ảnh hưởng đến PA6.

Đặc biệt, hãy kiểm tra lại ApplicationReviewPage.jsx trong phiên bản PA5.

Có thông tin cho thấy phiên bản này vẫn sử dụng campaign.reload và list.reload riêng tại hai vị trí trên giao diện, dù đã có hàm reloadAll.

Hãy xác nhận bằng source code và giải thích mức độ có thể kết luận từ việc đọc code.

Chưa sửa lỗi này trong giai đoạn hiện tại.

==================================================
8. NỘI DUNG CHÍNH THỨC CỦA PA6 TRÊN CLASSROOM
==================================================

Đây là nguyên văn bài đăng Assignment của giảng viên.

--- BEGIN ORIGINAL CLASSROOM ASSIGNMENT ---

Project milestone, teams of up to 3 (your PA#1 team), 15% of the course. Your team's mark is the final build (60, the eleven features F1–F11 of ClubFlow at their weights) plus your team's LLM workflow (40); your own mark is your team's mark times your factor, which comes from the share your team declares for you, capped by your level in the oral. The rubric is attached — read it before you start; the scoring first published (build 40, explanation 60) no longer applies.

The demo and oral take place online on Google Meet on Tuesday, December 29, 2026, from 13:30. The list of teams for each examiner and the Meet links:

https://docs.google.com/spreadsheets/d/1_9NGEeyAkCaiHyMNVPhp4eQ2qOWIzvCxfG3i2qmNtu0/edit

Hand in from one member's <StudentID>@student.hcmus.edu.vn account by Sunday, December 27, 2026, 22:00, two days before the oral:

- <StudentID1>-<StudentID2>-<StudentID3>_slides.pdf — at most three slides, in English: (1) the scope you built, including the product owners' decisions you relied on; (2) one diagram of the architecture; (3) what does not work yet; and, if you like, (4) one slide on your workflow

- <StudentID1>-<StudentID2>-<StudentID3>_main-flow.mp4, or a link to it — the main flow running on your build, at most 4 minutes

- SELF_ASSESSMENT_REPORT.pdf — the self-assessment template, filled in and exported to PDF. Template:

https://drive.google.com/open?id=1Wl2sqJvz_zk0h7rZc7_zpXH1Pb9yGOkH

By the same deadline, also fill in the Assignment "PA#6 — Self-assessment form (one per team)".

IDs in ascending order. You may keep improving your project until your slot: we score the version you demo, pushed to your team repository before the slot.

--- END ORIGINAL CLASSROOM ASSIGNMENT ---

Hãy kết hợp nội dung này với rubric PDF.

Một số thông tin cần ghi nhận:

- Deadline nộp bài là 22:00 ngày 27/12/2026.
- Demo và vấn đáp ngày 29/12/2026.
- Hình thức online qua Google Meet.
- PA6 chiếm 15% tổng điểm môn học.
- Có thể tiếp tục cải thiện source code sau deadline nộp tài liệu đến trước lượt demo.
- Phiên bản demo phải được push trước lượt thi.
- Phiên bản thực tế được demo là phiên bản được chấm.
- Có 3 sản phẩm nộp trên Assignment chính.
- Có thêm một Self-assessment Form riêng.
- Tên file sử dụng MSSV theo thứ tự tăng dần.

Các file chính thức của nhóm khi đến giai đoạn nộp bài:

24127295-24127431-24127455_slides.pdf

24127295-24127431-24127455_main-flow.mp4

SELF_ASSESSMENT_REPORT.pdf

Chưa tạo các file này trong Phase 00.

==================================================
9. CẤU TRÚC ĐIỂM PA6 CẦN HIỂU CHÍNH XÁC
==================================================

PA6 có tổng cộng 100 điểm.

A. Final Build: 60 điểm.
B. LLM Workflow: 40 điểm.
C. Individual Oral: xác định giới hạn hệ số cá nhân.

Không áp dụng cấu trúc điểm cũ gồm 40 điểm sản phẩm và 60 điểm giải thích cá nhân.

--------------------------------------------------
9.1. FINAL BUILD – 60 POINTS
--------------------------------------------------

F1. Published Campaign Page – 3 điểm.
F2. Sign-in and Roles – 6 điểm.
F3. Create and Publish a Campaign – 6 điểm.
F4. Interview Setup – 4 điểm.
F5. Apply – 7 điểm.
F6. My Applications – 4 điểm.
F7. Application Review – 7 điểm.
F8. Draft Schedule – 8 điểm.
F9. Confirm the Schedule – 6 điểm.
F10. Interviews and Assessments – 5 điểm.
F11. Results – 4 điểm.

Với mỗi chức năng, bạn cần xác định:

- Vai trò người dùng.
- Điều kiện đầu vào.
- Hành vi bắt buộc.
- Kết quả mong đợi.
- Các trường hợp ngoại lệ.
- Business Rules liên quan.
- Security Checks liên quan.
- Điều kiện đạt Full.
- Điều kiện chỉ được Partial.
- Điều kiện bị None.
- Những gì cần chứng minh trong buổi demo.
- Những thành phần của PA5 có liên quan.

Đọc đầy đủ bảng F1–F11 trong rubric PDF.

Đặc biệt lưu ý:

Full:
- Hoạt động thông qua Backend thật.
- Người dùng đăng nhập đúng vai trò.
- Chức năng hoạt động đầy đủ.
- Dữ liệu vẫn tồn tại sau khi reload.

Partial:
- Thiếu một phần chức năng.
- Phải thử lại hoặc khởi động lại mới hoạt động.
- Chỉ thể hiện được trong recording theo quy định của rubric.
- Frontend thực thi quy tắc nhưng API không thực thi.

None:
- Chưa triển khai.
- Sử dụng mock thay cho Backend thật.
- Giả lập trạng thái ở Frontend.
- Chỉnh sửa trực tiếp database để giả lập kết quả nghiệp vụ.

Đối chiếu các Business Rules và Security Checks của PA4 với từng chức năng PA6.

Không tự suy diễn rằng giao diện hiển thị đúng là hệ thống đã thực thi đúng quy tắc.

--------------------------------------------------
9.2. MAIN FLOW BẮT BUỘC
--------------------------------------------------

Bạn cần đặc biệt hiểu rõ luồng nghiệp vụ mà giảng viên sẽ yêu cầu nhóm thực hiện.

1. Executive công bố một chiến dịch tuyển dụng.
2. Một Applicant ứng tuyển hai vị trí khác nhau.
3. Applicant nộp CV PDF.
4. Hệ thống tạo hai hồ sơ độc lập.
5. Executive xem xét và Shortlist cả hai hồ sơ.
6. Đóng thời gian nhận hồ sơ.
7. Executive tạo lịch phỏng vấn nháp.
8. Tạo tình huống hai buổi phỏng vấn của cùng ứng viên bị trùng giờ.
9. Hệ thống phát hiện Conflict.
10. Executive giải quyết Conflict.
11. Executive xác nhận lịch.
12. Lịch đã xác nhận trở thành read-only.
13. API từ chối các thay đổi bị cấm.
14. Applicant xem lịch cá nhân.
15. Interviewer xem lịch được phân công.
16. Interviewer xem CV hợp lệ theo phân quyền.
17. Interviewer gửi đánh giá sau khi đáp ứng điều kiện nghiệp vụ.
18. Executive ghi nhận Pass hoặc Fail.
19. Executive công bố kết quả.
20. Applicant xem kết quả và nhận In-app Notification.

Cần kiểm tra thêm các chức năng trong bảng F1–F11 mà main flow trên chưa thể hiện hết.

Giảng viên có thể yêu cầu trình diễn bổ sung trong buổi chấm.

Đặc biệt:

- Hai hồ sơ chính phải được tạo trong quá trình demo.
- Có thể sử dụng các tài khoản và dữ liệu seed được cho phép.
- Không được tạo sẵn toàn bộ trạng thái của hai hồ sơ rồi chỉ mở lên trình diễn.
- A01 và A02 là mã minh họa trong đề bài.
- Cần kiểm tra cơ chế thời gian của hệ thống.
- Cần kiểm tra cách đóng nhận đơn.
- Cần kiểm tra cách chuyển từ Confirmed Schedule sang trạng thái đủ điều kiện Assessment.
- Cần kiểm tra dữ liệu seed có ảnh hưởng đến việc Confirm Schedule hay không.

Theo BACKEND.md của PA5, có thông tin rằng:

- Student A đã có A01 và A02.
- Student B đã có A09.
- studentEmpty chưa có hồ sơ.
- Hai hồ sơ tiếp theo được tạo là A10 và A11 trong bộ seed mặc định.
- Có cơ chế DEMO_NOW và DEMO_CLOCK.

Hãy kiểm chứng thông tin này và phân tích sự phù hợp với main flow PA6.

Chưa thay đổi seed, database hoặc logic thời gian ở giai đoạn này.

--------------------------------------------------
9.3. LLM WORKFLOW – 40 POINTS
--------------------------------------------------

Đây là phần đặc biệt quan trọng đối với nhóm vì PA3 từng bị trừ nhiều điểm ở AI-LOG và Commit History.

Bạn cần nghiên cứu kỹ tất cả 14 tiêu chí nhỏ sau.

W1. One real change, through the whole workflow – 16 điểm.

- W1.1: Brief, goal, constraints và acceptance criteria – 4.
- W1.2: Commit trước khi giao việc cho AI – 2.
- W1.3: Check thực hiện sau thay đổi và kết quả – 4.
- W1.4: Code con người thay đổi hoặc từ chối và lý do – 4.
- W1.5: AI-LOG entry khớp với commit – 2.

W2. Checks that catch the assistant – 12 điểm.

- W2.1: Test hoặc CI của commit được demo – 4.
- W2.2: Một trường hợp AI gây lỗi khiến check thất bại và commit sửa lỗi – 4.
- W2.3: Cơ chế ngăn AI chỉnh sửa test để làm test pass – 4.

W3. Instructions to the assistant – 6 điểm.

- W3.1: File hướng dẫn AI riêng cho dự án – 2.
- W3.2: Một lần thay đổi hướng dẫn sau sự cố – 2.
- W3.3: Một quy tắc giúp ngăn sai sót ở trường hợp sau – 2.

W4. Decisions kept for humans – 6 điểm.

- W4.1: Changed/Rejected thực tế khớp với commit – 2.
- W4.2: Human Gate và người phê duyệt – 2.
- W4.3: Một công việc Tool: none và lý do – 2.

Đối với từng tiêu chí, hãy tìm hiểu:

1. Giảng viên thực sự muốn kiểm chứng điều gì.
2. Điều kiện nhận đủ điểm.
3. Điều kiện nhận một phần điểm.
4. Minh chứng nào đã tồn tại trong PA2–PA5.
5. Minh chứng nào chỉ đang được mô tả trong tài liệu.
6. Minh chứng nào có thể xác minh bằng Git.
7. Minh chứng nào còn thiếu hoặc chưa đủ căn cứ.
8. Những hạn chế lịch sử nào không thể khắc phục chỉ bằng việc viết thêm tài liệu.

Nếu tìm thấy những trường hợp thực tế phù hợp cho W1–W4, hãy liệt kê chúng dưới dạng candidate evidence.

Chưa lựa chọn phương án cuối cùng.
Chưa tạo AI-LOG mới.
Chưa bổ sung hoặc chỉnh sửa minh chứng cũ.

Phân biệt rõ:

- AI tự sửa lỗi do chính AI phát hiện.
- Con người phát hiện lỗi trong code của AI.
- Con người trực tiếp thay đổi code.
- Con người từ chối một đề xuất của AI.
- Test được viết trước khi triển khai.
- Test được viết bổ sung sau khi phát hiện lỗi.
- Một quy tắc được viết trong tài liệu.
- Một cơ chế thực sự kiểm tra hoặc thực thi quy tắc đó.

Các trường hợp này có giá trị chứng minh khác nhau.

--------------------------------------------------
9.4. INDIVIDUAL ORAL
--------------------------------------------------

Bạn cần đọc kỹ quy định về vấn đáp cá nhân.

Điểm cá nhân phụ thuộc vào:

- Điểm nhóm.
- Tỷ lệ đóng góp.
- Kết quả vấn đáp cá nhân.
- Khả năng giải thích code và các quyết định kỹ thuật.

Công thức:

factor = min(1.2, n × c / 100, oral-level cap)

individual mark = min(100, team mark × factor)

Trong đó:

- n là số thành viên.
- c là tỷ lệ đóng góp của thành viên.
- Tỷ lệ trong khoảng chênh lệch 5 điểm phần trăm so với chia đều được xem là chia đều.

Các mức:

- Level A: cap 1.2.
- Level B: cap 1.0.
- Level C: cap 0.75.
- Level D: cap 0.5.
- Level E: cap 0.

Giảng viên có thể hỏi về:

- Commit của từng thành viên.
- Code của thành viên khác.
- Code do AI tạo ra.
- Business Rules.
- API endpoints.
- Database.
- Authentication.
- Authorization.
- Test cases.
- CI results.
- AI-LOG.
- HARNESS.
- Những sự cố trong buổi demo.

Mỗi thành viên cần hiểu luồng nghiệp vụ chung của nhóm.

Không được chỉ dựa vào những gì được ghi trong tài liệu tự đánh giá.

Chưa xây dựng bộ câu hỏi vấn đáp ở Phase 00.

--------------------------------------------------
9.5. HONESTY ADJUSTMENT
--------------------------------------------------

Đây là vấn đề nhóm đã bị trừ điểm trong cả PA2 và PA3.

PA2:

- Claimed: 100.
- Earned: 75.
- Gap: +25.
- Adjustment: -6.
- Final: 69.

PA3:

- Claimed: 95.
- Earned: 78.
- Gap: +17.
- Adjustment: -3.
- Final: 75.

PA6 áp dụng chênh lệch:

Gap = Team total claimed – Team mark.

- Within ±10: không trừ điểm.
- +11 đến +20: trừ 3 điểm.
- +21 đến +30: trừ 6 điểm.
- Trên +30: trừ 10 điểm.
- -21 hoặc thấp hơn: trừ 3 điểm.
- Không nộp Self Assessment: trừ 10 điểm và mặc định chia đều đóng góp.

Hãy kiểm tra lại quy định trong PDF và template.

Không tự bổ sung mức phạt cho khoảng mà rubric chưa quy định rõ.

Đặc biệt ghi nhớ:

"A row you cannot show in the slot is treated as claimed and not done."

Nhóm cần tránh tiếp tục tình trạng tự chấm điểm vượt quá những gì có thể chứng minh.

Tuy nhiên, cũng không được tự ý giảm điểm quá mức khi chưa có căn cứ.

Chưa chấm điểm PA6 trong Phase 00.

==================================================
10. NHỮNG NỘI DUNG CẦN NGHIÊN CỨU TRỰC TIẾP TRONG PA5
==================================================

Sau khi hiểu lịch sử PA2–PA4, hãy dành phần lớn thời gian nghiên cứu kỹ phiên bản PA5.

10.1. System Architecture

Xác định:

- Frontend framework.
- Backend framework.
- Database.
- API communication.
- Authentication mechanism.
- Authorization mechanism.
- Routing.
- State management.
- Data persistence.
- Error handling.
- File upload.
- Testing infrastructure.
- Build process.
- CI configuration.

10.2. Repository Structure

Hãy xem xét ít nhất các thành phần sau nếu tồn tại:

- client/src/
- client/src/pages/
- client/src/components/
- client/src/hooks/
- client/src/utils/
- client/tests/
- client/dist/
- server/src/
- server/src/domain/
- server/src/db/
- server/src/fixtures/
- server/test/
- server/testing/
- mock/
- docs/api/
- docs/verification/
- checks/
- tools/
- .github/workflows/
- package.json
- AGENTS.md
- AI-LOG.md
- HARNESS.md
- BACKEND.md
- FRONTEND.md
- TEST_GUIDE.md
- brief.md
- SELF_ASSESSMENT_REPORT.md

Phân biệt các tài liệu hướng dẫn của milestone cũ với hướng dẫn chạy phiên bản hiện tại.

Ví dụ, một TEST_GUIDE.md còn mô tả prototype PA2 không nhất thiết là tài liệu chạy hệ thống PA5.

10.3. Feature Mapping

Đối chiếu từng F1–F11 với:

- React page hoặc component.
- Frontend logic.
- API endpoint.
- Backend route.
- Domain logic.
- Database persistence.
- Business Rules.
- Security Checks.
- Test file liên quan.
- Saved evidence nếu có.

Không cần sao chép toàn bộ source code vào câu trả lời.

Chỉ ra những file quan trọng và giải thích trách nhiệm của chúng.

10.4. Business Rules and Security

Kiểm tra các nghiệp vụ:

- Campaign validation.
- Application deadline.
- Duplicate application.
- Independent screening.
- Applicant ownership.
- Interviewer assignment.
- Interviewer qualification.
- Applicant availability.
- Room availability.
- Schedule generation.
- Conflict detection.
- Confirmation conditions.
- Read-only state.
- Assessment eligibility.
- Result publication.
- Notification visibility.
- CV validation and access control.
- Internal note confidentiality.

Đọc và xác định R1–R8, S1–S5 theo tài liệu thực tế của dự án.

Không tự gán ý nghĩa cho mã quy tắc nếu chưa kiểm tra.

10.5. Git History and Development Evidence

Nếu thư mục .git đầy đủ, có thể sử dụng các lệnh chỉ đọc như:

git status --short
git log --oneline --decorate
git log --all --graph --oneline
git shortlog -sne HEAD
git show --stat <commit>
git show <commit>
git diff <commit-A> <commit-B>
git log --follow -- <file>
git blame <file>

Hãy kiểm tra:

- Lịch sử phát triển từ PA2 đến PA5.
- Commit trước và sau những thay đổi quan trọng.
- Tác giả được ghi nhận trong Git.
- Quan hệ giữa commit, test, code và AI-LOG.
- Những giai đoạn có commit lớn bất thường.
- Những thay đổi tài liệu được thực hiện sau khi code hoàn thành.
- Những RED/GREEN pairs thực tế.
- Minh chứng về việc cập nhật rules sau sự cố.
- Minh chứng Human Gate.
- Minh chứng Tool: none.
- Những giới hạn khi sử dụng lịch sử Git hiện tại để xác định đóng góp cá nhân.

Không sử dụng số lượng commit làm căn cứ duy nhất để kết luận tỷ lệ đóng góp.

Không suy diễn rằng một người thực hiện toàn bộ công việc chỉ vì mọi commit đứng dưới tên họ.

Đồng thời không tự xác nhận công việc của một thành viên khi không có đủ minh chứng.

==================================================
11. NGUYÊN TẮC LÀM VIỆC CHO CÁC GIAI ĐOẠN SAU
==================================================

Tôi cung cấp trước phần này để bạn hiểu cách chúng ta sẽ phối hợp trong những prompt tiếp theo.

Phần lớn công việc tích hợp và vận hành dự án sẽ được thực hiện tập trung trên máy của tôi.

Từng nhiệm vụ sẽ được giao riêng thông qua các prompt tiếp theo.

Tôi muốn duy trì khả năng truy vết giữa:

- Yêu cầu.
- Prompt thực tế.
- Người thực hiện và người phụ trách.
- Code trước khi thay đổi.
- Code sau khi thay đổi.
- Kết quả kiểm thử.
- Quyết định của con người.
- Commit.
- AI-LOG entry.

Khi bước sang giai đoạn thực hiện code sau này:

- Chỉ sửa đúng phạm vi được giao.
- Ưu tiên giữ nguyên những phần đang hoạt động đúng.
- Không refactor diện rộng nếu không cần thiết.
- Không tự ý thay đổi kiến trúc hiện tại.
- Không làm thay đổi nghiệp vụ đã được xác nhận nếu không có lý do.
- Không sửa test chỉ để khiến kết quả chuyển sang pass.
- Không xóa hoặc vô hiệu hóa test đang thất bại.
- Không tự ý thay đổi API Contract trước khi phân tích phạm vi ảnh hưởng.
- Không tự ý thay đổi dữ liệu hoặc reset database.
- Không làm lộ thông tin nhạy cảm.
- Không chỉnh sửa lịch sử Git cũ.
- Không tạo lịch sử giả.
- Không ghi nhận kết quả kiểm thử chưa thực hiện.
- Không ghi nhận sự cố AI không thực sự xảy ra.
- Không ghi nhận Human Gate hoặc Tool: none khi không có căn cứ.
- Phân biệt rõ người phụ trách, người thực hiện, người review và tác giả commit.
- Ghi nhận đúng đóng góp thực tế của từng thành viên.
- Mỗi thay đổi cần có mục tiêu và điều kiện hoàn thành rõ ràng.
- Các quyết định quan trọng phải được giữ lại để con người xác nhận.

Các prompt được sử dụng thực tế trong quá trình này sẽ là cơ sở để cập nhật brief.md và AI-LOG.md ở giai đoạn phù hợp.

Nội dung brief phải giữ nguyên prompt thực tế.

AI-LOG cần phản ánh đúng những gì đã xảy ra trong quá trình làm việc, bao gồm cả những trường hợp AI làm sai, đề xuất bị từ chối hoặc phải điều chỉnh.

Chưa thực hiện bất kỳ cập nhật nào trong Phase 00.

==================================================
12. GIỚI HẠN NGHIÊM NGẶT CỦA PHASE 00
==================================================

Trong lần phản hồi này, bạn chỉ được thực hiện phân tích và nghiên cứu.

ĐƯỢC PHÉP:

- Đọc PDF.
- Đọc Markdown.
- Giải nén file vào khu vực nghiên cứu riêng.
- Đọc và tìm kiếm source code.
- Đọc Git history.
- So sánh các phiên bản.
- Đọc test files.
- Đọc kết quả test đã lưu.
- Đọc CI configuration.
- Đọc các tài liệu và minh chứng có sẵn.
- Phân tích kiến trúc và yêu cầu.
- Xác định những vấn đề có thể cần kiểm tra thêm.

CHƯA ĐƯỢC PHÉP:

- Viết hoặc sửa source code.
- Tạo chức năng mới.
- Refactor.
- Sửa lỗi.
- Thay đổi database.
- Reset database.
- Thay đổi seed data.
- Cài đặt hoặc nâng cấp dependency.
- Chạy những script có khả năng thay đổi trạng thái dự án.
- Thực hiện kiểm thử động hoặc khởi động hệ thống ở giai đoạn này.
- Tạo branch.
- Commit.
- Push.
- Merge.
- Thay đổi Git history.
- Cập nhật AGENTS.md.
- Cập nhật AI-LOG.md.
- Cập nhật brief.md.
- Cập nhật HARNESS.md.
- Tạo slide.
- Viết báo cáo Self Assessment.
- Tạo video demo.
- Tự chấm điểm PA6.
- Phân chia công việc cho ba thành viên.
- Xác định tỷ lệ đóng góp của từng thành viên.
- Bắt đầu triển khai kế hoạch phát triển tiếp theo.

Không tự động chuyển sang Phase 01.

Tạm thời tôi chỉ muốn bạn hiểu dự án và yêu cầu trước.

==================================================
13. CẤU TRÚC PHẢN HỒI MÀ TÔI MONG MUỐN
==================================================

Sau khi hoàn thành nghiên cứu, hãy trả lời bằng TIẾNG VIỆT.

Giữ nguyên các thuật ngữ kỹ thuật tiếng Anh khi cần thiết.

Trình bày rõ ràng, có tổ chức, ưu tiên bảng đối chiếu và gạch đầu dòng.

Không sử dụng emoji hoặc icon trang trí.

Không trả lời chung chung rằng bạn đã đọc và hiểu.

Tôi cần nhìn thấy bạn thực sự hiểu những gì nhóm đã làm và những gì PA6 yêu cầu.

Hãy trình bày theo cấu trúc sau.

# 1. Xác nhận phạm vi tài liệu đã nghiên cứu

Lập bảng gồm:

- Tên tài liệu.
- Vai trò của tài liệu.
- Những nội dung đã kiểm tra.
- Mức độ truy cập được.
- Những giới hạn nếu có.

Xác nhận riêng việc có đọc được thư mục .git trong từng bài nộp hay không.

# 2. Tổng quan dự án ClubFlow

Giải thích:

- Bài toán.
- Các vai trò.
- Phạm vi.
- Luồng nghiệp vụ chính.
- Các trạng thái quan trọng.
- Những giới hạn của sản phẩm.
- Những quy tắc nghiệp vụ đặc biệt.

# 3. Quá trình phát triển từ PA2 đến PA5

Lập bảng so sánh:

| Milestone | Mục tiêu | Công nghệ | Những gì nhóm đã làm | Minh chứng | Hạn chế |

Phân tích sự kế thừa giữa từng phiên bản.

Chỉ rõ những thành phần nào thuộc prototype cũ, mock cũ và hệ thống thật hiện tại.

# 4. Phân tích feedback PA2 và PA3

Với mỗi milestone:

- Điểm nhóm tự chấm.
- Điểm giảng viên chấm.
- Honesty Adjustment.
- Điểm mạnh.
- Điểm yếu.
- Nguyên nhân mất điểm.
- Minh chứng trong source code.
- Những vấn đề đã được khắc phục.
- Những vấn đề còn tồn tại hoặc cần xác minh.
- Bài học áp dụng cho PA6.

Sau đó tổng hợp cách giảng viên thực hiện việc chấm điểm dựa trên hai email thực tế.

Phân biệt rõ giữa điều giảng viên đã xác nhận và suy luận của bạn.

# 5. Kiến trúc và hiện trạng hệ thống PA5

Trình bày:

- Frontend.
- Backend.
- Database.
- API.
- Authentication.
- Authorization.
- Business logic.
- Data flow.
- Testing.
- CI/CD.
- Development harness.
- Seed data.
- Demo configuration.

Giải thích trách nhiệm của các module quan trọng và cách chúng phối hợp.

Có thể sử dụng sơ đồ Mermaid nếu cần để giải thích kiến trúc.

# 6. Phân tích đầy đủ yêu cầu PA6

Tổng hợp:

- Deadline.
- Deliverables.
- Hình thức nộp.
- Quy định tên file.
- Yêu cầu slide.
- Yêu cầu video.
- Self Assessment.
- Self-assessment Form.
- Demo trực tiếp.
- Individual Oral.
- Quy định Git.
- Cách tính điểm.
- Honesty Adjustment.
- Các trường hợp gặp sự cố khi demo.
- Những thay đổi so với rubric cũ.

# 7. Đối chiếu 11 chức năng F1–F11 với PA5

Lập bảng theo cấu trúc:

| ID | Chức năng | Điểm tối đa | Yêu cầu bắt buộc | Frontend liên quan | Backend liên quan | Test/Evidence hiện có | Trạng thái sơ bộ | Nội dung cần xác minh |

Sử dụng các trạng thái phân tích phù hợp, ví dụ:

- Có implementation và có minh chứng kiểm thử đã lưu.
- Có implementation nhưng chưa đủ minh chứng.
- Có dấu hiệu thiếu một phần.
- Có khả năng không phù hợp với PA6.
- Chưa tìm thấy implementation.
- Chưa đủ dữ liệu để kết luận.
- Cần kiểm thử động.

Không kết luận một chức năng đạt Full chỉ vì tìm thấy source code tương ứng.

Chưa chấm điểm thực tế.

# 8. Đối chiếu 14 tiêu chí LLM Workflow

Lập bảng:

| ID | Yêu cầu | Điểm tối đa | Minh chứng hiện có | Commit/File/Entry liên quan | Hạn chế | Mức độ có thể kiểm chứng |

Phân tích đầy đủ:

- W1.1 đến W1.5.
- W2.1 đến W2.3.
- W3.1 đến W3.3.
- W4.1 đến W4.3.

Nếu có những trường hợp thực tế có tiềm năng sử dụng trong PA6 thì chỉ ra cụ thể commit, file và nội dung tương ứng.

Không tự tạo minh chứng mới.

Không tự chấm điểm.

# 9. Đối chiếu bộ dữ liệu và main flow hiện tại với PA6

Phân tích:

- Dữ liệu nào hiện đang được seed.
- Tài khoản nào tồn tại.
- Trạng thái chiến dịch ban đầu.
- Những hồ sơ đã tồn tại.
- Khả năng tạo hai hồ sơ mới.
- Điều kiện chuyển trạng thái.
- Cơ chế đóng nhận đơn.
- Cơ chế tạo và giải quyết Conflict.
- Cơ chế Confirm Schedule.
- Cơ chế thời gian cho Assessment.
- Cơ chế công bố kết quả.
- Những điểm có khả năng làm gián đoạn luồng demo.

Chỉ phân tích hiện trạng.

Chưa sửa hoặc đề xuất code cụ thể.

# 10. Những rủi ro cần ghi nhớ cho PA6

Phân loại các vấn đề đã phát hiện theo:

- Rủi ro chức năng.
- Rủi ro tích hợp.
- Rủi ro nghiệp vụ.
- Rủi ro phân quyền.
- Rủi ro dữ liệu demo.
- Rủi ro kiểm thử.
- Rủi ro Git history.
- Rủi ro AI-LOG.
- Rủi ro LLM Workflow.
- Rủi ro tự đánh giá.
- Rủi ro vấn đáp cá nhân.

Có thể sử dụng mức độ High, Medium, Low để phản ánh mức độ cần quan tâm.

Giải thích căn cứ của từng nhận định.

Chưa phân công người xử lý.
Chưa lên kế hoạch triển khai chi tiết.

# 11. Kết luận hiểu biết hiện tại

Cuối cùng hãy tóm tắt lại:

- Nhóm đang có những gì sau PA5.
- PA6 thực sự yêu cầu điều gì.
- Sự khác biệt giữa việc hoàn thành sản phẩm và việc chứng minh sản phẩm hoàn thành.
- Những bài học quan trọng nhất từ PA2, PA3.
- Những điểm đặc biệt cần ghi nhớ khi chúng ta tiếp tục làm việc.
- Những thông tin nào bạn chưa thể xác minh và cần được kiểm tra ở giai đoạn sau.

Không cần lặp lại toàn bộ nội dung ở các phần trước.

==================================================
14. YÊU CẦU CUỐI CÙNG
==================================================

Hãy dành đủ thời gian để đọc và đối chiếu tài liệu.

Tôi ưu tiên độ chính xác, khả năng kiểm chứng và mức độ hiểu dự án hơn tốc độ phản hồi.

Không đưa ra những nhận xét chung chung chỉ dựa trên tên file hoặc nội dung báo cáo.

Với các nhận định kỹ thuật quan trọng, ưu tiên dẫn kèm:

- Đường dẫn file tương đối trong repository.
- Tên function hoặc component.
- Số dòng nếu xác định được chính xác.
- Commit hash.
- Test case.
- AI-LOG entry.
- Verification evidence.

Nếu không chắc chắn, hãy nói rõ mức độ chưa chắc chắn.

Nếu chưa chạy hệ thống, phải ghi rõ đây là kết quả phân tích tĩnh và kiểm tra minh chứng có sẵn.

Không được trình bày kết quả kiểm thử cũ như kết quả vừa thực hiện.

Không mặc định các con số tự chấm của nhóm là điểm đã được xác nhận.

Không suy diễn các yêu cầu ngoài rubric.

Không thay đổi bất kỳ nội dung nào trong source code.

Tôi sẽ sử dụng chính cuộc hội thoại này để tiếp tục làm việc với bạn trong các phase sau. Vì vậy, hãy duy trì một bản tóm tắt bối cảnh chính xác về dự án, các yêu cầu, những kết luận đã được kiểm chứng và những vấn đề còn cần xác minh để các bước sau có thể tiếp tục nhất quán.

Sau khi hoàn thành toàn bộ phân tích Phase 00, hãy DỪNG LẠI và chờ prompt tiếp theo của tôi.

Tuyệt đối chưa bắt đầu code, chưa phân chia công việc, chưa tạo tài liệu nộp bài và chưa tự chuyển sang giai đoạn tiếp theo.

---
## PA6 Request 02 — Authentication and Session Isolation Verification

Date: 27 December 2026
Tool: Claude
Baseline: fa82d68
Related AI-LOG entry: PA6-01

# CLUBFLOW PA6 – PHASE 01.1A
# AUTHENTICATION, ROLE ISOLATION AND SESSION REGRESSION TESTS

Chúng ta đã hoàn thành Phase 00 – Project Context and Requirement Analysis.

Tôi đã đọc toàn bộ kết quả phân tích của bạn và hiện tại sẽ bắt đầu giai đoạn hoàn thiện source code cho PA6.

Từ thời điểm này, chúng ta sẽ thực hiện từng phạm vi chức năng riêng biệt, kiểm tra từng thay đổi và lưu lại lịch sử phát triển theo từng giai đoạn.

Không thực hiện toàn bộ PA6 trong một lần.

Không tự động chuyển sang nhiệm vụ tiếp theo khi chưa có yêu cầu.

Nhiệm vụ hiện tại là Phase 01.1A – Kiểm tra Authentication, Role Isolation, Session Persistence và xây dựng regression tests tương ứng cho F2.

Đây là một nhiệm vụ có thực hiện code ở phạm vi kiểm thử.

Bạn được phép tạo những test mới cần thiết trong phạm vi được xác định bên dưới.

Chưa sửa implementation của ứng dụng trong lần này.

==================================================
1. BASELINE CỦA NHIỆM VỤ
==================================================

Sử dụng phiên bản ClubFlow PA5 mà bạn đã nghiên cứu trong Phase 00 làm baseline.

File ZIP:

24127295-24127431-24127455_93(1).zip

Commit cuối dự kiến:

fa82d68

Trước khi thực hiện:

1. Xác nhận bạn vẫn còn truy cập được source code đầy đủ của PA5.
2. Xác định thư mục gốc của repository.
3. Kiểm tra lịch sử Git hiện tại.
4. Xác định HEAD thực tế.
5. Kiểm tra working tree.
6. Đọc lại AGENTS.md.
7. Đọc các quy định liên quan trong HARNESS.md.
8. Đọc hướng dẫn kỹ thuật liên quan trong BACKEND.md và FRONTEND.md.
9. Xác định các test đã tồn tại liên quan đến Authentication và Session.
10. Xác định các yêu cầu liên quan trong rubric PA6.

Có thể sử dụng các lệnh chỉ đọc:

git log -1 --oneline

git status --short

git branch --show-current

git rev-parse HEAD

Nếu HEAD khác fa82d68, hãy xác định nguyên nhân trước khi sử dụng.

Không reset hoặc checkout đè lên những thay đổi đang có.

Nếu bạn đang làm việc trên một bản sao được giải nén trong môi trường riêng, hãy nói rõ điều này.

Không được giả định rằng những thay đổi trong môi trường của bạn đã được đồng bộ về repository trên máy của tôi.

Nếu không còn source code từ Phase 00, hãy thông báo đúng file cần gửi lại.

Không tự xây dựng lại dự án từ trí nhớ.

==================================================
2. MỤC TIÊU CỦA PHASE 01.1A
==================================================

PA6 yêu cầu F2 – Sign-in and Roles với trọng số 6 điểm.

Các yêu cầu chính:

- Có tài khoản sử dụng cho ba vai trò.
- Executive đăng nhập và truy cập đúng phạm vi.
- Applicant đăng nhập và truy cập đúng phạm vi.
- Interviewer đăng nhập và truy cập đúng phạm vi.
- Mỗi vai trò được điều hướng đến trang phù hợp.
- Protected routes được kiểm soát.
- Người chưa đăng nhập được chuyển đến trang Sign-in.
- Sau khi đăng nhập thành công có thể quay lại trang được yêu cầu nếu có quyền.
- Sign-out hoạt động chính xác.
- Dữ liệu và trạng thái hợp lệ vẫn hoạt động sau reload.
- Backend thực hiện kiểm tra Authentication và Authorization.

Trong Phase 00, bạn đã đưa ra nhận định rằng:

"Ba cửa sổ role trong cùng một browser profile sẽ ghi đè phiên đăng nhập của nhau."

Nguyên nhân được xác định sơ bộ là ứng dụng lưu session trong localStorage với một key chung:

clubflow.session

File có liên quan:

client/src/auth/session.js

Tuy nhiên, kết luận Phase 00 mới dựa trên phân tích tĩnh.

Trong Phase 01.1A, tôi muốn bạn chuyển nhận định này thành một kết quả có thể kiểm chứng bằng test thực tế.

Mục tiêu chính:

1. Hiểu đầy đủ cách hệ thống quản lý session hiện tại.
2. Xác định hành vi thực tế khi đăng nhập đồng thời nhiều tài khoản.
3. Kiểm tra việc reload trong từng cửa sổ.
4. Kiểm tra việc đăng xuất và ảnh hưởng giữa các cửa sổ.
5. Kiểm tra các chức năng Authentication có sẵn.
6. Tạo regression tests có thể chạy lại.
7. Ghi nhận những trường hợp thực sự thất bại.
8. Xác định nguyên nhân để chuẩn bị cho Phase 01.1B.

Chưa sửa lỗi ở giai đoạn này.

==================================================
3. PHÂN BIỆT YÊU CẦU CHÍNH THỨC VÀ CẢI TIẾN KỸ THUẬT
==================================================

Rubric yêu cầu mỗi role hoạt động trong cửa sổ đăng nhập riêng.

Rubric không ghi rõ rằng tất cả cửa sổ bắt buộc phải sử dụng cùng một browser profile hoặc cùng một localStorage.

Vì vậy, phải phân biệt:

A. Yêu cầu chính thức của PA6

Ba vai trò có thể hoạt động đồng thời trong các môi trường đăng nhập riêng biệt, đúng quyền và đúng dữ liệu.

B. Mục tiêu cải thiện chất lượng hệ thống của nhóm

Ba cửa sổ độc lập trong cùng browser profile có thể duy trì các session khác nhau một cách an toàn và nhất quán khi reload, nếu đây là phương án kỹ thuật phù hợp.

Không được tự kết luận rằng nhóm chắc chắn mất điểm F2 chỉ vì sử dụng browser contexts độc lập.

Hãy đánh giá chính xác mức độ rủi ro và lợi ích của việc cải thiện cơ chế session.

==================================================
4. NGHIÊN CỨU AUTHENTICATION HIỆN TẠI
==================================================

Trước khi viết test, hãy đọc và truy vết toàn bộ luồng Authentication trong source code.

Tìm các thành phần thực tế tương ứng với:

- Session storage.
- AuthContext.
- LoginPage.
- Sign-in form.
- Sign-out action.
- Protected route.
- RequireRole.
- Role configuration.
- API client.
- Bearer token handling.
- Session initialization.
- Session restoration after reload.
- Token expiration.
- Response handling cho 401 và 403.
- Backend authentication middleware.
- Backend authorization middleware.
- Signed-role validation.
- Database role verification.

Các thư mục cần xem xét:

client/src/auth/
client/src/pages/
client/src/components/
client/src/hooks/
client/src/
server/src/auth.js
server/src/app.js
server/src/resources.js
server/src/db/
server/test/
client/tests/

Xác định chính xác đường dẫn trong repository.

Không tự tạo giả định về tên file nếu chưa kiểm tra.

Hãy trả lời được những câu hỏi sau:

1. Session hiện tại lưu những trường dữ liệu nào?
2. Token được lưu ở đâu?
3. Khi reload, ứng dụng khôi phục session như thế nào?
4. Khi đăng nhập bằng tài khoản khác, dữ liệu cũ bị xử lý ra sao?
5. API client lấy token trực tiếp từ storage hay từ React state?
6. Khi storage thay đổi ở cửa sổ khác, React state có cập nhật không?
7. Khi nhấn Sign-out, ứng dụng xóa dữ liệu nào?
8. Điều gì xảy ra với các cửa sổ còn lại?
9. Có khả năng identity đang hiển thị khác với identity thực hiện API request hay không?
10. Khi role không hợp lệ, frontend và backend xử lý thế nào?
11. Những hành vi này có phù hợp với API Contract và quy tắc cũ không?
12. Những test hiện có đang kiểm chứng hành vi nghiệp vụ hay đang phụ thuộc trực tiếp vào implementation cụ thể của localStorage?

Hãy đặc biệt kiểm tra sự nhất quán giữa:

- Identity hiển thị trên giao diện.
- Identity được lưu trong React state.
- Identity được khôi phục sau reload.
- Identity được Backend xác nhận khi thực hiện request.

Không in token đầy đủ, mật khẩu, JWT secret hoặc thông tin xác thực nhạy cảm vào log.

==================================================
5. KIỂM TRA NHỮNG TEST HIỆN CÓ
==================================================

Có thông tin rằng một số test cũ đang kiểm tra trực tiếp localStorage.

Hãy kiểm tra ít nhất:

client/tests/browser/c3-c4-modes.mjs

client/tests/browser/c5-c7-modes.mjs

client/tests/browser/c5-identity.mjs

client/tests/browser/c8-c9-modes.mjs

client/tests/browser/c10-c11-modes.mjs

client/tests/browser/c10-c11-late-answers.mjs

client/tests/pa4/restart.mjs

Ngoài ra, tìm kiếm toàn repository những tham chiếu liên quan đến:

- localStorage.
- sessionStorage.
- clubflow.session.
- readSession.
- writeSession.
- clearSession.
- AuthContext.
- Authorization.
- Bearer.
- storage event.

Phân loại các tham chiếu tìm được:

1. Production source code.
2. Test code.
3. Mock implementation.
4. Documentation.
5. Generated build.
6. Historical verification evidence.

Với mỗi test liên quan, xác định:

- Mục tiêu ban đầu của test.
- Assertion đang được sử dụng.
- Test có phụ thuộc trực tiếp vào localStorage hay không.
- Nếu sau này thay đổi session implementation, test nào có nguy cơ bị ảnh hưởng.
- Assertion nào đang bảo vệ một hành vi quan trọng và phải được giữ nguyên.

TUYỆT ĐỐI KHÔNG sửa các test cũ trong Phase 01.1A.

Không thay đổi test cũ để chuẩn bị trước cho một implementation chưa được phê duyệt.

==================================================
6. PHẠM VI CODE ĐƯỢC PHÉP THỰC HIỆN
==================================================

Trong Phase 01.1A, bạn chỉ được phép bổ sung test mới và những thành phần hỗ trợ kiểm thử thực sự cần thiết.

Ưu tiên sử dụng cấu trúc test và các dependency đã có trong dự án.

File mới đề xuất:

client/tests/pa6/auth-session-isolation.mjs

Nếu cần có thể bổ sung:

client/tests/pa6/auth-session-helpers.mjs

Nếu repository đã có test utilities phù hợp, ưu tiên tái sử dụng.

Không tạo helper riêng khi không cần thiết.

Có thể bổ sung một file hướng dẫn chạy test ngắn trong thư mục test nếu cần để đảm bảo khả năng tái hiện.

Có thể lưu kết quả kiểm thử đã làm sạch vào thư mục độc lập, ví dụ:

docs/verification/pa6/phase01-1a-auth/

Phải phân biệt rõ kết quả kiểm thử mới và những log được kế thừa từ PA5.

Chưa chỉnh sửa:

- client/src/.
- client/dist/.
- server/src/.
- Các file test hiện có.
- Mock API.
- Database schema.
- Seed data.
- API Contract.
- AGENTS.md.
- HARNESS.md.
- GitHub Actions.
- package.json.
- package-lock.json.
- ESLint configuration.
- Prettier configuration.
- Các file báo cáo.

Không thêm dependency mới nếu chưa chứng minh được sự cần thiết.

Không thay đổi cấu trúc dự án chỉ để thuận tiện cho bài test này.

==================================================
7. YÊU CẦU KỸ THUẬT CỦA REGRESSION TEST
==================================================

Ưu tiên sử dụng Playwright và các công cụ kiểm thử đã có trong dự án.

Test phải có thể chạy lại trên máy của tôi.

Ưu tiên kiểm tra thông qua giao diện và hành vi người dùng thực tế.

Đối với những trường hợp liên quan đến phân quyền và identity, sử dụng API thật của dự án để xác minh khi môi trường cho phép.

Không sử dụng Mock API làm bằng chứng cho việc Backend thật hoạt động đúng.

Nếu cần sử dụng mock để cô lập hành vi lưu session của Frontend, phải phân biệt rõ kết quả đó với kết quả chạy real Backend.

Thiết kế các nhóm test sau.

--------------------------------------------------
GROUP A – EXISTING AUTHENTICATION BEHAVIOUR
--------------------------------------------------

AUTH-01 – Executive sign-in

- Mở ứng dụng.
- Đăng nhập bằng Executive.
- Kiểm tra role.
- Kiểm tra trang được điều hướng.
- Kiểm tra quyền truy cập hợp lệ.
- Reload.
- Kiểm tra identity sau reload.

AUTH-02 – Applicant sign-in

- Đăng nhập bằng Applicant.
- Kiểm tra role.
- Kiểm tra trang cá nhân.
- Reload.
- Kiểm tra identity sau reload.

AUTH-03 – Interviewer sign-in

- Đăng nhập bằng Interviewer.
- Kiểm tra role.
- Kiểm tra danh sách lịch được phân công.
- Reload.
- Kiểm tra identity sau reload.

AUTH-04 – Protected route redirect

- Khởi tạo session chưa đăng nhập.
- Truy cập một protected route.
- Kiểm tra chuyển đến Sign-in.
- Đăng nhập bằng role hợp lệ.
- Kiểm tra quay lại đúng route được yêu cầu.

AUTH-05 – Sign-out

- Đăng nhập.
- Mở một trang được bảo vệ.
- Sign-out.
- Reload hoặc truy cập lại route cũ.
- Kiểm tra không còn quyền truy cập dữ liệu được bảo vệ.

AUTH-06 – Role guard

- Sử dụng các tài khoản demo của dự án.
- Kiểm tra các trường hợp truy cập không đúng vai trò.
- Kiểm tra giao diện từ chối hoặc điều hướng phù hợp.
- Kiểm tra những test Backend có sẵn đang bảo vệ quy tắc tương ứng.
- Đảm bảo 403 không tự động làm mất session hợp lệ.

Ưu tiên tái sử dụng test hiện có nếu những trường hợp này đã được kiểm tra đầy đủ.

Không sao chép một test đã tồn tại chỉ để tăng số lượng test.

--------------------------------------------------
GROUP B – ISOLATED BROWSER CONTEXTS
--------------------------------------------------

AUTH-07 – Three independent browser contexts

Tạo ba browser contexts độc lập.

Context A:
Executive.

Context B:
Applicant.

Context C:
Interviewer.

Thực hiện:

1. Đăng nhập lần lượt ba tài khoản.
2. Xác nhận cả ba context hoạt động đúng.
3. Reload từng context.
4. Kiểm tra từng context vẫn giữ đúng identity.
5. Điều hướng giữa các trang được phép.
6. Xác nhận dữ liệu hiển thị đúng phạm vi.
7. Đăng xuất một context.
8. Kiểm tra hai context còn lại.

Mục đích:

Xác minh hệ thống hiện tại có đáp ứng được cách demo ba vai trò trong những môi trường trình duyệt độc lập hay không.

Đây là baseline quan trọng cho yêu cầu chính thức của PA6.

--------------------------------------------------
GROUP C – SHARED BROWSER CONTEXT
--------------------------------------------------

AUTH-08 – Three pages sharing one browser context

Sử dụng một browser context duy nhất.

Khởi tạo ba page độc lập trong cùng context.

Không tạo ba context khác nhau cho bài kiểm tra này.

Các page cần cùng origin và cùng application instance.

Page A:
Executive.

Page B:
Applicant.

Page C:
Interviewer.

Khởi tạo các trang độc lập, tránh việc cơ chế mở cửa sổ tự sao chép session làm sai lệch kết quả.

Thực hiện:

1. Mở ba trang đăng nhập khi chưa có session nếu cần.
2. Đăng nhập Executive ở Page A.
3. Xác nhận Page A đang là Executive.
4. Đăng nhập Applicant ở Page B bằng thao tác hợp lệ trên giao diện.
5. Xác nhận Page B đang là Applicant.
6. Kiểm tra trạng thái hiện tại của Page A.
7. Đăng nhập Interviewer ở Page C.
8. Kiểm tra identity của cả ba page.
9. Kiểm tra từng page tiếp tục gọi API với đúng identity.
10. Reload Page A.
11. Kiểm tra Page A có còn là Executive.
12. Reload Page B.
13. Kiểm tra Page B có còn là Applicant.
14. Reload Page C.
15. Kiểm tra Page C có còn là Interviewer.

Nếu hệ thống ngăn việc đăng nhập nhiều tài khoản trong cùng context ngay từ bước đầu, hãy ghi nhận chính xác hành vi đó.

Không dùng việc ghi trực tiếp token vào storage để giả lập đăng nhập thành công.

Không sử dụng việc chỉnh sửa database để ép trạng thái mong muốn.

Phải ghi nhận rõ hành vi trước và sau reload.

--------------------------------------------------
AUTH-09 – Sign-out isolation
--------------------------------------------------

Trong cùng browser context:

- Đăng nhập các tài khoản riêng trên các trang.
- Sign-out tại một trang.
- Kiểm tra identity của các trang còn lại.
- Thực hiện reload các trang còn lại.
- Kiểm tra các session còn lại có bị mất hoặc thay đổi hay không.

Phân biệt:

- Hành vi hiện tại của ứng dụng.
- Hành vi mong muốn khi hỗ trợ session độc lập theo cửa sổ.

--------------------------------------------------
AUTH-10 – Identity consistency
--------------------------------------------------

Kiểm tra xem có trường hợp nào:

- Giao diện hiển thị Executive.
- React state vẫn giữ Executive.
- Nhưng request được gửi dưới tài khoản Applicant hoặc Interviewer.

Hoặc trường hợp ngược lại.

Sử dụng thao tác đọc dữ liệu phù hợp với từng role để xác minh.

Ưu tiên các request chỉ đọc thuộc luồng sử dụng bình thường.

Không tạo dữ liệu nghiệp vụ không cần thiết.

Không in Bearer token hoặc thông tin nhạy cảm trong báo cáo kiểm thử.

--------------------------------------------------
AUTH-11 – Repeated reload and navigation
--------------------------------------------------

- Reload nhiều lần từng page.
- Điều hướng sang những trang khác trong phạm vi quyền.
- Kiểm tra session không bị biến đổi ngoài dự kiến.
- Kiểm tra không tự động nhảy sang dashboard của role khác.
- Kiểm tra lỗi 401, 403 nếu xuất hiện trong quá trình thực hiện.

Chỉ bổ sung trường hợp có giá trị kiểm thử thực tế.

Tránh tạo các test trùng lặp.

==================================================
8. NGUYÊN TẮC THIẾT KẾ TEST
==================================================

Các test mới cần:

- Có tên rõ ràng.
- Có điều kiện ban đầu rõ ràng.
- Có expected result cụ thể.
- Có assertion thực sự.
- Có thông báo lỗi giúp xác định nguyên nhân.
- Có thể chạy lại độc lập.
- Có cleanup phù hợp.
- Không phụ thuộc vào thứ tự chạy giữa các test nếu không cần thiết.
- Không sử dụng thời gian chờ cố định quá mức.
- Ưu tiên wait cho trạng thái ứng dụng hoặc response tương ứng.
- Không sử dụng dữ liệu sinh viên thật.
- Không lưu mật khẩu hoặc token trong kết quả.
- Không bỏ qua trường hợp thất bại.
- Không biến lỗi thực tế thành warning để tạo kết quả pass.

Tách rõ:

1. Test chứng minh yêu cầu chính thức của PA6.
2. Regression test cho khả năng duy trì nhiều phiên trong cùng browser context.
3. Diagnostic information phục vụ tìm nguyên nhân.

Đối với mục tiêu session độc lập, assertion cần dựa trên hành vi mong muốn mà người dùng quan sát được.

Không khóa cứng rằng implementation tương lai bắt buộc phải sử dụng sessionStorage.

Không viết test chỉ kiểm tra một dòng code có tồn tại hay không.

Không ép buộc tất cả test phải thất bại.

Nếu test hiện tại đã pass, ghi nhận đúng kết quả pass.

Nếu phát hiện lỗi, giữ nguyên regression test và kết quả thất bại thực tế để chuẩn bị cho bước sửa tiếp theo.

Một lỗi môi trường như thiếu dependency, thiếu browser hoặc PostgreSQL chưa chạy không được xem là RED test chứng minh lỗi của sản phẩm.

==================================================
9. YÊU CẦU VỀ MÔI TRƯỜNG KIỂM THỬ
==================================================

Nếu môi trường của bạn hỗ trợ:

- Sử dụng Node.js phù hợp với repository.
- Sử dụng dependency theo lockfile hiện tại.
- Sử dụng PostgreSQL và Backend thật của dự án.
- Sử dụng Playwright hiện có.
- Kiểm tra ứng dụng thông qua giao diện thật.
- Chỉ sử dụng database kiểm thử độc lập, có thể xóa an toàn.
- Không kết nối vào database đang sử dụng thực tế của nhóm.
- Không reset database chưa được xác nhận là database thử nghiệm.

Xác nhận Frontend đang gọi API nào trước khi kết luận kết quả.

Nếu môi trường hiện tại không chạy được PostgreSQL, Playwright hoặc Backend thật:

1. Vẫn đọc và phân tích đầy đủ source code.
2. Vẫn xây dựng regression test có thể chạy trên máy của tôi.
3. Thực hiện những kiểm tra tĩnh có thể thực hiện.
4. Trả về lệnh chạy chính xác để tôi thực hiện trên máy.
5. Nêu rõ điều kiện cần thiết trước khi chạy.
6. Nêu rõ cách xác định test đã thực sự tái hiện được lỗi.
7. Đánh dấu kết quả chưa chạy là NOT RUN.

Không được tự tạo kết quả test dựa trên suy luận.

Không được ghi PASS hoặc FAIL cho một test chưa được chạy.

==================================================
10. KIỂM TRA TÍNH TƯƠNG THÍCH TRƯỚC KHI SỬA LỖI
==================================================

Sau khi hoàn thành test, hãy phân tích sơ bộ các hướng xử lý cho Phase 01.1B.

Có thể xem xét:

- Giữ nguyên cơ chế hiện tại và sử dụng browser contexts độc lập cho buổi demo.
- Session storage theo từng tab hoặc cửa sổ.
- Những thay đổi tối thiểu khác phù hợp với kiến trúc hiện tại.

Với mỗi phương án, đánh giá:

- Khả năng giữ session sau reload.
- Khả năng hoạt động đồng thời ba vai trò.
- Sign-out behaviour.
- Tính nhất quán giữa React state và API identity.
- Ảnh hưởng đến những test cũ.
- Ảnh hưởng đến PA3 và PA4 regression checks.
- Phạm vi file cần chỉnh sửa.
- Khả năng phát sinh lỗi mới.
- Mức độ cần thiết đối với rubric PA6.

Chỉ phân tích và đưa ra đề xuất.

Chưa triển khai bất kỳ phương án nào.

Nếu cho rằng việc thay đổi implementation có thể gây rủi ro lớn hơn lợi ích, hãy nói rõ.

Không cố tìm lý do để sửa một chức năng đang hoạt động đúng.

==================================================
11. YÊU CẦU LIÊN QUAN ĐẾN GIT VÀ MINH CHỨNG
==================================================

Tôi muốn tách riêng regression test khỏi phần sửa lỗi.

Vì vậy, trạng thái cuối cùng của Phase 01.1A phải cho phép tôi xem xét và commit riêng những thay đổi thuộc phạm vi kiểm thử.

Bạn KHÔNG được:

- git add.
- git commit.
- git push.
- git merge.
- git tag.
- git reset.
- git rebase.
- git commit --amend.
- Thay đổi Git author.
- Thay đổi Git configuration.
- Thay đổi lịch sử cũ.

Hãy kiểm tra trạng thái cuối bằng các lệnh chỉ đọc phù hợp.

Cần liệt kê cả file mới chưa được Git theo dõi vì git diff thông thường có thể không hiển thị những file này.

Trả về:

- HEAD trước khi bắt đầu nhiệm vụ.
- Danh sách file mới.
- Danh sách file bị thay đổi.
- Phạm vi khác biệt.
- Những file không được phép thay đổi và xác nhận tình trạng của chúng.
- Những test đã chạy.
- Kết quả thực tế.
- Những test chưa chạy.
- Những lỗi đã tái hiện.
- Một commit message đề xuất bằng tiếng Anh.

Commit message dự kiến nếu phù hợp:

test(auth): cover concurrent role sessions and reload behaviour

Không tự commit.

Không thêm tên thành viên hoặc MSSV vào source code.

Không tự xác định người thực hiện thông qua tài liệu phân công cũ.

==================================================
12. GHI NHẬN THÔNG TIN PHỤC VỤ AI-LOG SAU NÀY
==================================================

Trong lần này, tôi sẽ quản lý việc tích hợp brief.md và AI-LOG.md riêng sau khi kiểm tra kết quả thực tế.

Bạn cần cung cấp đầy đủ thông tin để tôi có thể ghi nhận nhiệm vụ ngay sau khi hoàn thành.

Trong phản hồi cuối, bổ sung mục:

"AI workflow evidence – Phase 01.1A"

Bao gồm:

- Task objective.
- Tool used.
- Baseline commit.
- Request reference.
- Files inspected.
- Files created.
- Files modified.
- Technical decisions.
- Checks performed.
- Actual results.
- Failed cases.
- Known limitations.
- Suggested changes requiring human approval.
- Pending verification.

Không tự ghi rằng con người đã chấp nhận hoặc từ chối một thay đổi nếu tôi chưa thực sự quyết định.

Không tự điền commit hash cho commit chưa tồn tại.

Không tự tạo nội dung Tool: none.

Không tự ghi nhận một lỗi là do AI gây ra nếu chưa có bằng chứng lịch sử.

Nếu chưa có quyết định của con người thì ghi Pending human review.

Những nội dung này phải phản ánh chính xác những gì đã diễn ra trong nhiệm vụ này.

==================================================
13. HÌNH THỨC BÀN GIAO SOURCE CODE
==================================================

Nếu bạn đang làm việc trong môi trường có thể tạo file:

Hãy trả về một file ZIP chỉ chứa những file mới hoặc file thực sự thay đổi trong Phase 01.1A.

Tên file đề xuất:

ClubFlow_PA6_Phase01_1A_Auth_Tests.zip

Bên trong ZIP phải giữ nguyên cấu trúc đường dẫn tính từ repository root.

Ví dụ:

client/tests/pa6/auth-session-isolation.mjs

Không tạo thêm một lớp thư mục ClubFlow lồng bên trong nếu không cần thiết.

Không đóng gói:

- .git/
- node_modules/
- .env
- Database credentials.
- JWT secrets.
- Browser profiles.
- Token.
- Temporary caches.
- Generated artifacts không liên quan.
- Toàn bộ source code cũ không thay đổi.

Nếu có kết quả test thực tế đã được làm sạch, có thể đưa vào đúng thư mục verification tương ứng.

Nếu làm việc trực tiếp trong repository của tôi thì không cần tạo lại toàn bộ repository dưới dạng ZIP.

Nếu không thể tạo ZIP, hãy cung cấp đầy đủ nội dung những file mới và đường dẫn tương ứng để tôi có thể tích hợp.

==================================================
14. CẤU TRÚC PHẢN HỒI CUỐI CÙNG
==================================================

Trả lời bằng tiếng Việt.

Source code, test names, comments và commit message sử dụng tiếng Anh, phù hợp với quy ước hiện tại của dự án.

Không sử dụng emoji hoặc icon trang trí.

Trình bày theo cấu trúc sau:

1. Baseline verification

- Repository.
- HEAD.
- Working tree.
- Môi trường thực hiện.

2. Authentication architecture

- Cách đăng nhập.
- Cách lưu session.
- Cách khôi phục session.
- Cách API sử dụng token.
- Cách đăng xuất.
- Các điểm có nguy cơ không nhất quán.

3. Existing test coverage

Lập bảng:

| Test file | Existing coverage | Storage dependency | Potential impact |

4. New regression tests

Lập bảng:

| Test ID | Scenario | Expected behaviour | Actual result | Status |

Status được phép sử dụng:

- PASS.
- FAIL.
- NOT RUN.
- BLOCKED.

5. Confirmed findings

Phân biệt:

- Lỗi đã thực sự tái hiện.
- Hành vi đúng đã được xác nhận.
- Nhận định từ phân tích tĩnh.
- Những vấn đề chưa thể xác minh.

6. Files changed

Liệt kê đầy đủ các đường dẫn file và giải thích ngắn gọn mục đích từng file.

7. Test execution instructions

Cung cấp các lệnh Terminal chính xác, theo đúng thứ tự để có thể chạy trên máy macOS của tôi.

8. Compatibility assessment

Phân tích ảnh hưởng của các phương án quản lý session đến test cũ và hệ thống hiện tại.

9. Proposed next change

Đề xuất nội dung tối thiểu cần thực hiện trong Phase 01.1B nếu có đủ căn cứ.

10. AI workflow evidence – Phase 01.1A.

11. Delivery

- File ZIP hoặc các file đã tạo.
- Commit message đề xuất.
- Những bước còn cần tôi xác nhận trước khi commit.

==================================================
15. ĐIỀU KIỆN HOÀN THÀNH PHASE 01.1A
==================================================

Phase 01.1A được xem là hoàn thành phạm vi phát triển test khi:

- Đã đọc và hiểu Authentication implementation hiện tại.
- Đã xác định những test có liên quan.
- Đã tạo regression tests có giá trị thực tế.
- Đã phân biệt các browser context độc lập và một browser context có nhiều page.
- Test có assertion dựa trên hành vi.
- Có hướng dẫn chạy lại.
- Có ghi nhận trung thực những gì đã chạy và chưa chạy.
- Không làm thay đổi production source code.
- Không chỉnh sửa test cũ.
- Không làm suy yếu bất kỳ quy tắc kiểm thử nào.
- Không tự commit hoặc push.
- Có thể xem xét riêng phần thay đổi kiểm thử trước khi thực hiện phần sửa lỗi.

Việc xác nhận lỗi thực tế chỉ được xem là hoàn thành khi regression test đã chạy thành công về mặt môi trường và cho kết quả chứng minh hành vi tương ứng.

Nếu môi trường của bạn không thể chạy test, hãy bàn giao phần test và đánh dấu bước xác minh động còn pending.

Sau khi hoàn thành Phase 01.1A, DỪNG LẠI.

Không tự chuyển sang Phase 01.1B.

Không sửa lỗi ngay cả khi đã tìm thấy nguyên nhân.

Tôi cần kiểm tra phần test, kết quả và phạm vi thay đổi trước khi thực hiện commit và giao nhiệm vụ tiếp theo.


---
## PA6 Request 03 — Phase 01, F1–F4

Tool: Claude
Baseline: 197cd29
Related AI-LOG entry: PA6-02

# CLUBFLOW PA6 – IMPLEMENTATION PHASE 01
# COMPLETE F1–F4, CAMPAIGN MANAGEMENT, INTERVIEW SETUP,
# PA6 DEMO ENVIRONMENT AND INTEGRATION VERIFICATION

Chúng ta đã hoàn thành hai nhiệm vụ trước:

1. Phase 00 – Project Context and Requirement Analysis.
2. Phase 01.1A – Authentication and Session Isolation Verification.

Tôi đã trực tiếp tích hợp kết quả Phase 01.1A vào repository trên máy của mình, chạy lại các bài kiểm thử bằng macOS và PostgreSQL 17, cập nhật AI-LOG.md, brief.md, commit và push lên GitHub.

Bây giờ tôi muốn bạn thực hiện toàn bộ phần còn lại của nhóm chức năng F1–F4, cùng với việc chuẩn bị môi trường dữ liệu phục vụ PA6.

Đây là một nhiệm vụ IMPLEMENTATION hoàn chỉnh.

Bạn được phép đọc, phân tích, viết code, sửa lỗi, tạo test, chạy test, build ứng dụng, kiểm tra lại kết quả và bàn giao những thay đổi cần thiết trong phạm vi được giao.

Tôi muốn tối ưu số lần trao đổi vì mỗi lần xử lý mất nhiều thời gian.

Vì vậy, hãy cố gắng hoàn thành tất cả những công việc có thể thực hiện một cách chính xác trong cùng một lượt.

Không dừng lại sau khi chỉ phân tích và đưa ra kế hoạch.

Không chỉ mô tả cách sửa khi bạn có thể trực tiếp thực hiện.

Không yêu cầu tôi gửi thêm prompt sau mỗi chức năng nhỏ.

Hãy tự kiểm tra kết quả, xử lý những lỗi nằm trong phạm vi được phép và tiếp tục cho đến khi hoàn thành nhiệm vụ.

Tuy nhiên, không được tự ý vượt qua những giới hạn về dữ liệu, lịch sử Git, business rules và human approval được quy định bên dưới.

==================================================
1. CURRENT BASELINE
==================================================

Tôi gửi kèm phiên bản source code mới nhất:

ClubFlow_PA6_Baseline_197cd29.zip

Đây là baseline chính thức cho nhiệm vụ hiện tại.

Repository:
ClubFlow

Branch:
pa6/final

Expected HEAD:

197cd295de320feefdbc87353bfe1105f1927f8a

Previous PA6 commit:

9cd1bdc7a3f31861241d286ff1c51537c15845c1

PA5 baseline:

fa82d68dabccb2fb5a8767dc9a189c35074b436b

Hai commit PA6 hiện có:

1. 9cd1bdc
   test(auth): verify role isolation and concurrent session behaviour
2. 197cd29
   docs(brief): correct the duplicated PA6 request and restore the original context analysis prompt

Cả hai commit đã được push lên branch pa6/final và GitHub Actions đều thành công.

Nguồn thông tin cần tiếp tục sử dụng:

- ClubFlow Final Project Brief.
- PA6 Final Demo and Individual Oral Rubric.
- PA6 Self Assessment Template.
- Classroom Assignment.
- Feedback chính thức của PA2 và PA3.
- Kết quả phân tích Phase 00.
- Kết quả Phase 01.1A.
- Source code của baseline mới nhất.

Ưu tiên source code ở commit 197cd29 cho mọi quyết định triển khai.

Không lấy bản PA5 cũ để ghi đè phiên bản hiện tại.

Không làm mất những file mới thuộc Phase 01.1A.

Trước khi thay đổi code, hãy kiểm tra:

git rev-parse HEAD
git status --short
git branch --show-current
git log -5 --oneline

Đọc lại các tài liệu cần thiết:

- AGENTS.md
- HARNESS.md
- BACKEND.md
- FRONTEND.md
- docs/harness/PA4-engineering-rules.md
- docs/api/
- AI-LOG.md
- docs/verification/pa6/
- client/tests/pa6/

Xác nhận baseline và xác định các giới hạn trước khi thực hiện.

Nếu bản sao thiếu dữ liệu Git nhưng source code vẫn đầy đủ, hãy nói rõ giới hạn đó và tiếp tục những công việc có thể thực hiện an toàn.

Không tự tạo lịch sử Git để thay thế.

==================================================
2. KẾT QUẢ PHASE 01.1A ĐÃ ĐƯỢC XÁC NHẬN
==================================================

Tôi đã trực tiếp chạy lại regression tests trên máy MacBook.

Môi trường:

- macOS.
- Node.js 22.24.0.
- PostgreSQL 17 chạy trong Docker.
- Real Express backend.
- Chromium/Playwright.

Kết quả:

Official authentication: 8 passed, 0 failed.
Shared sessions: 3 passed, 3 failed.
Prettier: passed.
ESLint: passed.
Client slot checks: 13 passed.
Client setup checks: 11 passed.
Backend tests: 49 passed.
Browser regression: 22 passed and 7 passed.

Ba trường hợp thất bại:

- AUTH-08b.
- AUTH-09b.
- AUTH-11b.

Nguyên nhân đã được xác nhận:

Các cửa sổ trong cùng một browser context chia sẻ một localStorage key.
Sau reload, session có thể trở thành session đăng nhập sau cùng hoặc bị mất khi cửa sổ khác đăng xuất.

Đây là hạn chế đã biết của hệ thống.

Quyết định kỹ thuật cho nhiệm vụ hiện tại:

- Giữ nguyên Authentication implementation hiện tại.
- Sử dụng ba browser contexts hoặc browser profiles độc lập khi kiểm thử và demo.
- Giữ nguyên ba regression tests đang phản ánh hạn chế shared context.
- Không sửa session.js để làm cho 14/14 test đều pass.
- Không chuyển sang sessionStorage trong nhiệm vụ này.
- Không xóa hoặc làm yếu các assertion hiện tại.
- Không coi shared-context isolation là yêu cầu bắt buộc của rubric nếu rubric không quy định như vậy.

Chỉ thay đổi Authentication khi phát hiện một lỗi khác thực sự vi phạm F2, có bằng chứng và không liên quan đến quyết định giữ nguyên storage phía trên.

==================================================
3. MỤC TIÊU TỔNG THỂ
==================================================

Hoàn thiện nhóm chức năng sau:

F1. Published Campaign Page – 3 points.
F2. Sign-in and Roles – 6 points.
F3. Create and Publish a Campaign – 6 points.
F4. Interview Setup – 4 points.

Tổng trọng số: 19/60 điểm Final Build.

Ngoài ra:

- Chuẩn bị PA6 Demo Seed riêng.
- Kiểm tra hệ thống thời gian phục vụ demo.
- Đảm bảo dữ liệu tương thích với F5–F11.
- Kiểm tra database persistence.
- Kiểm tra lỗi nghiệp vụ ở cả Frontend và Backend.
- Kiểm tra tích hợp.
- Kiểm tra dependency warnings.
- Chạy regression tests.
- Build lại production artifacts nếu cần.
- Lưu verification evidence.
- Đóng gói kết quả thành những thay đổi có thể kiểm tra độc lập.

Mục tiêu của tôi là nâng chất lượng và độ ổn định của hệ thống thực tế.

Không bổ sung chức năng không thuộc yêu cầu của ClubFlow.

Không thay đổi thiết kế hiện tại một cách không cần thiết.

Không viết lại toàn bộ module khi có thể xử lý bằng một thay đổi nhỏ, rõ ràng và kiểm chứng được.

==================================================
4. NGUYÊN TẮC THỰC HIỆN TRONG MỘT LƯỢT
==================================================

Thực hiện công việc theo các checkpoint nội bộ sau:

A. Baseline inspection.
B. Existing behaviour verification.
C. Regression test development.
D. Campaign implementation and corrections.
E. Interview setup implementation and corrections.
F. PA6 demonstration seed and environment.
G. Real backend integration verification.
H. Dependency assessment.
I. Final regression and production build.
J. Delivery and evidence.

Bạn có thể tự tổ chức trình tự chi tiết dựa trên dependency thực tế.

Không cần dừng lại xin xác nhận giữa những checkpoint này nếu công việc vẫn nằm trong phạm vi được phép.

Nếu phát hiện một blocker:

- Xác định nguyên nhân.
- Thử phương án phù hợp khác.
- Tiếp tục những công việc độc lập còn lại.
- Ghi rõ phần nào chưa hoàn thành và lý do.

Nếu một chức năng đã hoạt động đúng:

- Giữ nguyên implementation.
- Xác minh bằng test phù hợp.
- Không tạo thay đổi hình thức chỉ để có thêm commit.
- Không refactor ngoài phạm vi.

Nếu phát hiện lỗi có thể sửa trong phạm vi:

- Viết hoặc bổ sung regression test phù hợp trước.
- Xác nhận lỗi nếu môi trường cho phép.
- Lưu lại trạng thái và kết quả trước khi sửa.
- Thực hiện thay đổi tối thiểu.
- Chạy lại test.
- Kiểm tra những chức năng liên quan.

Không đưa ra kết luận PASS nếu chưa chạy và đọc kết quả.

Thực hiện trên bản sao nghiên cứu độc lập, không thao tác trực tiếp với repository remote của nhóm.

==================================================
5. F1 – PUBLISHED CAMPAIGN PAGE
==================================================

Đọc kỹ yêu cầu F1 trong rubric.

Kiểm tra các component và module liên quan, bao gồm CampaignPage.jsx và những file thực tế mà nó sử dụng.

5.1. Public access

Xác minh:

- Visitor không cần đăng nhập vẫn truy cập được chiến dịch đã công bố.
- Visitor không xem được thông tin quản trị.
- Không hiển thị dữ liệu nhạy cảm.
- Không hiển thị thông tin nội bộ hoặc cấu hình chưa publish.
- API public chỉ trả dữ liệu được phép công khai.

5.2. Campaign information

Trang chiến dịch phải hiển thị chính xác:

- Campaign name.
- Club information theo phạm vi dự án.
- Description.
- Opening date.
- Closing date.
- Application instructions.
- Departments.
- Positions.
- Quotas.
- Job descriptions.
- Position requirements.

Kiểm tra sự nhất quán giữa:

- Dữ liệu Executive đang chỉnh sửa.
- Preview Campaign.
- Dữ liệu đã Publish.
- API public.
- Giao diện Applicant và Visitor.

Cần đặc biệt kiểm tra:

- Draft chưa publish không được hiển thị như dữ liệu đã công bố.
- Save as Draft không làm thay đổi nội dung public hiện tại.
- Publish thành công phải cập nhật đúng dữ liệu public.
- Reload phải giữ đúng dữ liệu từ database.

5.3. Apply navigation

Xác minh:

- Visitor nhấn Apply phải được chuyển đến Sign-in.
- Sau khi đăng nhập bằng Applicant hợp lệ, người dùng có thể tiếp tục hành trình ứng tuyển.
- Vị trí đã chọn được giữ hoặc xử lý theo API Contract và hành vi đã được phê duyệt.
- Executive hoặc Interviewer không thể sử dụng quyền Applicant trái phép.

5.4. Campaign states

Kiểm tra các trạng thái thực tế tương ứng với:

- No published campaign.
- Draft.
- Upcoming.
- Open.
- Closed.
- Confirmed.

Không tự thêm trạng thái mới nếu hệ thống đang có cách biểu diễn hợp lệ.

Kiểm tra nội dung và nút thao tác khi chưa có chiến dịch được publish.

Không được hiển thị lỗi kỹ thuật khó hiểu cho người dùng nếu thực tế chỉ là chưa có chiến dịch công khai.

Kiểm tra sự khác biệt giữa:

- Không có chiến dịch.
- API trả lỗi.
- Mạng bị gián đoạn.
- Chiến dịch đã đóng.

5.5. UI states

Đảm bảo những màn hình liên quan xử lý phù hợp:

- Loading.
- Empty.
- Error.
- Retry.
- Loaded.

Kiểm tra responsive tại 360px, 768px và desktop.

Chỉ sửa những vấn đề thực sự ảnh hưởng đến khả năng sử dụng.

==================================================
6. F2 – AUTHENTICATION AND ROLE INTEGRATION
==================================================

Phần Authentication đã có regression suite ở Phase 01.1A.

Không làm lại toàn bộ từ đầu.

Mục tiêu của F2 trong lượt này:

- Đảm bảo những thay đổi ở Campaign và Interview Setup không làm hỏng Authentication.
- Đảm bảo route mới hoặc trạng thái mới không bị truy cập sai quyền.
- Kiểm tra Executive quản lý chiến dịch đúng phạm vi.
- Kiểm tra Applicant và Interviewer không thể chỉnh sửa Campaign hoặc Setup.
- Kiểm tra Visitor chỉ truy cập được dữ liệu public.
- Kiểm tra Sign-out và reload trong các browser contexts độc lập.
- Kiểm tra Sign-in redirect liên quan đến Apply.

Sử dụng lại:

client/tests/pa6/auth-session-isolation.mjs

Chạy nhóm official sau khi hoàn thành thay đổi nếu môi trường hỗ trợ.

Giữ nguyên expected limitation của nhóm shared.

Không biến các lỗi đã biết của nhóm shared thành lỗi môi trường hoặc xóa chúng khỏi báo cáo.

Không sử dụng tài khoản thật.

==================================================
7. F3 – CREATE AND PUBLISH A CAMPAIGN
==================================================

Đây là một trong hai trọng tâm quan trọng nhất của nhiệm vụ này.

Phải đọc và kiểm tra toàn bộ luồng tạo, chỉnh sửa, lưu nháp, preview, publish và đóng nhận đơn.

Đọc các module thực tế liên quan, bao gồm nếu tồn tại:

- ManageCampaignPage.jsx.
- CampaignEditor.
- pages/campaign/.
- Campaign form utilities.
- Campaign API client.
- server/src/domain/campaign.mjs.
- server/src/domain/clock.mjs.
- server/src/domain/store.mjs.
- server/src/resources.js.
- server/src/db/recruitment.js.
- server/src/db/schema.sql.
- API Contract của Campaign.
- Các test R1 hiện tại.

7.1. Campaign creation and editing

Kiểm tra:

- Tạo hoặc thiết lập chiến dịch theo kiến trúc một campaign của dự án.
- Campaign name.
- Description.
- Instructions.
- Opening date.
- Closing date.
- Interview date.
- Departments.
- Positions.
- Vacancy quotas.
- Job descriptions.
- Requirements.
- Availability windows.

Kiểm tra thêm và xóa dòng dữ liệu.

Đảm bảo các khóa tham chiếu giữa phòng ban, vị trí và cấu hình liên quan không bị hỏng.

Nếu chưa có campaign được publish, Executive vẫn phải có khả năng chuẩn bị campaign theo kiến trúc hợp lệ của hệ thống.

Không mở rộng thành hỗ trợ nhiều chiến dịch hoạt động đồng thời.

7.2. Save as Draft

Kiểm tra:

- Lưu draft hợp lệ.
- Mở lại draft sau reload.
- Đọc lại đúng dữ liệu từ Backend.
- Draft và published configuration được quản lý riêng.
- Draft chưa publish không làm thay đổi trang public.
- Draft không phá vỡ dữ liệu của application đã tồn tại.
- Kiểm tra các giới hạn khi đã có hồ sơ hoặc lịch phỏng vấn.

Sau khi restart Backend, dữ liệu đã lưu phải vẫn tồn tại trong PostgreSQL.

7.3. Preview Campaign

Kiểm tra:

- Preview hiển thị đúng nội dung hiện tại.
- Hiển thị vị trí, phòng ban, quota, dates, description và requirements.
- Preview không tự publish.
- Preview không thay đổi dữ liệu public.
- Đóng Preview không làm mất dữ liệu đang nhập.
- Giao diện preview nhất quán với nội dung chiến dịch public khi publish cùng dữ liệu.

7.4. Publish Campaign

Kiểm tra toàn bộ các tình huống:

- Publish một campaign hợp lệ.
- Thiếu trường bắt buộc.
- Chuỗi chỉ chứa khoảng trắng.
- Ngày mở sau ngày đóng.
- Timeline không hợp lệ.
- Interview date không hợp lệ.
- Quota không hợp lệ.
- Vị trí thiếu dữ liệu.
- Cấu hình thời gian không hợp lệ.
- Availability windows không đáp ứng nghiệp vụ.
- Các điều kiện phụ thuộc khác đã được xác nhận trong API Contract hoặc Product Owner decisions.

Không tự tạo business rule mới.

Ví dụ, nếu đề bài cho phép hai ngày bằng nhau trong một trường hợp cụ thể, không tự cấm chỉ vì cho rằng trải nghiệm như vậy tốt hơn.

Đặc biệt đối chiếu các quyết định trước đây về:

- Slot duration 15, 20, 30 minutes.
- Điều kiện một duration hợp lệ có thể phục vụ tất cả availability windows.
- Những thay đổi liên quan đến commit 1bfe4b1.

Không làm mất các sửa lỗi đã triển khai trước đây.

7.5. Validation and error handling

Đảm bảo:

- Frontend hiển thị đúng lỗi tương ứng với từng field.
- Backend thực hiện kiểm tra nghiệp vụ độc lập.
- API trả lỗi theo contract hiện tại.
- Không chỉ dựa vào HTML required.
- Không làm mất dữ liệu hợp lệ khi server từ chối.
- Không tự động chuyển trang khi Publish thất bại.
- Không để response đến muộn ghi đè trạng thái không còn phù hợp.
- Không gửi lặp request khi người dùng nhấn thao tác liên tục nếu điều này gây sai dữ liệu.

7.6. Close Applications

Kiểm tra chức năng đóng nhận đơn của hệ thống:

- Đóng theo thời gian.
- Đóng sớm bằng thao tác được hỗ trợ.
- Chỉ Executive có quyền phù hợp.
- Sau khi đóng, Applicant không thể nộp hồ sơ mới.
- Giao diện public và các màn hình liên quan phản ánh trạng thái mới.
- Dữ liệu không tự mở lại sau khi reload.
- Không làm hỏng các điều kiện Confirm Schedule.

Không thêm nút bypass hoặc hành động trực tiếp thay đổi database chỉ để phục vụ demo.

7.7. Immutable states

Kiểm tra những giới hạn đối với Campaign sau khi:

- Đã có application.
- Đã đóng đơn.
- Đã có draft schedule.
- Đã confirm schedule.

Đối chiếu với quy tắc khóa hiện tại của hệ thống.

Không được cho phép thay đổi cấu hình bị cấm thông qua API khi Frontend đã hiển thị read-only.

Không thay đổi nghiệp vụ F8–F11 ngoài những điều chỉnh phụ thuộc tối thiểu thực sự cần thiết cho F1–F4.

==================================================
8. F4 – INTERVIEW SETUP
==================================================

Đọc kỹ InterviewSetupPage, SetupEditor và toàn bộ module liên quan mà Phase 00 chưa có điều kiện đọc đầy đủ.

Kiểm tra ít nhất:

- InterviewSetupPage.jsx.
- pages/setup/.
- SetupEditor.
- Setup validation utilities.
- server/src/domain/setup.mjs.
- server/src/domain/availability.mjs.
- Campaign configuration.
- Database persistence.
- API Contract của Interview Setup.
- Các test hiện có.

8.1. Interviewer assignment

Đảm bảo:

- Executive có thể xem danh sách Interviewer hợp lệ.
- Một Interviewer có thể phụ trách một hoặc nhiều vị trí.
- Dữ liệu phân công được lưu chính xác.
- Không hiển thị Interviewer sai vai trò.
- Dữ liệu được khôi phục đúng sau reload.
- Thay đổi phân công không làm xuất hiện liên kết đến vị trí không còn tồn tại.

8.2. Interviewer availability

Kiểm tra:

- Chọn available time slots.
- Bỏ chọn available time slots.
- Cập nhật availability.
- Nhiều interviewer có thể có availability khác nhau.
- Các slot hợp lệ theo cấu hình campaign.
- Giao diện hiển thị cảnh báo hoặc lỗi phù hợp khi cấu hình có rủi ro.

Phân biệt cấu hình không hợp lệ với cấu hình hợp lệ nhưng không đủ nguồn lực để xếp lịch.

Không từ chối mọi cấu hình thiếu nguồn lực khi nghiệp vụ cho phép để hồ sơ Unassigned.

8.3. Room selection

Kiểm tra:

- Danh sách phòng được lấy từ dữ liệu có sẵn.
- Executive có thể chọn phòng sử dụng.
- Có thể thay đổi danh sách phòng theo điều kiện nghiệp vụ.
- Không tự thêm hệ thống tạo hoặc quản lý phòng ngoài phạm vi.
- Một phòng không được phục vụ hai buổi phỏng vấn trùng thời gian.

Phần kiểm tra lịch trùng chỉ xác nhận khả năng tích hợp đầu vào.
Không viết lại Schedule Engine trong nhiệm vụ này.

8.4. Slot duration

Kiểm tra đủ:

- 15 minutes.
- 20 minutes.
- 30 minutes.

Đảm bảo:

- Một campaign chỉ sử dụng một duration tại một thời điểm.
- Duration không hợp lệ bị từ chối theo contract.
- Dữ liệu giao diện và database thống nhất.
- Thay đổi duration không tạo dữ liệu slot sai.
- Những regression tests liên quan đến slot duration vẫn được giữ nguyên.
- Không phá vỡ cấu hình đã được xác nhận.

8.5. Save and reload

Kiểm tra:

- Lưu setup.
- Reload trang.
- Chuyển route rồi quay về.
- Khởi động lại Backend nếu có thể.
- Kiểm tra dữ liệu đọc lại đúng từ database.
- Applicant và Interviewer không có quyền sửa setup.
- Không cho chỉnh sửa cấu hình khi đã khóa theo nghiệp vụ.

==================================================
9. PA6 DEMO SEED – TRỌNG TÂM QUAN TRỌNG
==================================================

Đây là phần đặc biệt quan trọng.

Trong Phase 00, bạn đã phát hiện seed hiện tại của PA5 có:

- Một campaign đã publish và đang mở.
- Chín hồ sơ ứng tuyển.
- Student A sở hữu A01, A02.
- Student B sở hữu A09.
- studentEmpty chưa có hồ sơ.
- Một số hồ sơ đã Shortlisted.
- Một số hồ sơ Rejected.
- Draft schedule đã có dữ liệu.
- A03 và A05 đang trùng interviewer.
- A06 có thể Unassigned trong thời gian buổi sáng.
- Cần xử lý thêm nhiều hồ sơ trước khi Confirm.
- Cần bổ sung outcome cho các hồ sơ cũ trước khi Publish Results.

Cấu hình này hữu ích cho PA4 và PA5 nhưng làm phức tạp main flow PA6.

Rubric PA6 yêu cầu:

- Executive publish campaign trực tiếp.
- Applicant nộp hai hồ sơ trực tiếp.
- Hai hồ sơ đó phải đi qua quá trình xét duyệt.
- Hai hồ sơ được đưa vào lịch phỏng vấn.
- Hệ thống phải phát hiện xung đột của cùng một ứng viên.
- Executive giải quyết xung đột.
- Executive xác nhận lịch.
- Interviewer đánh giá.
- Executive công bố kết quả.
- Applicant xem kết quả và thông báo.

Tôi cho phép bạn xây dựng một PA6 DEMO SEED RIÊNG BIỆT để tạo điều kiện chạy luồng này.

Đây là dữ liệu khởi tạo phục vụ demonstration và integration verification.

9.1. Preserve the existing seed

BẮT BUỘC:

- Giữ nguyên hành vi mặc định của seed PA4/PA5.
- Không làm thay đổi fixture gốc của các test hiện tại.
- Không xóa chín hồ sơ trong fixture mặc định.
- Không sửa dữ liệu mặc định để làm test hiện có pass.
- Không thay đổi default seed thành PA6 seed.
- Không làm ảnh hưởng server/testing/fixture.js và những test đang dựa trên dữ liệu cũ.
- Không thay đổi kết quả mong đợi của 49 server tests.

Ưu tiên xây dựng một lệnh seed độc lập hoặc một tùy chọn khởi tạo tường minh, ví dụ:

npm run seed:pa6

Hoặc cơ chế tương đương phù hợp với cấu trúc hiện tại.

Nếu cần sửa seed implementation để dùng chung logic:

- Giữ nguyên hành vi mặc định.
- Tách biệt dữ liệu mặc định và dữ liệu PA6.
- Không thay đổi API hiện có nếu không cần thiết.
- Có test chứng minh default seed không bị ảnh hưởng.

9.2. Safety of database initialization

Kiểm tra kỹ server/src/db/seed.js.

Seed hiện tại có thao tác TRUNCATE và xử lý các CV đã tồn tại.

Do đó phải thiết kế chế độ PA6 sao cho:

- Chỉ sử dụng database hoặc schema thử nghiệm được xác định rõ.
- Không tự động seed khi Backend khởi động.
- Không tự động reset khi reload.
- Không reset nhầm database PA4/PA5 hoặc dữ liệu của nhóm.
- Không xóa CV của môi trường khác.
- Sử dụng upload directory riêng nếu cần.
- Có kiểm tra điều kiện an toàn trước thao tác reset.
- Có thông báo rõ ràng nếu cấu hình database chưa phù hợp.

Trong môi trường của bạn chỉ được chạy seed trên database hoặc schema tạm thời có thể xóa an toàn.

Không chạy trên database của người dùng.

Không tạo endpoint reset database có thể được gọi từ giao diện public.

9.3. Desired initial PA6 state

Thiết kế bộ dữ liệu đầu vào tối giản nhưng đủ để kiểm tra toàn bộ main flow.

Trạng thái mong muốn:

A. Accounts

- Một Executive hợp lệ.
- Ít nhất một Applicant chưa có hồ sơ.
- Các Interviewer phù hợp với hai vị trí.
- Có thể giữ thêm Applicant và Interviewer phụ phục vụ kiểm thử phân quyền.

Ưu tiên tái sử dụng tài khoản demo hiện tại.

Không sử dụng tài khoản hoặc thông tin cá nhân thật.

B. Campaign

- Không có campaign công khai đã được publish sẵn.
- Executive có thể tạo hoặc mở cấu hình draft theo khả năng hiện tại.
- Có thể chuẩn bị dữ liệu nền hoặc draft hợp lệ nếu nghiệp vụ cho phép.
- Hành động Publish phải được thực hiện thực tế thông qua giao diện và API khi demo.
- Không giả lập Publish thành công.
- Không hardcode trạng thái Published.
- Không tự động công bố khi seed.

Nếu kiến trúc database hiện tại yêu cầu phải tồn tại một campaign record, hãy sử dụng trạng thái record chưa publish phù hợp thay vì tạo campaign công khai giả.

Kiểm tra schema, repository mappings và domain logic trước khi lựa chọn.

Nếu việc hỗ trợ unpublished campaign đòi hỏi thay đổi schema hoặc nghiệp vụ quan trọng, hãy nêu rõ trong phần bàn giao và chỉ thực hiện những thay đổi được phép theo quy tắc dự án.

C. Departments and Positions

Chuẩn bị ít nhất hai vị trí phù hợp, ví dụ:

- Content Writer.
- Communications Officer.

Có đủ dữ liệu quota, description và requirements.

Có thể tái sử dụng dữ liệu hiện tại nếu phù hợp.

D. Interviewers

Có Interviewer đủ điều kiện phụ trách vị trí thứ nhất.

Có Interviewer đủ điều kiện phụ trách vị trí thứ hai.

Bảo đảm có trường hợp hai Interviewer khác nhau cùng rảnh trong một khung giờ.

Nếu có một Interviewer được phép phụ trách nhiều vị trí, giữ hành vi đó đúng theo đề bài.

E. Rooms

Có ít nhất hai phòng khả dụng.

Mục đích là có thể tái hiện trường hợp:

- Cùng một Applicant.
- Hai vị trí khác nhau.
- Hai Interviewer khác nhau.
- Hai phòng khác nhau.
- Cùng thời gian.

Khi đó hệ thống phải phát hiện đúng applicant conflict.

Tránh tạo tình huống đồng thời trùng phòng hoặc trùng Interviewer khiến việc chứng minh applicant conflict trở nên khó khăn.

F. Availability and timeline

Chuẩn bị khung thời gian tương thích với:

- Campaign publication.
- Application submission.
- Interview setup.
- Matching availability.
- Close Applications.
- Schedule generation.
- Manual conflict creation.
- Conflict resolution.
- Confirmation.
- Assessment.
- Results.

Ưu tiên sử dụng một cấu hình thời lượng 20 phút cho main flow nếu phù hợp.

Ví dụ mong muốn:

Interview 1: 09:00–09:20.
Interview 2: 09:20–09:40.

Sau đó có thể điều chỉnh Interview 2 về 09:00–09:20 để tạo conflict thực tế.

Đây chỉ là ví dụ.

Bạn phải đối chiếu với business rules hiện tại, bao gồm quy định số lượng availability windows tối thiểu của Applicant và Product Owner decisions.

Không hardcode thuật toán để tạo ra lịch mong muốn.

Không thay đổi First-Fit scheduling algorithm chỉ để phù hợp ví dụ.

G. Applications

Ưu tiên bắt đầu với 0 application nếu phù hợp.

Không tạo sẵn hai application chính của PA6.

Hai hồ sơ phải được tạo trực tiếp thông qua thao tác Applicant trên giao diện.

Không cần cố định ID A01 và A02 nếu hệ thống sinh ID khác hợp lệ.

H. Schedule and outcomes

Ban đầu:

- Không có lịch đã confirm.
- Không có lịch phỏng vấn giả lập.
- Không có assessment.
- Không có kết quả Pass/Fail.
- Không có notification giả lập.
- Không có quyết định xét duyệt của hai hồ sơ chính.

Mọi trạng thái sau này phải xuất phát từ hoạt động thực tế của người dùng thông qua hệ thống.

9.4. Demo clock

Kiểm tra:

- DEMO_NOW.
- DEMO_CLOCK.
- Giá trị step.
- Giá trị fixed.
- Thời gian thực tế.
- Múi giờ Việt Nam.
- Cơ chế lưu thời gian trong PostgreSQL.
- Cơ chế chuyển thời gian sau khi Confirm.
- Thời gian sử dụng cho JWT.

Đảm bảo cấu hình PA6 không bị hết hạn đơn vì sử dụng dữ liệu tháng 11 trong khi demo vào ngày 29/12/2026.

Ưu tiên sử dụng cơ chế demo clock đã có nếu nó phù hợp.

Không thay đổi đồng hồ hệ điều hành.

Không bỏ qua điều kiện nghiệp vụ để thực hiện assessment.

Không tạo hidden bypass chỉ phục vụ demo.

Giải thích rõ cách sử dụng cấu hình thời gian và giới hạn của cơ chế này.

9.5. Reproducibility

Bộ dữ liệu PA6 phải có thể khởi tạo lại một cách nhất quán cho:

- Chạy thử.
- Quay video.
- Demo trực tiếp.
- Kiểm thử lại sau khi sửa lỗi.
- Máy dự phòng của nhóm.

Tạo hướng dẫn ngắn, chính xác, phù hợp với macOS và Docker Desktop.

Không phụ thuộc vào các đường dẫn có tên người dùng cố định.

Không yêu cầu chỉnh sửa trực tiếp các bản ghi database.

==================================================
10. REAL BACKEND INTEGRATION VERIFICATION
==================================================

Sau khi triển khai các thay đổi, hãy cố gắng chạy kiểm thử tích hợp trên Backend thật.

Sử dụng:

- Node.js 22 nếu có thể.
- PostgreSQL 17 nếu có thể.
- Express implementation của dự án.
- React application thực tế.
- Production build hoặc Vite preview phù hợp.
- Playwright Chromium.
- Browser context độc lập cho mỗi role.

Nếu môi trường chỉ hỗ trợ PostgreSQL 16, có thể sử dụng để kiểm thử và phải ghi rõ khác biệt.

Không được dùng Mock API để thay thế minh chứng rằng Backend thật hoạt động.

10.1. Minimum integration scenario

Hãy kiểm tra một luồng tối thiểu:

1. Khởi tạo PA6 demo environment.
2. Visitor mở trang public trước khi campaign được publish.
3. Executive đăng nhập.
4. Executive mở Campaign Management.
5. Thực hiện thay đổi một số thông tin campaign thực tế.
6. Kiểm tra trường hợp validation thất bại.
7. Save as Draft.
8. Reload và kiểm tra dữ liệu.
9. Preview.
10. Publish Campaign.
11. Visitor thấy chiến dịch đã công bố.
12. Visitor chọn Apply.
13. Applicant đăng nhập và quay lại luồng phù hợp.
14. Executive thiết lập hoặc xác nhận interviewer assignments.
15. Executive thiết lập availability.
16. Executive lựa chọn phòng.
17. Executive lưu duration.
18. Reload và xác nhận Interview Setup đã được lưu.
19. Xác nhận ba role hoạt động độc lập.

10.2. Downstream compatibility smoke test

Nếu các chức năng sẵn có của F5–F11 cho phép, tiếp tục sử dụng bộ dữ liệu PA6 để kiểm tra:

1. Applicant tạo hai hồ sơ thực tế bằng CV PDF mẫu không chứa dữ liệu cá nhân thật.
2. Executive Shortlist cả hai.
3. Close Applications.
4. Generate Schedule.
5. Tạo tình huống cùng Applicant bị trùng lịch.
6. Xác nhận hệ thống phát hiện Conflict.
7. Xử lý Conflict.
8. Confirm Schedule.
9. Xác nhận lịch không thể chỉnh sửa.
10. Applicant và Interviewer nhìn thấy dữ liệu được phép.
11. Interviewer đánh giá.
12. Executive công bố kết quả.
13. Applicant nhận đúng thông báo.

Hãy cố gắng kiểm tra toàn bộ luồng này trong cùng lượt nếu có đủ điều kiện.

Mục tiêu là xác nhận bộ seed và các thay đổi F1–F4 tương thích với toàn bộ hệ thống.

Không tự nhận trách nhiệm hoàn thiện toàn bộ F5–F11 trong nhiệm vụ này.

Nếu phát hiện lỗi thuộc F5–F11:

- Xác định bước thất bại.
- Ghi rõ expected behaviour.
- Ghi rõ actual behaviour.
- Chỉ ra file và function liên quan.
- Lưu minh chứng nếu có.
- Phân biệt lỗi do seed với lỗi do implementation hiện có.
- Nếu nguyên nhân thuộc phạm vi seed hoặc F1–F4 thì sửa.
- Nếu nguyên nhân thuộc F5–F11 độc lập thì ghi nhận để xử lý ở nhiệm vụ sau.

Không dùng SQL trực tiếp để biến luồng thất bại thành thành công.

Không thay đổi trạng thái React trong browser để bỏ qua nghiệp vụ.

Có thể dùng API thật cho các kiểm thử bổ trợ, nhưng phải phân biệt rõ bước nào đã chạy qua giao diện và bước nào chỉ kiểm tra bằng API.

==================================================
11. TEST DESIGN AND REGRESSION REQUIREMENTS
==================================================

Ưu tiên sử dụng framework và quy ước kiểm thử đã có trong repository.

Không bổ sung framework test mới nếu không cần thiết.

Các nhóm test cần xem xét:

A. Campaign validation.
B. Draft persistence.
C. Draft/public separation.
D. Publish behaviour.
E. Close Applications.
F. Role-based access.
G. Interviewer assignment.
H. Availability and slot duration.
I. Room selection.
J. PA6 demo seed initialization.
K. Default seed compatibility.
L. End-to-end campaign and setup verification.

Hãy kiểm tra test cũ trước.

Chỉ bổ sung test mới khi:

- Có business rule quan trọng chưa được kiểm tra.
- Có lỗi thực tế cần regression coverage.
- Có hành vi mới liên quan đến PA6 seed.
- Có sự khác biệt đáng kể giữa Mock API và Backend thật.
- Có dependency giữa nhiều chức năng mà test cũ chưa bao phủ.

Không tạo nhiều test trùng lặp để tăng số lượng.

Đối với lỗi đã xác nhận:

- Viết test mô tả đúng hành vi mong đợi.
- Chạy trên phiên bản trước khi sửa nếu có thể.
- Lưu kết quả thất bại thực tế.
- Sửa implementation.
- Chạy lại cùng test.
- Lưu kết quả sau khi sửa.

Không sửa test đã thất bại để phù hợp với kết quả sai.

Không hạ assertion.
Không bỏ qua test.
Không thêm eslint-disable.
Không thay đổi CI để che giấu lỗi.
Không tạo RED/GREEN giả.

Nếu không thể thực hiện đúng lịch sử commit RED/GREEN trong môi trường này, hãy ghi rõ giới hạn và cung cấp checkpoint thực tế.

Không khẳng định rằng việc đóng gói test và implementation riêng tương đương với việc đã commit test trước implementation.

==================================================
12. DEPENDENCY REVIEW
==================================================

Khi tôi chạy npm ci trên MacBook, Terminal ghi nhận:

4 vulnerabilities:
- 2 moderate.
- 1 high.
- 1 critical.

Tôi muốn bạn kiểm tra vấn đề này trong cùng lượt.

Kiểm tra dependency ở:

- Repository root.
- server/.
- client/.

Nếu môi trường hỗ trợ npm registry, sử dụng:

npm audit --json
npm audit --prefix server --json
npm audit --prefix client --json

Có thể kiểm tra thêm production dependencies và dependency tree khi cần.

Xác định:

- Package liên quan.
- Version hiện tại.
- Direct hay transitive dependency.
- Development dependency hay runtime dependency.
- Thành phần sử dụng package.
- Có ảnh hưởng đến quá trình build hoặc production runtime hay không.
- Phiên bản đã được khuyến nghị để khắc phục.
- Khả năng cập nhật tương thích.
- Rủi ro khi cập nhật.

Chỉ thực hiện cập nhật nhỏ, có khả năng tương thích và có thể kiểm thử đầy đủ nếu thật sự cần thiết.

Không chạy npm audit fix --force.

Không nâng major version hàng loạt.

Không chuyển framework hoặc thay đổi build tool chỉ để giảm số lượng cảnh báo.

Không thay đổi dependency khi thông tin chưa đủ để xác định nguyên nhân.

Nếu một thay đổi cần nâng major version hoặc có nguy cơ làm hỏng dự án:

- Giữ nguyên.
- Báo cáo rõ.
- Đưa ra phương án xử lý.
- Chờ human approval.

Nếu có cập nhật dependency hợp lệ, tách riêng thay đổi đó khỏi các thay đổi business logic.

Nếu không truy cập được npm registry, ghi rõ NOT VERIFIED và cung cấp lệnh để tôi kiểm tra tại máy.

==================================================
13. CODE QUALITY AND PRODUCTION BUILD
==================================================

Giữ nguyên kiến trúc hiện tại:

- React 18.
- Vite.
- React Router.
- Express.
- PostgreSQL.
- Existing API Contract.
- Existing CSS design system.
- Existing authentication.
- Existing test harness.

Không thay đổi stack khi không cần thiết.

Đảm bảo:

- Không duplicate business logic không cần thiết.
- Không hardcode dữ liệu ứng dụng để thay thế API.
- Không làm sai lệch error handling hiện tại.
- Không làm mất accessibility.
- Không gây horizontal scrolling mới.
- Không làm ảnh hưởng route guards.
- Không làm mất loading, empty hoặc retry states.
- Không thêm debug logs không cần thiết.
- Không commit credentials.
- Không đưa dữ liệu cá nhân thật vào fixtures.

Nếu thay đổi client/src/, phải build lại client/dist theo quy định của AGENTS.md.

Kiểm tra production build sử dụng đúng API thật thông qua cấu hình phù hợp.

Ưu tiên chạy:

npm run format:check

npm run lint

npm test

npm run test:browser

npm --prefix client run build

node client/tests/pa6/auth-session-isolation.mjs official

node client/tests/pa6/auth-session-isolation.mjs shared

Và những test mới được tạo trong nhiệm vụ này.

Ghi rõ test nào chạy với mock, test nào chạy với real backend.

Không kết luận toàn hệ thống đã được kiểm thử trên Backend thật chỉ vì browser regression của PA5 chạy thành công.

Nếu môi trường không hỗ trợ một lệnh nào đó, hãy tiếp tục các kiểm tra khác và ghi nhận giới hạn.

==================================================
14. PRESERVE PROJECT HISTORY AND EVIDENCE
==================================================

Giảng viên đã từng trừ điểm PA3 vì:

- Contract, Mock và Client được tích hợp trong một commit lớn.
- AI-LOG được ghi nhận muộn.
- Không đủ lịch sử chứng minh Contract-first.
- Không đủ khả năng truy vết thay đổi theo từng nhiệm vụ.

Do đó, trong lần này cần bảo toàn khả năng kiểm tra từng thay đổi.

Tôi muốn nhận các checkpoint có ý nghĩa thực tế, nhưng muốn bạn hoàn thành tất cả trong một lần xử lý.

Nếu môi trường hỗ trợ Git và có thể làm việc trong bản sao riêng:

- Giữ nguyên lịch sử gốc.
- Không sửa các commit đã tồn tại.
- Không thay đổi tác giả của commit cũ.
- Không push hoặc tác động đến repository của nhóm.
- Không giả danh bất kỳ thành viên nào.
- Lưu lại trạng thái từng checkpoint bằng patch, snapshot hoặc cơ chế tương đương.
- Nếu quy định dự án yêu cầu commit test trước implementation, bạn được phép tạo commit kỹ thuật trên nhánh tạm trong bản sao riêng bằng danh tính automation minh bạch, không gắn tên thành viên.
- Nếu dùng commit tạm, phải bàn giao chính xác thứ tự, hash, nội dung và cách áp dụng.
- Không tạo commit lùi ngày.
- Không tạo bằng chứng kiểm thử hồi cứu giả.

Nếu môi trường không hỗ trợ các checkpoint Git, sử dụng sequential patches hoặc các gói thay đổi độc lập.

Mỗi checkpoint cần xác định được:

1. Baseline trước thay đổi.
2. Mục tiêu.
3. File liên quan.
4. Test trước thay đổi nếu có.
5. Thay đổi được thực hiện.
6. Kết quả kiểm thử sau thay đổi.
7. Dependency với checkpoint trước.
8. Những nhận định hoặc quyết định cần con người review.

Nếu API Contract thực sự cần thay đổi:

- Tuân thủ Contract-first.
- Chuẩn bị thay đổi contract trước code tương ứng.
- Giải thích lý do.
- Không âm thầm thay đổi contract để phù hợp với implementation sai.

==================================================
15. PHẠM VI FILE
==================================================

Bạn được phép thay đổi những file cần thiết trực tiếp liên quan đến:

- Public Campaign.
- Campaign Management.
- Draft and Publish.
- Interview Setup.
- Campaign state handling.
- PA6 demo seed.
- Database initialization safety cho PA6.
- New regression tests.
- New integration tests.
- Related documentation.
- Verification evidence.
- Production build nếu cần.
- Dependency correction nhỏ đã được kiểm chứng.

Ưu tiên giữ nguyên:

- Application submission implementation.
- My Applications implementation.
- Application Review implementation.
- Scheduling algorithm.
- Interview assessment implementation.
- Result publication implementation.
- Notification implementation.
- Authentication session storage.
- Những test và fixture hiện có.

Không sửa những module nằm ngoài phạm vi chỉ vì thấy có thể làm đẹp hơn.

Không chỉnh sửa:

- AI-LOG.md.
- brief.md.
- HARNESS.md.
- SELF_ASSESSMENT_REPORT.md.
- Những nội dung lịch sử của PA2–PA5.
- Lịch sử minh chứng cũ.
- Template PA6.
- Source code của các milestone cũ không còn sử dụng.

Tôi sẽ quản lý AI-LOG và brief dựa trên kết quả thực tế sau khi review.

Nếu một file ngoài phạm vi bắt buộc phải thay đổi để hoàn thành nhiệm vụ, hãy giải thích cụ thể dependency và giới hạn thay đổi ở mức tối thiểu.

==================================================
16. DELIVERY – BÀN GIAO TRONG MỘT LẦN
==================================================

Tôi cần bạn bàn giao source code đã thực hiện, không chỉ trả về hướng dẫn.

Ưu tiên tạo một file ZIP tổng:

ClubFlow_PA6_Phase01_Implementation.zip

Bên trong tổ chức thành các gói thay đổi có thứ tự rõ ràng.

Cấu trúc đề xuất:

00_DELIVERY_GUIDE.md

01_Campaign_Regression_Tests/

02_Campaign_Implementation/

03_Interview_Setup/

04_PA6_Demo_Seed/

05_Integration_Tests/

06_Dependency_Updates/

07_Final_Verification/

FINAL_SOURCE/

Bạn được phép điều chỉnh thứ tự và tên gói nếu dependency thực tế yêu cầu.

Không tạo gói trống.

Không tạo gói chỉ để đạt đủ số lượng.

Nếu có trình tự test-first hoặc contract-first, hãy ưu tiên thứ tự kỹ thuật thực tế.

Với mỗi gói:

- Giữ nguyên cấu trúc đường dẫn tính từ repository root.
- Chỉ chứa những file cần thiết của checkpoint đó.
- Có danh sách file added, modified và deleted.
- Có commit message đề xuất bằng tiếng Anh.
- Có hướng dẫn áp dụng sau gói nào.
- Có kết quả kiểm thử liên quan.
- Có lưu ý về các file dùng chung giữa nhiều gói.

Nếu cùng một file được thay đổi qua nhiều checkpoint, từng gói phải chứa đúng phiên bản tại thời điểm tương ứng hoặc patch phù hợp với checkpoint trước đó.

Không đưa cùng một phiên bản cuối vào mọi gói rồi mô tả rằng chúng là các giai đoạn phát triển khác nhau.

Nếu có thể, cung cấp thêm sequential Git patches để thuận tiện kiểm tra thay đổi.

Đối với FINAL_SOURCE:

- Là phiên bản source code hoàn chỉnh sau khi áp dụng tất cả thay đổi.
- Dùng để đối chiếu và chuyển sang nhiệm vụ tiếp theo.
- Không chứa node_modules.
- Không chứa .env hoặc thông tin xác thực.
- Không chứa upload cá nhân.
- Không chứa database thực tế.
- Không chứa temporary cache.
- Không chứa Git history giả.

Không thay thế bản repository local của tôi bằng một repository mới.

Tôi sẽ áp dụng từng phần và kiểm tra trên máy của mình.

Nếu không thể tạo cả ZIP từng gói và FINAL_SOURCE do giới hạn dung lượng, ưu tiên gói thay đổi tuần tự, patch và hướng dẫn rõ ràng.

==================================================
17. VERIFICATION EVIDENCE
==================================================

Ưu tiên lưu các kết quả kiểm thử mới tại:

docs/verification/pa6/campaign/

docs/verification/pa6/interview-setup/

docs/verification/pa6/demo-seed/

docs/verification/pa6/integration/

Có thể điều chỉnh theo cấu trúc phù hợp.

Các báo cáo cần thể hiện:

- Environment.
- Command.
- Baseline.
- Scope.
- Expected result.
- Actual result.
- Pass/fail counts.
- Failed cases.
- Known limitations.
- Whether the test used real backend or mock.
- Whether the result came from source or production build.

Không chỉnh sửa log để che giấu lỗi.

Không ghi token, mật khẩu, JWT secret hoặc DATABASE_URL có credentials.

Không tạo minh chứng cho một test chưa chạy.

Các trường hợp ban đầu thất bại nhưng được sửa thành công nên giữ cả kết quả trước và sau nếu có thể.

==================================================
18. AI WORKFLOW EVIDENCE
==================================================

Vì PA6 dành 40 điểm cho LLM Workflow, sau khi hoàn thành nhiệm vụ, hãy cung cấp thông tin để tôi cập nhật AI-LOG đúng với quá trình thực tế.

Đối với mỗi thay đổi quan trọng, ghi nhận:

- Original task.
- Baseline commit.
- Goal.
- Constraints.
- Files inspected.
- Files changed.
- Problem identified.
- Initial implementation or proposed approach.
- Technical reasoning.
- Test written.
- Test result before correction.
- Correction made.
- Test result after correction.
- Alternative considered.
- Limitations.
- Human decision still required.

Phân biệt rõ:

A. Existing defect discovered in the old code.

B. Defect introduced by your own implementation during this task.

C. Incorrect assumption detected during testing.

D. Alternative deliberately not selected by the assistant.

E. Proposal awaiting a human decision.

F. Actual human decision previously communicated.

Không gọi lỗi có sẵn là lỗi AI gây ra nếu không có căn cứ.

Không ghi một lựa chọn tự thực hiện của AI thành quyết định do con người đưa ra.

Không tự gắn nhãn Rejected by human nếu tôi chưa thực sự từ chối.

Không cố tình tạo lỗi để đáp ứng rubric.

Nếu trong quá trình thực hiện, code bạn viết thực sự khiến test thất bại, hãy giữ lại thông tin chính xác về lỗi, check phát hiện và cách xử lý.

Không sửa hoặc tạo AI-LOG chính thức trong nhiệm vụ này.

==================================================
19. HÌNH THỨC PHẢN HỒI
==================================================

Trả lời bằng tiếng Việt.

Source code, comments, test names, commit messages và tài liệu kỹ thuật mới sử dụng tiếng Anh theo quy ước của dự án.

Không sử dụng emoji hoặc icon trang trí.

Ưu tiên thời gian cho việc thực hiện và kiểm thử source code.

Không cần diễn giải lại toàn bộ Phase 00.

Không sao chép lại đề bài dài dòng trong phản hồi.

Tôi muốn phản hồi cuối cùng gồm:

## 1. Executive summary

- Những gì đã hoàn thành.
- Những lỗi thực tế đã phát hiện.
- Những lỗi đã sửa.
- Những chức năng đã hoạt động đúng từ trước.
- Những vấn đề còn tồn tại.

## 2. F1–F4 verification matrix

| ID | Requirement | Previous behaviour | Change | Verification | Status |

Mỗi kết luận phải có căn cứ kỹ thuật.

Sử dụng trạng thái:

- VERIFIED.
- PARTIALLY VERIFIED.
- FIXED AND VERIFIED.
- IMPLEMENTED BUT NOT RUN.
- BLOCKED.
- KNOWN LIMITATION.
- OUT OF SCOPE.

Không tự chấm điểm PA6.

## 3. Changes by checkpoint

| Checkpoint | Purpose | Files changed | Evidence | Suggested commit |

## 4. PA6 Demo Seed

- Cấu trúc dữ liệu ban đầu.
- Trạng thái campaign.
- Tài khoản sử dụng.
- Hai vị trí ứng tuyển.
- Interviewer.
- Rooms.
- Availability.
- Timeline.
- Cơ chế demo clock.
- Cách khởi tạo.
- Cách reset an toàn.
- Những điểm khác với default PA5 seed.

## 5. End-to-end compatibility

| Step | UI or API | Expected | Actual | Status |

Phải nói rõ đã chạy được đến bước nào.

## 6. Test results

| Command | Environment | Passed | Failed | Status |

Phân biệt rõ real backend và mock.

## 7. Dependency review

- Những vấn đề đã xác minh.
- Package liên quan.
- Thay đổi đã thực hiện nếu có.
- Các vấn đề còn chờ quyết định.

## 8. Files and delivery instructions

- Danh sách gói bàn giao.
- Thứ tự áp dụng.
- File nào cần đặc biệt chú ý.
- Những file cần xóa nếu có.
- Những thay đổi không được áp dụng chồng lên nhau.

## 9. macOS execution guide

Cung cấp hướng dẫn bằng Terminal để tôi kiểm tra tại máy.

Môi trường local của tôi:

- MacBook Air M3.
- macOS.
- Docker Desktop.
- Zsh.
- Repository tại ~/Desktop/PA6/ClubFlow.
- Node mặc định là v24.18.1.
- Có thể sử dụng Node.js 22 thông qua npm exec.
- PostgreSQL 17 có thể chạy bằng Docker.
- Test database trước đó sử dụng cổng 5433.
- Các container SQL Server của những dự án khác cần được giữ nguyên.

Ưu tiên những khối lệnh có thể copy và chạy trực tiếp.

Không sử dụng lệnh xóa hàng loạt container.
Không xóa dữ liệu dự án khác.
Không giả định database PA6 đã tồn tại.
Không ghi đè file .env hiện tại.
Không thực hiện Git commit hoặc push trên máy của tôi.

## 10. AI workflow evidence

Tóm tắt đúng những gì đã thực hiện theo checkpoint.

## 11. Outstanding findings for later phases

Phân loại những phát hiện thuộc:

- F5–F7.
- F8–F11.
- Final integration.
- Human decisions.

Không thực hiện các nhiệm vụ ngoài phạm vi.

==================================================
20. FINAL ACCEPTANCE CONDITIONS
==================================================

Mục tiêu cuối cùng của lượt này là có được phiên bản ClubFlow:

- Đã được rà soát F1–F4 theo rubric.
- Các lỗi thuộc phạm vi đã được sửa khi có đủ căn cứ.
- Campaign có thể được chuẩn bị và Publish thực tế.
- Public Campaign hiển thị đúng dữ liệu đã công bố.
- Draft và Published configuration hoạt động đúng.
- Interview Setup được lưu và khôi phục chính xác.
- Business rules được thực thi tại Backend.
- Authentication hiện tại được bảo toàn.
- Có phương án dữ liệu PA6 phù hợp với main flow.
- Default PA4/PA5 seed vẫn hoạt động.
- Không có dữ liệu giả lập thay thế kết quả nghiệp vụ.
- Không chỉnh sửa các test cũ để che giấu lỗi.
- Có kết quả kiểm thử có thể kiểm chứng.
- Có các gói source code bàn giao rõ ràng.
- Có hướng dẫn kiểm thử trên máy của tôi.
- Có đủ thông tin để tôi ghi nhận AI-LOG trung thực.

Ưu tiên hoàn thành sản phẩm chạy được và có thể kiểm chứng.

Không sử dụng thời gian cho những thay đổi hình thức không cần thiết.

Không tự kết thúc sau khi đưa ra kế hoạch.

Không dừng giữa các checkpoint chỉ để chờ tôi gửi prompt tiếp theo nếu có thể tiếp tục thực hiện đúng phạm vi.

Không yêu cầu tôi tự làm những phần mà bạn có thể trực tiếp hoàn thành trong môi trường của mình.

Hãy thực hiện toàn bộ nhiệm vụ trên trong một lượt, tự review kết quả trước khi bàn giao.

Sau khi hoàn thành Phase 01, hãy dừng lại để tôi kiểm tra và tích hợp kết quả.

Chưa thực hiện phần phát triển độc lập của F5–F11.

---
## PA6 Request 04 — Phase 02, F5–F7

Tool: Claude
Input: Phase 01 FINAL_SOURCE, integrated at d947fb3
Related AI-LOG entry: PA6-03

# CLUBFLOW PA6 – PROMPT 04
# IMPLEMENTATION PHASE 02
# APPLICATION SUBMISSION, CV MANAGEMENT, MY APPLICATIONS,
# APPLICATION SCREENING, UI/UX AND REAL-BACKEND VERIFICATION

Chúng ta đã hoàn thành các nhiệm vụ trước:

1. Phase 00 – Project Context and Requirement Analysis.
2. Phase 01.1A – Authentication and Session Isolation Verification.
3. Implementation Phase 01 – F1–F4, Campaign Management, Interview Setup and PA6 Demo Environment.

Bây giờ chúng ta tiếp tục thực hiện IMPLEMENTATION PHASE 02.

Đây là một nhiệm vụ phát triển source code hoàn chỉnh.

Tôi muốn bạn thực hiện toàn bộ công việc được giao trong cùng một lượt, bao gồm:

- Nghiên cứu implementation hiện tại.
- Đối chiếu rubric.
- Phát hiện lỗi.
- Viết regression tests.
- Hoàn thiện chức năng còn thiếu.
- Sửa lỗi thực tế.
- Kiểm tra Frontend và Backend.
- Kiểm tra dữ liệu PostgreSQL.
- Kiểm tra giao diện.
- Chạy automated tests.
- Chạy browser integration tests.
- Build production.
- Review lại những thay đổi.
- Lưu verification evidence.
- Đóng gói kết quả theo từng checkpoint.

Không dừng lại sau khi phân tích để chờ tôi yêu cầu bắt đầu code.

Không chia nhiệm vụ này thành nhiều lượt trao đổi nhỏ.

Bạn có thể tự chia thành các checkpoint nội bộ và thực hiện liên tục cho đến khi hoàn thành toàn bộ phạm vi.

==================================================
1. BASELINE – ĐẶC BIỆT QUAN TRỌNG
==================================================

Hiện tại tôi CHƯA tích hợp gói Phase 01 vào repository trên MacBook của mình.

Tôi sẽ tự thực hiện việc tích hợp sau.

Bạn không cần chờ tôi tích hợp Phase 01.

Tôi muốn bạn tiếp tục phát triển trực tiếp trên kết quả cuối cùng mà bạn đã hoàn thành trong lượt trước.

File đầu vào:

ClubFlow_PA6_Phase01_Implementation.zip

SHA-256 của file ZIP được xác nhận:

a1a6c8337dd68f172794f884c423250bfcba0001dc053d327d7db91971de9477

Kích thước:

62,130,830 bytes.

Baseline thực tế của nhiệm vụ này là:

ClubFlow_PA6_Phase01_Implementation/
FINAL_SOURCE/
ClubFlow/

Đây là trạng thái source code sau khi đã áp dụng đầy đủ bảy checkpoint của Phase 01.

Nếu bạn vẫn còn workspace từ Phase 01, có thể sử dụng lại workspace đó sau khi xác nhận nội dung source code tương ứng với FINAL_SOURCE trong ZIP.

Đọc lại:

- 00_DELIVERY_GUIDE.md.
- Các PACKAGE.md của Phase 01.
- FINAL_SOURCE/ClubFlow/.
- docs/pa6/demo-environment.md.
- docs/verification/pa6/phase01-f1-f4/.
- client/tests/pa6/.
- Các server tests và helper PA6 mới.

Git baseline ban đầu trước Phase 01:

197cd295de320feefdbc87353bfe1105f1927f8a

Tuy nhiên, commit 197cd29 chưa chứa những thay đổi Phase 01 vừa được bàn giao.

Không sử dụng trực tiếp bản cũ 197cd29 làm baseline rồi bỏ qua các thay đổi Phase 01.

Không quay lại bản PA5.

Không ghi đè source code mới bằng source code cũ.

Nếu FINAL_SOURCE không có thư mục .git, đây là điều đã được dự kiến trong cách đóng gói Phase 01.

Không tạo Git history giả để thay thế.

Nếu cần tạo Git repository tạm chỉ để so sánh và tạo sequential patches, phải ghi rõ đây là technical baseline trong môi trường xử lý riêng.

Không coi commit kỹ thuật tạm là commit của nhóm trên GitHub.

==================================================
2. NHỮNG KẾT QUẢ PHASE 01 CẦN BẢO TOÀN
==================================================

Kết quả Phase 01 mà bạn vừa báo cáo:

- F1–F4 chưa phát hiện lỗi chức năng cần thay đổi implementation.
- PA6 demo seed riêng.
- npm run seed:pa6.
- 19 server tests bổ sung.
- Tổng 68 server tests.
- Campaign and setup browser checks: 22/22.
- Real backend main flow: 16/16.
- Authentication official checks: 8/8.
- Ba shared-context authentication checks vẫn thất bại theo giới hạn đã biết.
- Default PA4/PA5 seed được giữ nguyên.
- Client production build hiện tại được bảo toàn.
- Chưa nâng cấp dependency.

Phải giữ lại toàn bộ những thay đổi hợp lệ từ Phase 01.

Đặc biệt bảo toàn:

- server/src/db/seed-pa6.js.
- server/src/fixtures/pa6-demo.json.
- server/testing/pa6.js.
- server/test/pa6-seed.test.js.
- Các test PA6 mới khác.
- client/tests/pa6/real-backend.mjs.
- client/tests/pa6/campaign-setup.mjs.
- client/tests/pa6/main-flow.mjs.
- client/tests/pa6/auth-session-isolation.mjs.
- docs/pa6/demo-environment.md.
- Toàn bộ verification evidence của Phase 01.

Không thay đổi cơ chế Authentication hoặc Session Storage trong lượt này.

Không thực hiện nâng cấp major version của Vite, React Router hoặc các dependency khác trong lượt này.

Không sửa lỗi symbolic link của default seed.js trong lượt này.

Không đưa thêm browser checks vào CI khi chưa có quyết định của nhóm.

Không thay đổi những human decisions còn pending từ Phase 01.

==================================================
3. MỤC TIÊU CHÍNH CỦA PHASE 02
==================================================

Hoàn thiện toàn bộ phạm vi sau:

F5 – Apply: 7 points.
F6 – My Applications: 4 points.
F7 – Application Review: 7 points.

Tổng trọng số: 18/60 điểm Final Build.

Business Rules liên quan trực tiếp:

- R2: Application submission conditions.
- R3: Duplicate application prevention.
- R4: Independent application screening.

Security Checks liên quan:

- S4: Authorization and resource ownership.
- S5: CV upload and access requirements.

Hãy xác định lại nội dung chính xác của từng rule theo tài liệu dự án.

Ngoài ra:

- Khắc phục lỗi Retry của Application Review từng được giảng viên chỉ ra ở PA3.
- Hoàn thiện trải nghiệm nộp hồ sơ.
- Kiểm tra các trường hợp validation.
- Kiểm tra khả năng xử lý dữ liệu thật.
- Kiểm tra tính độc lập của nhiều application thuộc cùng applicant.
- Kiểm tra thống kê.
- Kiểm tra search, filter, sort, pagination.
- Kiểm tra CSV export.
- Kiểm tra CV viewer.
- Kiểm tra drawer.
- Kiểm tra responsive và accessibility.
- Kiểm tra tích hợp với scheduling và results hiện có.

Không mở rộng phạm vi sang phát triển độc lập F8–F11.

==================================================
4. TÀI LIỆU VÀ SOURCE CODE CẦN NGHIÊN CỨU
==================================================

Trước khi triển khai, đọc lại những nội dung có liên quan từ:

- ClubFlow Final Project Brief.
- PA6 Rubric.
- Product Owner decisions đã được lưu trong repository.
- AGENTS.md.
- HARNESS.md.
- BACKEND.md.
- FRONTEND.md.
- docs/harness/PA4-engineering-rules.md.
- docs/api/04-applications.md.
- docs/api/05-screening.md.
- Các API Contract liên quan đến CV, schedule, assessment và result.

Đọc kỹ implementation thực tế.

Frontend:

- ApplyPage.jsx.
- MyApplicationsPage.jsx.
- MyApplicationPage.jsx.
- ApplicationReviewPage.jsx.
- ApplicantHome.jsx.
- pages/apply/.
- pages/review/.
- ApplicationForm.
- ReviewDrawer.
- Các component CV viewer.
- Các validation utilities.
- API client.
- useApiData và những hooks liên quan.
- Shared components.
- CSS của form, table, drawer và responsive layout.

Backend:

- server/src/domain/applications.mjs.
- server/src/domain/screening.mjs.
- server/src/domain/csv.mjs.
- server/src/uploads.js.
- server/src/auth.js.
- server/src/resources.js.
- server/src/domain/store.mjs.
- server/src/db/recruitment.js.
- server/src/db/schema.sql.
- Những module kiểm tra quyền sở hữu và truy xuất CV.

Tests:

- server/test/applications.test.js.
- server/test/screening.test.js.
- server/test/boundaries.test.js.
- server/test/marking-checks.test.js.
- Các test upload, ownership và validation hiện có.
- client/tests/browser/c5-c6-applicant.mjs.
- client/tests/browser/c5-c7-modes.mjs.
- client/tests/browser/c5-c7-corrections.mjs.
- client/tests/browser/c5-identity.mjs.
- client/tests/browser/c7-review.mjs.
- client/tests/browser/review-fixes.mjs.
- Các test mới trong client/tests/pa6/.

Xác định chính xác đường dẫn và tên file trong source code hiện tại.

Không giả định tất cả các file được liệt kê đều tồn tại hoặc có cùng tên.

==================================================
5. F5 – APPLICATION SUBMISSION
==================================================

Đây là phần cần kiểm tra xuyên suốt từ giao diện đến PostgreSQL.

5.1. Application form

Kiểm tra toàn bộ form ứng tuyển hiện tại.

Đảm bảo có đầy đủ những trường theo đề bài và API Contract:

- Student information.
- Student identifier nếu được yêu cầu.
- Full name.
- Email và thông tin liên quan theo contract.
- Position.
- PDF CV.
- Motivation statement.
- Availability windows.

Phân biệt thông tin nào thuộc tài khoản đã đăng nhập và thông tin nào người dùng được phép chỉnh sửa.

Không cho phép dữ liệu gửi lên thay đổi identity của người dùng trái với nghiệp vụ.

Kiểm tra:

- Trường bắt buộc.
- Giá trị rỗng.
- Giá trị chỉ chứa khoảng trắng.
- Unicode và tiếng Việt.
- Dữ liệu có ký tự hợp lệ.
- Dữ liệu nằm tại biên giới hạn.
- Nội dung lỗi tại đúng vị trí.
- Giữ dữ liệu hợp lệ sau khi validation thất bại.

Không tự ý thêm trường mới nếu không thuộc phạm vi.

5.2. CV upload

Kiểm tra chính xác quy định:

- CV định dạng PDF.
- Tối đa 5 MB.
- Theo contract hiện tại là 5,242,880 bytes.
- Một file cho mỗi application.
- Kiểm tra cả Frontend và Backend.

Các trường hợp cần kiểm tra bằng dữ liệu thử nghiệm hợp lệ:

1. PDF hợp lệ dưới giới hạn.
2. PDF đúng giới hạn 5,242,880 bytes.
3. PDF vượt giới hạn một byte.
4. File rỗng.
5. Không chọn file.
6. File không phải PDF.
7. File có đuôi PDF nhưng nội dung không đáp ứng quy tắc PDF hiện tại.
8. File PDF có tên chứa tiếng Việt hoặc khoảng trắng.
9. Số lượng file vượt yêu cầu.
10. Người dùng chọn lại file sau khi validation thất bại.
11. Người dùng thay thế file trước khi submit.

Đối chiếu API Contract:

- Giới hạn kích thước được tính theo file.
- Kiểm tra nội dung theo quy định hiện tại về PDF signature.
- Không dựa hoàn toàn vào filename hoặc MIME type.
- Không tự thay đổi định nghĩa PDF vượt quá contract đã xác nhận.

Kiểm tra hành vi của client và server có nhất quán hay không.

Nếu file không hợp lệ:

- Không tạo application.
- Không tạo bản ghi CV không hợp lệ.
- Không để lại file tạm ngoài ý muốn.
- Không xóa dữ liệu hợp lệ trước đó.
- Không trả về lỗi hệ thống không cần thiết.
- Thông báo rõ nguyên nhân.

Không sử dụng CV hoặc thông tin cá nhân thật.

5.3. Motivation statement

Theo contract hiện tại, giới hạn tối đa 300 từ.

Kiểm tra:

- 0 từ.
- 1 từ.
- 299 từ.
- 300 từ.
- 301 từ.
- Nhiều khoảng trắng.
- Xuống dòng.
- Tab.
- Tiếng Việt.
- Dấu câu.
- Khoảng trắng ở đầu và cuối.

Đối chiếu cách đếm từ giữa Frontend và Backend.

Không tự xây dựng cách đếm từ khác với quy định của contract.

Kiểm tra word counter nếu giao diện hiện có.

Đảm bảo người dùng có thể nhận biết giới hạn trước khi gửi.

Không làm mất nội dung đã nhập nếu vượt 300 từ.

5.4. Availability selection

Kiểm tra quy định hiện tại về số lượng availability windows tối thiểu.

Theo những phase trước, hệ thống yêu cầu Applicant chọn ít nhất ba windows.

Hãy xác minh lại với Product Owner decisions và API Contract.

Kiểm tra:

- Không chọn khung giờ.
- Chọn ít hơn mức tối thiểu.
- Chọn đúng mức tối thiểu.
- Chọn nhiều hơn mức tối thiểu.
- Chọn và bỏ chọn.
- Khung giờ phải thuộc chiến dịch hiện tại.
- Không lưu các giá trị không hợp lệ.
- Không làm mất lựa chọn sau lỗi submit.

Đảm bảo dữ liệu được sử dụng chính xác cho quá trình Generate Schedule ở F8.

5.5. Duplicate application – R3

Đây là yêu cầu trọng tâm.

Một sinh viên được ứng tuyển nhiều vị trí trong cùng chiến dịch nhưng chỉ có một application cho mỗi vị trí.

Kiểm tra:

- Applicant nộp vị trí thứ nhất thành công.
- Applicant nộp vị trí thứ hai thành công.
- Hai hồ sơ có ID khác nhau.
- Hai vị trí được lưu độc lập.
- Nộp lại vị trí thứ nhất phải mở hồ sơ đã tồn tại.
- Không tạo hồ sơ thứ ba ngoài ý muốn.
- Không thay đổi nội dung hồ sơ cũ khi người dùng nộp trùng.
- Không tạo thêm CV không được sử dụng.
- Xử lý đúng phản hồi 409 DUPLICATE_APPLICATION nếu contract quy định.
- Ngăn việc nhấn Submit liên tục tạo nhiều bản ghi.
- Bảo toàn cơ chế kiểm soát đồng thời ở Backend và database hiện tại.

Kiểm tra các existing concurrency tests trước khi bổ sung test mới.

Không thay đổi unique constraint hoặc transaction mechanism nếu chưa có lỗi thực tế và lý do phù hợp.

5.6. Campaign closed – R2

Kiểm tra ít nhất hai tình huống riêng:

Trường hợp A:

- Campaign đã đóng trước khi Applicant mở form.

Trường hợp B:

- Applicant mở form khi campaign còn hoạt động.
- Applicant nhập thông tin, chọn CV, nhập statement và chọn availability.
- Executive đóng nhận đơn ở một browser context khác.
- Applicant tiếp tục submit form đang mở.

Đây là hai trạng thái khác nhau và cần kiểm tra riêng.

Đặc biệt với trường hợp B:

- Backend phải từ chối hồ sơ.
- Giao diện hiển thị lý do campaign đã đóng.
- Không tạo application.
- Không tự động điều hướng làm mất toàn bộ dữ liệu hợp lệ.
- Giữ lại thông tin người dùng đã nhập trong phạm vi có thể.
- Không tự động submit lại.
- Kiểm tra hành vi của file input theo giới hạn trình duyệt.

Đây là yêu cầu được giảng viên nêu trực tiếp ở F5, cần có regression test nếu chưa được bao phủ.

5.7. Delayed requests and navigation

Bảo toàn các lỗi đã được khắc phục từ PA3:

- Response tới muộn không được điều hướng người dùng khỏi màn hình hiện tại.
- Response của application cũ không được ghi đè form mới.
- Submit thành công sau khi người dùng đã rời trang không được tự động kéo người dùng quay lại.
- Duplicate response đến muộn cũng phải được xử lý phù hợp.

Không làm mất các regression assertions liên quan đến commit 1bfe4b1.

==================================================
6. F6 – MY APPLICATIONS
==================================================

Kiểm tra Application List và Application Detail của Applicant.

6.1. Application list

Đảm bảo:

- Hiển thị mỗi application thành một bản ghi độc lập.
- Hiển thị đúng vị trí, thông tin chiến dịch và trạng thái.
- Một Applicant có thể nhìn thấy nhiều application của mình.
- Không gộp nhiều vị trí thành một hồ sơ.
- Không hiển thị application thuộc Applicant khác.
- Empty state rõ ràng khi chưa có hồ sơ.
- Reload không mất dữ liệu.
- Điều hướng đến đúng application detail.

6.2. Application status lifecycle

Kiểm tra từng trạng thái có liên quan:

- Submitted.
- Shortlisted.
- Rejected.
- Confirmed interview.
- Published final result.

Đối chiếu tên trạng thái thực tế với Product Owner decisions và API Contract.

Không tự tạo thêm trạng thái nếu domain hiện tại không định nghĩa.

Đảm bảo:

- Shortlisted không bị hiển thị như Passed.
- Shortlisted không đồng nghĩa đã có lịch chính thức.
- Draft interview schedule chưa được công bố không bị hiển thị như Confirmed.
- Kết quả chưa Publish không được hiển thị.
- Rejected chỉ ảnh hưởng đúng application.

6.3. Independent applications

Sử dụng cùng một Applicant nộp hai vị trí.

Kiểm tra ít nhất các tổ hợp:

- Submitted / Submitted.
- Shortlisted / Submitted.
- Shortlisted / Rejected.
- Shortlisted / Shortlisted.
- Pass / Fail sau khi công bố kết quả.

Trong từng trường hợp:

- Trạng thái của application còn lại không bị thay đổi ngoài ý muốn.
- Applicant xem đúng vị trí.
- Không nhầm CV.
- Không nhầm statement.
- Không nhầm thông tin lịch.
- Không nhầm kết quả.
- Không nhầm notification.

Có thể sử dụng test fixture riêng cho những tổ hợp loại trừ lẫn nhau.

Không ép toàn bộ trạng thái vào một luồng duy nhất nếu nghiệp vụ không cho phép.

6.4. Interview schedule visibility

Kiểm tra:

- Trước khi confirm, Applicant không được xem lịch nháp như lịch chính thức.
- Sau confirm, Applicant thấy đúng ngày, thời gian và phòng.
- Hai application có thể có hai lịch khác nhau.
- Dữ liệu đúng sau reload.
- Thông tin vẫn được duy trì khi chuyển sang giai đoạn kết quả.

6.5. Result visibility

Kiểm tra:

- Executive lưu Pass/Fail nhưng chưa công bố.
- Applicant chưa thấy kết quả.
- Sau Publish, Applicant thấy đúng kết quả từng application.
- Không hiển thị kết quả của người khác.
- Notification hiện đúng application liên quan.

Chỉ điều chỉnh implementation thuộc phạm vi My Applications nếu phát hiện lỗi.

Các vấn đề độc lập thuộc Results hoặc Notifications ghi nhận cho Phase 03.

6.6. Authorization – S4

Kiểm tra bằng tài khoản demo:

- Hai Applicant có hồ sơ khác nhau.
- Mỗi tài khoản chỉ nhận được dữ liệu thuộc quyền sở hữu.
- Quyền truy cập application detail được kiểm tra tại Backend.
- Quyền truy cập CV được kiểm tra đúng vai trò.
- Không hiển thị hoặc trả về ghi chú nội bộ cho Applicant.
- Không có dữ liệu của tài khoản trước còn hiển thị khi chuyển tài khoản.
- Phản hồi bị từ chối không làm mất session hợp lệ.

Tái sử dụng các test ownership đã có.

Chỉ kiểm thử trên bản sao cục bộ và dữ liệu thử nghiệm của dự án.

Không thực hiện kiểm thử trên dịch vụ bên ngoài.

==================================================
7. F7 – APPLICATION REVIEW
==================================================

Đây là trọng tâm lớn nhất của Phase 02.

Rà soát toàn bộ màn hình ApplicationReviewPage, ReviewDrawer, các hooks liên quan và Backend screening.

7.1. Statistics

Kiểm tra tính chính xác của:

- Total applications.
- Total applicants.
- Submitted count.
- Shortlisted count.
- Rejected count.
- Những thống kê hiện có khác.

Đặc biệt:

Một Applicant nộp hai vị trí phải được tính là:

- 2 applications.
- 1 unique applicant.

Kiểm tra thống kê sau:

- Nộp hồ sơ mới.
- Shortlist.
- Reject.
- Reload.
- Search.
- Filter.
- Pagination.

Xác định thống kê đang tính theo toàn chiến dịch hay theo kết quả lọc dựa trên contract.

Không thay đổi quy tắc thống kê nếu implementation đã phù hợp.

7.2. Search

Kiểm tra tìm kiếm theo những trường dữ liệu được hỗ trợ.

Xem xét:

- Từ khóa có kết quả.
- Từ khóa không có kết quả.
- Khoảng trắng.
- Tên tiếng Việt.
- Tên có dấu.
- Xóa từ khóa.
- Thay đổi từ khóa liên tục.
- Request cũ đến sau request mới.
- Kết hợp tìm kiếm và filter.

Không tự bổ sung quy tắc tìm kiếm không dấu nếu chưa được yêu cầu.

Giữ nguyên contract hiện tại nếu phù hợp.

7.3. Filter

Kiểm tra các bộ lọc đang được hỗ trợ:

- Application status.
- Position.
- Department.
- Những bộ lọc khác theo contract.

Kiểm tra:

- Lọc riêng từng tiêu chí.
- Kết hợp nhiều tiêu chí.
- Reset filters.
- Không có kết quả.
- Lọc khi đang ở trang khác trang đầu.
- Mở và đóng Drawer.
- Thực hiện Shortlist hoặc Reject.
- Reload hoặc chuyển route theo yêu cầu hiện có.

Khi đóng Drawer phải giữ lại bộ lọc hiện tại theo PA6.

7.4. Sorting

Kiểm tra các cột được hỗ trợ sắp xếp.

- Ascending.
- Descending.
- Chuyển cột sắp xếp.
- Kết hợp filter và pagination.
- Thứ tự ổn định khi nhiều hồ sơ có cùng giá trị sort.

Phase 01 đã ghi nhận rằng A01 và A02 có thể có cùng submittedAt do demo clock.

Vì vậy phải kiểm tra trường hợp:

- Hai application có cùng submittedAt.
- Pagination hoặc reload không làm hồ sơ xuất hiện lặp hoặc biến mất.
- Có tie-breaker ổn định theo contract hoặc implementation phù hợp.

Không thay đổi demo clock chỉ để tránh trường hợp hai application trùng thời gian.

7.5. Pagination

Bộ seed PA6 bắt đầu với 0 application và main flow chỉ tạo hai application.

Như vậy dữ liệu main flow không đủ để chứng minh pagination.

Hãy sử dụng dữ liệu kiểm thử độc lập có số lượng application lớn hơn page size.

Có thể sử dụng default fixture hoặc tạo dữ liệu thông qua test fixture riêng.

Kiểm tra:

- Trang đầu.
- Trang giữa nếu có.
- Trang cuối.
- Trang cuối không đủ page size.
- Đổi filter khi đang ở trang cuối.
- Thay đổi sort.
- Thay đổi search.
- Không có kết quả.
- Dữ liệu giảm sau hành động xét duyệt.
- Không trùng hồ sơ giữa hai trang.
- Không bỏ sót hồ sơ.

Không bổ sung hàng loạt application vào PA6 demo seed chỉ để phục vụ test pagination.

7.6. Application Review Drawer

Kiểm tra:

- Mở đúng hồ sơ được chọn.
- Hiển thị đúng thông tin sinh viên.
- Position.
- Thời điểm nộp.
- Motivation statement.
- CV.
- Screening status.
- Internal note.
- Các hành động được phép.

Kiểm tra thêm:

- Đóng Drawer giữ nguyên danh sách và filters.
- Chuyển nhanh giữa hai hồ sơ không hiển thị nhầm dữ liệu.
- Request cũ không ghi đè hồ sơ đang được xem.
- Không hiển thị CV của hồ sơ trước trong khi chờ hồ sơ mới.
- Tránh tình trạng Drawer che toàn bộ danh sách ở desktop.
- Ở kích thước nhỏ, thông tin vẫn có thể đọc và thao tác được.
- Không mất các nút hành động.
- Không có vùng nội dung bị cắt hoặc không thể cuộn.

7.7. CV viewer

Phase 01 ghi nhận rằng một số test cũ kiểm tra `.cv-viewer object`
phụ thuộc PDF viewer của Chrome, trong khi headless Chromium có thể không hỗ trợ.

Hãy phân biệt:

- Backend có trả đúng file PDF không.
- File được trả có đúng application không.
- Giao diện cung cấp cách xem CV phù hợp không.
- Trình duyệt có hỗ trợ embedded PDF viewer hay không.

Không sửa test cũ chỉ để che giấu giới hạn của headless Chromium.

Kiểm tra các trường hợp:

- Executive mở CV hợp lệ.
- CV được gắn đúng hồ sơ.
- Hai application khác nhau có thể sử dụng hai CV khác nhau.
- CV có thể được truy cập lại sau reload.
- CV vẫn tồn tại sau restart Backend.
- Không hiển thị CV trước đó khi chuyển hồ sơ.
- Có phương án mở hoặc tải CV khi trình duyệt không hỗ trợ hiển thị nhúng nếu cần.

Nếu bổ sung fallback, phải duy trì cơ chế phân quyền hiện tại.

Không chuyển CV thành file public chỉ để browser viewer hoạt động.

Kiểm tra bằng PDF mẫu của nhóm.
Không sử dụng CV thật.

7.8. Internal notes

Kiểm tra:

- Executive có thể thêm ghi chú.
- Chỉnh sửa và lưu ghi chú.
- Dữ liệu còn sau reload.
- Ghi chú chỉ thuộc đúng application.
- Ghi chú không bị ghi đè khi xem application khác.
- Không làm thay đổi trạng thái hồ sơ nếu chỉ lưu note.
- Applicant không thể xem ghi chú nội bộ.
- Interviewer không thể xem ghi chú nội bộ.
- Không đưa internal note vào những response không được phép.
- Đối chiếu nội dung CSV với contract để tránh xuất thông tin không thuộc phạm vi.

Bảo toàn regression tests từ PA3 liên quan đến Save note và rejection message.

7.9. Shortlist and Reject – R4

Kiểm tra:

- Shortlist một hồ sơ Submitted.
- Reject một hồ sơ Submitted.
- Những thay đổi quyết định được phép theo Product Owner decisions.
- Những thay đổi bị cấm sau khi khóa.
- Điều kiện hoặc nội dung rejection message nếu được yêu cầu.
- Hộp xác nhận nếu đang có.
- Hủy thao tác không làm thay đổi dữ liệu.
- Không gửi quyết định hai lần khi người dùng nhấn liên tục.
- Cập nhật thống kê đúng.
- Dữ liệu trên Applicant được đồng bộ sau reload hoặc khi tải lại.
- Không ảnh hưởng hồ sơ khác của cùng Applicant.

Sau khi Confirm Schedule:

- Các thao tác screening bị khóa theo contract.
- Backend thực hiện kiểm tra độc lập.
- Giao diện phản ánh đúng trạng thái read-only.

7.10. CSV Export

Đây là chức năng được nêu trực tiếp trong F7.

Kiểm tra:

- Export tạo file CSV thực tế.
- Tên file và header hợp lý.
- Dữ liệu khớp với phạm vi export được quy định.
- Cột không bị lệch.
- Tên tiếng Việt hiển thị đúng.
- Dữ liệu chứa dấu phẩy, dấu nháy và xuống dòng được xử lý đúng.
- Không xuất thừa dữ liệu ngoài phạm vi người dùng được phép xem.
- Xác định export áp dụng cho toàn bộ danh sách hay bộ lọc hiện tại theo API Contract.
- Không mặc định chỉ export trang hiện tại khi contract yêu cầu toàn bộ kết quả.
- Không làm thay đổi dữ liệu.
- Chỉ role hợp lệ được thực hiện export.

Sử dụng những test có giá trị thực tế.

Không thay đổi format CSV đang được API Contract quy định nếu chưa có lý do chính đáng.

==================================================
8. BẮT BUỘC KIỂM TRA VÀ XỬ LÝ FEEDBACK RETRY TỪ PA3
==================================================

Đây là feedback nguyên văn của giảng viên:

"On the application review screen the campaign and the list each have their own Retry, so after a failure the user must click twice."

Đây là một lỗi trải nghiệm đã từng khiến nhóm bị trừ điểm.

Theo phân tích trước đây, ApplicationReviewPage.jsx vẫn sử dụng:

campaign.reload

và:

list.reload

cho hai vùng dữ liệu riêng.

Trong khi file đã có một hàm:

reloadAll()

Hãy kiểm tra implementation hiện tại và tái hiện tình huống.

8.1. Các trường hợp cần kiểm tra

CASE A:

- Campaign request thất bại.
- Application list request thành công.

CASE B:

- Campaign request thành công.
- Application list request thất bại.

CASE C:

- Campaign request và application list request cùng thất bại.

CASE D:

- Người dùng Retry sau khi Backend hoạt động bình thường trở lại.

CASE E:

- Sau khi Retry, một request phục hồi thành công và request còn lại vẫn thất bại.

CASE F:

- Người dùng nhấn Retry khi request trước vẫn đang xử lý.

CASE G:

- Người dùng rời màn hình khi Retry chưa hoàn tất.

8.2. Hành vi mong muốn

Khi cả hai nguồn dữ liệu cùng thất bại:

- Một thao tác Retry phải đủ để yêu cầu tải lại toàn bộ dữ liệu bị lỗi.
- Không bắt người dùng thực hiện hai thao tác độc lập.
- Không tự động Retry vô hạn.
- Không tạo request lặp không cần thiết.
- Không làm mất filters, search, sort hoặc pagination hợp lệ.
- Không tự động đăng xuất người dùng khi gặp lỗi 500 hoặc network error.
- Không để response cũ ghi đè response mới.
- Nếu chỉ một nguồn dữ liệu bị lỗi, xử lý phù hợp và hạn chế việc tải lại không cần thiết.

8.3. Implementation

Không chỉ thay tên hai callback một cách máy móc.

Hãy xem xét:

- Loading state.
- Error state.
- Request cancellation.
- Existing hooks.
- useCallback.
- React effects.
- Refresh after screening.
- Existing reloadAll behaviour.
- Quy tắc Retry trong AGENTS.md.

Chọn thay đổi tối thiểu nhưng giải quyết đúng tình huống mà giảng viên đã nêu.

8.4. Regression evidence

Tôi muốn có regression test riêng cho vấn đề này nếu xác nhận còn tồn tại.

Hãy cố gắng lưu lại:

1. Test tái hiện lỗi trước khi sửa.
2. Kết quả thất bại thực tế.
3. Implementation sau khi sửa.
4. Kết quả cùng test sau khi sửa.
5. Các kiểm thử liên quan vẫn hoạt động.

Ưu tiên tái hiện bằng browser test và cơ chế điều khiển lỗi phù hợp với hệ thống kiểm thử hiện tại.

Có thể sử dụng controlled request failure trong test để kiểm tra Frontend.
Phân biệt điều này với kiểm thử real Backend integration.

Không tạo ra một lỗi giả trong production code để có bằng chứng RED.

==================================================
9. UI/UX, RESPONSIVE AND ACCESSIBILITY REVIEW
==================================================

Ngoài F5–F7, nhiệm vụ này bao gồm kiểm tra giao diện chung của hệ thống ở mức phù hợp.

Trọng tâm là:

- Apply.
- My Applications.
- Application Detail.
- Application Review.
- Review Drawer.
- CV viewer.
- Filters.
- Tables.
- Pagination.
- Error and feedback components.

Sau đó thực hiện smoke review giao diện ở màn hình F1–F4 và F8–F11 để phát hiện các lỗi giao diện dùng chung.

Không thiết kế lại toàn bộ sản phẩm.

Không thay đổi màu sắc, typography hay layout chủ đạo nếu không có vấn đề thực tế.

9.1. Viewport coverage

Kiểm tra tối thiểu:

- 360px.
- 768px.
- 1280px.

Nếu có thể kiểm tra thêm 390px và 1440px.

Kiểm tra:

- Horizontal overflow.
- Nội dung bị cắt.
- Nút bấm không thể thao tác.
- Bảng bị tràn.
- Badge bị ngắt từng chữ cái.
- Label bị ngắt giữa từ.
- Drawer che mất thông tin quan trọng.
- Modal vượt quá viewport.
- Form không thể cuộn.
- Dropdown bị khuất.
- Thông báo lỗi nằm ngoài vùng nhìn thấy.
- Khoảng cách và kích thước vùng bấm.
- Text dài.
- Tên tiếng Việt dài.
- Tên file CV dài.
- Motivation statement 300 từ.

9.2. Accessibility

Kiểm tra các vấn đề liên quan:

- Form label và input.
- Error messages liên kết đúng trường.
- Heading hierarchy.
- Semantic buttons.
- Keyboard navigation.
- Focus khi mở và đóng Drawer.
- Escape để đóng nếu phù hợp với component hiện tại.
- Focus visibility.
- Accessible names.
- Live region cho thông báo quan trọng nếu cần.
- Không sử dụng màu sắc làm phương tiện duy nhất phân biệt trạng thái.

Đặc biệt lưu ý feedback PA2 về semantic HTML và touch targets.

Không tự nhận W3C validation thành công nếu chưa chạy được checker thực tế.

9.3. Common UI improvements

Nếu phát hiện lỗi tại shared components:

- Chỉ sửa khi ảnh hưởng thực tế đến phạm vi nhiệm vụ.
- Xác định tất cả màn hình sử dụng component đó.
- Kiểm tra regression trên những màn hình bị ảnh hưởng.
- Không tạo CSS override rộng có thể phá vỡ màn hình khác.
- Ưu tiên sử dụng design tokens và spacing scale hiện tại.

Nếu phát hiện lỗi độc lập tại F8–F11 không thuộc shared UI, ghi nhận để xử lý ở Phase 03.

9.4. Visual evidence

Nếu môi trường hỗ trợ browser screenshots:

- Lưu ảnh trước và sau đối với những lỗi giao diện thực sự được sửa.
- Chỉ lưu những ảnh có giá trị chứng minh.
- Không tạo hàng trăm screenshot trùng lặp.
- Không tạo ảnh giả hoặc sửa ảnh để minh họa kết quả.
- Không sử dụng dữ liệu cá nhân thật.

==================================================
10. REAL BACKEND INTEGRATION WITH PA6 DEMO SEED
==================================================

Bắt buộc sử dụng bộ seed PA6 vừa phát triển trong Phase 01 để kiểm chứng khả năng tích hợp nếu môi trường cho phép.

Các đặc điểm hiện tại cần bảo toàn:

- Campaign camp-2026-pa6-demo.
- Draft ban đầu chưa publish.
- 7 demo accounts.
- Room A101 và B203.
- Duration 20 phút.
- Interviewer chưa được gán position cho đến khi Publish.
- Không có application ban đầu.
- Không có schedule, assessment hoặc result ban đầu.
- DEMO_NOW=2026-11-12T09:00:00+07:00.
- DEMO_CLOCK=step.

Không thay đổi seed để đơn giản hóa kiểm thử nếu nghiệp vụ hiện tại đã đúng.

10.1. Scenario A – Main flow

Chạy lại:

1. Khởi tạo PA6 test environment.
2. Executive Publish Campaign.
3. Executive cấu hình Interview Setup.
4. Applicant Student A ứng tuyển Content Writer.
5. Applicant Student A ứng tuyển Communications Officer.
6. Nộp hai file CV mẫu hợp lệ.
7. Xác nhận hai hồ sơ tạo thành công.
8. Thử ứng tuyển lại một vị trí.
9. Xác nhận hồ sơ cũ được mở.
10. Executive xem thống kê.
11. Xác nhận hai application thuộc cùng một applicant.
12. Executive tìm kiếm.
13. Executive lọc dữ liệu.
14. Executive mở Drawer.
15. Xem CV và statement.
16. Lưu internal note.
17. Shortlist application thứ nhất.
18. Xác nhận application thứ hai vẫn Submitted.
19. Applicant kiểm tra trạng thái của hai hồ sơ.
20. Executive Shortlist application thứ hai.
21. Close Applications.
22. Generate Schedule.
23. Tạo applicant conflict.
24. Resolve và Confirm.
25. Applicant xem lịch riêng.
26. Interviewer đánh giá.
27. Executive lưu và công bố Pass/Fail.
28. Applicant xem hai kết quả tương ứng.

Tái sử dụng main-flow.mjs nếu phù hợp.

Không viết lại toàn bộ walkthrough nếu chỉ cần bổ sung những checks riêng của F5–F7.

10.2. Scenario B – Independent screening

Sử dụng môi trường độc lập.

- Một Applicant ứng tuyển hai vị trí.
- Một hồ sơ được Shortlist.
- Một hồ sơ bị Reject.
- Kiểm tra Applicant thấy đúng hai trạng thái.
- Kiểm tra chỉ hồ sơ Shortlisted đi vào scheduling.
- Kiểm tra internal note không bị lộ.

10.3. Scenario C – Campaign closes while applying

Sử dụng hai browser context độc lập.

- Applicant mở form và nhập dữ liệu hợp lệ.
- Executive đóng nhận đơn.
- Applicant submit.
- Kiểm tra lỗi và dữ liệu được giữ lại.

10.4. Scenario D – Review failure and recovery

Kiểm tra:

- Campaign và application list cùng lỗi.
- Người dùng Retry một lần.
- Hệ thống phục hồi.
- Giữ trạng thái lọc.
- Không phát sinh request thừa hoặc response lỗi thời.

10.5. Scenario E – Pagination and export

Sử dụng fixture riêng có đủ application.

- Search.
- Filter.
- Sort.
- Pagination.
- Drawer.
- CSV export.
- Statistics.

10.6. Scenario F – Persistence

- Nộp hồ sơ thật.
- Lưu CV.
- Lưu internal note.
- Quyết định xét duyệt.
- Reload.
- Khởi động lại Backend với cùng database và cấu hình phù hợp.
- Kiểm tra application, CV, note và quyết định còn tồn tại.

Chỉ chạy trên test database hoặc schema riêng.

Không reset hoặc thay đổi dữ liệu thật của nhóm.

==================================================
11. TEST-FIRST, CODE QUALITY AND REGRESSION
==================================================

Tuân thủ các quy định hiện tại trong AGENTS.md.

Khi phát hiện một lỗi:

1. Xác định expected behaviour.
2. Tạo regression test phù hợp.
3. Chạy trên trạng thái trước khi sửa.
4. Lưu kết quả thực tế.
5. Sửa code tối thiểu.
6. Chạy lại cùng test.
7. Chạy những regression tests liên quan.
8. Kiểm tra lại phạm vi thay đổi.

Phân biệt:

- Lỗi có sẵn từ các PA trước.
- Lỗi mới phát sinh do implementation trong nhiệm vụ này.
- Lỗi do test không đúng.
- Lỗi môi trường.
- Giới hạn của trình duyệt.
- Giới hạn nghiệp vụ đã biết.

Không chuyển một lỗi môi trường thành bằng chứng lỗi sản phẩm.

Không thay đổi hoặc hạ thấp assertion hiện có để code mới pass.

Không thêm eslint-disable.

Không loại bỏ check khỏi CI.

Không thay đổi mock chỉ để che giấu lỗi thật.

Không thay đổi API contract để hợp thức hóa implementation sai.

Nếu một thay đổi contract thật sự cần thiết, thực hiện contract-first và giải thích rõ dependency.

Giữ nguyên:

- React 18.
- Vite hiện tại.
- React Router hiện tại.
- Express.
- PostgreSQL.
- Existing authentication.
- Existing design system.
- Existing PA6 demo seed.
- Existing test harness.

Không bổ sung dependency mới nếu chưa có nhu cầu kỹ thuật rõ ràng.

==================================================
12. FINAL REGRESSION AND BUILD
==================================================

Sau khi hoàn thành những thay đổi, cố gắng chạy đầy đủ:

npm run format:check

npm run lint

npm test

npm --prefix client run build

npm run test:browser

node client/tests/pa6/auth-session-isolation.mjs official

node client/tests/pa6/auth-session-isolation.mjs shared

node client/tests/pa6/campaign-setup.mjs

node client/tests/pa6/main-flow.mjs

Chạy thêm những regression tests mới của Phase 02.

Kiểm tra các browser suites cũ liên quan đến:

- C5.
- C6.
- C7.
- Identity.
- Delayed answers.
- Application review.
- CV.
- Filtering.
- Retry.

Chạy đúng setup và command được repository quy định.

Không mặc định rằng mọi test có cùng cơ chế khởi động.

Tránh chạy đồng thời nhiều browser suites đang sử dụng cùng cổng.

Phase 01 trước đây từng ghi nhận c7-review có dấu hiệu flaky khi nhiều trình duyệt chạy song song.

Nếu một test thất bại:

- Phân tích nguyên nhân.
- Chạy lại độc lập nếu cần.
- Ghi nhận cả lỗi lần đầu.
- Không chỉ giữ kết quả lần chạy thành công.

Baseline cần bảo toàn:

- 68 server tests hiện tại.
- 13 client slot checks.
- 11 client setup checks.
- 22 browser review regression checks.
- 7 application correction checks.
- 22 campaign and setup checks.
- 16 main-flow checks.
- 8 official authentication checks.
- Ba shared-context failures đã biết.

Số lượng test có thể tăng khi bổ sung coverage mới.

Không giảm số lượng test một cách không có lý do.

Nếu thay đổi client/src/, bắt buộc rebuild client/dist theo AGENTS.md.

Đảm bảo:

- Build phản ánh đúng source code mới.
- Không giữ asset cũ không còn được tham chiếu nếu cần loại bỏ.
- Ghi rõ những file generated cần xóa trong package.
- Không tạo nhiều bộ build xung đột.
- Kiểm tra ứng dụng từ build cuối cùng với Backend thật.

==================================================
13. CHECKPOINTS AND DEVELOPMENT EVIDENCE
==================================================

Tôi muốn bạn tự hoàn thành công việc trong một lượt nhưng vẫn tổ chức những thay đổi thành các checkpoint kỹ thuật rõ ràng.

Checkpoint đề xuất:

01. Application and CV regression tests.

02. Application form and CV fixes, nếu cần.

03. My Applications and ownership checks.

04. My Applications fixes, nếu cần.

05. Application Review Retry regression test.

06. Application Review Retry fix.

07. Screening, statistics and CSV verification.

08. Responsive and accessibility corrections, nếu cần.

09. Real backend integration tests.

10. Production build and final verification evidence.

Bạn có thể điều chỉnh thứ tự, gộp các checkpoint liên quan hoặc bỏ checkpoint không có thay đổi cần thiết.

Không tạo checkpoint trống.

Không tạo commit giả để đạt số lượng.

Ưu tiên giữ riêng một cặp test và fix thực tế cho vấn đề Retry, nếu lỗi được tái hiện.

Trong bản sao riêng, bạn được phép sử dụng commit kỹ thuật tạm với danh tính automation minh bạch để ghi lại trình tự thực hiện.

Không sử dụng tên, email, MSSV của thành viên làm danh tính automation.

Không giả danh thành viên nhóm.

Không push lên GitHub.

Không thay đổi repository remote.

Không viết lại lịch sử cũ.

Không tạo commit lùi ngày.

Không ghi nhận sai rằng commit kỹ thuật đã được nhóm thực hiện trên máy thật.

Mỗi checkpoint cần có:

- Mục tiêu.
- Trạng thái đầu vào.
- File thay đổi.
- Regression test.
- Kết quả trước khi sửa.
- Kết quả sau khi sửa.
- Lý do thay đổi.
- Dependency với checkpoint trước.
- Commit message đề xuất.
- Giới hạn chưa kiểm chứng nếu có.

==================================================
14. VERIFICATION EVIDENCE AND AI WORKFLOW
==================================================

Tạo thư mục verification mới, ví dụ:

docs/verification/pa6/phase02-f5-f7/

Không thay đổi evidence Phase 01.

Lưu những nội dung hữu ích:

- Test results.
- Regression before/after.
- Build results.
- Real backend verification.
- UI screenshots khi có giá trị.
- Failure details.
- Environment information.
- Known limitations.
- Commands đã thực hiện.

Không lưu JWT, password, secret, connection string nhạy cảm hoặc hồ sơ thật.

Tôi muốn có thêm một tài liệu bàn giao riêng phục vụ việc ghi nhận AI workflow, có thể đặt bên ngoài thư mục source code chính trong file ZIP:

PHASE02_AI_WORKFLOW_EVIDENCE.md

Trong đó ghi nhận:

1. Những lỗi tồn tại trước khi thực hiện nhiệm vụ.
2. Những giả định ban đầu của AI.
3. Những giả định đã bị test hoặc source code bác bỏ.
4. Những lỗi thực tế do code mới của AI gây ra nếu có.
5. Check nào phát hiện lỗi.
6. Thay đổi nào đã sửa lỗi.
7. Test nào xác nhận việc sửa thành công.
8. Những phương án đã được cân nhắc.
9. Những phương án AI tự loại bỏ và lý do.
10. Những quyết định cần con người review.
11. Những thay đổi đang chờ human approval.

Phân biệt chính xác:

- AI tự sửa đề xuất của mình.
- AI phát hiện lỗi có sẵn.
- AI gây ra một regression mới.
- Con người đã đưa ra quyết định.
- Con người chưa review.

Không tự ghi nhận một lựa chọn của AI thành quyết định của con người.

Không cố tình làm test thất bại để lấy minh chứng.

Không tạo sự cố giả.

Không viết trực tiếp vào:

- AI-LOG.md.
- brief.md.
- HARNESS.md.
- SELF_ASSESSMENT_REPORT.md.

Tôi sẽ tích hợp các tài liệu đó dựa trên quá trình thực tế sau khi nhận kết quả của bạn.

==================================================
15. DELIVERY REQUIREMENTS
==================================================

Hãy bàn giao kết quả theo cấu trúc tương tự Phase 01 mà bạn vừa thực hiện.

Tên file mong muốn:

ClubFlow_PA6_Phase02_Implementation.zip

Ưu tiên cấu trúc:

00_DELIVERY_GUIDE.md

PHASE02_AI_WORKFLOW_EVIDENCE.md

01_.../
    PACKAGE.md
    changes.patch
    files/

02_.../
    PACKAGE.md
    changes.patch
    files/

Các checkpoint tiếp theo theo nhu cầu thực tế.

FINAL_SOURCE/
    ClubFlow/

Trong mỗi PACKAGE.md cần ghi:

- Tên checkpoint.
- Mục tiêu.
- Baseline phụ thuộc.
- Những file được thêm.
- Những file được sửa.
- Những file bị xóa.
- Lệnh kiểm thử.
- Kết quả thực tế.
- Commit message đề xuất.
- Thứ tự áp dụng.

Yêu cầu với changes.patch:

- Patch phải áp dụng được trên trạng thái sau checkpoint trước.
- Checkpoint đầu tiên phải áp dụng được trên FINAL_SOURCE của Phase 01.
- Không tạo patch dựa trực tiếp trên PA5 hoặc commit 197cd29 nếu thiếu các thay đổi Phase 01.
- Giữ nguyên relative paths tính từ repository root.
- Nếu có binary thay đổi, sử dụng cách bàn giao phù hợp.
- Hỗ trợ việc xóa hoặc đổi tên asset production khi cần.

Yêu cầu với files/:

- Chỉ chứa file được thêm hoặc sửa tại checkpoint tương ứng.
- Giữ đúng cấu trúc đường dẫn.
- Không đưa phiên bản cuối của cùng một file vào tất cả checkpoint.

Yêu cầu với FINAL_SOURCE:

- Bao gồm đầy đủ source code sau Phase 01 và tất cả thay đổi Phase 02.
- Có thể sử dụng làm baseline trực tiếp cho Phase 03 tiếp theo.
- Không chứa node_modules.
- Không chứa .env hoặc credentials.
- Không chứa database thật.
- Không chứa CV cá nhân.
- Không chứa Git history giả.
- Không bỏ mất những test hoặc tài liệu đã có ở Phase 01.

Đặc biệt:

Trước khi bàn giao, hãy thử áp dụng tuần tự toàn bộ changes.patch trên một bản sao sạch của FINAL_SOURCE Phase 01.

Kiểm tra:

- Tất cả patch đều áp dụng thành công.
- Không có file ngoài dự kiến.
- Không có patch conflict.
- Không còn file build cũ cần xóa.
- Kết quả sau khi áp dụng toàn bộ patch tương ứng với FINAL_SOURCE Phase 02.
- Có thể sử dụng git apply --check tại từng checkpoint.
- Đối chiếu danh sách file và nội dung cuối.

Ưu tiên tạo một file manifest hoặc checksum để có thể kiểm tra tính toàn vẹn khi bàn giao.

Nếu có thể, cung cấp SHA-256 của ZIP cuối trong phản hồi.

Chỉ bàn giao một phiên bản ZIP cuối cùng đã được xác minh.

==================================================
16. PHẠM VI KHÔNG ĐƯỢC TỰ Ý THAY ĐỔI
==================================================

Không thực hiện các công việc sau:

- Viết lại Authentication hoặc Session Storage.
- Thay đổi quyết định sử dụng browser profiles độc lập.
- Viết lại Campaign Management đã hoàn thiện.
- Thay đổi PA6 Demo Seed chỉ để test pass.
- Viết lại Scheduling Engine.
- Thay đổi thuật toán First-Fit.
- Thay đổi nghiệp vụ Assessment.
- Thay đổi Result Publication ngoài phạm vi hiển thị My Applications.
- Nâng cấp major dependency.
- Thay đổi kiến trúc toàn hệ thống.
- Thay đổi CI workflow.
- Đổi tên các vai trò.
- Thêm chức năng ngoài Building Scope.
- Tạo report PA6.
- Tạo slide.
- Tạo video.
- Tự xác định tỷ lệ đóng góp.
- Tự chấm điểm nhóm.
- Push hoặc commit lên GitHub của nhóm.
- Ghi tên thành viên vào code.
- Sửa lịch sử các milestone trước.

Nếu phát hiện vấn đề thuộc phạm vi Phase 03 hoặc Final Integration, ghi rõ vào Outstanding Findings.

==================================================
17. HÌNH THỨC PHẢN HỒI CUỐI CÙNG
==================================================

Trả lời bằng tiếng Việt.

Code, comments, test names, commit messages và tài liệu kỹ thuật sử dụng tiếng Anh.

Không sử dụng emoji.

Ưu tiên dành thời gian cho việc thực hiện, kiểm thử và đóng gói.

Phần phản hồi chỉ cần tập trung vào những kết quả quan trọng, không cần diễn giải lại toàn bộ yêu cầu tôi đã gửi.

Cấu trúc phản hồi:

1. Executive summary.

- Những gì đã hoàn thành.
- Những lỗi thực sự phát hiện.
- Những lỗi đã sửa.
- Những chức năng vốn đã hoạt động đúng.
- Những giới hạn còn lại.

2. F5–F7 verification matrix.

| ID | Requirement | Previous behaviour | Change | Verification | Status |

3. Application Review Retry.

- Có tái hiện được feedback PA3 không?
- Nguyên nhân cụ thể.
- Hành vi trước và sau khi sửa.
- Regression test.
- File và function liên quan.

4. CV and application validation.

- PDF validation.
- File size.
- Word count.
- Duplicate application.
- Campaign closure.
- Ownership.
- Internal notes.

5. UI/UX and responsive.

- Những lỗi phát hiện.
- Những viewport đã kiểm tra.
- Những thay đổi thực hiện.
- Minh chứng ảnh nếu có.

6. Checkpoint delivery.

| Checkpoint | Purpose | Changed files | Verification | Suggested commit |

7. Test results.

| Command | Environment | Passed | Failed | Status |

8. Real backend integration.

- Kịch bản nào đã chạy bằng UI.
- Kịch bản nào chỉ kiểm tra qua API.
- Kịch bản nào sử dụng mock hoặc controlled failures.
- Những bước chưa thể xác minh.

9. AI workflow evidence.

Tổng hợp các sự cố, quyết định và những checkpoint có giá trị chứng minh quy trình.

10. Outstanding findings for Phase 03.

Liệt kê những vấn đề liên quan:

- F8 – Draft Schedule.
- F9 – Confirm Schedule.
- F10 – Assessments.
- F11 – Results and Notifications.
- Final Integration.

11. Delivery.

- File ZIP.
- SHA-256 nếu có.
- Thứ tự áp dụng.
- Những lưu ý để không ghi đè Phase 01.
- Hướng dẫn chạy lại các test trên macOS và PostgreSQL 17.

==================================================
18. FINAL INSTRUCTIONS
==================================================

Tôi cần bạn thực sự triển khai và bàn giao source code trong lượt này.

Không chỉ trả về kế hoạch.

Không chờ tôi tích hợp Phase 01 trên máy của mình.

Không bắt đầu lại từ phiên bản cũ khi đã có FINAL_SOURCE Phase 01.

Không dừng giữa các công việc nhỏ để yêu cầu prompt tiếp theo.

Hãy chủ động làm những gì cần thiết trong phạm vi:

F5 – Application Submission.
F6 – My Applications.
F7 – Application Review.
CV management.
Independent screening.
PA3 Retry feedback.
UI/UX and Responsive.
Integration and regression verification.

Nếu phát hiện lỗi do chính thay đổi của bạn trong quá trình làm việc, hãy xử lý và ghi nhận trung thực thay vì bỏ qua.

Nếu có phần không thể hoàn thành vì giới hạn môi trường, hãy tiếp tục toàn bộ công việc còn lại và ghi nhận rõ giới hạn đó.

Mục tiêu là sau khi hoàn thành:

- F5–F7 được rà soát toàn diện theo rubric.
- Những lỗi thực tế trong phạm vi đã được xử lý.
- Feedback Retry PA3 được kiểm tra và khắc phục nếu còn tồn tại.
- Giao diện hoạt động tốt ở cả desktop và mobile.
- Các test và chức năng từ Phase 01 được bảo toàn.
- Main flow tiếp tục hoạt động trên Backend thật.
- Có đủ checkpoint và verification evidence.
- Có thể tích hợp trực tiếp vào source code sau Phase 01.
- Có FINAL_SOURCE sẵn sàng cho nhiệm vụ Phase 03.

Sau khi hoàn thành và bàn giao đầy đủ kết quả, DỪNG LẠI.

Không tự chuyển sang thực hiện Phase 03.

---
## PA6 Request 06 — Final implementation and end-to-end verification

Request 05 was drafted but never sent. Request 06 included that scope.
Baseline: 030b8b7. Tool: Claude. Related AI-LOG entry: PA6-04.
The following is the original instruction attachment. References to a possible Prompt 05 delivery are conditional. There was no such delivery.

# CLUBFLOW PA6 — PROMPT 06 — FINAL IMPLEMENTATION AND END-TO-END VERIFICATION

Đây là yêu cầu thực thi trọn gói cuối cùng cho phần source code. Hãy trực tiếp đọc, sửa, build, kiểm thử, tự review, khắc phục lỗi, chạy lại và bàn giao bản có thể tích hợp trong cùng lượt trả lời. Trả lời bằng tiếng Việt. Giữ ngôn ngữ và quy ước hiện có của dự án trong code, UI, tài liệu kỹ thuật, test và commit message. Không chia việc theo tên thành viên. Không dừng ở kế hoạch, không hỏi tôi tiếp tục giữa các bước. Ưu tiên chạy được main flow thật từ đầu đến cuối trước các cải tiến phụ. Không làm slide, video, self-assessment hay tự chấm điểm.

## 1. Điểm xuất phát và cách hợp nhất kết quả Prompt 05

- Repository PhamNguyenn910/ClubFlow, branch pa6/final. Baseline chính thức cho đầu ra là commit 030b8b7858f88300832e43ee6d115be89da9fc29. Dùng ZIP của commit này hoặc checkout đúng SHA trong bản sao riêng. Nếu ZIP không chứa .git, ghi rõ nguồn, checksum và tạo baseline tạm để so sánh, không nhận SHA tạm là SHA của nhóm.
- Đọc AGENTS.md (bao gồm PA6 regression rules from observed incidents), HARNESS.md, docs/harness/PA4-engineering-rules.md, docs/api, docs/pa6/demo-environment.md, docs/verification/pa6, .github/workflows/ci.yml, brief.md, AI-LOG.md, code và test liên quan. Đối chiếu bản rubric mới 60 build + 40 workflow với final project brief, mục 3, mục 6 và quyết định product owner thực sự có bằng chứng. Ghi nguồn khi quyết định thay đổi phạm vi. Không tự suy đoán ngoại lệ.
- Nếu đã thực hiện Prompt 05 hoặc có ZIP Phase 03, kiểm tra manifest, kế thừa công việc đã làm và kiểm chứng lại. Lấy các thay đổi từ Phase 02 sang Phase 03 và áp theo thứ tự vào bản sao baseline chính thức. Nếu chỉ có FINAL_SOURCE, so sánh với nguồn Phase 02 tương ứng, xử lý các khác biệt có chủ đích. Không chép đè toàn bộ thư mục. Không áp hai lần. Nếu không có kết quả Prompt 05, tự thực hiện đầy đủ yêu cầu dưới đây ngay từ 030b8b7.
- Giữ nguyên từng byte AI-LOG.md (af025ad), brief.md (673d4a8) và AGENTS.md (030b8b7) của baseline. Không đưa bản cũ của ba file này trở lại. Nếu bản Phase 03 được tạo trước 030b8b7, phân biệt thay đổi đã làm trước và kiểm tra mới sau khi đọc quy tắc. Bàn giao MỘT chuỗi patch cộng dồn từ 030b8b7 đến bản cuối, đã bao gồm cả Prompt 05. Không yêu cầu tôi tự ghép hai bộ patch.
- Nếu không có bản baseline đúng và không truy cập được, tiếp tục kiểm tra phần có sẵn, ghi rõ sai khác và giới hạn. Không tuyên bố đã kiểm tra tích hợp với SHA chưa có.
- Đừng viết lại tính năng đã đúng. Không thay framework, kiến trúc, cơ chế phiên, chính sách phân quyền hoặc dữ liệu thật. Không thay schema/migration, quyết định nghiệp vụ hoặc quyền ngoài phạm vi đã duyệt. Nếu cần quyết định con người, giữ nguyên hành vi được duyệt và nêu cụ thể lựa chọn còn thiếu. Không push, merge, gắn tag, thay lịch sử hoặc đặt tên người thật cho commit do AI tạo. Không đưa credentials, token, .env, dữ liệu cá nhân hay CV thật vào gói bàn giao.

## 2. Quy trình thực hiện bắt buộc

1. Kiểm tra môi trường và chạy baseline phù hợp trước khi sửa. Node 22, Express, React/Vite, PostgreSQL 17 ưu tiên, Chromium/Playwright. Nếu phiên bản thực tế khác, ghi rõ. Tạo database test dùng riêng và môi trường demo riêng. Không reset database có sẵn. Kiểm tra seed bằng dữ liệu thực tế và kết quả đọc lại, kể cả khi chạy qua symlink. Giữ default seed, bảo vệ lệnh reset và không để biến môi trường test lẫn sang demo.
2. Đọc implementation và đối chiếu từng hàng F1–F11. Xác định khoảng trống ở UI, API, persistence, quyền và test. Với lỗi thật, tái hiện và lưu kết quả trước khi sửa. Tạo test hồi quy mới rồi sửa nguyên nhân gốc. Nếu phải đổi contract, ghi docs/api và mục Changes trong checkpoint riêng trước server sử dụng nó. Giữ test và fix ở các checkpoint riêng có ý nghĩa trong cùng một lượt.
3. Không sửa/xóa/skip test kế thừa, checker của thầy, fixture hoặc assertion để lấy kết quả xanh. Không tắt ESLint/CI, không dùng timeout tùy tiện. Nếu test cũ xung đột với yêu cầu, giữ nguyên và trình bày bằng chứng. Test mới cần đợi trạng thái quan sát được, có timeout và assertion rõ ràng. Kiểm tra diff với baseline để chứng minh các test cũ nguyên vẹn.
4. Khi tìm ra lỗi trong phạm vi, sửa ngay và chạy lại phần liên quan. Sau lần chỉnh code cuối, chạy lại toàn bộ bộ kiểm tra có thể chạy trên cùng phiên bản. Không để cho tôi danh sách lỗi có thể tự xử lý ở lượt này. Nếu thiếu công cụ, thử giải pháp hợp lệ khác. Phân biệt PASS, FAIL, BLOCKED và NOT RUN. Không dựng log, ảnh, kết quả CI, hành động của con người hoặc thời gian làm việc.

## 3. Hoàn thiện F8–F11 trên backend thật — 23/60 điểm build

### F8 — Draft Schedule, C8, R5–R6, 8 điểm

- Executive chọn đúng ngày, khung giờ và thời lượng thống nhất với cấu hình chiến dịch. Kiểm tra 15/20/30 phút, biên khung giờ, khoảng cuối không đủ một slot và múi giờ Việt Nam. Chỉ xếp đơn Shortlisted hợp lệ.
- Kiểm tra First-Fit theo thứ tự quy định, giao lịch rảnh giữa ứng viên và interviewer đủ điều kiện cho vị trí, phòng hợp lệ, một phòng/một phiên tại một thời điểm. Không trùng cùng sinh viên dù khác application, vị trí, phòng hoặc interviewer. Hai khoảng chỉ chạm đầu/cuối không trùng. Kiểm tra cả trùng một phần.
- Tạo và kiểm tra riêng các trường hợp Proposed, Unassigned kèm lý do cụ thể, Conflict nêu đối tượng và hàng chồng lấn. Trường hợp thiếu phòng, không có người phù hợp, không có giờ chung cần minh chứng riêng. Kiểm tra tổng số hàng, số lượng mỗi trạng thái, các nút Edit, Resolve, + Assign Slot, Save Changes, Generate/Regenerate và Export. Phân biệt preview và lưu. Reload phải cho đúng trạng thái đã lưu. Không mặc định rằng First-Fit phải tự tạo conflict.
- Kiểm tra export có đúng dữ liệu đã lưu, ký tự tiếng Việt, dấu phẩy, dấu ngoặc kép, ngày giờ, quyền truy cập và không lộ ghi chú nội bộ.

### F9 — Confirm Schedule, C9, R7, 6 điểm

- Hiển thị tóm tắt chính xác. Chặn xác nhận khi chưa đóng đơn, còn hồ sơ chưa review hoặc còn lịch bắt buộc chưa hợp lệ theo contract. Kiểm tra Unassigned riêng, Conflict riêng và cả hai. Nêu ID từng application gây chặn, có cách điều hướng xử lý.
- Sửa, lưu, xác nhận thành công, reload. Campaign và schedule thành read-only. Kiểm tra ngoài UI bằng request API thật với tài khoản demo hợp lệ, gồm sửa chiến dịch/setup/lịch, regenerate, stale tab, click hai lần, yêu cầu xác nhận đồng thời. Đối chiếu status/error contract và dữ liệu không thay đổi khi bị từ chối. Tránh ghi một phần.
- Applicant và Interviewer chỉ thấy lịch được phép, đúng giờ/phòng sau xác nhận. Không lộ lịch draft.

### F10 — Interviews and Assessments, C10, R8/S4, 5 điểm

- Dùng ít nhất hai interviewer có phân công khác nhau. Mỗi người chỉ thấy lịch, hồ sơ, CV được giao. Kiểm tra cả đường dẫn trực tiếp và API với ID hồ sơ ngoài quyền trong môi trường test riêng. Kiểm tra quyền trước/sau xác nhận, không lộ ghi chú nội bộ.
- Kiểm tra tải đúng PDF, phân biệt dữ liệu tải về và trình xem PDF. Chỉ cho gửi assessment đúng người, đúng interview, sau xác nhận và đúng điều kiện thời gian theo contract. Kiểm tra dữ liệu không hợp lệ, hành vi gửi lặp, double-click, hai request đồng thời và reload. Mỗi interview chỉ có một assessment. Không thay đổi assessment của interview khác.

### F11 — Results, C11, R8, 4 điểm

- Executive ghi Pass/Fail độc lập cho từng application. Kiểm tra điều kiện cho phép ghi và publish theo contract, tránh lộ kết quả trước publish. Tách trạng thái shortlist/reject và kết quả cuối.
- Dùng một applicant có hai application với hai kết quả khác nhau và một applicant khác để kiểm tra cách ly. Kiểm tra thông báo trong app, liên kết tới đúng application, reload và trạng thái trước/sau công bố. Kiểm tra publish lặp/đồng thời, không sinh thông báo trùng hoặc cập nhật một phần. Không hiển thị quyết định riêng của người khác.

## 4. Final end-to-end verification — một hành trình liên tục qua UI

Viết hoặc bổ sung bài kiểm thử trình duyệt thật có thể chạy lại. Đọc client/tests/pa6/main-flow.mjs trước. Nếu đã bao phủ đúng, giữ nguyên và thêm test cho phần thiếu. Mỗi vai trò dùng một cửa sổ với browser context/profile riêng, đăng nhập bằng UI, dùng API thật và PostgreSQL. Không mock response, không sửa SQL để ép kết quả, không set trạng thái nghiệp vụ trực tiếp ở frontend. Dùng fixture riêng cho negative tests. Không tính fixture là bước main flow.

Kịch bản demo bắt buộc theo rubric và docs/pa6/demo-environment.md:

1. Từ seed PA6 có draft, tài khoản, vị trí, interviewer, phòng và lịch rảnh. Xác nhận hai đơn ví dụ chưa tồn tại. Kiểm tra cấu hình DEMO_NOW và DEMO_CLOCK=step đúng tài liệu. Báo rõ khi đồng hồ demo chuyển thời điểm. Không chỉnh đồng hồ hệ điều hành hay đổi giờ thủ công giữa chừng.
2. Executive preview và publish. Visitor mở trang công khai. Applicant đăng nhập qua Apply, nộp trực tiếp hai đơn cho Content Writer và Communications Officer với PDF giả lập hợp lệ và các khung giờ chung. Thu ID thật từ UI. Không hardcode A01/A02 nếu ID thực tế khác.
3. Executive mở drawer, xem CV, statement, ghi note nội bộ, shortlist cả hai và đóng nhận đơn. Reload để kiểm tra lưu.
4. Generate Draft 20 phút. Theo dữ liệu demo có thể ra hai lịch 09:00 và 09:20. Chủ động Edit lịch thứ hai về 09:00 với phòng khác (ví dụ B203) và interviewer khác phù hợp để chỉ còn trùng sinh viên. Save theo quy trình hiện có. Chứng minh cả hai hàng bị ảnh hưởng, chặn confirm, resolve về hai lịch không trùng, lưu và xác nhận.
5. Kiểm tra read-only và lịch của từng vai trò. Chuyển qua các cửa sổ interviewer đã đăng nhập, gửi assessment của từng interview cần thiết. Executive ghi Pass cho một đơn, Fail cho đơn còn lại, kiểm tra applicant chưa thấy, publish rồi kiểm tra kết quả và thông báo.
6. Reload ở các điểm quan trọng, xác minh dữ liệu trên backend. Chạy lại từ seed sạch độc lập hai lần nếu môi trường cho phép để phát hiện flaky test. Nếu chỉ chạy được sau retry, báo lần thất bại đầu và sửa nguyên nhân. Không gộp hai lần thành một lần PASS. Lưu trace khi lỗi, ảnh các mốc then chốt và thời lượng thực tế. Ghi thêm một checklist demo trực tiếp 5 phút và trình tự quay main flow tối đa 4 phút, không tạo video hay slide.

## 5. Kiểm tra hồi quy F1–F7 — 37/60 điểm build

- F1 (3): thông tin chiến dịch đã publish, thời gian, hướng dẫn, phòng ban, chỉ tiêu, yêu cầu, Apply dẫn đăng nhập.
- F2 (6): đúng home, đúng quyền, sign-out, truy cập route bảo vệ rồi quay về sau login, không rò rỉ tài khoản. Chạy riêng auth-session-isolation.mjs official và shared. Official trước đây 8/8. Shared từng thất bại AUTH-08b, AUTH-09b, AUTH-11b do dùng chung browser context. Điều tra lại. Sửa lỗi trong phạm vi thiết kế hiện có. Tôn trọng quyết định một session mỗi context. Không thay đổi chính sách đăng nhập để làm xanh bài chẩn đoán mở rộng. Nếu cần quyết định mới, ghi rõ giới hạn và cách demo độc lập bằng profile riêng.
- F3 (6): thêm/xóa dòng, lưu draft, preview, publish, kiểm tra trường thiếu và ngày không hợp lệ, message theo trường từ server.
- F4 (4): interviewer nhiều vị trí, availability, chọn phòng, một thời lượng cho chiến dịch. Kiểm tra thay đổi và reload.
- F5 (7): form người nộp, giới hạn PDF 5 MB và statement 300 từ với ca sát biên, tên CV tiếng Việt, khung giờ, hai vị trí độc lập, nộp trùng mở đơn cũ. Khi chiến dịch đóng trong lúc nhập, báo đúng trạng thái và giữ dữ liệu, CV, lựa chọn.
- F6 (4): mỗi đơn một dòng, trạng thái, giờ/phòng sau xác nhận, kết quả sau publish, chỉ chủ sở hữu.
- F7 (7): thống kê, search/filter/sort/pagination/CSV, drawer cạnh danh sách, CV, statement, note riêng, shortlist/reject đúng đơn, đóng drawer vẫn giữ bộ lọc. Một lần Retry tải đúng tài nguyên lỗi, kể cả chi tiết đang mở, không gửi trùng hoặc xóa dữ liệu vừa tải thành công.
- Các ca từ chối phải kiểm tra cả API, mã phản hồi và trạng thái sau đó. Không tính kiểm tra UI đơn lẻ là đủ. Bảo toàn 224 lượt kiểm tra đã đạt ở phiên bản trước. Đếm theo kết quả thật và tách test mới.

## 6. Áp dụng AGENTS.md mới, responsive, W3C và kiểm tra phụ thuộc

- Đọc ba nhóm quy tắc tại commit 030b8b7. Kiểm tra riêng trên F8–F11. Trong báo cáo trích dòng thực sự áp dụng, test và kết quả. Nếu thấy lỗi nhờ quy tắc, lưu bằng chứng trước/sau và giải thích. Nếu lỗi đã sửa ở Prompt 05, ghi đúng thời điểm. Không dựng minh chứng W3.3.
- Đọc docs/verification/pa6/phase02-f5-f7/all-screens.txt. Tái kiểm tra hai lỗi Communications bị ngắt ở 360 px trong Interview Scheduling và Final Results sau confirm. Kiểm tra lại toàn bộ các trạng thái từng đo (268/270), ghi mẫu số mới nếu thay phạm vi. Tại 360, 390, 768, 820, 1024, 1100, 1280, 1440 px đo tràn trang, tràn bên trong, từ bị bẻ giữa chữ, badge, ngày giờ, dropdown, nút, bảng/card, drawer và modal. Không che nội dung hay thu nhỏ chữ để vượt test. Lưu ảnh trước/sau khi có thay đổi.
- Kiểm tra keyboard, focus, labels, heading, invalid field, thông báo loading/error/empty/success, vùng chạm theo quy tắc dự án. Kiểm tra Retry khi một/nhiều request fail trên các màn hình mới, giữ dữ liệu và tránh race condition.
- Chạy W3C Nu với HTML đầu vào và DOM rendered các route/trạng thái có liên quan. Ưu tiên checker local. Không gửi dữ liệu riêng tư lên dịch vụ ngoài. Sửa lỗi hợp lệ thuộc phạm vi dự án, xuất raw output, version, lệnh, số lỗi và warning theo trang. Nếu thiếu công cụ, ghi BLOCKED, cung cấp script có thể chạy lại. Không gọi lint hoặc kiểm tra cấu trúc nội bộ là W3C.
- Lần npm ci trước báo 4 findings ở client (2 moderate, 1 high, 1 critical). Kiểm tra npm audit cho root, server, client, phân biệt runtime/dev, trực tiếp/gián tiếp. Đọc lại bằng chứng thử Vite của Phase 01. Nếu có bản vá tương thích trong phạm vi hiện tại, cô lập thành checkpoint, so sánh lockfile, build và regression trước/sau. Không dùng audit fix --force, không nâng major hoặc thay framework, không che cảnh báo. Nếu cần quyết định ngoài phạm vi, giữ lại kết quả audit và lý do.

## 7. Kiểm tra cuối và CI

- Cài sạch dependencies từ lockfile theo HARNESS.md. Chạy npm run format:check, npm run lint, npm test, npm --prefix client run build, npm run test:browser. Chạy contract checker theo hướng dẫn dự án nếu áp dụng. Giữ client/dist theo quy ước repo, xóa đúng asset cũ và kiểm tra rebuild không tạo diff bất ngờ.
- Chạy client/tests/pa6/{campaign-setup,main-flow,applications,review-list,review-retry}.mjs từng file, auth-session-isolation.mjs official, shared riêng và tất cả test F8–F11 mới. Kiểm tra suite PDF dùng Chrome nếu có. Tách kết quả trình duyệt mock, backend thật, shared diagnostic, layout và W3C.
- Đọc .github/workflows/ci.yml. Giữ hai job hiện có. Bổ sung kiểm thử backend thật trong CI nếu khả thi, PostgreSQL riêng, secret tạm thời, Chromium, build và các suite chạy tuần tự nếu dùng chung cổng 3001/4173. Không dùng continue-on-error để che lỗi. Không chặn CI bởi chẩn đoán mở rộng ngoài yêu cầu chính thức. Kiểm tra YAML và chạy các lệnh tương đương cục bộ. GitHub Actions thành công trước đây chỉ thuộc 030b8b7. Phải ghi hosted CI của bản mới là pending khi chưa có run thật.
- Kiểm tra source sạch trong một workspace mới, áp dụng patch, chạy lại các lệnh cần thiết trên chính cây sẽ bàn giao. Nếu còn lỗi do thay đổi mới, sửa, tạo lại patch và xác minh lại. Không thêm bí mật, node_modules, uploads, database, cache hoặc file tạm vào Git.

## 8. Đầu ra bắt buộc trong một lần trả lời

Trả file ClubFlow_PA6_Final_Implementation.zip có cấu trúc thống nhất với gói trước:

- 00_DELIVERY_GUIDE.md ghi baseline, thứ tự, file thay đổi/xóa, lệnh chạy trên macOS Apple Silicon, Docker PostgreSQL 17, Node 22, cách chạy lại sau lỗi và cách giữ database demo an toàn.
- Các thư mục 01_..., 02_... theo trình tự thực tế. Mỗi thư mục gồm PACKAGE.md, changes.patch tạo bằng git diff --binary --full-index với đường dẫn a/ và b/ từ root repo, files/ cho file thêm/sửa, danh sách xóa, commit subject gợi ý và kết quả kiểm tra. Không tạo checkpoint giả, commit rỗng hoặc commit dồn cả contract, test và implementation. Có thể dùng commit tạm với danh tính automation công khai trong bản sao riêng.
- FINAL_SOURCE/ClubFlow chứa toàn bộ bản cuối tích hợp trên baseline 030b8b7. Không kèm .git. Tạo MANIFEST.sha256. Thử git apply --check --index và git apply --index từng patch trên baseline sạch, so sánh kết quả với FINAL_SOURCE và xác nhận ba file tài liệu giữ nguyên. Báo rõ gói này đã bao gồm Prompt 05 để không áp lần hai.
- scripts/verify-final-macos.sh ở ngoài FINAL_SOURCE. Script Bash 3.2 tương thích Mac, chạy từ root repo, kiểm tra dependencies, tạo database test cô lập với cổng động, dừng khi lỗi, ghi log và exit code từng suite, dọn đúng tài nguyên do script tạo. Không tự commit, push, sửa Git config, reset database của nhóm, ghi mật khẩu vào log hay yêu cầu tôi copy từng lệnh. Tách test bắt buộc và chẩn đoán. Kèm lệnh để khởi động demo riêng.
- docs/verification/pa6/final/ chứa bằng chứng gọn, tái lập được và không chứa dữ liệu nhạy cảm. FINAL_VERIFICATION.md có 11 dòng F1–F11, mỗi dòng gồm hành vi quan sát được, role, UI/API, dữ liệu sau reload, test, đường dẫn bằng chứng, trạng thái và phần còn thiếu. Ghi rõ lỗi đã sửa, giới hạn thật và khác biệt môi trường.
- FINAL_AI_WORKFLOW_EVIDENCE.md ngoài FINAL_SOURCE ghi yêu cầu, giả định, quyết định của AI, thay đổi bị loại, test đỏ và bản sửa có thật, diff test cũ, quy tắc AGENTS đã áp dụng và điểm cần người thật xác nhận. Không tự ghi AI-LOG, brief, phân công, tỷ lệ đóng góp hay quyết định thay nhóm.
- Trả lời cuối bằng tiếng Việt: link ZIP, kết quả từng bộ test, lỗi còn lại, cách dùng gói trên 030b8b7, lệnh chạy xác minh và lệnh demo. Nếu môi trường không cho tạo ZIP, xuất patch và tài liệu có thể tải theo phương án gần nhất. Không dừng ở lời hứa hoặc yêu cầu lượt prompt tiếp theo.
