# Self-assessment report — ClubFlow PA#3

**Course:** CSC13008 Web Application Development — 24KTPM1, Semester 1 (2026–2027)
**Milestone:** PA#3 — Front end in React
**Team:** Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455)
**Total we claim:** 95 / 100, the number in our file name `24127295-24127431-24127455_95.zip`

The Classroom template was not among the materials we gave our assistant, so this report follows
the rubric's own wording:

- one row per criterion;
- the marks we claim;
- evidence that points at a file, a route, a contract example or a commit;
- what we did not manage.

The phase verification evidence in `docs/verification/` was written and run by Claude in its
Linux environment; we also used ChatGPT for package reviews. For Phase 09.2, on 30 November 2026, a MacBook Air
M3 running macOS (Node v24.18.1, npm 11.16.0) passed the slot checks (10/10), setup checks
(11/11), official checker (124/124, 31/31 endpoints) and a production rebuild matching `dist`.
Vite preview started; a full manual browser walk was not recorded. We interrupted the local
mock behaviour suite before it finished; its 93/93 result comes from Claude's saved evidence.
See `docs/verification/team-final-check/README.md`.

In the evidence column, `R93/` stands for `docs/verification/phase09-3-third-review/`, the
checks of the final build (`client/dist/assets/index-CFOZkQ4U.js`). The earlier phases' checks are
in the other folders of `docs/verification/`.

## 1. Scorecard

| # | Criterion | Max | Claimed | Evidence |
|---|---|---:|---:|---|
| 1 | The whole main flow, in React | 25 | 24 | `R93/final-regression/walkthrough-c1-c11/walkthrough-c1-c11.txt`: C1–C11 through the app's own links and buttons only, six demo accounts, 55/55, A01 *Passed* and A02 *Not selected*, every change from a page (`walkthrough-ui-actions.txt`). `R93/final-regression/walkthrough-clean-start/`: a campaign created from nothing, 10/10. `R93/review-fixes/review-fixes.txt`: 22/22, including the C8 date field, the C4 slot note, the 20-minute windows of C3 and leaving the C5 form while it is sent. The routes and the walk are in `FRONTEND.md` §4. |
| 2 | Routing, sign-in and shared state | 10 | 10 | `R93/final-regression/routes-audit/routes-audit.txt`, 29/29: the 17 paths of `FRONTEND.md` §4, each opened directly and after a reload at 360, 768 and 1280 px; signed out → sign-in → back; another role turned away; an unknown path; a `403` keeps the session. `R93/final-regression/phase03-flow.txt`, 33/33: Back and Forward, real `<a href>`, sign-out. The Bearer check in `walkthrough-c1-c11.txt`. One context read through a hook: `client/src/auth/AuthContext.jsx` (`useAuth`). Filters kept when the drawer closes: `R93/final-regression/c7-review.txt`. |
| 3 | Data from the API | 10 | 10 | The four modes on freshly started mocks: `R93/final-regression/phase03-modes.txt`, `c3-c4-modes.txt`, `c5-c7-modes.txt`, `c8-c9-modes.txt`, `c10-c11-modes.txt` (slow, error with Retry, empty with counts at 0). Empty answers as empty messages on C3, C4, C5 and C8: `R93/review-fixes/review-fixes.txt`. One request per thing loaded: `R93/final-regression/walkthrough-c1-c11/walkthrough-mock-log.txt`. The debounced search: `c7-review.txt`. |
| 4 | Forms | 10 | 10 | Messages next to their fields, inside the rows of positions too: `R93/final-regression/c3-c4-default.txt`. A non-PDF, a file over 5 MB and a statement over 300 words refused before sending: `c5-c6-applicant.txt`. The API's `400` placed on the fields: `c5-api-errors.txt` (TEST-ONLY) and `c8-corrections.txt` (a real `400`). The closing date against the server's date, and windows without a slot, refused before sending: `R93/review-fixes/review-fixes.txt`. Labels on every input: `R93/final-regression/routes-audit/routes-landmarks.json`. |
| 5 | The contract and the mock | 15 | 14 | `docs/api/README.md` §1–3 and §8: base path, auth header, one error shape, 31 endpoints with their roles. `docs/api/01-auth.md` … `09-notifications.md`: fields, limits, error answers, 124 examples. `R93/contract-mock/contract-check.txt`: 124/124, 31/31, 0 FAIL, exit 0. `R93/contract-mock/api-test.txt`: 95/95. Every request of the walk is in the contract: `R93/final-regression/walkthrough-c1-c11/walkthrough-endpoints.txt`. The mock uses Node's built-in modules only and has the four modes (`mock/README.md`). Every change after the front-end code has its line in `## Changes` (`02-campaign.md`, `06-schedule.md`, `README.md`). The first PA#3 contract, mock and frontend commit is `6759c70` (the same integration commit); the later documentation correction is `56a4f3c`. We cannot establish the required Git chronology. Alternative phase archive evidence: `docs/verification/phase-archive-evidence/README.md`, commit `019c1e4`. |
| 6 | Responsive, semantic, valid | 5 | 5 | `R93/final-regression/routes-audit/routes-landmarks.json`: three widths, no horizontal scroll, landmarks, one `<h1>`, headings, labels, tap targets of at least 44 px at 360 px. `R93/final-regression/routes-audit/nu-result.json`: W3C Nu on 26 rendered screens, 0 errors and 1 warning (`lang="en"` on Vietnamese text). `R93/review-fixes/nu-result.json`: 0 messages on the new C4 and C8 screens of the third review. |
| 7 | The brief and the rules file | 10 | 10 | `brief.md`: requests 1–17 as we submitted them to Claude, in order, with an index of where each rule of criterion 7 is stated. `AGENTS.md`: §2 (contract first), §3 (stack), §5–7 (API, routing, forms), §10 (never list), §11 (how done is checked), §12 (Git). |
| 8 | AI-LOG.md | 10 | 9 | `AI-LOG.md`, `## PA#3`, entries 1–18, each with its tool and request. Entries 4–9, 12–15 and 18 record what the assistant got wrong, which check caught it and what we told it: the token missing on `GET /api/campaign`, the adjacent spans, the lost rejection message, stale data, the account change, invalid assignments sent, the stale confirmed screen, D1–D3, the five findings of entry 11, the C4 note and the two findings of entry 17. Commit references are in `AI-LOG.md`: `6759c70`, `56a4f3c`, `0cd11af`, `f1d3c5c`. The log was assembled late. |
| 9 | Commit history | 5 | 3 | Eight PA#2 commits were retained, followed by `6759c70` (Nguyên, integration), `56a4f3c` and `0cd11af` (Nam, documentation), and `f1d3c5c` (Khôi, verification note). No separate PA#3 phase commits or before-request chronology were retained. |
| | **Total** | **100** | **95** | |

