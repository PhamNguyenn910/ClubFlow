# RED and GREEN history

Each row below refers to a native Node 22 test against the Express app. PostgreSQL-dependent tests create isolated schemas in the disposable database. The initial endpoint REDs were contract-level failures on missing routes. They do not separately demonstrate a previously exploitable flaw for every grouped assertion.

| Scope | RED | GREEN | Unchanged test in server/test | Observed result |
|---|---|---|---|---|
| P03.3 / S2 | `ec0afa2` | `a9d9347` | startup.test.js | Valid configuration served HTTP; missing JWT_SECRET also listened at RED. GREEN exits before listen. |
| P04 / S1, S3, S4 | `3799ccb` | `13078ae` | auth.test.js | The new auth routes returned 404 at RED. The absence of an arbitrary CORS header already followed from Express defaults. No insecure intermediate route or CORS configuration was introduced. |
| P05 / R1 | `53480e4` | `4e48f81` | campaign.test.js | GET /api/campaign returned 404 instead of the required published campaign. |
| P06 / setup | `c25b30e` | `0d29b30` | setup.test.js | The authenticated setup read returned 404; configuration checks now pass. |
| P07 / R2, R3, S5, S4 | `7e1c039` | `bbb6295` | applications.test.js | Application routes were missing. Both concurrent submissions initially received 404. GREEN has one 201, one 409 and an existing ID. |
| P08 / R4, S1, S4 | `ef87fd1` | `61f385c` | screening.test.js | Executive list/detail routes were missing. Tests cover isolation, literal search, private note and CSV. |
| P09 / R5, R6, R7 | `bf845f3` | `b453dd4` | schedule.test.js | Existing login and screening prerequisites worked. Schedule generation, preview and confirmation routes returned 404. At GREEN two confirmations yield one success. |
| P10 / R8, S4 | `6410784` | `663cc16` | interviews.test.js | Real confirmed interviews existed. The wrong interviewer received 404 instead of 403; the assigned user and duplicate race subsequently passed. |
| P11 / R8, S4 | `5d462ce` | `4ade7a8` | results.test.js | GET /api/results returned 404; complete walkthrough and concurrent publication now pass. |
| P13 / S5; R7 regression | `004deef` | `103d8b5` | verification.test.js | Rollback of a metadata failure already passed. Reseed left one UUID-named upload at RED. The schedule edit race already passed and is recorded as regression coverage. |
| P13 / S4; error envelope | `4b26080` | `1bb2185` | errors.test.js | Missing JWT with malformed JSON received 400 instead of 401. An unknown API route returned HTML. GREEN preserves auth-first precedence and the JSON error envelope. |

Verification compared each original test blob with the test on the final branch. Running the final suite executes these original assertions.
