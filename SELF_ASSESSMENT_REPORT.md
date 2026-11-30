# Self-assessment report — ClubFlow PA#3

**Course:** CSC13008 Web Application Development — 24KTPM1, Semester 1 (2026–2027)
**Milestone:** PA#3 — Front end in React
**Team:** Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455)

> **STATUS: PROVISIONAL — PENDING TEAM CONFIRMATION.** The marks below are a reasoned proposal,
> not yet the team's claim. Criteria 5, 8 and 9 depend on the team's own Git history, which was not
> available when this report was drafted; criterion 7 depends on the team confirming `brief.md`.
> The team fills in the column *Claimed*, and its total is the number in the file name
> `24127295-24127431-24127455_<total>.zip`.

The Classroom template was not among the materials; this report follows the rubric's own
requirement: one row per criterion, the marks claimed, evidence pointing at a file, a route, a
contract example or a commit, and what we did not manage. Paths under `docs/verification/` are
outputs of checks run in the AI assistant's Linux environment (each folder's `README.md` says so),
not on the team's machines.

## 1. Scorecard

`P8/` stands for `docs/verification/phase08-final-audit/` and `R9/` for
`docs/verification/phase09-1-review-fixes/`: the corrections made after a review of the Phase 08
build, and the whole browser regression run again on the final build (`R9/final-regression/`).

| # | Criterion | Max | History not checked | History and documents verified | Claimed | Evidence |
|---|---|---:|---:|---:|---:|---|
| 1 | The whole main flow, in React | 25 | 24 | 24 | `[TEAM]` | `P8/walkthrough-c1-c11/walkthrough-c1-c11.txt` (C1–C11 through the screens only, six demo accounts, 55 checks; 98 UI interactions in `walkthrough-ui-actions.txt`); `P8/walkthrough-clean-start/walkthrough-clean-start.txt` (a campaign created from nothing, 10 checks); both again on the final build in `R9/final-regression/`; the C8 date field in `R9/review-fixes/review-fixes.txt`; the routes of `FRONTEND.md` §4 |
| 2 | Routing, sign-in and shared state | 10 | 10 | 10 | `[TEAM]` | `P8/routes-audit/routes-audit.txt` (17 paths directly and after a reload at 360/768/1280 px, signed out → sign-in → back, another role turned away, unknown path, a 403 keeps the session); `P8/final-regression/phase03-flow.txt` (Back and Forward, real `<a href>`, sign-out); the Bearer check of `walkthrough-c1-c11.txt`; `client/src/auth/AuthContext.jsx` (`useAuth`); `P8/final-regression/c7-review.txt` (filters kept when the drawer closes) |
| 3 | Data from the API | 10 | 10 | 10 | `[TEAM]` | `P8/final-regression/phase03-modes.txt`, `c3-c4-modes.txt`, `c5-c7-modes.txt`, `c8-c9-modes.txt`, `c10-c11-modes.txt` (slow, error with Retry, empty with counts 0, one mock process per mode), again in `R9/final-regression/`; empty answers shown as empty messages on C3, C4, C5 and C8 in `R9/review-fixes/review-fixes.txt`; `P8/walkthrough-c1-c11/walkthrough-mock-log.txt`; the debounced search in `c7-review.txt` |
| 4 | Forms | 10 | 10 | 10 | `[TEAM]` | `P8/final-regression/c3-c4-default.txt` (messages inside the rows of positions), `c5-c6-applicant.txt` (a non-PDF, a file over 5 MB and a statement over 300 words refused before sending), `c5-api-errors.txt` (API 400 on the fields, TEST-ONLY), `c8-corrections.txt` (a real 400 on its field); the closing date against the server's date and windows without a slot, refused before sending, in `R9/review-fixes/review-fixes.txt`; the C3 checks of `walkthrough-c1-c11.txt`; labels in `P8/routes-audit/routes-landmarks.json` |
| 5 | The contract and the mock | 15 | 8 | 15 | `[TEAM]` | `docs/api/README.md` §1–3 and §8 (base path, auth header, error shape, 31 endpoints with roles); `docs/api/01-auth.md` … `09-notifications.md` (124 examples); `P8/contract-mock/contract-check.txt` (124/124, 31/31, 0 FAIL, exit 0); `P8/walkthrough-c1-c11/walkthrough-endpoints.txt`; `P8/contract-mock/api-test.txt`, `mock-behaviour.txt`; after the review changes `R9/contract-mock/` (the same 124/124 and 31/31, the mock's tests with two new groups); `## Changes` of each contract file, including the lines of the changes made after the front-end code; commit order: `[TEAM: git log -- docs/api mock client]` |
| 6 | Responsive, semantic, valid | 5 | 5 | 5 | `[TEAM]` | `P8/routes-audit/routes-audit.txt` and `routes-landmarks.json` (three widths, the two Console lines, landmarks, one h1, headings, labels, tap targets); `P8/routes-audit/nu-result.json` (W3C Nu on 26 rendered screens in `routes-audit/html/`: 0 errors, 1 warning); `R9/` the same audit on the final build and Nu on the 8 changed screens (0 messages) |
| 7 | The brief and the rules file | 10 | 9 | 10 | `[TEAM]` | `brief.md` (requests 1–11 as sent, request 11 with a marked English translation, and an index of where each rule of criterion 7 is stated); `AGENTS.md` §3 (stack), §10 (never list), §11 (how done is checked) |
| 8 | AI-LOG.md | 10 | 4 | 8 | `[TEAM]` | `AI-LOG.md`, `## PA#3`, entries 1–11, for example entries 4–7 (what the assistant got wrong, the check, what we told it), 9 (D1–D3 with their failing runs on the Phase 07 build) and 11 (five findings of a review, each reproduced on the Phase 08 build before it was fixed) |
| 9 | Commit history | 5 | 2 | 5 | `[TEAM]` | `[TEAM: git log --all --format='%h %ad %an %s' --date=iso-strict]` |
| | **Total** | **100** | **82** | **97** | **`[TEAM]`** | |

## 2. Reasoning by criterion

**1. The whole main flow — 24.** Every step from C1 to C11 passed in one run of the default
fixture, through the app's own links and buttons, with the brief's example data: every change the
mock received came from a page, and each role saw only its own screens. A01 and A02 stayed apart
from the first screen to the notifications (separate interviews, A01 Pass, A02 Fail, two
notifications). For the *Fix these* list (`AGENTS.md` §9), the walkthrough compares the counts, the
conflicts and the drawer with the API, and the rendered screens of `P8/routes-audit/html/` carry
their own `<h1>`, no template footer and no "verified" wording. The C8 date is a field that can
be chosen; only the campaign's interview date is accepted, as the product owners' locks require
(PO-03, PO-06). One point is kept
back: the run was in the assistant's Chromium, not the grader's container or the team's machines,
the grader's button names are not known (the screens use the brief's), and no recorded check saw
a CV drawn by a PDF viewer.

