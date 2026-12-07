# Self-assessment report — ClubFlow PA#5

**Course:** CSC13008 Web Application Development — 24KTPM1, Semester 1 (2026–2027)
**Milestone:** PA#5 — Harness and AI dossier
**Team:** Phạm Hoàng Khôi Nguyên (24127295), Vũ Huỳnh Đăng Khôi (24127431), Lại Phan Nhật Nam (24127455)
**Total we claim:** 81 / 100, the number in our file name `24127295-24127431-24127455_81.zip`

The Classroom template was not among the materials we gave our assistant, so this report follows
the rubric's own wording, as our PA#3 report did:

- one row per criterion;
- the marks we claim;
- evidence that points at a file, a section of `HARNESS.md`, a commit or a CI run;
- what we did not manage.

## 1. Scorecard

| # | Criterion | Max | Claimed | Evidence |
|---|---|---|---|---|
| 1 | The rules file and how it changed | 15 | 13 | `AGENTS.md`: one page (about 550 words) with the stack, the commands of `HARNESS.md`, section 3, the conventions and a never list about ClubFlow. Its history has six commits from PA#2 to PA#5 (`HARNESS.md`, section 4). Lines traced through the timeline: `8ef8ea0` to `AI-LOG.md` PA#2 sections 5 and 6; `0cd11af` to PA#3 entry 15; the PA#5 lines to incidents 2 to 6 of `HARNESS.md`, section 5, and to `AI-LOG.md` PA5-13 and PA5-14. Not 15: the PA#3 rewrite sits inside the integration commit `6759c70`, and the incident lines came in PA#5. |
| 2 | Gates that run and can fail | 25 | 20 | Four gates, one command each from the root (`HARNESS.md`, sections 2 and 3); the original three passed in a fresh copy (`checks/gates-final.txt`). CI runs the original three commands and the browser job on every push (`.github/workflows/ci.yml`): red on `82f6d10` (format, lint), `acf8e81` (format) and `0c19cac` (lint), then green from `72a57ad` on (`checks/ci-runs.png`; the run links in `HARNESS.md`, sections 2 and 3). Each original gate names where it went red: `checks/gates-first-run.txt`, `4b26080`, `48ff5f3`. No rule off, no `eslint-disable`, no skipped test. Not in the top band: our Actions page has runs from PA#5 only. |
| 3 | Self-review: what the harness caught | 25 | 22 | Six incidents from PA#3 (C3, C5: `1bfe4b1`), PA#4 (S4 precedence: `4b26080` to `1bb2185`; PostgreSQL text: `48ff5f3` to `2dc1331`) and the final build (copied imports; silenced hook rule), each with the check that caught it, the fix commit and the rule added or why none (`HARNESS.md`, section 5). Four were caught by an automated check: a test (3, 4) or the linter (5, 6). The PA#4 RED commits were run again: `AI-LOG.md` PA5-12. |
| 4 | `AI-LOG.md` for the whole project | 20 | 15 | One file with PA#2, PA#3, PA#4 and PA#5; the PA#5 entries cover the preparation and the first version made with ChatGPT and Codex (PA5-01, PA5-02) and this version, made with Claude (PA5-03 to PA5-13), with the tag and submission reserved for human approval (PA5-14). The PA#2 entries again read as handed in, and what was changed in them in `6759c70` is now a dated correction (PA5-11); the PA#3 and PA#4 entries are unchanged. The file grew in 13 commits from PA#2 to PA#4 (`git log --follow -- AI-LOG.md`). Changed and Rejected name files and commits. Lower: the PA#2 edit in place is in the history, the PA#2 entries have no dates, the PA#4 entries name no member, and the PA#5 entries were consolidated retrospectively. |
| 5 | Human gates | 10 | 8 | `HARNESS.md`, section 6: the seed, the confirmation, the publication, CV uploads, the commits and pushes (earlier harness commits made by Claude at our request; later evidence and documentation integrated by the team representative), the tag and the submission, each with who ran it and where it is recorded; the work we kept, with `AI-LOG.md` PA5-14 (human operations with assistant guidance) and PA#3 entry 16 (Rejected). No matches requiring review in the configured history scan (`python3 tools/audit-pa4-history.py`: 0 matches; `AI-LOG.md` PA5-09). `server/.env.example` leaves `DATABASE_URL` and `JWT_SECRET` empty; four variables without secrets keep the values the demo needs. |
| 6 | Commit history of the harness | 5 | 3 | PA#5: one commit per part (gates, lint fixes, formatting, hook rule, build, `.env.example`, rules file, `HARNESS.md`, self-assessment, screenshot, `AI-LOG.md`), each message saying what changed and why; Claude made the earlier harness commits at Nguyên's request with co-author trailers; Nguyên integrated later evidence, documentation and the browser gate, including the two confirmed member reviews (`AI-LOG.md` PA5-13). Lower: the PA#5 harness commits are all from 7 December, the PA#3 rules rewrite is inside a feature commit (`6759c70`), and the PA#2 log was committed with other documents. |
| | **Total** | **100** | **81** | |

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
- AI log: PA5-17 to PA5-19 document the additional work. Earlier original prompts remain unavailable in this update.

These improvements strengthen the submission without erasing the historical limitations. The existing score is retained pending final reassessment.
