# Self-assessment report — ClubFlow PA#5

**Course:** CSC13008 Web Application Development — 24KTPM1, Semester 1 (2026–2027)
**Milestone:** PA#5 — Harness and AI dossier
**Team:** Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455)
**Total we claim:** 93 / 100, the number in our file name `24127295-24127431-24127455_93.zip`

The Classroom template was not among the materials we gave our assistant, so this report follows
the rubric's own wording, as our PA#3 report did:

- one row per criterion;
- the marks we claim;
- evidence that points at a file, a section of `HARNESS.md`, a commit or a CI run;
- what we did not manage.

## 1. Scorecard

| # | Criterion | Max | Claimed | Evidence |
|---|---|---|---|---|
| 1 | The rules file and how it changed | 15 | 15 | `AGENTS.md` and `HARNESS.md`, section 4: stack, documented commands, conventions and product-specific never list; history from `72177bb` (PA2) through `ef34c3d` (PA5). Multiple lines trace to incidents 2–6 and AI log entries. Browser checks added after `c743db8`. |
| 2 | Gates that run and can fail | 25 | 21 | Four documented commands in `HARNESS.md`, sections 2–3, verified in a fresh copy at `ef34c3d` (`checks/gates-final.txt`); CI uses the same commands. Actual red runs on `82f6d10`, `acf8e81`, `0c19cac`; green on `72a57ad` and both jobs on `c743db8` (run 47817622243) and `ef34c3d` (run 47820766130). Both jobs also passed on the prior tagged release `02b8abf` (run 47829352214); see PA5-24 for the separate fresh-clone review and documentation-only closing delta. Historical browser RED evidence and unchanged PA4 test blobs in `checks/pa5-enhancement/incident-evidence.txt`. No multi-milestone Actions history: we do not claim the top band. |
| 3 | Self-review: what the harness caught | 25 | 25 | Six concrete incidents across PA3, PA4 and the final build; `HARNESS.md`, sections 4, 5 and 5.1, names checks, fix commits and the corresponding rules or why none was needed. Four incidents caught by automated checks; two externally reviewed and reproduced. Historical RED/GREEN and identical test blobs are retained, with the new browser gate in `c743db8`. |
| 4 | `AI-LOG.md` for the whole project | 20 | 18 | PA2 through PA5, with history growing during the semester; PA2 original text restored from `8ef8ea0` and correction recorded as PA5-11; PA3 and PA4 retained. PA5-15 and PA5-16 record the two confirmed member reviews; PA5-17 to PA5-20 record the enhancements and final verification. PA5-21–23 add recovered request excerpts, decisions and commit mappings in `docs/verification/pa5/conversation-evidence/Conversation_Evidence.md`. PA5-24 records the closing review and its evidence boundaries. Earlier full transcripts, dates and individual attribution remain incomplete; the additions are explicitly retrospective. |
| 5 | Human gates | 10 | 10 | `HARNESS.md`, section 6, and `AGENTS.md` list database reset, schedule confirmation, publication, CV handling, Git operations and human finalization. See PA4-19, PA5-14, PA5-19 and PA5-20. The team representative ran the fresh checks and history audit; the 90-commit scan found zero matches under its configured patterns (`checks/pa5-enhancement/history-audit.txt`). `.env.example` leaves authentication values empty; only non-secret demo settings have defaults. PA5-23 and the recovered evidence index identify actual approvals, express Claude push authorization and the representative’s personally executed screenshot and fresh-copy verification. PA5-24 records the prior tag and independent review; control of the release tag and submission stays with the representative. |
| 6 | Commit history of the harness | 5 | 4 | Separate gate, lint, formatting, hook, build, rules, evidence and assessment commits, plus later member reviews and browser gate; see `git log`, `c743db8` and `ef34c3d`. The PA3 integration and the last-day PA5 work remain limitations; no history was rewritten. |
| | **Total** | **100** | **93** | |

## 2. What we did not manage