The total of 95 is our optimistic self-assessment. The claims for criteria 5 and 8 depend on the lecturer accepting the retained development and review evidence despite the missing early commit chronology and retrospective assembly of the log. These limitations are disclosed below.

## 2. Why these marks

**1. The whole main flow — 24 of 25.**

- Every step from C1 to C11 passed in one UI-only run of the default fixture, with the brief's
  example data. Each role saw only its own screens, and A01 and A02 stayed apart all the way.
- For the *Fix these* list, the walk compares the counts, the conflicts and the drawer with the
  API. The rendered screens carry their own `<h1>`, no template footer and no "verified" wording.
- We keep one point back for three reasons:
  - the run was in our assistant's Chromium, not the grader's container;
  - the grader's button names are not known, and our screens use the brief's names;
  - nobody has recorded a CV being drawn by a browser's PDF viewer.
- The C8 date is a real date input, but it accepts only the campaign's interview date. This
  follows PO-03 and PO-06; a marker who expects a free choice of date may read it differently.

**2. Routing, sign-in and shared state — 10.**

- Each item of the rubric's 9–10 description has a check: direct opening and reload, return after
  sign-in, another role, an unknown path, Back, one context with a hook, sign-out, the Bearer token
  on every request after sign-in, updates without a reload, filters kept.

**3. Data from the API — 10.**

- Each data screen was opened in slow, error and empty mode on a freshly started mock: loading
  shown; the error with Retry loading again without a page reload or a new sign-in; empty lists
  with a message and counts at 0.
