# ClubFlow PA#3 — the brief: the requests given to the assistant

This file is what the team actually gave the assistant for PA#3, in the order it was sent. It
is not a summary. Every request is pasted below unchanged, inside a text block; only the headings
and the short lines above each block were added here, to say which request it is and when it was
sent.

- **Assistant:** Claude, used in the claude.ai app with file and code tools, in one conversation
  for the whole of PA#3. Every request below was submitted directly to Claude by the student.
- **How the requests were sent.**
  - Request 1 (Phase 01) was typed into the first message. That message also carried the
    lecturer's materials: `PA3-rubric-react-front-end.pdf`, `ClubFlow-final-project-brief(1).pdf`,
    `contract-check-README.md`, `contract-check(1).mjs` and the PA#2 submission ZIP.
  - Requests 2 to 10 and request 14 were sent as texts attached to a message, with no other text
    in that message.
  - Requests 11, 12, 15 and 17 were typed into their messages, in Vietnamese, and so was request
    16, with a review made with GPT pasted after it in the same message.
  - Request 13 was typed in Vietnamese, with one attached text.
  - The times are the times of those messages (UTC+7).
- **Where the texts come from.**
  - Requests 1, 11, 12 and 15 to 17, and the typed part of request 13, are copied from the
    conversation's record of those messages.
  - Requests 2 to 10, the attachment of request 13 and request 14 are the attached texts
    themselves.
  - Nothing was reworded, shortened or added.
  - The Vietnamese requests are followed by an English translation, and the review attached to
    request 13 by an English summary; request 16 is translated whole, review included. All are
    marked as made for this file.
  - Earlier requests refer to files by the names they had then (for example `PHASE01_REPORT.md`, a
    report the assistant returned with a phase). Those reports are not part of this repository.
- **Reviews made with another assistant.** ChatGPT helped review packages and prepare requests
  that the student submitted to Claude. Requests 11, 13 and 16 forward reviews made with GPT,
  not with Claude; `AI-LOG.md` gives them their own entries (11, 14 and 17). The exact original GPT review
  prompts for those two reviews are not reproduced here; the forwarded findings are preserved
  in those Claude requests. The Claude request blocks below remain unchanged.
- **When this file was put together.** It was first assembled at the documentation stage (request
  10) from those texts. Requests 11 to 14 were added later, the last at the final documentation
  request; requests 15 to 17 at the end of request 17 (Phase 09.3). The PA#2 brief that this file replaces is kept in the Git history.
- **The way of working the requests set.** Request 1 asked us to review and commit each package
  before the next request. Our available Git history does not establish that sequence:
  the completed PA#3 source was integrated in `6759c70` on 30 November 2026.
  The earlier requests remain as originally submitted.

## Requests, in order

