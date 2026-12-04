# Interview schedule

## Setup on the fresh PA4 seed

Run these successful HTTP requests once in the order shown, using the step clock.

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-20",
  "interviewDate": "2026-11-24",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged."
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus."
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": null, "department": "Design & Media", "title": "Photographer", "quota": 1,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos."
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "camp-2026-autumn",
  "status": "published",
  "hasUnpublishedChanges": false,
  "savedAt": "2026-11-12T09:00:00+07:00",
  "publishedAt": "2026-11-12T09:00:00+07:00",
  "applicationState": "open",
  "closesAt": "2026-11-21T00:00:00+07:00",
  "closedEarly": false,
  "scheduleConfirmedAt": null,
  "serverTime": "2026-11-12T09:00:00+07:00",
  "locks": {"opensOn": true, "closesOn": false, "interviewDate": true, "availabilityWindows": true, "all": false},
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-20",
  "interviewDate": "2026-11-24",
  "positions": [
    {"id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3, "description": "Write clear announcements, member stories and recruitment updates for HCS.", "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged.", "applicationCount": 3},
    {"id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2, "description": "Plan and publish HCS announcements across social channels and answer member questions.", "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.", "applicationCount": 1},
    {"id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3, "description": "Design social posts, event banners and accessible visual assets for students.", "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy.", "applicationCount": 3},
    {"id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3, "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.", "requirements": "Planning skills, reliable communication and experience supporting student activities.", "applicationCount": 2},
    {"id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 1, "description": "Photograph HCS events and prepare edited photo sets for the content team.", "requirements": "Access to a camera and a short portfolio of event or portrait photos.", "applicationCount": 0}
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

```http
PUT /api/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "slotMinutes": 20,
  "roomIds": ["room-a101", "room-a103", "room-b203"],
  "interviewers": [
    {
      "id": "u-int-comms", "positionIds": ["pos-comms", "pos-events"],
      "availability": [{"startTime": "09:00", "endTime": "11:00"}, {"startTime": "15:00", "endTime": "16:00"}]
    },
    {
      "id": "u-int-content", "positionIds": ["pos-content"],
      "availability": [{"startTime": "09:00", "endTime": "12:00"}]
    },
    {
      "id": "u-int-design", "positionIds": ["pos-design"],
      "availability": [{"startTime": "09:00", "endTime": "10:00"}, {"startTime": "14:00", "endTime": "15:00"}]
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "interviewDate": "2026-11-24",
  "slotMinutes": 20,
  "locked": false,
  "rooms": [
    {"id": "room-a101", "name": "A101", "selected": true},
    {"id": "room-a103", "name": "A103", "selected": true},
    {"id": "room-b203", "name": "B203", "selected": true},
    {"id": "room-c305", "name": "C305", "selected": false}
  ],
  "interviewers": [
    {
      "id": "u-int-comms",
      "fullName": "Trương Mỹ Duyên",
      "email": "int-comms@clubflow.test",
      "positionIds": [
        "pos-comms",
        "pos-events"
      ],
      "availability": [
        {"startTime": "09:00", "endTime": "11:00"},
        {"startTime": "15:00", "endTime": "16:00"}
      ]
    },
    {
      "id": "u-int-content",
      "fullName": "Phạm Quang Huy",
      "email": "int-content@clubflow.test",
      "positionIds": [
        "pos-content"
      ],
      "availability": [
        {"startTime": "09:00", "endTime": "12:00"}
      ]
    },
    {
      "id": "u-int-design",
      "fullName": "Vũ Thanh Trúc",
      "email": "int-design@clubflow.test",
      "positionIds": [
        "pos-design"
      ],
      "availability": [
        {"startTime": "09:00", "endTime": "10:00"},
        {"startTime": "14:00", "endTime": "15:00"}
      ]
    }
  ]
}
```

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F positionId=pos-content \
  -F email=studentb@clubflow.test \
  -F phone=0912345678 \
  -F "motivation=I edit the newsletter of my faculty and want to write member stories for HCS." \
  -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 -F availabilityWindowIds=win-4 \
  -F "cv=@{{file:cv.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "A10",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "department": "Content & Communications",
  "submittedAt": "2026-11-12T09:00:00+07:00",
  "fullName": "Huỳnh Lê Minh Quân",
  "studentId": "S241507",
  "faculty": "Mathematics and Computer Science",
  "email": "studentb@clubflow.test",
  "phone": "0912345678",
  "motivation": "I edit the newsletter of my faculty and want to write member stories for HCS.",
  "availabilityWindowIds": [
    "win-2",
    "win-3",
    "win-4"
  ],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 204800,
  "screening": {"status": "submitted", "message": null},
  "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
  "finalResult": {"decision": null, "publishedAt": null}
}
```

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F positionId=pos-comms \
  -F email=studentb@clubflow.test \
  -F phone=0912345678 \
  -F "motivation=I enjoy answering questions in student groups and would like to manage announcements for HCS." \
  -F availabilityWindowIds=win-1 -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 -F availabilityWindowIds=win-5 \
  -F "cv=@{{file:cv.pdf:150KB}};type=application/pdf"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "A11",
  "positionId": "pos-comms",
  "positionTitle": "Communications Officer",
  "department": "Content & Communications",
  "submittedAt": "2026-11-12T09:00:00+07:00",
  "fullName": "Huỳnh Lê Minh Quân",
  "studentId": "S241507",
  "faculty": "Mathematics and Computer Science",
  "email": "studentb@clubflow.test",
  "phone": "0912345678",
  "motivation": "I enjoy answering questions in student groups and would like to manage announcements for HCS.",
  "availabilityWindowIds": [
    "win-1",
    "win-2",
    "win-3",
    "win-5"
  ],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 153600,
  "screening": {"status": "submitted", "message": null},
  "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
  "finalResult": {"decision": null, "publishedAt": null}
}
```

```http
PATCH /api/applications/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "A01",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "department": "Content & Communications",
  "submittedAt": "2026-11-05T09:15:00+07:00",
  "fullName": "Nguyễn Trần Bảo Anh",
  "studentId": "S241001",
  "faculty": "Information Technology",
  "email": "studenta@clubflow.test",
  "phone": "0901234501",
  "motivation": "I have written content for campus events and enjoy explaining complex topics in a clear, accessible way. I want to help HCS publish thoughtful campaigns that new students can trust.",
  "motivationWordCount": 30,
  "availabilityWindowIds": [
    "win-1",
    "win-2",
    "win-3"
  ],
  "cvFileName": "A01-CV.pdf",
  "cvSizeBytes": 44542,
  "screening": {"status": "shortlisted", "decidedAt": "2026-11-12T09:00:00+07:00", "internalNote": "Executive review only — A01 indigo folder 47.", "message": null}
}
```

```http
PATCH /api/applications/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "A02",
  "positionId": "pos-comms",
  "positionTitle": "Communications Officer",
  "department": "Content & Communications",
  "submittedAt": "2026-11-06T14:30:00+07:00",
  "fullName": "Nguyễn Trần Bảo Anh",
  "studentId": "S241001",
  "faculty": "Information Technology",
  "email": "studenta@clubflow.test",
  "phone": "0901234501",
  "motivation": "I ran the social channels of my class union for a year and enjoy turning event details into short, friendly announcements. I would like to help HCS keep its members informed and answer their questions quickly.",
  "motivationWordCount": 36,
  "availabilityWindowIds": [
    "win-1",
    "win-2",
    "win-3"
  ],
  "cvFileName": "A02-CV.pdf",
  "cvSizeBytes": 44538,
  "screening": {"status": "shortlisted", "decidedAt": "2026-11-12T09:00:00+07:00", "internalNote": "", "message": null}
}
```

```http
PATCH /api/applications/A10
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "screeningStatus": "rejected",
  "internalNote": "Newsletter samples are too short to judge. Encourage a new application next intake.",
  "screeningMessage": "Thank you for applying. We could not shortlist this application in the Autumn intake; you are welcome to apply again next semester."
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "A10",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "department": "Content & Communications",
  "submittedAt": "2026-11-12T09:00:00+07:00",
  "fullName": "Huỳnh Lê Minh Quân",
  "studentId": "S241507",
  "faculty": "Mathematics and Computer Science",
  "email": "studentb@clubflow.test",
  "phone": "0912345678",
  "motivation": "I edit the newsletter of my faculty and want to write member stories for HCS.",
  "motivationWordCount": 15,
  "availabilityWindowIds": [
    "win-2",
    "win-3",
    "win-4"
  ],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 204800,
  "screening": {"status": "rejected", "decidedAt": "2026-11-12T09:00:00+07:00", "internalNote": "Newsletter samples are too short to judge. Encourage a new application next intake.", "message": "Thank you for applying. We could not shortlist this application in the Autumn intake; you are welcome to apply again next semester."}
}
```

## Resource scenarios

Steps C8 and C9: *Interview Scheduling*. The Executive generates a draft for the shortlisted
applications, adjusts it by hand, saves it, and confirms it once nothing blocks confirmation.
After confirmation the schedule is official and read-only.

The campaign has one schedule, so it has no id in its paths. Each shortlisted application has at
most one interview, so a row is identified by its `applicationId`.

## The schedule object

Answered by every JSON endpoint of this file.

| Field | Type | Notes |
|---|---|---|
| `state` | string | `none`: no draft has been generated yet. `draft`: can be generated again, edited and saved. `confirmed`: official and read-only. |
| `parameters.date` | date or null | The interview date of the campaign; `null` only while no campaign is published. |
| `parameters.windowStart`, `.windowEnd` | time or null | The time window the draft was generated for; `null` only while no campaign is published. |
| `parameters.slotMinutes` | integer | `15`, `20` or `30`: the one slot duration of the campaign. Always equal to `slotMinutes` of the interview setup (`03-interview-setup.md`, *One slot duration*). |
| `generatedAt`, `savedAt` | instant or null | The last *Generate* and the last *Save Changes*; `null` while `state` is `none`. |
| `confirmedAt` | instant or null | |
| `rows` | list | One row for **every shortlisted application**, ordered by submission time, then id. |
| `blockers` | list | Issues (`code`, `message`, `ids`) that stop confirmation now; see [Confirmation](#confirmation). `[]` when the draft can be confirmed, and after confirmation. |
| `slots` | list | Every slot of the interview date, earliest first: `startTime`, `endTime`. See [Slots](#slots). The slot edit offers these times. `[]` while no campaign is published, and when no slot of `slotMinutes` fits the availability windows: at least one duration gives every window a slot of its own (`02-campaign.md`), but another may fit none. A generation with a shorter duration then gives slots again. |

While `state` is `none`, `parameters` holds the defaults for the form: the interview date, the
start of the first and the end of the last availability window, and the setup's `slotMinutes`.

### Slots

The interview date is cut into slots of `slotMinutes`, counted from the start of the campaign's
earliest availability window. A slot exists when it lies inside the availability windows
(windows that touch count as one span). With the sample campaign and 20 minutes these are
09:00–09:20 … 11:40–12:00 and 14:00–14:20 … 15:40–16:00.

Every interview sits on one of these slots. The **time window** of a generation (`windowStart`,
`windowEnd`) narrows what First-Fit may use: only the slots that lie inside it. An assignment made
by hand may use any slot of the day, also one outside the time window.

Windows and slots are different things. The **availability windows** belong to the campaign: the
Executive publishes them, applicants choose among them, and they are locked from the first
application. The **slots** are worked out from those windows and the slot duration each time the
schedule is answered. Changing the duration cuts the same windows into other slots; it never
changes a window or what an applicant chose.

When the duration changes, everything that depends on it changes in the same request: `slots`,
the assignments of the draft (cleared by a change in the interview setup, replaced by a
generation), the status and the reason of every row, and the blockers. The two ways of changing
it, and their effect, are in `03-interview-setup.md`, *One slot duration*.

### Rows

| Field | Type | Notes |
|---|---|---|
| `applicationId`, `applicantName`, `studentId` | string | |
| `positionId`, `positionTitle` | string | |
| `availabilityWindowIds` | list of strings | The windows the applicant chose. |
| `status` | string | `proposed`, `unassigned`, `conflict`, or `confirmed` once the schedule is confirmed. |
| `startTime`, `endTime` | time or null | `null` when `unassigned`. |
| `interviewerId`, `interviewerName` | string or null | `null` when `unassigned`. |
| `roomId`, `roomName` | string or null | `null` when `unassigned`. |
| `reasonCode`, `reason` | string or null | Why the row is `unassigned`; `null` otherwise. |
| `conflicts` | list | What the row overlaps with when it is `conflict`; `[]` otherwise. Each entry: `type`, `withApplicationId`, `message`. |

| `status` | Meaning |
|---|---|
| `proposed` | Has a slot, an interviewer and a room, and overlaps with nothing. |
| `unassigned` | Has no interview yet. The application is **not** rejected: the Executive assigns a slot, or changes the setup and generates again. |
| `conflict` | Has a slot that overlaps in time with another row for the same applicant, the same interviewer or the same room. Both rows of an overlap are `conflict` and each names the other. |
| `confirmed` | Official. |

The counts on the screen are counted from `rows`: every shortlisted application is exactly one
row with exactly one status, so the counts always add up to the number of rows.

| `reasonCode` | When |
|---|---|
| `NO_INTERVIEWER` | No interviewer is assigned to the position. |
| `NO_COMMON_TIME` | No slot inside the time window lies inside both the applicant's windows and the availability of an interviewer for the position. A slot outside the time window may still suit. |
| `NO_FREE_SLOT` | Such slots exist inside the time window, but in each of them the applicant, every interviewer for the position or every selected room is already taken. |
| `NOT_GENERATED` | A slot inside the time window is available; the application was shortlisted, or its assignment was cleared, after the last generation. |

The reason is worked out when the schedule is answered, from the current setup and the other rows.

| Conflict `type` | The two rows overlap in time and … |
|---|---|
| `applicant` | belong to the same student (two applications of one person). |
| `interviewer` | have the same interviewer. |
| `room` | are in the same room. |

### How a draft is generated (PO-01)

First-Fit, with no optimisation afterwards:

1. Only shortlisted applications are scheduled.
2. Applications are taken in order of submission time, earliest first; equal times in order of id.
3. For each application the slots inside the time window are tried earliest first. For each slot, the interviewers
   assigned to the position are tried in order of id; for each of them, the selected rooms are
   tried in order of id. The first combination that passes all four checks is taken:
   - the slot lies inside the windows the applicant chose (windows that touch count as one span);
   - the applicant has no other interview that overlaps the slot;
   - the interviewer is available for the whole slot and has no interview that overlaps it;
   - the room has no interview that overlaps the slot.
4. An application for which no combination passes becomes `unassigned` with its reason.
   Applications placed earlier are not moved to make room.

Generating replaces the whole draft, including assignments made by hand. A generated draft
therefore never contains a `conflict`: conflicts come from the Executive's own edits, and they are
real overlaps.

### A valid assignment

An assignment made by hand (*Edit*, *Resolve*, *+ Assign Slot*) is accepted when:

- `startTime` is the start of one of the `slots` of the day, inside or outside the time window;
- the slot lies inside the windows the applicant chose;
- the interviewer is assigned to the position of the application and is available for the whole
  slot;
- the room is one of the selected rooms.

Anything else is refused with `400` and a message per field. The slot edit takes its times from
`slots`, and its interviewers and rooms from `GET /api/interview-setup`: the interviewers whose
`positionIds` contain the row's position, and the rooms that are `selected`. An assignment that is valid but
**overlaps** another one is accepted and saved: its row and the other row become `conflict`, and
the schedule cannot be confirmed until the overlap is gone.

### Confirmation

The schedule can be confirmed when `state` is `draft` and `blockers` is empty. The blockers are
worked out from the current state every time the schedule is answered and every time
confirmation is asked; none is stored. The possible blockers, in the order they are listed:

| Blocker `code` | Meaning | `ids` |
|---|---|---|
| `APPLICATIONS_OPEN` | `applicationState` of the published campaign is not `closed`: the effective closing instant `closesAt` has not been reached, and the Executive has not closed applications. | none |
| `UNPUBLISHED_CAMPAIGN_CHANGES` | The Executive's working copy of the campaign differs from the published version (`hasUnpublishedChanges`). Confirming would freeze the campaign with those changes neither published nor dropped. | none |
| `UNREVIEWED_APPLICATIONS` | Applications are still `submitted`. | those applications |
| `NO_SHORTLISTED_APPLICATIONS` | There is nothing to schedule. | none |
| `UNASSIGNED_INTERVIEWS` | Shortlisted applications have no interview. | those applications |
| `SCHEDULE_CONFLICTS` | Interviews overlap. | those applications |

`UNPUBLISHED_CAMPAIGN_CHANGES` is cleared with the campaign's own endpoints: the Executive
publishes the working copy, or discards the changes by saving the published configuration as the
draft (`02-campaign.md`, *The closing instant and the working copy*). Confirmation never
publishes or drops them by itself.

Confirming does not announce any recruitment result. It has these effects:

- every row becomes `confirmed`, and an interview with outcome `pending` exists for it
  (`07-interviews.md`);
- applicants see the time and the room of their interviews, interviewers see their interviews and
  may open the CVs of those applications;
- the campaign, the interview setup, the screening decisions and the schedule become read-only:
  their writing endpoints answer `409 SCHEDULE_CONFIRMED`;
- assessments, interview outcomes and final results become possible; each interview can be
  recorded once it has ended (`07-interviews.md`).

Confirming does nothing to time. In the PA#3 mock, and in a PA#4 server under test, the **demo
clock** is set forward at this point to the morning after the interview date, so that the rest of
the flow can be walked without waiting. That is a behaviour of the test clock, not an effect of
confirmation: a production server keeps its real clock (`README.md`, section 5.3).

## `GET /api/schedule`

- **Who:** executive.
- **Parameters and body:** none.

| Status | Answer |
|---|---|
| 200 | The schedule object. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

A01 and A02 were shortlisted after the saved draft was generated, so they are `unassigned`; the
draft still holds the Executive's earlier edit, in which A03 and A05 overlap:

```http
GET /api/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-11T15:00:00+07:00",
  "savedAt": "2026-11-11T15:20:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "unassigned", "startTime": null,
      "endTime": null, "interviewerId": null, "interviewerName": null, "roomId": null, "roomName": null,
      "reasonCode": "NOT_GENERATED", "reason": "Not scheduled yet. Generate the draft or assign a slot.",
      "conflicts": []
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "unassigned", "startTime": null,
      "endTime": null, "interviewerId": null, "interviewerName": null, "roomId": null, "roomName": null,
      "reasonCode": "NOT_GENERATED", "reason": "Not scheduled yet. Generate the draft or assign a slot.",
      "conflicts": []
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "conflict", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a101",
      "roomName": "A101", "reasonCode": null, "reason": null,
      "conflicts": [
        {
          "type": "interviewer", "withApplicationId": "A05",
          "message": "Vũ Thanh Trúc is also interviewing A05 at 09:00–09:20."
        }
      ]
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "proposed", "startTime": "10:00",
      "endTime": "10:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "conflict", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-b203",
      "roomName": "B203", "reasonCode": null, "reason": null,
      "conflicts": [
        {
          "type": "interviewer", "withApplicationId": "A03",
          "message": "Vũ Thanh Trúc is also interviewing A03 at 09:00–09:20."
        }
      ]
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "unassigned", "startTime": null, "endTime": null, "interviewerId": null, "interviewerName": null,
      "roomId": null, "roomName": null, "reasonCode": "NO_COMMON_TIME",
      "reason": "No slot between 09:00 and 12:00 suits both the applicant and an interviewer for Event Coordinator. Assign a slot outside this window by hand, or generate again with a wider window.",
      "conflicts": []
    }
  ],
  "blockers": [
    {
      "code": "APPLICATIONS_OPEN",
      "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
      "ids": []
    },
    {"code": "UNREVIEWED_APPLICATIONS", "message": "2 applications have not been reviewed.", "ids": ["A09", "A11"]},
    {
      "code": "UNASSIGNED_INTERVIEWS", "message": "3 shortlisted applications have no interview slot.",
      "ids": ["A01", "A02", "A06"]
    },
    {"code": "SCHEDULE_CONFLICTS", "message": "2 interviews overlap with another interview.", "ids": ["A03", "A05"]}
  ],
  "slots": [{"startTime": "09:00", "endTime": "09:20"}, {"startTime": "09:20", "endTime": "09:40"}, …]
}
```

Before generating, the Executive changes the slot duration to 30 minutes in the interview setup
(endpoint in `03-interview-setup.md`); nothing else in the setup changes:

```http
PUT /api/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "slotMinutes": 30,
  "roomIds": ["room-a101", "room-a103", "room-b203"],
  "interviewers": [
    {
      "id": "u-int-comms", "positionIds": ["pos-comms", "pos-events"],
      "availability": [{"startTime": "09:00", "endTime": "11:00"}, {"startTime": "15:00", "endTime": "16:00"}]
    },
    {
      "id": "u-int-content", "positionIds": ["pos-content"],
      "availability": [{"startTime": "09:00", "endTime": "12:00"}]
    },
    {
      "id": "u-int-design", "positionIds": ["pos-design"],
      "availability": [{"startTime": "09:00", "endTime": "10:00"}, {"startTime": "14:00", "endTime": "15:00"}]
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "interviewDate": "2026-11-24",
  "slotMinutes": 30,
  "locked": false,
  "rooms": [
    {"id": "room-a101", "name": "A101", "selected": true},
    {"id": "room-a103", "name": "A103", "selected": true},
    {"id": "room-b203", "name": "B203", "selected": true},
    {"id": "room-c305", "name": "C305", "selected": false}
  ],
  "interviewers": [
    {
      "id": "u-int-comms", "fullName": "Trương Mỹ Duyên", "email": "int-comms@clubflow.test",
      "positionIds": ["pos-comms", "pos-events"],
      "availability": [{"startTime": "09:00", "endTime": "11:00"}, {"startTime": "15:00", "endTime": "16:00"}]
    },
    {
      "id": "u-int-content", "fullName": "Phạm Quang Huy", "email": "int-content@clubflow.test",
      "positionIds": ["pos-content"], "availability": [{"startTime": "09:00", "endTime": "12:00"}]
    },
    {
      "id": "u-int-design", "fullName": "Vũ Thanh Trúc", "email": "int-design@clubflow.test",
      "positionIds": ["pos-design"],
      "availability": [{"startTime": "09:00", "endTime": "10:00"}, {"startTime": "14:00", "endTime": "15:00"}]
    }
  ]
}
```

The schedule follows in the same request. `parameters.slotMinutes` is 30, the day is cut into
30-minute slots, and every assignment of the draft is cleared: six rows are `unassigned`, each
with its reason, and the blockers say so. The applicants' windows are what they were.

```http
GET /api/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 30},
  "generatedAt": "2026-11-11T15:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "unassigned", "startTime": null,
      "endTime": null, "interviewerId": null, "interviewerName": null, "roomId": null, "roomName": null,
      "reasonCode": "NOT_GENERATED", "reason": "Not scheduled yet. Generate the draft or assign a slot.",
      "conflicts": []
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "unassigned", "startTime": null,
      "endTime": null, "interviewerId": null, "interviewerName": null, "roomId": null, "roomName": null,
      "reasonCode": "NOT_GENERATED", "reason": "Not scheduled yet. Generate the draft or assign a slot.",
      "conflicts": []
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "unassigned", "startTime": null,
      "endTime": null, "interviewerId": null, "interviewerName": null, "roomId": null, "roomName": null,
      "reasonCode": "NOT_GENERATED", "reason": "Not scheduled yet. Generate the draft or assign a slot.",
      "conflicts": []
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "unassigned", "startTime": null,
      "endTime": null, "interviewerId": null, "interviewerName": null, "roomId": null, "roomName": null,
      "reasonCode": "NOT_GENERATED", "reason": "Not scheduled yet. Generate the draft or assign a slot.",
      "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "unassigned", "startTime": null,
      "endTime": null, "interviewerId": null, "interviewerName": null, "roomId": null, "roomName": null,
      "reasonCode": "NOT_GENERATED", "reason": "Not scheduled yet. Generate the draft or assign a slot.",
      "conflicts": []
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "unassigned", "startTime": null, "endTime": null, "interviewerId": null, "interviewerName": null,
      "roomId": null, "roomName": null, "reasonCode": "NO_COMMON_TIME",
      "reason": "No slot between 09:00 and 12:00 suits both the applicant and an interviewer for Event Coordinator. Assign a slot outside this window by hand, or generate again with a wider window.",
      "conflicts": []
    }
  ],
  "blockers": [
    {
      "code": "APPLICATIONS_OPEN",
      "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
      "ids": []
    },
    {"code": "UNREVIEWED_APPLICATIONS", "message": "2 applications have not been reviewed.", "ids": ["A09", "A11"]},
    {
      "code": "UNASSIGNED_INTERVIEWS", "message": "6 shortlisted applications have no interview slot.",
      "ids": ["A01", "A02", "A03", "A04", "A05", "A06"]
    }
  ],
  "slots": [{"startTime": "09:00", "endTime": "09:30"}, {"startTime": "09:30", "endTime": "10:00"}, …]
}
```

## `POST /api/schedule/generate`

Generates a new draft for all shortlisted applications and stores it. The whole draft is
replaced: its parameters, its slots and every assignment.

- **Who:** executive.
- **Body:**

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `date` | date | yes | no | Must be the interview date of the campaign: the Executive chooses it in the campaign (`interviewDate`, `02-campaign.md`), applicants choose their windows on it, and it is locked from the first application (PO-03, PO-06). The scheduling form sends it; any other date is refused. |
| `windowStart` | time | yes | no | |
| `windowEnd` | time | yes | no | Later than `windowStart`; at least one slot must lie inside the window. |
| `slotMinutes` | integer | yes | no | `15`, `20` or `30`. It becomes the slot duration of the campaign, whatever it was before: the draft is generated with it and the interview setup shows the same value afterwards. |

| Status | Answer |
|---|---|
| 200 | The schedule object, `state` `draft`. |
| 400 | `VALIDATION_FAILED`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `SCHEDULE_CONFIRMED`; `NO_SHORTLISTED_APPLICATIONS`. |

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-25", "windowStart": "12:00", "windowEnd": "09:00", "slotMinutes": 25}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {"field": "date", "message": "Interviews for this campaign take place on 2026-11-24."},
      {"field": "windowEnd", "message": "The end of the time window must be later than its start (12:00)."},
      {"field": "slotMinutes", "message": "Choose 15, 20 or 30 minutes."}
    ],
    "details": []
  }
}
```

A draft for 09:00–12:00 in slots of 20 minutes. Student A's two interviews are placed one after
the other. A06 stays unassigned: its applicant is free from 11:00, and the interviewer for Event
Coordinator is not available between 11:00 and 12:00.

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-12T09:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-comms", "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "proposed", "startTime": "10:00",
      "endTime": "10:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "unassigned", "startTime": null, "endTime": null, "interviewerId": null, "interviewerName": null,
      "roomId": null, "roomName": null, "reasonCode": "NO_COMMON_TIME",
      "reason": "No slot between 09:00 and 12:00 suits both the applicant and an interviewer for Event Coordinator. Assign a slot outside this window by hand, or generate again with a wider window.",
      "conflicts": []
    }
  ],
  "blockers": [
    {
      "code": "APPLICATIONS_OPEN",
      "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
      "ids": []
    },
    {"code": "UNREVIEWED_APPLICATIONS", "message": "2 applications have not been reviewed.", "ids": ["A09", "A11"]},
    {"code": "UNASSIGNED_INTERVIEWS", "message": "1 shortlisted application has no interview slot.", "ids": ["A06"]}
  ],
  "slots": [{"startTime": "09:00", "endTime": "09:20"}, {"startTime": "09:20", "endTime": "09:40"}, …]
}
```

The generation was asked with 20 minutes, so 20 minutes is the campaign's duration again, and
the interview setup shows the same value:

```http
GET /api/interview-setup
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "interviewDate": "2026-11-24",
  "slotMinutes": 20,
  "locked": false,
  "rooms": [
    {"id": "room-a101", "name": "A101", "selected": true},
    {"id": "room-a103", "name": "A103", "selected": true},
    {"id": "room-b203", "name": "B203", "selected": true},
    {"id": "room-c305", "name": "C305", "selected": false}
  ],
  "interviewers": [
    {
      "id": "u-int-comms", "fullName": "Trương Mỹ Duyên", "email": "int-comms@clubflow.test",
      "positionIds": ["pos-comms", "pos-events"],
      "availability": [{"startTime": "09:00", "endTime": "11:00"}, {"startTime": "15:00", "endTime": "16:00"}]
    },
    {
      "id": "u-int-content", "fullName": "Phạm Quang Huy", "email": "int-content@clubflow.test",
      "positionIds": ["pos-content"], "availability": [{"startTime": "09:00", "endTime": "12:00"}]
    },
    {
      "id": "u-int-design", "fullName": "Vũ Thanh Trúc", "email": "int-design@clubflow.test",
      "positionIds": ["pos-design"],
      "availability": [{"startTime": "09:00", "endTime": "10:00"}, {"startTime": "14:00", "endTime": "15:00"}]
    }
  ]
}
```

## `POST /api/schedule/draft/check`

Rechecks the people, the time and the room after a change, **without saving**. The front end
calls it after each *Edit*, *Resolve* or *+ Assign Slot*, with all the changes made since the last
save, and shows the answer as the unsaved draft.

- **Who:** executive.
- **Body:**

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `rows` | list | yes | no | 1 to 200 rows, each application at most once. Rows that are not listed keep their stored assignment. |
| `rows[].applicationId` | string | yes | no | A shortlisted application. |
| `rows[].startTime` | time | yes | yes | The start of one of the `slots`. |
| `rows[].interviewerId` | string | yes | yes | An interviewer of the setup. |
| `rows[].roomId` | string | yes | yes | A room of the list. |

  The three keys `startTime`, `interviewerId` and `roomId` are always present in a row. Their
  values go together: either all three are given, as [a valid assignment](#a-valid-assignment),
  or all three are `null`, which takes the interview away (the row becomes `unassigned`). One or
  two of them `null` is a `400` on the ones that are `null`.

| Status | Answer |
|---|---|
| 200 | The schedule object as it would be after saving these rows. Nothing is stored; `savedAt` is unchanged. |
| 400 | `VALIDATION_FAILED`, with fields such as `rows[0].startTime`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `SCHEDULE_CONFIRMED`; `SCHEDULE_NOT_GENERATED` while `state` is `none`. |

The brief's example: the Executive moves A02 to 09:00–09:20, where A01 of the same student
already is. Both rows become `conflict` and name each other:

```http
POST /api/schedule/draft/check
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A02", "startTime": "09:00", "interviewerId": "u-int-comms", "roomId": "room-b203"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-12T09:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "conflict", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null,
      "conflicts": [
        {
          "type": "applicant", "withApplicationId": "A02",
          "message": "Nguyễn Trần Bảo Anh is also scheduled for A02 at 09:00–09:20."
        }
      ]
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "conflict", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-comms", "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-b203", "roomName": "B203", "reasonCode": null, "reason": null,
      "conflicts": [
        {
          "type": "applicant", "withApplicationId": "A01",
          "message": "Nguyễn Trần Bảo Anh is also scheduled for A01 at 09:00–09:20."
        }
      ]
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "proposed", "startTime": "10:00",
      "endTime": "10:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "unassigned", "startTime": null, "endTime": null, "interviewerId": null, "interviewerName": null,
      "roomId": null, "roomName": null, "reasonCode": "NO_COMMON_TIME",
      "reason": "No slot between 09:00 and 12:00 suits both the applicant and an interviewer for Event Coordinator. Assign a slot outside this window by hand, or generate again with a wider window.",
      "conflicts": []
    }
  ],
  "blockers": [
    {
      "code": "APPLICATIONS_OPEN",
      "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
      "ids": []
    },
    {"code": "UNREVIEWED_APPLICATIONS", "message": "2 applications have not been reviewed.", "ids": ["A09", "A11"]},
    {"code": "UNASSIGNED_INTERVIEWS", "message": "1 shortlisted application has no interview slot.", "ids": ["A06"]},
    {"code": "SCHEDULE_CONFLICTS", "message": "2 interviews overlap with another interview.", "ids": ["A01", "A02"]}
  ],
  "slots": [{"startTime": "09:00", "endTime": "09:20"}, {"startTime": "09:20", "endTime": "09:40"}, …]
}
```

## `PUT /api/schedule/draft`

*Save Changes*: stores the rows in the draft. It does not confirm anything.

- **Who:** executive.
- **Body:** as for `POST /api/schedule/draft/check`.

| Status | Answer |
|---|---|
| 200 | The stored schedule object. |
| 400 | `VALIDATION_FAILED`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `SCHEDULE_CONFIRMED`; `SCHEDULE_NOT_GENERATED`. |

A draft with a conflict can be saved:

```http
PUT /api/schedule/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A02", "startTime": "09:00", "interviewerId": "u-int-comms", "roomId": "room-b203"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-12T09:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "conflict", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null,
      "conflicts": [
        {
          "type": "applicant", "withApplicationId": "A02",
          "message": "Nguyễn Trần Bảo Anh is also scheduled for A02 at 09:00–09:20."
        }
      ]
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "conflict", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-comms", "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-b203", "roomName": "B203", "reasonCode": null, "reason": null,
      "conflicts": [
        {
          "type": "applicant", "withApplicationId": "A01",
          "message": "Nguyễn Trần Bảo Anh is also scheduled for A01 at 09:00–09:20."
        }
      ]
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "proposed", "startTime": "10:00",
      "endTime": "10:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "unassigned", "startTime": null, "endTime": null, "interviewerId": null, "interviewerName": null,
      "roomId": null, "roomName": null, "reasonCode": "NO_COMMON_TIME",
      "reason": "No slot between 09:00 and 12:00 suits both the applicant and an interviewer for Event Coordinator. Assign a slot outside this window by hand, or generate again with a wider window.",
      "conflicts": []
    }
  ],
  "blockers": [
    {
      "code": "APPLICATIONS_OPEN",
      "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
      "ids": []
    },
    {"code": "UNREVIEWED_APPLICATIONS", "message": "2 applications have not been reviewed.", "ids": ["A09", "A11"]},
    {"code": "UNASSIGNED_INTERVIEWS", "message": "1 shortlisted application has no interview slot.", "ids": ["A06"]},
    {"code": "SCHEDULE_CONFLICTS", "message": "2 interviews overlap with another interview.", "ids": ["A01", "A02"]}
  ],
  "slots": [{"startTime": "09:00", "endTime": "09:20"}, {"startTime": "09:20", "endTime": "09:40"}, …]
}
```

An assignment that is not valid is refused: A04's applicant is not available at 09:00, Trương Mỹ
Duyên does not interview for Content Writer, and room C305 is not selected.

```http
PUT /api/schedule/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A04", "startTime": "09:00", "interviewerId": "u-int-comms", "roomId": "room-c305"}]}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {
        "field": "rows[0].startTime",
        "message": "Lê Hoàng Gia Bảo is not available at 09:00–09:20 (chosen windows: 10:00–11:00, 11:00–12:00, 14:00–15:00)."
      },
      {"field": "rows[0].interviewerId", "message": "Trương Mỹ Duyên is not assigned to Content Writer."},
      {"field": "rows[0].roomId", "message": "Room C305 is not selected for this campaign."}
    ],
    "details": []
  }
}
```

## `POST /api/schedule/confirm`

*Approve & Confirm Schedule*: confirms the stored draft. The summary the Executive sees before
confirming is the schedule object itself: its rows and its `blockers`.

- **Who:** executive.
- **Body:** none. Unsaved changes are not part of the confirmation: the front end saves first.

| Status | Answer |
|---|---|
| 200 | The schedule object, `state` `confirmed`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `CONFIRMATION_BLOCKED`, with the blockers in `error.details`, naming the applications; `SCHEDULE_CONFIRMED` when it is confirmed already. |

Refused: applications are still open, A09 and A11 have not been reviewed, A06 has no interview, and A01
and A02 overlap.

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CONFIRMATION_BLOCKED", "message": "The schedule cannot be confirmed yet.", "fields": [],
    "details": [
      {
        "code": "APPLICATIONS_OPEN",
        "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
        "ids": []
      },
      {"code": "UNREVIEWED_APPLICATIONS", "message": "2 applications have not been reviewed.", "ids": ["A09", "A11"]},
      {
        "code": "UNASSIGNED_INTERVIEWS", "message": "1 shortlisted application has no interview slot.",
        "ids": ["A06"]
      },
      {
        "code": "SCHEDULE_CONFLICTS", "message": "2 interviews overlap with another interview.",
        "ids": ["A01", "A02"]
      }
    ]
  }
}
```

While the schedule is a draft, the steps that come after it answer and hold nothing yet. An
Interviewer has no interview (endpoint in `07-interviews.md`):

```http
GET /api/interviews
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"scheduleConfirmedAt": null, "items": []}
```

The results have no item and say why (endpoints in `08-results.md`):

```http
GET /api/results
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "scheduleConfirmedAt": null,
  "publishedAt": null,
  "items": [],
  "blockers": [
    {
      "code": "SCHEDULE_NOT_CONFIRMED", "message": "Final decisions open after the interview schedule is confirmed.",
      "ids": []
    }
  ],
  "warnings": []
}
```

and a final decision is refused:

```http
PUT /api/results/A03
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "pass"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "SCHEDULE_NOT_CONFIRMED", "message": "Final decisions open after the interview schedule is confirmed.",
    "fields": [], "details": []
  }
}
```

Reject the seeded Visual Designer application to keep six interviews.

```http
PATCH /api/applications/A09
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "A09",
  "positionId": "pos-design",
  "positionTitle": "Visual Designer",
  "department": "Design & Media",
  "submittedAt": "2026-11-11T10:00:00+07:00",
  "fullName": "Huỳnh Lê Minh Quân",
  "studentId": "S241507",
  "faculty": "Mathematics and Computer Science",
  "email": "studentb@clubflow.test",
  "phone": "0901234502",
  "motivation": "I want to design posters for the club recruitment campaign.",
  "motivationWordCount": 10,
  "availabilityWindowIds": [
    "win-1",
    "win-2",
    "win-3"
  ],
  "cvFileName": "A09-CV.pdf",
  "cvSizeBytes": 1390,
  "screening": {"status": "rejected", "decidedAt": "2026-11-12T09:00:00+07:00", "internalNote": "", "message": null}
}
```

The Executive clears the remaining blockers one by one. First the application that was not reviewed
(endpoint in `05-screening.md`):

```http
PATCH /api/applications/A11
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "A11",
  "positionId": "pos-comms",
  "positionTitle": "Communications Officer",
  "department": "Content & Communications",
  "submittedAt": "2026-11-12T09:00:00+07:00",
  "fullName": "Huỳnh Lê Minh Quân",
  "studentId": "S241507",
  "faculty": "Mathematics and Computer Science",
  "email": "studentb@clubflow.test",
  "phone": "0912345678",
  "motivation": "I enjoy answering questions in student groups and would like to manage announcements for HCS.",
  "motivationWordCount": 15,
  "availabilityWindowIds": ["win-1", "win-2", "win-3", "win-5"],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 153600,
  "screening": {"status": "rejected", "decidedAt": "2026-11-12T09:00:00+07:00", "internalNote": "", "message": null}
}
```

*Resolve* on A02 moves it back to 09:20. *+ Assign Slot* gives A06 a slot in the afternoon,
outside the time window of the generation, where both the applicant and the interviewer are
free. *Save Changes* stores both:

```http
PUT /api/schedule/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "rows": [
    {"applicationId": "A02", "startTime": "09:20", "interviewerId": "u-int-comms", "roomId": "room-a101"},
    {"applicationId": "A06", "startTime": "15:00", "interviewerId": "u-int-comms", "roomId": "room-a101"}
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-12T09:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-comms", "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "proposed", "startTime": "10:00",
      "endTime": "10:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "proposed", "startTime": "15:00", "endTime": "15:20", "interviewerId": "u-int-comms",
      "interviewerName": "Trương Mỹ Duyên", "roomId": "room-a101", "roomName": "A101", "reasonCode": null,
      "reason": null, "conflicts": []
    }
  ],
  "blockers": [
    {
      "code": "APPLICATIONS_OPEN",
      "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
      "ids": []
    }
  ],
  "slots": [{"startTime": "09:00", "endTime": "09:20"}, {"startTime": "09:20", "endTime": "09:40"}, …]
}
```

Meanwhile the Executive has changed the campaign and only saved the change as a draft: the
quota of Photographer goes from 1 to 2 (endpoint in `02-campaign.md`).

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-20",
  "interviewDate": "2026-11-24",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged."
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus."
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 2,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos."
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "camp-2026-autumn",
  "status": "published",
  "hasUnpublishedChanges": true,
  "savedAt": "2026-11-12T09:00:00+07:00",
  "publishedAt": "2026-11-12T09:00:00+07:00",
  "applicationState": "open",
  "closesAt": "2026-11-21T00:00:00+07:00",
  "closedEarly": false,
  "scheduleConfirmedAt": null,
  "serverTime": "2026-11-12T09:00:00+07:00",
  "locks": {"opensOn": true, "closesOn": false, "interviewDate": true, "availabilityWindows": true, "all": false},
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-20",
  "interviewDate": "2026-11-24",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged.",
      "applicationCount": 4
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.",
      "applicationCount": 2
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy.",
      "applicationCount": 3
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities.",
      "applicationCount": 2
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 2,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos.", "applicationCount": 0
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

Every row is `proposed` now. Confirmation is still refused, for two reasons: applications are
open, and the campaign has a saved change that is not published.

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CONFIRMATION_BLOCKED", "message": "The schedule cannot be confirmed yet.", "fields": [],
    "details": [
      {
        "code": "APPLICATIONS_OPEN",
        "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
        "ids": []
      },
      {
        "code": "UNPUBLISHED_CAMPAIGN_CHANGES",
        "message": "The campaign has saved changes that are not published. Publish them or discard them before confirming the schedule.",
        "ids": []
      }
    ]
  }
}
```

