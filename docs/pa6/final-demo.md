# PA#6 final demonstration: the 5-minute checklist and the 4-minute recording

Two run sheets for the main flow of `docs/pa6/demo-environment.md`: one for the live slot, one
for the video. Both follow `client/tests/pa6/final-flow.mjs`, which walks the same steps on the
screens and compares them with the back end; when a step here and the script disagree, the script
is the one that was run. Nothing here adds a rule or a shortcut: every step is a press on a screen
of the app.

## 1. Before the slot

Do these in order; each line can be ticked.

1. The commit to demonstrate is pushed, and `git status` shows no change to the code.
2. Node.js 22 in the terminal (`node -v`). Docker Desktop is running.
3. The demonstration database, the file `server/.env.pa6`, the seed and the two servers, exactly
   as in `docs/pa6/demo-environment.md`, section 5. The seed must print
   `PA6 demonstration dataset ready in clubflow_pa6_demo` and
   `Demo clock starts at 2026-11-12T09:00:00+07:00 (DEMO_CLOCK=step)` without a `Note:` line.
4. Five browser windows, each with a session of its own, because one browser profile keeps one
   session: four profiles (Executive, Student A, the two interviewers) and one private window
   for the visitor. The demo accounts are in `BACKEND.md`, section 3.
5. Sign in before the slot in three of them: the Executive (`exec`), Phạm Quang Huy
   (`int-content`) and Trương Mỹ Duyên (`int-comms`). Leave Student A signed out: the flow shows
   that Apply asks to sign in. Leave the visitor window on <http://localhost:4173>.
6. Two small PDF files on the desktop with invented content, for the two CVs. No real CV.
7. Zoom the windows so that a row of Interview Scheduling is readable from the back of the room.

The dataset holds no application before the demonstration. The first application gets the id
`A01` and the second `A02`; read them from the screen instead of announcing them in advance.

## 2. The 5-minute live demonstration

| Time | Window | Press | What to point at | Rubric |
| --- | --- | --- | --- | --- |
| 0:00 | Visitor | (nothing) | "No campaign has been published yet" | F1 |
| 0:10 | Executive | Manage campaign → Preview Campaign → Back to editing → Publish Campaign | The preview sends nothing; "Campaign published" | F3 |
| 0:35 | Visitor | Reload | The campaign and its four positions; Apply leads to Sign in | F1 |
| 0:45 | Executive | Interview setup: tick Communications Officer for Trương Mỹ Duyên and Content Writer for Phạm Quang Huy → Save Changes → reload | 20 minutes, rooms A101 and B203, the two ticks after the reload | F4 |
| 1:10 | Student A | Campaign → Apply at Content Writer → sign in → statement, three windows (09:00, 10:00, 11:00), CV → Submit application | The id of the new application | F2, F5 |
| 1:40 | Student A | Campaign → Apply at Communications Officer → the same three windows, the second CV → Submit application → My applications | Two applications, both Submitted | F5, F6 |
| 2:00 | Executive | Applications → the first row: CV, statement, an internal note, Save note → Shortlist Candidate → the second row → Shortlist Candidate | Only the open application changes each time | F7 |
| 2:25 | Executive | Manage campaign → Close Applications → confirm | "Applications closed" | F3 |
| 2:35 | Executive | Schedule → 09:00, 12:00, 20 minutes → Generate Draft | Two rows Proposed, 09:00–09:20 and 09:20–09:40 | F8 |
| 2:50 | Executive | Edit on the second row → 09:00, room B203 → Apply and check → Save Changes → reload | Both rows Conflict, each naming the other; Approve & Confirm Schedule is off, and the blocker names both applications | F8, F9 |
| 3:15 | Executive | Resolve on the second row → 09:20 → Apply and check → Save Changes → Approve & Confirm Schedule → confirm in the summary | "Schedule confirmed"; no Edit, no Generate Draft | F9 |
| 3:35 | Executive | Reload; Manage campaign; Interview setup | Confirmed after the reload; both screens read-only | F9 |
| 3:45 | Student A | My applications | "Interview scheduled" on both, with time and room | F6 |
| 3:55 | Phạm Quang Huy | My interviews → the interview → CV → assessment text → Submit Assessment → confirm | One interview only; the assessment is stored | F10 |
| 4:15 | Trương Mỹ Duyên | The same for the other interview | The other interview only | F10 |
| 4:30 | Executive | Results → Record Pass on the first → Record Fail on the second | Two decisions, one per application | F11 |
| 4:40 | Student A | Reload My applications | Still no result | F11 |
| 4:45 | Executive | Publish Results → confirm | "Results published" | F11 |
| 4:50 | Student A | My applications → Notifications → open one notification | Passed on one, Not selected on the other; the notification opens its own application | F11 |

Say this once, at the confirmation: the server's demo clock moves from 12 Nov 2026 09:00 to
25 Nov 2026 09:00 at that moment, so the interviews of 24 Nov have ended and assessments can be
recorded. It is a setting of the server (`DEMO_CLOCK=step`), described in
`docs/pa6/demo-environment.md`, section 4; nobody changes a clock by hand.

If there is time for one refusal, open the address of the other interviewer's interview in an
interviewer window (`/interviewer/interviews/` and the other id): "This interview is not yours".

## 3. The recording, at most 4 minutes

Record the same flow with fewer stops. Keep every window visible long enough to read its
heading; cut waiting, never a step.

| Shot | Length | Content |
| --- | --- | --- |
| 1 | 0:15 | Visitor: nothing published. Executive: Preview Campaign, then Publish Campaign |
| 2 | 0:15 | Visitor: the public campaign. Executive: Interview setup saved, after a reload |
| 3 | 0:30 | Student A: Apply, sign in, the two applications with their PDF CVs, My applications |
| 4 | 0:25 | Executive: the drawer with the CV and the statement, the internal note, both shortlisted |
| 5 | 0:10 | Executive: Close Applications |
| 6 | 0:20 | Executive: Generate Draft, two Proposed rows |
| 7 | 0:25 | Executive: Edit to 09:00 in B203, Save Changes, reload: both rows Conflict, the confirmation blocked |
| 8 | 0:25 | Executive: Resolve, Save Changes, the summary, Schedule confirmed, read-only after a reload |
| 9 | 0:15 | Student A and one interviewer: their own interviews |
| 10 | 0:20 | The two interviewers: one assessment each |
| 11 | 0:15 | Executive: Pass and Fail; Student A: nothing yet |
| 12 | 0:10 | Executive: Publish Results |
| 13 | 0:15 | Student A: the two results, the two notifications, one opened |

The lengths add up to 4:00. Name the product-owner decisions of the brief, section 6, on slide 1
of the presentation, not in the recording.

## 4. If something goes wrong

- A step was pressed out of order, or a rehearsal used the data: stop the server, seed again with
  the same command (`node --env-file=.env.pa6 src/db/seed-pa6.js`), start the server, reload the
  windows. The seed resets only a database it seeded itself and refuses any other.
- A window shows another person's name: it shares a profile with another window. Use one profile
  per person; do not sign in twice in one profile.
- "The interview has not ended yet": the server was started without `DEMO_CLOCK=step`, or the
  database was seeded with another `DEMO_NOW`. Check the two lines the seed printed and seed again.
- A request fails: press the Retry the screen offers once. Nothing is retried by itself, and
  nobody is signed out by a failed request.

Do not edit the database, do not call the API by hand and do not change the clock of the computer
during the demonstration: the rubric scores what the screens do through the real back end.