**2. Routing, sign-in and shared state — 10.** Each route of the rubric's 9–10 description has a
check: direct opening and reload, return after sign-in, another role, unknown path, Back, one
context with a hook, sign-out, the Bearer token on every request after sign-in, updates without a
reload, filters kept. Back and Forward are not intercepted while schedule changes are unsaved; the
rubric does not ask for that.

**3. Data from the API — 10.** Each data screen was opened in slow, error and empty mode on a
freshly started mock: loading shown, the error with Retry loading again without a page reload
and without signing in again, empty lists with a message and counts at 0. The mock's log shows one
request per thing loaded and a debounced, cancelled search. Since the review of the final build,
an answer that lists nothing is shown as an empty message on every data screen, not as a warning.

**4. Forms — 10.** Visible labels on every input at every width, one message per field tied with
`aria-describedby` (also inside rows), values kept, one request while one is out, the CV and
statement limits before sending, the closing date against the server's date, and windows that hold
no interview slot. Since the forms check before sending every rule they can check from the data
they hold, the API's `400` placed on fields is mostly shown TEST-ONLY; a real `400` is shown for
scheduling, where the screen's data is out of date (a room deselected in another session).

**5. The contract and the mock — 8 or 15.** Everything the 14–15 description asks of the contents
is verified: the README, fields, limits, errors and examples of every endpoint, every request of
the walk in the contract, every example answered as written, a mock with Node's built-in modules
and the four modes. What only the team's history can show is that each endpoint was committed to
`docs/api/` before the first front-end code calling it, and that every later change has its line in
`## Changes`. Until `git log` shows that order, the rubric's band for a contract that arrived with
or after the code (4–8) cannot be excluded, hence 8; if it shows the order, 15. In the assistant's
packages `docs/api/` and `mock/` stayed unchanged from Phase 02 to Phase 08, as the team's reviews in
`brief.md` (requests 4–10) record and as `P8/contract-mock/frozen-paths-phase07.sha256` and
`frozen-paths-phase08.sha256` show for the last step. The later changes are the documentation fix
of Phase 09 and the changes asked for after a review of the final build (a publication rule,
`serverTime` in the working copy, two clarifications), each with its `## Changes` line.

