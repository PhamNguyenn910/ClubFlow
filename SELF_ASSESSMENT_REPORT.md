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

The checks in `docs/verification/` were written and run by Claude in its own Linux environment,
not on our machines; each folder's `README.md` says so. We read their outputs. Before submitting,
we ran the build, the official checker and the walk on our own machines:
`[TEAM: date and machine of that run, or delete this sentence if we did not run it]`.

In the evidence column, `R92/` stands for `docs/verification/phase09-2-c4-touching-windows/`, the
checks of the final build (`client/dist/assets/index-B4b76rtS.js`). The earlier phases' checks are
in the other folders of `docs/verification/`.

## 1. Scorecard

| # | Criterion | Max | Claimed | Evidence |
|---|---|---:|---:|---|
| 1 | The whole main flow, in React | 25 | 24 | `R92/final-regression/walkthrough-c1-c11/walkthrough-c1-c11.txt`: C1–C11 through the app's own links and buttons only, six demo accounts, 55/55, A01 *Passed* and A02 *Not selected*, every change from a page (`walkthrough-ui-actions.txt`). `R92/final-regression/walkthrough-clean-start/`: a campaign created from nothing, 10/10. `R92/review-fixes/review-fixes.txt`: 16/16, including the C8 date field and the C4 slot note. The routes and the walk are in `FRONTEND.md` §4. |
| 2 | Routing, sign-in and shared state | 10 | 10 | `R92/final-regression/routes-audit/routes-audit.txt`, 29/29: the 17 paths of `FRONTEND.md` §4, each opened directly and after a reload at 360, 768 and 1280 px; signed out → sign-in → back; another role turned away; an unknown path; a `403` keeps the session. `R92/final-regression/phase03-flow.txt`, 33/33: Back and Forward, real `<a href>`, sign-out. The Bearer check in `walkthrough-c1-c11.txt`. One context read through a hook: `client/src/auth/AuthContext.jsx` (`useAuth`). Filters kept when the drawer closes: `R92/final-regression/c7-review.txt`. |
| 3 | Data from the API | 10 | 10 | The four modes on freshly started mocks: `R92/final-regression/phase03-modes.txt`, `c3-c4-modes.txt`, `c5-c7-modes.txt`, `c8-c9-modes.txt`, `c10-c11-modes.txt` (slow, error with Retry, empty with counts at 0). Empty answers as empty messages on C3, C4, C5 and C8: `R92/review-fixes/review-fixes.txt`. One request per thing loaded: `R92/final-regression/walkthrough-c1-c11/walkthrough-mock-log.txt`. The debounced search: `c7-review.txt`. |
| 4 | Forms | 10 | 10 | Messages next to their fields, inside the rows of positions too: `R92/final-regression/c3-c4-default.txt`. A non-PDF, a file over 5 MB and a statement over 300 words refused before sending: `c5-c6-applicant.txt`. The API's `400` placed on the fields: `c5-api-errors.txt` (TEST-ONLY) and `c8-corrections.txt` (a real `400`). The closing date against the server's date, and windows without a slot, refused before sending: `R92/review-fixes/review-fixes.txt`. Labels on every input: `R92/final-regression/routes-audit/routes-landmarks.json`. |
| 5 | The contract and the mock | 15 | 15 | `docs/api/README.md` §1–3 and §8: base path, auth header, one error shape, 31 endpoints with their roles. `docs/api/01-auth.md` … `09-notifications.md`: fields, limits, error answers, 124 examples. `R92/contract-mock/contract-check.txt`: 124/124, 31/31, 0 FAIL, exit 0. `R92/contract-mock/api-test.txt`: 93/93. Every request of the walk is in the contract: `R92/final-regression/walkthrough-c1-c11/walkthrough-endpoints.txt`. The mock uses Node's built-in modules only and has the four modes (`mock/README.md`). Every change after the front-end code has its line in `## Changes` (`02-campaign.md`, `06-schedule.md`, `README.md`). Commit order: `[TEAM: hashes of the first docs/api, mock and client commits, from git log]`. |
| 6 | Responsive, semantic, valid | 5 | 5 | `R92/final-regression/routes-audit/routes-landmarks.json`: three widths, no horizontal scroll, landmarks, one `<h1>`, headings, labels, tap targets of at least 44 px at 360 px. `R92/final-regression/routes-audit/nu-result.json`: W3C Nu on 26 rendered screens, 0 errors and 1 warning (`lang="en"` on Vietnamese text). `R92/review-fixes/nu-result.json`: 0 messages on the two new C4 screens. |
| 7 | The brief and the rules file | 10 | 10 | `brief.md`: requests 1–14 as we submitted them to Claude, in order, with an index of where each rule of criterion 7 is stated. `AGENTS.md`: §2 (contract first), §3 (stack), §5–7 (API, routing, forms), §10 (never list), §11 (how done is checked), §12 (Git). |
| 8 | AI-LOG.md | 10 | 6 | `AI-LOG.md`, `## PA#3`, entries 1–16, each with its tool and request. Entries 4–9 and 12–15 record what the assistant got wrong, which check caught it and what we told it: the token missing on `GET /api/campaign`, the adjacent spans, the lost rejection message, stale data, the account change, invalid assignments sent, the stale confirmed screen, D1–D3, the five findings of entry 11 and the C4 note. Commit references: `[TEAM: filled in from git log]`. |
| 9 | Commit history | 5 | 5 | `[TEAM: the first commit of docs/api/, of mock/ and of client/ (short hashes, in that order), and the commits per member from git shortlog -sne]`. |
| | **Total** | **100** | **95** | |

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
  against the server's date and the 15-minute slot rule.