- Our CI exists only from PA#5, so the Actions page cannot show runs from earlier milestones.
- The formatter and the linter came only in PA#5: incidents 5 and 6 were caught a milestone or
  two after the code was written.
- The PA#3 phases have no commits of their own; the PA#3 rules rewrite is inside the integration
  commit `6759c70`.
- Three PA#2 entries of `AI-LOG.md` were edited in place in `6759c70`. In PA#5 we restored them as
  handed in and moved what the edits said into a dated correction; the edit itself stays in the
  history.
- The PA#4 entries of `AI-LOG.md` name no member, and the PA#4 commits are all under one name,
  although the back end was built and tested by the team together.
- The PA#5 harness commits were all made on the last day of the milestone.

## 3. Additional verified evidence — 7 December 2026

- Browser gate: `c743db8`. Mac 29/29; both CI jobs passed in [run 47817622243](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47817622243). Evidence: `checks/pa5-enhancement/browser-regression-mac.txt`.
- Historical PA3 RED 17/5 and GREEN 22/0; identical PA4 test blobs across both fix pairs. Evidence: `checks/pa5-enhancement/incident-evidence.txt`. These historical runs were inspected, not rerun in this enhancement.
- History audit: 90 commits, 1111 blobs, 908 paths, zero pattern matches requiring review. Evidence: `checks/pa5-enhancement/history-audit.txt`.
- AI log: PA5-17 to PA5-19 document the additional work. At that stage, earlier original prompts were unavailable; section 4 records the excerpts recovered later.

After reading the official PA5 rubric (pp. 3–5), we reassessed the evidence to 91/100 at that stage. The multi-milestone CI requirement and incomplete historical AI records remain limitations. The fresh-copy log records the tested code and gate configuration at `ef34c3d`. The subsequent changes to the tagged release `02b8abf` were documentation and evidence only. Both CI jobs on `02b8abf` completed successfully, and the separate Claude release review supplied by Nguyên reported a fresh-clone pass of all four gates and a matching production build. The closing documentation revision preserves those tested files and the original raw log without changing its tested hash.

## 4. Recovered conversation evidence — 7 December 2026

The team provided ChatGPT and Codex retrospective summaries and a printed Claude conversation. PA5-21–23 and the evidence index document concrete requests, changes, rejected approaches and human approval boundaries. The earlier score of 91 remains in Git history. We now claim 93/100 after team approval; Criterion 4 is 18/20 and Criterion 5 is 10/10. The 18-point AI-log claim is a lower-edge top-band estimate based on recovered concrete evidence and preserved history, subject to marking; missing older attribution and contemporaneous entries may keep it in the lower band. The multi-milestone CI and mixed/late commit limitations still apply. No historical test, source file or commit was changed. The closing review and the human release boundary are recorded in section 5 and PA5-24.

## 5. Release verification and document closure — 7 December 2026

The release review concerns `02b8abfd68b83edca73b639eb082ed57951426d4`, the prior `final` tag verified in GitHub and in the team's 93-point ZIP. Both CI jobs passed in [run 47829352214](https://github.com/PhamNguyenn910/ClubFlow/actions/runs/47829352214). Claude's separate audit report, supplied by Nguyên, states that a fresh clone of that tag passed format, lint, the 49 server tests, 13 and 11 client checks, and 22 and 7 browser checks; the rebuilt client matched `client/dist`. The report is secondary evidence, not a replacement for the raw terminal transcript in `checks/gates-final.txt` (which identifies `ef34c3d`).

The closing changes synchronize the current dossier and append PA5-24, while retaining the historical log entries as written. They do not modify runtime source, dependencies, test assertions, gate configuration, contract or tracked build. The Git ref `final` identifies the exact released commit; the human-controlled submission is not represented as already performed. The 93-point claim is unchanged, including the disclosed historical limitations and the possibility of a lower mark under the rubric's honesty adjustment. No score increase is claimed for this documentation correction.
