# ClubFlow — PA#3 front end in React

ClubFlow is the CSC13008 final project: one club, HCMUS Creative Society (HCS), runs one
recruitment campaign, and the React app in `client/` covers the whole main flow, steps C1 to C11
of the PA#3 rubric, for three roles (Executive, Applicant, Interviewer). Every piece of data comes
from the API of `docs/api/`, answered in PA#3 by the mock in `mock/`. The rules the team and the
assistant follow are in `AGENTS.md`; the requests given to the assistant are in `brief.md`.

## 1. Team

| Student ID | Full name |
|---|---|
| 24127295 | Phạm Hoàng Khôi Nguyên |
| 24127431 | Vũ Huỳnh Đăng Khôi |
| 24127455 | Lại Phan Nhật Nam |

How we split the work (our team's assignment):

- Phases 01 to 03 (the contract, the mock, the React foundation with C1–C2): Phạm Hoàng Khôi
  Nguyên.
- Phases 04 to 06 (C3–C9): Vũ Huỳnh Đăng Khôi.
- Phases 07 to 09 (C10–C11, the final audit, the first documentation): Lại Phan Nhật Nam.
- The final review and double-check of the source code: Nguyên and Khôi.
- The final check of the Markdown files: Nam.

`AI-LOG.md` gives the member of each task. The commit history shows who committed what, under
each member's own name.

## 2. How to run it

You need Node.js 18 or newer; the build was checked with 18.20.8 and 22.23.5. Open two terminals
at the repository root.

**Terminal 1, the mock.** It uses Node's built-in modules only, so there is nothing to install. It
answers on <http://localhost:3001/api> and prints one line per request: method, path, status.

```sh
node mock/server.mjs
```

**Terminal 2, the front end in development**, at <http://localhost:5173>:

```sh
cd client
npm ci
npm run dev
```

**Terminal 2, the production build and its preview**, at <http://localhost:4173>. This is the
build that is marked:

```sh
cd client
npm ci
npm run build
npx vite preview
```

The front end calls relative `/api/...` paths only. `client/vite.config.js` forwards `/api` to
`http://localhost:3001` in both `server.proxy` (`npm run dev`) and `preview.proxy`
(`npx vite preview`). `client/dist/` is that build, committed and rebuilt after the last change to
`client/`. The grading run serves `client/dist/` with a static server of its own, which sends any
path that is not a file to `index.html` and forwards `/api` to the mock: it needs neither Vite nor
`npm ci` at that point.

The mock's start-up options are environment variables (`mock/README.md`; `docs/api/README.md`,
section 11). With nothing set it runs the configuration that is marked:

| Variable | Values | Use |
|---|---|---|
| `MOCK_MODE` | `normal` (default, about 150 ms per answer), `slow` (about 2 s), `error` (every request except sign-in answers `500`), `empty` (every list of a successful answer is `[]`) | The four modes: `MOCK_MODE=slow node mock/server.mjs` |
| `MOCK_FIXTURE` | `default`, `clean` | `clean` starts with no campaign, to create one from nothing as the Executive |
| `DEMO_CLOCK` | `step` (default), `fixed` | The deterministic demo clock starts at `DEMO_NOW`, 12 Nov 2026 09:00 (UTC+7). With `step`, confirming the schedule moves it to 09:00 on the day after the interview date, so the interviews have ended; with `fixed` it never moves |
| `PORT` | `3001` (default) | The port |

The PA3 mock modes and clean fixture are started like this, one at a time in terminal 1. Stop the
running mock with Ctrl+C first.

```sh
MOCK_MODE=slow node mock/server.mjs
MOCK_MODE=error node mock/server.mjs
MOCK_MODE=empty node mock/server.mjs
MOCK_FIXTURE=clean node mock/server.mjs
```

`node mock/server.mjs` with nothing set is the `normal` mode and the default fixture.

The PA3 continuous results describe the PA3 contract at commit 90ef7ed. PA4 grades each revised resource independently from its fresh seed (docs/api/README.md §10). Run C1–C11 separately against one continuously running campaign. The command below is the continuous diagnostic.