| # | Request | Sent (UTC+7) |
|---|---|---|
| 1 | Phase 01 — Requirement analysis, PA#2 audit and API contract design | 29 Nov 2026, 17:25 |
| 2 | Phase 01.1 — API contract correction and finalization | 30 Nov 2026, 04:56 |
| 3 | Phase 02 — Mock server implementation and official contract verification | 30 Nov 2026, 05:20 |
| 4 | Phase 03 — React foundation, routing, authentication and public campaign (C1–C2) | 30 Nov 2026, 07:18 |
| 5 | Phase 04 — Campaign management and interview setup (C3–C4) | 30 Nov 2026, 08:17 |
| 6 | Phase 05 — Applicant submission, My applications and Application Review (C5–C7) | 30 Nov 2026, 09:16 |
| 7 | Phase 06 — Interview scheduling and schedule confirmation (C8–C9) | 30 Nov 2026, 10:38 |
| 8 | Phase 07 — Interview assessments, final decisions, result publication and notifications (C10–C11) | 30 Nov 2026, 11:56 |
| 9 | Phase 08 — Final integration testing, rubric compliance audit, targeted corrections and final build | 30 Nov 2026, 13:28 |
| 10 | Phase 09 — Final documentation, AI usage log, self-assessment and submission readiness | 30 Nov 2026, 15:24 |
| 11 | Phase 09.1 — A review of the final build: five findings to check and fix (in Vietnamese, with a translation) | 30 Nov 2026, 16:54 |
| 12 | Phase 09.1, follow-up — the complete source as one ZIP (in Vietnamese, with a translation) | 30 Nov 2026, 17:55 |
| 13 | Phase 09.2 — a second review of the final build: weigh it and complete the source logic (in Vietnamese, with GPT's review attached; a translation and a summary) | 30 Nov 2026, 18:15 |
| 14 | Final documentation completion, Git verification and submission preparation | 30 Nov 2026, 19:52 |
| 15 | Git and submission, follow-up — the terminal commands from the start (in Vietnamese, with a translation) | 30 Nov 2026, 20:10 |
| 16 | A third review of the final build: weigh it, without changing code (in Vietnamese, with GPT's review in the same message; a translation) | 30 Nov 2026, 20:31 |
| 17 | Phase 09.3 — fix the code findings of the third review (in Vietnamese, with a translation) | 30 Nov 2026, 20:35 |

## Where the rules of the PA#3 rubric (criterion 7) are stated

An index into the requests below, so that each rule can be found in what was sent:

| Rule | Where it was given |
|---|---|
| The steps to build, and `docs/api/` as the thing to follow | Request 1, sections 3, 5 and 8; request 3, section 2 ("Treat the API Contract as the source of truth"); requests 4–8, section 2; request 9, section 3 |
| Call only the contract's endpoints; stop and say so when one is missing | Request 1, section 12.B; request 4, section 2 ("Do not invent undocumented API endpoints or response fields", "report the exact problem separately"); requests 5–8, section 2 |
| Do not edit `docs/api/` or `mock/` | Request 1, sections 3 and 12.B; request 3, section 2; requests 4–8, section 2 (the frozen paths); request 9, section 3 |
| Relative `/api` paths only | Request 1, section 7; request 4, sections 3 and 6 |
| No data written into components | Request 1, section 7; request 4, section 2 |
| Loading, error and empty states on every data screen | Request 1, section 10; request 4, section 10; the four-mode sections of requests 5–8 |
| The router, form and CSS choices; no new dependency without asking | Request 1, section 7; request 5, section 2 |
| The semantic and responsive rules from PA#2 | Request 1, sections 4 and 11; request 4, section 13 |
| How done is checked: the steps, the four mock modes, routes opened directly, three widths | Request 4, section 14; the integration-test sections of requests 5–8; request 9, sections 5–12 |
| Contract first, then mock, then front end; a commit before each request | Request 1, section 3; request 2, section 5 and 8.5 |

## 1. Phase 01 — Requirement analysis, PA#2 audit and API contract design

Sent 29 Nov 2026, 17:25 (UTC+7); typed in the message; sent with the rubric, the brief, the checker and its README, and the PA#2 ZIP.

````text
# ClubFlow PA#3 — Phase 01: Requirement Analysis, PA#2 Audit and API Contract Design

## 1. Project context

We are a team of three students working on the final project for CSC13008 — Web Application Development at HCMUS.

Our student IDs are:

- 24127295
- 24127431
- 24127455

We have already submitted PA#2, the responsive prototype of ClubFlow. We are now continuing the same project for PA#3 — Front End in React.

PA#3 is worth 7% of the course and is graded out of 100 points.

The submission deadline is Monday, November 30, 2026, at 22:00 (Vietnam time).

The ultimate objective of this multi-phase implementation is to deliver a complete, functional, consistent and thoroughly tested ClubFlow application that satisfies the PA#3 rubric as closely as possible, while preserving our team's existing project identity and preparing the application for PA#4.

However, you must NOT implement the entire application in this request. We will implement the project incrementally through separate requests, reviews, tests and Git commits.

This request covers Phase 01 only.

## 2. Read all supplied materials before doing anything

Carefully inspect every attached file:

1. `PA3-rubric-react-front-end.pdf` — the authoritative assignment requirements and grading rubric.
2. `ClubFlow-final-project-brief(1).pdf` — the product requirements, scope, business rules, main flow and Fix these list.
3. `contract-check-README.md` — instructions for the official API contract verification tool.
4. `contract-check(1).mjs` — the actual source code of the verification tool used by our lecturer.
5. `24127295-24127431-24127455_100 21.53.59 (2).zip` — our previously submitted PA#2 repository.

Extract the PA#2 ZIP and inspect its actual contents, including:

- HTML pages.
- CSS stylesheets.
- JavaScript implementation.
- Existing business logic.
- Sample data and fixtures.
- CV PDF assets and CSV files.
- Verification scripts and available evidence.
- Existing Markdown documents.
- Hidden `.git` directory and Git history.

Do not rely solely on the descriptions or self-assessment in the existing Markdown files. Verify them against the actual files.

PA#2 was completed under time pressure and may contain defects, unfinished functionality, inaccurate assumptions or missing verification evidence.

Do not assume that the previous submission deserves its claimed score or that everything in it works correctly.

If there is any inconsistency, follow this priority:

1. PA#3 rubric for technical requirements, deliverables and grading.
2. ClubFlow final project brief for product requirements.
3. Product Owner clarifications provided below for unresolved business rules.
4. The official contract-check implementation for executable example compatibility.
5. Our existing PA#2 implementation for project continuity and visual design.

Do not silently invent lecturer requirements or Product Owner decisions.

## 3. Mandatory development process

The lecturer explicitly requires a contract-first workflow.

The development sequence must be:

API Contract → Review and approval → Git commit → Mock Server → Verification → Git commit → React Frontend implementation in separate phases.

The API Contract is the specification that both the mock and the future Express backend must follow.

Our team will review, correct and approve the proposed API Contract before accepting it as our specification.

Never write the frontend first and reverse-engineer the API Contract from the implementation.

Never modify the contract merely to make incorrect frontend code pass.

Never create, rewrite, backdate or fabricate Git history, commit authors, AI usage records or test results.

Preserve the existing PA#2 Git history.

The team will create real commits after reviewing each phase and before sending the next implementation request.

## 4. Preserve our PA#2 project identity

Our previous prototype uses:

- Club: HCMUS Creative Society (HCS).
- Campaign: HCS Recruitment 2026 — Autumn Intake.
- Warm Cream: `#FDFBF7`.
- Soft Sage: `#C2D9CD`.
- White: `#FFFFFF`.
- Dark Espresso: `#3E2723`.
- Plain CSS and a shared design system.
- Three Executive screens: Create Recruitment Campaign, Application Review and Interview Scheduling.

Preserve the project's identity, visual direction and useful existing interaction patterns in later phases.

Do not blindly copy the static implementation, because PA#3 requires real API-driven React screens.

Audit and identify which parts of PA#2 can be reused, which parts require adaptation, and which parts should be replaced.

In particular, inspect the existing fixture, browser-local state, application statuses, scheduling assumptions, CV references, CSV exports and navigation.

Where the PA#2 data conflicts with the PA#3 rubric, follow the PA#3 rubric.

For example, PA#3 explicitly requires Student A to have two independent applications, A01 and A02, for Content and Communications in the same campaign. Adapt our existing sample scenario accordingly.

Keep applicant and interviewer identities separate.

## 5. Mandatory functional scope: C1–C11

Design the API Contract to support every step below.

Do not omit a requirement because it did not exist in PA#2.

### C1 — Public campaign

Visitors can view the published campaign, its description, dates, instructions, departments, positions, quotas and requirements.

Selecting Apply while signed out must lead to sign-in.

### C2 — Authentication

Support demo accounts for Executive, Applicant and Interviewer.

Each role has its own home and authorized screens.

Support sign-in, sign-out, protected routes, authorization and returning to the requested route after sign-in.

The minimum demo accounts are:

- `exec`
- `studentA`
- `int-content`
- `int-comms`

### C3 — Campaign management

The Executive can configure campaign details, dates, instructions, departments, positions, quotas, descriptions and requirements.

Support adding and removing position rows, saving drafts, previewing and publishing.

Invalid fields and impossible dates must prevent publication and produce specific validation errors.

### C4 — Interview setup

Support interviewer assignment to one or more positions, interviewer availability, interview date, available time windows, room selection and a campaign-wide slot duration of 15, 20 or 30 minutes.

Rooms are selected from an existing list rather than dynamically created.

### C5 — Submit an application

Support a fixed application form containing student information, PDF CV, motivation statement and availability.

A student can apply for multiple positions through separate applications.

Duplicate applications for the same position must open the existing application.

Invalid submissions and applications to closed campaigns must not lose previously entered valid information.

### C6 — My applications

An Applicant can view only their own applications.

Each application independently displays its screening status, confirmed interview information and published final result.

### C7 — Application review

Support application and applicant statistics, search, filtering, sorting, pagination and CSV export.

The Executive can view an application's details, CV and motivation statement in a drawer beside the list, record internal notes, shortlist or reject the application.

Decisions apply to individual applications, not to the student as a whole.

Closing the drawer must preserve the current filters.

Continue to Interview Scheduling becomes available when at least one application is shortlisted.

### C8 — Interview scheduling

Support schedule generation, date and time-window selection, duration, Proposed rows, Unassigned rows with reasons and Conflict rows identifying actual overlaps.

Support Edit, Resolve, Assign Slot, Save Changes and CSV export.

Only shortlisted applications are eligible.

### C9 — Schedule confirmation

Provide a confirmation summary.

Block confirmation when applications remain unreviewed, the application period has not closed, required interviews remain unassigned, or scheduling conflicts exist.

After confirmation, campaign configuration, submitted applications and the official schedule become read-only, while subsequent interview assessment and final-result operations remain available.

### C10 — Interview assessment

Interviewers can access only their assigned interviews and the CVs of those applications.

Support one assessment per completed interview.

### C11 — Final decisions and notifications

The Executive records Pass or Fail for each eligible application and publishes the final results.

Applicants can see the published result for their own applications and receive in-app notifications.

## 6. Additional official Product Owner clarifications

The following clarifications were published by the ClubFlow Product Owners in the course discussion group.

Treat them as business requirements where they clarify the original brief.

### PO-01 — First-Fit scheduling

Schedule only shortlisted applications.

Process applications in ascending submission-time order, using application ID as the tie-breaker.

For each application:

- Try the earliest eligible time slot first.
- Iterate qualified interviewers in a deterministic order.
- Iterate available rooms in a deterministic order.
- Select the first valid combination.

Check applicant, interviewer and room availability and overlaps.

If no valid assignment exists, mark the application Unassigned and expose the reason.

Global schedule optimization is not required.

The rubric permits fixed mock scheduling answers, but the mock must demonstrate coherent behavior and genuine conflicts. Prefer a lightweight, deterministic implementation if practical.

### PO-02 — Date and time conventions

Use Vietnam time, UTC+7.

Applications are accepted before the closing timestamp and rejected from that timestamp onward.

If the UI only collects a closing date, accept applications throughout the selected day and close at 00:00 on the following day.

Use a consistent, explicit time representation across the entire API.

### PO-03 — Campaign editing and locking

The Executive may edit a published campaign.

While applications are open, the Executive may add positions, change quotas, extend the deadline or close applications early.

A position that already has applications must be retained.

The interview date and availability windows offered to applicants become locked when the first valid application is received.

After the schedule is Confirmed, campaign configuration, submitted applications and the official schedule become read-only.

Distinguish these restrictions from the later assessment and final-result workflow.

### PO-04 — Required student information

The application form requires:

- Full name.
- Student ID.
- Faculty.
- Email address.
- Phone number.

All five fields are prefilled from the Applicant's account.

Full name, student ID and faculty are read-only.

Email and phone number may be edited for the individual application.

### PO-05 — CV and motivation statement

The CV must be a PDF of at most 5 MB.

The motivation statement must contain at most 300 words.

Define unambiguous validation rules, including how words and file sizes are counted.

### PO-06 — Applicant availability

The Executive configures the interview date and available time windows.

Each Applicant selects at least three distinct availability windows from the offered list.

Availability windows represent when an Applicant is available, not an already assigned interview slot.

The actual interview slot is assigned later.

The offered windows and interview date are locked after the first valid application.

### PO-07 — Interview assessments

The assigned Interviewer submits one assessment per completed interview.

A written assessment is sufficient.

Scores from 1–5 for position fit, communication and motivation are suggested but optional.

An Interviewer's Pass/Fail recommendation is also optional.

The Executive makes the final recruitment decision.

### PO-08 — Final decisions without assessments

The Executive may record a final Pass/Fail decision even when the Interviewer has not submitted an assessment.

Clearly distinguish missing assessments from applicant absence and other unprocessed interview cases.

Do not make an assessment an unconditional prerequisite for the final decision.

### PO-09 — Campaign-wide result publication

Final results must be published together for the campaign.

Publication requires:

- Every shortlisted application to have a final Pass/Fail decision.
- Every interview case to have been processed.

Applications rejected during CV screening or withdrawn do not require a final decision.

Do not support partial or batch publication of final results.

### PO-10 — CV rejection and privacy

Once CV screening results are published, the affected Applicant sees “Rejected at CV screening” for that individual application.

An applicant-facing rejection reason may be displayed if provided.

Internal screening notes remain private and must not appear in Applicant or Interviewer API responses.

Design an explicit and consistent screening-result visibility rule. If a separate publication action is needed, account for it in the API Contract.

Do not confuse screening-result publication with final-result publication.

### PO-11 — Missing assessment handling

A missing assessment alone does not block publication.

The Executive must be informed about the missing assessment.

If the interview outcome is unrecorded, the Executive must confirm that the interview case has been handled.

Once all cases have been processed and every shortlisted application has a final decision, publication is allowed.

### PO-12 — Optional editing and withdrawal

Applicant editing or withdrawal of submitted applications is optional.

If implemented, it is allowed only while applications are open and the application has not been reviewed.

Editing submitted assessments is optional.

If implemented, only the assigned Interviewer may edit their assessment, and only before final results are published.

For this milestone, prefer excluding these optional editing and withdrawal features unless genuinely necessary.

Confirmed schedules must never be editable.

### PO-13 — Notifications

In-app notifications are mandatory when final results are published.

Automated email, Brevo and external email services are outside the required scope.

Do not introduce these dependencies.

### PO-14 — CV access control

Applicants may access only their own CVs.

Interviewers may access only CVs belonging to assigned applications.

Executives may access CVs in the campaign they manage.

Authorization must also apply when a direct file URL is requested.

The brief does not mandate a specific storage technology.

For PA#3, use a lightweight local mock-compatible approach. Do not introduce Cloudinary, PostgreSQL, external storage or a real production backend.

## 7. Technical architecture for later phases

Design the contract and architecture around the following stack:

- React.
- Vite.
- JavaScript.
- React Router with BrowserRouter.
- Plain CSS.
- Native controlled React forms.
- React Context and hooks for shared authentication state.
- Native Fetch API.
- Node.js built-in modules for the mock server.

Do not introduce additional dependencies without explicit approval.

Do not use Next.js, Redux, Tailwind, external UI libraries or another framework unless the team explicitly changes this decision.

The React application will live in `client/`.

The production build will be generated in `client/dist/`.

The mock will live in:

- `mock/server.mjs`
- `mock/data/`

The frontend must call relative `/api/...` paths only.

Both Vite development and preview proxies must forward `/api` to `http://localhost:3001`.

PA#4 will replace the mock with an Express server without changing the frontend or the API contract.

Business data must not be hardcoded in React components.

Do not import mock fixtures directly into the frontend.

Do not use localStorage as a substitute for API-managed business data.

Authentication persistence may store the demo authentication information needed for route reloads, but all business data must come from the API.

## 8. Design the complete API Contract

This is the primary deliverable of Phase 01.

Create an actual, complete, review-ready API Contract in English inside `docs/api/`.

Do not return only a conceptual endpoint list.

### 8.1 API README

Create `docs/api/README.md` containing:

- Base path `/api`.
- Authentication convention: `Authorization: Bearer <token>`.
- Role and authorization conventions.
- One consistent API error response shape.
- All HTTP status codes used.
- Date and time conventions.
- Validation conventions.
- A complete endpoint table containing method, path, authorized roles and the resource document describing it.
- A `## Changes` section.

### 8.2 Resource documentation

Organize the remaining Markdown files by resource.

Use numeric filename prefixes where necessary to make executable examples run in the correct order.

Cover every resource and operation required by C1–C11, including authentication, campaign management, positions, interview setup, applications, CV access, screening, schedule generation and editing, confirmation, assessments, final decisions, result publication, notifications and CSV exports.

Do not unnecessarily create duplicate endpoints or overengineer the resource structure.

For every endpoint, document:

- Purpose.
- Authorized roles and resource ownership.
- Path parameters.
- Query parameters.
- Request body or multipart fields.
- Data types.
- Required and optional fields.
- Allowed values and limits.
- Business preconditions.
- State transitions.
- Success status and complete response shape.
- All applicable error responses.

Include meaningful 400, 401, 403, 404 and 409 responses wherever relevant.

For validation errors, provide a consistent field-error structure that supports nested and dynamic React form fields.

Define server error behavior for mock error mode.

### 8.3 Executable HTTP examples

Every endpoint must have at least one executable request/response example.

Follow the exact syntax required by the supplied `contract-check.mjs` and its README.

Requirements:

- Use paired fenced `http` request and response blocks.
- Use `sh` blocks with supported curl syntax for multipart uploads.
- Use `{{token:accountName}}` for authorization.
- Do not use unresolved placeholders in request bodies.
- Use concrete, deterministic sample IDs.
- Include exact response field names.
- Do not hide incomplete contracts behind excessive wildcard response bodies.
- Include representative success and failure examples for important business rules.

The examples must work sequentially against one freshly started mock.

The checker reads `README.md` first, then resource files alphabetically, with examples processed from top to bottom.

Plan the example sequence carefully, because earlier requests can mutate state.

Every endpoint listed in the README must have an executable example.

Every executable example must correspond to an endpoint in the README.

Do not modify the official checker to make the project pass.

### 8.4 Required contract scenarios

Ensure the planned examples and fixtures collectively demonstrate:

- Successful and invalid sign-in.
- Unauthorized and forbidden access.
- Valid and invalid campaign publication.
- Valid interview setup.
- Successful PDF application submission.
- Invalid CV type and oversized CV.
- Motivation statement validation.
- Invalid availability selections.
- Duplicate application handling.
- Closed-campaign submission.
- Independent handling of A01 and A02.
- Applicant access isolation.
- Interviewer access isolation.
- Private internal notes.
- Search, filtering, sorting and pagination.
- Proposed, Unassigned and genuine Conflict schedule rows.
- Refused schedule confirmation.
- Successful schedule confirmation.
- Rejection of editing after confirmation.
- Interview assessment submission.
- Missing assessment and absence handling.
- Final-result publication preconditions.
- Successful campaign-wide publication.
- Applicant result visibility and in-app notifications.

Use examples that are meaningful and executable, not merely illustrative pseudocode.

## 9. Plan the domain model and deterministic fixture scenario

Before finalizing the contract, define the minimal domain model and relationships.

Clearly distinguish:

- User accounts and access roles.
- Campaign and positions.
- Offered availability windows.
- Interviewer availability.
- Applications.
- CV screening decisions.
- Draft and confirmed interview schedules.
- Interview assignments.
- Interview outcomes.
- Assessments.
- Final decisions.
- Publication state.
- Notifications.

Avoid an ambiguous single status field that conflates campaign state, CV screening, interview scheduling and final recruitment decisions.

Ensure A01 and A02 belong to the same Student A but remain independent applications throughout the workflow.

Use the same campaign and timeline across all roles.

Carefully resolve the challenge of having a useful seeded scenario on a freshly started mock while allowing the grader to perform the complete creation, publication, submission, review, scheduling and final-result flow.

The grader will also open documented routes directly using IDs present in the initial mock data.

Propose a deterministic fixture and demo-time strategy that:

- Does not depend on the actual grading date.
- Supports both open- and closed-campaign behavior.
- Allows the full flow to progress legitimately.
- Respects the one-active-campaign limitation.
- Does not automatically create applicants when navigating between screens.
- Does not silently bypass publication or confirmation requirements.
- Does not add hidden grading shortcuts.
- Supports direct routes and reloads.

If a demo-specific mechanism is necessary, document it explicitly, explain its justification and keep it compatible with the rubric.

Do not implement that mechanism yet.

## 10. Plan the four mock modes

The API Contract must support the following modes in the subsequent Mock Server phase:

- `normal`: response delay of approximately 150 ms.
- `slow`: response delay of approximately 2 seconds.
- `error`: HTTP 500 with the agreed error shape for every request except sign-in.
- `empty`: every list in a response becomes an empty array, including nested lists. Single-resource objects remain available.

The frontend must be able to show loading, error with Retry and empty states.

The mock will start from deterministic files in `mock/data/`, store mutations in memory and reset when restarted.

Demo tokens must remain valid across mock restarts so the grader can change modes and use Retry without signing in again.

The mock must use only Node.js built-in modules, require no npm installation, run on port 3001 by default and print method, path and status for every request.

Account for empty-mode statistics so the frontend does not display stale or contradictory counts.

Do not implement the mock server in this phase.

## 11. Prevent all eight Fix these problems

Carry the following requirements into the architecture and API design:

1. One consistent timeline across all screens.
2. A correct, screen-specific title on every page.
3. Readable application list and review drawer at every viewport.
4. Accurate counts derived from API data.
5. Genuine scheduling conflicts supported by actual overlapping assignments.
6. Distinct applicant and interviewer identities.
7. No university credential verification claims.
8. No irrelevant template footer.

In later phases, every route must work at 360, 768 and 1280 px without page-wide horizontal scrolling.

Standalone mobile tap targets must be at least 44 px tall.

Use semantic landmarks, exactly one h1 per screen, correct heading hierarchy, real links and buttons, visible labels, accessible field validation and appropriate error handling.

Every route must open directly, survive a reload and handle unauthorized access and unknown paths.

## 12. Required supporting files for this phase

Although the final Markdown reports will be completed later, the contract-first workflow requires several initial documents now.

Create or update only the following files as appropriate:

### A. API Contract

Create the complete `docs/api/` directory and its resource files.

### B. AGENTS.md

Update the existing PA#2 rules file for PA#3.

Include the agreed React stack, API contract-first workflow, responsive requirements and a strict Never list.

In later implementation phases, the assistant must not modify `docs/api/` or `mock/` without explicit approval.

If an endpoint is missing, stop and report the missing requirement rather than inventing an undocumented endpoint.

### C. FRONTEND.md — initial Demo accounts section

Create the initial Demo accounts table because the official checker reads it when resolving authentication tokens.

Use the exact recognizable heading and columns:

- Name in examples
- Role
- E-mail
- Password

Include at least `exec`, `studentA`, `int-content` and `int-comms`.

Use fictional demo credentials, never real student passwords.

Do not finalize the remaining FRONTEND.md sections yet.

### D. Official checker

Preserve an unchanged copy of the supplied `contract-check.mjs` under `tools/contract-check.mjs`.

Do not change its comparison behavior or bypass any checks.

Do not finalize AI-LOG.md, SELF_ASSESSMENT_REPORT.md or other final submission reports at this stage.

Preserve the PA#2 history and existing files. We will record the actual prompts and review findings throughout the development process.

## 13. Self-review before returning the result

Review your proposed contract against every C1–C11 requirement and every Product Owner clarification.

Return a concise coverage matrix showing:

- Requirement.
- Supporting resource and endpoints.
- Business rule covered.
- Relevant executable example.
- Any unresolved issue.

Check endpoint-table completeness, executable example formatting, demo-account compatibility, resource ownership, state transitions, validation errors and example execution order.

Perform static verification where your environment permits it.

Do not claim the official contract-check has passed, because the mock server has not been implemented yet.

Distinguish confirmed requirements from design decisions made by you.

Explicitly disclose any ambiguity, assumption, inconsistency or incomplete work.

## 14. Deliverables and stopping condition

Return:

1. A concise audit of the existing PA#2 repository.
2. A list of necessary PA#2-to-PA#3 changes.
3. The proposed domain model and state-transition design.
4. The C1–C11 API coverage matrix.
5. The complete API Contract files.
6. The updated AGENTS.md and initial FRONTEND.md Demo accounts section.
7. An explanation of the planned fixture scenario and example execution order.
8. A list of outstanding issues requiring our review.

Return an actual downloadable ZIP containing the updated working repository or a clearly structured patch package that can be applied to our existing PA#2 repository.

If returning the full repository, preserve its existing hidden `.git` directory and history, without fabricating new commits.

Suggested working filename:

`ClubFlow_PA3_Phase01_API_Contract.zip`

This is an intermediate development package, NOT the final submission ZIP.

Do not implement:

- `mock/server.mjs`.
- React components.
- React Router.
- Frontend API clients.
- Production backend services.
- Production database.
- Final source-code build.
- Final self-assessment or fabricated verification evidence.

Stop after Phase 01 is complete.

We will review and approve the API Contract, commit it, and then provide a separate request for Phase 02: Mock Server implementation and official contract verification.

Prioritize correctness, completeness, internal consistency, executable examples and compliance with the rubric over unnecessary complexity.

Do not merely explain how to perform the task. Produce the actual required files for this phase.
````

## 2. Phase 01.1 — API contract correction and finalization

Sent 30 Nov 2026, 04:56 (UTC+7); two texts attached to one message: the request, then its section 8, "Additional instructions following your Phase 01 response".

````text
ClubFlow PA#3 — Phase 01.1: API Contract Correction and Finalization

1. Context and objective

I have reviewed your previous deliverables:

* ClubFlow_PA3_Phase01_API_Contract.zip
* PHASE01_REPORT.md

The overall architecture, API coverage, domain model, state separation, authorization rules and executable examples are satisfactory.

However, an independent review has identified several issues that should be resolved before we approve and commit the API Contract.

Your task is to perform a targeted correction and finalization of Phase 01.

Do NOT redesign the project from scratch. Do NOT begin Phase 02 yet.

Preserve the existing 31 endpoints and 114 executable examples wherever practical. Add, remove or modify endpoints and examples only when necessary to ensure correctness and compliance.

Continue to follow the original PA#3 rubric, ClubFlow final project brief, official contract-check implementation, all 14 Product Owner clarifications and the original Phase 01 prompt.

2. Required corrections

Issue 01 — Support genuine campaign creation in C3

The current initial fixture contains an already published campaign, eight applications and an existing draft schedule.

This is useful for direct-route testing, but it means several campaign fields are locked from the beginning. Consequently, the default scenario primarily demonstrates editing an existing campaign rather than creating a campaign from scratch.

Preserve the default seeded scenario because the lecturer requires direct access to existing application IDs, including A01 and A02.

However, explicitly specify an additional clean-start fixture for testing genuine campaign creation:

* No previously published campaign.
* No submitted applications.
* No existing interview schedule.
* Existing predefined user accounts, interviewers and rooms remain available.
* The Executive can create a campaign, configure its dates and positions, save a draft, preview and publish it.

Prefer a documented mock startup configuration for this alternative fixture rather than an extra public API endpoint.

The default fixture must remain compatible with the lecturer’s normal invocation:

node mock/server.mjs

The clean-start fixture must not be required for the official contract-check run or for opening the default documented routes.

Ensure that the existing campaign endpoints can support both scenarios. Define their initial responses and state transitions clearly.

Do not introduce hidden grading shortcuts, artificial reset buttons, multiple simultaneous active campaigns or browser-side fixture switching.

This correction concerns the contract and fixture specification only. Do not implement the actual mock server yet.

Issue 02 — Clarify CV screening result publication

The Product Owners stated:

“Once CV screening results are published, the Applicant sees ‘Rejected at CV screening’ for that specific application.”

Your current contract exposes screening decisions immediately after the Executive records them.

The rubric does not explicitly require a separate CV screening publication endpoint, and the Product Owners’ wording leaves some ambiguity.

For this milestone, retain the simpler immediate-publication interpretation unless you identify a direct contradiction with the supplied requirements.

Explicitly document the following as a team design decision, not as a confirmed Product Owner requirement:

* Shortlist Candidate and Reject simultaneously record and publish the screening decision for the individual application.
* Saving an internal note alone does not publish or change a screening decision.
* Applicants can see only their own published screening statuses and any explicitly applicant-facing rejection message.
* Internal notes remain private.
* Screening decisions are independent for each application.
* Screening-result visibility is distinct from final recruitment-result publication.
* Final recruitment results must still be published together for the entire campaign.

Do not introduce a separate screening publication workflow merely to resolve ambiguous wording.

Record this interpretation as an outstanding clarification that the team may later confirm with the Product Owners.

Issue 03 — Separate the demo clock from production business rules

The current contract defines a deterministic demo clock and advances the time to the day after the interview date when the schedule is confirmed.

The deterministic clock is useful and should be retained for reproducible PA#3 testing.

However, advancing time automatically must be a mock/testing mechanism, not a production business rule that PA#4 is required to implement during ordinary use.

Revise the specification to distinguish:

1. Business time used by domain validation.
2. The deterministic clock supplied by the PA#3 mock or test environment.
3. The real clock that a production PA#4 backend would normally use.

The production semantics of schedule confirmation must not change the system clock.

For the PA#3 default demo scenario:

* Preserve the ability to complete the entire C1–C11 workflow without waiting for real-world dates.
* Preserve the requirement that applications must be closed before schedule confirmation.
* If confirmation advances the demo clock, explicitly classify that behavior as test-environment behavior.
* Ensure the demo clock never moves backward.
* Ensure timestamps remain internally consistent.
* Ensure timestamps use Vietnam time, UTC+7.

For assessment and interview-outcome operations:

* Require a confirmed interview assignment.
* Enforce that the scheduled interview has ended before recording an assessment or a completed/no-show outcome.
* Define an appropriate error response when this temporal precondition is not satisfied.
* Preserve the Product Owner rule that a missing assessment alone does not prevent the Executive from recording a final decision or publishing results once the other required conditions have been met.

Update all affected examples and their execution order.

Explain how the future Express server can use an injectable clock in its test environment so that the same contract examples remain executable without changing the React frontend or ordinary production behavior.

The frontend must rely on API-provided states and timestamps rather than independently deciding campaign eligibility from the browser’s real clock.

Issue 04 — Make campaign working-copy and published-version behavior consistent

Keep the existing two-version campaign design:

* Published version.
* Executive working copy.

However, explicitly define what happens in the following situations:

A. Closing applications with unpublished working-copy changes

When the Executive closes applications:

* The effective published campaign must immediately stop accepting new applications.
* The relevant closing information and locks must also be reflected in the working copy.
* Unrelated valid working-copy changes must not silently disappear.
* Publishing the working copy later must not reopen a closed campaign.

B. Publishing a working copy after applications have been received

Enforce the Product Owner restrictions:

* Preserve positions that already have applications.
* Preserve the locked interview date and applicant availability windows.
* Respect the permitted campaign changes while applications remain open.
* Clearly define whether each affected field is editable, immutable or subject to validation.

C. Confirming a schedule with unpublished working-copy changes

Choose and document a deterministic rule that avoids ambiguity and silent data loss.

Prefer refusing confirmation with a clear blocker when unpublished changes could affect the effective campaign configuration.

Provide the Executive with a legitimate way to resolve the blocker before confirmation, using the existing campaign operations wherever possible.

Do not silently publish unrelated pending changes during schedule confirmation.

Ensure all examples remain consistent with the chosen rule.

Issue 05 — Correct required, optional and nullable field conventions

The current API README defines a required field as both present and non-null.

However, several endpoints require keys whose values may legitimately be null, particularly incomplete campaign drafts and unassigned scheduling rows.

Correct the common API conventions:

* Required: the key must be present.
* Optional: the key may be omitted.
* Nullable: the value may explicitly be null.
* Non-nullable: the value must not be null.

Review every request and response field table for consistency with these definitions.

Pay particular attention to:

* Incomplete campaign draft fields.
* Position rows.
* rows[].startTime.
* rows[].interviewerId.
* rows[].roomId.
* Optional assessments and recommendations.
* Interview outcomes.
* Screening messages.
* Final decisions that have not yet been recorded.

Explicitly distinguish omitted values, null values and empty strings.

Maintain stable response shapes and compatibility with the official contract-check tool.

Do not introduce unnecessary breaking changes to response structures.

Issue 06 — Synchronize interview slot duration across the entire system

The current contract allows changes to slot duration through interview setup and schedule generation.

The campaign must always use exactly one effective interview slot duration: 15, 20 or 30 minutes.

Define precise behavior when this value changes through either endpoint:

* PUT /api/interview-setup
* POST /api/schedule/generate

Ensure the following remain synchronized:

* Interview setup slot duration.
* Schedule parameters.
* Available generated slots.
* Existing draft assignments.
* Schedule row statuses.
* Conflict and Unassigned counts.
* Confirmation blockers.

If changing duration invalidates existing draft assignments, define exactly how those assignments are cleared or regenerated.

Recompute all dependent data consistently.

A confirmed schedule must never permit duration changes.

Also distinguish applicant availability windows from actual interview slots. Changing slot duration must not silently alter the availability windows that were locked after the first valid application.

Add or update representative executable examples demonstrating these rules.

Issue 07 — Preserve authentication during mock failures

The lecturer restarts the mock in different modes and expects the frontend to recover through Retry without requiring unnecessary sign-in.

The existing deterministic tokens are appropriate and should remain valid across mock restarts.

Update AGENTS.md and the authentication conventions to require the following frontend behavior:

* HTTP 401: an invalid or expired authentication session may require clearing authentication state and redirecting to sign-in.
* HTTP 403: display an authorization error without unnecessarily clearing an otherwise valid session.
* HTTP 500: preserve the authentication session and show an error with Retry.
* Network failure: preserve the authentication session and allow Retry.
* A temporary failure of GET /api/auth/me must not automatically be interpreted as an invalid token.

Ensure direct protected-route access and page reloads work correctly while the mock is in slow, error or empty mode.

The frontend must not enter infinite redirect loops or repeated request loops.

Retain client-side sign-out without adding an unnecessary sign-out endpoint for PA#3.

Issue 08 — Complete the verification requirements in AGENTS.md

Update the existing rules file so that the later implementation phases explicitly require:

* A successful production build using npm run build.
* Running the production build through Vite preview.
* Browser testing with external network access disabled.
* Full C1–C11 end-to-end testing.
* Direct access and reload testing for every documented route.
* Authentication and authorization testing for every role.
* Testing all four mock modes: normal, slow, error and empty.
* Retry after switching the mock from error mode back to normal mode.
* Checking the mock’s request log for unintended repeated requests.
* Debounced or cancelled search requests.
* Responsive testing at 360, 768 and 1280 px.
* No page-wide horizontal overflow.
* Standalone mobile tap targets of at least 44 px.
* Semantic landmarks, one h1 per screen, correct heading hierarchy, visible labels and accessible field errors.
* W3C Nu validation of the actual rendered HTML of the main screens, not merely client/dist/index.html.
* The two Console requirements inherited from the PA#2 rubric.

If the exact PA#2 Console requirements are unavailable in the supplied materials, explicitly identify them as requiring confirmation rather than inventing their wording.

Require genuine verification evidence only.

Never fabricate W3C reports, browser screenshots, test logs, Git commits or successful test results.

3. Confirm the remaining architectural decisions

Retain the following decisions from Phase 01 unless an actual inconsistency requires correction:

* React, Vite, JavaScript, React Router with BrowserRouter and plain CSS.
* Native controlled forms, Context and hooks, native Fetch API.
* No unnecessary dependencies.
* One club and one active campaign.
* Independent A01 and A02 applications belonging to the same Student A.
* Separate campaign, screening, scheduling, interview, assessment and final-result states.
* Deterministic First-Fit scheduling.
* Genuine conflicts caused by overlapping assignments.
* Conflict identification on all affected rows.
* First-Fit itself must not deliberately generate overlapping assignments.
* Confirmation blocked while applications remain open, applications remain unreviewed, required interviews are unassigned or conflicts exist.
* Confirmed schedules are read-only.
* Missing assessments do not automatically prevent final decisions or result publication.
* Campaign-wide final-result publication.
* In-app notifications.
* Applicant and Interviewer data isolation.
* Protected CV access.
* No optional applicant editing or withdrawal workflow.
* No optional assessment-editing workflow.
* No external email, cloud storage, database or production backend in PA#3.
* Four mock modes using only Node.js built-in modules.
* Relative /api paths exclusively.
* Existing PA#2 visual identity and Git history.

The official checker must remain byte-identical to the lecturer’s supplied version.

Do not modify the checker to accommodate the contract.

4. Comprehensive consistency review

After making the targeted corrections, review the complete API Contract again.

Do not inspect only the paragraphs that you modified.

Check for downstream inconsistencies across:

* docs/api/README.md
* 01-auth.md
* 02-campaign.md
* 03-interview-setup.md
* 04-applications.md
* 05-screening.md
* 06-schedule.md
* 07-interviews.md
* 08-results.md
* 09-notifications.md
* AGENTS.md
* FRONTEND.md

Verify:

1. Every C1–C11 requirement is covered.
2. Every confirmed Product Owner rule is respected.
3. Design assumptions are clearly distinguished from confirmed requirements.
4. Every endpoint in the README table has at least one executable example.
5. Every executable example corresponds to a documented endpoint.
6. Request and response blocks are properly paired and parseable.
7. JSON request bodies contain concrete values rather than unresolved placeholders.
8. Authentication token references resolve against the Demo accounts table.
9. Multipart examples follow the official checker’s supported syntax.
10. Examples execute in a coherent order against one freshly started default mock.
11. Mutating examples do not invalidate later examples unintentionally.
12. A01 and A02 remain independent throughout the workflow.
13. All timeline, locking, state-transition, privacy and validation rules remain consistent.
14. Required, optional and nullable fields are accurately documented.
15. Response field names and nested structures are consistent.
16. Counts and statistics are consistent with the corresponding data and mock-mode rules.
17. Error messages, field errors and business-rule blockers remain consistent.
18. Every resource document retains its ## Changes section.

Because the frontend has not yet been implemented, these corrections are still part of contract design. Nevertheless, record the actual revisions transparently in the affected documents and the Phase 01.1 report.

If you perform another replay-stub check, explicitly identify it as a format and parsing check only.

Do not claim that the real mock has passed contract verification when no real mock exists.

5. Git and repository preservation

Preserve the existing PA#2 repository and its original .git directory.

Do not rewrite, backdate or fabricate commits.

The previous PA#2 submission already contains uncommitted changes that are unrelated to Phase 01.

Do not silently:

* Discard those changes.
* Restore previously deleted evidence files.
* Generate replacement evidence.
* Commit them together with the PA#3 contract.
* Create new commits on behalf of team members.

Instead, provide the exact list of Phase 01 and Phase 01.1 files that the team should stage when approving the contract.

Explain how to keep pre-existing PA#2 changes separate from the API Contract commit.

Keep all existing PA#2 AI log entries and historical documents intact.

6. Required deliverables

Return two downloadable files:

File 1 — Updated repository ZIP

Suggested filename:

ClubFlow_PA3_Phase01_1_Finalized_API_Contract.zip

It must contain:

* The complete existing repository.
* The original .git directory.
* All corrected API Contract files.
* The updated AGENTS.md.
* The initial FRONTEND.md with its valid Demo accounts table.
* The unchanged official contract-check tool.
* All other relevant PA#2 files preserved.

Do not include temporary replay stubs, scratch scripts, unnecessary generated files or node_modules.

File 2 — Phase 01.1 correction report

Suggested filename:

PHASE01_1_REPORT.md

Keep this report outside the repository.

For each of the eight issues above, report:

* The original problem.
* Whether you agree with the finding.
* The actual correction made.
* The affected file and section.
* Any affected endpoints or executable examples.
* The verification performed.
* Any remaining limitation or design assumption.

Also include:

* The updated endpoint and example counts.
* A summary of all changed files.
* Updated contract coverage for C1–C11.
* The fixture and demo-clock strategy.
* Static verification results.
* Outstanding Product Owner clarifications, if any.
* The recommended Git staging and commit sequence.

Do not merely state that an issue has been resolved. Point to the actual revised specification.

7. Strict stopping condition

This request is limited to Phase 01.1.

Do NOT implement:

* mock/server.mjs.
* Actual mock data files or mock runtime logic.
* React components.
* React Router.
* Frontend API clients.
* Production backend services.
* Production databases.
* Production builds.
* Final AI-LOG.md.
* Final SELF_ASSESSMENT_REPORT.md.
* Fabricated test evidence.

Do not expand the project beyond the required PA#3 scope.

Our deadline is close, so prioritize necessary corrections, executable consistency and implementation readiness over theoretical perfection or unnecessary architectural complexity.

Return the actual corrected repository ZIP and the correction report.

Stop once the contract is sufficiently complete, consistent and ready for team review and approval.

The next implementation request will be Phase 02: Mock Server and Official Contract Verification.
````
The second text attached to the same message:

````text
8. Additional instructions following your Phase 01 response

We have also reviewed your accompanying response, including your audit findings, static verification results, outstanding decisions and proposed Git workflow.

The following instructions clarify our decisions and take precedence over any conflicting interpretation in the previous implementation plan.

8.1. Final decisions on your outstanding issues

We have reviewed the issues you raised in PHASE01_REPORT.md and your accompanying response.

Our decisions are:

1. Retain genuine First-Fit scheduling. Do not deliberately generate overlapping assignments. Conflicts should arise from validly demonstrated manual schedule edits or the existing seeded draft scenario. Both affected assignments must be identified.
2. Retain the requirement that applications must be closed before schedule confirmation. Do not weaken this requirement merely because the abbreviated C9 description does not explicitly repeat it.
3. Retain a deterministic demo clock for reproducible testing, but separate it from production business rules. PA#4 must not automatically advance real business time when a schedule is confirmed. Its test environment may use an injectable clock to reproduce the same contract scenarios.
4. For PA#3, Shortlist Candidate and Reject immediately publish the screening decision for the affected application. Treat this as our provisional design decision rather than an explicitly confirmed Product Owner requirement. Final recruitment results must still be published together for the campaign.
5. Retain client-side sign-out without adding a sign-out endpoint solely for the mock.
6. Retain the published campaign and Executive working-copy model, subject to the synchronization and locking corrections described earlier.
7. Retain the current endpoint structure wherever possible. Do not expand the API unnecessarily.
8. Preserve the existing PA#2 project identity and reusable design system while correcting all conflicting business data.
9. Plan to regenerate consistent sample CV PDFs in Phase 02. Do not reuse PDFs that display outdated application IDs, positions or contradictory applicant information.
10. Retain the privacy restrictions, deterministic demo accounts and four mock modes.
11. Record missing Product Owner source links as an outstanding documentation task. Do not invent URLs.

These decisions are intended to prevent unnecessary redesign and repeated discussion of issues that have already been reviewed.

8.2. Natural application closing versus early closing

Explicitly distinguish two separate scenarios:

* Natural closing: when the UI collects only a closing date, applications remain open throughout that date and close at 00:00 on the following day, UTC+7.
* Manual early closing: when the Executive selects Close Applications, the campaign stops accepting applications immediately at the effective business timestamp of that action.

Do not apply the end-of-day closing rule to manual early closing.

Ensure that:

* The application submission endpoint consistently enforces the effective closing timestamp.
* The effective closing information remains synchronized between the published campaign and the working copy.
* Republishing a working copy cannot accidentally reopen a closed campaign.
* Displayed dates and timestamps do not contradict the actual application period.
* Schedule confirmation uses the effective application-period state rather than an independently calculated or stale value.

Update the relevant contract rules and executable examples if necessary.

8.3. Keep the scope implementation-oriented

Our submission deadline is close, and the remaining implementation still includes the mock server, all React screens, browser verification and final documentation.

Do not turn Phase 01.1 into another extensive architecture-design exercise.

Prioritize:

* Correctness of existing business rules.
* Consistent state transitions.
* Executable HTTP examples.
* A deterministic and practical fixture scenario.
* Straightforward implementation using Node.js built-in modules and React.
* Compatibility with the lecturer’s grading procedure.
* Minimal unnecessary complexity.

Do not introduce additional endpoints, abstractions, dependencies or optional workflows without a concrete requirement.

Preserve the existing 31 endpoints and 114 examples wherever practical, but do not preserve their counts at the expense of correctness.

8.4. Verification limitations

We understand that your previous 114/114 example and 31/31 endpoint results were obtained using a replay stub.

That result verifies example syntax, endpoint coverage and checker compatibility. It does not verify the implementation of the ClubFlow API or its business behavior.

If you repeat such a check, clearly classify it as static or replay-based verification.

Do not spend unnecessary time developing elaborate temporary verification servers.

The actual official contract verification must take place in Phase 02 against the real implementation of mock/server.mjs, started from a fresh fixture.

Do not include replay stubs, scratch scripts or simulated verification evidence in the repository.

8.5. Preserve our local Git history across development packages

Our local repository is the authoritative repository throughout PA#3.

Your generated ZIP packages are implementation deliverables. They may contain an older Git history than the one currently on our local machines, because our team creates real commits between AI requests.

Therefore:

* Preserve the original supplied Git history in any full repository ZIP.
* Do not create artificial commits.
* Do not rewrite or backdate existing commits.
* Do not instruct us to overwrite our local .git directory when applying your updated files.
* Do not automatically discard pre-existing PA#2 working-tree changes.
* Do not recreate or restore old verification evidence without explicit approval.
* Do not infer that old commits were fabricated solely because their timestamps are close together.

Include a precise list of added, modified and deleted files relative to the previous Phase 01 package.

Provide instructions for applying only the relevant changed files to our existing local repository without replacing its .git directory or overwriting unrelated work.

Keep any genuine PA#2 cleanup separate from the PA#3 contract commits.

The team will review and commit actual changes under the identity of the member who performed the work.

8.6. Final acceptance condition for Phase 01.1

Phase 01.1 should conclude with an implementation-ready API Contract, not another preliminary proposal.

Clearly distinguish:

* Resolved issues.
* Accepted team design decisions.
* Unconfirmed Product Owner interpretations.
* Issues that can only be verified during actual mock implementation.
* Remaining documentation tasks.

Do not present unresolved theoretical concerns as blockers unless they genuinely prevent correct implementation or directly violate the rubric.

Return the corrected repository ZIP and the separate Phase 01.1 report as previously requested.

Do not begin Phase 02.

Once we approve the corrected contract and commit it, the next request will focus on implementing the real mock server and verifying every executable contract example.
````

## 3. Phase 02 — Mock server implementation and official contract verification

Sent 30 Nov 2026, 05:20 (UTC+7); attached text.

````text
ClubFlow PA#3 — Phase 02: Mock Server Implementation and Official Contract Verification

1. Context and approved specification

We have independently reviewed the following deliverables:

* ClubFlow_PA3_Phase01_1_Finalized_API_Contract.zip
* PHASE01_1_REPORT.md
* The original Phase 01 report and PA#2 repository.
* The PA#3 rubric, ClubFlow final project brief, official contract checker and all Product Owner clarifications.

The Phase 01.1 API Contract is approved as the implementation baseline.

It currently contains:

* 31 endpoints.
* 124 executable HTTP examples.
* 10 API documentation files.
* 23 API error codes.
* Six demo accounts.
* Default and clean-start fixture specifications.
* Deterministic demo-clock behavior.
* Four required mock modes.

Proceed with Phase 02 only.

Your objective is to implement the complete, functional Mock API that the React frontend will use in subsequent phases.

Do not implement React or production backend services in this request.

2. Treat the API Contract as the source of truth

Read the latest Phase 01.1 versions of all files in docs/api/, AGENTS.md, FRONTEND.md and the fixture appendix in PHASE01_REPORT.md.

Implement the API according to the written specification.

The previous replay-stub result of 124/124 examples is not evidence of actual API behavior.

This phase must produce a real stateful mock that implements the documented business rules.

Strict constraints:

* Do not silently modify docs/api/.
* Do not modify tools/contract-check.mjs.
* Do not change the specification merely to accommodate incorrect implementation.
* Do not hardcode answers according to the order of contract-check requests.
* Do not detect whether a request comes from the grader or contract-check.
* Do not build a replay server.
* Do not bypass business rules to obtain passing results.

If a genuine contract defect is discovered, report the exact inconsistency and the smallest proposed correction separately. Do not apply an unapproved breaking change.

3. Implement the Mock Server

Create:

* mock/server.mjs
* mock/data/
* Additional small mock modules only where they improve maintainability.
* Appropriate local mock assets, including sample CV PDFs.

The server must:

* Start with node mock/server.mjs.
* Listen on port 3001 by default.
* Respect the PORT environment variable.
* Use Node.js built-in modules only.
* Work with Node.js 18 or newer.
* Require no npm installation.
* Require no external network connection.
* Store all mutations in memory.
* Reset its state when restarted.
* Print one line per request containing method, path and HTTP status.
* Return consistent JSON responses and the documented error shape.
* Support binary PDF and CSV responses.
* Handle malformed requests without crashing.

Keep the implementation lightweight and suitable for the lecturer’s environment: one CPU, 512 MB memory and no network access.

Prefer clear and understandable JavaScript over unnecessary architectural complexity.

4. Implement every documented endpoint

Implement all 31 endpoints in the approved API Contract.

Cover the complete functionality required by C1–C11:

Authentication

* Demo-account sign-in.
* Deterministic bearer tokens.
* Current-user endpoint.
* Role and resource-ownership authorization.
* Tokens that remain valid across mock restarts.
* Correct 401 and 403 responses.

Campaign management

* Public campaign retrieval.
* Executive working copy.
* Save as Draft.
* Publish Campaign.
* Campaign creation from the clean-start fixture.
* Validation of required fields and dates.
* Position creation and removal.
* Protection of positions with existing applications.
* Editing restrictions after receiving applications.
* Natural closing and early closing.
* Synchronization between the working copy and published campaign.
* Confirmation-related read-only restrictions.

Interview setup

* Assignment of interviewers to one or more positions.
* Interviewer availability.
* Selection of existing rooms.
* Slot durations of 15, 20 or 30 minutes.
* Synchronization of slot duration with the schedule.
* Invalidation of assignments that no longer satisfy the setup.
* Read-only behavior after schedule confirmation.

Applicant operations

* Submission through multipart/form-data.
* Student information obtained from the authenticated account.
* Editable email and phone per application.
* PDF content and size validation.
* Motivation statement validation.
* At least three distinct availability windows.
* Duplicate application handling.
* Closed-campaign rejection.
* Independent applications for different positions.
* Applicant access limited to their own records.

Application review

* Accurate application and applicant statistics.
* Search, filtering, sorting and pagination.
* Application details.
* Internal notes.
* Shortlisting and rejection.
* Applicant-facing rejection messages.
* Independent decisions for A01 and A02.
* CSV export.
* Protection of internal screening notes.

Scheduling

* Deterministic First-Fit generation.
* Draft inspection.
* Assignment validation.
* Draft checking without persistence.
* Manual assignment changes.
* Saving a draft.
* Genuine overlap detection.
* Confirmation blockers.
* Successful confirmation.
* Read-only confirmed schedules.
* Schedule CSV export.

Interview assessments

* Assigned interviews only.
* Assigned CV access only.
* One assessment per interview.
* Optional structured scores and recommendation.
* Interview completion and no-show outcomes.
* Temporal validation.
* Missing-assessment handling.
* Read-only assessment and outcome data after results publication.

Final results and notifications

* Final Pass/Fail decisions.
* Decisions allowed without an assessment.
* Missing-assessment warnings.
* Unprocessed interview blockers.
* Campaign-wide publication.
* Applicant visibility only after publication.
* In-app notifications.
* Independent final results for A01 and A02.
* Prevention of repeated result publication.

5. Implement the fixtures accurately

Default fixture

The default startup command must remain:

node mock/server.mjs

Use the approved default fixture described in the latest docs/api/README.md and the appendix of PHASE01_REPORT.md.

Preserve:

* HCMUS Creative Society.
* HCS Recruitment 2026 — Autumn Intake.
* The published campaign.
* All predefined accounts.
* The original sample timeline.
* Four initial positions.
* Five availability windows.
* The predefined interviewers and rooms.
* Eight initial applications A01–A08.
* A01 and A02 belonging to the same applicant.
* A01 and A02 starting as submitted.
* Student B starting without applications.
* The existing draft schedule containing genuine conflicts and an unassigned application.

All IDs, timestamps, sample values, application relationships and initial states must agree with the approved contract examples.

Do not introduce inconsistent duplicate data sources.

Clean-start fixture

Support:

MOCK_FIXTURE=clean node mock/server.mjs

The clean fixture must contain:

* The predefined accounts.
* Existing rooms and interviewer accounts.
* An empty campaign working copy.
* No published campaign.
* No applications.
* No interview schedule.

The same API endpoints must support creating, saving, previewing and publishing a valid new campaign.

Do not add special grading endpoints, reset buttons or hidden application controls.

6. Implement the business clock correctly

Support the approved configuration:

* DEMO_NOW
* DEMO_CLOCK=step
* DEMO_CLOCK=fixed

Use one centralized clock function for all business-time calculations.

All timestamps must follow UTC+7 conventions.

The default demo clock starts at:

2026-11-12T09:00:00+07:00

The step clock may advance after successful schedule confirmation according to the approved testing specification.

It must never move backward.

The fixed clock must not advance after confirmation.

Preserve the distinction between:

* Natural application closing at 00:00 on the day following the configured closing date.
* Immediate early closing at the effective timestamp of the Executive’s action.

Enforce the interview-end precondition for assessments and interview outcomes.

Test the INTERVIEW_NOT_FINISHED response explicitly using the fixed clock.

Do not treat the automatic demo-clock advancement as a production business rule.

7. Implement all four mock modes

Support:

normal

* The real documented API behavior.
* Approximately 150 ms response delay.

slow

* The same business behavior and response shapes as normal.
* Approximately 2 seconds response delay.

error

* Every request except sign-in returns HTTP 500 with the documented INTERNAL_ERROR response.
* No state mutations.
* Sign-in continues working.
* Existing tokens remain valid after restarting the mock in normal mode.

empty

* Every list in a successful JSON response becomes an empty array, including nested lists.
* Single-resource objects remain available.
* Statistics and pagination totals reflect empty data as specified.
* Error response lists retain their documented behavior.
* CSV exports contain headers only.

Test all four modes independently.

Do not simulate these modes solely in the frontend.

8. Implement real First-Fit scheduling

Although the rubric allows fixed scheduling responses, our approved contract specifies a lightweight deterministic First-Fit implementation.

Implement that algorithm correctly:

1. Include only shortlisted applications.
2. Sort by submission timestamp, with application ID as tie-breaker.
3. Try eligible slots in chronological order.
4. Try qualified interviewers in deterministic ID order.
5. Try selected rooms in deterministic ID order.
6. Choose the first valid combination.
7. Otherwise mark the application Unassigned with the appropriate reason.

Check:

* Applicant availability.
* Interviewer qualification.
* Interviewer availability.
* Room selection.
* Applicant overlaps across separate applications.
* Interviewer overlaps.
* Room overlaps.
* Valid slot boundaries and duration.

A generated First-Fit schedule must not intentionally contain conflicts.

Manual edits may introduce genuine conflicts. Every affected row must be marked and must identify the conflicting application.

An invalid assignment that violates qualification or availability must be rejected rather than mislabeled as an overlap.

Recompute schedule rows, statuses, reasons, counts and confirmation blockers whenever relevant state changes.

9. Generate valid CV assets and protect file access

Produce consistent sample PDF files for A01–A08.

Each CV should agree with:

* Application ID.
* Applicant name.
* Position.
* Relevant sample information.

Do not reuse outdated PA#2 PDFs containing incorrect application IDs or positions.

Use the Node.js built-in-module-only constraint for the runtime server.

Pre-generated valid PDF assets are acceptable.

Ensure cvSizeBytes matches actual file sizes.

Prefer preserving the existing contracted sizes where practical. If changing documented example values is unavoidable, report the exact proposed corrections separately and explain why.

For uploaded CVs:

* Enforce the documented PDF signature rule.
* Enforce the maximum size of 5 × 1024 × 1024 bytes.
* Handle multipart uploads safely.
* Do not include multipart headers in the CV’s byte count.
* Preserve valid PDF viewing and downloading behavior.
* Apply access control to direct CV API requests.

Never expose private CV files through an unprotected static route.

Ensure the mock can handle the official checker’s generated PDF stand-ins without confusing them with real, renderable demo CV documents.

10. Verify business-state consistency

Pay particular attention to the following edge cases identified during review:

Campaign closing and working copy

* Early closing with unpublished changes.
* Natural closing while the working copy contains an unpublished deadline change.
* Republishing must never reopen a closed campaign.
* Unrelated unpublished changes must not disappear silently.
* The Executive must have a legitimate way to resolve unpublished-change blockers.
* Schedule confirmation must not silently publish pending changes.

Scheduling and setup

* Changing slot duration clears or regenerates assignments exactly as specified.
* Removing a room invalidates assignments using that room.
* Changing interviewer qualifications or availability invalidates affected assignments.
* Changing a screening decision updates the schedule’s eligible rows.
* Unassigned applications remain shortlisted rather than being automatically rejected.

Authentication and privacy

* Applicant A cannot retrieve Applicant B’s application or CV.
* An interviewer cannot retrieve another interviewer’s assigned CV.
* Internal screening notes never leak to Applicants or Interviewers.
* Unpublished final results never leak to Applicants.
* Tokens survive mock restarts.

Clean-start behavior

* Empty initial working copy.
* Failed publication with field-specific validation errors.
* Successful first publication.
* First valid application activates the documented locks.
* Normal application submission and later workflow remain possible.

Results

* An assessment cannot be recorded before the interview has ended.
* A missing assessment does not independently block publication.
* An unprocessed interview does block publication.
* A recorded no-show is handled consistently.
* Campaign-wide publication creates the correct notifications once.

Do not assume that passing the 124 examples proves every edge case works.

11. Run the official contract verification

Use the lecturer’s unchanged tool.

From the repository root:

Terminal 1:

node mock/server.mjs

Terminal 2:

node tools/contract-check.mjs --base http://localhost:3001

The mock must be freshly started before every complete run.

Required target:

* 124/124 documented examples answered as specified.
* 31/31 endpoints covered.
* 0 FAIL lines.
* Exit code 0.

Read every NOTE line and investigate unexpected value differences.

Also run a separate strict-values verification against another freshly started mock:

node tools/contract-check.mjs --base http://localhost:3001 --strict-values

The official rubric uses the normal checker behavior, but strict verification is valuable for detecting inaccurate fixture values and responses.

Document any remaining legitimate differences, especially the checker behavior for binary PDF and CSV responses.

Do not claim a strict-values pass unless it actually passes.

If an example fails:

1. Identify the expected contract behavior.
2. Identify the actual response.
3. Determine whether the implementation or the contract is wrong.
4. Fix the implementation when it contradicts the approved contract.
5. Restart the mock.
6. Run the complete checker again.

Do not alter the official checker or weaken validations.

12. Additional automated or direct API tests

Create a lightweight verification script using Node.js built-in modules where practical.

Test real API behavior beyond the official examples.

Cover at least:

* Authentication and authorization.
* State persistence and restart reset.
* Default and clean-start fixtures.
* All four mock modes.
* Application submission with new input values.
* Invalid and oversized CV uploads.
* Duplicate applications.
* Natural and early closing.
* First-Fit determinism.
* Applicant, interviewer and room overlaps.
* Slot-duration synchronization.
* Confirmation blockers.
* Read-only restrictions.
* Interview temporal validation.
* Missing assessment and no-show handling.
* Final publication and notification isolation.

Keep these tests focused on correctness rather than producing a large unnecessary testing framework.

Return actual command outputs and test results.

If a test cannot be run in your environment, state that explicitly.

13. Preserve the repository and development history

Our local repository is authoritative.

Preserve all existing PA#2 history and do not create, rewrite, backdate or fabricate commits.

Do not overwrite unrelated PA#2 working-tree changes.

Do not modify historical verification evidence.

Return a precise manifest of files added, modified and deleted in this phase.

Do not instruct us to replace our local .git directory.

The approved API Contract must remain separate from the implementation commit for this Mock Server.

The team will review the actual implementation and create the real Git commit before sending the next frontend implementation request.

14. Required deliverables

Return two downloadable files.

File 1 — Complete working repository ZIP

Suggested filename:

ClubFlow_PA3_Phase02_Mock_Server.zip

Include:

* The existing repository.
* Preserved Git history.
* The approved API Contract.
* The unchanged official contract checker.
* The complete mock implementation.
* Both fixtures.
* Consistent PDF assets.
* Relevant verification scripts.
* Genuine test evidence if actually generated.

Do not include node_modules, temporary replay servers, scratch files or unnecessary generated artifacts.

File 2 — Implementation and verification report

Suggested filename:

PHASE02_REPORT.md

Keep the report outside the repository.

Include:

1. Implementation architecture and file structure.
2. Coverage of all 31 endpoints.
3. Implementation coverage for C1–C11.
4. Default and clean-start fixture behavior.
5. Four-mode verification results.
6. Actual official contract-check output and exit code.
7. Strict-values check results and remaining notes.
8. Additional API test results.
9. Every genuine defect encountered, how it was detected and how it was corrected.
10. Any genuine contract inconsistencies discovered and their proposed corrections.
11. Remaining limitations or untested behavior.
12. Precise file-change manifest.
13. Instructions for running and testing the mock locally.
14. Instructions for applying the changed files without replacing our local Git history.

Distinguish actual verification from assumptions or expected behavior.

15. Strict stopping condition

Stop after completing and verifying the Mock Server.

Do not implement:

* React components.
* React Router.
* Frontend API clients.
* client/dist/.
* Express production backend.
* Database integration.
* External cloud services.
* Final submission documentation.
* Final self-assessment.
* Fabricated AI usage records or verification evidence.

Our next request will be Phase 03: React Foundation, Routing and Authentication.

Prioritize a complete, correct, stateful and independently testable Mock API that the frontend can consume without requiring changes to the approved contract.

Return the actual ZIP and implementation report, not merely implementation instructions.
````

## 4. Phase 03 — React foundation, routing, authentication and public campaign (C1–C2)

Sent 30 Nov 2026, 07:18 (UTC+7); attached text.

````text
ClubFlow PA#3 — Phase 03: React Foundation, Routing, Authentication and Public Campaign (C1–C2)

1. Context and approved implementation baseline

We have independently reviewed your Phase 02 deliverables:

* ClubFlow_PA3_Phase02_Mock_Server.zip
* PHASE02_REPORT.md

The mock implementation is approved.

Independent verification against the delivered ZIP reproduced the following results:

* Official contract-check: 124/124 examples.
* Endpoint coverage: 31/31.
* Zero official FAIL lines, exit code 0.
* Strict-values: 119/124, with the same five expected failures for non-empty PDF and CSV responses.
* Behaviour tests: 88 passed, 0 failed.
* The API Contract is unchanged from Phase 01.1.
* The official contract-check tool is unchanged.

We accept the two additions to AGENTS.md describing the mock modules and behaviour tests.

Do not attempt to fix the five strict-values failures by returning empty files or modifying the checker. They are limitations of applying strict value comparison to binary and CSV answers.

Proceed directly to Phase 03.

This phase establishes the React application foundation and fully implements C1 and C2. Subsequent phases will build C3–C11 on this foundation.

Continue following the original rubric, project brief, Product Owner clarifications, approved API Contract and AGENTS.md.

2. Strict implementation boundaries

Treat the following paths as frozen:

* docs/api/
* mock/
* tools/contract-check.mjs

Do not add, modify or delete files within these paths during this frontend phase.

If a genuine contract or mock defect is discovered, report the exact problem separately.

Do not invent undocumented API endpoints or response fields.

Do not work around missing API functionality by hardcoding business data in the frontend.

The frontend must remain compatible with the future PA#4 Express backend without changing its API integration.

Preserve the original PA#2 repository and Git history.

3. Establish the React application

Create the React application in client/ using the approved stack:

* React.
* Vite.
* JavaScript, not TypeScript.
* React Router with BrowserRouter.
* Plain CSS.
* Native controlled React forms.
* React Context and hooks.
* Native Fetch API.

These core dependencies are approved. Do not introduce additional application dependencies without asking.

Select mutually compatible dependency versions, preferably compatible with Node.js 18 or newer. Include a valid package-lock.json and document the actual Node.js requirement.

Do not introduce Next.js, Remix, Redux, Tailwind, Axios, UI component libraries or external runtime services.

Create a maintainable but straightforward project structure, for example:

client/
  index.html
  package.json
  package-lock.json
  vite.config.js
  src/
    main.jsx
    App.jsx
    api/
    auth/
    components/
    hooks/
    layouts/
    pages/
    styles/
    utils/
  dist/

You may adjust the folder structure where genuinely useful, but avoid unnecessary abstraction.

The code should remain understandable and explainable by undergraduate IT students.

Configure both Vite development and preview proxies:

* Relative /api requests are forwarded to http://localhost:3001.
* server.proxy supports npm run dev.
* preview.proxy supports npx vite preview.

All API requests in React must use relative paths.

The production app must work when the lecturer serves client/dist/ through a static server with SPA fallback and /api forwarding.

No runtime dependency on Vite’s development server is permitted.

4. Repository hygiene

The PA#2 repository currently contains unrelated working-tree changes.

Do not overwrite or discard them.

Create or update .gitignore as appropriate to exclude:

* node_modules/
* .DS_Store
* Local temporary files and generated caches.

Do not ignore client/dist/, because the lecturer explicitly requires the production build in the submitted repository.

Preserve existing PA#2 files as historical/reference material. Do not embed their static HTML pages inside React or reuse their localStorage-based business logic.

5. Preserve and improve the PA#2 design system

Inspect the existing PA#2 pages and css/base.css as visual references.

Preserve the project’s identity:

* HCMUS Creative Society (HCS).
* Warm Cream #FDFBF7.
* Soft Sage #C2D9CD.
* White #FFFFFF.
* Dark Espresso #3E2723.
* Deep Sage #315847 for primary actions.
* The existing spacing scale and appropriate typography.

Reuse the visual language, not the old static implementation.

Create a consistent React design system that subsequent phases can extend:

* Application shell and page container.
* Header and navigation.
* Role-specific navigation.
* Buttons and links.
* Form inputs and field errors.
* Cards.
* Status badges.
* Alerts.
* Loading indicators.
* Empty-state messages.
* Error and Retry components.
* Responsive layout utilities.
* Accessible confirmation-dialog foundations where appropriate.

The interface should look like a coherent student-built recruitment-management product rather than a generic template or a collection of unrelated AI-generated screens.

Use restrained visual styling, clear hierarchy, consistent spacing and sufficient contrast.

Do not add irrelevant dashboards, template footers, fake testimonials, verification badges or decorative statistics.

Do not use external fonts, icon CDNs, image services or network-dependent assets.

6. Implement a shared API client

Read docs/api/README.md and all resource files before writing the API client.

Create one reusable Fetch API layer that subsequent phases can use for every documented endpoint.

It must support:

* Relative /api/... paths.
* GET, POST, PUT and PATCH requests as required.
* JSON request bodies.
* Multipart FormData requests.
* Query parameters through URLSearchParams or an equivalent native approach.
* Authenticated binary PDF and CSV requests.
* AbortSignal support.
* Consistent parsing of successful JSON responses.
* Consistent parsing of the documented error shape.
* Network error handling.
* Appropriate handling of non-JSON responses.

The documented API error shape contains:

* error.code
* error.message
* error.fields
* error.details

Preserve these values for use by form validation and business-rule error displays.

For authenticated requests, attach:

Authorization: Bearer <token>

Do not manually set Content-Type: application/json for FormData requests. Let the browser supply the multipart boundary.

For PDF and CSV responses, provide a reusable authenticated Blob-fetching mechanism.

Do not open protected CV URLs directly without the Authorization header.

A failed file request must be recognized as an API error, not downloaded as though it were a valid PDF or CSV.

Object URLs created by the frontend must be cleaned up appropriately.

Do not implement unnecessary resource-specific client code for C3–C11 yet. Establish the common mechanisms and implement the endpoints required for this phase.

7. Implement authentication and session management (C2)

Follow docs/api/01-auth.md exactly.

Use:

* POST /api/auth/login
* GET /api/auth/me

The login endpoint returns:

* token
* user

The user object contains:

* id
* role
* fullName
* email
* studentId
* faculty
* phone

The role must always come from the authenticated API response.

Do not determine a user’s role from their email address, a role selector, a URL parameter or hardcoded account information.

7.1 Auth Context

Create one authentication context and a reusable authentication hook.

Store the authenticated user and token together.

Support:

* Sign-in.
* Sign-out.
* Restoring the session after a page reload.
* Confirming the restored identity through /api/auth/me.
* Consistent access to the authenticated user throughout the application.

Only authentication information may be persisted in browser storage.

Do not persist passwords or business data in localStorage.

Handle malformed or missing stored authentication information safely.

7.2 Sign-in screen

Implement a working sign-in screen.

The lecturer’s automated browser test locates the sign-in form by filling its e-mail or text input, filling its password input and pressing the submit button.

Therefore, provide:

* Exactly one clear email input for signing in.
* One password input.
* One primary submit button.
* Visible labels.
* Correct form semantics.
* Appropriate autocomplete attributes.
* Accessible field-specific validation.
* A pending state that prevents duplicate submission.
* An understandable invalid-credentials message.
* Preservation of the entered values when submission fails.
* No page reload when the form is submitted.

Use the actual credentials documented in FRONTEND.md for testing.

Do not implement a role selector or a fake login mechanism.

Do not require extra form steps that interfere with automated sign-in.

7.3 Role-specific homes

Implement a separate home screen for:

* Executive.
* Applicant.
* Interviewer.

Each user must land on the correct home after sign-in.

Each home must display the authenticated user’s information obtained from the API and navigation appropriate to that role.

Do not invent campaign data, application counts or interview statistics to fill the homes.

Navigation to future features may use clearly identified phase placeholders during development. These placeholders are not completed features and must be replaced in the appropriate later phases.

7.4 Sign-out

Implement client-side sign-out as specified in the contract.

Clear the authentication context and its persisted session.

There is no sign-out API endpoint.

The signed-out user must no longer be able to access protected pages.

8. Implement routing and authorization

Use React Router with BrowserRouter.

Establish a consistent route architecture for all future phases.

A suggested route structure is:

/
 /login
/executive
/executive/campaign
/executive/interview-setup
/executive/applications
/executive/applications/:applicationId
/executive/schedule
/executive/results
/applicant
/applicant/apply/:positionId
/applicant/applications
/applicant/applications/:applicationId
/applicant/notifications
/interviewer
/interviewer/interviews
/interviewer/interviews/:applicationId

The suggested paths are team design proposals, not lecturer-mandated names. You may refine them if necessary, but preserve a consistent and understandable architecture.

Implement:

* Public routes.
* Authenticated routes.
* Role-restricted routes.
* A forbidden-access screen or equivalent clear authorization response.
* A not-found screen for unknown paths.
* A sign-in return-location mechanism.

When a signed-out visitor opens a protected route:

1. Redirect to sign-in.
2. Preserve the original requested internal path.
3. After successful authentication, return to that path if the user’s role is authorized.
4. Otherwise, show a clear authorization message or send the user to their own role home.

Never redirect users repeatedly between sign-in and a protected page.

Never allow a return URL to redirect to an external site.

Every implemented route must work through direct URL access and page reloads.

Use React Router links for navigation and real buttons for actions.

The browser’s Back and Forward buttons must work correctly.

For future phases, design the application review detail route so that the list and drawer can remain together and review filters can be preserved.

Do not implement the actual review drawer in Phase 03.

9. Correct authentication behaviour in all mock modes

The lecturer restarts the mock while a user is signed in.

Implement the rules in AGENTS.md and 01-auth.md precisely:

* 401 UNAUTHENTICATED: clear the invalid session and redirect to sign-in.
* 401 INVALID_CREDENTIALS: remain on sign-in and display the login error.
* 403: preserve the existing session.
* 400, 404, 409: preserve the existing session and handle the relevant error.
* 500: preserve the session and provide Retry.
* Network failure: preserve the session and provide Retry.
* Aborted requests: do not display misleading network-error messages.

Restore a previously valid stored session before waiting for /api/auth/me.

A protected route opened directly in slow, error or empty mode must not incorrectly redirect to sign-in merely because identity verification is delayed or temporarily unavailable.

Prevent duplicate requests and infinite request loops.

Ensure that an outdated response from an earlier session cannot overwrite a newer authenticated session or restore a user who has signed out.

A Retry action must send the relevant request again without reloading the entire page.

Do not add automatic retry loops.

10. Implement reusable API-driven data states

Every screen that loads API data must support:

1. Loading.
2. Error with Retry.
3. Empty.
4. Successfully loaded content.

Create reusable components or hooks that later phases can use consistently.

The data-loading mechanism should support:

* Cancellation when a route changes or a component unmounts.
* Protection against stale asynchronous responses.
* Manual Retry.
* Refresh after a successful mutation.
* Stable request dependencies.

Avoid multiple requests for the same data while waiting for an answer.

Pay particular attention to React development StrictMode behaviour. Do not allow effect handling to create repeated unnecessary requests in the production build.

Do not add a polling loop.

Empty lists are a legitimate successful response, not an exception.

The application must never replace empty API data with hardcoded sample records.

For the public campaign, a documented 404 meaning that no campaign has been published should display a meaningful no-campaign state, rather than a broken page.

11. Implement the public campaign screen (C1)

Fully implement C1 using:

GET /api/campaign

Read the exact response fields in docs/api/02-campaign.md.

Display the actual API-provided:

* Campaign name.
* Club name.
* Description.
* Application instructions.
* Application opening date and time.
* Effective closing date and time.
* Campaign application state.
* Interview date where appropriate.
* Departments.
* Positions.
* Position quotas.
* Position descriptions.
* Position requirements.

Do not hardcode the campaign name, club name, positions, dates, quotas or availability data into React components.

Departments can be grouped from the returned positions.

Use applicationState to distinguish upcoming, open and closed campaigns.

Display closesAt as the effective closing instant. Do not independently calculate it from closesOn.

Distinguish early closing when indicated by closedEarly.

Format all business dates and timestamps consistently for Vietnam time (UTC+7).

Do not compare them with the browser’s real clock to decide campaign eligibility.

Each position must have an appropriate Apply action.

For a signed-out visitor, Apply should lead to sign-in and preserve the intended application route.

For a signed-in Applicant, Apply should navigate to the appropriate application form route.

The full application submission form will be implemented in Phase 05. During this phase, its route may be an explicitly identified development placeholder with proper authentication and role protection.

Do not claim that C5 is completed.

In empty mode:

* The campaign’s single-resource details may remain visible.
* The empty positions list must show a meaningful empty message.
* Any displayed position counts must be zero.
* No fictional positions or default sample cards may appear.

In error mode, display the API failure with Retry.

In slow mode, display a visible loading state while the request is pending.

The clean-start fixture must display the no-published-campaign state correctly.

12. Create reusable validation mechanisms

Prepare a common form-field and error-display pattern for use in all later phases.

Implement it in the sign-in form now.

The pattern must support:

* Visible labels associated with input IDs.
* Field-specific error messages.
* aria-invalid where appropriate.
* aria-describedby for the associated error.
* Multiple API field errors.
* Form-level errors when the issue is not associated with one field.
* Preservation of entered values after an error.
* Submission pending states.
* Duplicate submission prevention.
* Native form semantics.

Future phases will need to associate API errors with dynamic fields such as position rows and availability-window rows.

Prepare an understandable reusable mechanism that can handle those field paths without introducing a form library.

Do not implement the other main-flow forms in this phase.

13. Responsive design and accessibility

Follow the rubric and AGENTS.md.

Every implemented screen must work at:

* 360 CSS pixels.
* 768 CSS pixels.
* 1280 CSS pixels.

Requirements:

* No page-wide horizontal scrolling.
* No clipped or overlapping content.
* Standalone mobile buttons and links at least 44 px tall.
* Readable typography.
* Sufficient text contrast.
* Semantic header, nav and main landmarks.
* Exactly one h1 per screen.
* No skipped heading levels.
* Real links for navigation.
* Real buttons for actions.
* Visible form labels.
* Clear keyboard focus.
* Screen-specific document titles.

Do not hide horizontal overflow to conceal a layout defect.

Use the two Console expressions recorded in the existing PA#2 TEST_GUIDE.md:

document.documentElement.clientWidth
document.documentElement.scrollWidth > document.documentElement.clientWidth

Their exact correspondence to the original PA#2 rubric remains a team verification task.

Do not introduce university account-verification language or template footer content.

14. Build and test the real frontend

Run the actual frontend against the approved Phase 02 mock.

14.1 Installation and build

Run:

cd client
npm ci
npm run build

If this is the first dependency installation and the lockfile does not exist yet, generate the lockfile using the approved dependencies first, then verify reproducibility through npm ci.

Confirm that client/dist/ contains a valid production build.

Start the mock in a separate process:

node mock/server.mjs

Run both development and production preview configurations where practical:

npm run dev
npx vite preview

The final verification for this phase must include the production preview, not only the development server.

14.2 C1 and C2 browser tests

Test at least:

* Public campaign loads from the actual API.
* Campaign details and positions match the API.
* Apply while signed out leads to sign-in.
* Valid sign-in for all three roles.
* Invalid credentials.
* Field-specific validation.
* Duplicate submission prevention.
* Role-specific home after authentication.
* Sign-out.
* Direct access to implemented routes.
* Page reload.
* Browser Back and Forward.
* Signed-out protected-route redirection.
* Return to the intended route after sign-in.
* Cross-role route denial.
* Unknown route handling.

Use the six demo accounts where appropriate.

14.3 Four mock modes

Restart the real mock in each mode and observe the frontend:

* normal
* slow
* error
* empty

Specifically verify:

* The public campaign displays loading in slow mode.
* The public campaign displays an error with Retry in error mode.
* Empty positions display a meaningful empty state in empty mode.
* Sign-in remains functional in error mode.
* An already authenticated user retains the session when the mock restarts.
* After switching from error back to normal, Retry recovers the relevant data without requiring another sign-in.
* Direct protected routes and reloads do not produce redirect loops.

Inspect the mock request log.

Confirm that the frontend uses only documented endpoints and does not continuously repeat requests.

14.4 Responsive and semantic verification

Open every implemented screen at 360, 768 and 1280 px.

Record actual viewport measurements and horizontal-overflow results.

Where browser automation is available, use it to inspect the rendered DOM, headings, labels, landmarks and standalone tap-target heights.

Run W3C Nu validation on rendered HTML when the actual validator is available.

Do not report a successful W3C validation based only on inspecting dist/index.html or on a local structural check.

Test the production build with non-localhost network access blocked.

Do not add browser-testing libraries to the application’s runtime dependencies.

If an external browser-testing tool is already available in your environment, you may use it. Otherwise, report what could not be executed.

14.5 Regression verification

Ensure docs/api/, mock/ and the official checker remain unchanged.

Run the official checker again on a freshly started mock if practical.

Do not claim a regression check has passed if you did not execute it.

15. Prepare the foundation for subsequent phases

The next phases will implement:

* C3–C4: Campaign management and interview setup.
* C5–C7: Applicant submission, application tracking and Executive review.
* C8–C9: Interview scheduling and confirmation.
* C10–C11: Assessments, final decisions, publication and notifications.

Design this phase so those features can reuse:

* The existing application shell.
* Authentication context.
* Role-based route guards.
* API client.
* Data-loading hooks.
* Form and validation components.
* Design-system styles.
* Error handling.
* Date-formatting utilities.
* Authenticated file-fetching utilities.

Do not build a separate disconnected application for each later phase.

Do not implement C3–C11 prematurely.

Avoid speculative abstractions that add complexity without serving a known requirement.

16. Documentation boundaries

Keep the final Markdown reports for the later documentation phase.

Do not finalize:

* brief.md
* AI-LOG.md
* SELF_ASSESSMENT_REPORT.md

Preserve their existing PA#2 content.

You may update the provisional Routes, How to run and Libraries sections of FRONTEND.md if needed to describe the actual implementation.

Do not alter the approved Demo accounts table or invent Product Owner source URLs.

Clearly distinguish implemented routes from planned routes.

Do not list development placeholders as completed main-flow features.

17. Preserve Git history

Our local repository is authoritative.

Do not create, rewrite, squash, backdate or fabricate commits.

Do not replace or discard unrelated PA#2 work.

Return a precise file-change manifest.

The team will apply the relevant files to its local repository, review the diff, run the tests and commit the actual changes before the next AI request.

Never instruct us to overwrite our local .git directory.

18. Required deliverables

Return two downloadable files.

File 1 — Working repository ZIP

Suggested filename:

ClubFlow_PA3_Phase03_React_Foundation.zip

Include:

* The existing repository and original Git history.
* The unchanged approved API Contract.
* The unchanged approved Mock Server.
* The unchanged official checker.
* The new React application in client/.
* All frontend source files required for this phase.
* A reproducible package-lock.json.
* Both Vite proxies.
* The production build in client/dist/.
* Any genuinely generated verification evidence.

Exclude:

* node_modules.
* Temporary files.
* Unnecessary caches.
* Scratch implementations.
* Fabricated test evidence.

This is an intermediate working package, not the final submission.

File 2 — Phase 03 implementation report

Suggested filename:

PHASE03_REPORT.md

Keep it outside the repository.

Include:

1. Actual architecture and file structure.
2. Dependency versions and Node.js requirement.
3. Implemented routes and authorized roles.
4. Planned routes that are not implemented yet.
5. C1 and C2 coverage.
6. Endpoints actually called by the frontend.
7. Authentication and session-recovery behaviour.
8. Build and production-preview results.
9. Four-mode testing results.
10. Browser, routing and responsive testing results.
11. Actual verification evidence.
12. Defects encountered and how they were detected and corrected.
13. Remaining limitations or tests that could not be executed.
14. A precise file-change manifest.
15. Instructions for applying and testing this phase without overwriting our local Git history.

Clearly distinguish a test that passed, a test that failed, a test that was not run and a feature that has not yet been implemented.

19. Strict stopping condition

Complete the React foundation and C1–C2 only.

Do not begin the implementation of:

* Campaign creation forms.
* Interview setup forms.
* Applicant application submission.
* Executive application review.
* Scheduling.
* Assessments.
* Final-result publication.
* Notifications.
* Production Express backend.
* Final submission documents.

Our next request will implement Phase 04: Campaign Management and Interview Setup (C3–C4).

Prioritize a stable, reusable, responsive and genuinely API-driven React foundation.

Return the actual working source-code ZIP and the Phase 03 report, not merely a proposed architecture or implementation instructions.
````

## 5. Phase 04 — Campaign management and interview setup (C3–C4)

Sent 30 Nov 2026, 08:17 (UTC+7); attached text.

````text
ClubFlow PA#3 — Phase 04: Campaign Management and Interview Setup (C3–C4)

1. Context and approved baseline

We have reviewed the Phase 03 deliverables:

* ClubFlow_PA3_Phase03_React_Foundation.zip
* PHASE03_REPORT.md

The React foundation is approved for continued implementation.

Our independent review confirmed:

* The official contract-check still passes 124/124 examples and covers 31/31 endpoints.
* The shared API-client test passes 16/16 checks.
* The API Contract, mock implementation and official checker remain unchanged.
* The production build files match the checksums in your report.
* The existing React architecture is suitable for the remaining phases.

Your browser, responsive and W3C results are recorded as your environment’s verification results. Do not misrepresent them as tests performed by our team.

Proceed directly to Phase 04.

Implement C3 and C4 completely, while preserving the working C1 and C2 functionality.

Follow the original PA#3 rubric, ClubFlow final project brief, Product Owner clarifications, finalized API Contract and AGENTS.md.

2. Implementation boundaries

Treat these paths as frozen:

* docs/api/
* mock/
* tools/contract-check.mjs

Do not add, modify or delete files within them.

If an actual contract or mock defect prevents implementation, report the exact issue separately.

Do not invent API fields or endpoints.

Do not implement C5–C11 in this phase.

Reuse the existing React foundation:

* API client.
* Auth Context.
* Role guards.
* Routing architecture.
* useApiData.
* Field components.
* Error mapping utilities.
* Loading, Error and Empty states.
* ConfirmDialog.
* Date-formatting utilities.
* Shared application layout and CSS design system.

Do not introduce additional runtime dependencies, CSS frameworks or another application architecture.

Keep the implementation understandable for undergraduate IT students.

3. One targeted correction from Phase 03

Our review identified a small potential discrepancy with rubric criterion 2.

The rubric states that every request after sign-in carries the Authorization: Bearer header.

Currently, client/src/api/campaign.js calls GET /api/campaign with auth: false, which omits the token even when a user is signed in.

Remove the explicit auth: false override from the public campaign GET wrapper.

Required behaviour:

* Signed-out visitors can still retrieve the public campaign without a token.
* Signed-in users send their current Bearer token with the request.
* Login itself remains a public authentication operation.
* Do not change the public endpoint’s contract or authorization rules.

Extend the existing API-client test as appropriate to verify both signed-out and signed-in use of the public campaign wrapper.

Preserve the existing authentication and returnTo design.

We accept the current behaviour where an authenticated user attempting another role’s route sees a Forbidden screen rather than being silently redirected.

4. Implement the actual C3 and C4 routes

Replace the existing development placeholders at:

* /executive/campaign
* /executive/interview-setup

Use the existing Executive role guard.

Both screens must:

* Open directly by URL.
* Work after a page reload.
* Load their data independently from the API.
* Work through the application’s own navigation links.
* Handle loading, error with Retry and legitimate empty states.
* Display the correct document title and one h1.
* Use the existing PA#2-inspired visual design.

Update the Executive home and navigation metadata to identify C3 and C4 as implemented.

Leave the future C5–C11 routes as development placeholders.

Do not mark an unfinished feature as completed.

5. C3 — Campaign management

Read the latest approved docs/api/02-campaign.md in full.

Use only the existing endpoints:

* GET /api/campaign
* GET /api/campaign/draft
* PUT /api/campaign/draft
* POST /api/campaign/publish
* POST /api/campaign/close-applications

5.1 Load the working copy

Load the Executive’s working copy using GET /api/campaign/draft.

The campaign form must be populated from the API response, not from hardcoded sample campaign values.

Display appropriate indicators for:

* Campaign status.
* Application-period state.
* Last saved time.
* Last published time.
* Unpublished changes.
* Effective closing time.
* Confirmed/read-only state.

Distinguish server-persisted unpublished changes from unsaved changes currently entered in the form.

The existence of one does not imply the existence of the other.

Do not use browser localStorage for campaign data.

Use the response’s locks and applicationCount fields to determine the available editing operations.

5.2 Campaign configuration form

Implement all fields required by the contract:

* Campaign name.
* Club name.
* Campaign description.
* Application instructions.
* Opening date.
* Closing date.
* Interview date.
* Recruitment positions.
* Applicant availability windows.

Follow the exact documented field names and limits.

Each position contains:

* id
* department
* title
* quota
* description
* requirements

Allow the Executive to add and remove position rows.

Each applicant availability window contains:

* id
* startTime
* endTime

Allow the Executive to add and remove availability-window rows while the configuration is editable.

Availability windows represent when applicants are available. They are not the actual assigned interview slots.

Support the contract’s different representations of incomplete fields:

* Empty text: "".
* Unfilled dates, times and quota: null.
* New position or availability-window ID: null.
* Existing rows retain their server-provided IDs.

Do not generate business IDs in the frontend.

Temporary local React keys for unsaved form rows are allowed. Keep them separate from the API payload.

Use stable row keys so adding or removing a row does not accidentally transfer input state or validation errors to another row.

When the API returns newly assigned IDs after a save or publication, update the form from the returned data.

5.3 Form validation

Implement two distinct validation policies:

1. Save as Draft.
2. Publish Campaign.

A draft is allowed to be incomplete.

Do not apply all publication requirements to Save as Draft.

Conversely, Publish Campaign must enforce all documented requirements before sending the request whenever they can be checked locally.

Pay particular attention to:

* Required fields.
* String-length limits.
* Opening and closing dates.
* Interview date later than the closing date.
* Number of position rows.
* Position quotas.
* Duplicate department/title combinations.
* Number of applicant availability windows.
* Valid start and end times.
* Overlapping availability windows.
* Locked fields.
* Positions that already have applications.

Read the actual field tables instead of inventing validation limits.

Use the existing Field component and fieldErrors utilities wherever appropriate.

Show one understandable error next to each affected field.

For repeated rows, support paths such as:

positions[0].title

positions[2].quota

availabilityWindows[1].endTime

Also handle errors associated with an entire collection, such as positions or availabilityWindows.

Use a visible label, unique input ID, aria-invalid and aria-describedby for every applicable field.

After the first submission attempt, update validation feedback appropriately when fields are corrected.

An API 400 must map its error.fields to the corresponding input.

An API 409 must display relevant field errors and business-rule details without discarding entered values.

Prevent duplicate submission.

Prevent changes made while an earlier request is pending from being accidentally overwritten by that request’s response.

Either disable the relevant form controls during a mutation or implement a reliable mechanism that preserves newer edits.

Do not use browser-native validation bubbles as the only form feedback.

5.4 Save as Draft

Provide a clearly named Save as Draft button.

Send the complete configuration using:

PUT /api/campaign/draft

The published campaign must remain unchanged.

On success:

* Update from the returned working copy.
* Incorporate server-generated position and window IDs.
* Update savedAt and hasUnpublishedChanges.
* Show an understandable success message.
* Preserve the screen and avoid a full-page reload.

On failure:

* Preserve all entered values.
* Display the relevant errors.
* Allow another attempt after correction.

Demonstrate that an incomplete draft can be saved successfully when permitted by the contract.

5.5 Preview Campaign

Provide a clearly named Preview Campaign action.

The contract explicitly states that preview requires no API endpoint.

Render a preview from the current campaign-form values.

Prefer reusing appropriate presentation components from the public campaign screen.

The preview must not:

* Publish the campaign.
* Change the API state.
* Require a fictitious preview endpoint.
* Pretend that draft data is already visible to applicants.
* Invent effective publication timestamps or application-period states.

Clearly identify the preview as unpublished form content.

Allow the Executive to return to editing without losing values.

Ensure the preview works for both complete and incomplete drafts.

Preserve one h1 per screen, including when preview is shown in a dialog or an alternative view.

5.6 Publish Campaign

Provide a clearly named Publish Campaign button.

Send the complete configuration using:

POST /api/campaign/publish

Do not assume publication must first save a draft through a separate API call. Follow the documented endpoint semantics.

On success:

* Update the working copy from the API response.
* Reflect the new publication status.
* Reflect the effective opening and closing behaviour.
* Clear the appropriate unsaved/unpublished-change indicators.
* Provide a link to the public campaign.
* Provide a clear way to continue to Interview Setup and Application Review.

On failure:

* Remain on the campaign screen.
* Display field-specific and business-rule errors.
* Preserve all entered data.
* Do not silently save or publish invalid data.

Demonstrate that the public campaign does not reflect draft changes until successful publication.

5.7 Campaign locking

The Product Owners clarified that some campaign information becomes locked after the first valid application.

Use the server-provided locks object.

After the first application:

* Do not allow changing a locked opening date.
* Do not allow changing the interview date.
* Do not allow editing or removing locked applicant availability windows.
* Do not allow removing a position that already has applications.

While applications remain open, permitted changes such as adding positions, updating quotas and extending the deadline must remain available.

After applications close:

* The effective closing date is locked.
* Republishing must not reopen the campaign.

After schedule confirmation:

* The entire campaign configuration is read-only.
* Saving, publication, removal, editing and early closing are disabled or unavailable.
* The existing configuration remains readable.

Do not rely solely on disabled controls for business correctness.

Continue to handle the corresponding API 409 responses if the server state changes while the screen is open.

When sending a configuration, include required locked fields even when their corresponding HTML controls are disabled.

Do not accidentally omit them by relying on native FormData extraction from disabled inputs.

5.8 Close applications early

Provide an Executive action named Close Applications.

It is available only when allowed by the API-provided applicationState and locks.

Use the existing ConfirmDialog to explain the irreversible consequences before performing the operation.

Use:

POST /api/campaign/close-applications

Do not send an invented request body.

Closing must stop applications immediately according to the API.

Display the returned effective closesAt and closedEarly fields.

Do not calculate a replacement closing timestamp using the browser’s clock.

Handle both persisted working-copy changes and unsaved local edits safely.

If there are unsaved local edits, do not silently discard them when the close response arrives. Require an explicit save, discard or clearly defined merge policy before proceeding.

The returned closing fields and locks must remain authoritative.

Unrelated valid unpublished working-copy changes must be preserved as specified in the contract.

Publishing after early closing must not reopen the campaign.

Provide understandable error feedback if the campaign is already closed, not open or read-only.

5.9 Discard unpublished changes

Support a legitimate way to resolve unpublished campaign changes before schedule confirmation.

The contract already defines the operation:

* Retrieve the published configuration from GET /api/campaign.
* Save that configuration through PUT /api/campaign/draft.

Do not invent a discard endpoint.

Use an explicit confirmation before discarding pending edits.

Distinguish discarding unsaved local form edits from discarding server-persisted unpublished changes.

If no published campaign exists in the clean-start fixture, do not offer an operation that requires a published configuration.

5.10 Natural closing edge case

The Phase 02 report identified the case where a real server’s clock reaches the published deadline while the working copy holds a different unpublished deadline.

This is primarily relevant to PA#4, but the frontend should not assume a locked working-copy deadline can always be submitted unchanged.

When necessary, use the effective published configuration to resolve a locked closing date.

Do not silently discard unrelated pending changes.

Do not introduce a new endpoint or modify the contract for this edge case.

6. C4 — Interview setup

Read docs/api/03-interview-setup.md in full.

Use:

* GET /api/interview-setup
* PUT /api/interview-setup
* GET /api/campaign for the effective published positions and relevant campaign information.

The interview date is obtained from the API.

It is not a separate editable date on the interview-setup screen.

The offered applicant availability windows are managed in the campaign form, not recreated in Interview Setup.

6.1 Interviewer configuration

Display the actual interviewer accounts returned by the API.

Each interviewer may be assigned to zero, one or several published positions, as permitted by the contract.

Provide clearly labelled controls for position assignments.

Do not hardcode the interviewer names or qualifications.

Do not use the Executive’s unpublished working-copy positions as though they were effective published positions.

Support the interviewer’s available time spans:

* startTime
* endTime

Allow adding and removing spans within the documented limits.

Validate that every span has a valid start and end, that the end is later than the start and that spans belonging to one interviewer do not overlap.

Use field-specific error paths, including:

interviewers[0].positionIds

interviewers[1].availability[0].endTime

Avoid unnecessarily wide tables for this form.

A card-based layout or a responsive form layout is acceptable if it preserves clarity and usability.

6.2 Room selection

Display the existing room list returned by the API.

Allow selecting one or more rooms.

Do not allow creating, renaming or deleting room accounts.

At least one room must be selected before a valid setup can be saved.

Use the server’s room IDs in the request, rather than room names.

6.3 Slot duration

Provide the three documented choices:

* 15 minutes.
* 20 minutes.
* 30 minutes.

There is exactly one effective campaign-wide slot duration.

Use slotMinutes from the API as the initial value.

Explain that changing the duration clears all existing draft assignments, according to the approved contract.

Changing interviewer qualifications, availability or selected rooms may invalidate individual assignments.

Provide understandable confirmation or warning before applying changes that can invalidate the draft schedule.

Do not regenerate a schedule automatically from this screen.

The scheduling screen and generation workflow belong to Phase 06.

6.4 Save interview setup

Send the exact documented request shape through:

PUT /api/interview-setup

The request contains:

* slotMinutes
* roomIds
* interviewers

The interviewers array must contain every interviewer account exactly once, not only those with selected positions.

Use the actual API-provided IDs.

Each interviewer entry contains:

* id
* positionIds
* availability

Do not include response-only metadata such as fullName, email or selected.

On success:

* Update from the returned setup object.
* Reflect the selected rooms, positions, availability and slot duration.
* Display successful saving feedback.
* Keep the current page without a full reload.

On failure:

* Preserve all form values.
* Map field errors and display business-rule details.
* Allow correction and resubmission.

Prevent duplicate submission.

6.5 Read-only state

Use the returned locked boolean.

If the schedule is confirmed:

* Interviewer position assignments are read-only.
* Availability spans are read-only.
* Room selections are read-only.
* Slot duration is read-only.
* Saving is disabled or unavailable.

The setup information must remain visible.

Handle SCHEDULE_CONFIRMED responses if a stale page attempts a mutation.

6.6 No published campaign

In the clean-start fixture, the published campaign initially does not exist.

Handle this as a legitimate prerequisite state.

Provide an appropriate message and a navigation link to Manage Campaign.

Do not invent positions or interviewer assignments.

After successful campaign publication, Interview Setup must work with the same ordinary API endpoints.

7. Handle all four mock modes on C3 and C4

Both screens must behave correctly in:

* normal
* slow
* error
* empty

Normal

Load real API data and perform the documented mutations.

Slow

Show visible loading states for pending data requests.

Show appropriate pending states for saving, publication and other mutations.

Prevent duplicate requests and duplicate submissions.

Error

Display an understandable error with Retry.

Keep the authenticated session.

For mutation errors, preserve all form values and allow another attempt.

Do not reload the entire page.

Do not automatically redirect to sign-in because an endpoint returned 500.

Empty

Do not invent positions, availability windows, interviewers or rooms.

Show meaningful empty-state messages for the affected collections.

Distinguish a valid clean-start campaign form from an existing campaign whose lists have been emptied by the API response.

Do not allow an incomplete response to cause accidental destructive full-replacement updates.

For example, a published campaign with unavailable or empty locked collections must not silently submit an empty replacement configuration.

A setup with no available room or interviewer catalogue must not pretend that configuration was loaded completely.

Do not detect mock modes through hidden flags, undocumented headers, fixture imports or browser-specific grading behaviour.

Determine the available actions from legitimate response content and the documented business rules.

Continue to preserve the ability to create a campaign from a genuinely empty clean-start working copy.

8. Maintain the PA#2 visual identity

Continue using the existing Phase 03 design system.

Preserve the HCS campaign identity and palette.

The Campaign Management screen should resemble the logical structure of our PA#2 Create Recruitment Campaign prototype, while being fully implemented as a React form.

Organize the form into understandable sections, for example:

* Basic information.
* Recruitment timeline.
* Positions and requirements.
* Applicant availability windows.
* Publication and management actions.

Use readable field groups and a clear distinction between editable, locked and read-only data.

The Interview Setup screen should use the same design language.

Avoid excessive decorative elements, oversized banners, irrelevant dashboards or generic template content.

Do not introduce verification claims or template footers.

Keep English UI terminology consistent with the rubric.

Make the primary actions easy for the lecturer to identify, particularly Save as Draft, Preview Campaign, Publish Campaign, Close Applications and Save Changes.

9. Responsive design and accessibility

Both screens, all dynamic rows and preview/confirmation interfaces must work at:

* 360 px.
* 768 px.
* 1280 px.

Ensure:

* No page-wide horizontal scrolling.
* No clipped inputs or action buttons.
* Dynamic rows wrap or stack appropriately on mobile.
* Visible labels on every input, including repeated fields and checkboxes.
* Unique IDs.
* Correct heading hierarchy.
* Exactly one h1 per screen.
* Accessible field errors.
* Keyboard-accessible row actions and dialog controls.
* Standalone buttons and links at least 44 px tall at 360 px.
* Appropriate focus handling after adding or removing a row.
* Correct button types so Add Row, Remove Row, Preview and other secondary actions do not accidentally submit the form.

Do not hide overflow as a substitute for fixing layout problems.

Validate rendered HTML with W3C Nu where the actual checker is available.

10. Reuse the existing React foundation carefully

Phase 04 is the first phase that exercises complex forms and actual state mutations.

Verify that the existing shared components remain appropriate when used with real data.

In particular:

* Field must work with dynamic field paths.
* useApiData().setData() must reflect a successful mutation.
* A refresh or late GET response must not overwrite a newer successful mutation.
* ConfirmDialog must work when the operation is pending and when the operation fails.
* API error.details must be displayed when relevant.
* Existing authentication recovery and request-cancellation behaviour must remain correct.

Improve shared components only where an actual need is identified.

Do not unnecessarily refactor the working C1–C2 implementation.

Keep reusable functions and components free of hardcoded campaign data.

11. Integration and workflow testing

Use the real approved mock server.

Test both the default fixture and clean-start fixture.

11.1 Default fixture

From a freshly started default mock, sign in as Executive and test:

1. Open Manage Campaign directly.
2. Load the existing published campaign.
3. Verify locked fields and positions with applications.
4. Add a new position row.
5. Save an incomplete but valid draft.
6. Verify the public campaign remains unchanged.
7. Preview the working form.
8. Attempt invalid publication.
9. Verify field-specific errors and preserved values.
10. Complete the required fields.
11. Publish successfully.
12. Verify the public campaign reflects the new data.
13. Reload Manage Campaign and verify persistence.
14. Configure Interview Setup.
15. Assign an interviewer to several positions.
16. Add and remove interviewer availability spans.
17. Select rooms.
18. Change the slot duration.
19. Save the setup.
20. Reload and verify the API-provided setup persists.

Also test discarding unpublished changes and closing applications early with unpublished changes.

Verify that the effective deadline and all relevant locks remain correct.

11.2 Clean-start fixture

Start:

MOCK_FIXTURE=clean node mock/server.mjs

Test the actual creation workflow:

1. Public campaign shows no published campaign.
2. Executive opens an empty working copy.
3. Attempt publication with required fields missing.
4. Observe the specific validation errors.
5. Enter campaign details and dates.
6. Add position rows.
7. Add applicant availability windows.
8. Save as Draft.
9. Preview.
10. Publish.
11. Verify the public page shows the newly created campaign.
12. Open Interview Setup.
13. Configure interviewers, rooms and slot duration.
14. Save successfully.

Use dates consistent with the mock’s configured business time.

Do not assume the browser’s current date is the effective server date.

No hidden fixture-switching or grading controls may be added to the app.

11.3 Confirmed/read-only workflow

Prepare a legitimately confirmed schedule using the existing API in a separate verification run.

Do not implement the scheduling UI prematurely.

Then open the actual Campaign Management and Interview Setup screens.

Verify that both remain readable and that prohibited editing operations are unavailable.

Also verify the handling of relevant API 409 responses from stale forms.

11.4 Client-side and API validation

Test both:

* Invalid values rejected locally without sending a mutation.
* API-side validation or state-dependent errors that occur despite locally valid values.

For API error mapping that cannot be reached through a fully valid browser form, a clearly identified test-only response interception is acceptable. Keep it separate from actual integration tests.

Include errors within dynamic position and interviewer availability rows.

Verify that the form retains all its values after failures.

11.5 Request behaviour

Inspect the real mock request log.

Confirm that:

* Every called endpoint is documented.
* Signed-in API requests carry the Bearer header.
* Loading does not cause repeated requests.
* One user submission produces one mutation.
* Preview does not produce a publication request.
* Successful actions update the UI without a full-page reload.
* Retry does not require another login.

12. Production build and regression tests

Run:

cd client
npm ci
npm run build

Test the generated production build using:

npx vite preview

Do not verify only the development server.

Test C3 and C4 at all three required widths.

Test the normal, slow, error and empty modes.

Keep external network access disabled during browser verification.

Rerun the existing C1–C2 checks to detect regressions.

Run:

node client/tests/api-client.check.mjs

Run the lecturer’s official checker against a freshly started mock:

node tools/contract-check.mjs

Expected official result:

* 124/124 examples.
* 31/31 endpoints.
* 0 FAIL.
* Exit code 0.

Do not require the strict-values checker to pass its five expected PDF/CSV comparisons.

Verify that the frozen paths remain byte-identical to the approved Phase 03 package.

If possible, retain reproducible browser-test scripts as optional verification tools without adding Playwright to the application’s dependencies.

Such scripts must not be needed to run or build the application, must not contain private machine paths and must clearly state any external test-tool prerequisite.

Do not spend excessive time packaging test infrastructure at the expense of completing C3 and C4.

13. Documentation boundaries

Update only the relevant provisional sections of FRONTEND.md:

* Implemented routes.
* Endpoints called.
* Main-flow navigation between C1–C4.
* Actual instructions needed to run the implemented screens.

Move C3 and C4 from the planned-route table to the implemented-route table.

Preserve the Demo accounts table.

Do not invent Product Owner source links.

Do not finalize:

* brief.md
* AI-LOG.md
* SELF_ASSESSMENT_REPORT.md

Preserve historical PA#2 documents.

Record only genuine verification evidence.

14. Git and repository preservation

Our local repository remains authoritative.

Do not create, rewrite, backdate or fabricate commits.

Do not overwrite unrelated PA#2 changes.

Do not instruct us to replace our local .git directory.

Provide a precise manifest of files added, modified and deleted relative to Phase 03.

Pay particular attention to obsolete hashed assets in client/dist/.

When applying this phase, the previous production build must be replaced by the new build rather than merged in a way that leaves obsolete files behind.

The team will review, test and commit the actual changes before the next AI request.

15. Required deliverables

Return two downloadable files.

File 1 — Working repository ZIP

Suggested filename:

ClubFlow_PA3_Phase04_Campaign_Interview_Setup.zip

Include:

* Existing repository and preserved Git history.
* Unchanged approved API Contract and Mock Server.
* Unchanged official checker.
* Complete updated React source code.
* Fully implemented C1–C4.
* Updated shared components where necessary.
* Valid package-lock.json.
* Current production build in client/dist/.
* Genuine verification evidence.

Exclude node_modules, unnecessary caches, temporary scripts and obsolete build assets.

File 2 — Phase 04 implementation report

Suggested filename:

PHASE04_REPORT.md

Keep this report outside the repository.

Include:

1. Implementation summary.
2. C3 and C4 requirement coverage.
3. Actual API endpoints used.
4. Campaign form validation and lock handling.
5. Working-copy, preview and publication behaviour.
6. Early-closing and discard behaviour.
7. Interview setup validation and synchronization.
8. Default-fixture test results.
9. Clean-start creation test results.
10. Confirmed/read-only test results.
11. Four-mode browser verification.
12. Responsive and W3C results.
13. C1–C2 regression results.
14. Official contract-check results.
15. Actual defects encountered, how they were detected and corrected.
16. Remaining limitations or tests not executed.
17. Precise file-change manifest.
18. Instructions for applying the files without overwriting local Git history.

Do not confuse expected behaviour with observed verification.

16. Strict stopping condition

Complete C3 and C4 and the one approved Authorization-header correction from Phase 03.

Do not begin implementing:

* Applicant application submission.
* My Applications.
* Executive application review.
* CV preview or export screens.
* Interview scheduling.
* Assessments.
* Final results.
* Notifications.
* Production backend.
* Final submission documentation.

Our next request will be Phase 05: Applicant Submission, My Applications and Executive Application Review (C5–C7).

Prioritize complete working functionality, correct business-state transitions, precise form validation and compatibility with the approved API.

Return the actual implementation ZIP and verification report, not merely a design proposal.
````

## 6. Phase 05 — Applicant submission, My applications and Application Review (C5–C7)

Sent 30 Nov 2026, 09:16 (UTC+7); attached text.

````text
# ClubFlow PA#3 — Phase 05: Applicant Submission, My Applications and Executive Application Review (C5–C7)

## 1. Context and approved baseline

We have reviewed the Phase 04 deliverables:

- `ClubFlow_PA3_Phase04_Campaign_Interview_Setup.zip`
- `PHASE04_REPORT.md`

Phase 04 is approved as the implementation baseline.

Independent review confirmed:

- The official contract-check passes 124/124 examples, covers 31/31 endpoints and exits with code 0.
- The shared API-client test passes 18/18 checks when run against a freshly started mock.
- The approved API Contract, mock and official checker remain unchanged.
- The public campaign Authorization-header correction has been implemented correctly.
- C3 and C4 are implemented on the existing React foundation.

Your browser tests, screenshots and W3C results are recorded as verification performed in your environment, not by our team.

We accept the six Phase 04 design decisions concerning campaign editing, publication, keyboard submission, server-time validation, setup warnings and incomplete empty-mode responses, subject to the targeted correction below.

Proceed directly to Phase 05.

Implement C5, C6 and C7 completely while preserving C1–C4.

Continue following the original PA#3 rubric, ClubFlow final project brief, all Product Owner clarifications, approved API Contract and AGENTS.md.

## 2. Strict implementation boundaries

The following paths remain frozen:

- `docs/api/`
- `mock/`
- `tools/contract-check.mjs`

Do not add, modify or delete files inside them.

Do not invent undocumented endpoints, response fields or business rules.

If a genuine contract or mock defect is discovered, report the exact issue separately.

Reuse the existing:

- React architecture and router.
- Authentication context and route guards.
- API client.
- Data-loading hooks.
- Field and validation components.
- Error handling.
- ConfirmDialog.
- File-fetching utilities.
- Date-formatting utilities.
- PA#2-inspired CSS design system.

Do not introduce new runtime dependencies.

Do not implement C8–C11 in this phase, except displaying already available confirmed-interview and published-result data on the Applicant's C6 screens.

## 3. One targeted correction from Phase 04

Our review identified a small inconsistency between:

- `client/src/utils/setupForm.js`, specifically `stillCovers()`.
- The interview availability validation in `mock/lib/schedule.mjs`.

The frontend currently merges adjacent interviewer availability spans when determining whether a setup change can invalidate assignments.

However, the mock checks whether an interview fits inside one individual interviewer availability span.

For example:

- Previous availability: 09:00–10:00.
- Existing interview: 09:20–09:40.
- New availability spans: 09:00–09:30 and 09:30–10:00.

The frontend may consider the new spans equivalent to the previous span and omit its warning, even though the mock can invalidate the existing assignment.

Correct the frontend's risk-detection logic to match the mock's actual assignment-validity semantics.

A conservative warning is acceptable where the screen cannot determine whether an affected assignment exists.

Do not modify scheduling logic in the mock.

Add a focused regression check for this case.

Avoid unrelated refactoring of C3 and C4.

## 4. Implement the C5–C7 routes

Replace the existing placeholders at:

- `/applicant/apply/:positionId`
- `/applicant/applications`
- `/applicant/applications/:applicationId`
- `/executive/applications`
- `/executive/applications/:applicationId`

Keep the existing route guards.

The Executive application detail must remain a nested route of the review list.

Every implemented route must:

- Open directly.
- Survive reloads.
- Load its data independently from the API.
- Handle loading, error with Retry and legitimate empty states.
- Work through the application's own navigation.
- Display the appropriate page title and one h1.
- Respect role and resource-ownership restrictions.

Update the relevant role-home metadata so C5–C7 are marked as implemented.

Leave C8–C11 as clearly identified development placeholders.

## 5. C5 — Applicant application form

Read `docs/api/04-applications.md` completely before implementing the form.

Use:

- `GET /api/campaign`
- `GET /api/my/applications`
- `GET /api/my/applications/:id` where necessary.
- `POST /api/my/applications`

### 5.1 Application route and position selection

The application route contains a position ID.

Retrieve the published campaign and find the corresponding position using its API-provided ID.

Display the actual:

- Campaign name.
- Position title.
- Department.
- Position description and requirements.
- Application-period state.
- Effective closing information.
- Offered interview availability windows.

Do not obtain these values from hardcoded fixtures, the URL itself or an earlier page's local state.

An unknown position must display a meaningful error or unavailable state.

Do not silently select another position.

The form must work when opened directly after a fresh sign-in or reload.

### 5.2 Student information

Prefill the five required student-information fields from the authenticated Applicant's API-provided user:

- Full name.
- Student ID.
- Faculty.
- Email.
- Phone.

Full name, student ID and faculty are read-only.

Email and phone are editable for this application only.

Editing these fields must not change the authenticated account or another application.

The backend obtains the read-only identity fields from the authenticated account. Do not send them as editable multipart fields.

Ensure a restored session whose user information is subsequently corrected by `/api/auth/me` does not leave another user's identity in the form.

Preserve legitimate contact edits while handling session restoration safely.

### 5.3 CV upload

Provide one labelled file input for the CV.

Before sending the request, validate:

- Exactly one file.
- Non-empty file.
- Maximum size: 5 × 1024 × 1024 bytes.
- PDF content begins with `%PDF-`, consistent with the approved contract.
- A selected non-PDF file is refused.

The browser's file name and declared MIME type are not sufficient proof of PDF content.

Use a lightweight asynchronous check of the file's first bytes.

Do not read an oversized file into memory unnecessarily.

The form may use `accept=".pdf,application/pdf"` as a file-picker hint, but it is not a substitute for validation.

Show the selected filename and size.

Permit replacing or removing the selected file before submission.

Preserve the selected file and all other values after a failed API submission.

Do not attempt to assign a file input's value programmatically.

Prevent asynchronous file-validation results from an old selection from overwriting the result for a newly selected file.

### 5.4 Motivation statement

Provide a labelled textarea and an accurate live word count.

The contract requires 1–300 words.

Count words exactly as the contract specifies:

- Trim the text.
- Split on whitespace.
- Count non-empty pieces.

Do not use a character-count approximation.

Reject more than 300 words before sending any request.

Show a field-specific error and preserve the entered text.

### 5.5 Applicant availability

Display the offered availability windows from `GET /api/campaign`.

Allow the Applicant to select at least three distinct windows.

Display their actual start and end times in Vietnam time and explain that these are availability choices, not assigned interview appointments.

Use the actual window IDs.

Do not generate interview slots in the Applicant form.

Do not allow arbitrary availability times or duplicate window IDs.

Use accessible checkbox labels, a suitable fieldset or group label, and an associated group-level error.

### 5.6 Client-side validation

Implement all documented limits:

- Email: at most 254 characters and the documented email format.
- Phone: 9–15 digits, with an optional leading `+`.
- Motivation: 1–300 words.
- At least three distinct offered availability windows.
- Exactly one valid PDF of at most 5 MB.
- A valid published position.

Map API validation errors to the appropriate fields.

Handle collection-level errors such as `availabilityWindowIds`.

After the first submission attempt, update field validation appropriately when the user corrects a value.

Prevent duplicate submissions, including during asynchronous PDF validation.

Disable or otherwise safely manage edits while the submission is pending.

### 5.7 Submit the application

Use:

`POST /api/my/applications`

Send the exact six multipart fields:

- `positionId`
- `email`
- `phone`
- `motivation`
- `availabilityWindowIds`, repeated once per selected window.
- `cv`

Do not serialize the availability array into a JSON string or comma-separated string.

Do not manually set the multipart Content-Type header.

Use the existing API client and native FormData.

On HTTP 201:

- Use the application ID returned by the server.
- Display successful submission feedback.
- Navigate to the newly created application detail or provide a clear link to it.
- Ensure My Applications reflects the new application without a full-page reload.

Do not invent the application ID on the client.

### 5.8 Duplicate applications

A student can apply for several positions but can submit only one application per position.

The contract explicitly defines duplicate detection before other field and application-period validation on the server.

Support both situations:

1. An existing application is discovered through `GET /api/my/applications`.
2. A duplicate occurs while the form is open or despite earlier client-side checks.

If an existing application is known, take the Applicant to that application rather than requiring another complete form submission.

For HTTP 409 `DUPLICATE_APPLICATION`, obtain the existing application ID from:

`error.details[0].ids[0]`

Navigate to `/applicant/applications/:applicationId` using the returned ID.

Show an understandable explanation that the existing application was opened.

Do not create another application.

Do not depend only on client-side duplicate detection.

Student A's A01 and A02 must remain separate applications.

### 5.9 Closed and unavailable campaigns

Use the API's effective application state rather than the browser clock.

Handle:

- No published campaign.
- Upcoming application period.
- Naturally closed campaign.
- Early closure.
- A campaign closing after the Applicant already opened the form.

In particular, if the Applicant enters valid information and the Executive closes applications before submission, the API returns `409 CAMPAIGN_CLOSED`.

The form must remain visible, explain the rejection and retain every entered value, including the selected CV and availability choices.

Do not redirect away, reload the page or clear the form after this error.

An already existing application must still be accessible when applications are closed.

Do not invent a campaign-reopening operation.

## 6. C6 — My Applications

Use:

- `GET /api/my/applications`
- `GET /api/my/applications/:id`
- `GET /api/applications/:id/cv` where the Applicant views or downloads their own CV.

### 6.1 Application list

Display one row or card per application, not one per student.

Each application should clearly identify:

- Application ID.
- Position.
- Department.
- Submission time.
- CV screening status.
- Confirmed interview information, when available.
- Published final result, when available.

Use the contract's status-display precedence:

1. Published final decision: Passed or Not selected.
2. Confirmed interview: Interview scheduled.
3. Otherwise, screening status: Submitted, Shortlisted or Rejected at CV screening.

Keep the underlying screening, interview and final-result stages distinguishable where useful.

Shortlisted does not mean admitted.

An unconfirmed interview must not be presented as an official appointment.

An unpublished decision must not appear as a final result.

Use the actual API fields and null values to determine visibility.

Display an appropriate empty state for an Applicant with no applications, including a link back to the public campaign.

### 6.2 Application detail

Provide a real detail route that works directly and after reload.

Show the API-provided application information, including:

- Position.
- Student information.
- Application-specific email and phone.
- Motivation statement.
- Availability choices.
- CV metadata.
- Screening status and applicant-facing rejection message.
- Confirmed interview details.
- Published result, if available.

Translate availability-window IDs to the published campaign's actual time windows where available. Handle unavailable window metadata safely, without inventing times.

Never expose or infer:

- Internal screening notes.
- Interviewer assessments.
- Internal recommendations.
- Unpublished final decisions.
- Another Applicant's records.

Display a clear forbidden or not-found state for unauthorized or nonexistent IDs.

Do not implement optional application editing or withdrawal.

### 6.3 Independent A01 and A02 behaviour

The same student owns A01 and A02, but they represent different applications.

Verify that:

- Both appear separately.
- Each detail route opens the correct application.
- Each has its own CV and motivation statement.
- Shortlisting A01 does not shortlist A02.
- Rejecting A02 does not reject A01.
- Their later confirmed interviews and final decisions remain independent.

Do not aggregate or overwrite application state by user ID.

## 7. C7 — Executive Application Review

This is a major screen from our PA#2 prototype.

Read `docs/api/05-screening.md` and the relevant CV endpoint in `04-applications.md`.

Use:

- `GET /api/applications`
- `GET /api/applications/:id`
- `PATCH /api/applications/:id`
- `GET /api/applications/:id/cv`
- `GET /api/exports/applications`
- `GET /api/campaign` for published position metadata and confirmed-schedule information.

Use only documented fields and endpoints.

### 7.1 Campaign statistics

Display the five statistics returned by the API:

- Applications.
- Applicants.
- Submitted.
- Shortlisted.
- Rejected.

The application and applicant counts are different concepts.

The statistics refer to the whole campaign, not merely the current page or filtered results.

Use the API's `stats` array.

Do not compute the whole-campaign statistics from the currently visible page.

Do not hardcode the initial 8 applications or 7 applicants.

When stats is an empty array, display zero for every statistic.

Ensure the displayed counts are consistent with the API and are refreshed after a screening decision.

### 7.2 Search, filters, sorting and pagination

Implement server-driven list controls matching the documented query parameters:

- `q`
- `status`
- `positionId`
- `sort`
- `page`
- `pageSize`

Search must respect the documented 100-character limit.

Use a debounce, such as 250–350 ms, or an effective cancellation strategy.

Prevent stale search responses from replacing newer results.

Provide the three screening-status filters and an All option.

Populate position-filter options from the published campaign, not merely the currently visible application rows.

Implement all four documented sort values:

- `submittedAt`
- `-submittedAt`
- `applicantName`
- `-applicantName`

Use the API's pagination metadata and respect its page and page-size limits.

Reset to page 1 when search, filters, sorting or page size changes, as appropriate.

Handle an empty result, an empty campaign and a page past the last available page.

Do not issue requests in a render loop.

Display a meaningful result count separate from the whole-campaign statistics.

Prefer keeping the list state in URL search parameters so that filters survive direct navigation, reloads, Back/Forward and opening or closing the review drawer.

If using URL parameters, validate them before requesting the API and preserve them in row and drawer links.

### 7.3 Application list presentation

Display the fields returned by the list API, including:

- Application ID.
- Applicant name.
- Student ID.
- Position.
- Department.
- Submission time.
- Screening status.

Use a semantic table or a carefully designed responsive list.

Provide a real navigation link for opening each application.

Do not use clickable divs as the only navigation mechanism.

Keep actions clear and understandable.

### 7.4 Review drawer

Implement the selected application's detail using the existing nested route:

`/executive/applications/:applicationId`

The parent list must remain mounted.

Closing the drawer must preserve:

- Search.
- Status filter.
- Position filter.
- Sort order.
- Page number.
- Page size.

It must also work when the detail URL is opened directly without first visiting the list.

Load the selected application using its detail endpoint.

Do not assume its full information is present in the current list page.

A direct detail route may identify an application that does not match the current filters; the detail must still open correctly.

Display:

- Applicant identity and contact information.
- Position and department.
- Submission information.
- Motivation statement.
- CV filename and preview.
- Screening status.
- Private internal note.
- Applicant-facing rejection message, where appropriate.

The review drawer is a major grading requirement.

At desktop widths, keep the list and detail panel readable beside each other.

At narrow widths, use a responsive in-flow stacked panel or another non-obstructive layout that keeps both areas accessible.

Do not reproduce the PA#2 problem where the drawer covers most of the list.

Do not create page-wide horizontal overflow.

Avoid losing keyboard focus or list state when opening or closing the drawer.

The drawer must have its own appropriate heading without adding a second h1.

### 7.5 Protected CV preview and download

Use:

`GET /api/applications/:id/cv`

Fetch the file through the existing authenticated `api.getFile()` mechanism.

Do not open the raw API URL using a bare iframe, link, object or embed that cannot send the Bearer header.

Display the fetched PDF through a temporary Blob object URL.

Provide a working download action using the actual returned Blob and filename.

Provide a readable fallback when the browser cannot render an embedded PDF.

Handle the PDF's loading state, error and Retry separately from the rest of the application details.

When switching from A01 to A02:

- Cancel the previous CV request where possible.
- Never display A01's CV under A02's identity.
- Ignore stale responses.
- Revoke obsolete object URLs.
- Fetch the correct PDF.

Treat failed JSON error responses as errors, never as downloadable PDF documents.

Reuse the CV viewer for the Applicant's own CV and the later Interviewer screens.

Verify the existing `useObjectUrl()` and `saveBlob()` utilities in an actual browser.

### 7.6 Internal note

Provide a labelled textarea for the Executive's internal screening note.

Maximum length: 1000 characters.

Use:

`PATCH /api/applications/:id`

with:

`{"internalNote": "..."}`

The actual application ID comes from the selected route and verified detail response.

Saving a note alone must not change the screening status.

An empty note clears it as specified by the contract.

Display a clear success or error message and preserve the entered note on failure.

Keep internal notes private.

### 7.7 Shortlist Candidate and Reject

Provide clearly named actions:

- Shortlist Candidate
- Reject

Use the documented PATCH endpoint.

Send:

- `screeningStatus: "shortlisted"`, or
- `screeningStatus: "rejected"`.

Support an optional applicant-facing rejection message with a maximum of 300 characters.

Distinguish that message clearly from the private internal note.

A rejection message is valid only for a rejected application. The server clears it when the application becomes shortlisted.

Do not send an incompatible screeningMessage with a shortlist request.

The Executive may change a screening decision before schedule confirmation as defined by the contract.

Do not add a transition back to submitted.

Use an explicit confirmation where appropriate, especially for rejection.

If the drawer contains unsaved note or message edits, preserve them or explicitly include them in the decision according to a clear UI policy.

Do not silently lose them when the selected application's response is updated.

After a successful decision:

- Update the detail from the API response.
- Refresh the application list and statistics.
- Keep the existing search and filters.
- Correct pagination if the current page becomes invalid.
- Preserve the selected detail where appropriate.
- Do not reload the whole page.

If a decision removes the selected application from the filtered list, make that change understandable while keeping the detail available.

Maintain the provisional team decision that recording a screening decision immediately publishes it to that Applicant.

Do not add an undocumented screening-publication endpoint.

### 7.8 Read-only after confirmation

The Executive must not be able to change screening decisions, internal notes or rejection messages after schedule confirmation.

Use the documented campaign's `scheduleConfirmedAt` or another appropriate documented authoritative state.

Do not infer confirmation from application status alone.

When confirmed:

- Keep the list and detail readable.
- Keep authorized CV access available.
- Keep appropriate CSV export available.
- Disable or remove screening mutation actions.

If a stale drawer attempts a mutation after confirmation, handle `409 SCHEDULE_CONFIRMED` and preserve the user's entered values.

Provide a way to load the current state.

### 7.9 CSV export

Use:

`GET /api/exports/applications`

Send the current:

- `q`
- `status`
- `positionId`
- `sort`

Do not restrict the export to the current page.

The contract exports all matching applications across all pages.

Fetch through the authenticated API client and download the actual CSV Blob.

Use the server-provided filename where available.

Do not generate a CSV from the currently visible table as a substitute for the API export.

Display pending and error states.

Prevent repeated export clicks while a request is pending.

Verify that:

- The browser downloads a real CSV.
- The exported rows follow the filters and sort.
- UTF-8 Vietnamese names remain readable.
- Internal notes are not present.
- Empty mode exports the header-only file.

### 7.10 Continue to Interview Scheduling

Provide the exact clearly identifiable action:

`Continue to Interview Scheduling`

Make it available when the API's campaign-wide shortlisted count is at least 1.

The action navigates to:

`/executive/schedule`

Do not base this condition solely on the current page's visible applications.

Do not require all applications to have been reviewed before allowing navigation.

The actual confirmation requirements are enforced later in C9.

C8 and C9 are still placeholders in this phase; do not implement their scheduling functions prematurely.

## 8. All four mock modes

Verify every newly implemented screen in normal, slow, error and empty modes.

### Normal

Perform actual application submissions, screening mutations, file viewing, downloads, search and filtering.

### Slow

Show visible loading states for:

- Application form prerequisites.
- My Applications.
- Application detail.
- Executive list.
- Review drawer.
- PDF loading.

Show appropriate pending states for submission, notes, screening decisions and export.

Prevent double submissions and repeated requests.

### Error

Keep the authenticated session.

Display understandable errors with Retry.

Preserve form values when mutations fail.

Allow retrying CV and CSV operations.

Do not reload the page or redirect to sign-in merely because a request returns HTTP 500.

### Empty

Show meaningful empty states for all lists.

Display zero application statistics.

Do not invent sample applicants, positions or availability windows.

Single application objects may still be returned when opened directly.

Do not confuse an empty availability list in a response with valid new business configuration.

Prevent submitting an application when required position or availability metadata is missing.

Remember that empty mode empties response lists, not the server's underlying state.

Do not interpret an empty response as permission to bypass business rules.

## 9. Visual design, responsiveness and accessibility

Continue the existing Phase 03–04 design system and PA#2 identity.

Maintain:

- Warm Cream, Soft Sage and Dark Espresso palette.
- Existing navigation and page layout.
- Consistent typography, spacing, forms and buttons.
- Clear status badges and accessible messages.

Use the original PA#2 Application Review screen as a logical layout reference, not as an embedded static page.

Test at 360, 768 and 1280 px.

Pay particular attention to:

- Review list and drawer layout.
- Long Vietnamese applicant names.
- Long motivation statements.
- PDF viewer sizing.
- Search and filter controls.
- Statistics.
- Pagination.
- Form labels and validation.
- Standalone tap targets of at least 44 px at 360 px.
- Exactly one h1.
- Semantic landmarks and heading order.
- Keyboard-accessible drawer controls and dialogs.
- Tables scrolling within their own wrappers rather than the entire page.

Do not hide horizontal overflow to conceal layout defects.

Do not introduce verification badges, template footers or unrelated dashboards.

## 10. Integration tests required for this phase

Use the real approved mock and the production build.

### 10.1 Applicant submission

From a fresh default fixture:

1. Open the public campaign.
2. Apply as a signed-out visitor and sign in as Student B.
3. Verify prefilled identity fields.
4. Test missing and invalid values.
5. Reject a non-PDF before sending.
6. Reject a file larger than 5 MB before sending.
7. Accept a PDF exactly at the limit, if otherwise valid.
8. Reject a 301-word statement before sending.
9. Reject fewer than three distinct availability windows.
10. Submit a valid application.
11. Open its returned ID.
12. Verify persistence after reload.
13. Apply for another position successfully.
14. Attempt a duplicate and verify that the existing application opens.
15. Test a real duplicate 409, for example from concurrent tabs or a legitimately stale form.
16. Open a valid form, close applications through the Executive workflow, then submit.
17. Verify that the real closed-campaign response preserves every entered value.

Use real PDF assets or valid generated test PDFs.

Do not rely solely on response interception for application submission or closure.

### 10.2 My Applications

Verify:

- Student A sees A01 and A02 separately.
- Student B initially sees an empty list on a fresh fixture.
- An Applicant cannot open another student's application or CV.
- An unknown application produces a proper not-found state.
- Application details work directly and after reload.
- Screening changes appear on the correct application.

Prepare confirmed interviews and published results using the existing API in a separate test scenario.

Verify that C6 shows official interview details only after confirmation and results only after publication.

Do not implement the later Executive or Interviewer screens merely to prepare this test.

### 10.3 Executive review

Verify:

1. Initial statistics match the fresh fixture.
2. Search, including Vietnamese diacritics.
3. Status filtering.
4. Position filtering.
5. All four sort options.
6. Pagination.
7. Rapid search does not display stale results.
8. Opening A01 through the list.
9. Opening A02 directly.
10. Closing the drawer preserves list controls.
11. Browser Back and Forward behave correctly.
12. CV viewing and download work with authentication.
13. Switching applications cannot display the previous CV.
14. Saving an internal note does not change status.
15. Shortlisting A01 changes only A01.
16. Rejecting A02 changes only A02.
17. An applicant-facing rejection message is visible to the correct Applicant.
18. Internal notes remain private.
19. Statistics refresh after mutations.
20. CSV download matches the current filters across all pages.
21. Continue to Interview Scheduling follows the actual shortlisted count.
22. Confirmed screening data becomes read-only.

### 10.4 Error and stale-state handling

Test real API errors where possible, including:

- Unauthorized or forbidden access.
- Duplicate application.
- Closed campaign.
- Not-found application.
- Confirmed schedule blocking a screening mutation.
- Error mode during an application submission.
- Error mode during note saving or a screening decision.
- CV retrieval failure and recovery.
- CSV export failure and recovery.

If a particular form-field response cannot be reached through the valid UI, a narrowly scoped test-only response interception is acceptable.

Clearly label it TEST-ONLY and keep it separate from real integration verification.

### 10.5 Regression checks

Preserve all C1–C4 behaviour.

Rerun the relevant existing browser checks, including the new regression for adjacent interviewer availability spans.

Do not modify earlier tests merely to conceal regressions.

If an earlier test must change because its development placeholder has become a real data-loading screen, explain the reason and preserve the original behavioural requirement.

## 11. Production build and verification

Run:

`npm ci`

`npm run build`

from `client/`.

Test the generated production build through Vite preview.

Block external network access.

Run the shared API-client test on a freshly started default mock:

`node client/tests/api-client.check.mjs`

Then restart the mock again before the official contract checker:

`node tools/contract-check.mjs`

Important: contract-check mutates the in-memory fixture. Do not reuse the mutated mock for tests that expect the initial data.

Expected official result:

- 124/124 examples.
- 31/31 endpoints.
- 0 FAIL.
- Exit code 0.

Verify that the approved contract, mock and official checker are byte-identical to the previous package.

Run responsive measurements at all three widths.

Use W3C Nu on the rendered HTML of the new screens and representative error, loading and empty states where the checker is available.

Keep optional browser-test scripts under `client/tests/browser/` without adding Playwright to the application dependencies.

Preserve reproducibility and avoid private machine paths.

Record actual results only.

## 12. Documentation and Git boundaries

Update the provisional FRONTEND.md sections to reflect:

- Actual implemented C1–C7 routes.
- Endpoints used.
- Relevant navigation.
- Running instructions.
- Remaining placeholders.

Preserve the Demo accounts table and existing Product Owner clarification notes.

Do not invent Product Owner URLs.

Do not finalize:

- `brief.md`
- `AI-LOG.md`
- `SELF_ASSESSMENT_REPORT.md`

Preserve PA#2 historical documents and verification evidence.

Our local repository remains authoritative.

Do not create, rewrite, backdate or fabricate commits.

Do not instruct us to replace our local `.git` directory.

Provide the precise file-change manifest relative to Phase 04.

Replace obsolete production-build assets rather than leaving them in the updated ZIP.

## 13. Required deliverables

Return two downloadable files.

### File 1 — Working repository ZIP

Suggested filename:

`ClubFlow_PA3_Phase05_Applications_Review.zip`

Include:

- Preserved existing repository and original Git history.
- Unchanged approved API Contract.
- Unchanged Mock Server.
- Unchanged official checker.
- Complete React source code.
- Working C1–C7.
- The targeted Phase 04 warning correction.
- Reusable protected CV viewer and file-download functionality.
- Current package-lock.json.
- Updated production build in `client/dist/`.
- Relevant genuine verification evidence.
- Optional reproducible browser-test scripts.

Exclude node_modules, temporary files, obsolete build assets and fabricated evidence.

### File 2 — Phase 05 implementation report

Suggested filename:

`PHASE05_REPORT.md`

Keep this outside the repository.

Include:

1. Implementation summary.
2. Coverage of C5, C6 and C7.
3. Exact API endpoints used.
4. Application form and multipart validation.
5. Duplicate and closed-campaign handling.
6. Applicant identity, privacy and status visibility.
7. Review statistics, filtering, sorting and pagination.
8. Drawer routing and filter preservation.
9. Authenticated PDF preview and CSV download.
10. Screening mutation and read-only behaviour.
11. Independent A01/A02 verification.
12. Four-mode browser results.
13. Responsive and W3C results.
14. C1–C4 regression results.
15. Official contract-check results.
16. Actual defects and corrections.
17. Remaining limitations and untested cases.
18. Precise file-change manifest.
19. Instructions for applying and testing the package without overwriting local Git history.

Distinguish real integration tests, test-only interceptions, source-code inspection and unexecuted checks.

## 14. Strict stopping condition

Complete C5–C7 and the targeted Phase 04 warning correction only.

Do not begin:

- Interview scheduling generation or editing UI.
- Schedule confirmation UI.
- Interviewer assessment screens.
- Executive final-results management.
- Notifications.
- Production backend.
- Final submission documentation.

The next request will implement Phase 06: Interview Scheduling and Confirmation (C8–C9).

Prioritize actual business functionality, correct handling of independent applications, privacy, responsive review-list and drawer behaviour, and reproducible verification.

Return the actual working repository ZIP and implementation report, not merely a proposed implementation.
````

## 7. Phase 06 — Interview scheduling and schedule confirmation (C8–C9)

Sent 30 Nov 2026, 10:38 (UTC+7); attached text.

````text
# ClubFlow PA#3 — Phase 06: Interview Scheduling and Schedule Confirmation (C8–C9)

## 1. Context and approved baseline

We have reviewed:

- `ClubFlow_PA3_Phase05_Applications_Review.zip`
- `PHASE05_REPORT.md`

Phase 05 is approved as the implementation baseline.

Independent verification reproduced:

- Official contract-check: 124/124 examples, 31/31 endpoints, zero FAIL lines, exit code 0.
- Shared API-client checks: 18/18.
- C4 availability-risk regression checks: 11/11.
- The API Contract, mock implementation and official checker remain unchanged.
- The targeted Phase 04 availability-span correction is implemented correctly.

Your browser tests, screenshots and W3C results are evidence from your environment, not tests performed by our team.

We accept the Phase 05 design decisions concerning responsive lists, drawer placement, screening actions, in-memory drafts, URL history, page-size choices and disabled scheduling navigation, subject to the targeted corrections below.

Proceed directly to Phase 06.

Fully implement C8 and C9 while preserving C1–C7.

Follow the original PA#3 rubric, ClubFlow final project brief, Product Owner clarifications, approved API Contract and AGENTS.md.

## 2. Implementation boundaries

The following paths remain frozen:

- `docs/api/`
- `mock/`
- `tools/contract-check.mjs`

Do not add, modify or delete files inside them.

Do not invent undocumented endpoints, response fields or business rules.

If a genuine contract or mock defect prevents implementation, report the exact inconsistency separately.

Reuse the existing React architecture, authentication context, role guards, shared API client, data-loading hooks, form components, confirmation dialogs, file-download utilities and CSS design system.

Do not introduce additional runtime dependencies.

Do not implement C10 or C11 in this phase.

Displaying confirmed interview details through the already implemented C6 screens is part of verifying C9, not implementation of the later assessment workflow.

## 3. Targeted corrections from Phase 05

### 3.1 Preserve an unsaved rejection message when saving a note

Review `client/src/pages/review/ReviewDrawer.jsx`, particularly `send()` and the calculation of `nextMessage`.

The current implementation may discard an unsaved rejection message whenever the returned application has screening status `shortlisted`, even when the request only saves the internal note.

Reproduce the following case:

1. Open a shortlisted application.
2. Enter an unsaved applicant-facing rejection message.
3. Change the internal note.
4. Click Save Note.
5. The internal note is saved, but the unsaved message must remain in the form.

Only clear the message when the actual action explicitly requires it, such as a successful Shortlist Candidate action that discards a rejection message.

Preserve the current confirmation policy for intentional message removal.

Add a focused regression test that fails on the old implementation and passes after correction.

Do not change screening semantics in the mock.

### 3.2 Prevent stale data from being associated with new request dependencies

Review `client/src/hooks/useApiData.js`.

The existing hook protects against late asynchronous responses, but its state may still contain the previous request's data during the render in which dependencies change, before the effect sets loading.

Review the actual impact on:

- `MyApplicationPage.jsx` when applicationId changes.
- Application Review when its query changes.
- Any new scheduling screen that uses asynchronous draft checking or dependent data.

Ensure that data belonging to an earlier application ID or query cannot be presented as the result for a different application ID or query.

Use a minimal, reliable solution compatible with existing reload and setData behaviour.

A dependency-keyed data state or correctly keyed resource component is acceptable.

Do not introduce unnecessary refactoring.

Distinguish intentionally retained data during a refresh of the same resource from stale data belonging to a different resource.

Add focused verification for rapid navigation and out-of-order responses.

### 3.3 Account identity correction in the Applicant form

Review the account-correction behaviour of `ApplicationForm.jsx`.

When `/api/auth/me` corrects information for the same account, preserve legitimate user edits.

When it identifies a genuinely different account ID, do not retain the previous account's potentially private CV, motivation statement, selected availability windows or contact information as if they belonged to the new account.

Reset the account-specific form safely or require an explicit restart, with a clear explanation.

Do not clear unrelated form data merely because profile information for the same account changed.

Extend the existing identity-correction regression checks.

## 4. Implement the real C8–C9 route

Replace the development placeholder at:

`/executive/schedule`

Keep the existing Executive role guard.

The screen must:

- Open directly by URL.
- Work after page reload.
- Load its own API data.
- Work through the existing Continue to Interview Scheduling action.
- Display the correct document title.
- Display exactly one h1.
- Handle loading, error with Retry and legitimate empty states.
- Remain readable at 360, 768 and 1280 px.

Use the existing PA#2 Interview Scheduling prototype as a logical and visual reference, without embedding its old HTML or localStorage-based implementation.

Mark the scheduling route as implemented in the role-home metadata.

Keep Results, Interviewer interviews and Notifications as clearly identified development placeholders until Phase 07.

## 5. Use the approved schedule contract exactly

Read the complete latest version of:

- `docs/api/06-schedule.md`
- `docs/api/03-interview-setup.md`
- `docs/api/02-campaign.md`
- Relevant sections of `docs/api/05-screening.md`
- `docs/api/README.md`

Implement frontend wrappers for:

- `GET /api/schedule`
- `POST /api/schedule/generate`
- `POST /api/schedule/draft/check`
- `PUT /api/schedule/draft`
- `POST /api/schedule/confirm`
- `GET /api/exports/schedule`

Use the existing campaign, interview-setup and application-list endpoints for supporting metadata when needed.

Do not implement scheduling through undocumented endpoints.

The server remains authoritative for First-Fit, available slots, assignment validity, conflict detection, statuses, reasons and confirmation blockers.

Do not reproduce the entire scheduling engine in React.

## 6. C8 — Load and present the schedule

Load the schedule object and the required supporting campaign and setup metadata.

Use the API's schedule state:

- `none`
- `draft`
- `confirmed`

Display:

- Interview date.
- Generation window.
- Slot duration.
- Generated time, when available.
- Saved time, when available.
- Confirmed time, when available.
- Schedule status.
- All returned schedule rows.

Distinguish a published campaign without a generated schedule from a campaign that has already generated a draft.

A clean-start fixture with no published campaign must show an appropriate prerequisite message and a link to Manage Campaign.

Do not invent dates, slots, interviewers, rooms or application rows.

### 6.1 Statistics

Display meaningful scheduling counts derived from the actual `rows` array.

At minimum, show:

- Total shortlisted applications represented by the schedule.
- Proposed.
- Unassigned.
- Conflict.
- Confirmed, when applicable.

Every row has exactly one status.

Counts must add up correctly.

Do not count conflict relationships as additional applications.

Do not hardcode the initial fixture's numbers.

When rows is empty, all row-based counts must be zero.

### 6.2 Schedule rows

Display the documented row information:

- Application ID.
- Applicant name.
- Student ID.
- Position.
- Applicant availability, where useful.
- Start and end times.
- Interviewer.
- Room.
- Status.

For Unassigned rows, show the actual API-provided reason.

For Conflict rows, display the actual conflicting application IDs, people or rooms and overlapping times.

Use `reasonCode`, `reason` and `conflicts` from the API.

Do not label an invalid assignment as a conflict.

Do not automatically reject unassigned applications.

An Applicant who has A01 and A02 must have two independent rows when both applications are shortlisted.

## 7. Generate Draft

Provide a clearly identifiable Generate Draft action.

The scheduling form contains:

- Interview date.
- Window start.
- Window end.
- Slot duration: 15, 20 or 30 minutes.

The interview date must equal the published campaign's interview date.

Because the campaign supports one interview date, use the server-provided date and make its restriction clear.

Do not allow scheduling on an unrelated date.

Send the exact documented request body:

```json
{
  "date": "the API-provided interview date",
  "windowStart": "HH:mm",
  "windowEnd": "HH:mm",
  "slotMinutes": 20
}
```

Use `POST /api/schedule/generate`.

Validate locally where the documented conditions can be checked:

- Required values.
- Valid date and time formats.
- End later than start.
- Allowed slot duration.
- A valid generation window.

Do not use the browser's current date as business time.

If the presence of a valid slot for a changed duration cannot be established reliably using the available response, allow the API to make that authoritative check and map its field error.

Generation replaces the entire stored draft, including earlier manual assignments.

If an existing draft or unsaved edits would be replaced, show a clear confirmation first.

Do not silently discard unsaved changes.

On success:

- Replace the stored schedule and displayed draft with the returned schedule object.
- Clear obsolete unsaved changes.
- Update all rows, statistics, reasons and blockers.
- Reflect the new effective slot duration.
- Refresh supporting setup metadata where necessary.
- Remain on the scheduling screen without a full-page reload.

On failure:

- Preserve the entered scheduling parameters.
- Preserve the prior stored schedule and legitimate unsaved edits.
- Show field-specific or business-rule errors.
- Allow correction and another attempt.

Prevent duplicate generation requests.

## 8. Preserve the approved First-Fit behaviour

The mock already implements deterministic First-Fit.

Do not deliberately generate overlapping assignments.

The expected behaviour is:

- Only shortlisted applications are scheduled.
- Submission time and application ID determine processing order.
- The earliest valid slot, eligible interviewer and selected room are used.
- Unassignable applications remain shortlisted and receive an Unassigned reason.
- A freshly generated schedule does not contain deliberate conflicts.

Conflicts are demonstrated through:

- The seeded draft that already contains genuine overlapping assignments.
- Legitimate manual editing that introduces an overlap.

Do not modify the mock or weaken its algorithm to create a Conflict row merely for a grading demonstration.

The UI must make the initial seeded conflict accessible and also permit the Executive to create and resolve a genuine conflict through the normal editing workflow.

## 9. Edit, Resolve and + Assign Slot

Provide clearly identifiable actions:

- Edit
- Resolve
- + Assign Slot

Use the appropriate action for each row status.

The assignment form must identify the application being edited.

Use the actual returned metadata:

- Start times from `schedule.slots`.
- Interviewers qualified for the row's position.
- Interviewer availability from the interview setup.
- Selected rooms from the interview setup.
- Applicant availability-window IDs and their published window times.

Do not invent options from fixture constants.

An assignment may use a valid slot outside the generation window, as the contract explicitly permits.

In particular, the default fixture includes an application that cannot be assigned inside the morning generation window but can be assigned manually in the afternoon.

Do not incorrectly restrict manual assignments to the original generation window.

### 9.1 Validation semantics

The contract distinguishes:

- Invalid assignment: refused with HTTP 400.
- Valid but overlapping assignment: accepted as Conflict.

Do not filter out every occupied room or interviewer in a way that makes it impossible to demonstrate a real overlapping conflict.

You may warn about potential overlaps, but the server's check response determines the actual conflict state.

Pay attention to the difference between applicant and interviewer availability:

- Touching applicant availability windows can form one continuous span, as specified.
- An interview must fit within an individual interviewer availability span.

Prefer selecting a valid slot and eligible resources from the API metadata while allowing the documented overlap behaviour.

Map errors such as:

- `rows[0].startTime`
- `rows[0].interviewerId`
- `rows[0].roomId`

to the corresponding controls in the assignment editor.

Preserve the entered choices after a failed check.

### 9.2 Removing an assignment

If the Executive removes an existing interview assignment, send all three assignment fields as null:

```json
{
  "applicationId": "the actual application ID",
  "startTime": null,
  "interviewerId": null,
  "roomId": null
}
```

Do not send a partially null assignment.

The application must remain shortlisted.

It becomes Unassigned rather than rejected or deleted.

## 10. Separate persisted draft from unsaved schedule edits

This is a central requirement of Phase 06.

Maintain distinct frontend concepts:

1. The last stored schedule returned by the API.
2. The pending assignment changes that have not been saved.
3. The checked schedule response representing what would happen if those changes were saved.
4. The local values currently entered into the assignment editor.

Do not store these in localStorage.

Track pending changes by applicationId.

Only one pending assignment per application may exist.

If the Executive edits several rows, all earlier unsaved changes must remain part of the next draft check.

### 10.1 Check without saving

Use:

`POST /api/schedule/draft/check`

The body contains:

```json
{
  "rows": [
    {
      "applicationId": "the actual application ID",
      "startTime": "HH:mm",
      "interviewerId": "the actual interviewer ID",
      "roomId": "the actual room ID"
    }
  ]
}
```

Follow the documented limit of 1–200 rows.

Send all changes made since the last save, not merely the most recently edited row.

Rows not included in the request keep their stored assignment.

A successful check:

- Returns a hypothetical schedule.
- Does not persist any assignment.
- Does not update the server's savedAt.
- Updates the displayed conflicts, reasons, counts and blockers.
- Marks the screen clearly as having unsaved changes.

A failed check:

- Does not erase earlier valid pending changes.
- Does not replace the last successfully checked schedule with invalid input.
- Keeps the attempted assignment values available for correction.

Prevent stale check responses from replacing newer pending changes.

Either serialize editing requests safely or use request-version tracking and cancellation.

### 10.2 Save Changes

Provide the clearly identifiable Save Changes action.

Use:

`PUT /api/schedule/draft`

Send the complete pending-change collection using the same documented body as the draft check.

Do not send an empty rows array.

Do not save every manual edit automatically.

On success:

- Replace the stored schedule with the returned schedule object.
- Clear the corresponding pending changes.
- Update savedAt.
- Update rows, statistics, conflicts, reasons and blockers.
- Show a success message.
- Remain on the same screen.

The contract allows saving a draft that contains conflicts or unassigned applications.

Do not incorrectly require a completely conflict-free schedule before saving.

Only confirmation has the stricter requirements.

### 10.3 Discard unsaved changes

Provide an understandable way to discard unsaved schedule edits.

Discarding must not require an invented API endpoint.

Return to the last authoritative stored schedule, or explicitly reload it.

Use a confirmation when unsaved changes would be lost.

Do not silently lose edits on regeneration, refresh, confirmation or navigation where reasonable safeguards can be provided.

## 11. Display genuine conflicts correctly

The default data and the approved contract support three types of overlap:

- Applicant overlap.
- Interviewer overlap.
- Room overlap.

Render the server's actual `conflicts` entries.

Both affected rows must be identified.

Where the same applicant has two applications, such as A01 and A02, the conflict is based on the shared student identity, not merely matching application IDs.

The UI must not merge the two applications into one row.

Support multiple conflicts on one row.

Do not replace specific conflict messages with a generic warning that fails to identify the affected applications.

Make the Resolve action easy to find.

After a successful resolution check, display the new server-calculated row statuses.

After Save Changes, a reload must show the stored resolved schedule.

## 12. C9 — Approve & Confirm Schedule

Implement a clear confirmation workflow using:

`POST /api/schedule/confirm`

The confirmation request has no body.

The confirmation summary must show the actual current schedule and its blockers.

Read the complete Confirmation section of `06-schedule.md`.

The server may return these six blockers:

1. `APPLICATIONS_OPEN`
2. `UNPUBLISHED_CAMPAIGN_CHANGES`
3. `UNREVIEWED_APPLICATIONS`
4. `NO_SHORTLISTED_APPLICATIONS`
5. `UNASSIGNED_INTERVIEWS`
6. `SCHEDULE_CONFLICTS`

Use the returned `code`, `message` and `ids`.

Do not invent a new set of confirmation conditions.

### 12.1 Confirmation blockers and resolution

Display all applicable blockers clearly, including the affected application IDs.

Provide appropriate resolution navigation:

- Applications still open: Manage Campaign, where Close Applications is already implemented.
- Unpublished campaign changes: Manage Campaign.
- Unreviewed applications: Application Review with the appropriate filter.
- No shortlisted applications: Application Review.
- Unassigned interviews: relevant scheduling rows and + Assign Slot.
- Conflicts: relevant scheduling rows and Resolve.

Do not automatically close applications, publish campaign changes, reject applications or alter scheduling assignments as part of confirmation.

Do not bypass a blocker merely because the Executive wants to proceed.

### 12.2 Unsaved changes before confirmation

The confirm endpoint operates on the stored schedule, not the hypothetical checked schedule.

If unsaved changes exist, require Save Changes before proceeding with confirmation.

Do not allow the screen to claim that unsaved manual edits have been confirmed.

After saving, use the returned stored schedule and its blockers to determine the next step.

### 12.3 Confirmation summary and refusal

Provide the exact clearly identifiable action:

`Approve & Confirm Schedule`

Show the number of affected applications, the interview date, slot duration and the actual schedule summary.

If blockers are already known, the UI must clearly explain why approval cannot proceed and identify the affected applications.

Also handle a real `409 CONFIRMATION_BLOCKED` when the schedule changed after loading.

Use `error.details` to show the server's current blockers.

Do not suppress server-side refusal merely because the local state appeared valid.

Keep a legitimate way to load the latest stored state.

Prevent duplicate confirmation requests.

### 12.4 Successful confirmation

On success:

- Replace the schedule with the actual returned confirmed schedule.
- Display a prominent Confirmed status.
- Display confirmedAt.
- Show all official assignments.
- Clear unsaved-change indicators.
- Disable generation.
- Disable Edit, Resolve and + Assign Slot.
- Disable assignment removal and Save Changes.
- Disable repeat confirmation.
- Keep the schedule readable.
- Keep CSV export available.
- Provide appropriate navigation to the next stage.

The Results route remains a development placeholder until Phase 07.

Do not implement final decision or assessment features prematurely.

## 13. Verify cross-screen read-only behaviour

After schedule confirmation, the following previously implemented screens must respect the server's read-only rules:

- Manage Campaign.
- Interview Setup.
- Executive Application Review.
- Interview Scheduling.

Verify both freshly opened screens and stale screens that were loaded before confirmation.

Stale mutation requests may receive `409 SCHEDULE_CONFIRMED`.

Handle those responses without losing legitimate unsaved values silently.

The UI must not continue offering effective mutation actions after the confirmed state is loaded.

Authorized CV viewing and exports remain available.

## 14. Applicant visibility after confirmation

Use the existing C6 implementation to verify that Applicants see official interview details after confirmation.

Before confirmation:

- Draft interview details must not be presented as official appointments.

After confirmation:

- The correct Applicant sees the confirmed date and time.
- The correct interviewer and room are displayed where provided by the contract.
- A01 and A02 remain independent.
- Unpublished final recruitment decisions do not appear.
- An Applicant cannot see another Applicant's records.

Do not implement Interviewer Assessment or Final Results in this phase.

## 15. Schedule CSV export

Provide a working Export CSV action using:

`GET /api/exports/schedule`

Fetch the actual file through the existing authenticated API client.

Use the returned Blob and server-provided filename.

Do not generate an alternative CSV in React.

The export represents the stored schedule.

If unsaved changes are displayed, explain that the exported file contains the stored schedule, or require the Executive to save before exporting those changes.

Do not falsely claim that hypothetical checked rows are already exported.

Verify:

- Draft export.
- Confirmed export.
- Unassigned rows have empty assignment columns as documented.
- Vietnamese names are readable.
- Correct file name and header.
- Empty mode returns a header-only file.
- A failed request downloads nothing.
- Retry works.
- Duplicate export clicks do not create repeated requests.

## 16. Handle the four mock modes

### Normal

Exercise the actual scheduling workflow, generation, manual editing, checking, saving, resolving conflicts, confirmation and export.

### Slow

Provide visible loading states for:

- Schedule.
- Supporting campaign and setup data.
- Draft generation.
- Draft checking.
- Save Changes.
- Confirmation.
- Export.

Prevent duplicate requests and inconsistent concurrent mutations.

### Error

Keep the authenticated session.

Display an understandable error with Retry.

Preserve scheduling parameters and pending changes after failed generation, checking or saving.

Allow legitimate retries without reloading the entire page.

Do not treat HTTP 500 as authentication expiry.

### Empty

Remember that empty mode empties response lists, not the server's stored business state.

An empty rows array and an empty blockers array do not automatically prove a draft is ready for confirmation.

Do not invent schedule rows or slots.

Display zero row-based statistics.

Prevent destructive or unsafe schedule mutations when required supporting data is missing.

If the schedule is not generated, distinguish that state from an existing schedule whose data lists are unavailable.

A genuine clean-start state must not be confused with incomplete data from an already published campaign.

Determine this from documented response content and business rules, not hidden mock-mode flags.

## 17. Visual design and accessibility

Preserve the existing HCS visual identity and shared design system.

Use the PA#2 scheduling page as a logical reference.

Organize the screen clearly:

- Scheduling parameters.
- Current state and timestamps.
- Schedule statistics.
- Confirmation blockers.
- Schedule rows.
- Assignment editing interface.
- Save, export and confirmation actions.

Maintain a clear distinction between:

- Proposed.
- Unassigned.
- Conflict.
- Confirmed.

Do not rely only on colour to communicate status.

Test the entire screen and editing interfaces at 360, 768 and 1280 px.

Requirements:

- No page-wide horizontal overflow.
- If a semantic table is used, it must scroll within its own wrapper.
- At narrow widths, preserve access to row actions.
- Every input has a visible label.
- Field errors are associated with their controls.
- Exactly one h1 per screen.
- No skipped heading levels.
- Keyboard-accessible assignment forms and dialogs.
- Standalone tap targets at least 44 px at 360 px.
- Appropriate document title.
- Correct focus after errors, editing and confirmation.

Do not hide overflow to conceal layout defects.

## 18. Required integration verification

Use the production build and the actual approved mock server.

### 18.1 Initial default fixture

Verify that the seeded schedule shows:

- Actual API-provided statistics.
- Proposed rows.
- Unassigned rows with reasons.
- Genuine Conflict rows that name the overlapping interviewer and applications.
- Applicable confirmation blockers.

Check that the screen does not invent assignments or status counts.

### 18.2 Generation

Through normal UI interactions:

1. Open Application Review.
2. Shortlist A01 and A02.
3. Continue to Interview Scheduling.
4. Enter valid generation parameters.
5. Generate Draft.
6. Verify the returned assignments and reasons.
7. Verify that the generated schedule contains no deliberate overlap.
8. Change duration and regenerate.
9. Verify synchronization with Interview Setup.

Test invalid generation parameters and preservation of entered values.

### 18.3 Manual editing and persistence

Verify:

1. Edit a proposed assignment.
2. Create a valid but overlapping assignment.
3. Show a Conflict on both affected rows.
4. Make a second unsaved edit.
5. Verify the next draft check includes both pending changes.
6. Verify the stored schedule has not changed yet.
7. Resolve an overlap.
8. Assign an unassigned application outside the original generation window.
9. Remove an assignment through the all-null payload.
10. Save Changes.
11. Reload and verify persistence.

Use the real mock for applicant, interviewer and room conflicts.

Also test a genuinely invalid assignment that returns HTTP 400 when practical.

### 18.4 Confirmation

Verify each documented blocker through legitimate state preparation and UI actions.

At minimum:

- Attempt to proceed while applications remain open.
- Prepare unpublished campaign changes.
- Leave an application unreviewed.
- Leave an interview unassigned.
- Introduce a real conflict.
- Verify that the relevant blockers identify the affected applications.
- Resolve all blockers through the documented workflows.
- Save all pending assignment changes.
- Confirm the schedule successfully.

Test a real stale-state confirmation refusal with `409 CONFIRMATION_BLOCKED`, using separate tabs or ordinary API calls to create the changed state.

Do not rely solely on response interception for confirmation testing.

### 18.5 Confirmed state

Verify:

- All official rows are confirmed.
- No editing or regeneration is available.
- A direct route and reload show the confirmed state.
- Campaign, Interview Setup and screening become read-only.
- CSV export still works.
- Student A sees the correct independent appointments for A01 and A02.

### 18.6 Clean-start and empty scenarios

Verify:

- No published campaign.
- Published campaign with no applications.
- No shortlisted applications.
- No generated draft.
- A valid newly generated draft.
- Empty-mode response lists.
- No accidental confirmation due to emptied blockers.

### 18.7 Regression tests

Preserve C1–C7.

Run the relevant existing browser checks.

Include the three targeted corrections from section 3.

Do not weaken old tests merely to make the new build pass.

If an earlier test expects the scheduling route's development placeholder, update only the assumption that is no longer valid and preserve the original behavioural requirement.

Clearly explain all test-only response interceptions and code-inspection findings.

## 19. Production build and official verification

From `client/`, run:

```sh
npm ci
npm run build
```

Test the resulting production build through Vite preview.

Block non-localhost network access during browser verification.

Run:

```sh
node client/tests/setup-risks.check.mjs
```

Run the shared API-client test against a fresh default mock:

```sh
node client/tests/api-client.check.mjs
```

Restart the mock again before:

```sh
node tools/contract-check.mjs
```

Expected official result:

- 124/124 examples.
- 31/31 endpoints.
- Zero FAIL lines.
- Exit code 0.

Do not reuse the mutated fixture left by the checker for tests expecting the initial state.

Verify that `docs/api/`, `mock/` and the official checker remain byte-identical to Phase 05.

Run responsive measurements at the three required widths.

Run W3C Nu against rendered HTML, including representative scheduling states, assignment forms, validation messages and the confirmation summary.

Keep optional browser-test scripts under `client/tests/browser/`.

Do not add Playwright or other browser-testing libraries to the application's runtime dependencies.

Record only actual verification results.

## 20. Documentation and Git boundaries

Update the relevant provisional FRONTEND.md sections:

- Implemented C1–C9 routes.
- Endpoints called.
- Required preconditions and navigation between C7, C8 and C9.
- Remaining C10–C11 placeholders.

Document the legitimate route and workflow that demonstrates initial Conflict and Unassigned rows.

Do not invent Product Owner source links.

Preserve the Demo accounts table.

Do not finalize `brief.md`, `AI-LOG.md` or `SELF_ASSESSMENT_REPORT.md`.

Our local repository remains authoritative.

Do not create, rewrite, backdate or fabricate commits.

Do not overwrite unrelated PA#2 changes.

Do not instruct us to replace our local `.git` directory.

Return a precise file-change manifest relative to Phase 05.

Replace obsolete production-build assets instead of leaving them in the new ZIP.

## 21. Required deliverables

Return two downloadable files.

### File 1 — Working repository ZIP

Suggested filename:

`ClubFlow_PA3_Phase06_Interview_Scheduling_Confirmation.zip`

Include:

- The existing repository and preserved Git history.
- Unchanged approved API Contract.
- Unchanged Mock Server.
- Unchanged official checker.
- Complete updated React source code.
- Fully implemented C1–C9.
- The targeted Phase 05 corrections.
- Current package-lock.json.
- The production build in `client/dist/`.
- Relevant genuine verification evidence.
- Optional reproducible browser-test scripts.

Exclude node_modules, temporary files, unnecessary caches, obsolete build assets and fabricated evidence.

### File 2 — Phase 06 implementation report

Suggested filename:

`PHASE06_REPORT.md`

Keep the report outside the repository.

Include:

1. Implementation summary.
2. C8 and C9 requirement coverage.
3. Actual API endpoints used.
4. Schedule generation and validation.
5. Manual assignment editing.
6. Persisted versus unsaved schedule-state management.
7. Draft checking and Save Changes.
8. Conflict detection and resolution.
9. Unassigned reasons and manual assignment.
10. Confirmation blockers and their resolution.
11. Confirmed/read-only behaviour across screens.
12. Applicant visibility after confirmation.
13. CSV export verification.
14. Four-mode browser results.
15. Responsive and W3C results.
16. Targeted Phase 05 corrections and regression results.
17. C1–C7 regression results.
18. Official contract-check results.
19. Actual defects encountered and corrections.
20. Remaining limitations and untested cases.
21. Precise file-change manifest.
22. Instructions for applying and testing the package without overwriting local Git history.

Distinguish actual integration verification, TEST-ONLY checks, source-code inspection and unexecuted tests.

## 22. Strict stopping condition

Complete C8, C9 and the targeted Phase 05 corrections only.

Do not begin implementation of:

- Interviewer assessment forms.
- Interview outcome management screens.
- Executive final-result decisions.
- Campaign-wide result publication.
- Applicant notifications.
- Production backend.
- Final submission documentation.

The next request will implement Phase 07: Interviewer Assessments, Final Decisions, Result Publication and Notifications (C10–C11).

Prioritize correct separation of generation, checking, saving and confirmation; genuine conflict handling; server-authoritative business rules; and successful end-to-end scheduling.

The submission deadline is close. Avoid unnecessary architectural redesign or excessive testing infrastructure that does not improve the correctness of the required functionality.

Return the actual working repository ZIP and the implementation report, not merely a design proposal.
````

## 8. Phase 07 — Interview assessments, final decisions, result publication and notifications (C10–C11)

Sent 30 Nov 2026, 11:56 (UTC+7); attached text.

````text
# ClubFlow PA#3 — Phase 07: Interview Assessments, Final Decisions, Result Publication and Notifications (C10–C11)

## 1. Context and approved baseline

We have independently reviewed:

- `ClubFlow_PA3_Phase06_Interview_Scheduling_Confirmation.zip`
- `PHASE06_REPORT.md`

Phase 06 is approved for continued implementation.

Independent verification reproduced:

- Official contract-check: 124/124 examples.
- Endpoint coverage: 31/31.
- Zero FAIL lines, exit code 0.
- Shared API-client checks: 18/18.
- Setup-risk regression checks: 11/11.
- The approved API Contract, mock implementation and official checker remain unchanged.
- All three targeted Phase 05 corrections are present in the actual source code.

Your browser, responsive and W3C results remain evidence from your environment, not tests performed by our team.

Proceed directly to Phase 07.

Complete C10 and C11 while preserving C1–C9.

This is the final main-flow implementation phase. After this phase, every required C1–C11 screen and business operation should be implemented, with no remaining main-flow development placeholders.

Follow the original PA#3 rubric, ClubFlow final project brief, all Product Owner clarifications, approved API Contract and AGENTS.md.

## 2. Implementation boundaries

The following paths remain frozen:

- `docs/api/`
- `mock/`
- `tools/`

Do not modify, add or delete files inside these paths.

Do not invent API endpoints, response fields or business rules.

If a genuine contract or mock defect is discovered, report the exact inconsistency separately.

Reuse the existing React architecture, router, authentication context, role guards, API client, data-loading hooks, Field components, validation helpers, ConfirmDialog, CvViewer, date utilities and CSS design system.

Do not introduce additional runtime dependencies.

Preserve the current package.json and package-lock.json.

Do not perform major-version upgrades or run `npm audit fix --force`. Record the existing dependency advisories as an outstanding verification task for Phase 08 without claiming that they have been resolved.

We accept the Phase 06 responsive schedule-card layout, editor placement, empty-mode mutation restrictions and use of the documented application statistics endpoint.

We also accept the current limitation that Back/Forward and Sign out can leave a screen with unsaved schedule changes. Do not migrate the application to a different router architecture solely to address this limitation.

## 3. Two targeted corrections from Phase 06

### 3.1 Validate known invalid scheduling assignments before sending

Review:

- `client/src/pages/schedule/AssignmentEditor.jsx`
- `client/src/utils/schedule.js`
- `client/src/pages/schedule/ScheduleWorkspace.jsx`

The current editor allows selecting known unavailable Applicant and Interviewer slots and relies on the API to reject them.

Improve client-side validation for conditions that can be reliably determined from the returned metadata.

Before sending a draft-check request, reject:

- A slot outside the Applicant's chosen availability windows.
- An Interviewer who is not qualified for the position.
- An Interviewer whose individual availability span does not contain the complete interview.
- A Room that is not selected.
- Missing or invalid assignment values.

You may hide or disable known invalid choices, or keep them visible with clear labels while preventing invalid submission.

Preserve server-authoritative validation for stale metadata and any condition that cannot be determined reliably on the client.

Important distinctions:

- Touching Applicant availability windows may form a continuous span, according to the contract.
- An interview must fit within one individual Interviewer availability span.
- A valid slot outside the generation window must remain selectable.
- Busy Interviewers and Rooms must not be excluded merely because they could cause an overlap.
- Valid overlapping assignments must still be sent to the server so that genuine Applicant, Interviewer and Room conflicts can be demonstrated.

Do not remove the legitimate conflict-generation workflow.

Add a focused regression test demonstrating that a locally known invalid assignment sends no request, while a valid overlapping assignment is still checked by the real API.

Existing real API-400 tests should remain covered through a legitimately stale-data scenario, direct API verification or another clearly documented approach. Do not silently remove important validation coverage.

### 3.2 Lock stale scheduling screens after SCHEDULE_CONFIRMED

Review `ScheduleWorkspace.jsx`.

The current screen recognizes a 409 `SCHEDULE_CONFIRMED`, but some mutation controls can remain based on the previously loaded draft.

When any scheduling mutation returns `SCHEDULE_CONFIRMED`:

- Treat the schedule as known to be read-only.
- Disable further generation, assignment checking, assignment editing, saving and confirmation.
- Preserve the previously entered or pending changes for the user's reference.
- Clearly explain that these changes were not saved.
- Offer Load the confirmed schedule.
- Do not falsely label the old hypothetical schedule as the newly confirmed official schedule.

The known read-only condition must not disappear merely because an error message is cleared.

Keep legitimate viewing and export operations available.

Add a regression test using two tabs or ordinary API calls to confirm the schedule after another screen has loaded a draft.

Verify that the stale screen receives the real 409 and no longer offers effective mutation actions.

Avoid unrelated refactoring.

## 4. Implement all remaining main-flow routes

Replace the development placeholders at:

- `/interviewer/interviews`
- `/interviewer/interviews/:applicationId`
- `/executive/results`
- `/applicant/notifications`

Preserve existing role guards and routing conventions.

All four routes must support:

- Direct URL access.
- Page reloads.
- Browser Back and Forward.
- API-driven data.
- Loading.
- Error with Retry.
- Legitimate empty states.
- Correct document titles.
- Exactly one h1.
- Role and resource authorization.

Update role-home metadata and navigation so C10 and C11 are marked as implemented.

After this phase, there must be no reachable development placeholder in the required C1–C11 workflow.

Do not add unrelated features merely to fill the role home pages.

## 5. C10 — Interviewer's assigned interviews

Read `docs/api/07-interviews.md` completely before implementation.

Use:

- `GET /api/interviews`
- `GET /api/interviews/:applicationId`
- `GET /api/applications/:id/cv`
- `POST /api/interviews/:applicationId/assessment`
- `PUT /api/interviews/:applicationId/outcome`
- `GET /api/campaign`, where required for the authoritative publication state.

Do not use Executive application-detail endpoints for Interviewer screens.

### 5.1 My Interviews

Use `GET /api/interviews`.

The response contains:

- `scheduleConfirmedAt`
- `items`

Display only the assigned interview objects returned for the current Interviewer.

For each interview, show relevant API-provided information:

- Application ID.
- Applicant name.
- Student ID.
- Position.
- Interview date.
- Start and end times.
- Room.
- Outcome.
- Assessment-submission state.

Preserve separate applications, even when the same person has applied for several positions.

Distinguish:

- Schedule not yet confirmed.
- Schedule confirmed but no assigned interviews.
- Interviews assigned to the current user.
- Assessment already submitted.
- Applicant recorded as absent.
- Interview not yet finished.

Use the API's returned order and `finished` field.

Never use the browser's real clock to decide whether the assessment is available.

Provide real links to the interview detail routes.

Do not invent interviewer statistics or assignments.

### 5.2 Interview detail

Retrieve the selected interview using:

`GET /api/interviews/:applicationId`

Do not assume that the full interview information is already available from the list.

Show:

- Applicant identity provided by the API.
- Student ID and faculty.
- Position.
- Confirmed interview date and time.
- Assigned interviewer and room.
- Motivation statement.
- CV metadata.
- Outcome.
- Assessment information, when submitted.

Respect the privacy boundaries.

The Interviewer must not see:

- Another Interviewer's assigned interview.
- Another Interviewer's assigned CV.
- Applicant email or phone.
- Executive internal screening notes.
- Unpublished final decisions.
- Executive-only result-management information.

Handle 403 FORBIDDEN and 404 NOT_FOUND clearly.

A failed detail request must not trigger a CV request for an unauthorized application.

### 5.3 Protected CV viewing

Reuse the existing `CvViewer`.

Fetch the assigned Applicant's CV through:

`GET /api/applications/:id/cv`

Use the authenticated API client's Blob-fetching mechanism.

Do not load protected CV URLs directly without the Bearer header.

Verify loading, Retry, downloading, object-URL cleanup and switching between application IDs.

Preserve the browser fallback and Download CV functionality.

Do not add a PDF-rendering library solely because headless Chrome screenshots cannot display the internal PDF viewer.

## 6. Interview assessment form

Use:

`POST /api/interviews/:applicationId/assessment`

The request body follows the approved contract:

```json
{
  "comments": "Written assessment",
  "positionFitScore": 4,
  "communicationScore": 5,
  "motivationScore": 4,
  "recommendation": "pass"
}
```

Only `comments` is mandatory.

Validate:

- Comments: 1–2000 characters, not empty after trimming.
- Position fit score: optional, integer 1–5.
- Communication score: optional, integer 1–5.
- Motivation score: optional, integer 1–5.
- Recommendation: optional, `pass`, `fail` or no recommendation.

Optional values may be omitted or sent as null according to the contract.

Never turn an empty optional score into zero.

Use visible labels, associated field errors and accessible form controls.

Explain clearly that the recommendation is advice and the Executive makes the final decision.

Do not require all three scores or a recommendation to submit an assessment.

### 6.1 Assessment eligibility

Allow assessment submission only when:

- The interview is assigned to the authenticated Interviewer.
- The schedule is confirmed.
- `finished` is true.
- No assessment has already been submitted.
- The outcome is not `no_show`.
- The final results have not been published.

Use `assessment.submittedAt` to determine whether the assessment exists.

The interview list and detail responses do not contain the campaign-wide resultsPublishedAt field.

Use the documented `GET /api/campaign` response and its `resultsPublishedAt` field to determine publication status.

Do not call the Executive-only results endpoint as an Interviewer.

If publication status cannot be determined because supporting data failed to load, do not assume mutations are permitted. Show an understandable error and Retry.

### 6.2 Assessment submission

Use a clearly identifiable Submit Assessment action.

Prevent duplicate submissions.

Use a confirmation where appropriate to explain that only one assessment may be submitted and it cannot subsequently be edited.

On HTTP 201:

- Update from the returned interview object.
- Show successful submission feedback.
- Display the recorded assessment.
- Reflect the `completed` outcome.
- Remove or disable assessment-submission controls.
- Preserve normal navigation to My Interviews.

On failure:

- Keep all entered comments, scores and recommendation.
- Map API 400 field messages.
- Display the actual business-rule error.
- Allow a legitimate Retry where appropriate.

Handle:

- `INTERVIEW_NOT_FINISHED`
- `ASSESSMENT_EXISTS`
- `APPLICANT_ABSENT`
- `RESULTS_PUBLISHED`

When the server confirms that an assessment already exists or results have been published, do not continue offering an effective duplicate-submission action.

Do not invent an assessment-editing or deletion endpoint.

## 7. Interview outcome management

The interview outcome is a separate fact from assessment and final decision.

Use:

`PUT /api/interviews/:applicationId/outcome`

The body contains:

```json
{
  "outcome": "completed",
  "note": "Optional outcome note"
}
```

or:

```json
{
  "outcome": "no_show",
  "note": "Optional outcome note"
}
```

The note is optional and limited to 300 characters.

Implement the documented outcome actions for both:

- The assigned Interviewer, on the interview detail screen.
- The Executive, on the Final Results screen.

Business rules:

- An outcome can be recorded only when `finished` is true.
- `pending` is not a permitted submitted outcome.
- Marking an interview Completed does not create an assessment.
- A completed interview without an assessment may still receive an assessment later, before publication.
- A No-show interview cannot receive an assessment unless its outcome is legitimately changed.
- An interview with an existing assessment cannot be marked No-show.
- Outcomes can change between Completed and No-show where permitted before publication.
- After results publication, outcomes are read-only.

Use the actual API response after a successful mutation.

Do not automatically record Completed or No-show merely to make result publication possible.

Provide understandable confirmation for recording No-show or changing an existing outcome.

Preserve input values after errors and prevent duplicate requests.

## 8. C11 — Executive Final Results

Read `docs/api/08-results.md` completely.

Use:

- `GET /api/results`
- `PUT /api/results/:applicationId`
- `PUT /api/interviews/:applicationId/outcome`
- `POST /api/results/publish`

Use other documented Executive endpoints only where genuinely necessary for relevant supporting information.

### 8.1 Results page

Implement the actual screen at:

`/executive/results`

The results response contains:

- `scheduleConfirmedAt`
- `publishedAt`
- `items`
- `blockers`
- `warnings`

Before schedule confirmation:

- Display an appropriate prerequisite state.
- Explain that final decisions open after confirmation.
- Link to Interview Scheduling.
- Do not invent result rows or permit decision mutations.

After confirmation, display each result item independently by application ID.

Include:

- Applicant name and Student ID.
- Position.
- Interview time and room.
- Assigned Interviewer.
- Interview outcome.
- Assessment status.
- Written assessment, when present.
- Optional scores.
- Optional recommendation.
- Current Final Decision.
- Relevant missing-assessment warnings.

Do not include applications rejected during CV screening as applicants awaiting a final decision.

Do not aggregate separate applications by student ID.

### 8.2 Assessment presentation

Clearly distinguish:

1. Pending interview.
2. Completed with an assessment.
3. Completed without an assessment.
4. No-show.

Missing assessment information must not appear as a score of zero.

An absent recommendation must not appear as Fail.

Recommendation must never be presented as the Executive's final decision.

Provide a readable assessment detail layout using the existing design system.

The Executive may review assessment contents and independently decide Pass or Fail.

Do not implement optional Executive editing of the Interviewer's assessment.

### 8.3 Statistics

Provide useful counts derived from actual `items`, for example:

- Total result applications.
- Decided.
- Undecided.
- Pass.
- Fail.
- Unprocessed interviews.
- Completed interviews without assessments.

The total number of decided and undecided applications must equal the total result items.

Pass and Fail counts must equal the number of decided applications.

Keep outcome counts separate from final-decision counts.

When items is empty, row-based statistics must be zero.

Do not hardcode fixture numbers.

### 8.4 Record Final Decision

Provide clearly identifiable Pass and Fail controls.

Use:

`PUT /api/results/:applicationId`

Send:

```json
{"decision":"pass"}
```

or:

```json
{"decision":"fail"}
```

Do not send a recommendation, assessment or outcome as part of this request.

The contract permits an Executive to record a decision:

- Without an assessment.
- While the interview outcome is pending.
- After a No-show.
- Before the interview has finished, once the schedule is confirmed.

Do not incorrectly require an assessment, Completed outcome or finished interview before allowing the Final Decision operation.

The outcome and publication operations have their own separate restrictions.

A recorded decision can change before publication but cannot be removed by sending null.

On success:

- Update the relevant result item.
- Refresh the authoritative result object and publication blockers.
- Refresh statistics.
- Keep the user on the Results screen.
- Show success feedback.

A decision is not yet visible to the Applicant.

Label this distinction clearly.

The decision endpoint returns a result item, not the entire results object.

Similarly, the outcome endpoint returns an interview object, not a result item. Refresh `GET /api/results` after an outcome mutation instead of incorrectly treating the returned interview object as a replacement result item.

Prevent a late refresh from replacing newer successful mutation data.

Handle errors without losing entered values or implying that an unsuccessful decision was saved.

## 9. Campaign-wide result publication

Provide a clearly identifiable Publish Results action.

Use:

`POST /api/results/publish`

The request has no body.

Publication applies to the entire campaign at once.

Do not introduce per-application publication, batch publication or a second publication operation.

### 9.1 Publication blockers

Render the API's actual `blockers`.

The documented blocker codes are:

- `SCHEDULE_NOT_CONFIRMED`
- `MISSING_DECISIONS`
- `UNPROCESSED_INTERVIEWS`

Display their messages and affected application IDs.

Provide navigation or focus actions that help the Executive resolve the relevant issues.

Do not automatically record decisions or interview outcomes.

Do not invent additional mandatory publication conditions.

### 9.2 Missing assessment is a warning, not a blocker

The API may return:

`MISSING_ASSESSMENTS`

in `warnings`.

Show this clearly.

An interview that is Completed without an assessment does not independently prevent publication.

The Executive may publish when:

- The schedule is confirmed.
- Every shortlisted application has a final decision.
- No interview outcome remains pending.

Even if one or more completed interviews have no assessment, publication must remain available when the actual blockers are empty and the returned data is complete.

Do not treat warnings and blockers as equivalent.

### 9.3 Publication confirmation

Before sending the request, show a confirmation summary containing:

- Total result applications.
- Pass count.
- Fail count.
- Missing-assessment warnings, where present.
- The consequence that Applicants will see their final results.
- The consequence that assessments, outcomes and final decisions become read-only.
- The fact that publication happens once for the campaign.

Prevent duplicate requests.

If blockers are present, clearly explain why publication is unavailable.

Handle a real stale-state `409 PUBLICATION_BLOCKED` using the server's `error.details`.

Also handle `RESULTS_PUBLISHED` when another Executive session has already published.

Do not bypass the server's refusal.

### 9.4 Successful publication

On HTTP 200:

- Replace the results object with the actual returned object.
- Display the published status and `publishedAt`.
- Keep all final decisions and assessment information readable.
- Disable decision mutations.
- Disable outcome mutations.
- Disable repeated publication.
- Explain that notifications have been created for Applicants with final decisions.

Do not generate notifications in React.

Do not send emails or integrate Brevo.

The mock already implements the required in-app notifications.

## 10. C11 — Applicant Notifications and final-result visibility

Replace the placeholder at:

`/applicant/notifications`

Use:

`GET /api/notifications`

The API returns `items`.

Each notification contains:

- id
- type
- applicationId
- title
- message
- createdAt

Display the returned notification title, message and timestamp.

Preserve the API's ordering.

Provide a real link to:

`/applicant/applications/:applicationId`

for each notification.

Do not invent:

- Unread counts.
- Read/unread status.
- Mark-as-read mutations.
- Notification deletion.
- Email delivery.
- Additional notification types.

The current contract contains no such fields or endpoints.

### 10.1 Notification rules

Verify that:

- Before result publication, no final-result notification exists.
- After publication, each Applicant receives one notification for each application with a final decision.
- Applications rejected at CV screening receive no final-result notification.
- Student A can receive two separate notifications for A01 and A02.
- Each notification opens the correct application.
- No notification belonging to another Applicant is visible.
- Repeated publication does not create duplicates.

### 10.2 C6 integration

Reuse the existing My Applications and application-detail screens.

Verify that:

- A recorded but unpublished final decision remains hidden.
- After publication, Pass is displayed as Passed.
- Fail is displayed as Not selected.
- The published final result takes precedence over Interview scheduled.
- Screening-rejected applications remain Rejected at CV screening.
- Interviewer assessments, private notes and recommendations do not leak to Applicants.

Do not overwrite the underlying screening or interview state with the final decision.

## 11. Handle all four mock modes

Verify the new screens in normal, slow, error and empty modes.

### Normal

Implement and exercise actual interview assessments, outcomes, decisions, campaign-wide publication and notifications.

### Slow

Display visible loading states for:

- Assigned interview list.
- Interview detail.
- CV loading.
- Results.
- Notifications.

Display appropriate pending states for assessment submission, outcome recording, decision saving and result publication.

Prevent duplicate mutations and repeated requests.

### Error

Preserve authentication.

Display meaningful errors with Retry.

Preserve entered assessment and outcome values after failed mutations.

Do not redirect to sign-in for temporary HTTP 500 or network failures.

Do not download an API error response as a PDF.

### Empty

Show meaningful empty states and zero row-based statistics.

Remember that empty mode removes response lists but does not clear the actual mock state.

In particular:

- An empty Interviewer list may legitimately contain no assigned interviews.
- An empty notification list means no notifications were returned.
- A confirmed results object with no items must not be interpreted as a completed set of final decisions ready for publication.
- An empty blockers array alone is not sufficient permission to publish when the actual required result data is missing.

Prevent unsafe mutations when required supporting information is incomplete.

Do not use hidden mock-mode flags or hardcoded fixture detection.

## 12. Cross-screen read-only consistency

After publication, all relevant screens must reflect the final read-only state.

Test:

- Interviewer assessment already submitted.
- Interviewer outcome controls after publication.
- Executive outcome controls after publication.
- Executive Pass/Fail controls after publication.
- Repeated publication attempts.
- A stale Interviewer screen opened before publication.
- A stale Executive Results screen opened before publication.

When a mutation receives `RESULTS_PUBLISHED`, the screen must stop offering effective mutation actions immediately, preserve any unsaved text for reference and provide a way to load the authoritative published state.

Do not wait indefinitely for a page reload before respecting a known irreversible server-side transition.

Keep legitimate CV viewing, navigation and result viewing available.

## 13. Visual design and accessibility

Continue using the established PA#2-inspired HCS design system.

Maintain:

- Warm Cream, Soft Sage and Dark Espresso palette.
- Existing application layout.
- Consistent buttons, badges and alerts.
- Readable form labels.
- Clear distinctions between assessment, outcome, recommendation and final decision.

Test at 360, 768 and 1280 px.

Ensure:

- No page-wide horizontal overflow.
- No clipped assessment contents or controls.
- Exactly one h1 per screen.
- Correct heading hierarchy.
- Semantic landmarks.
- Visible labels and associated validation messages.
- Keyboard-accessible forms and dialogs.
- Standalone tap targets at least 44 px at 360 px.
- Correct focus after errors and successful mutations.

Do not rely only on colour to communicate a result.

Do not introduce template footers, verification badges or unrelated dashboard elements.

## 14. Required integration verification

Use the production build and the real approved mock.

### 14.1 Before schedule confirmation

On a fresh default fixture:

- Interviewers see no confirmed interviews.
- Executive Results shows the schedule prerequisite.
- Applicants have no final-result notifications.
- An Interviewer cannot access a draft-schedule application's interview detail or CV.

### 14.2 Prepare a legitimate confirmed schedule

Use ordinary existing APIs or the C3–C9 screens to prepare a confirmed schedule.

Ensure A01 and A02 are both shortlisted and independently assigned.

Do not bypass confirmation rules.

For focused C10–C11 tests, preparing earlier steps through the documented API is acceptable. Clearly distinguish this preparation from a browser walkthrough of those earlier steps.

The final complete C1–C11 browser walkthrough will be performed in Phase 08.

### 14.3 Interviewer tests

Verify:

1. Each Interviewer sees only their assigned interviews.
2. Direct detail URLs and reloads work.
3. Another Interviewer's interview is refused.
4. Assigned CV download uses the Bearer token.
5. Another Interviewer's CV is refused.
6. Missing assessment comments are rejected locally.
7. An assessment containing comments only succeeds.
8. An assessment containing optional scores and recommendation succeeds.
9. Invalid scores are rejected.
10. Duplicate submission is prevented.
11. Submission sets the outcome to Completed.
12. The assessment cannot be edited after submission.
13. A No-show can be recorded.
14. No-show prevents assessment submission.
15. Completed without an assessment remains eligible for an assessment before publication.

Verify temporal restrictions using:

`DEMO_CLOCK=fixed node mock/server.mjs`

Confirm that unfinished interviews do not offer effective assessment or outcome mutations.

Test the real INTERVIEW_NOT_FINISHED response through an appropriate direct API check or legitimate stale-state scenario.

Do not change the mock clock to force the expected UI behaviour.

### 14.4 Executive results tests

Prepare distinct interview cases:

- Completed with assessment.
- Completed without assessment.
- No-show.
- Pending.

Verify:

1. The Executive sees all confirmed shortlisted applications.
2. Assessment information is displayed accurately.
3. Missing assessment is distinguished from No-show and Pending.
4. Pass or Fail can be recorded without an assessment.
5. A decision can be recorded while the outcome is pending.
6. A previously recorded decision can change.
7. Applicants do not see unpublished decisions.
8. Missing decisions block publication.
9. Pending interview outcomes block publication.
10. The Executive can record a legitimate outcome without creating an assessment.
11. Missing assessment alone does not block publication.
12. All blockers can be resolved using documented workflows.
13. A stale result screen handles a real PUBLICATION_BLOCKED response.
14. The publication confirmation summary is accurate.
15. Successful publication occurs once for the campaign.
16. Results, outcomes and assessments become read-only.

Prefer real API state changes for stale-state tests.

Do not claim an intercepted response is a real server integration result.

### 14.5 Applicant results and notifications

Verify using Student A and Student B:

- A01 and A02 remain separate applications.
- A01 receives Pass and A02 receives Fail, or another legitimate pair of different decisions.
- Before publication neither final decision is visible.
- After publication, both final decisions are displayed correctly.
- Two independent notifications exist for Student A.
- Each notification opens the matching application.
- Student B cannot see Student A's results or notifications.
- Rejected-at-screening applications do not receive final-result notifications.
- No private assessment or screening information is exposed.

### 14.6 Targeted Phase 06 corrections

Run the regression checks for:

- Local assignment validation.
- Valid overlapping assignment checking.
- Stale confirmed schedule mutation restrictions.

Preserve C8–C9 functionality.

Where practical, demonstrate that the new focused checks fail against the relevant Phase 06 behaviour and pass after the corrections.

## 15. Build, regression and official verification

From `client/`, run:

```sh
npm ci
npm run build
```

Test the actual production build using Vite preview.

Block external network access from the application.

The built application must not require Vite's development server at runtime.

Run the relevant existing C1–C9 regression checks and the new C10–C11 checks.

Pay particular attention to earlier tests that expect a development placeholder at:

- `/executive/results`
- `/interviewer/interviews`
- `/applicant/notifications`

Update those expectations to the real screens while preserving the original behavioural requirements.

For the invalid-token tests, do not insist that only one request is issued if the newly implemented screen legitimately starts several data requests. Instead verify that session invalidation happens once, no redirect or request loop occurs, and sign-in returns the user to the intended route.

Run:

`node client/tests/setup-risks.check.mjs`

Run the API-client checks against a fresh default mock:

`node client/tests/api-client.check.mjs`

Restart the mock again before running:

`node tools/contract-check.mjs`

Expected official result:

- 124/124 examples.
- 31/31 endpoints.
- Zero FAIL lines.
- Exit code 0.

Keep the approved API Contract, mock and checker byte-identical to Phase 06.

Do not reuse the mutated mock left by contract-check for tests expecting the default fixture.

Run responsive and rendered-HTML W3C Nu checks for the new screens and representative states.

Keep optional browser-test scripts reproducible and outside the application's runtime dependency requirements.

Record only actual verification results.

## 16. Documentation boundaries

Update the relevant provisional sections of FRONTEND.md.

Document:

- All implemented C1–C11 routes.
- Authorized roles.
- Actual API endpoints.
- Relevant route parameters.
- Required preconditions.
- Navigation between scheduling, interviews, assessments, results and notifications.

Remove obsolete descriptions that identify completed main-flow screens as development placeholders.

Preserve the Demo accounts table.

Do not invent Product Owner source URLs.

Do not finalize:

- `brief.md`
- `AI-LOG.md`
- `SELF_ASSESSMENT_REPORT.md`

Those documents will be completed separately.

Preserve historical PA#2 documentation and genuine verification evidence.

## 17. Git and repository preservation

Our local repository remains authoritative.

Do not create, rewrite, backdate or fabricate commits.

Do not overwrite unrelated PA#2 changes.

Do not instruct us to replace our local .git directory.

Provide a precise file-change manifest relative to Phase 06.

Ensure obsolete production-build assets are removed from the new package.

The team will apply the relevant files locally, review the diff, run the tests and create the actual implementation commit.

## 18. Required deliverables

Return two downloadable files.

### File 1 — Working repository ZIP

Suggested filename:

`ClubFlow_PA3_Phase07_Assessments_Results_Notifications.zip`

Include:

- Existing repository and preserved original Git history.
- Unchanged approved API Contract.
- Unchanged Mock Server.
- Unchanged official checker.
- Complete React source code.
- Fully implemented C1–C11.
- The two targeted Phase 06 corrections.
- Current package-lock.json.
- Current production build in client/dist/.
- Relevant genuine verification evidence.
- Optional reproducible browser-test scripts.

Exclude node_modules, temporary files, unnecessary caches, obsolete build assets and fabricated evidence.

### File 2 — Phase 07 implementation report

Suggested filename:

`PHASE07_REPORT.md`

Keep it outside the repository.

Include:

1. Implementation summary.
2. C10 and C11 requirement coverage.
3. Exact API endpoints used.
4. Assigned-interview authorization.
5. Protected CV handling.
6. Assessment validation and submission.
7. Interview outcome management.
8. Final-decision behaviour.
9. Missing-assessment warnings.
10. Publication blockers and confirmation.
11. Read-only behaviour after publication.
12. Applicant result visibility and notifications.
13. Independent A01/A02 verification.
14. Four-mode verification.
15. Responsive and W3C results.
16. Targeted Phase 06 corrections.
17. C1–C9 regression results.
18. Official contract-check results.
19. Actual defects and corrections.
20. Remaining limitations and unexecuted tests.
21. Precise file-change manifest.
22. Instructions for applying the package without overwriting local Git history.

Distinguish real integration verification, TEST-ONLY checks, source-code inspection and unexecuted tests.

## 19. Strict stopping condition

Complete C10 and C11 and the two targeted Phase 06 corrections.

Do not implement a production backend, database, external email service or optional workflow beyond the approved scope.

Do not begin final submission documentation yet.

Our next request will be Phase 08: full C1–C11 integration testing, rubric compliance audit, final defect correction and production-build verification.

The submission deadline is close.

Prioritize completion of every required main-flow feature, accurate privacy rules, correct assessment and publication semantics, and a working production build.

Avoid unnecessary architecture changes, speculative features and excessive verification infrastructure.

Return the actual working repository ZIP and implementation report, not merely a proposed implementation.
````

## 9. Phase 08 — Final integration testing, rubric compliance audit, targeted corrections and final build

Sent 30 Nov 2026, 13:28 (UTC+7); attached text.

````text
ClubFlow PA#3 — Phase 08: Final Integration Testing, Rubric Compliance Audit, Targeted Corrections and Final Production Build

1. Context and approved baseline

We have independently reviewed:

* ClubFlow_PA3_Phase07_Assessments_Results_Notifications.zip
* PHASE07_REPORT.md

Phase 07 is approved for continued development.

Our independent verification reproduced:

* Official contract-check: 124/124 examples.
* Endpoint coverage: 31/31.
* Zero official FAIL lines, exit code 0.
* Shared API-client checks: 18/18.
* Setup-risk regression checks: 11/11.
* The approved API Contract, mock, official checker and dependency files remain byte-identical to Phase 06.
* The production JavaScript checksum matches your report.
* All C1–C11 routes now have real implementations.
* Both targeted Phase 06 corrections are present in the actual source.

Your browser tests, W3C results, screenshots and build-reproducibility results remain verification performed in your environment, not by our team.

We accept the four Phase 07 decisions concerning:

* The restart-based real PUBLICATION_BLOCKED verification.
* Reading campaign publication status on Interview Detail.
* Preserving and locking forms refused by irreversible or state-dependent business errors.
* Confirmation-dialog policies for interview outcomes.

Proceed directly to Phase 08.

This is the final source-code implementation and verification phase before submission-document preparation.

The objective is not to add features. It is to establish that the complete application satisfies the lecturer’s actual PA#3 requirements and to correct genuine remaining defects.

2. Read the original assessment materials again

Re-read the complete original materials:

* PA3-rubric-react-front-end.pdf
* ClubFlow-final-project-brief(1).pdf
* contract-check-README.md
* The lecturer’s original contract-check.mjs
* All approved Product Owner clarifications.
* The latest API Contract.
* AGENTS.md.
* FRONTEND.md.
* The Phase 01 through Phase 07 reports and available verification results.

Do not rely exclusively on your previous summaries or on the implementation’s own documentation.

Treat the lecturer’s rubric and original brief as the grading authority.

Product Owner clarifications define business behaviour where the brief leaves room but cannot remove lecturer-mandated requirements.

Audit the implementation against the original requirements, not against a reduced checklist inferred from the current code.

3. Strict scope and frozen paths

The following paths remain frozen:

* docs/api/
* mock/
* tools/

Do not modify, add or delete files inside them.

If a genuine contract or mock defect is discovered, identify its exact location, explain its impact and propose the smallest correction separately.

Do not silently change the specification to match incorrect frontend behaviour.

Do not modify the lecturer’s checker.

Do not introduce:

* Additional recruitment workflows.
* New roles.
* Registration or password recovery.
* Multiple simultaneous campaigns.
* Production backend services.
* Database integration.
* External email services.
* AI screening.
* New scheduling algorithms.
* Unapproved API endpoints or response fields.

Do not redesign the whole application.

Retain the existing React architecture, design system, route structure and approved business rules.

Only make changes justified by a reproducible defect, a concrete rubric requirement or a clearly identified reliability problem.

4. Targeted Phase 07 reliability review

4.1 Coordinate Assessment and Outcome mutations

Review:

* client/src/pages/InterviewPage.jsx
* client/src/pages/interviews/AssessmentForm.jsx
* client/src/components/OutcomeControls.jsx

AssessmentForm and OutcomeControls currently manage their pending operations independently.

Determine whether an assessment and an outcome mutation can be initiated concurrently for the same interview.

Reproduce the relevant behaviour using slow mode, delayed responses or a focused browser check.

If the issue is present, implement a minimal shared mutation coordination mechanism for Interview Detail.

Required behaviour:

* While submitting an assessment, outcome mutations cannot be initiated.
* While recording an outcome, assessment submission cannot be initiated.
* Duplicate requests remain prevented.
* An older mutation response cannot overwrite a newer authoritative interview state.
* Failed requests preserve entered values.
* RESULTS_PUBLISHED, ASSESSMENT_EXISTS and APPLICANT_ABSENT continue to be handled correctly.

Do not add another state-management library.

Add a focused regression check.

Distinguish an observed defect from a theoretical source-code concern.

4.2 Prevent publication during unresolved result mutations

Review:

* client/src/pages/ResultsPage.jsx
* client/src/pages/results/ResultCard.jsx
* client/src/components/OutcomeControls.jsx

The parent Results Workspace tracks decision and publication requests, but individual OutcomeControls can have their own pending request before the parent receives the success callback.

Verify whether Publish Results can remain available while an outcome mutation is in progress.

Implement the smallest appropriate correction where required.

Ensure:

* Publication is unavailable while any relevant outcome or decision mutation is pending.
* Publication is unavailable while the authoritative result refresh is pending.
* A failed refresh cannot make stale blockers appear authoritative.
* The publication confirmation summary reflects the current loaded result state.
* The actual confirmation handler rechecks the current local eligibility, rather than relying solely on the original button state.
* The server still makes the final publication decision.
* A real PUBLICATION_BLOCKED or RESULTS_PUBLISHED response is handled correctly.

Test the scenario using slow mode or a clearly identified test-only response delay.

Do not prevent legitimate independent decisions unnecessarily, but favour simple and reliable mutation coordination over unnecessary concurrency.

4.3 Verify previously inspected but unexecuted paths

Add focused verification for:

1. Interview detail loads successfully while the supporting GET /api/campaign request fails.
2. Assessment and outcome mutations remain unavailable while publication status is unknown.
3. Retry restores normal behaviour after the supporting request succeeds.
4. Out-of-order result refresh responses cannot replace newer accepted result data.
5. Navigation away from an interview or result screen does not associate a late response with another application or session.

Where the real mock cannot independently fail or delay a single endpoint, narrowly scoped browser interception is acceptable.

Clearly label it TEST-ONLY.

Do not present such checks as unchanged-response integration tests.

5. Perform a complete C1–C11 browser walkthrough

This is the most important new verification task.

Previous phases often prepared earlier workflow states by calling APIs directly.

Phase 08 must demonstrate that the complete main flow works through the application’s own screens, links, forms and buttons.

Use the actual production build and the real approved mock.

Do not prepare required intermediate business states with direct API mutations during this walkthrough.

Direct read-only API comparisons and request-log inspection are allowed as verification.

Do not use hidden fixture controls or grader-specific behaviour.

5.1 Default-fixture walkthrough

Start a freshly initialized default mock in normal mode.

Use the actual demo accounts from FRONTEND.md.

Complete the connected workflow:

C1 — Public campaign

* Open the published campaign.
* Verify campaign details, dates, instructions, departments, positions, quotas and requirements.
* Verify Apply leads a signed-out visitor to sign-in.

C2 — Authentication

* Sign in as each role through the actual sign-in form.
* Verify role-specific homes, appropriate navigation and sign-out.

C3 — Campaign management

* As Executive, open Manage Campaign through the app.
* Make a legitimate permitted change.
* Save as Draft.
* Verify the public campaign remains unchanged.
* Preview Campaign.
* Publish Campaign.
* Verify public campaign reflects the published changes.
* Test invalid publication without losing entered values.

C4 — Interview setup

* Configure interviewers and positions.
* Verify availability and selected rooms.
* Save a valid interview setup.
* Verify the saved configuration.

C5 — Applicant submission

* Use Student B to create valid applications through the actual application form.
* Use a valid PDF.
* Enter valid contact information, motivation and availability.
* Apply for a second position.
* Verify duplicate submission opens the existing application.
* Keep the resulting applications within the actual campaign workflow.

C6 — My Applications

* Verify Student B’s newly created applications.
* Verify Student A’s existing A01 and A02 appear separately.
* Verify that each detail opens the correct application.

C7 — Application Review

* Verify campaign-wide statistics.
* Exercise search, status filter, position filter, sort and pagination.
* Open a review drawer and its CV.
* Save an internal note.
* Shortlist A01 and A02 independently.
* Review all remaining submitted applications, including applications created during C5.
* Verify rejection messages and private notes.
* Export the real CSV.
* Use Continue to Interview Scheduling.

C8 — Interview Scheduling

* Demonstrate the seeded Conflict and Unassigned cases before replacing the initial draft, where appropriate.
* Generate Draft.
* Verify the genuine First-Fit results.
* Edit a valid assignment to create a real overlap.
* Verify both affected rows identify the conflict.
* Resolve the conflict.
* Assign an unassigned application where needed.
* Verify a known invalid assignment is refused locally.
* Save Changes.
* Verify persistence.
* Export the schedule CSV.

C9 — Schedule Confirmation

* Demonstrate meaningful confirmation blockers.
* Resolve every remaining blocker through the actual application screens.
* Close Applications through Manage Campaign.
* Publish or discard pending campaign changes as required.
* Ensure all shortlisted applications have valid, saved assignments.
* Open the confirmation summary.
* Approve & Confirm Schedule.
* Verify the confirmed state and read-only behaviour.
* As Student A, verify the two independent confirmed interviews.

C10 — Interviewer Assessment

* Sign in through the actual Interviewer accounts.
* Open My Interviews using the app’s navigation.
* Verify assigned interviews and CVs.
* Submit actual assessments through the form.
* Demonstrate comments-only assessment and assessment with optional scores where practical.
* Record necessary interview outcomes through the UI.
* Demonstrate completed-without-assessment and no-show behaviour.

C11 — Final Results and Notifications

* Sign in as Executive.
* Review assessments and outcomes.
* Record the required Pass/Fail decisions.
* Give A01 and A02 different final decisions.
* Verify blockers and warnings.
* Ensure Student A does not see unpublished decisions.
* Publish Results through the real confirmation workflow.
* Sign in as Student A.
* Verify A01 and A02 display their independent final results.
* Verify two matching in-app notifications.
* Open each application through its notification.
* Verify read-only behaviour after publication.

Do not restart the mock between dependent steps of this connected walkthrough.

Use separate fresh runs for negative tests that would make the connected scenario impossible to complete.

Record which exact UI interactions were performed, which accounts were used and the resulting request log.

Do not claim an API-prepared workflow was a UI-only walkthrough.

5.2 Clean-start creation walkthrough

Use a separate run:

MOCK_FIXTURE=clean node mock/server.mjs

Verify that C3 genuinely supports creating a new campaign from nothing rather than only editing a seeded campaign.

Through the actual UI:

* Verify no public campaign exists.
* Create an incomplete draft.
* Verify invalid publication is refused.
* Add and remove position and availability-window rows.
* Complete a valid campaign.
* Save as Draft, Preview and Publish.
* Configure Interview Setup.
* Submit at least one application.
* Verify the first-application locks.

Continue the new campaign through later steps where practical, but do not duplicate the entire default-fixture walkthrough unnecessarily.

Use the server’s configured business time for all dates.

5.3 Separate negative scenarios

Use separate fresh runs where required to verify:

* Application to a campaign closed after the form was filled.
* Duplicate application from a stale form.
* Invalid application and scheduling fields.
* Stale schedule confirmation refusal.
* Stale publication refusal.
* Unfinished interviews with DEMO_CLOCK=fixed.
* Unauthorized application and CV access.
* Already submitted assessment.
* Read-only mutation refusals.

Preserve the existing focused regression checks for these cases.

6. Audit every item of the lecturer’s Fix these list

Inspect all main-flow screens against the original brief.

Verify each problem explicitly:

1. One coherent campaign timeline across the whole application.
2. Each screen has its own correct title.
3. Application Review list and drawer are both readable at all required widths.
4. Counts add up and are derived from API data.
5. Every displayed Conflict represents a genuine overlap.
6. No person is both an Applicant and an Interviewer.
7. No inappropriate account-verification wording or verified badge.
8. No irrelevant template footer such as copyright-template text, Privacy Policy, Terms of Service or Support Center.

Check both the default fixture and representative changed data.

Do not infer compliance solely from searching for keywords.

For example, inspect actual visible headings, state transitions and responsive layouts.

Return a requirement-by-requirement evidence table.

7. Audit Rubric Criterion 1 — Whole main flow, 25 points

Assess every step C1–C11 individually against the lecturer’s original wording.

For each step, provide:

* Actual screen route.
* Required UI action.
* API endpoint used.
* Business rule satisfied.
* Evidence from an actual run.
* Any missing or partially implemented behaviour.

Verify the lecturer can navigate the complete main flow using the application’s own links and buttons.

Verify A01 and A02 remain independent throughout:

* Submission and identity.
* CV.
* Screening decision.
* Schedule assignment.
* Interview assessment.
* Final decision.
* Notification.

Do not assign full marks merely because all routes exist.

8. Audit Rubric Criterion 2 — Routing, sign-in and shared state, 10 points

Check every route currently documented in FRONTEND.md.

Use valid representative route parameters.

For each protected route:

* Open directly while signed out.
* Verify sign-in returnTo behaviour.
* Sign in as the appropriate role.
* Reload.
* Verify the correct screen remains.
* Test access by another role.
* Verify a meaningful forbidden state.
* Verify the authenticated session is not incorrectly cleared by 403.

Also verify:

* Unknown route handling.
* Back and Forward navigation.
* Sign-out.
* Session restoration.
* Invalid-token recovery without request loops.
* Token and user held in a shared authentication context.
* Every applicable API request after sign-in carries Authorization: Bearer.
* Successful mutations update the UI without reloading the document.
* Review filters remain when the drawer closes.
* No unsafe external returnTo redirect.
* No stale data attributed to another route or account.

Pay particular attention to the requirement that every route in FRONTEND.md works directly, not only the routes used by the main walkthrough.

9. Audit Rubric Criterion 3 — API data and four mock modes, 10 points

Inspect every data-driven screen.

Verify normal, slow, error and empty modes independently.

Produce a screen-by-screen matrix.

Check:

* Visible loading states.
* Meaningful error messages.
* Working Retry actions.
* Session preservation after temporary failures.
* Appropriate empty states.
* Zero counts for empty collections.
* No hardcoded fallback business records.
* No destructive full-replacement mutations when API metadata is incomplete.
* No accidental approval or publication caused by empty blocker arrays.
* No repeated requests while waiting.
* No automatic retry loops.
* Correct search debounce or cancellation.
* Stale-response protection.
* All API URLs are relative /api paths.
* Every request belongs to the approved API Contract.

Restart the mock underneath an already signed-in browser session when testing failure and recovery.

Inspect actual request logs.

Do not equate expected HTTP 400, 403, 404, 409 or 500 browser messages with uncaught JavaScript errors.

Report both categories separately.

10. Audit Rubric Criterion 4 — Forms, 10 points

Inspect every required form and mutation interface:

* Login.
* Campaign Draft.
* Campaign Publish.
* Position rows.
* Applicant availability windows.
* Interview Setup.
* Interviewer position and time assignments.
* Room selection.
* Applicant application form.
* PDF upload.
* Motivation statement.
* Applicant availability selection.
* Internal note.
* Screening decision and rejection message.
* Schedule generation.
* Manual assignment editor.
* Assessment.
* Outcome.
* Final decision and publication confirmation.

Check against the actual documented validation constraints.

Verify:

* Every input has a visible associated label.
* Locally checkable invalid input is refused before sending.
* Errors are displayed next to the affected fields.
* Dynamic field paths map to the correct row.
* API field errors are handled.
* User-entered data remains after a failed request.
* Appropriate pending states.
* Duplicate submissions are prevented.
* Mutation success updates the screen from authoritative API data.
* Secondary buttons do not accidentally submit a form.
* Irreversible or destructive operations provide the intended confirmation.
* Irreversible server-side transitions disable further prohibited mutations.

Do not implement speculative validation constraints that contradict the approved API Contract.

11. Audit Rubric Criterion 5 — Contract and Mock, 15 points

Do not modify the approved API Contract or mock.

Verify:

* The endpoint table covers all 31 endpoints.
* Every endpoint has at least one sendable example.
* Request parameters, body types, required fields, limits and error responses are documented.
* One consistent error shape.
* Every resource document contains its Changes section.
* The mock runs with Node built-in modules only.
* No npm install is necessary to start the mock.
* PORT is respected.
* Both fixtures work.
* State is held in memory and resets on restart.
* All four mock modes behave as documented.
* Request logging is present.
* Demo tokens remain stable across restarts.
* The fixture preserves the ClubFlow example story.

Run:

node mock/test/api-test.mjs

Expected baseline: 88 passed, 0 failed.

Run the shared API-client test on a fresh default mock:

node client/tests/api-client.check.mjs

Run:

node client/tests/setup-risks.check.mjs

Then start another fresh default mock before running:

node tools/contract-check.mjs --base http://localhost:3001

Expected official result:

* 124/124 examples.
* 31/31 endpoints.
* Zero FAIL lines.
* Exit code 0.

Read every NOTE.

The known strict-values differences for three PDF responses and two CSV responses must not be concealed or “fixed” by returning empty files.

Compare the actual frontend request log from the complete walkthrough against the contract.

Verify every request is documented and uses the appropriate authorization and body.

Compare the complete frozen paths against the Phase 07 package.

Report checksums or an equivalent reproducible comparison.

Do not fabricate evidence that the team’s contract and mock commits happened before frontend development.

Git chronology must be evaluated against the team’s actual local repository history, not the stale .git folder carried in the assistant’s ZIP.

12. Audit Rubric Criterion 6 — Responsive, semantic and valid, 5 points

Test every implemented route at:

* 360 CSS pixels.
* 768 CSS pixels.
* 1280 CSS pixels.

Include representative populated, empty, loading, error, validation and read-only states.

Verify:

* No page-wide horizontal scroll.
* Nothing clipped or inaccessible.
* Review list and drawer both readable.
* Scheduling and results cards readable.
* Long Vietnamese names and long motivation or assessment text.
* Every standalone button and link at least 44 px tall at 360 px.
* Semantic landmarks.
* Exactly one h1.
* No skipped heading levels.
* Visible associated labels.
* No duplicate element IDs.
* Real buttons for actions.
* Real anchor links for navigation.
* Appropriate keyboard focus.
* Dialog usability.

Use the two Console expressions currently recorded in AGENTS.md:

document.documentElement.clientWidth
document.documentElement.scrollWidth > document.documentElement.clientWidth

Their exact correspondence to the original PA#2 rubric is still a team confirmation task unless the original rubric is available.

Do not invent missing lecturer instructions.

Run W3C Nu on the actual rendered HTML of the final build.

Do not validate only dist/index.html.

Use the locally available official Nu checker if the online validator is inaccessible, and state which checker was used.

Required target: zero HTML validation errors.

Investigate warnings honestly.

The previously observed heuristic language warning on artificial test text is not itself a structural HTML error.

Do not change the document language incorrectly or remove meaningful test evidence merely to eliminate that warning.

13. Verify protected PDF and CSV functionality

Review the complete browser-side file workflow.

Verify:

* Applicant can fetch their own CV.
* Executive can fetch authorized CVs.
* Interviewer can fetch only assigned CVs.
* All protected file requests carry Bearer tokens.
* Unauthorized file requests do not produce a downloaded document.
* Blob URLs are correctly revoked.
* Switching applications cannot display a previous application’s file.
* PDF and CSV downloads contain the actual server bytes.
* Export follows the relevant filters and stored schedule.
* Vietnamese names remain correctly encoded.
* Empty mode exports the header-only CSV.
* Failed exports can be retried.
* Duplicate export requests are prevented.

If actual PDF visual rendering cannot be observed because headless Chrome does not draw its internal viewer, clearly report that limitation.

Do not claim that hashing PDF bytes proves visual rendering.

Do not introduce a new PDF library solely to overcome the screenshot limitation.

Provide a short manual checklist for the team to inspect PDF rendering and downloaded CSV files on macOS.

14. Dependency and offline-runtime audit

Read the existing npm-audit.txt from Phase 07 and examine the actual dependency versions.

Investigate the reported advisories for:

* vite
* esbuild
* react-router
* react-router-dom

Where tooling and network access permit, run a fresh npm audit and identify the affected dependency ranges.

Distinguish:

* Development-only dependencies.
* Runtime dependencies.
* Advisories relevant to the current BrowserRouter SPA.
* Advisories concerning features the project does not use.
* Compatible patch or minor-version fixes, if any.
* Fixes requiring major-version upgrades or a higher Node.js requirement.

Do not dismiss an advisory simply because this is a student project.

However, preserve the approved dependency versions unless a change is explicitly approved.

Do not run:

npm audit fix --force

Do not silently upgrade dependencies.

Provide a concise risk assessment and proposed actions.

The application must work with all non-localhost network access blocked.

Audit the source and production bundle for external runtime requests, external fonts, CDN assets and unintended services.

Check that neither Vite nor npm installation is necessary at grading runtime.

15. Reproduce the lecturer’s grading environment as closely as possible

The original rubric says the lecturer starts:

* The mock using node mock/server.mjs.
* A static server serving client/dist/.
* SPA fallback to index.html.
* /api forwarding to the mock.
* Chromium.
* No external network access.
* One CPU and 512 MB memory.

Test the final production build through both:

1. Vite preview with the approved proxy configuration.
2. A plain static server with SPA fallback and /api forwarding.

The second environment must not depend on the Vite dev server.

Where practical, test with approximately the lecturer’s CPU and memory constraints.

Do not claim exact equivalence unless those restrictions were actually applied.

Verify:

* Direct nested routes.
* Reloads.
* Login form compatibility with the lecturer’s described automation.
* All required role accounts.
* The complete workflow.
* Stable runtime.
* No external network requests.
* No missing assets.
* No JavaScript runtime exceptions.

Do not include a temporary stand-in grading server as an unnecessary application runtime dependency.

16. Final regression suite

Run all relevant existing automated and browser checks from Phase 03 through Phase 07.

Include the focused regression checks for every correction requested by the team:

1. Public campaign Authorization header.
2. Adjacent interviewer availability spans.
3. Preservation of an unsaved rejection message.
4. Dependency-keyed asynchronous data.
5. Application-form reset when account identity changes.
6. Local rejection of known invalid scheduling assignments.
7. Read-only lock after SCHEDULE_CONFIRMED.
8. Any new Phase 08 reliability corrections.

Preserve their behavioural coverage.

Do not remove, weaken or rewrite failing tests merely to obtain passing results.

If a test must change because its previous assumption is no longer valid, explain exactly why.

Where practical, run a newly added regression against the old affected build to establish that it detects the original defect.

Record:

* Command executed.
* Environment.
* Actual pass/fail result.
* Exit code.
* Relevant output.
* Whether the test used the real mock or TEST-ONLY interception.

Do not count an inspected or unexecuted behaviour as a passed test.

17. Review the remaining documentation and Git requirements without finalizing them

Review Criteria 7–9 of the actual rubric.

Check the current state of:

* AGENTS.md
* FRONTEND.md
* brief.md
* AI-LOG.md
* SELF_ASSESSMENT_REPORT.md
* Git history.

Produce a concrete outstanding-task list for Phase 09.

Pay attention to:

* FRONTEND.md team information.
* Actual run instructions.
* Demo accounts.
* Complete Routes table.
* Workflow preconditions and post-action navigation.
* Product Owner source links.
* Library descriptions.
* Remaining limitations.
* Actual assistant prompts in brief.md.
* One AI-log entry per actual task.
* Specific Changed or Rejected cases and their evidence.
* Honest criterion-by-criterion self-assessment.
* Genuine commit history.

Do not finalize or fabricate these documents in Phase 08.

You may correct factual technical information in provisional FRONTEND.md if a Phase 08 source change makes it necessary.

Preserve the Demo accounts table.

Do not invent Product Owner URLs.

Do not invent team-member verification, prompt history, contributions or Git commits.

The existing dead documentation anchor in docs/api/README.md may be reported for Phase 09; leave the frozen contract unchanged in this request.

18. Final production build and package integrity

After all justified source corrections:

From client/, execute:

npm ci
npm run build

Verify the final production build on Node 18 and Node 22 where both are available.

Ensure:

* client/dist/ is generated from the final source.
* No obsolete hashed assets remain.
* Both Vite proxies are correct.
* package-lock.json is reproducible.
* No unapproved dependency changes.
* No node_modules in the returned ZIP.
* No temporary test output, caches or scratch implementations.
* No reachable development placeholders.
* No required runtime files missing.

Preserve the PA#2 historical files and earlier evidence unless there is a specific justified reason to propose removing them.

Do not delete old files merely because the React implementation does not import them.

Identify unnecessary submission content separately for Phase 09.

Extract the final ZIP into a new directory.

Verify the extracted package:

* Has no archive errors.
* Contains all necessary source and runtime files.
* Preserves the original Git history.
* Passes git fsck.
* Starts the mock successfully.
* Passes the official contract checker.
* Has the correct production build.

Report checksums of the ZIP and production assets.

19. Produce a rubric compliance matrix

Prepare a comprehensive matrix covering all nine original criteria, totalling 100 points.

For each criterion, state:

* Exact rubric requirement.
* Relevant implementation files or routes.
* Actual verification evidence.
* Status: Verified, Partial, Not verified or Pending team action.
* Remaining defects or limitations.
* Recommended final action.

Criteria 1–6 should receive the detailed technical audit.

Criteria 7–9 must remain conditional on the team’s real documentation and Git history.

Do not automatically claim full marks.

Do not treat the number of passed tests as the rubric score.

Do not recommend a final filename score before reviewing the completed submission documentation and actual team Git history.

20. Preserve Git history

Our local repository remains authoritative.

Do not create, rewrite, backdate, split retroactively or fabricate commits.

Do not copy over or replace the team’s local .git directory.

Return a precise manifest of every file added, modified and deleted relative to Phase 07.

For every source change, explain:

* The original issue.
* How it was discovered.
* Its rubric or business impact.
* The exact correction.
* The verification after correction.

The team will review and commit the actual final code changes.

21. Required deliverables

Return two downloadable files.

File 1 — Final source-code working package

Suggested filename:

ClubFlow_PA3_Phase08_Final_Verified_Source.zip

Include:

* Preserved existing repository.
* Original Git history.
* Unchanged approved API Contract.
* Unchanged approved Mock Server.
* Unchanged official contract checker.
* Complete React source implementing C1–C11.
* Targeted Phase 08 corrections, if required.
* Valid dependency files.
* Final client/dist/.
* Reproducible verification scripts.
* Genuine verification evidence with clear provenance.

Exclude:

* node_modules.
* Temporary files.
* Unnecessary caches.
* Obsolete build assets.
* Fabricated evidence.

This is the final technical baseline, not yet the final submission ZIP with completed documentation and the team’s actual Git history.

File 2 — Final technical audit report

Suggested filename:

PHASE08_FINAL_AUDIT_REPORT.md

Keep it outside the repository.

Include:

1. Executive summary.
2. Final implementation status of C1–C11.
3. Full default-fixture UI walkthrough.
4. Clean-start creation verification.
5. Original Fix these list audit.
6. Rubric compliance matrix.
7. Routing and authorization audit.
8. API and mock-mode audit.
9. Form-validation audit.
10. Contract and mock verification.
11. Responsive and W3C results.
12. PDF and CSV verification.
13. Dependency-security observations.
14. Offline and static-server verification.
15. Targeted Phase 08 findings and corrections.
16. Regression results.
17. Final build and archive verification.
18. Remaining limitations and unexecuted tests.
19. Exact Phase 09 outstanding documentation tasks.
20. Precise file-change manifest.
21. Instructions for applying and testing the package without overwriting local Git history.
22. A concise manual verification checklist for the team.

Clearly distinguish real integration results, TEST-ONLY results, source inspection, expected behaviour and unexecuted tests.

22. Strict stopping condition

Finish the final technical audit and justified code corrections.

Do not add optional features.

Do not begin writing the final brief.md, AI-LOG.md or SELF_ASSESSMENT_REPORT.md.

Do not fabricate submission readiness if a required feature remains broken or unverified.

The next request will be Phase 09: Final Documentation, AI Usage Log, Self-assessment and Submission Packaging.

The submission deadline is close.

Prioritize, in this order:

1. A complete working C1–C11 flow.
2. Actual lecturer-rubric compliance.
3. Correct API integration and business rules.
4. Resolution of genuine remaining defects.
5. A working and reproducible production build.
6. Honest, traceable verification evidence.

Avoid unnecessary architecture changes and excessive test infrastructure.

Return the actual final source-code ZIP and technical audit report, not merely a checklist or proposed changes.
````

## 10. Phase 09 — Final documentation, AI usage log, self-assessment and submission readiness

Sent 30 Nov 2026, 15:24 (UTC+7); attached text.

````text
ClubFlow PA#3 — Phase 09: Final Documentation, AI Usage Log, Self-assessment and Submission Readiness

1. Context and approved final technical baseline

We have independently reviewed:

* ClubFlow_PA3_Phase08_Final_Verified_Source.zip
* PHASE08_FINAL_AUDIT_REPORT.md

Phase 08 is approved as the final technical implementation baseline.

Our independent review confirmed:

* ZIP integrity and SHA-256 match the report.
* The production JavaScript checksum matches the report.
* All 40 files inside docs/api/, mock/ and tools/ remain identical to Phase 07.
* The lecturer’s original contract checker remains byte-identical.
* Official contract-check: 124/124 examples, 31/31 endpoints, zero FAIL lines, exit code 0.
* Shared API-client checks: 18/18.
* Setup-risk checks: 11/11.
* The Phase 08 D1, D2 and D3 corrections are present in the actual source code.

Your Phase 08 verification also records:

* Complete C1–C11 UI-only walkthrough: 55 checks passed.
* 98 UI interactions across six demo accounts.
* 46 mutations originating from the UI.
* 263 documented API requests covering all 31 endpoints.
* Clean-start creation: 10 checks passed.
* Route audit: 29 checks passed.
* Final browser regression: 491 checks passed.
* Mock behaviour tests: 88 passed.
* No external network requests or uncaught JavaScript errors.
* W3C Nu: zero errors and one explained language warning.
* Byte-identical builds under Node 18 and Node 22.
* Successful walkthrough and route audit behind a static-server grading stand-in using one CPU.

These browser, build and W3C results were produced in your Linux environment. Do not describe them as tests performed by the team on its own machines.

All C1–C11 features have been implemented.

Proceed directly to Phase 09.

This phase is exclusively for final documentation, evidence organization, honest self-assessment, repository verification and preparation for submission.

2. Read the original lecturer requirements

Re-read:

* PA3-rubric-react-front-end.pdf
* ClubFlow-final-project-brief(1).pdf
* The lecturer’s contract-check instructions.
* All Product Owner clarifications provided earlier.
* The final Phase 08 repository.
* All available Phase 01–08 implementation reports.
* The existing PA#2 documentation.
* The actual prompts provided during this conversation.

The original PA#3 rubric is authoritative.

Do not rely only on the previous reports or infer requirements from the current implementation.

The final documentation must be written in English, as the lecturer explicitly requires.

3. Freeze the technical implementation

Do not modify:

* client/src/
* client/dist/
* client/package.json
* client/package-lock.json
* client/vite.config.js
* mock/
* tools/
* Existing test scripts or genuine verification outputs.

Do not add new features, refactor the architecture or redesign the interface.

Do not upgrade dependencies.

Do not run npm audit fix --force.

The only permitted contract-documentation correction is the existing broken internal anchor in docs/api/README.md, if included in your final documentation changes.

If you make that correction:

* Replace #6-validation with the actual section anchor.
* Add an accurate dated entry to ## Changes.
* Explicitly report the change as documentation-only.
* Do not change any endpoint, request, response, business rule or executable example.

Otherwise leave docs/api/ unchanged and report the broken anchor as a minor documentation limitation.

If you discover a genuine remaining technical defect, report it separately instead of silently expanding the scope of this phase.

4. Complete FRONTEND.md

The lecturer explicitly requires seven sections.

Preserve the existing document’s useful technical content and verified workflow instructions.

Remove the obsolete Draft notice when all available information has been incorporated.

4.1 Team

The existing PA#2 Self-assessment identifies these members:

Student ID	Full name
24127295	Phạm Hoàng Khôi Nguyên
24127431	Vũ Huỳnh Đăng Khôi
24127455	Lại Phan Nhật Nam

Use these names unless the team supplies an explicit correction.

Do not invent individual contributions or claim that every member implemented a particular phase without evidence.

4.2 How to run it

Provide concise and accurate instructions covering:

* Node.js requirement.
* node mock/server.mjs
* cd client
* npm ci
* npm run dev
* npm run build
* npx vite preview
* Default addresses.
* The four mock modes.
* The clean-start fixture.
* The deterministic demo clock.
* The official contract-check command.
* Restarting the mock before a state-dependent test.

Explain that the lecturer serves client/dist/ through its own static server and does not need Vite or npm installation at grading runtime.

Avoid unnecessary instructions or assumptions about the team’s operating system.

4.3 Demo accounts

Preserve the existing Demo accounts table byte-for-byte wherever practical.

The lecturer’s checker reads this table.

Keep all six accounts:

* exec
* studentA
* studentB
* int-content
* int-comms
* int-design

Do not change credentials, account names or example placeholders.

4.4 Routes

Preserve the verified Routes table containing 17 concrete paths.

Use actual browser paths and actual seeded IDs.

Do not replace concrete paths such as:

* /applicant/apply/pos-design
* /applicant/applications/A01
* /executive/applications/A01
* /interviewer/interviews/A01

with parameterized paths that the grading script cannot open.

Retain the after-C9 prerequisite and the explanation of what the relevant screen displays before confirmation.

For every route include:

* Browser path.
* Authorized role.
* Step or steps C1–C11.
* Actual endpoints used.
* Necessary preconditions.

Preserve the existing main-flow navigation instructions.

Ensure that the seeded Conflict and Unassigned cases and their resolution can be understood by the lecturer.

Describe the Phase 08 read-only-screen refresh behaviour accurately.

4.5 Product owner decisions

Retain all 14 Product Owner decisions supported by the original discussions.

Check each summary against the actual provided text.

Use the real Facebook post URLs supplied by the team.

Several decisions may reference the same original post.

Do not invent URLs, publication dates, authors or statements.

If the exact source links are not present in the supplied conversation or attachments, leave conspicuous placeholders and identify them as mandatory team actions in the handover report.

Preserve the distinction between:

* Confirmed Product Owner requirements.
* Team implementation decisions.
* The provisional interpretation that recording a CV-screening decision publishes it immediately for that application.

Do not present the provisional interpretation as something explicitly confirmed by the Product Owners.

Do not confuse CV-screening publication with campaign-wide final-result publication.

4.6 Libraries

List the actual approved versions from package.json and package-lock.json.

Explain the reason for each library in one concise entry.

Document:

* React.
* React DOM.
* React Router with BrowserRouter.
* Vite.
* Vite React plugin.
* Native controlled forms.
* Plain CSS.
* Native Fetch API.
* React Context and hooks.
* Optional browser-verification tooling outside the application’s runtime dependencies.

Do not describe Playwright as an installed runtime dependency.

4.7 Not done

Be precise about implementation completeness.

All required C1–C11 screens are implemented.

Distinguish:

1. Missing mandatory functionality, if any.
2. Optional features deliberately outside the approved scope.
3. Known implementation limitations.
4. Verification that has not been performed.

Relevant known limitations include:

* PDF bytes and protected downloading were verified, but actual visual rendering in a browser PDF viewer has not been independently observed.
* Safari, Firefox and real mobile devices were not tested.
* The lecturer’s exact grading container was approximated rather than reproduced, and its 512 MB limit was not enforced.
* Unsaved scheduling edits are not intercepted by Back/Forward or Sign out.
* Dependency advisories remain; the approved stack has not been upgraded.
* The exact PA#2 Console expressions remain to be confirmed if the original PA#2 rubric is unavailable.

Do not describe optional registration, external email, database integration or other excluded workflows as missing required PA#3 features.

Do not claim the application is production-secure.

5. Replace brief.md with the actual PA#3 prompts

This is a strict rubric requirement.

The existing brief.md is the PA#2 brief and must be replaced for PA#3.

The lecturer states:

“brief.md is what you actually gave the assistant, not a summary written afterwards. Several prompts are fine — paste them in order.”

Therefore:

* Use the actual prompts that were sent during this conversation.
* Preserve their actual wording and chronological order.
* Include Phase 01, Phase 01.1, Phase 02, Phase 03, Phase 04, Phase 05, Phase 06, Phase 07, Phase 08 and the actual Phase 09 request.
* Include additional real clarification requests where relevant.
* Preserve the original implementation constraints and correction instructions.
* Use headings to organize the requests without rewriting their content.
* Do not reconstruct a polished brief pretending it was sent before development.
* Do not invent a prompt merely because its likely wording can be inferred from the implementation.
* Do not include a suggested prompt that was never actually sent.

The prompts must collectively demonstrate the rubric’s required instructions, including:

* Follow docs/api/.
* Use only documented endpoints.
* Report missing endpoints instead of inventing them.
* Do not change the contract or mock to fit frontend code.
* Relative /api paths.
* No hardcoded business data.
* Loading, error and empty states.
* Router, forms and CSS choices.
* No additional dependencies without approval.
* Responsive and semantic requirements.
* Verification of the steps, four modes, direct routes and three widths.

If an earlier actual prompt is unavailable because the conversation context was truncated, do not reconstruct it from a report.

Identify the missing prompt in the handover report and request its verbatim text from the team.

Keep the PA#2 brief in the Git history rather than mixing obsolete PA#2 requirements into the current PA#3 brief.

6. Complete AI-LOG.md

Preserve the existing PA#2 entries.

Add the required exact heading:

## PA#3

Organize PA#3 by actual tasks and requests.

The lecturer requires one entry per task given to the assistant, not merely one generic entry for the whole project.

For each actual task, use a consistent structure:

* Task
* Tool
* Request
* AI output
* Kept
* Changed
* Rejected
* How checked
* Evidence
* Commit reference, when available

Use separate explicit Changed and Rejected fields.

The Tool field must accurately distinguish Claude implementation work, ChatGPT reviews or other tools actually used.

Do not invent a specific AI model version if it is unknown.

Do not invent dates, contributors, prompt history, checks or commit hashes.

6.1 Candidate task organization

Use the actual request history, including:

* Phase 01 — Requirement analysis and API Contract.
* Phase 01.1 — Contract corrections.
* Phase 02 — Mock implementation and contract verification.
* Phase 03 — React foundation, C1–C2.
* Phase 04 — Campaign and Interview Setup, C3–C4.
* Phase 05 — Applicant and Application Review, C5–C7.
* Phase 06 — Scheduling and Confirmation, C8–C9.
* Phase 07 — Assessments, Results and Notifications, C10–C11.
* Phase 08 — Final integration audit and corrections.
* Phase 09 — Final documentation, if actually performed.

This list is a guide, not permission to combine multiple distinct actual requests into one entry merely for convenience.

Where ChatGPT was used for separate review tasks, record that activity accurately if those reviews form part of the team’s actual workflow.

6.2 Specific Changed cases with real evidence

Use the genuine review findings from the previous phases.

Candidates include:

1. Phase 01 contract problems:
    * Clean-start campaign creation.
    * Screening-publication ambiguity.
    * Demo clock incorrectly mixed with business rules.
    * Working-copy and published-version consistency.
    * Required versus nullable fields.
    * Slot-duration synchronization.
    * Session preservation on temporary API failures.
    * Missing verification requirements.
2. Public campaign Authorization header:
    * Found during Phase 03 review.
    * client/src/api/campaign.js explicitly suppressed the token.
    * Corrected in Phase 04.
    * Shared API-client checks verify signed-in and signed-out behaviour.
3. Adjacent interviewer availability spans:
    * Found by comparing stillCovers() with mock assignment validation.
    * Corrected in Phase 05.
    * Regression detects a scheduled interview crossing two adjacent spans.
4. Unsaved rejection message:
    * Save Note incorrectly discarded the unsaved applicant-facing message.
    * Corrected in Phase 06.
    * Refer to ReviewDrawer.jsx and the focused regression.
5. Dependency-keyed asynchronous data:
    * Previous data could temporarily be associated with a new request dependency.
    * Corrected in Phase 06.
    * Distinguish observed stale list behaviour from the application-detail case established only by inspection.
6. Account identity:
    * A changed account could retain the previous account’s CV, statement and availability selections.
    * Corrected in Phase 06.
7. Scheduling validation:
    * Known invalid assignments were sent to the server unnecessarily.
    * Corrected in Phase 07.
    * Valid overlaps remain permitted for genuine conflict detection.
8. Stale confirmed schedule:
    * Mutation controls could remain available after SCHEDULE_CONFIRMED.
    * Corrected in Phase 07.
9. Phase 08 D1:
    * Concurrent assessment and outcome mutations.
    * Observed with normal UI interaction in slow mode.
    * Corrected with shared mutation coordination.
10. Phase 08 D2:
    * Publication handler did not sufficiently recheck pending refresh and mutation state.
    * Demonstrated with a TEST-ONLY scripted interaction.
    * Do not describe it as an observed normal-user failure.
11. Phase 08 D3:
    * Reopening the same read-only route did not reload API data.
    * Found through the actual walkthrough.
    * Corrected using the location-key dependency.
    * Phase 07 regression: 1 passed, 4 failed.
    * Final regression: 5 passed, 0 failed.
12. Routes table:
    * Parameterized paths were replaced with concrete seeded IDs after comparison with the lecturer’s grading instructions.

Do not simply paste this candidate list into AI-LOG.md.

For each actual task, explain what was requested, what was discovered, which check identified it, what correction was requested and what evidence verifies the corrected result.

Use actual source-file names and actual verification-output paths.

Where a defect was discovered and fixed during the same assistant run without a separate team instruction, say so. Do not pretend the team independently discovered it.

6.3 Rejected cases

Only record Rejected when an actual proposal or change was rejected.

Possible legitimate project decisions, if supported by the actual conversation, include:

* Rejecting the interpretation that the demo clock must jump in production.
* Rejecting fabricated conflicts in First-Fit scheduling.
* Rejecting modifications to the approved contract or mock merely to make incorrect frontend behaviour pass.
* Rejecting unnecessary PDF-rendering dependencies.
* Rejecting an unapproved major dependency upgrade.

Do not manufacture Rejected cases to increase the rubric score.

“None” is acceptable when nothing was rejected and the checks are explained.

6.4 Evidence provenance

Clearly distinguish:

* Actual team review.
* ChatGPT source-code review.
* Claude-generated integration evidence.
* UI-only walkthroughs.
* TEST-ONLY browser interception.
* Source-code inspection.
* Unexecuted tests.

Never describe an assistant’s Linux tests as tests the team ran on macOS.

Do not describe a report’s expected result as an independently observed test result.

The AI Log is being assembled at the documentation stage. Do not claim that entries were written earlier if they were not.

7. Audit AGENTS.md

Review the existing rules file against criterion 7.

It must cover:

* React and Vite stack.
* React Router.
* Approved forms and CSS strategy.
* Contract-first workflow.
* Frozen contract and mock.
* Relative API paths.
* Authentication and role restrictions.
* API-only business data.
* Loading, error and empty states.
* Validation and error handling.
* Dependency restrictions.
* Responsive and semantic rules.
* The eight Fix these requirements.
* Verification criteria.
* Git practices.
* A clear Never list.

Preserve the existing detailed rules where correct.

Make only factual documentation updates where needed.

Do not invent the exact two Console lines of the original PA#2 rubric if that rubric was not supplied.

Keep the uncertainty clearly documented.

8. Prepare SELF_ASSESSMENT_REPORT.md for PA#3

Replace the PA#2 self-assessment.

Use the lecturer’s actual nine PA#3 criteria:

Criterion	Maximum
The whole main flow, in React	25
Routing, sign-in and shared state	10
Data from the API	10
Forms	10
The contract and the mock	15
Responsive, semantic, valid	5
The brief and the rules file	10
AI-LOG.md	10
Commit history	5
Total	100

The lecturer requires one row per criterion, the marks claimed and concrete evidence pointing to a file, route, contract example or commit.

Also include a short “What we did not manage” section.

8.1 Evidence requirements

For criteria 1–6, use actual Phase 08 evidence such as:

* The complete UI-only walkthrough.
* Independent A01/A02 results.
* Route audit.
* Real mock-mode tests.
* Actual form-validation checks.
* Official contract-check output.
* Mock behaviour tests.
* Rendered HTML and W3C Nu output.
* Responsive measurements.
* Actual source-code locations.

Reference files that actually exist in the repository.

Do not cite a nonexistent file, an external report not included in the submission or an invented commit.

8.2 Git-dependent criteria

Criterion 5 requires the actual contract-before-frontend commit order.

Criterion 9 requires genuine development history.

The .git inside the Phase 08 assistant ZIP is stale PA#2 history containing eight commits and HEAD 8ef8ea0.

It is not evidence of PA#3 commit chronology.

Do not award full marks for these criteria unless the team’s actual repository history is supplied and supports those marks.

Do not infer commit order from the order of the Phase ZIP files.

8.3 Honest scoring

Do not automatically assign 100/100.

Apply the rubric’s actual scoring bands.

The number of passed tests is not the same as the number of rubric points earned.

Provide:

* A reasoned provisional score per criterion.
* Concrete evidence.
* A conservative score scenario when real Git history is unavailable.
* A conditional score scenario if the required chronology and documentation are verified.
* The exact remaining information needed to finalize the self-assessment.

If documentation or Git evidence is missing, mark the score as provisional rather than fabricating certainty.

Do not finalize a misleading total.

The final team-approved total must equal the total used in the submission filename.

Keep the lecturer’s honesty adjustment in mind, but do not manipulate the report to exploit it.

9. Review the submission file structure

The submission must include:

* .git/ containing the team’s actual history.
* client/ containing the React source.
* client/dist/ containing the current production build.
* client/package.json.
* client/package-lock.json.
* client/vite.config.js.
* mock/server.mjs.
* mock/data/.
* Required mock implementation modules.
* docs/api/.
* tools/contract-check.mjs.
* AGENTS.md.
* FRONTEND.md.
* brief.md.
* AI-LOG.md.
* SELF_ASSESSMENT_REPORT.md.

Retain genuine verification evidence referenced by the final documentation.

Review historical PA#2 files separately.

Classify files into:

1. Required for the submission.
2. Required at grading runtime.
3. Verification evidence.
4. Historical PA#2 material.
5. Unnecessary temporary or generated files.

Do not delete historical material or earlier evidence automatically.

Do not remove files referenced by the AI Log or Self-assessment.

Identify old PA#2 evidence references whose corresponding files are missing in the supplied working tree.

Do not fabricate replacement evidence.

Recommend minimal cleanup.

Exclude from the eventual submission:

* node_modules/.
* .DS_Store.
* __MACOSX.
* Temporary archives.
* Temporary caches.
* Duplicate or obsolete build assets.
* External Phase handover reports that are not required submission files.

Do not exclude .git/ or client/dist/.

10. Preserve the team’s actual Git history

The team’s local repository is authoritative.

Do not create, rewrite, backdate, split retroactively or fabricate commits.

Do not replace the team’s .git with the .git from the Phase 08 ZIP.

If actual Git history is supplied, audit:

* Contract commits.
* Mock commits.
* First frontend commits that call the endpoints.
* Commits for each implementation step or group.
* Pre-request commits.
* Contributor identities.
* Documentation changes.
* Changes to docs/api/ and mock/ after frontend implementation.

Use real hashes only.

If actual Git history is not supplied, provide commands for the team to gather the missing evidence.

For example:

git status --short
git log --all --format='%h %ad %an %s' --date=iso-strict
git log --oneline -- docs/api/
git log --oneline -- mock/
git log --oneline -- client/
git log --oneline -- AGENTS.md FRONTEND.md brief.md AI-LOG.md SELF_ASSESSMENT_REPORT.md

Do not treat these commands as a substitute for inspecting the actual results.

11. Dependency and verification limitations

Keep the currently approved dependency versions.

Describe the npm advisories accurately using the Phase 08 audit evidence.

Distinguish development-only dependencies from runtime dependencies.

Do not claim all advisories are fixed merely because the project does not use the affected features or has mitigations.

Provide a concise manual macOS checklist covering:

* Build and preview.
* Six demo accounts.
* Direct routes.
* Actual PDF visual rendering.
* CSV opening.
* Three responsive widths.
* Official contract-check.
* Four mock modes.

Do not claim these checks have been performed until the team supplies their actual results.

12. Final documentation consistency audit

After preparing the documents, cross-check them against:

* Original rubric.
* Final source.
* Approved API Contract.
* Mock fixtures.
* Phase 08 verification evidence.
* Actual task and prompt history.
* Actual Git history, if supplied.

Check:

* Every cited evidence file exists.
* Every route is real.
* Demo credentials match.
* Every claimed score has evidence.
* No obsolete PA#2 requirements are described as PA#3 requirements.
* AI Log does not invent work or checks.
* Product Owner references are genuine.
* The total of the scorecard is correct.
* No placeholder remains unnoticed.
* All required documents are in English.

If the original self-assessment template from Classroom is supplied, follow it. Otherwise use the lecturer’s explicitly stated one-row-per-criterion requirement.

13. Required deliverables

Return two downloadable files.

File 1 — Final documentation package

Suggested filename:

ClubFlow_PA3_Phase09_Final_Documentation.zip

Include the updated:

* FRONTEND.md
* brief.md
* AI-LOG.md
* SELF_ASSESSMENT_REPORT.md
* AGENTS.md, only if modified.

If the documentation-only contract anchor is corrected, include the updated docs/api/README.md and explicitly identify it in the manifest.

Do not include a replacement .git.

Do not duplicate or regenerate unchanged frontend, mock or production-build files merely to create the documentation package.

The documents must be ready to apply to the team’s approved Phase 08 repository.

If any essential information is missing, make the unresolved item conspicuous and clearly label the affected document as pending final team confirmation.

File 2 — Submission readiness report

Suggested filename:

PHASE09_SUBMISSION_READINESS_REPORT.md

Keep this report outside the submission repository.

Include:

1. Summary of completed documents.
2. Rubric coverage of criteria 7–9.
3. Evidence supporting criteria 1–6.
4. Actual prompt-history coverage.
5. AI Log task and correction coverage.
6. Self-assessment reasoning.
7. Missing Product Owner source links.
8. Unverified Git requirements.
9. Remaining macOS verification tasks.
10. Precise file-change manifest.
11. Recommended files to retain or exclude.
12. Final steps for applying the documentation.
13. Final ZIP naming and packaging instructions.
14. A short list of every item the team must still confirm.

14. Final submission ZIP

The required filename format is:

24127295-24127431-24127455_<total>.zip

The IDs are in ascending order.

Do not invent a final self-assessment total.

Do not present a ZIP containing the stale PA#2 .git as a submission-ready PA#3 archive.

If the actual team Git history, missing source links and final self-assessment approval have not been provided, return the documentation package and readiness report only.

The team will apply the files to its actual repository, review and commit the final documentation, and create the final archive from that repository.

15. Strict stopping condition

This is the final documentation phase.

Do not extend the application.

Do not reopen completed implementation phases.

Do not fabricate commit history, verification evidence, source links or assistant prompts.

Prioritize:

1. Compliance with the lecturer’s actual documentation requirements.
2. Preservation of the working technical baseline.
3. Accurate and traceable AI usage records.
4. Honest self-assessment.
5. Correct final submission contents.

The deadline is close. Avoid unnecessary rewriting, excessive report length and duplicate documentation.

Return the actual documentation files and submission-readiness report, not merely a description of what should be written.
````

## 11. Phase 09.1 — A review of the final build: five findings to check and fix

Sent 30 Nov 2026, 16:54 (UTC+7); typed in the message, in Vietnamese. The message forwards a review
of the Phase 08 package that it attributes to GPT. The request as sent is the first block; an
English translation made for this file follows it.

````text
Gpt bạn tôi feedback như thế này cho file zip phase 8 final source code này hãy phân tích và kiểm tra cho thật kỹ rồi khắc phục những cái lỗi đó đi

Ưu tiên

Phát hiện

Ảnh hưởng khi chấm và hướng sửa

1 · Cao

C3 cho publish lịch không thể dùng ở C8. Mình tạo chiến dịch có ba khung 09:00–09:10, 10:00–10:10, 11:00–11:10. Mock trả 200 khi publish, 201 khi Student A nộp A01 và 200 khi shortlist. Sau đó Generate Draft trả 400 với cả 15, 20 và 30 phút. Lúc này locks.availabilityWindows = true, nên Executive cũng không thể kéo dài khung giờ.

Đây là lỗi có thể làm đứt luồng C8–C11. Nên kiểm tra trước khi publish rằng các khung giờ tạo được ít nhất một slot hợp lệ, theo đúng cách thuật toán xếp lịch tính slot. Khi chọn thời lượng ở C4, cũng cần báo ngay nếu thời lượng đó không vừa khung nào. Vị trí chính là mock/lib/campaign.mjs, mock/lib/schedule.mjs và client/src/utils/campaignForm.js.

2 · Cao

C8 yêu cầu Executive chọn ngày, nhưng màn Scheduling khóa ngày. GenerateCard.jsx dòng 57 đặt readOnly. Mình thử API với ngày 25/11/2026 thay cho 24/11/2026 và nhận 400. Test c8-schedule.mjs dòng 92 còn yêu cầu ô này phải có readonly mới tính là đạt.

Cả rubric C8 và Step 4 của project brief đều mô tả thao tác chọn ngày tại bước Scheduling. Giảng viên có thể đánh dấu thiếu thao tác dù test của nhóm xanh. Cần thống nhất cách chọn một ngày phỏng vấn duy nhất giữa C3 và C8, cập nhật contract, mock và test cùng nhau. Chỉ bỏ readOnly sẽ khiến form gửi dữ liệu rồi bị API từ chối.

3 · Trung bình

Một số màn hình diễn giải danh sách rỗng thành lỗi tải. Với MOCK_MODE=empty, API chủ động trả 200 và []. C5 lại hiện “The positions of the campaign could not be loaded”. C3, C4 và C8 cũng dùng cảnh báo “incomplete” hoặc “Parts of the schedule were not returned”. Trên C8, khung giờ 15 phút với thời lượng hiện tại 20 phút cũng có thể tạo slots: [] ngay trong chế độ bình thường.

Tiêu chí 3 yêu cầu trạng thái rỗng có thông báo rõ ràng. Nên hiện đúng nguyên nhân như “Chưa có vị trí để ứng tuyển” hoặc “Không có slot phù hợp với thời lượng 20 phút”. Vẫn có thể khóa thao tác lưu hoặc xác nhận. Riêng C8 nên cho Executive đổi sang thời lượng phù hợp. Kiểm tra ApplyPage.jsx dòng 82 và ScheduleWorkspace.jsx dòng 35, 375.

4 · Trung bình

C3 bỏ sót một quy tắc validation trước khi gửi. Với ngày mở 02/11, ngày đóng 11/11 và đồng hồ mock đang ở 12/11/2026, mình chạy hàm validate() của React và nhận {}. Gửi đúng dữ liệu đó thì API trả 400 tại trường closesOn.

Form đã đặt được lỗi API cạnh trường, nhưng tiêu chí 4 còn chấm việc kiểm tra trước khi gửi. Với chiến dịch đã publish, API có sẵn serverTime. Nên dùng ngày Việt Nam từ giá trị đó để kiểm tra, đồng thời bảo đảm form tạo mới cũng nhận được thời gian từ server. Xem client/src/utils/campaignForm.js dòng 150 và mock/lib/campaign.mjs dòng 156.

5 · Thấp, sửa nhanh

C11 hứa gửi thông báo cho mọi hồ sơ. NotificationsPage.jsx dòng 21 và 33 ghi “each application”. Theo docs/api/09-notifications.md và publishResults(), hồ sơ bị loại ở vòng CV không nhận thông báo kết quả cuối.

Người demo có một hồ sơ rớt CV sẽ thấy lời hướng dẫn không khớp hành vi. Chỉ cần sửa nội dung thành “You receive one notification for each application with a published final decision.”
````

English translation, made for this file ("Gpt bạn tôi" is translated word for word; it may also be
read as "my friend's GPT"):

````text
GPT, my friend, gave this feedback on this Phase 8 final source code zip file. Analyse it and check it very carefully, then fix those errors.

Priority

Finding

Effect on grading, and how to fix it

1 · High

C3 lets a schedule be published that cannot be used in C8. I created a campaign with three windows 09:00–09:10, 10:00–10:10, 11:00–11:10. The mock answers 200 to the publication, 201 when Student A submits A01 and 200 to the shortlisting. Then Generate Draft answers 400 with 15, 20 and 30 minutes alike. At that point locks.availabilityWindows = true, so the Executive cannot lengthen the windows either.

This defect can break the C8–C11 flow. Before publishing, check that the windows produce at least one valid slot, exactly as the scheduling algorithm counts slots. When the duration is chosen in C4, also say at once if that duration fits no window. The main places are mock/lib/campaign.mjs, mock/lib/schedule.mjs and client/src/utils/campaignForm.js.

2 · High

C8 requires the Executive to choose the date, but the Scheduling screen locks the date. GenerateCard.jsx line 57 sets readOnly. I tried the API with 25/11/2026 instead of 24/11/2026 and got 400. Test c8-schedule.mjs line 92 even requires the field to be readonly to pass.

Both rubric C8 and Step 4 of the project brief describe choosing the date at the Scheduling step. The lecturer may mark the action as missing even though the team's tests are green. One way of choosing a single interview date between C3 and C8 is needed, updating the contract, the mock and the tests together. Only removing readOnly would make the form send data that the API then refuses.

3 · Medium

Some screens read an empty list as a loading failure. With MOCK_MODE=empty, the API deliberately answers 200 and []. C5 instead shows "The positions of the campaign could not be loaded". C3, C4 and C8 also use warnings such as "incomplete" or "Parts of the schedule were not returned". On C8, a 15-minute window with the current duration of 20 minutes can also give slots: [] even in normal mode.

Criterion 3 asks for empty states with a clear message. Show the actual cause, such as "No positions to apply for yet" or "No slot fits the 20-minute duration". Saving or confirming can still be locked. C8 in particular should let the Executive change to a duration that fits. Check ApplyPage.jsx line 82 and ScheduleWorkspace.jsx lines 35 and 375.

4 · Medium

C3 misses one validation rule before sending. With opening date 02/11, closing date 11/11 and the mock clock at 12/11/2026, I ran the React validate() function and got {}. Sending exactly that data, the API answers 400 on the closesOn field.

The form already places the API's error next to the field, but criterion 4 also grades checking before sending. For a published campaign the API already provides serverTime. Use the Vietnam date of that value for the check, and also make sure that the form for a new campaign receives the time from the server. See client/src/utils/campaignForm.js line 150 and mock/lib/campaign.mjs line 156.

5 · Low, quick to fix

C11 promises a notification for every application. NotificationsPage.jsx lines 21 and 33 say "each application". According to docs/api/09-notifications.md and publishResults(), an application rejected at CV screening receives no final-result notification.

Someone demonstrating with an application rejected at CV screening will see guidance that does not match the behaviour. It is enough to change the text to "You receive one notification for each application with a published final decision."
````

## 12. Phase 09.1, follow-up — the complete source as one ZIP

Sent 30 Nov 2026, 17:55 (UTC+7); typed in the message, in Vietnamese. The request as sent is the
first block; an English translation made for this file follows it.

````text
Bạn trả về file zip của source code hoàn chỉnh giúp tôi đi. Hình như phản hồi trên chưa có mà đúng không
````

English translation, made for this file:

````text
Please send me the zip file of the complete source code. It looks as if the reply above did not include it, right?
````

## 13. Phase 09.2 — a second review of the final build

Sent 30 Nov 2026, 18:15 (UTC+7); typed in the message, in Vietnamese, with one attached text: a
review of the Phase 09.1 source made with GPT. The typed request is the first block and the
attached text the second, both as sent; an English translation of the typed request and an
English summary of the review, both made for this file, follow them.

````text
Tôi vừa nhờ GPT kiểm tra một lần nữa file final zip code phase 9 bạn trả về. Hãy cân nhắc, phân tích cho thật kĩ nhận định của gpt và chỉnh sửa, hoàn thiện logic source code lại giúp tôi những điểm chưa hoàn thiện, riêng phần commit git và các file md chưa bàn tới. Coi kĩ và trả về file zip code hoàn chỉnh giúp tôi:
````

The text attached to the same message:

````text
Tôi đã giải nén và kiểm tra trực tiếp bản mới ClubFlow_PA3_Phase09_1_Final_Source.zip, đồng thời so sánh với source Phase 08, API Contract và yêu cầu C1–C11 trong rubric gốc của giảng viên.

Nhận định ban đầu: bản Phase 09.1 đã có những thay đổi thực sự trong source code để xử lý cả năm phát hiện của bạn bạn. Tuy nhiên, riêng vấn đề chọn ngày phỏng vấn tại C8 vẫn còn điểm cần xem xét về cách đáp ứng rubric.

Ngoài ra, tôi phát hiện một vấn đề quan trọng về cấu trúc ZIP: bản Phase 09.1 không chứa thư mục .git/. Điều này không ảnh hưởng đến việc chạy ứng dụng, nhưng bạn không được nộp nguyên ZIP này vì giảng viên yêu cầu lịch sử Git.

1. Tổng quan kết quả kiểm tra năm phát hiện

STT	Vấn đề được phát hiện	Đánh giá source Phase 09.1
1	Publish campaign có availability không thể xếp lịch	Đã sửa logic ở cả frontend và mock
2	Không được chọn ngày tại C8	Đã bỏ readOnly, nhưng vẫn giới hạn đúng một ngày
3	Empty state bị diễn giải thành lỗi tải dữ liệu	Đã sửa các trường hợp được nêu
4	Thiếu validation ngày đóng đơn theo thời gian server	Đã sửa ở cả campaign đã publish và clean-start
5	Nội dung Notifications không đúng nghiệp vụ	Đã sửa hoàn toàn

Bản mới không chỉ chỉnh sửa giao diện hoặc thông báo. Claude đã cập nhật đồng bộ API Contract, Mock Server, React source, regression tests và production build. Tôi đang phân biệt những phần được xác nhận bằng đọc code với những phần được kiểm chứng bằng cách thực thi lại.

2. Kiểm tra lại từng lỗi mà bạn của bạn phát hiện

2.1. Lỗi 1 — Campaign có thể publish nhưng không thể xếp lịch

Kết quả: Đã sửa đúng lỗi nghiệp vụ.

Đây là lỗi nghiêm trọng nhất trong năm lỗi vì có thể khiến toàn bộ C8–C11 không thể tiếp tục sau khi Applicant nộp hồ sơ.

Claude đã bổ sung quy tắc mới: mỗi availability window phải chứa ít nhất một interview slot hợp lệ có thời lượng 15 phút, tính theo cùng lưới thời gian mà thuật toán First-Fit sử dụng.

Các file liên quan đã được cập nhật:

File	Nội dung sửa
mock/lib/campaign.mjs	Từ chối publish các window không hợp lệ
client/src/utils/slots.js	Tính slot theo quy tắc của server
client/src/utils/campaignForm.js	Validation trước khi gửi request
client/src/pages/setup/SetupEditor.jsx	Cảnh báo khi duration không phù hợp
client/src/pages/schedule/ScheduleWorkspace.jsx	Cho phép thay đổi duration khi không có slot
docs/api/02-campaign.md	Bổ sung quy tắc nghiệp vụ và Changes

Tôi đã trực tiếp chạy lại bộ kiểm thử mới trên Mock Server của Phase 09.1.

Tình huống	Kết quả thực tế
Ba window dài 10 phút như bạn mô tả	HTTP 400, không publish
Window dài 15 phút nhưng lệch lưới thời gian	HTTP 400
Save as Draft với window chưa hợp lệ	HTTP 200
Ba window 15 phút hợp lệ	Publish thành công
Generate với duration 20 phút khi không có slot tương ứng	HTTP 400
Generate với duration 30 phút khi không có slot tương ứng	HTTP 400
Đổi sang duration 15 phút	HTTP 200, tạo được slot

Ví dụ:

Trước khi sửa — Campaign không thể xếp lịch

Phase 08 vẫn cho Publish, sau đó các window bị khóa khi có application.

Sau khi sửa — Campaign có thể sử dụng duration 15 phút

Phase 09.1 kiểm tra trước khi Publish và vẫn cho chọn lại duration tại C8.

Cách sửa này tốt hơn việc chỉ kiểm tra độ dài của từng window, vì Claude còn tính đến lưới thời gian được sử dụng bởi thuật toán xếp lịch.

Tuy nhiên, quy tắc bắt buộc mọi window phải chứa một slot 15 phút nghiêm ngặt hơn yêu cầu ban đầu là chỉ cần campaign có ít nhất một slot hợp lệ. Đây là quyết định bổ sung của nhóm nhằm tránh Applicant lựa chọn những window không thể dùng được. Claude đã ghi rõ quyết định này trong Contract, không tự nhận đó là yêu cầu nguyên văn của Product Owner.

Cần lưu ý rằng quy tắc mới bảo đảm có slot về mặt thời gian, chứ không bảo đảm tất cả Applicant luôn xếp được lịch nếu thiếu Interviewer hoặc Room. Unassigned vẫn là một trạng thái hợp lệ theo đề bài.

2.2. Lỗi 2 — C8 không cho Executive chọn ngày

Kết quả: Đã sửa về mặt giao diện, nhưng chưa loại bỏ hoàn toàn rủi ro khi đối chiếu rubric.

Tôi đã đọc trực tiếp hai tài liệu gốc:

* Rubric C8: “Scheduling: choose the date, time window and duration”.
* Project Brief Step 4: yêu cầu Executive chọn date, time window và interview duration.

Nhưng Project Brief ở mục Scope cũng quy định mỗi campaign chỉ có một interview date. Theo giải đáp Product Owner trước đây, ngày phỏng vấn và các availability windows bị khóa từ application hợp lệ đầu tiên.

Claude đã xử lý như sau:

<Field
  label="Interview date"
  name="date"
  type="date"
  value={form.date}
  min={interviewDate || undefined}
  max={interviewDate || undefined}
  onChange={(event) => onChange('date', event.target.value)}
  error={errors.date}
/>

So sánh hai phiên bản:

Tiêu chí	Phase 08	Phase 09.1
Ô chọn ngày	Read-only	Date input có thể chỉnh sửa
onChange	Không cho thay đổi ngày	Có
Ngày hợp lệ	Ngày của campaign	Ngày của campaign
Chọn ngày khác	Không chỉnh được	Bị validation từ chối
Giải thích cho Executive	Hạn chế	Có giải thích nghiệp vụ

Điểm quan trọng là min và max vẫn bằng cùng một ngày. Nghĩa là ở Phase 09.1, Executive có thể tương tác với ô ngày nhưng chỉ có đúng một ngày hợp lệ để lựa chọn.

Nếu xét theo nghiệp vụ đã thống nhất với Product Owner, cách triển khai này hợp lý. Nếu giảng viên hiểu C8 là phải cho chọn một ngày khác với ngày cấu hình ban đầu, bản sửa vẫn chưa đáp ứng cách hiểu đó.

Tôi không khuyến nghị mở khóa ngày phỏng vấn một cách tùy tiện vì sẽ mâu thuẫn với availability mà Applicant đã đăng ký.

Nên giữ cách triển khai hiện tại và giải thích rõ quy tắc ngày phỏng vấn duy nhất trong FRONTEND.md, trừ khi giảng viên có xác nhận yêu cầu khác.

2.3. Lỗi 3 — Empty state bị diễn giải thành lỗi tải

Kết quả: Đã sửa các trường hợp bạn nêu, bao gồm trường hợp C8 không có slot trong normal mode.

Tôi đã đối chiếu nội dung cũ và mới trong source code:

Màn hình	Nội dung Phase 08	Nội dung Phase 09.1
C3 – Manage Campaign	The campaign came back incomplete	No positions or availability windows to edit
C4 – Interview Setup	The interview setup came back incomplete	No rooms or interviewers to set up
C5 – Apply	The positions of the campaign could not be loaded	No positions to apply for
C8 – Scheduling	Parts of the schedule were not returned	Nothing to schedule in this answer
C11 – Final Results	The results came without their items	No results to decide in this answer

Claude còn sửa thêm Final Results, mặc dù màn hình này không nằm trong danh sách lỗi ban đầu. Tôi đồng ý với thay đổi đó.

Quan trọng hơn, trong ScheduleWorkspace.jsx, Claude đã loại bỏ điều kiện xem slots: [] là dữ liệu bị thiếu.

Bây giờ hệ thống phân biệt được:

Trường hợp	Cách xử lý
Mock trả HTTP 500	Error state và Retry
Mock empty trả danh sách rỗng	Empty state
Campaign có window hợp lệ nhưng duration không phù hợp	Thông báo không có slot phù hợp, cho đổi duration
Không có application được Shortlist	Thông báo chưa có hồ sơ để xếp lịch
Thiếu dữ liệu cần thiết để xác nhận	Khóa Confirmation để tránh thao tác sai

Đây là cách xử lý phù hợp hơn với Criterion 3 của rubric.

2.4. Lỗi 4 — C3 thiếu validation ngày đóng đơn

Kết quả: Đã sửa đúng ở cả frontend, mock và API Contract.

Trước đây, GET /api/campaign/draft không trả về serverTime. Vì vậy, form tạo campaign mới không có đủ dữ liệu để xác định ngày hiện tại theo đồng hồ nghiệp vụ của server.

Claude đã bổ sung trường này vào working copy.

{
  "serverTime": "2026-11-12T09:00:00+07:00"
}

Frontend sử dụng vietnamDateOf() để chuyển thời gian server thành ngày theo múi giờ Việt Nam, sau đó thực hiện validation:

if (today && !closesOnLocked && form.closesOn < today) {
  add(
    'closesOn',
    `The closing date cannot be before today (${today}).`
  );
}

Tôi đánh giá cách sửa này đúng vì không sử dụng ngày giờ trên máy người dùng để thay thế đồng hồ nghiệp vụ của Mock Server.

Ngày đóng đơn	Ngày server	Kết quả theo validation mới
11/11/2026	12/11/2026	Không hợp lệ
12/11/2026	12/11/2026	Hợp lệ nếu thỏa mãn các điều kiện khác
20/11/2026	12/11/2026	Hợp lệ nếu thỏa mãn các điều kiện khác

Claude cũng xử lý ngoại lệ khi deadline đã bị khóa do campaign đóng đơn, tránh việc Executive không thể publish những thay đổi hợp lệ khác chỉ vì ngày đóng đơn đã nằm trong quá khứ.

Các API examples liên quan đến serverTime đã được cập nhật và có ghi nhận trong ## Changes.

2.5. Lỗi 5 — Notifications hứa gửi thông báo cho mọi hồ sơ

Kết quả: Đã sửa hoàn toàn.

Trong NotificationsPage.jsx, cả phần mô tả đầu trang và phần Empty State đều đã được sửa.

Nội dung mới:

You receive one notification for each application with a published final decision; an application rejected at CV screening gets none.

Điều này nhất quán với nghiệp vụ đã thống nhất:

Application	Nhận thông báo kết quả cuối?
Shortlisted, Final Decision = Pass	Có
Shortlisted, Final Decision = Fail	Có
Chưa công bố Final Decision	Chưa
Rejected at CV screening	Không

Không cần sửa thêm phần này.

3. Tôi phát hiện thêm một lỗi nhỏ trong bản Phase 09.1

Sau khi kiểm tra cả những đoạn code mới được bổ sung, tôi phát hiện một trường hợp biên mà bộ kiểm thử hiện tại chưa bao quát.

C4 có thể cảnh báo sai khi các availability windows tiếp giáp nhau

Mức độ: Thấp — ảnh hưởng nội dung cảnh báo, không làm sai thuật toán xếp lịch.

Các file liên quan:

client/src/utils/slots.js
client/src/pages/setup/SetupEditor.jsx

Giả sử campaign có ba availability windows:

Window	Bắt đầu	Kết thúc
W1	09:00	09:15
W2	09:15	09:30
W3	10:00	10:15

Executive chọn duration 30 phút.

Theo Contract, hai availability windows tiếp giáp của Applicant có thể được gộp thành một khoảng liên tục.

Applicant chọn cả W1 và W2 thì có thể tham gia một interview kéo dài 30 phút.

Tôi đã trực tiếp chạy các hàm JavaScript trong bản Phase 09.1 với bộ dữ liệu trên.

Hàm kiểm tra	Kết quả
windowsWithoutSlot()	Không có lỗi publication
daySlots(windows, 30)	Có slot 09:00–09:30
applicantFree()	true
validateGeneration()	Không có lỗi
windowsLeftWithoutSlot()	Liệt kê cả ba window

Vấn đề nằm ở việc C4 kiểm tra từng window riêng lẻ và hiển thị cảnh báo rằng Applicant chỉ chọn những window đó sẽ không thể được xếp lịch.

Trong ví dụ này, Applicant chọn cả W1 và W2 vẫn có thể được xếp lịch 30 phút.

Thuật toán First-Fit và validation assignment không bị sai. Chỉ có nội dung cảnh báo tại C4 chưa chính xác trong trường hợp này.

Nếu muốn hoàn thiện hơn, chỉ cần yêu cầu Claude điều chỉnh nội dung cảnh báo, nói rõ rằng mỗi window riêng lẻ không chứa đủ một slot, nhưng các window tiếp giáp được Applicant lựa chọn có thể kết hợp với nhau.

Không cần sửa lại Contract hoặc thuật toán Mock Server vì lỗi này.

4. Kết quả kiểm thử độc lập của tôi

Tôi đã trực tiếp chạy lại các bộ kiểm thử sau từ ZIP Phase 09.1 vừa giải nén, trên Node.js 22.16.0.

Official contract-check

124/124

31/31 endpoints, exit code 0

Mock behaviour tests

93/93

0 failed

API Client

18/18

0 failed

Setup Risks

11/11

0 failed

Tôi cũng chạy riêng năm test mới về publication và serverTime. Kết quả 5/5, không có lỗi. Năm test này đã nằm trong tổng số 93 mock behaviour tests.

4.1. Đối chiếu kết quả kiểm thử của Claude

Trong ZIP có thư mục mới:

docs/verification/phase09-1-review-fixes/

Tôi đã đọc các log kiểm thử được lưu tại đây.

Kiểm thử	Phase 08	Phase 09.1
Mock behaviour tests	88/88	93/93
Official contract-check	124/124	124/124
Endpoint coverage	31/31	31/31
Review fixes tests	Chưa có	13/13
Browser regression	491 checks	504 checks
C1–C11 walkthrough	55/55	55/55
Clean-start walkthrough	10/10	10/10
Route audit	29/29	29/29

Claude có cập nhật kỳ vọng của một số test cũ, bởi những trường hợp trước đây được gửi đến API rồi nhận HTTP 400 nay đã bị từ chối ngay tại Frontend. Tôi đã đối chiếu lý do thay đổi này và thấy hợp lý. Các lần chạy chưa đạt ban đầu và những lần chạy lại sau đó vẫn được ghi nhận trong log.

Giới hạn kiểm chứng của tôi: tôi đã thử chạy browser test độc lập nhưng Chromium trong môi trường hiện tại chặn truy cập địa chỉ localhost. Việc cài dependencies bằng cache offline cũng thiếu một package. Vì vậy, tôi chưa tự tái lập được toàn bộ 504 browser checks hoặc production build trong lần kiểm tra này. Các kết quả trình duyệt và build trong bảng trên là bằng chứng do Claude thực hiện.

5. Kiểm tra tính nhất quán của API Contract

Đây là vấn đề cần chú ý vì Phase 09.1 đã sửa Contract và Mock sau khi Frontend được triển khai.

File	Thay đổi
docs/api/README.md	Bổ sung quyết định về slot 15 phút và serverTime
docs/api/02-campaign.md	Quy tắc publication và trường serverTime
docs/api/06-schedule.md	Làm rõ ngày phỏng vấn và trường hợp slots rỗng
mock/lib/campaign.mjs	Hiện thực hai quy tắc mới
mock/test/api-test.mjs	Bổ sung năm test
tools/contract-check.mjs	Không thay đổi

Tôi xác nhận:

* Những thay đổi nghiệp vụ đều có ghi nhận trong ## Changes.
* Các API examples đã được cập nhật tương ứng.
* Không phát sinh endpoint ngoài Contract.
* Official checker vẫn giống từng byte file gốc của giảng viên.
* Không bổ sung dependency mới.

Như vậy, việc sửa Contract lần này có lý do chính đáng là khắc phục thiếu sót trong đặc tả ban đầu, không phải sửa Contract để che giấu lỗi của Frontend.

6. Kiểm tra cấu trúc ZIP và production build

Hạng mục	Kết quả
ZIP giải nén bình thường	Đạt
Tổng số entry	672
React source code C1–C11	Đầy đủ
Mock Server và dữ liệu	Đầy đủ
API Contract	Đầy đủ
Production build mới	Có
Asset JavaScript Phase 08 cũ	Đã loại bỏ
Dependency versions	Không thay đổi
Tài liệu Phase 09	Có
Verification evidence mới	Có
node_modules/	Không chứa
.git/	Không chứa

Checksum thực tế của ZIP:

00592c639ecf52c861cbfa2590eb8710f0d0ce83395a6edd589e8f79f68bc7e0

Production JavaScript mới:

client/dist/assets/index-Lj2YfNoL.js

Checksum của file build khớp với bằng chứng được Claude lưu trong ZIP.

6.1. Các tài liệu vẫn chưa hoàn thiện để nộp

Mặc dù tên ZIP là Final Source, tôi kiểm tra thấy các mục sau vẫn còn placeholder:

Tài liệu	Vấn đề còn lại
FRONTEND.md	14 nguồn Product Owner chưa được điền link
AI-LOG.md	Review tools và commit references chưa điền
SELF_ASSESSMENT_REPORT.md	Vẫn ở trạng thái PROVISIONAL
.git/	Cần sử dụng repository thực tế của nhóm

Những vấn đề này không ảnh hưởng khả năng chạy ứng dụng nhưng ảnh hưởng trực tiếp đến điểm bài nộp.

7. Kết luận cuối cùng

Vấn đề	Mức độ	Trạng thái
Campaign có windows không thể xếp lịch	Cao	Đã sửa
Chọn ngày tại C8	Cao theo phát hiện ban đầu	Đã sửa giao diện, còn rủi ro cách hiểu rubric
Empty state không chính xác	Trung bình	Đã sửa
Validation ngày đóng đơn	Trung bình	Đã sửa
Notifications sai nội dung	Thấp	Đã sửa
Cảnh báo C4 với các window tiếp giáp	Thấp	Còn lỗi nhỏ mới phát hiện
Git history	Quan trọng khi nộp	Chưa có trong ZIP
Tài liệu và Self-assessment	Quan trọng khi nộp	Cần hoàn thiện

Tôi đề xuất sử dụng Phase 09.1 thay cho Phase 08 làm bản source code chính thức của nhóm. Bản mới khắc phục được lỗi nghiệp vụ nghiêm trọng mà bạn của bạn phát hiện, đồng thời không làm thất bại bất kỳ bộ kiểm thử API nào tôi đã chạy lại.

Nếu gửi thêm prompt cho Claude, chỉ nên yêu cầu sửa nội dung cảnh báo C4 đối với các window tiếp giáp và bổ sung regression test tương ứng. Không cần mở thêm một phase audit toàn bộ ứng dụng hoặc thay đổi kiến trúc.

Riêng vấn đề chọn ngày tại C8, tôi nghiêng về giữ nguyên quy tắc một ngày phỏng vấn duy nhất đã thống nhất với Product Owner, thay vì mở khóa ngày rồi gây mâu thuẫn với availability của Applicant.

Source code hiện tại đủ cơ sở để chốt về mặt kỹ thuật sau bản sửa nhỏ trên. Tuy nhiên, chưa nên nộp nguyên ZIP Phase 09.1 vì thiếu .git và các tài liệu vẫn còn những mục cần nhóm xác nhận.
````

English translation of the typed request, made for this file:

````text
I have just asked GPT to check once more the final zip of the Phase 9 code that you returned. Please weigh GPT's assessment and analyse it very carefully, then fix and complete the logic of the source code for me at the points that are not yet complete; the Git commit part and the md files have not been discussed yet. Look carefully and return the complete code zip file to me:
````

English summary of the attached review, made for this file:

````text
Summary of the attached review, made for this file. It is not a translation; the review itself is the block above.

GPT unzipped ClubFlow_PA3_Phase09_1_Final_Source.zip and compared it with the Phase 08 source, the API contract and steps C1–C11 of the rubric.

1. It confirmed that the five findings of request 11 were corrected in the source, the mock and the contract. It quoted the main code: the date field of C8, the closing-date check with vietnamDateOf(), the empty messages of C3, C4, C5, C8 and C11, and the notification text. It called the 15-minute rule stricter than the original need but accepted it as a documented team decision.
2. On C8 it noted that the date field accepts only the campaign's interview date. It recommended keeping the single interview date agreed with the product owners, and explaining it in FRONTEND.md, unless the lecturer asks for something else.
3. It reported one new problem, of low severity. With windows 09:00–09:15, 09:15–09:30 and 10:00–10:15 and a duration of 30 minutes, the note of Interview setup listed all three windows as holding no slot. Yet an applicant who chose both 09:00–09:15 and 09:15–09:30 can be scheduled at 09:00–09:30. It ran windowsWithoutSlot(), daySlots(), applicantFree(), validateGeneration() and windowsLeftWithoutSlot() to show this. It suggested correcting the note's wording and adding a regression test, with no change to the contract or the mock.
4. It ran contract-check again (124/124, 31/31, exit 0), with the mock tests (93/93), the API module (18/18) and setup risks (11/11), on Node.js 22.16.0. It could not run the browser checks or the build: its Chromium blocked localhost, and its offline package cache lacked a package.
5. It noted that the ZIP has no .git folder and must not be submitted as it is. It also noted that FRONTEND.md, AI-LOG.md and SELF_ASSESSMENT_REPORT.md still had placeholders.
````

## 14. Final documentation completion, Git verification and submission preparation

Sent 30 Nov 2026, 19:52 (UTC+7); attached text.

````text
# ClubFlow PA#3 — Final Documentation Completion, Git Verification and Submission Preparation

## 1. Final approved baseline

The final approved technical implementation is:

`ClubFlow_PA3_Phase09_2_Final_Source.zip`

The application is now considered technically complete within the verified project scope. Do not start another implementation phase.

The latest independent review confirmed:

- All C1–C11 main-flow features are implemented.
- Official contract-check: 124/124 examples, 31/31 endpoints, exit code 0.
- Mock behaviour tests: 93/93.
- Shared API-client tests: 18/18.
- Setup-risk tests: 11/11.
- Slot-coverage tests: 10/10.
- Production-build checksums match the recorded evidence.
- Final browser regression in your environment: 507 checks, zero failures.
- Complete UI-only C1–C11 walkthrough: 55/55.
- Clean-start walkthrough: 10/10.
- Route audit: 29/29.

The six issues identified during the subsequent review of Phase 08 and Phase 09.1 have been addressed:

1. Campaign publication could accept availability windows that did not support valid interview slots.
2. The interview date was read-only on the scheduling screen. It is now an interactive date input restricted to the campaign's single valid interview date.
3. Some legitimate empty API responses were presented as loading failures.
4. Campaign publication lacked client-side validation of the closing date against server time.
5. Notification instructions incorrectly implied that every application receives a final-result notification.
6. Interview Setup warnings did not correctly distinguish individually insufficient availability windows from adjacent windows that can jointly contain an interview slot.

Phase 09.2 is the final technical baseline.

Your task is now to complete all required Markdown documentation and provide a complete, practical Git and submission workflow.

## 2. Team information

This is a three-member student team:

| Student ID | Full name |
|---|---|
| 24127295 | Phạm Hoàng Khôi Nguyên |
| 24127431 | Vũ Huỳnh Đăng Khôi |
| 24127455 | Lại Phan Nhật Nam |

Use these exact names and student IDs consistently throughout the documents.

The team intends to distribute its work fairly across the three members so from phase 1-3 will be assigned for 24127295, phase 4-6 for 24127431, phase 7-9 for 24127455, last review and double check source code is for 24127295 and 24127431, and check for md files in general is 24127455. This contribution is based on real assignment for each member during group work



## 3. Freeze the final technical implementation

Do not modify:

- `client/src/`
- `client/dist/`
- `client/package.json`
- `client/package-lock.json`
- `client/vite.config.js`
- `mock/`
- `tools/`
- Existing test scripts.
- Existing genuine verification evidence.

Do not change any business rule, API endpoint, request or response format.

Do not change dependency versions.

Do not rebuild or redesign the application unnecessarily.

Preserve the latest Phase 09.2 API Contract, including all actual Changes entries introduced during Phase 09, Phase 09.1 and Phase 09.2.

This request concerns documentation and submission preparation only.

## 4. Read the original assignment requirements again

Review the original:

- PA#3 rubric.
- ClubFlow final project brief.
- Official contract-check instructions.
- Product Owner clarifications.
- Existing Phase 09 documentation.
- Phase 09.1 and Phase 09.2 corrections.
- Actual requests and responses throughout this Claude conversation.
- Existing PA#2 documentation and lecturer feedback, wherever available.

The lecturer's actual rubric remains authoritative.

Do not use a previous AI-generated summary as a substitute for the original requirements.

## 5. Writing style for all documentation

Write all submission documentation in English, as required by the lecturer.

The documents must sound like they were prepared by university students reflecting on their actual software development experience.

Use natural, clear and straightforward English.

For reflective sections, use the first-person plural, such as:

- We implemented...
- We initially overlooked...
- During our review, we noticed...
- We decided to keep...
- We asked Claude to revise...
- We checked the corrected behaviour by...
- One limitation we still have is...

Avoid:

- Excessively formal corporate language.
- Audit-report language where a simple student explanation is sufficient.
- Generic AI-generated reflections.
- Unnecessary repetition.
- Inflated claims about engineering quality.
- Decorative icons, emojis and unnecessary badges.
- Claims that the application is flawless.
- Claims that every member performed the same amount of work without evidence.

Keep the documentation sufficiently detailed to satisfy the rubric, but concise enough for a lecturer to review efficiently.

Do not reduce required technical evidence merely to make the documents shorter.

## 6. Correctly represent how we used Claude

The student alone themselves directly submitted the implementation requests to Claude throughout the project.

Claude was the primary implementation assistant used for:

- Requirement analysis.
- API Contract preparation.
- Mock Server implementation.
- React implementation.
- Debugging.
- Automated testing.
- Regression corrections.
- Documentation preparation.

For the actual Claude implementation tasks, use:

`Tool: Claude`

Do not invent or include Claude model names or versions (only Claude is fine for the declarement of using which AI during the progress)

Describe the prompts as requests submitted directly by the student to Claude.


Where another AI tool was actually used for review, verification or prompt preparation, distinguish that assistance from Claude's implementation work. Do not incorrectly attribute another tool's findings or tests to Claude.

Do not describe AI-generated tests as tests manually performed by the student.

The documentation should accurately reflect that the student reviewed the implementation, received feedback, selected corrections and submitted further instructions to Claude.

## 7. Complete FRONTEND.md

Return the fully revised `FRONTEND.md` containing exactly the required seven main sections.

### 7.1 Team

Include the three members and student IDs listed in Section 2 of this request.

### 7.2 How to run it

Provide accurate commands for:

- Starting the Node.js mock.
- Installing client dependencies.
- Running the development server.
- Building the production version.
- Running the production preview.
- Running the official contract checker.
- Running the mock in normal, slow, error and empty modes.
- Starting with the clean fixture.

Explain that the mock must be restarted before running tests that depend on the initial fixture.

Use the final Phase 09.2 source and build.

### 7.3 Demo accounts

Preserve the existing six demo accounts and their actual credentials.

Do not change this table unnecessarily because the official checker reads it.

### 7.4 Routes

Preserve the 17 concrete browser routes using actual seeded IDs.

Retain the applicable roles, endpoints, C1–C11 references and preconditions.

Do not replace concrete paths with placeholders such as `:applicationId`.

Update the workflow instructions to reflect the final Phase 09.2 behaviour.

### 7.5 Product Owner decisions

Preserve the 14 decisions supported by the actual Product Owner discussions.

Use only genuine source URLs supplied by the student.

Several decisions may reference the same Facebook discussion.

If the source links have not been supplied, clearly identify the remaining cells that require the student's input.

Do not invent Facebook URLs or claim that a team implementation decision was explicitly mandated by a Product Owner.

Clearly distinguish the single-interview-date rule from the scheduling interface's date selection.

### 7.6 Libraries

Describe the actual approved libraries and the reasons for using them.

Keep dependency versions consistent with the final package.

### 7.7 Not done

Distinguish optional out-of-scope features from actual limitations.


## 8. Complete brief.md

This document is strictly based on the lecturer's requirement that brief.md contains what was actually given to the assistant.

Include all actual Claude implementation requests in chronological order:

- Phase 01.
- Phase 01.1.
- Phase 02.
- Phase 03.
- Phase 04.
- Phase 05.
- Phase 06.
- Phase 07.
- Phase 08.
- Phase 09.
- Phase 09.1.
- Phase 09.2.
- This final documentation request.

Include any additional requests or clarifications actually submitted during the conversation.

Preserve the original wording of the requests.

Do not rewrite earlier prompts to make them look better.

Do not reconstruct prompts from implementation reports.

The heading or introductory note may state that the requests were submitted directly to Claude by the student.

Where a relevant prompt from another assistant is required by the lecturer's AI-disclosure rules, preserve its actual text or identify it as information the student must supply.

Do not silently fabricate a missing request.

Ensure the actual prompts collectively cover all Criterion 7 requirements.

## 9. Complete AGENTS.md

Review the current rules file against the final application and the original rubric.

Preserve the approved React, Vite, React Router, controlled forms and plain CSS decisions.

Ensure the file covers:

- Contract-first development.
- API boundaries.
- Relative API URLs.
- Authentication and authorization.
- Loading, error and empty states.
- Form validation.
- Responsive and semantic requirements.
- Dependency restrictions.
- Testing requirements.
- The lecturer's Fix these list.
- Git practices.
- A clear Never list.

Do not invent the exact PA#2 Console expressions if the original instructions remain unavailable.

Only make necessary documentation corrections.

## 10. Complete AI-LOG.md

Preserve the existing PA#2 section.

Use the required heading:

`## PA#3`

Record every actual implementation task in chronological order, including the most recent Phase 09.1 and Phase 09.2 corrections and the final documentation request.

Use a consistent structure:

- Task.
- Tool.
- Request.
- AI output.
- Kept.
- Changed.
- Rejected.
- How checked.
- Evidence.
- Commit reference.

Use `Tool: Claude` for the actual Claude implementation tasks.

Where separate assistant-review tasks occurred, record their actual tool and scope accurately.

Use natural student reflection, not generic explanations.

For example, explain what was wrong, how it was found, what correction we requested and what the new result showed.

The Changed entries must include the genuine review findings throughout the project, particularly:

- Contract lifecycle corrections.
- Authorization header correction.
- Adjacent interviewer availability spans.
- Preservation of unsaved rejection messages.
- Dependency-keyed asynchronous data.
- Applicant form identity correction.
- Client-side scheduling validation.
- Stale confirmed schedule locking.
- Assessment and outcome mutation coordination.
- Publication mutation and refresh coordination.
- Refreshing a screen when its own navigation link is pressed again.
- Concrete route IDs in FRONTEND.md.
- Preventing publication of unschedulable campaign availability windows.
- Corrected scheduling date interaction.
- Correct empty states.
- Closing-date validation using server time.
- Correct notification instructions.
- Phase 09.2 adjacent-window warning correction.

Use the actual source files and verification evidence.

For the final adjacent-window correction, include the comparison between Phase 09.1 and Phase 09.2, the new slot-coverage tests, and the final regression results.

Clearly distinguish:

- Bugs observed in real UI interactions.
- Bugs found by source-code inspection.
- TEST-ONLY scenarios.
- Claude's own corrections during implementation.
- Student or teammate review findings.
- Independent AI-assisted review findings.

Do not invent Rejected cases.

If nothing was rejected, write `None` and explain what was checked.


For commit references, use real hashes obtained from the team's actual Git repository.

Do not invent hashes or represent the original PA#2 commits as PA#3 commits.

## 11. Complete SELF_ASSESSMENT_REPORT.md

The team's selected self-assessment target for this assignment is:

**95/100**

Do not replace this target with the previous 82/100 or 97/100 scenarios.

Do not automatically change it to 100/100.

Use the following proposed allocation:

| Criterion | Maximum | Target |
|---|---:|---:|
| The whole main flow, in React | 25 | 24 |
| Routing, sign-in and shared state | 10 | 10 |
| Data from the API | 10 | 10 |
| Forms | 10 | 10 |
| The contract and the mock | 15 | 15 |
| Responsive, semantic, valid | 5 | 5 |
| The brief and the rules file | 10 | 10 |
| AI-LOG.md | 10 | 6 |
| Commit history | 5 | 5 |
| Total | 100 | 95 |

Use the lecturer's original self-assessment structure and provide one row per criterion.

For every row, include concise, concrete evidence from actual files, routes, tests and commits.

Use the latest Phase 09.2 verification results rather than outdated Phase 08 figures where they have been superseded.

Relevant results include:

- 124/124 official contract examples.
- 31/31 endpoint coverage.
- 93/93 mock behaviour tests.
- 18/18 shared API-client tests.
- 11/11 setup-risk checks.
- 10/10 slot-coverage tests.
- 507 browser regression checks.
- 55/55 UI-only main-flow walkthrough.
- 10/10 clean-start walkthrough.
- 29/29 route audit.

Include a concise, natural "What we did not manage" section.

The requested score of 95 must remain the team's target, but do not manufacture evidence to justify it.

Do not return another competing target score unless explicitly asked.

## 12. Provide a complete Git workflow for all three members

This is an important part of the request.

The team uses macOS Terminal and needs a clear, practical guide from the beginning.

Provide the exact commands and explanations for the following stages.

### 12.1 Locate the repository

Explain how to:

- Find the real ClubFlow repository in Finder.
- Open Terminal in that directory.
- Verify the current directory.
- Verify whether the folder contains a real Git repository.
- Check the current branch, status and history.

The final Phase 09.2 ZIP does not contain `.git`.

Explain how to apply its updated source files to the team's existing repository without replacing the actual Git history.

If the team has not retained a repository, explain the legitimate recovery options without fabricating PA#3 history.

### 12.2 Configure the actual contributor

Provide commands for each member to configure their own Git identity on the repository copy they actually work on.

Use the following names:

- Phạm Hoàng Khôi Nguyên (24127295)
- Vũ Huỳnh Đăng Khôi (24127431)
- Lại Phan Nhật Nam (24127455)

Explain how each member sets their own real email address.

Use repository-local Git configuration where appropriate.


### 12.3 Inspect existing development history

Provide commands to inspect:

- The complete PA#3 commit history.
- The API Contract history.
- The Mock Server history.
- The React frontend history.
- Documentation history.
- Contributors.
- Actual author identities.
- Commit chronology.

Explain how to determine whether the contract and mock were committed before the frontend code that uses them.

### 12.4 Organize legitimate remaining team contributions

Provide a suggested division of the remaining verification, documentation and submission work among three members.

The division should be reasonably balanced and practical.

Distinguish already completed work from newly assigned tasks.

Do not retroactively assign earlier phases to people who did not perform them.

For every suggested task, identify:

- The responsible member.
- Actual files or evidence they should review or produce.
- Appropriate Git staging commands.
- A descriptive commit message.
- Verification before committing.


Do not create empty commits or artificially split completed work merely to increase the commit count.

### 12.5 Commit commands

Show how to use:

- `git status`
- `git diff`
- `git add` with specific paths.
- `git diff --cached --stat`
- `git diff --cached`
- `git commit -m`
- `git log`
- `git show`
- `git shortlog`

Explain what each command does.

Provide commit-message suggestions that match actual changes, such as:

- Integration of the final source corrections.
- Contract documentation changes.
- Verification evidence.
- Final documentation.
- Self-assessment.

Do not execute or fabricate those commits.

### 12.6 Fill the actual commit references into Markdown files

Explain how to retrieve the short commit hashes and identify the files changed by each commit.

Provide instructions for inserting real references into:

- `AI-LOG.md`.
- `SELF_ASSESSMENT_REPORT.md`.
- Other documents where a Git reference is required.

Avoid circular references to a documentation commit whose hash does not exist yet.

If an earlier task has no separate historical commit, state that honestly rather than inventing one.

### 12.7 Final Git verification

Provide the exact commands for checking:

- The final working tree.
- Repository integrity.
- Actual commit history.
- Actual contributions from the three members.
- Tracked production-build files.
- Required Markdown files.
- Absence of tracked `node_modules`.
- The latest contract documentation changes.

Explain which outputs the student should send back to you for final verification.

## 13. Preserve the latest API documentation

Include the entire latest `docs/api/` Markdown directory in the documentation package.

Preserve the Phase 09.2 version.

Do not revert to the Phase 08 or Phase 09 API Contract.

Ensure the documentation reflects the latest rules concerning:

- Valid 15-minute slots.
- Server-time closing-date validation.
- The single valid interview date.
- Empty slot collections.
- All actual Changes entries.

Do not change executable examples merely for stylistic purposes.

Verify that the official checker still passes against the final source.

## 14. Required deliverables

Return two downloadable files.

### Deliverable 1 — Complete Markdown documentation package

Filename:

`ClubFlow_PA3_Final_MD_Documentation_95.zip`

Organize the files using their actual repository-relative paths.

Include:

- `FRONTEND.md`
- `brief.md`
- `AGENTS.md`
- `AI-LOG.md`
- `SELF_ASSESSMENT_REPORT.md`
- All latest Markdown files inside `docs/api/`.
- Relevant README files required for running and understanding the final project.
- Any other Markdown document explicitly required by the lecturer.

Preserve existing historical PA#2 material where applicable.

Do not include:

- A replacement `.git` directory.
- Another copy of the React source.
- Another copy of the Mock Server.
- `node_modules`.
- Obsolete production builds.
- Temporary reports that are not part of the submission.

The package should be ready to apply to the Phase 09.2 repository.

### Deliverable 2 — Git and submission guide

Filename:

`ClubFlow_PA3_Git_And_Final_Submission_Guide.md`

Write this guide in Vietnamese so that the team can follow the Terminal commands easily.

Include:

1. Where to start.
2. How to locate the existing repository.
3. How to apply the final source ZIP.
4. How to apply the Markdown package.
5. Git identity configuration for each actual member.
6. Suggested balanced division of remaining work.
7. Actual staging and commit instructions.
8. How to inspect and verify commit history.
9. How to fill real commit references into the documents.
10. How to insert the Product Owner links.
11. How to complete the remaining team confirmations.
12. How to verify the 95-point self-assessment.
13. How to build and run the final application.
14. How to run the official contract checker.
15. How to create and inspect the final submission ZIP.

This guide is for the team and does not need to be included in the official submission.

## 15. Final submission filename

The intended final submission filename, after the team verifies and approves its 95-point self-assessment, is:

`24127295-24127431-24127455_95.zip`

The archive must include:

- The complete Phase 09.2 source.
- The final production build.
- Mock Server and its data.
- The latest API Contract.
- The lecturer's original contract checker.
- All mandatory Markdown documents.
- Referenced verification evidence.
- The team's actual `.git` history.

Exclude node_modules, caches, temporary archives, .DS_Store and __MACOSX.

Do not present a documentation-only ZIP as the complete submission.

## 16. Final consistency check

Before returning the documentation package, verify:

- All required Markdown files are present.
- All submission documents are in English.
- Student names and IDs are correct.
- Claude is correctly identified for Claude's implementation tasks.
- The prompts are the actual requests submitted.
- AI Log includes the latest Phase 09.2 correction.
- Test results match genuine evidence.
- API documentation matches Phase 09.2.
- The target self-assessment totals exactly 95.
- Every outstanding source link or commit reference is explicitly identified.
- No contributor identity, Git commit, source link or verification result was invented.

Do not leave unnoticed placeholders.

Where essential information is available only to the team, provide a precise fill-in instruction rather than fabricating it.

The final technical implementation must remain unchanged.

Return the actual downloadable documentation ZIP and the Vietnamese Git and submission guide, not merely a description of the documents.
````


## Supplementary ChatGPT review and final submission request

These are separate from the Claude request sequence above. ChatGPT received the final source ZIP with this request:

```text
claude vừa trả về cho tôi file source code mới bạn coi đã hoàn thiện chưa
```

English meaning: review the new source archive from Claude and check whether it is complete.

For the final documentation integration, the student provided the terminal history and the class Q&A link and asked for terminal-based completion and commit instructions. The resulting documentation corrections are recorded in `AI-LOG.md`, entry 16.

## 15. Git and submission, follow-up — the terminal commands from the start

Sent 30 Nov 2026, 20:10 (UTC+7); typed in the message, in Vietnamese. The request as sent is the
first block; an English translation made for this file follows it. The answer was a walkthrough in
the conversation; it changed no file of the repository.

````text
Vậy giờ tôi phải commit lệnh vào terminal từ đầu như thế nào đây. Hướng dẫn từ đầu cho tới khi hoàn thiện bước cuối cùng đi
````

English translation, made for this file:

````text
So now how do I commit from the terminal, starting from the beginning? Guide me from the start until the last step is finished.
````

## 16. A third review of the final build: weigh it, without changing code

Sent 30 Nov 2026, 20:31 (UTC+7); typed in the message, in Vietnamese: the request, followed in the
same message by a review of the Phase 09.2 source made with GPT. The message as sent is the first
block; an English translation of all of it, made for this file, follows it. The answer was an
analysis in the conversation; no file was changed.

````text
GPT trả về nhận xét thế này cho cái zip code phase 9 final 2 của bạn này bạn phân tích thử coi nhận xét trên có phù hợp hay không rồi trả về phân tích đồng ý hay không đồng ý của bạn, chưa sửa code gì hết
Cao · C3 từ chối một lịch 20 phút hợp lệ

Tạo ba khung 09:00–09:20, 10:20–10:40, 11:00–11:20. Chính hàm xếp lịch của mock tạo được đủ 3 slot 20 phút, nhưng Publish Campaign trả 400 vì khung thứ hai không chứa slot 15 phút theo mốc 09:00. Bản mới đã xử lý lỗi cũ cho phép publish ba khung 10 phút, nhưng điều kiện sửa đang quá chặt.

Để React và mock dùng cùng quy tắc kiểm tra các thời lượng được phép 15, 20, 30 phút. Ca ba khung 10 phút vẫn phải bị từ chối, còn ví dụ ba khung 20 phút ở đây phải publish được. Hai chỗ chính là client/src/utils/slots.js và mock/lib/campaign.mjs.

Vừa · C5 tự kéo người dùng về màn hồ sơ sau khi đã chuyển trang

Trong MOCK_MODE=slow, mình đăng nhập Student B, bấm Submit application, rồi bấm Notifications khi request đang chờ. Trình duyệt đã đến /applicant/notifications. Ngay khi API trả 201, ứng dụng tự chuyển sang /applicant/applications/A09.

Trong client/src/pages/apply/ApplicationForm.jsx, chỉ gọi navigate() nếu người dùng vẫn đang ở đúng form đã gửi. Hồ sơ vẫn được tạo thành công và xuất hiện trong My applications. Kiểm tra cả nhánh tạo mới ở dòng 144 và nhánh hồ sơ trùng ở dòng 148.

C8 còn một điểm cần bằng chứng từ Product Owner. Ô ngày đã bỏ readOnly, nhưng min và max đều bằng ngày phỏng vấn của chiến dịch. Người dùng chỉ chọn được một ngày. FRONTEND.md giải thích rằng PO-03 và PO-06 yêu cầu khóa ngày sau hồ sơ đầu tiên. Nếu đúng nguyên văn quyết định của PO, nhóm nên giữ hành vi này và gắn link bài đăng. Hiện cả hai link vẫn là [TEAM: link], trong khi rubric ghi Executive được chọn ngày ở C8.

Ba vấn đề khác của lần trước đã được sửa: các màn hình hiển thị trạng thái rỗng, C3 kiểm tra ngày đóng theo serverTime trước khi gửi, và C11 mô tả đúng hồ sơ nào nhận thông báo.
````

English translation, made for this file:

````text
GPT sent back this review of your phase 9 final 2 code zip. Analyse whether the review above is right, and send back your analysis of whether you agree or disagree; do not change any code yet.
High · C3 refuses a valid 20-minute schedule

Create three windows 09:00–09:20, 10:20–10:40, 11:00–11:20. The mock's own scheduling function creates all 3 slots of 20 minutes, but Publish Campaign returns 400 because the second window does not hold a 15-minute slot on the grid from 09:00. The new version fixed the old bug that let three 10-minute windows be published, but the condition of the fix is too strict.

Let React and the mock use the same rule, checking the allowed durations 15, 20 and 30 minutes. The case of three 10-minute windows must still be refused, while the example of three 20-minute windows here must be publishable. The two main places are client/src/utils/slots.js and mock/lib/campaign.mjs.

Medium · C5 pulls the user back to the application screen after they have moved to another page

In MOCK_MODE=slow, I signed in as Student B, pressed Submit application, then pressed Notifications while the request was pending. The browser reached /applicant/notifications. As soon as the API answered 201, the application moved on its own to /applicant/applications/A09.

In client/src/pages/apply/ApplicationForm.jsx, call navigate() only if the user is still on the very form that was sent. The application is still created and appears in My applications. Check both the new-application branch at line 144 and the duplicate-application branch at line 148.

C8 still has one point that needs evidence from the Product Owner. The date field no longer has readOnly, but min and max both equal the campaign's interview date. The user can choose only one date. FRONTEND.md explains that PO-03 and PO-06 require locking the date after the first application. If that is the PO's decision word for word, the team should keep this behaviour and attach the link to the post. At the moment both links are still [TEAM: link], while the rubric says the Executive chooses the date at C8.

The three other problems of last time have been fixed: the screens show empty states, C3 checks the closing date against serverTime before sending, and C11 describes correctly which applications receive a notification.
````

## 17. Phase 09.3 — fix the code findings of the third review

Sent 30 Nov 2026, 20:35 (UTC+7); typed in the message, in Vietnamese, after the analysis of
request 16. The request as sent is the first block; an English translation made for this file
follows it.

````text
Vậy bạn hãy điều chỉnh lại các file code cần sửa lại đi lát sẽ dùng terminal ghi đè lệnh file mới lên để cập nhật, vì cái zip hiện tại tôi đang commit git với add mấy file md vào ấy nên bạn sửa độc lập trước đi
````

English translation, made for this file:

````text
Then please adjust the code files that need fixing. Later I will overwrite them with the new files from the terminal to update, because I am committing the current zip to Git and adding those md files, so please fix them separately first.
````