The Executive closes applications early (endpoint in `02-campaign.md`). The close takes effect
at once on the published campaign: `closesAt` is the instant of the action, not the end of a day.
The working copy follows: its `closesOn` is the day of the close and is locked. The quota change
that was waiting is still there and still unpublished (`hasUnpublishedChanges` is `true`).

```http
POST /api/campaign/close-applications
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "camp-2026-autumn",
  "status": "published",
  "hasUnpublishedChanges": true,
  "savedAt": "2026-11-12T09:00:00+07:00",
  "publishedAt": "2026-11-12T09:00:00+07:00",
  "applicationState": "closed",
  "closesAt": "2026-11-12T09:00:00+07:00",
  "closedEarly": true,
  "scheduleConfirmedAt": null,
  "serverTime": "2026-11-12T09:00:00+07:00",
  "locks": {"opensOn": true, "closesOn": true, "interviewDate": true, "availabilityWindows": true, "all": false},
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-12",
  "interviewDate": "2026-11-24",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged.",
      "applicationCount": 4
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.",
      "applicationCount": 2
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy.",
      "applicationCount": 3
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities.",
      "applicationCount": 2
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 2,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos.", "applicationCount": 0
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

Applications are closed once and stay closed; closing again is refused:

```http
POST /api/campaign/close-applications
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "APPLICATIONS_ALREADY_CLOSED",
    "message": "Applications are already closed, since 2026-11-12T09:00:00+07:00.", "fields": [], "details": []
  }
}
```

From now on a new application is refused (endpoint in `04-applications.md`). Student A tries a
third position:

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentA}}" \
  -F positionId=pos-events \
  -F email=studenta@clubflow.test \
  -F phone=0901234501 \
  -F "motivation=I helped run two orientation days and would like to coordinate HCS events." \
  -F availabilityWindowIds=win-1 -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 \
  -F "cv=@{{file:cv.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "CAMPAIGN_CLOSED", "message": "Applications for this campaign closed at 2026-11-12T09:00:00+07:00.",
    "fields": [], "details": []
  }
}
```

