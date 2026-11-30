# ClubFlow — project rules (PA#3: front end in React)

These rules are for every member of the team and for every assistant that works in this
repository. Read them before a task. If a request conflicts with them, stop and say so.

ClubFlow is the CSC13008 final project: one club, HCMUS Creative Society (HCS), runs one
recruitment campaign. PA#3 builds the whole main flow, steps C1 to C11 of the PA#3 rubric, as a
React app for three roles (Executive, Applicant, Interviewer). Every piece of data comes from the
API described in `docs/api/`. In PA#3 a mock answers that API; in PA#4 an Express server replaces
the mock without the front end changing.

## 1. What to follow, in this order

1. The PA#3 rubric: technical requirements, deliverables, grading.
2. The ClubFlow final project brief: the product, the main flow, the *Fix these* list.
3. The product owners' decisions, PO-01 to PO-14, listed in `FRONTEND.md`.
4. `docs/api/`: the contract. It is the specification of the API for the front end, the mock and
   the PA#4 server.
5. The PA#2 prototype: project identity and visual design only.

Do not invent a lecturer requirement or a product owner decision. When something is not decided,
ask the team.

## 2. Contract first

The order of work is fixed:

**contract → team review → commit → mock → `contract-check` → commit → front end, one step or
group of steps per commit.**

- `docs/api/` is written and committed before the mock; the mock is committed before any
  front-end code that calls it.
- The front end calls **only** endpoints listed in `docs/api/README.md`, exactly as their file
  describes them. If a screen needs an endpoint, a field or an error that the contract does not
  have, **stop and report what is missing**. Do not invent it, and do not work around it with
  data in the front end.
- Do not edit `docs/api/` or `mock/` unless the team asked for that change in the current
  request. A front-end task never changes them.
- When the front end and the mock disagree, the contract decides. Fix the code that is wrong.
  Change the contract only when the contract itself is wrong, and then add a line to the
  `## Changes` section of the file: the date, what changed, why.
- After every assistant request, the team reads `git diff -- docs/api mock`. A change there that
  was not asked for is rejected.
- `tools/contract-check.mjs` is the lecturer's tool, kept unchanged. Never edit it, and never
  change an example only to make it pass.

## 3. Stack

| Part | Choice |
|---|---|
| Front end | React with Vite, JavaScript (no TypeScript), in `client/` |
| Routing | React Router with `BrowserRouter` |
| Styling | Plain CSS with the shared design tokens from PA#2; no CSS framework, no UI library |
| Forms | Native controlled React forms; no form library |
| Shared state | React Context and hooks; the signed-in user and the token live in one context |
| HTTP | The native Fetch API through one API module |
| Mock | `mock/server.mjs` with Node's built-in modules only, data in `mock/data/` |

No Next.js, Remix, Redux, Tailwind, component library or other framework. **No new dependency
without the team's explicit approval**: ask first, and record the reason in `FRONTEND.md`.

## 4. Repository layout

| Path | Content |
|---|---|
| `client/` | The React app. `client/dist/` is the build that is marked: rebuild it after the last change and keep it in the repository. |
| `mock/server.mjs`, `mock/lib/`, `mock/data/`, `mock/test/` | The mock, its modules, its starting data and its behaviour tests; `mock/README.md` says how to run them. |
| `docs/api/` | The contract. |
| `tools/contract-check.mjs` | The lecturer's checker, unchanged. |
| `client/tests/` | Optional checks, not part of the app: `api-client.check.mjs`, `setup-risks.check.mjs` and `slots.check.mjs` run with Node alone; `browser/` needs Playwright and a Chromium-based browser from outside the project (`client/tests/browser/README.md`). |
| `docs/verification/` | The outputs of the checks, one folder per phase, each with a `README.md` that says where and how they were produced. |
| `FRONTEND.md`, `brief.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`, `AGENTS.md` | The reports and these rules, in English. |
| `index.html`, `review.html`, `schedule.html`, `css/`, `js/`, `data/`, `assets/`, `checks/`, `screenshots/`, `PROTOTYPE.md`, `TEST_GUIDE.md`, and the other files of `tools/` | The PA#2 static prototype, its documents and its check scripts. Reference for the design only; not part of the React app. Do not render these pages inside React and do not import from them. |

`node_modules/` is never committed.

## 5. Data and API rules for the front end

- Relative paths only: `/api/...`, never `http://localhost:3001/...`. `client/vite.config.js`
  forwards `/api` to `http://localhost:3001` in both `server.proxy` and `preview.proxy`.
- Nothing a user sees on a main-flow screen is written into a component: no campaign, position,
  application, interviewer, room, slot, schedule row, count or date. Do not import the mock's
  data into the front end.
- Counts are counted from what the API returned (the `stats` list, the schedule rows), never
  typed in and never kept from an earlier answer.
