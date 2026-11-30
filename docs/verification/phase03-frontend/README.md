# Phase 03 (React foundation, C1 and C2): outputs of the checks

Unedited outputs of checks that were run on 30 November 2026, after the last change to `client/`.
**They were produced by the AI assistant in its own Linux environment, not on a team member's
machine.** Before the team relies on them or cites them, a member repeats the checks locally.

The browser checks drove the installed Google Chrome with Playwright, with every address except
`localhost` blocked, against the real mock. Playwright and the check scripts are tools of the
assistant's environment; they are not in this repository and not in `client/package.json`.

| File | What was run | Result |
|---|---|---|
| `build.txt` | `npm ci`, `npm run build` in `client/` (Node 22.23.5), and the same source built with Node 18.20.8 | Build succeeds; the two builds are byte-identical. |
| `browser-flow.txt` | C1, C2, routing and the stored session, on `npx vite preview` | 32 passed, 0 failed. |
| `browser-flow-static-server.txt` | The same 32 checks on `client/dist` served by a plain Node static server with `index.html` fallback and `/api` forwarding (no Vite) | 32 passed, 0 failed. |
| `browser-modes.txt` | The mock restarted in `slow`, `error`, `empty`, stopped altogether, the browser offline, and the clean fixture | 13 passed, 0 failed. |
| `browser-campaign-states.txt` | The campaign screen with the mock started before the opening instant, at the planned closing instant, and after the Executive closed applications early | 3 passed, 0 failed. |
| `browser-responsive-semantic.txt` | 11 screens at 360, 768 and 1280 px: the two Console expressions, landmarks, headings, labels, tap targets; titles, keyboard, contrast | 37 passed, 0 failed. |
| `w3c-nu-rendered-html.txt` | The W3C Nu HTML Checker (`vnu.jar`, run locally) on the rendered HTML of 15 screens and states | 0 errors, 0 warnings. |
| `browser-dev-server.txt` | `npm run dev`: the proxy, the components preview, the confirmation dialog | 5 passed, 0 failed. |
| `api-client-check.txt` | `node client/tests/api-client.check.mjs` against a freshly started mock | 16 passed, 0 failed. |
| `contract-check-regression.txt` | `node tools/contract-check.mjs` on a freshly started mock, and a comparison of `docs/api/`, `mock/` and the checker with the approved package | 124/124, exit code 0; identical. |
| `screenshots/` | Full-page screenshots taken during the checks, at the width in the file name | — |

In the browser outputs, "browser console errors" lists the lines Chrome itself prints when a
request is answered 401, 404 or 500. Those answers are what the checks provoke on purpose; the
app throws no error of its own in any of them.

The Nu checker ran as the released `vnu.jar` on this machine, not through validator.w3.org,
which the environment cannot reach. It is the same checker.
