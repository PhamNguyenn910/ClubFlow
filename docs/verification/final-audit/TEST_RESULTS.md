# Test results

Linux native Node 22.23.5, PostgreSQL 17.12, loopback TCP/SCRAM. Candidate 66ac958 was extracted from the actual review ZIP. Clean server install and original tests passed 26/26. Final server and browser run at cf3b133 passed 35/35, 0 skipped. Time for npm test (wall): original 0m2.498s, revised 0m3.925s. Native npm start to first successful public campaign read was 459 ms.

| Original checker, independently reseeded file | Original | Revised |
|---|---:|---:|
| 01-auth.md | 6/6 | 6/6 |
| 02-campaign.md | 12/12 | 12/12 |
| 03-interview-setup.md | 4/4 | 4/4 |
| 04-applications.md | 18/18 | 18/18 |
| 05-screening.md | 20/20 | 20/20 |
| 06-schedule.md | 40/40 | 40/40 |
| 07-interviews.md | 21/21 | 21/21 |
| 08-results.md | 29/29 | 29/29 |
| 09-notifications.md | 23/23 | 23/23 |

All 173 examples passed, covering 31 endpoint pairs. Continuous diagnostic on each version returned 130/173 and exit 1 with 43 state conflicts. Raw per-example JSON preserves checker notes, including binary responses. PDF bytes, JWT claims, persistence and private projections also have independent assertions.

| Check | Actual evidence |
|---|---|
| Protected routes | All 29 methods/paths each received five invalid/missing identity cases; all 145 returned 401. Valid signed executive control returned 200. Stale role after an account change requires sign-in. |
| S4 ownership and confidentiality | Three participants × 48 GET targets × three stages = 432 real HTTP responses inspected for the exact A01 note. Authorized detail contained it. Separate tests and contract examples assert cross-applicant CV, wrong-interviewer and wrong-role status. |
| Scheduling and applications | One second before closing accepted, exact instant refused and ID counter intact. Original tests exercise deterministic first-fit, counterpart IDs, unassigned reason, competing confirmation/edit, one duplicate application and assessment uniqueness. |
| Results transaction | Injected an isolated database constraint failure on the second applicant. Stored publication timestamp stayed null and zero notices persisted. After removal, two distinct PostgreSQL session IDs waited on the campaign lock; two HTTP requests yielded 200/409 and six notices. |
| Passwords and seed | Seven demo account hashes in PostgreSQL; nine one-page PDFs checked with pdfinfo, cmp and on-disk size against SQL metadata. A09 = 1390 bytes. Two seed dumps compared equal after removing pg_dump's random restrict markers. |
| Frontend | Built with npm ci --ignore-scripts and npm run build. C1–C11 completed on the production preview, including interrupted request/Retry and empty states, six interviews and applicant notifications after reload. Backend restart retained state; new signing secret triggered sign-in. Frontend mock references found in client/src were comments. |
| Failure evidence | Empty npm cache made first offline install fail ENOTCACHED. Online install then succeeded as allowed by the marking setup. A first regression probe used an already stopped disposable cluster and failed ECONNREFUSED; excluded from RED evidence. After restart all three controls worked and the three target assertions failed. |