The Executive publishes the working copy (endpoint in `02-campaign.md`). The quota change goes
live. The campaign stays closed, with the same `closesAt`: publishing after a close does not
reopen applications.

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-12",
  "interviewDate": "2026-11-24",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged."
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus."
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 2,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos."
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "camp-2026-autumn",
  "status": "published",
  "hasUnpublishedChanges": false,
  "savedAt": "2026-11-12T09:00:00+07:00",
  "publishedAt": "2026-11-12T09:00:00+07:00",
  "applicationState": "closed",
  "closesAt": "2026-11-12T09:00:00+07:00",
  "closedEarly": true,
  "scheduleConfirmedAt": null,
  "serverTime": "2026-11-12T09:00:00+07:00",
  "locks": {"opensOn": true, "closesOn": true, "interviewDate": true, "availabilityWindows": true, "all": false},
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-12",
  "interviewDate": "2026-11-24",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged.",
      "applicationCount": 4
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.",
      "applicationCount": 2
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy.",
      "applicationCount": 3
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities.",
      "applicationCount": 2
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 2,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos.", "applicationCount": 0
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

The summary before confirming: six shortlisted applications, six proposed interviews, no blocker.

```http
GET /api/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-12T09:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-comms", "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "proposed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "proposed", "startTime": "10:00",
      "endTime": "10:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "proposed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "proposed", "startTime": "15:00", "endTime": "15:20", "interviewerId": "u-int-comms",
      "interviewerName": "Trương Mỹ Duyên", "roomId": "room-a101", "roomName": "A101", "reasonCode": null,
      "reason": null, "conflicts": []
    }
  ],
  "blockers": [],
  "slots": [{"startTime": "09:00", "endTime": "09:20"}, {"startTime": "09:20", "endTime": "09:40"}, …]
}
```

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "confirmed",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-12T09:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": "2026-11-12T09:00:00+07:00",
  "rows": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "confirmed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "confirmed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-comms", "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-4"], "status": "confirmed", "startTime": "09:00",
      "endTime": "09:20", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "status": "confirmed", "startTime": "10:00",
      "endTime": "10:20", "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101", "roomName": "A101", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "status": "confirmed", "startTime": "09:20",
      "endTime": "09:40", "interviewerId": "u-int-design", "interviewerName": "Vũ Thanh Trúc", "roomId": "room-a103",
      "roomName": "A103", "reasonCode": null, "reason": null, "conflicts": []
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "availabilityWindowIds": ["win-3", "win-4", "win-5"],
      "status": "confirmed", "startTime": "15:00", "endTime": "15:20", "interviewerId": "u-int-comms",
      "interviewerName": "Trương Mỹ Duyên", "roomId": "room-a101", "roomName": "A101", "reasonCode": null,
      "reason": null, "conflicts": []
    }
  ],
  "blockers": [],
  "slots": [{"startTime": "09:00", "endTime": "09:20"}, {"startTime": "09:20", "endTime": "09:40"}, …]
}
```

### After confirmation

Generating again, here with another slot duration, is refused:

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 30}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "SCHEDULE_CONFIRMED",
    "message": "The interview schedule is confirmed. The campaign, the applications and the schedule are read-only.",
    "fields": [], "details": []
  }
}
```