**6. Responsive, semantic, valid — 5.** No horizontal scroll at 360, 768 and 1280 px on any
route, standalone targets of at least 44 px at 360 px, landmarks, one `<h1>`, no skipped level,
`<button>` and `<a href>`, and 0 errors of the W3C checker on the rendered HTML. The two Console
lines were measured as PA#2's `TEST_GUIDE.md` records them; their wording against the PA#2 rubric
is not confirmed (`AGENTS.md` §11, item 17).

**7. The brief and the rules file — 9 or 10.** `brief.md` is the requests as sent, in order, not a
summary; together they state each item of the 9–10 description (its index points to each).
`AGENTS.md` records the stack and a never list for React and the contract. 10 once the team confirms
that `brief.md` holds every request it gave an assistant for PA#3; 9 until then.

**8. AI-LOG.md — 4 or 8.** One entry per request, each naming the tool and the request; several
record what the assistant got wrong, the check that caught it and what we told it (the public
campaign token, the adjacent spans, the lost rejection message, the stale data, the account
change, invalid assignments sent, the stale confirmed screen, D1–D3, and the five findings of a
review of the final build in entry 11). But entries 1 to 10 were assembled at the documentation
stage, which the rubric's 1–4 band names ("clearly written after the fact"), and the commit
references are not filled in yet: 4 on that reading. 8 if the commits are referenced and match
the entries; not 9–10, because the late assembly stays visible.

**9. Commit history — 2 or 5.** The `.git` folder inside the assistant's packages is the stale PA#2
history (8 commits, last `8ef8ea0`) and is not evidence for PA#3. The requests say that the team
commits after reviewing each package (`brief.md`, request 1, section 3; request 2, §8.5), but that
is not shown here. 5 only if the team's log shows the contract, then the mock, each before the
front-end code that uses it, at least one commit per step or group of steps with messages that say
what changed, a commit before each request, and each member under their own name; 2 is the lowest
mark for a real but unverified history. A history rebuilt after the work does not count.

## 3. What is still needed to finalise the total

1. The team's `git log` (commands in the readiness report): it decides criteria 5 and 9 and the
   commit references of `AI-LOG.md` (criterion 8).
2. The links of the product owners' posts in `FRONTEND.md` §5 (no mark depends on them directly,
   but the rubric requires them).
3. The tool used for each of the team's reviews, or "none", in `AI-LOG.md`.
4. The team's confirmation that `brief.md` is complete (criterion 7).
5. The team's own run of the checks on its machines (build and preview, six accounts, routes
   directly at three widths, a CV drawn by the PDF viewer, the CSV opened, the official checker, the
   four modes). A failure there lowers the affected criterion before the total is set.
6. The agreed total, written in *Claimed* and in the file name.

## 4. What we did not manage

- The product owners' post links are not yet in `FRONTEND.md` §5.
- `AI-LOG.md` for PA#3 was assembled at the end, not entry by entry as each task ended.
- No check has been recorded on the team's machines, in Safari, Firefox or on a real phone; the
  drawing of a CV by a PDF viewer was not observed; the grading container was approximated (one
  CPU, no 512 MB limit).
- Back, Forward and *Sign out* are not intercepted while Interview Scheduling has unsaved changes.
- The npm advisories of the approved versions remain (two moderate ones in the bundle, the others
  development-only): every fix is a major upgrade that was not approved.
- The wording of the two PA#2 Console lines is not confirmed against the PA#2 rubric.
