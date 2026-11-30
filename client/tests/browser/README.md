# Optional browser checks of C1 to C11

These scripts drive the built app in a real browser against the real mock API and print one
`PASS` or `FAIL` line per check. They are verification tools only: the application does not need
them to run or to build, and nothing here is imported by `client/src/`.

## What they need from outside this project

- **Playwright** (the `playwright` package, checked with 1.63.0). It is deliberately not in
  `client/package.json`. Either install it somewhere of your own (`npm install playwright` in an
  empty folder outside the repository) and point `PLAYWRIGHT_MODULE` at its `index.mjs`, or have
  it resolvable as `playwright` from where Node looks.
- **A Chromium-based browser** that Playwright can start: its own download
  (`npx playwright install chromium`) or an installed Chrome named with `CHROME_PATH`.
- Node.js 18 or newer, the built app (`npm ci` and `npm run build` in `client/`), and ports 3001
  and 4173 free. The scripts start and restart `mock/server.mjs` themselves, with the fixture,
  mode and clock each check needs, and start `vite preview` unless `APP_URL` names a running app.

## Running

From the repository root, one script at a time:

```sh
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs node client/tests/browser/c3-c4-default.mjs
```

| Script | What it covers |
|---|---|
| `c3-c4-default.mjs` | Default fixture: the campaign form with its locks, rows, Save as Draft, Preview Campaign, Publish Campaign, both ways of discarding, Close Applications; the interview setup with positions, spans, rooms, slot duration; local and API validation; requests sent; 360, 768 and 1280 px. |
| `c3-c4-clean.mjs` | `MOCK_FIXTURE=clean`: no campaign yet; creating, publishing, then setting up the interviews. |
| `c3-c4-readonly.mjs` | After the schedule is confirmed (prepared through the API) and after applications closed by the calendar (`DEMO_NOW`). |
| `c3-c4-modes.mjs` | `MOCK_MODE=slow`, `error` and `empty`. |
| `c4-adjacent-spans.mjs` | Interview setup asks before saving when an availability span is split, and the mock then clears the draft assignment the split cuts through. |
| `c5-c6-applicant.mjs` | Default fixture: My applications of Student A (A01 and A02 apart, another student's and a missing application), then Student B applies from the public campaign: missing and invalid values, a PNG named `.pdf`, a PDF one byte over 5 MB, a PDF of exactly 5 MB, 301 words, two windows, a valid application, a second position, a duplicate found before sending and a real 409 duplicate, and a real 409 `CAMPAIGN_CLOSED` after the Executive closes applications. |
| `c5-api-errors.mjs` | How the application form places the API's own field messages (a TEST-ONLY 400 with six fields), and the same form accepted once the interception is removed. |
| `c5-identity.mjs` | A session restored from the browser's storage and corrected by `GET /api/auth/me` after the form is on the screen: for the same account the details follow the API and everything the student entered stays (an edited phone, the motivation, the windows, the CV); for another person's account the form starts again, keeps nothing entered under the other identity, and says so. |
| `c6-later-stages.mjs` | Default fixture: a draft schedule, a confirmed schedule, decisions recorded and then published, all prepared through the API; what My applications shows at each step. |
| `c7-review.mjs` | Default fixture: statistics, search with and without diacritics, both filters, the four orders, pages, the drawer as a child route, Back and Forward, the CV from memory and its download, notes, decisions, the export, and screening after the schedule is confirmed. |
| `c5-c7-modes.mjs` | C5 to C7 in `MOCK_MODE=slow`, `error` and `empty`, and with no campaign, before the opening date and after the closing date. |
| `c5-c7-corrections.mjs` | Two corrections of the C8–C9 phase: Save note on a shortlisted application keeps a message typed for a later rejection (only a sent Shortlist Candidate removes it); a new query of Application Review, or another application of My applications, never shows the answer of the previous one, also when answers arrive late or out of order, while a refresh of the same query keeps its rows marked as updating. |
| `c8-schedule.mjs` | Default fixture, C8: the seeded draft (counts, reasons, conflicts, blockers), A01 and A02 shortlisted in Application Review, Generate Draft with refused and valid parameters, a new slot duration seen in Interview setup, Edit, Resolve, + Assign Slot outside the time window, removal with three nulls, conflicts of each type, an invalid assignment refused on its field before sending (and the API refusing the same assignment with the same words), Save Changes, Discard, leaving with unsaved changes, the CSV of a draft. |
| `c8-corrections.mjs` | Two corrections of C8 made in the C10–C11 phase: an assignment the returned data shows to be invalid (a slot outside the applicant's windows, an interviewer whose one span does not hold the slot, an empty choice) is not sent, while a valid one that only overlaps another interview is checked by the server and shown as a conflict; a room deselected in another session gets the server's real 400 on its field; and a screen loaded before the confirmation stays read-only once a change is answered 409 `SCHEDULE_CONFIRMED` (the confirmation made through the API), keeping the unsaved change for reference, Export CSV and Load the confirmed schedule. |
| `c9-confirm.mjs` | Default fixture, C9: every blocker produced and cleared through the screens, a real 409 `CONFIRMATION_BLOCKED` from a second tab, the confirmation, the confirmed schedule after a reload, the CSV, Manage campaign, Interview setup, Application Review and the schedule opened before (refused saves) and after the confirmation (read-only), and what Student A sees. |
| `c8-c9-modes.mjs` | C8 and C9 with the clean fixture (no campaign, no application, nothing shortlisted, no draft, a first draft), in `MOCK_MODE=empty`, `slow` and `error`, and failures while unsaved changes are on the screen (the mock restarted in error mode). |
| `c10-interviews.mjs` | Default fixture, C10: before the confirmation (no interview, no detail or CV of a draft-schedule application), then on a schedule confirmed through the API: each interviewer's own list in the API's order, the detail by link, reload, Back and Forward and direct address, privacy, another interviewer's interview and CV refused, the CV with the Bearer token, its download and the switch between applications, the assessment form (missing comments, invalid scores, comments only, a full one, one request for two presses, Completed, no editing), No-show with a note, a stale tab refused with `APPLICANT_ABSENT`, outcome changes both ways, Completed without an assessment still open for one, the 300-character note; then `DEMO_CLOCK=fixed`: interviews that have not ended, the real `INTERVIEW_NOT_FINISHED` through the API, and a decision before the end. |
| `c11-results.mjs` | Default fixture, C11: Final Results and Notifications before the confirmation; then four kinds of interview prepared through the API; one card per application, the assessment, outcome, recommendation and decision apart, the statistics, blockers and the missing-assessment warning, decisions without an assessment, while pending, after a no-show, changed but never removed, outcomes recorded by the Executive, the confirmation summary, one publication, read-only afterwards; stale Final Results and interviewer tabs answered `RESULTS_PUBLISHED`; what Student A and Student B see (results, notifications, privacy, a rejected application); and a real 409 `PUBLICATION_BLOCKED` on a screen left out of date by restarting the mock. |
| `c10-c11-modes.mjs` | C10 and C11 in `MOCK_MODE=slow` (loading and pending states, one request each), `error` (Retry, the session kept), failures of the assessment, the outcome, a decision and the publication with typed values kept (the mock restarted in error mode), and `empty` (an empty list, a confirmed result without items that cannot be published, no notification). |
| `c10-c11-coordination.mjs` | Phase 08, `MOCK_MODE=slow`: on Interview Detail an assessment and an outcome are never out at the same time (each control waits while the other change is out); on Final Results nothing can be published, decided or recorded while an outcome or its refresh is out; a TEST-ONLY programmatic press behind the open publication dialog is rechecked by the handler and sends nothing; then the one publication with its summary. |
| `c10-c11-late-answers.mjs` | Phase 08, TEST-ONLY delays and one TEST-ONLY 500: `GET /api/campaign` failing on Interview Detail (no form and no outcome action while the publication status is unknown, the CV still opens, Retry restores them); late answers of an interview, an assessment, a results reading and a decision after moving to another interview, another screen or another account; a results reading that fails after a decision (the screen says its statistics and blockers may be out of date, nothing can be published until Load the latest results). |
| `revisit-refresh.mjs` | Phase 08 correction: pressing the link of the public campaign, My applications, Notifications or My interviews while that screen is shown reads it again (another person's change, made through the API meanwhile, appears); a screen reached through another link still loads once. |
| `walkthrough-c1-c11.mjs` | Phase 08: the whole main flow C1–C11 once, default fixture, one mock process never restarted, the six demo accounts, through the screens only (the script reads the API to compare but never changes it). Writes the UI interactions, the requests of each page, the mock's request log and the endpoints used, and checks every request against the endpoint table of `docs/api/README.md`. |
| `walkthrough-clean-start.mjs` | Phase 08: `MOCK_FIXTURE=clean`, through the screens only: the campaign created from nothing (rows added and removed, Save as Draft, Preview, refused publications, Publish), a visitor sees it, the interview setup, one application, and the locks of the first application. |
| `routes-audit.mjs` | Phase 08: every path of the Routes table of `FRONTEND.md` on a fresh mock: signed out to sign-in and back (one e-mail input, one password input, one submit button), directly at 360, 768 and 1280 px with the two Console lines of `AGENTS.md`, after a reload, by another role (turned away, still signed in); an unknown path; a 403 of the API keeping the session; the path that exists after C9 before and after it (prepared through the API), with long texts. Saves the rendered HTML of each screen for the W3C checker. |
| `review-fixes.mjs` | Phase 09.1: the five findings of a review of the Phase 08 build. The interview date of Interview Scheduling is a field limited to the campaign's interview date (another date refused before sending); Notifications promise one notification per application with a published final decision; the closing date is checked against the server's date before sending (default and clean fixture); windows for which no slot duration gives every window a slot of its own are refused before sending, Interview setup points out a duration that fits no window, and Interview Scheduling with no slot of the current duration keeps generation open and refuses that duration before sending; empty answers of C3, C4, C5 and C8 are empty messages, not errors. Phase 09.2 added a sixth finding, from a second review: the note of Interview setup with windows that touch names each slot that lies across them with every window it needs, apart from the windows no slot reaches, in its three forms; and the mock places an applicant who chose both windows in the slot across them. Phase 09.3 added two findings of a third review: windows that hold a 20-minute slot of their own but no 15-minute one are published from the form, Interview setup and Interview Scheduling then name 20 minutes, and generating with 20 minutes places the applicant; an applicant who opens Notifications while the application is being sent (slow mode) stays there, for a new application and for a duplicate. States prepared through the API. Run on an older build with `APP_URL` to see which findings it has. |

Environment variables: `PLAYWRIGHT_MODULE` (path of Playwright's `index.mjs`), `CHROME_PATH`
(browser to start), `CHROME_NO_SANDBOX=1` (only where the browser cannot run its sandbox, such as
a container), `APP_URL` (an app that is already running, instead of `vite preview`), `OUT_DIR`
(a folder for the report, screenshots and the rendered HTML of each measured screen).

The exit code is 0 when every check passed and the browser reported no page error.

`client/tests/setup-risks.check.mjs` (Node only, no browser and no server) checks the same rule
as `c4-adjacent-spans.mjs` on the function itself. `client/tests/slots.check.mjs` (Node only)
checks the slot rules behind `review-fixes.mjs` against the mock's own functions, on fixed cases
and on 3000 random campaigns, 1000 of them on a grid of 20 or 30 minutes.

Some scripts need data that another stage creates, and prepare it through the documented API
rather than through the screens of that stage: `c7-review.mjs` and `c6-later-stages.mjs` confirm
the schedule, and `c6-later-stages.mjs` publishes the results. `c8-c9-modes.mjs` prepares the
states around the schedule (a campaign published from nothing, an application, a screening
decision, applications closed); `c8-schedule.mjs` and `c9-confirm.mjs` use the screens.
`c8-corrections.mjs`, `c10-interviews.mjs`, `c11-results.mjs` and `c10-c11-modes.mjs` confirm the
schedule with `prepareConfirmed()` of `lib.mjs` (A01 and A02 shortlisted, a draft generated, A06
assigned at 15:00, applications closed, confirmed), and `c11-results.mjs` records assessments,
outcomes and decisions through the API for the cases it needs. `revisit-refresh.mjs` and the
after-C9 part of `routes-audit.mjs` prepare their states through the API too. The whole flow
through the screens alone is `walkthrough-c1-c11.mjs` (and its start from nothing,
`walkthrough-clean-start.mjs`): those two prepare nothing through the API.

## Checks marked TEST-ONLY

Some checks change one answer of the API inside the browser (`page.route`), because the mock
cannot be brought to give it through the screens: in `c3-c4-default.mjs` a 409 with `details` and
field messages on rows; in `c3-c4-readonly.mjs` a working copy whose closing date was saved before
applications closed; in `c3-c4-default.mjs` a 400 with field messages for the interview setup;
in `c5-api-errors.mjs` a 400 with a message for each part of the application form; and in
`c7-review.mjs` a CV answered 500. Four more checks only hold a request back for 1.5 s without
changing its answer, so that it arrives after something else: in `c7-review.mjs` an earlier search
and the CV of the application left, so that a later request overtakes them; in `c5-identity.mjs`
`GET /api/auth/me`, so that the form is on the screen before the correction arrives. In
`c5-c7-corrections.mjs` four checks hold back a list or an application the same way, so that the
screen is seen while that answer is out or after a later one; in `c8-schedule.mjs` one check
answers the schedule export with a 500, then holds the next export back 1 s so that a second
press falls while it is out. Their names start with `TEST-ONLY`, and so do the messages they
inject. `c10-c11-modes.mjs` answers an interviewer's CV with a 500 the same way. `c9-confirm.mjs`
produces its 409 `CONFIRMATION_BLOCKED` without any interception, with a second tab;
`c8-c9-modes.mjs` and `c10-c11-modes.mjs` produce their 500 answers by restarting the mock in
error mode; `c8-corrections.mjs` and `c11-results.mjs` produce their 409 `SCHEDULE_CONFIRMED` and
`RESULTS_PUBLISHED` with real changes made through the API or another tab, and `c11-results.mjs`
its 409 `PUBLICATION_BLOCKED` by restarting the mock under a loaded screen. `c10-c11-late-answers.mjs`
holds real answers back (`route.fetch()`, then the same answer later) and answers `GET /api/campaign`
with a 500 once; `c10-c11-coordination.mjs` presses a decision button behind the open publication
dialog with a script, which a person cannot do. Nothing of this exists in the application: the interception lives in these scripts, for
that one check only.