```sh
node tools/contract-check.mjs
```

There are also optional checks, which are not needed to run or build the app:

- `node mock/test/api-test.mjs` runs the mock's behaviour tests. They start their own mocks on
  ports 3101 and up.
- `node client/tests/api-client.check.mjs` tests the shared API module against a freshly started
  mock.
- `node client/tests/setup-risks.check.mjs` checks when Interview setup asks before saving. It
  needs no server.
- `node client/tests/slots.check.mjs` checks the slot rules of the campaign form and of Interview
  setup against the mock's own functions. It needs no server.

and the browser checks in `client/tests/browser/`, which need Playwright and a Chromium-based
browser from outside this project (`client/tests/browser/README.md`). Their outputs, and those of
the other checks, are kept in `docs/verification/`.

## 3. Demo accounts

Fictional demo credentials. PA4 seeds these accounts with hashed passwords. The PA3 mock omits studentEmpty.

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| `exec` | Executive | `exec@clubflow.test` | `exec-demo` |
| `studentA` | Applicant | `studenta@clubflow.test` | `studenta-demo` |
| `studentB` | Applicant | `studentb@clubflow.test` | `studentb-demo` |
| `studentEmpty` | Applicant | `studentempty@clubflow.test` | `studentempty-demo` |
| `int-content` | Interviewer (Content Writer) | `int-content@clubflow.test` | `int-content-demo` |
| `int-comms` | Interviewer (Communications Officer, Event Coordinator) | `int-comms@clubflow.test` | `int-comms-demo` |
| `int-design` | Interviewer (Visual Designer) | `int-design@clubflow.test` | `int-design-demo` |

PA4 default seed:

- `exec` manages the one campaign, *HCS Recruitment 2026 — Autumn Intake*.
- `studentA` has two applications, A01 (Content Writer) and A02 (Communications Officer).
- `studentB` owns Submitted A09 (Visual Designer).
- `studentEmpty` has an empty list and receives no notifications.
- The three interviewers have no interview until the Executive confirms the schedule.

The name in the first column is what the contract examples write as `{{token:<name>}}`. The data a
freshly started mock holds is described in `docs/api/README.md`, section 9, *Fixtures*.

## 4. Routes

`BrowserRouter`: the path is what the browser shows. Every path opens directly and after a
reload. A path of another role shows "This screen is not available to your account"; a protected
path opened while signed out goes to `/login?returnTo=<that path>` and comes back after sign-in;
any other path shows the not-found screen.

**The routes** (17 paths, each opened directly at 360, 768 and 1280 px by `client/tests/browser/routes-audit.mjs`)