- Since Phase 09.1, an answer that lists nothing is an empty message, not a warning.

**4. Forms — 10.**

- Every input has a visible label, and every form sends one request at a time.
- Each field gets one message, tied with `aria-describedby`, including fields inside rows, and the
  values typed are kept.
- Each form checks its limits before sending. The campaign form also checks the closing date
  against the server's date and the slot rule: one duration of 15, 20 or 30 minutes must give
  every window a slot of its own.
- Because the forms check every rule they can from the data they hold, the API's field `400` is
  mostly shown TEST-ONLY. A real `400` is shown on the scheduling screen, where the screen's data
  is out of date.

**5. The contract and the mock — 14.**

- The API contract, built-in Node mock and examples are present, and the official checker passes on the final source. The technical evidence is strong, but the contract-first commit requirement is not established.
- The contract was changed after the front-end code three times, each time with a dated line in
  `## Changes`:
  - Phase 09.1 added a publication rule and `serverTime`;
  - the final documentation reworded two explanatory sentences;
  - Phase 09.3 corrected the publication rule for 15, 20 and 30-minute slots.
- Our available `git log` has `6759c70` as the first PA#3 contract, mock and frontend commit.
  The retained phase archives provide additional evidence of contract-first development.
  See `docs/verification/phase-archive-evidence/README.md`, commit `019c1e4`.
  Our optimistic claim of 14 depends on the lecturer accepting this alternative evidence;
  the required Git chronology itself remains unproven.

**6. Responsive, semantic, valid — 5.**

- No horizontal scroll at 360, 768 and 1280 px on any route, standalone targets of at least 44 px
  at 360 px, landmarks, one `<h1>`, no skipped heading level, and 0 errors of the W3C checker on
  the rendered HTML.
- The two Console lines were measured as PA#2's `TEST_GUIDE.md` records them.

**7. The brief and the rules file — 10.**

- `brief.md` is the requests themselves, in order, not a summary, and together they state each
  item of the 9–10 description (its index points to each).
- `AGENTS.md` records the stack and a never list for React and the contract.

**8. AI-LOG.md — 9.**

- The log names the tool and the request for every task.
- Several entries record a real mistake, the check that caught it and what we told Claude.
- Our optimistic claim of 9 reflects the specific recorded mistakes, review requests,
  corrections and verification evidence. Entries 1 to 10 were assembled at the
  documentation stage, so the lecturer may apply the lower retrospective-log band.

**9. Commit history — 3.**

- We retained the actual PA#2 history and integrated the completed PA#3 work on 30 November
  2026. The later documentation and verification commits are genuine final-stage records.
- We cannot show separate commits for the earlier PA#3 phases or commits before each assistant
  request. We claim 3 for the retained history and genuine integration, documentation
  and verification commits, rather than claiming a complete development history.

## 3. What we did not manage

- The class Q&A post link is in `FRONTEND.md` §5; individual comment permalinks were not recovered.
- We did not retain separate PA#3 commits for the earlier phases or the before-request chronology.
- We did not finish the local mock behaviour suite or record a complete local browser walk.
- We assembled the PA#3 part of `AI-LOG.md` at the end, not entry by entry as each task ended.
- Back, Forward and *Sign out* are not intercepted while Interview Scheduling has unsaved changes.
- The npm advisories of the approved versions remain: two moderate ones in the bundle, the others
  development-only. Every fix is a major upgrade that we did not approve.
- Nobody has watched a browser's PDF viewer draw a CV. We did not test Safari, Firefox or a real
  phone. The grading container was only approximated (one CPU, no 512 MB limit).
- We have not confirmed the wording of the two PA#2 Console lines against the PA#2 rubric.

## 4. Phase 09.3 final update

- Phase 09.3 integration commit: `1bfe4b1`.
- Updated evidence: `docs/verification/phase09-3-third-review/`.
- Local Phase 09.3 verification: slot checks 13/13; publication tests 12/12; Vite production rebuild matched the supplied `dist`. Full mock and browser regression results for Phase 09.3 are Claude's saved evidence, not a new local full run.
- The previous Git chronology limitations remain unchanged.
- The team retains its optimistic self-assessment of 95/100.