- `localStorage` may hold the token and the signed-in user so that a reload keeps the session.
  It never holds business data.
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
- The mock that is marked is `node mock/server.mjs` with nothing set. `MOCK_FIXTURE=clean` exists
  only to show a campaign created from nothing; no screen, route or check may depend on it, and
  the front end has no control that switches fixture, clock or mode.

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

The mock is restarted in other modes while a user is signed in, and **Retry** must work without
signing in again. Tokens are fixed and stay valid across restarts, so:

| What comes back | What the front end does |
|---|---|
| `401 UNAUTHENTICATED` | The session is not valid: clear it, go to sign-in, return to the requested route after sign-in. |
| `403` | Keep the session. Show that this screen or record is not available to this account. |
| `500` | Keep the session. Show the error state with **Retry**. |
| No answer (network failure, mock restarting) | Keep the session. Show the error state with **Retry**. |

- A failure of `GET /api/auth/me` that is not a `401` is never read as an invalid token.
- After a reload the session is restored from what was stored at sign-in, before any request
  answers, so a protected route opened directly works in `slow`, `error` and `empty` modes: it
  shows its own loading, error or empty state, not the sign-in screen.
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
  no cloud storage, no database in PA#3.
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
  name. The PA#2 history stays as it is.

## 11. How "done" is checked

A step is done when every check below that applies to it was **run** and its real output was
read. The record of a check is what it actually printed or showed. Never write a result that was
not observed, and never produce a W3C report, a screenshot, a test log, a commit or a "passed"
line to stand in for a check that was not made. A check that could not be run is reported as not
run, with the reason.

**Contract and mock**

1. `node mock/server.mjs` freshly started with nothing set, then
   `node tools/contract-check.mjs` from the repository root: no FAIL line, and every note read.
   After a change in `mock/`, also `node mock/test/api-test.mjs`: `0 failed`. After a change to
   the slot rules of the front end (`client/src/utils/slots.js`), also
   `node client/tests/slots.check.mjs`, which compares them with the mock's own functions.
2. `git diff -- docs/api mock` read: no change that was not asked for.

**Build**

3. `npm run build` in `client/` succeeds, and `client/dist/` is the build of the last change.
4. The build is run with `npx vite preview` in `client/` and tested there, not only in the dev
   server.
5. The browser test is made with external network access switched off (only `localhost`
   reachable): the app loads no font, script, style or image from outside.

**The flow**

6. C1 to C11 walked end to end in the preview, on a freshly started mock, through the app's own
   links and buttons, with the demo accounts.
7. Every route of `FRONTEND.md` opened directly and reloaded, signed in and signed out; an
   unknown path shows the not-found screen.
8. Sign-in and authorisation for every role: each role reaches its own home and screens, is
   turned away from the others', and a signed-out visit to a protected route returns there after
   sign-in.

**The four mock modes**

9. The mock restarted in `normal`, `slow`, `error` and `empty`, and every data screen opened in
   each: loading shown, error with Retry shown, empty message shown with counts at 0.
10. With a screen showing its error, the mock is restarted in `normal` and **Retry** pressed: the
    data loads, without a page reload and without signing in again.
11. The mock's request log read: only endpoints of the contract, one request per thing a screen
    loads, nothing repeated while waiting or after an error.
12. Typing in the search box: the log shows debounced or cancelled requests, not one request per
    key.

**Responsive, semantic, valid**

13. Every route at 360, 768 and 1280 CSS pixels: no page-wide horizontal overflow, nothing cut
    off, a wide table scrolling inside its own wrapper.
14. At 360 px every link and button that stands on its own is at least 44 px tall.
15. Landmarks, exactly one `<h1>` per screen, no skipped heading level, a visible label for every
    input, field errors tied to their fields (`aria-describedby`).
16. W3C Nu HTML Checker on the **rendered** HTML of the main screens: the `<html>` copied from
    DevTools for each screen, not `client/dist/index.html`, which shows 0 errors even when a
    screen is broken. The checker's real answer is kept for each screen.
17. The two Console lines of the PA#2 rubric, which the PA#3 rubric says still apply (criterion
    6). The PA#2 rubric itself was not among the materials these rules were written from. PA#2's
    `TEST_GUIDE.md` records the two lines as below; **confirm their wording against the PA#2
    rubric before relying on them.**

    ```js
    document.documentElement.clientWidth
    document.documentElement.scrollWidth > document.documentElement.clientWidth
    ```

    The first is the width being tested (360, 768 or 1280); the second must be `false`.

## 12. Git

- One commit before each request to an assistant, so that the assistant's changes are their own
  diff. One commit per step or group of steps, with a message that says what changed.
- Each member commits under their own `user.name` and `user.email`.
- The team's local repository is the one that counts. A package from an assistant is a set of
  files to copy in, path by path; its `.git` folder never replaces the local one.
- PA#2 files and evidence are not restored, regenerated or cleaned up as part of a PA#3 task.
  PA#2 clean-up, if any, is its own commit.
- `AI-LOG.md` gets one entry per task given to an assistant, under `## PA#3`, written when the
  task is done: the tool, the request, what was changed or rejected and which check caught it.
