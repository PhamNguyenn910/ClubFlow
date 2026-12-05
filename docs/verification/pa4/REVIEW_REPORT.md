# Architecture review

The Express app factory is separate from process startup. Configuration reads the marking .env, and missing JWT_SECRET stops the listener. The app verifies real JWTs, derives identity and role from PostgreSQL, binds SQL values and stores CV bytes under generated private filenames. The transaction covers the campaign lock, validation and related writes. Confirmation persists its immutable interviews and the business-clock step together. Publication persists final visibility and notices together.

The backend reuses PA3 domain calculations for campaign validation, first-fit scheduling, projection and result blockers. Each request obtains its state from PostgreSQL. No production handler imports the historical mock server or uses the mock as the database. The single-campaign design loads related rows before projecting them; fixed query counts and straightforward consistency trade off against memory use as a campaign grows. LocalStorage persists browser sessions across reloads; an XSS flaw on the origin could expose a token.

## Findings corrected during execution

* Combining selected interview module sections initially omitted a closing brace. An import failed with a SyntaxError. Restoring the brace allowed the original test to pass.
* A result handler missed its store lookup imports. The contract returned 500 instead of 200 and the premature publication control got 500 instead of 409. Adding the required imports fixed both.
* Clean-copy .env-only testing exposed a startup control that could not inherit DATABASE_URL. Loading .env at test process start repaired that test environment without changing the committed assertion.
* Failed metadata inserts already rolled back files. Reseeding after a successful upload left an unreferenced UUID file. The seed now retires only previously recorded generated keys after commit. The test preserves an unrelated file.
* Global body parsing initially returned 400 for an unauthenticated malformed mutation. Auth now runs first. Unknown API paths use the contract JSON error format.
* Chromium on this host initially had only a launcher; the user-space Debian headless shell also required matching ICU data. The headless browser cannot embed PDFs, so the new PA4 walkthrough checks the actual fetched blob (1390 bytes and PDF signature). The PA3 suite remains intact.

See KNOWN_ISSUES.md for remaining limitations and the RED/GREEN map for the exact history.