So is changing the slot duration in the interview setup: a confirmed schedule keeps its
duration, whichever endpoint asks.

```http
PUT /api/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "slotMinutes": 30,
  "roomIds": ["room-a101", "room-a103", "room-b203"],
  "interviewers": [
    {
      "id": "u-int-comms", "positionIds": ["pos-comms", "pos-events"],
      "availability": [{"startTime": "09:00", "endTime": "11:00"}, {"startTime": "15:00", "endTime": "16:00"}]
    },
    {
      "id": "u-int-content", "positionIds": ["pos-content"],
      "availability": [{"startTime": "09:00", "endTime": "12:00"}]
    },
    {
      "id": "u-int-design", "positionIds": ["pos-design"],
      "availability": [{"startTime": "09:00", "endTime": "10:00"}, {"startTime": "14:00", "endTime": "15:00"}]
    }
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "SCHEDULE_CONFIRMED",
    "message": "The interview schedule is confirmed. The campaign, the applications and the schedule are read-only.",
    "fields": [], "details": []
  }
}
```

So is editing the schedule:

```http
PUT /api/schedule/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A04", "startTime": "10:20", "interviewerId": "u-int-content", "roomId": "room-a101"}]}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "SCHEDULE_CONFIRMED",
    "message": "The interview schedule is confirmed. The campaign, the applications and the schedule are read-only.",
    "fields": [], "details": []
  }
}
```

