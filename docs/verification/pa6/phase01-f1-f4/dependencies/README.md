# Dependency review, 27 December 2026

`npm ci` in `client/` reports "4 vulnerabilities (2 moderate, 1 high, 1 critical)". This file says
what they are, whether they reach the demonstration, and what was decided. **No dependency was
changed**: every fix needs a new major version, which the project rules leave to the team.

## Commands and result

Run in the assistant's container (Node.js 22.24.0, npm 10.9.9, npm registry reachable), at commit
`197cd29`; the three lockfiles are unchanged by this work.

| Command                                                                                          | Result                                                                                                                                |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `npm audit --json` (repository root: Prettier, ESLint, Playwright)                               | 0 vulnerabilities                                                                                                                     |
| `npm audit --prefix server --json` (Express, pg, Zod, jsonwebtoken, bcryptjs, Multer, Supertest) | 0 vulnerabilities                                                                                                                     |
| `npm audit --json` in `client/`                                                                  | 4: `vite` (critical), `esbuild` (moderate), `react-router` (high), `react-router-dom` (moderate). Raw output: `npm-audit-client.json` |

## The four packages

| Package            | Installed            | Kind                                                 | Used for                                           | Advisories npm lists             | Fixed in                               | A compatible update exists?                            |
| ------------------ | -------------------- | ---------------------------------------------------- | -------------------------------------------------- | -------------------------------- | -------------------------------------- | ------------------------------------------------------ |
| `vite`             | 5.4.21, the last 5.x | direct, development                                  | `npm run dev`, `npm run build`, `npm run preview`  | 9, the highest critical          | 6.4.6 for all nine (also 7.3.8, 8.4.6) | No: 5.4.21 is the newest 5.x; every fix is a new major |
| `esbuild`          | 0.21.5               | transitive, development (through `vite`)             | Transforms and minifies during the build           | 1, moderate                      | 0.25.0                                 | Only by changing `vite`: 6.4.6 brings 0.25.12          |
| `react-router`     | 6.30.6, the last 6.x | transitive, **runtime** (through `react-router-dom`) | The router inside the browser bundle               | 4, the highest high              | 7.18.3                                 | No: 6.30.6 is the newest 6.x                           |
| `react-router-dom` | 6.30.6, the last 6.x | direct, **runtime**                                  | `BrowserRouter`, `Link`, `Navigate`, `useNavigate` | Listed because of `react-router` | 7.18.8                                 | No                                                     |

## Do they reach the demonstration?

What the advisories describe, set against how ClubFlow uses the package. Two advisory pages were
read (marked _read_); the others could not be opened from the container, so they are judged from
the title, the CWE and the version range in `npm-audit-client.json` (_title only_).

| Advisory                                                                                                                                                      | What it is about                                                                                                     | In ClubFlow                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vite`: network-exposed development server permits remote code execution (critical, GHSA-p4f5-76q4-ffq7, _title only_)                                        | The development server reachable from the network                                                                    | `npm run dev` and `npm run preview` start Vite without `--host`, so it listens on localhost only. **Do not start `vite` with `--host` on a shared network.** Whether `vite preview` is covered was not verified |
| `vite`: four `launch-editor` advisories, one high (GHSA-587h-7wmj-h5pm, _read_)                                                                               | Opening a file in the editor from the development server; the page says "Only apps that runs on Windows is affected" | The team works on macOS; the development server is not used in the demonstration                                                                                                                                |
| `vite`: path traversal in optimized deps, `server.fs.allow`, `server.fs.deny`, cross-origin script through custom middleware (moderate and low, _title only_) | Files served by the development server                                                                               | Development server only; `vite.config.js` adds no middleware. Not part of the built bundle                                                                                                                      |
| `esbuild`: any website can send requests to the development server and read the response (moderate, GHSA-67mh-4wv8-2f99, _read_)                              | esbuild's own `serve` feature                                                                                        | Not used: Vite calls esbuild to transform files. The built bundle contains no esbuild code                                                                                                                      |
| `react-router`: open redirect through a backslash in `<Link>` and `useNavigate`, and through a tab character in `redirect()` (moderate, _title only_)         | A path taken from outside and handed to the router                                                                   | The one such path is `returnTo` of the sign-in screen. `client/src/utils/returnTo.js` refuses a backslash, every control character, `//` and another origin before the router sees it. `redirect()` is not used |
| `react-router`: constructor injection in `deserializeErrors()` during SSR hydration (moderate, _title only_)                                                  | Server-side rendering with hydration data                                                                            | Not used: the app is a client-side `BrowserRouter`                                                                                                                                                              |
| `react-router`: polynomial-time ReDoS in `matchPath` and `matchRoutes` (high, GHSA-x8j4-g9rr-8j87, _title only_)                                              | Route matching of a crafted address                                                                                  | Runs in the browser of the person who opens such an address: at worst that one tab is slow. The server does not match routes with this package                                                                  |

Summary: three of the four packages are build tools that are not in what the browser loads, and the
serious `vite` advisory concerns a development server exposed to a network. The router is in the
bundle; its open-redirect advisories are closed off by the check ClubFlow already has, and the ReDoS
can slow only the tab that opens a crafted address. This is an assessment from the sources named
above, not a security audit.

## What can be done, and what waits for a decision

| Option                                         | Effect                                                                                      | Risk                                                                                                                                             | State                                                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Keep everything as it is for the demonstration | `npm ci` keeps printing the four findings                                                   | None for the build: nothing changes. Keep the servers on localhost                                                                               | **Chosen for this work**                                                                                                                         |
| `vite` 5.4.21 → 6.4.6 (one major)              | Removes the critical `vite` finding and the `esbuild` one: 2 findings left, both the router | A new major of the build tool two days before the demonstration; `client/dist` changes (new file names), so the browser checks must be run again | **Tried on a copy only**, see `vite-6.4.6-trial.txt`: install, build and the browser checks passed there. Not applied. Needs the team's approval |
| `react-router-dom` 6.30.6 → 7.x                | Removes the last two findings                                                               | A new major of a runtime library: imports and behaviour change across the client                                                                 | Not tried. Not before the demonstration                                                                                                          |
| `npm audit fix --force`                        | Would move `vite` to 8.x and the router to 7.x at once                                      | Two or three majors at once, untested                                                                                                            | Not done, and not recommended                                                                                                                    |

To repeat the audit on another computer:

```sh
npm audit
npm audit --prefix server
(cd client && npm audit)
```
