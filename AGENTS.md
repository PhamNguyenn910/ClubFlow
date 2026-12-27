# ClubFlow — rules for the assistant

ClubFlow is the HCMUS Creative Society recruitment app: an Executive publishes a campaign,
applicants apply with a CV, the Executive screens and schedules interviews, interviewers assess,
results are published. Read this file before every task; if a request conflicts with it, stop and
say so. PA#4 detail (screen states, the 401/403/500 table, R1–R8, S1–S5):
`docs/harness/PA4-engineering-rules.md`. This file wins.

## Stack

- `client/`: React 18, Vite 5, React Router, plain CSS. `client/dist/` is committed: rebuild it
  after any change in `client/src/`.
- `server/`: Node.js 22, Express 5, PostgreSQL 17 (`pg`), Zod, JWT, `bcryptjs`, private CV files
  in `UPLOAD_DIR`.
- `docs/api/`: the API contract. `tools/contract-check.mjs`: the lecturer's checker, never edited. `mock/`: the
  PA#3 mock, kept for the client checks.

## Commands (repository root; setup in HARNESS.md, section 3)

```sh
npm ci --ignore-scripts && npm ci --prefix server --ignore-scripts
npm run format:check   # Prettier
npm run lint           # ESLint, no warning allowed
npm test               # client slot and setup checks, then the server tests on PostgreSQL
npm --prefix client run build
npm run test:browser    # regression against the PA3 mock
```

CI runs four gates on every push and pull request. Keep the original three pre-commit checks; run browser regression for client or browser-test changes (setup in HARNESS.md). Check both CI jobs before tagging final.

## Conventions

- Contract first, test first: change `docs/api/` with a `## Changes` line before the code; commit a
  failing test named after its rule (R1–R8, S1–S5) before the fix.
- The front end calls relative `/api/...` paths. Dates, counts and states on a screen come from the
  API, never from the browser's clock or from constants. Every screen that loads data has loading,
  error with Retry, empty and loaded states.
- One commit per change, by the member who did it, under their own name. Each assistant task gets
  an `AI-LOG.md` entry (date, tool, member, request, output, kept, changed, rejected, checks,
  commit).

## Never

- Never commit `.env`, `marking.env`, a password, a JWT secret or a database URL with a password.
- Never edit, skip or loosen a test, the contract or the seed to make a check pass: stop and
  explain the disagreement.
- Never add `eslint-disable`, switch a lint rule off or make a CI step unable to fail. Fix the code,
  or give the reason in HARNESS.md and the commit message.
- Never claim a check passed unless it was run and its output read. Never invent a prompt, a
  result, a commit or an `AI-LOG.md` entry.
- Never change the schema outside `server/src/db/schema.sql` and the seed; never run
  `npm run seed` on a database that may not be wiped.
- Never put a real student's CV or personal data in a prompt, the seed or a test.
- A protected route checks the token before it reads the body: no valid token means 401, even
  for a broken body.
- Text PostgreSQL cannot store (U+0000, a lone surrogate) gets a 400 or a denied sign-in, never
  a 500.
- A screen acts on an answer only while the user is still on it: a late answer never navigates.
  Preserve these regression assertions and run `npm run test:browser` after related changes.
- Never sign the user out on a 403, a 500 or a lost connection; never retry by itself.
- Never make one person both applicant and interviewer, call an account "verified", or add a
  template footer.
- The assistant commits or pushes only when a member asks, under that member's name with a
  `Co-Authored-By` line. It never merges into `main`, tags `final`, force-pushes or rewrites
  history (HARNESS.md, section 6).

## PA6 regression rules from observed incidents

### Responsive layouts and text integrity

- A page without horizontal scrolling can still contain broken words,
  clipped controls or text outside its container.
- Check changed screens at 360, 390, 768, 820, 1024, 1100, 1280
  and 1440 CSS pixels.
- Verify long department names, position titles, dates, status badges
  and action labels inside their actual containers.
- Preserve readable text and accessible controls. Do not hide content
  or reduce font sizes solely to satisfy a layout check.
- Save before-and-after evidence for responsive defects.
- Reference: PA2 feedback and PA6 Phase 02, commits a812187,
  a597c31 and b6ed883.

### Recovery from partial API failures

- When several resources on the same screen fail together, provide
  one user action that retries all relevant failed resources.
- Preserve successful data, selected records and active filters.
- Prevent duplicate requests while recovery is already in progress.
- Verify partial failure, complete failure and recovery with an open
  detail panel when applicable.
- Reference: PA3 Application Review feedback and PA6 commits
  4148823 and 134cc48.

### Seed and command verification

- A successful exit code alone is insufficient evidence that a
  database command performed its intended operation.
- Verify the resulting database state and expected records.
- Preserve the symbolic-link regression check for the PA6 seed.
- Run destructive seed checks only against disposable databases.
- Reference: PA6 commits 0d4cb38 and 6d6e824.