So is changing a screening decision:

```http
PATCH /api/applications/A07
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "shortlisted"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "SCHEDULE_CONFIRMED",
    "message": "The interview schedule is confirmed. The campaign, the applications and the schedule are read-only.",
    "fields": [], "details": []
  }
}
```

And so is saving the campaign:

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-12",
  "interviewDate": "2026-11-24",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged."
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus."
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 2,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos."
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "SCHEDULE_CONFIRMED",
    "message": "The interview schedule is confirmed. The campaign, the applications and the schedule are read-only.",
    "fields": [], "details": []
  }
}
```

Student A now sees two separate interviews at different times:

```http
GET /api/my/applications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": [
    {
      "id": "A01", "positionId": "pos-content", "positionTitle": "Content Writer",
      "department": "Content & Communications", "submittedAt": "2026-11-05T09:15:00+07:00",
      "fullName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "faculty": "Information Technology",
      "email": "studenta@clubflow.test", "phone": "0901234501",
      "motivation": "I have written content for campus events and enjoy explaining complex topics in a clear, accessible way. I want to help HCS publish thoughtful campaigns that new students can trust.",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "cvFileName": "A01-CV.pdf", "cvSizeBytes": 44542,
      "screening": {"status": "shortlisted", "message": null},
      "interview": {
        "date": "2026-11-24", "startTime": "09:00", "endTime": "09:20", "roomName": "A101",
        "interviewerName": "Phạm Quang Huy"
      },
      "finalResult": {"decision": null, "publishedAt": null}
    },
    {
      "id": "A02", "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "department": "Content & Communications", "submittedAt": "2026-11-06T14:30:00+07:00",
      "fullName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "faculty": "Information Technology",
      "email": "studenta@clubflow.test", "phone": "0901234501",
      "motivation": "I ran the social channels of my class union for a year and enjoy turning event details into short, friendly announcements. I would like to help HCS keep its members informed and answer their questions quickly.",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "cvFileName": "A02-CV.pdf", "cvSizeBytes": 44538,
      "screening": {"status": "shortlisted", "message": null},
      "interview": {
        "date": "2026-11-24", "startTime": "09:20", "endTime": "09:40", "roomName": "A101",
        "interviewerName": "Trương Mỹ Duyên"
      },
      "finalResult": {"decision": null, "publishedAt": null}
    }
  ]
}
```

The public campaign shows one timeline: closed early on 12 November at 09:00, interviews on
24 November. `serverTime` is the demo clock after its step to the morning after the interviews,
which is test-environment behaviour (`README.md`, section 5.3).

```http
GET /api/campaign
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "camp-2026-autumn",
  "name": "HCS Recruitment 2026 — Autumn Intake",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-11-12",
  "opensAt": "2026-11-02T00:00:00+07:00",
  "closesAt": "2026-11-12T09:00:00+07:00",
  "closedEarly": true,
  "applicationState": "closed",
  "interviewDate": "2026-11-24",
  "publishedAt": "2026-11-12T09:00:00+07:00",
  "scheduleConfirmedAt": "2026-11-12T09:00:00+07:00",
  "resultsPublishedAt": null,
  "serverTime": "2026-11-25T09:00:00+07:00",
  "positions": [
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged."
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus."
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 3,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 2,
      "description": "Photograph HCS events and prepare edited photo sets for the content team.",
      "requirements": "Access to a camera and a short portfolio of event or portrait photos."
    }
  ],
  "availabilityWindows": [
    {"id": "win-1", "startTime": "09:00", "endTime": "10:00"},
    {"id": "win-2", "startTime": "10:00", "endTime": "11:00"},
    {"id": "win-3", "startTime": "11:00", "endTime": "12:00"},
    {"id": "win-4", "startTime": "14:00", "endTime": "15:00"},
    {"id": "win-5", "startTime": "15:00", "endTime": "16:00"}
  ]
}
```

## `GET /api/exports/schedule`

The schedule table as a CSV file, draft or confirmed.

- **Who:** executive.
- **Parameters and body:** none.

| Status | Answer |
|---|---|
| 200 | `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="clubflow-schedule.csv"`. Same CSV format as the application export. One line per row of the schedule; an unassigned row has empty time, interviewer and room. Not JSON. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

```text
"Application ID","Applicant","Student ID","Position","Date","Start","End","Interviewer","Room","Status"
"A01","Nguyễn Trần Bảo Anh","S241001","Content Writer","2026-11-24","09:00","09:20","Phạm Quang Huy","A101","confirmed"
```

```http
GET /api/exports/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
```

The schedule belongs to the Executive:

```http
GET /api/schedule
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (applicant) cannot use this endpoint.", "fields": [], "details": []}
}
```

## Changes

| Date | Endpoint | What changed | Why |
|---|---|---|---|
| 2026-12-05 | PA4 default seed and acceptance | Establish campaign, setup and screening state locally; review A09 and A11 before confirmation. | Approved P01 findings. |
| 2026-11-30 | `POST /api/schedule/confirm`, the schedule object | New blocker `UNPUBLISHED_CAMPAIGN_CHANGES`; `APPLICATIONS_OPEN` is defined on the effective `applicationState`; blockers are never stored. Made during contract review, before the mock and any front-end code. | Review: confirmation must not freeze a campaign whose working copy and published version differ. |
| 2026-11-30 | `POST /api/schedule/generate`, the schedule object | The slot duration is one value shared with the interview setup; windows and slots are told apart; examples added for a change of duration from each endpoint and its refusal after confirmation. | Review: the duration could be changed from two places with no rule for the draft. |
| 2026-11-30 | `POST /api/schedule/draft/check`, `PUT /api/schedule/draft`, generation | The request tables say which fields are nullable: the three assignment keys are required and nullable. `parameters.date` and the window may be `null` while no campaign is published. | Review: required and nullable are separate properties. |
| 2026-11-30 | confirmation | The step of the demo clock is described as a test-environment behaviour, not an effect of confirming. | Review: confirming a schedule must not change time in the product. |
| 2026-11-30 | the schedule object, `POST /api/schedule/generate` | `slots` may be `[]` while a campaign is published, when no slot of `slotMinutes` fits the windows; `date` is stated to be the campaign's `interviewDate`, chosen in the campaign and locked from the first application. Answers with the working copy show its new `serverTime`. No rule or status changed. Made after the front-end code, at the team's request. | Review of the final build: the screen took an empty `slots` for a missing part, and the scheduling form did not say where the date comes from. |
| 2026-11-30 | the schedule object (text only) | The description of `slots` follows the new publication rule of `02-campaign.md`: at least one duration, not always 15 minutes, gives every window a slot of its own. Documentation only: no rule, request, answer or example of this file changed. | Third review of the final build: the publication rule changed. |