- Because the forms check every rule they can from the data they hold, the API's field `400` is
  mostly shown TEST-ONLY. A real `400` is shown on the scheduling screen, where the screen's data
  is out of date.

**5. The contract and the mock — 15.**

- Every item of the 14–15 description is in the files above, and the official checker passes on
  the final source.
- The contract was changed after the front-end code twice, each time with a dated line in
  `## Changes`:
  - Phase 09.1 added a publication rule and `serverTime`;
  - the final documentation reworded two explanatory sentences.
- The 15 rests on our `git log` showing each endpoint committed to `docs/api/` before the first
  front-end commit that calls it. We check this with the guide's commands before submitting.

**6. Responsive, semantic, valid — 5.**

- No horizontal scroll at 360, 768 and 1280 px on any route, standalone targets of at least 44 px
  at 360 px, landmarks, one `<h1>`, no skipped heading level, and 0 errors of the W3C checker on
  the rendered HTML.
- The two Console lines were measured as PA#2's `TEST_GUIDE.md` records them.

**7. The brief and the rules file — 10.**

- `brief.md` is the requests themselves, in order, not a summary, and together they state each
  item of the 9–10 description (its index points to each).
- `AGENTS.md` records the stack and a never list for React and the contract.

**8. AI-LOG.md — 6.**

- The log names the tool and the request for every task.
- Several entries record a real mistake, the check that caught it and what we told Claude.
- We claim 6, not more, because we assembled entries 1 to 10 at the documentation stage, which the
  rubric's lower band describes ("clearly written after the fact"). The log says so itself.

**9. Commit history — 5.**

- We claim 5 because our history shows the contract and the mock committed before the front-end
  code that uses them, commits per step, and each member's work under their own name.
- The evidence is our own `git log`, cited in the table once it is filled in. If the log does not
  show this, we lower this row and the file name before submitting.

## 3. What we did not manage

- The links to the product owners' posts in `FRONTEND.md` §5 had to be filled in by us at the
  end (`[TEAM: remove this line once all 14 links are in]`).
- We assembled the PA#3 part of `AI-LOG.md` at the end, not entry by entry as each task ended.
- Back, Forward and *Sign out* are not intercepted while Interview Scheduling has unsaved changes.
- The npm advisories of the approved versions remain: two moderate ones in the bundle, the others
  development-only. Every fix is a major upgrade that we did not approve.
- Nobody has watched a browser's PDF viewer draw a CV. We did not test Safari, Firefox or a real
  phone. The grading container was only approximated (one CPU, no 512 MB limit).
- We have not confirmed the wording of the two PA#2 Console lines against the PA#2 rubric.