| Path | Role | Steps | Preconditions | Endpoints it calls |
|---|---|---|---|---|
| `/` | everyone (public) | C1 | None. With no published campaign it says "No campaign has been published yet". | `GET /api/campaign` |
| `/login` | everyone (public) | C2 | None. Opened while signed in, it leads to the account's home or to its `returnTo` path. | `POST /api/auth/login` |
| `/executive` | Executive | C2 | Signed in as `exec`. | none of its own |
| `/applicant` | Applicant | C2 | Signed in as `studentA` or `studentB`. | none of its own |
| `/interviewer` | Interviewer | C2 | Signed in as `int-content`, `int-comms` or `int-design`. | none of its own |
| `/executive/campaign` | Executive | C3 | None in the default fixture (the campaign is published and open). Read-only after C9. | `GET /api/campaign/draft` and `GET /api/campaign` to load; `PUT /api/campaign/draft` (Save as Draft, and Discard unpublished changes after a fresh `GET /api/campaign`); `POST /api/campaign/publish` (Publish Campaign); `POST /api/campaign/close-applications` (Close Applications). Preview Campaign calls nothing. |
| `/executive/interview-setup` | Executive | C4 | A published campaign; without one the screen says so and links to *Manage campaign*. Read-only after C9. | `GET /api/interview-setup` and `GET /api/campaign` to load; `PUT /api/interview-setup` (Save Changes) |
| `/applicant/apply/pos-design` | Applicant | C5 | Applications open. Student A has not applied for Visual Designer, so the form opens; for a position already applied for, such as `/applicant/apply/pos-content` for Student A, the existing application (A01) opens instead. While applications are closed the form is not offered and the screen says why. | `GET /api/campaign` and `GET /api/my/applications` to load; `POST /api/my/applications` (Submit application, multipart) |
| `/applicant/applications` | Applicant | C6 | None; Student B sees A09 immediately. Use studentEmpty for the empty-list state. | `GET /api/my/applications` |
| `/applicant/applications/A01` | Applicant who owns it (Student A) | C6 | Student B is told that it is not theirs (the API answers 403). The interview shows after C9, the result after C11. | `GET /api/my/applications/:id` and `GET /api/campaign` (the times of the chosen windows); `GET /api/applications/:id/cv` (the applicant's own CV) |
| `/executive/applications` | Executive | C7 | None. Screening is read-only after C9. | `GET /api/applications` (list, pages and statistics) and `GET /api/campaign` (positions, confirmation); `GET /api/exports/applications` (Export CSV) |
| `/executive/applications/A01` | Executive | C7 | None (A01 is in the fixture). Screening is read-only after C9. | The list above, with the drawer beside it: `GET /api/applications/:id`; `GET /api/applications/:id/cv`; `PATCH /api/applications/:id` (Save note, Save message, Shortlist Candidate, Reject) |
| `/executive/schedule` | Executive | C8, C9 | A published campaign and shortlisted applications to generate a draft; the default fixture already holds a saved draft (below). The date field takes only the campaign's interview date. Confirmation needs no unsaved change and no blocker. | `GET /api/schedule`, `GET /api/interview-setup` (interviewers and rooms for the slot editor), `GET /api/campaign` (the times of the windows) and `GET /api/applications` (its statistics only) to load; `POST /api/schedule/generate` (Generate Draft, then `GET /api/interview-setup` again for the new slot duration); `POST /api/schedule/draft/check` (Apply and check, Remove the interview: every unsaved change, nothing stored); `PUT /api/schedule/draft` (Save Changes); `POST /api/schedule/confirm`, no body (Approve & Confirm Schedule); `GET /api/exports/schedule` (Export CSV). Discard unsaved changes calls nothing. |
| `/interviewer/interviews` | Interviewer | C10 | Lists interviews after C9; before it, it says that the schedule is not confirmed yet. | `GET /api/interviews` (the caller's own interviews of the confirmed schedule, in the API's order) |
| `/interviewer/interviews/A01` (after C9) | Interviewer assigned to that interview (`int-content` for A01) | C10 | After C9. Opened before it, it shows "Interview not found": there is no confirmed interview for A01 yet. Another interviewer's interview is refused (403). | `GET /api/interviews/:applicationId` and `GET /api/campaign` (only for `resultsPublishedAt`) to load; `GET /api/applications/:applicationId/cv`, once the interview itself has loaded; `POST /api/interviews/:applicationId/assessment` (Submit Assessment); `PUT /api/interviews/:applicationId/outcome` (Mark completed, Mark as no-show) |
| `/executive/results` | Executive | C11 | After C9; before it, it says that the schedule is not confirmed yet and links to *Interview Scheduling*. Publication needs every decision recorded and no outcome pending. | `GET /api/results` to load, and again after every decision and outcome; `PUT /api/results/:applicationId` with `{"decision"}` only (Record Pass, Record Fail); `PUT /api/interviews/:applicationId/outcome` (Mark completed, Mark as no-show); `POST /api/results/publish`, no body (Publish Results) |
| `/applicant/notifications` | Applicant | C11 | None; the notifications appear when the results are published (C11). | `GET /api/notifications` (the caller's own, newest first as the API orders them) |

The paths use ids that a freshly started mock has (default fixture). On every path, a session
restored after a reload is confirmed once with `GET /api/auth/me`. Pressing the link of the
public campaign, My applications, Notifications or My interviews while that screen is shown reads
it again from the API, so a change made meanwhile by another person is shown. Screens that can
hold unsaved work do not read again on their own link (section 7).
Signing out sends no request. `GET /api/campaign` is public: a visitor's request has no
`Authorization` header, and a signed-in user's request carries the token like every other one.
A CV and the CSV export are fetched with the token and handed to the browser from memory; their
API addresses are never used as links, because a link cannot carry the token.

The search, filters, order, page and page size of Application Review are kept in the address
(`?q=&status=&positionId=&sort=&page=&pageSize=`), so a reload, Back and Forward, and opening or
closing the drawer keep them.

Interview Scheduling keeps its unsaved changes in memory only, one per application: each is
checked by the server when it is applied, and the list then shows the draft as it would be after
saving them, marked as not saved. They are stored together with *Save Changes*, never by
themselves. Leaving the screen with unsaved changes asks first (a link of the app opens a dialog;
a reload or closing the tab gets the browser's own question). Back and Forward of the browser are
not intercepted. The export is always the stored schedule. An assignment that the returned data
already shows to be invalid (a slot outside the applicant's windows, an interviewer not assigned
to the position or not available for the whole slot, a room not selected, a missing choice) is
refused next to its field before anything is sent; one that is valid but overlaps another
interview is sent, and the server marks the overlap as a conflict. Once a change is answered
`409 SCHEDULE_CONFIRMED`, the screen stays read-only and offers *Load the confirmed schedule*.

What Interview Scheduling needs before each action, as the API decides it:

- a published campaign: without one the screen says so and links to *Manage campaign*;
- for *Generate Draft*: the date, the time window and the slot duration. The Executive chooses the
  date in a real date field, which is how this screen covers "choose the date" of C8. A campaign
  has one interview date, though: it is set in *Manage campaign*, applicants chose their windows
  for it, and it is locked from the first application (PO-03, PO-06). The field therefore accepts
  only that date, and another date is refused next to the field before anything is sent. At least
  one slot of the duration must lie in the time window. When no slot of the current duration fits the availability windows, the screen says so
  and *Generate Draft* stays available with a shorter duration: the note names the durations
  with which every window holds a slot of its own;
- shortlisted applications: without any, *Generate Draft* is off and the screen links to
  *Application Review*;
- a generated draft before *Edit*, *Resolve* and *+ Assign Slot* (the API answers
  `409 SCHEDULE_NOT_GENERATED` while there is none);
- for *Approve & Confirm Schedule*: no unsaved change, and no blocker. The screen lists the
  blockers the API returns with where each is cleared: applications still open and unpublished
  campaign changes in *Manage campaign*, applications not reviewed in *Application Review*
  (filtered on *Submitted*), interviews unassigned or in conflict in the list itself. Nothing is
  cleared or bypassed by the screen.

What the C10 and C11 screens need, as the API decides it:

- *My interviews* and an interview: a confirmed schedule. Before it the list says the schedule
  is not confirmed yet and an interview's address answers that there is no confirmed interview
  (404). An Interviewer opens only the interviews assigned to them, and their CVs; another
  interviewer's is refused (403) and its CV is never requested.
- *Submit Assessment* is offered when the interview has ended on the server's clock (`finished`;
  the browser's clock is never used), no assessment exists yet, the outcome is not a no-show, and
  `GET /api/campaign` says the results are not published. If the campaign cannot be loaded,
  nothing is offered until *Retry*. The written assessment is required; the three scores (1 to 5)
  and the recommendation are optional and are sent as `null`, never as 0. One assessment per
  interview, not editable afterwards; submitting it records the outcome *Completed*.
- *Mark completed* and *Mark as no-show* (with an optional note of at most 300 characters) need an
  interview that has ended and results that are not published. A no-show, and any change of an
  outcome already recorded, is asked first. An interview with an assessment cannot become a
  no-show; *Completed* does not create an assessment.
- *Final Results*: a confirmed schedule; before it the screen shows the prerequisite with *Go to
  Interview Scheduling*. A decision may be recorded or changed (never removed) from the
  confirmation until publication, also without an assessment, while the outcome is pending, after
  a no-show, and before the interview has ended. *Publish Results* needs every application decided
  and no outcome pending (the API's blockers, each with a button to the card where it is dealt
  with) and a returned list of items; completed interviews without an assessment are a warning
  only. Publication happens once, for the whole campaign, after a summary; afterwards decisions,
  outcomes and assessments are read-only everywhere, and a screen whose change is answered
  `409 RESULTS_PUBLISHED` stops offering changes at once, keeps what was typed and offers the
  published state.
- *Notifications*: the server creates one in-app notification per decided application when the
  results are published; none before, none for an application rejected at CV screening. There is
  no unread state, no deletion and no e-mail.

**The main flow, C1 to C11, through the app's own links**

1. C1: `/` shows the published campaign, or says that none is published yet.
2. C2: *Sign in* in the navigation, as the Executive of section 3. Sign-in lands on `/executive`
   (or on the path that asked for it).
3. C3: *Manage campaign* in the navigation or on the Executive home. The form is the working
   copy on the server. *Save as Draft* stores it without changing the public page; *Preview
   Campaign* shows the form's values laid out like the public page and sends nothing; *Publish
   Campaign* makes the form public in one step. After publishing, the links *View the public
   campaign*, *Continue to Interview setup* and *Continue to Application review* lead on.
   *Close Applications* is offered while applications are open. Before publishing, the form also
   checks that the closing date is not before the server's date (`serverTime`) and that one slot
   duration of 15, 20 or 30 minutes gives every availability window an interview slot of its own.
4. C4: *Interview setup* in the navigation. It needs a published campaign and says so, with a
   link back to *Manage campaign*, while there is none. *Save Changes* stores the slot duration,
   the rooms and every interviewer's positions and availability. When the chosen duration leaves a
   window without a slot of its own, a note next to the duration says so. It lists apart the slots
   that lie across windows that touch, which an applicant gets only by choosing every one of those
   windows, and the windows that no slot reaches. It also names the durations with which every
   window holds a slot of its own.
5. For the PA4 six-interview walk, sign in as Student B and submit Content Writer (A10); optionally also submit Communications Officer (A11). Review A09 and every new submission in C7. C5: *Apply* on a position of the public campaign. A visitor signs in first (as Student A or B
   of section 3) and returns to the form of that position. *Submit application* sends it; the
   application's own page opens with the id the server gave it. Applying again for the same
   position opens the existing application instead.
6. C6: *My applications* in the Applicant's navigation: one card per application, each with its
   own page, its CV, and the interview and final result once the club makes them official.
7. C7: *Applications* in the Executive's navigation is *Application Review*: the statistics of the
   campaign, the list with its search and filters, and the application opened in the drawer
   beside the list, with its CV, the private note, *Shortlist Candidate* and *Reject*.
   *Continue to Interview Scheduling* (offered once at least one application is shortlisted)
   leads to the schedule.
8. C8: *Schedule* in the navigation, or *Continue to Interview Scheduling*, is *Interview
   Scheduling*: the parameters (the interview date, the time window, the slot duration) and
   *Generate Draft*, the state and timestamps of the schedule, the counts by status, what blocks
   confirmation, one row per shortlisted application with *Edit*, *Resolve* or *+ Assign Slot*,
   the slot editor, *Save Changes*, *Discard unsaved changes* and *Export CSV*.
9. C9: *Approve & Confirm Schedule* on the same screen, once nothing blocks it, after a summary.
   The confirmed schedule stays readable and exportable there; *Continue to Final Results* leads
   to *Final Results* (C11).
10. C10: signed in as an Interviewer of section 3, *My interviews* in the navigation lists the
    interviews assigned to them, earliest first, with the outcome and whether an assessment was
    submitted. Each card links to its interview: the applicant's statement and CV, *Submit
    Assessment*, and the outcome actions. *All my interviews* leads back.
11. C11: *Results* in the Executive's navigation (or *Continue to Final Results*) is *Final
    Results*: the statistics, what blocks publication and the warnings, one card per shortlisted
    application with its assessment, outcome and final decision kept apart, *Record Pass*, *Record
    Fail*, the outcome actions, and *Publish Results*.
12. C11: *Notifications* in the Applicant's navigation lists the notifications of the published
    results; *Open application A01* opens that application in *My applications*, which shows
    *Passed* or *Not selected* once the results are published (an unpublished decision is never
    shown).

**PA4 six-interview walkthrough.** A freshly seeded PA4 campaign already holds a saved draft with every kind of row (`docs/api/README.md`, section 9.1):
A03 and A05 are *Conflict* (Vũ Thanh Trúc interviews both at 09:00–09:20), A04 is *Proposed*, A06
is *Unassigned* (between 09:00 and 12:00 no slot suits both the applicant and the interviewer for
Event Coordinator), and A01, A02 and A09 have no rows while their screening status is Submitted. Signed in as
`exec`, *Schedule* shows them with the blockers: applications open, A01, A02 and A09 not reviewed, A06
unassigned, A03 and A05 overlapping. One way through:

1. *Resolve A05*: start time 09:20, *Apply and check*. *+ Assign Slot to A06*: 15:00, Trương Mỹ
   Duyên, A101 (outside the generation window, which a slot assigned by hand may be). *Save
   Changes*.
2. *Review A01* in the blocker list: *Shortlist Candidate* for A01 and A02 in the drawer. Reject A09. If B applied during C5, reject the new A10 (Content) and A11 (Communications, if created) separately, then open
   *Schedule* again: A01 and A02 are two unassigned rows. *+ Assign Slot* for each (for example
   A01 at 09:00 with Phạm Quang Huy in B203, A02 at 09:20 with Trương Mỹ Duyên in A101), then
   *Save Changes*. *Generate Draft* would place them too, but it replaces the whole draft,
   including the slot of A06 assigned by hand.
3. *Go to Manage campaign to close applications* in the blocker list, *Close Applications*, then
   *Schedule* again: nothing blocks confirmation; *Approve & Confirm Schedule*.

A generated draft never has a conflict (First-Fit places nothing that overlaps). To show one
after generating, *Edit* a row onto the slot of another row of the same student, interviewer or
room (A02 onto A01's 09:00, for example) and *Apply and check*: both rows become *Conflict* and
name each other. *Save Changes* may store it; it then blocks confirmation until it is resolved.

**After the confirmation: interviews, results and notifications.** In the mock's default run
(`DEMO_CLOCK=step`) the confirmation moves the demo clock to the morning after the interview date,
so every interview has ended and can be assessed (`mock/README.md`). With the schedule confirmed
as above, one way through:

1. Sign in as `int-content`: *My interviews* lists A01 and A04. Open A01, read the statement and
   the CV, write the assessment (scores and recommendation optional) and *Submit Assessment*.
   Open A04 and *Mark A04 completed* without an assessment. Do the same for the other
   interviewers' interviews, or leave some pending.
2. Sign in as `exec`, *Results*: the blockers name the applications without a decision and the
   interviews without an outcome. *Record the outcome of …* leads to *Mark completed* or *Mark as
   no-show*; *Decide …* leads to *Record Pass* and *Record Fail* (A01 *Pass* and A02 *Fail*, for
   example). With no blocker left, *Publish Results* shows the summary, then publishes.
3. Sign in as `studentA`: *Notifications* has one notification for A01 and one for A02, and *My
   applications* shows A01 *Passed* and A02 *Not selected*.

With `DEMO_CLOCK=fixed node mock/server.mjs` the clock stays on 12 November 2026: the interviews
of 24 November have not ended, so the assessment form and the outcome actions are not offered,
while a final decision can already be recorded.

`/dev/components` exists only under `npm run dev` and shows the shared components for the
developers; it is not in the build.

## 5. Product owner decisions

The source links below point to the class Facebook Q&A post supplied by the team. Individual comment permalinks were not recovered. The decisions are based on the replies the team supplied as text; PO-10 also includes our own provisional interpretation.

**Confirmed product-owner requirements.** As the team received them; the contract follows them.

| Decision | What it decided | Cited in `docs/api/` | Source |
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

**The provisional interpretation (not confirmed by the product owners).** PO-10 does not say what
publishes CV screening results. For this milestone the team decided that *Shortlist Candidate*
and *Reject* record the screening decision and publish it for that one application at once, with
no separate publication step; saving an internal note publishes nothing. This is the team's
reading, kept open to confirm with the product owners. It is not the publication of final
results, which happens once for the whole campaign (PO-09).

**One interview date, and the date field of Interview Scheduling.** That a campaign has a single
interview date, set by the Executive and locked from the first valid application, comes from the
product owners (PO-03, PO-06). That the scheduling form shows this date in a date field which
accepts nothing else is our own interface decision, so that C8's "choose the date" is an action on
the screen without breaking that rule. No product owner asked for the field. The brief states
the same scope: "one interview date per campaign" (section 4, *Scope*), while Step 4 of its main
flow has the Executive select "a date, time window, and interview duration"; the field is that
selection, limited to the one date.

**Team decisions where the brief and the product owners leave room** (not product-owner
requirements; the list with where each applies is `docs/api/README.md`, section 12): a published
version and an Executive working copy of the campaign; *Close Applications* sets the closing date
to the day of the close, and applications are never reopened; saved but unpublished campaign
changes block confirmation; one slot duration of 15, 20 or 30 minutes gives every published
availability window an interview slot of its own; an assignment that breaks availability or qualification is refused, one that only
overlaps another is saved as a conflict; generating a draft replaces hand-made assignments and a
new slot duration clears the draft; an interview has an outcome (pending, completed, no-show)
beside its optional assessment; no sign-out endpoint and fixed demo tokens. The demo clock and the
two fixtures belong to the test environment, not to the product (`docs/api/README.md`, sections
5.3, 9 and 11).

## 6. Libraries

The versions are pinned in `client/package.json` and resolved in `client/package-lock.json`.

| Library or approach | Version | Why |
|---|---|---|
| `react` | 18.3.1 | The UI library the assignment asks for. |
| `react-dom` | 18.3.1 | Renders the React tree in the browser. |
| `react-router-dom` (with `react-router` 6.30.6 and `@remix-run/router` 1.23.4) | 6.30.6 | Routing with `BrowserRouter`: nested routes, role guards, links, `returnTo`. Version 6 runs on Node 18; version 7 requires Node 20. |
| `vite` (development only) | 5.4.21 | Dev server, build and preview, with the `/api` proxy. Version 5 supports Node 18. Not needed at grading time, when `client/dist/` is served by a static server. |
| `@vitejs/plugin-react` (development only) | 4.7.0 | JSX and fast refresh for Vite. |
| Native controlled forms | — | Every form is a controlled React form with its own checks; no form library. |
| Plain CSS | — | `client/src/styles/`, with the PA#2 design tokens; no CSS framework or UI library. |
| Native Fetch API | — | One request function in `client/src/api/client.js` (the token, the error shape, cancelling), used by one file per part of the API in `client/src/api/`; no HTTP library. |
| React Context and hooks | — | One context for the signed-in user and the token (`client/src/auth/AuthContext.jsx`), hooks for data (`client/src/hooks/useApiData.js`); no state library. |
| Verification tools, outside the app | Playwright (the checks ran with 1.63.0) and the W3C Nu HTML Checker (`vnu.jar` 26.11.28) | Used only by the optional checks of `client/tests/browser/` and to validate the rendered HTML. Not installed by `npm ci`, not in `client/package.json`, not needed to run or build the app. `client/tests/*.check.mjs` use Node's built-in modules only. |

## 7. Not done

**Missing mandatory functionality.** None known. Every step from C1 to C11 has its screens. It was
walked through the app's own links and buttons on a freshly started mock, in the assistant's
environment, last on the final build
(`docs/verification/phase09-3-third-review/final-regression/walkthrough-c1-c11/`).

**Left out on purpose (optional or outside the scope).** Editing or withdrawing an application and
editing an assessment (PO-12); automated e-mail (PO-13); what the brief lists under *Not
Building*, among it self-service registration and account recovery, university account
verification, several clubs or simultaneous campaigns, and single sign-on; a real server, a
database and external file storage (PA#4 replaces the mock with an Express server). None of these
is a missing PA#3 feature. Security in PA#3 is the front end behaving correctly with the mock's
token, as the rubric asks; the app is not production-secure.

**Known limitations of the implementation.**

- Unsaved changes of *Interview Scheduling* are protected against the app's own links, a reload
  and closing the tab, but not against the browser's Back and Forward buttons or *Sign out*.
- Screens that can hold unsaved work (Manage campaign, Interview setup, the review drawer,
  Interview Scheduling, Interview Detail, Final Results) do not read the API again when their own
  link is pressed, since that would discard the work; they update after each change, and their
  *Retry* or *Load the latest…* brings the server's state. The four read-only screens of section 4
  do read again.
- The npm advisories of the approved versions remain (`npm audit`, 30 Nov 2026: 4 packages, 1 high
  and 3 moderate). In the app's bundle: two moderate advisories of `react-router`, through
  `react-router-dom` (an open redirect through a backslash in a path, which `returnTo` refuses, and
  one of server-side rendering, which the app does not use). In development only: `vite` (high)
  and `esbuild` (moderate). Every fix is a major upgrade that the team has not approved; nothing
  was upgraded (`docs/verification/phase08-final-audit/dependencies/`).

**An interpretation the marker may read differently.** C8 asks to "choose the date". Our date
field accepts only the campaign's one interview date (PO-03, PO-06; section 5), so in practice
there is a single valid choice. The brief's own scope has "one interview date per campaign"
(section 4).

**Not verified.**

- The full browser walkthrough was recorded in Claude's Linux environment. On 30 November 2026,
  we ran the slot checks (10/10), setup checks (11/11), official contract checker (124/124,
  31/31 endpoints), and a matching production build on a MacBook Air M3. We started Vite preview;
  a complete local browser walkthrough was not recorded. The local mock behaviour suite was
  interrupted before completion; the 93/93 result is from Claude's saved run
  (`docs/verification/team-final-check/README.md`).
- That a browser's PDF viewer displays the CVs: the PDF bytes and the protected opening and
  downloading were verified against the server's files, but the rendering in a PDF viewer has not
  been observed in any recorded check.
- Safari, Firefox and real mobile devices; the checks ran in Chromium (Chrome for Testing).
- The lecturer's grading container: approximated with a static server and one CPU, without its
  512 MB limit.
- The wording of the two Console lines of the PA#2 rubric, which was not among the materials: the
  checks used the two lines recorded in PA#2's `TEST_GUIDE.md` (`AGENTS.md`, section 11, item 17).

## Changes

2026-12-05 · Updated PA4 demo accounts, applicant list, independent checks and six-interview C1–C11 walkthrough.

### PA4 Express integration (2026-12-05)

The production build uses the relative API client above. Start Express on port 3001 before Vite preview. Chromium verification uses the separate scripts in `client/tests/pa4/`. For a disposable freshly seeded development database, run the walkthrough with `node tests/pa4/walkthrough.mjs` in client/ while the API and preview are running. Set APP_URL to the preview URL, PLAYWRIGHT_MODULE to an installed Playwright ES module, and CHROME_PATH to Chromium. The test creates applications, confirms six interviews and publishes results. After the walkthrough, stop the API only and run `node tests/pa4/restart.mjs` with the same development database and preview. It runs its own API processes and verifies persistence and the expired-session prompt after signing-key rotation.
