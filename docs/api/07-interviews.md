# Interviews and assessments

## Setup on the fresh PA4 seed

Run these successful HTTP requests once in the order shown, using the step clock.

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

```http
PUT /api/schedule/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"rows": [{"applicationId": "A01", "startTime": "09:00", "interviewerId": "u-int-content", "roomId": "room-a101"}, {"applicationId": "A02", "startTime": "09:20", "interviewerId": "u-int-comms", "roomId": "room-a101"}, {"applicationId": "A03", "startTime": "09:00", "interviewerId": "u-int-design", "roomId": "room-a103"}, {"applicationId": "A04", "startTime": "10:00", "interviewerId": "u-int-content", "roomId": "room-a101"}, {"applicationId": "A05", "startTime": "09:20", "interviewerId": "u-int-design", "roomId": "room-a103"}, {"applicationId": "A06", "startTime": "15:00", "interviewerId": "u-int-comms", "roomId": "room-a101"}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "draft",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-11T15:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": null,
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Nguyễn Trần Bảo Anh",
      "studentId": "S241001",
      "positionId": "pos-content",
      "positionTitle": "Content Writer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-3"
      ],
      "status": "proposed",
      "startTime": "09:00",
      "endTime": "09:20",
      "interviewerId": "u-int-content",
      "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A02",
      "applicantName": "Nguyễn Trần Bảo Anh",
      "studentId": "S241001",
      "positionId": "pos-comms",
      "positionTitle": "Communications Officer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-3"
      ],
      "status": "proposed",
      "startTime": "09:20",
      "endTime": "09:40",
      "interviewerId": "u-int-comms",
      "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A03",
      "applicantName": "Võ Trần Minh Khánh Ngọc",
      "studentId": "S241129",
      "positionId": "pos-design",
      "positionTitle": "Visual Designer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-4"
      ],
      "status": "proposed",
      "startTime": "09:00",
      "endTime": "09:20",
      "interviewerId": "u-int-design",
      "interviewerName": "Vũ Thanh Trúc",
      "roomId": "room-a103",
      "roomName": "A103",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A04",
      "applicantName": "Lê Hoàng Gia Bảo",
      "studentId": "S241211",
      "positionId": "pos-content",
      "positionTitle": "Content Writer",
      "availabilityWindowIds": [
        "win-2",
        "win-3",
        "win-4"
      ],
      "status": "proposed",
      "startTime": "10:00",
      "endTime": "10:20",
      "interviewerId": "u-int-content",
      "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A05",
      "applicantName": "Phạm Thùy Minh Trang",
      "studentId": "S241258",
      "positionId": "pos-design",
      "positionTitle": "Visual Designer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-3"
      ],
      "status": "proposed",
      "startTime": "09:20",
      "endTime": "09:40",
      "interviewerId": "u-int-design",
      "interviewerName": "Vũ Thanh Trúc",
      "roomId": "room-a103",
      "roomName": "A103",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A06",
      "applicantName": "Trần Đình Khánh",
      "studentId": "S241323",
      "positionId": "pos-events",
      "positionTitle": "Event Coordinator",
      "availabilityWindowIds": [
        "win-3",
        "win-4",
        "win-5"
      ],
      "status": "proposed",
      "startTime": "15:00",
      "endTime": "15:20",
      "interviewerId": "u-int-comms",
      "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    }
  ],
  "blockers": [
    {
      "code": "APPLICATIONS_OPEN",
      "message": "Applications are still open until 2026-11-21T00:00:00+07:00. Close applications before confirming the schedule.",
      "ids": []
    }
  ],
  "slots": [
    {"startTime": "09:00", "endTime": "09:20"},
    {"startTime": "09:20", "endTime": "09:40"},
    {"startTime": "09:40", "endTime": "10:00"},
    {"startTime": "10:00", "endTime": "10:20"},
    {"startTime": "10:20", "endTime": "10:40"},
    {"startTime": "10:40", "endTime": "11:00"},
    {"startTime": "11:00", "endTime": "11:20"},
    {"startTime": "11:20", "endTime": "11:40"},
    {"startTime": "11:40", "endTime": "12:00"},
    {"startTime": "14:00", "endTime": "14:20"},
    {"startTime": "14:20", "endTime": "14:40"},
    {"startTime": "14:40", "endTime": "15:00"},
    {"startTime": "15:00", "endTime": "15:20"},
    {"startTime": "15:20", "endTime": "15:40"},
    {"startTime": "15:40", "endTime": "16:00"}
  ]
}
```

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
  "hasUnpublishedChanges": false,
  "savedAt": "2026-11-01T18:00:00+07:00",
  "publishedAt": "2026-11-01T18:00:00+07:00",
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
    {"id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3, "description": "Write clear announcements, member stories and recruitment updates for HCS.", "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged.", "applicationCount": 3},
    {"id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2, "description": "Plan and publish HCS announcements across social channels and answer member questions.", "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.", "applicationCount": 1},
    {"id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2, "description": "Design social posts, event banners and accessible visual assets for students.", "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy.", "applicationCount": 3},
    {"id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3, "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.", "requirements": "Planning skills, reliable communication and experience supporting student activities.", "applicationCount": 2}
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
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "state": "confirmed",
  "parameters": {"date": "2026-11-24", "windowStart": "09:00", "windowEnd": "12:00", "slotMinutes": 20},
  "generatedAt": "2026-11-11T15:00:00+07:00",
  "savedAt": "2026-11-12T09:00:00+07:00",
  "confirmedAt": "2026-11-12T09:00:00+07:00",
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Nguyễn Trần Bảo Anh",
      "studentId": "S241001",
      "positionId": "pos-content",
      "positionTitle": "Content Writer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-3"
      ],
      "status": "confirmed",
      "startTime": "09:00",
      "endTime": "09:20",
      "interviewerId": "u-int-content",
      "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A02",
      "applicantName": "Nguyễn Trần Bảo Anh",
      "studentId": "S241001",
      "positionId": "pos-comms",
      "positionTitle": "Communications Officer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-3"
      ],
      "status": "confirmed",
      "startTime": "09:20",
      "endTime": "09:40",
      "interviewerId": "u-int-comms",
      "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A03",
      "applicantName": "Võ Trần Minh Khánh Ngọc",
      "studentId": "S241129",
      "positionId": "pos-design",
      "positionTitle": "Visual Designer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-4"
      ],
      "status": "confirmed",
      "startTime": "09:00",
      "endTime": "09:20",
      "interviewerId": "u-int-design",
      "interviewerName": "Vũ Thanh Trúc",
      "roomId": "room-a103",
      "roomName": "A103",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A04",
      "applicantName": "Lê Hoàng Gia Bảo",
      "studentId": "S241211",
      "positionId": "pos-content",
      "positionTitle": "Content Writer",
      "availabilityWindowIds": [
        "win-2",
        "win-3",
        "win-4"
      ],
      "status": "confirmed",
      "startTime": "10:00",
      "endTime": "10:20",
      "interviewerId": "u-int-content",
      "interviewerName": "Phạm Quang Huy",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A05",
      "applicantName": "Phạm Thùy Minh Trang",
      "studentId": "S241258",
      "positionId": "pos-design",
      "positionTitle": "Visual Designer",
      "availabilityWindowIds": [
        "win-1",
        "win-2",
        "win-3"
      ],
      "status": "confirmed",
      "startTime": "09:20",
      "endTime": "09:40",
      "interviewerId": "u-int-design",
      "interviewerName": "Vũ Thanh Trúc",
      "roomId": "room-a103",
      "roomName": "A103",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A06",
      "applicantName": "Trần Đình Khánh",
      "studentId": "S241323",
      "positionId": "pos-events",
      "positionTitle": "Event Coordinator",
      "availabilityWindowIds": [
        "win-3",
        "win-4",
        "win-5"
      ],
      "status": "confirmed",
      "startTime": "15:00",
      "endTime": "15:20",
      "interviewerId": "u-int-comms",
      "interviewerName": "Trương Mỹ Duyên",
      "roomId": "room-a101",
      "roomName": "A101",
      "reasonCode": null,
      "reason": null,
      "conflicts": []
    }
  ],
  "blockers": [],
  "slots": [
    {"startTime": "09:00", "endTime": "09:20"},
    {"startTime": "09:20", "endTime": "09:40"},
    {"startTime": "09:40", "endTime": "10:00"},
    {"startTime": "10:00", "endTime": "10:20"},
    {"startTime": "10:20", "endTime": "10:40"},
    {"startTime": "10:40", "endTime": "11:00"},
    {"startTime": "11:00", "endTime": "11:20"},
    {"startTime": "11:20", "endTime": "11:40"},
    {"startTime": "11:40", "endTime": "12:00"},
    {"startTime": "14:00", "endTime": "14:20"},
    {"startTime": "14:20", "endTime": "14:40"},
    {"startTime": "14:40", "endTime": "15:00"},
    {"startTime": "15:00", "endTime": "15:20"},
    {"startTime": "15:20", "endTime": "15:40"},
    {"startTime": "15:40", "endTime": "16:00"}
  ]
}
```

## Resource scenarios

Step C10. An interview exists for each row of the **confirmed** schedule; before confirmation
there are none. An interview belongs to exactly one application, so it is identified by the
application id.

An Interviewer sees only the interviews assigned to them, with the statement and the CV of those
applications, and records one assessment for each (PO-07). The Executive's view of the same
interviews, with every assessment, is in `08-results.md`.

## Interview outcome

| `outcome` | Meaning | Set by |
|---|---|---|
| `pending` | Nothing has been recorded about the interview yet. | Confirmation of the schedule. |
| `completed` | The interview took place. | Submitting the assessment; or the outcome endpoint. |
| `no_show` | The applicant did not attend. | The outcome endpoint. |

The outcome and the assessment are separate facts, so these cases can be told apart (PO-08,
PO-11): `completed` with an assessment; `completed` without one (the assessment is missing);
`no_show`; and `pending` (the case has not been dealt with).

## When something can be recorded

An assessment, and an outcome of `completed` or `no_show`, say what happened at an interview. They
are accepted only when both of these hold:

1. **A confirmed assignment exists.** The application has an interview in the confirmed schedule.
   Otherwise there is nothing to record: `404 NOT_FOUND`.
2. **The interview has ended.** The server's time is at or after the end of the interview
   (`date` and `endTime`, Vietnam time). Earlier: `409 INTERVIEW_NOT_FINISHED`.

`finished` in the interview object is the server's answer to the second condition; the front end
offers the assessment form and the outcome actions only when it is `true`, and never works it out
from the browser's clock.

In the default run of the mock every interview is finished from the confirmation on, because the
demo clock then stands on the morning after the interview date (`README.md`, section 5.3). On a
server with the real clock, or a mock started with `DEMO_CLOCK=fixed`, an attempt before the end
of the interview is answered like this (an illustration, not sent by `contract-check`):

```json
{"error": {"code": "INTERVIEW_NOT_FINISHED", "message": "The interview of A01 ends at 2026-11-24T09:20:00+07:00. Its assessment or outcome can be recorded after that.", "fields": [], "details": []}}
```

Neither condition makes an assessment compulsory. A final decision does not wait for one, and a
missing assessment alone never stops the publication of the results (`08-results.md`).

## The interview object

| Field | Type | Notes |
|---|---|---|
| `applicationId` | string | |
| `applicantName`, `studentId`, `faculty` | string | The applicant's e-mail and phone are not included. |
| `positionId`, `positionTitle` | string | |
| `date`, `startTime`, `endTime` | date, time, time | From the confirmed schedule. |
| `roomName` | string | |
| `interviewerId`, `interviewerName` | string | The assigned interviewer. |
| `motivation` | string | The applicant's statement. |
| `cvFileName`, `cvSizeBytes` | string, integer | The file itself is `GET /api/applications/:id/cv`. |
| `finished` | boolean | `true` when the interview has ended on the server's clock. |
| `outcome` | string | `pending`, `completed` or `no_show`. Never `null`. |
| `outcomeNote` | string or null | The note given with the outcome; `null` when none was given. |
| `assessment.submittedAt` | instant or null | `null` while there is no assessment; then every field below is `null` too. |
| `assessment.comments` | string or null | The written assessment. |
| `assessment.positionFitScore`, `.communicationScore`, `.motivationScore` | integer or null | 1 to 5; optional (PO-07). |
| `assessment.recommendation` | string or null | `pass` or `fail`; optional. A recommendation is advice: the Executive makes the final decision. |

The internal screening note is never part of this object (PO-10).

## `GET /api/interviews`

The interviews assigned to the caller.

- **Who:** interviewer.
- **Parameters and body:** none.

| Status | Answer |
|---|---|
| 200 | `scheduleConfirmedAt` (instant or null) and `items`: the caller's interview objects, earliest first. `items` is `[]` until the schedule is confirmed (example in `06-schedule.md`), and for an interviewer with no interview. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

```http
GET /api/interviews
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "scheduleConfirmedAt": "2026-11-12T09:00:00+07:00",
  "items": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "faculty": "Information Technology", "positionId": "pos-content", "positionTitle": "Content Writer",
      "date": "2026-11-24", "startTime": "09:00", "endTime": "09:20", "roomName": "A101",
      "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "motivation": "I have written content for campus events and enjoy explaining complex topics in a clear, accessible way. I want to help HCS publish thoughtful campaigns that new students can trust.",
      "cvFileName": "A01-CV.pdf", "cvSizeBytes": 44542, "finished": true, "outcome": "pending", "outcomeNote": null,
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      }
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "faculty": "Information Technology", "positionId": "pos-content", "positionTitle": "Content Writer",
      "date": "2026-11-24", "startTime": "10:00", "endTime": "10:20", "roomName": "A101",
      "interviewerId": "u-int-content", "interviewerName": "Phạm Quang Huy",
      "motivation": "I enjoy interviews, research and editing short articles. My goal is to help students discover club activities and opportunities.",
      "cvFileName": "A04-CV.pdf", "cvSizeBytes": 44172, "finished": true, "outcome": "pending", "outcomeNote": null,
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      }
    }
  ]
}
```

An Applicant reads their interview in *My applications*, not here:

```http
GET /api/interviews
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (applicant) cannot use this endpoint.", "fields": [], "details": []}
}
```

## `GET /api/interviews/:applicationId`

One interview assigned to the caller.

- **Who:** interviewer, assigned to this interview.
- **Path:** `applicationId`.

| Status | Answer |
|---|---|
| 200 | The interview object. |
| 401 | `UNAUTHENTICATED`. |
| 403 | `FORBIDDEN`: another role, or the interview is assigned to another interviewer. |
| 404 | `NOT_FOUND`: no confirmed interview exists for this application id. |

```http
GET /api/interviews/A01
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A01",
  "applicantName": "Nguyễn Trần Bảo Anh",
  "studentId": "S241001",
  "faculty": "Information Technology",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "date": "2026-11-24",
  "startTime": "09:00",
  "endTime": "09:20",
  "roomName": "A101",
  "interviewerId": "u-int-content",
  "interviewerName": "Phạm Quang Huy",
  "motivation": "I have written content for campus events and enjoy explaining complex topics in a clear, accessible way. I want to help HCS publish thoughtful campaigns that new students can trust.",
  "cvFileName": "A01-CV.pdf",
  "cvSizeBytes": 44542,
  "finished": true,
  "outcome": "pending",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
    "motivationScore": null, "recommendation": null
  }
}
```

A02 is Student A's other application; its interview belongs to another interviewer:

```http
GET /api/interviews/A02
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN", "message": "This interview is assigned to another interviewer.", "fields": [],
    "details": []
  }
}
```

```http
GET /api/interviews/A99
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "NOT_FOUND", "message": "There is no confirmed interview for application A99.", "fields": [],
    "details": []
  }
}
```

The same limit applies to CVs (endpoint in `04-applications.md`). The assigned interviewer can
open the CV of A01:

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

but not the CV of A02:

```http
GET /api/applications/A02/cv
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN",
    "message": "You can open a CV only for an interview assigned to you in the confirmed schedule.", "fields": [],
    "details": []
  }
}
```

## `POST /api/interviews/:applicationId/assessment`

Submits the one assessment of an interview and sets its outcome to `completed`.

- **Who:** interviewer, assigned to this interview.
- **Path:** `applicationId`.
- **Body:**

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `comments` | string | yes | no | The written assessment, 1 to 2000 characters; not empty. |
| `positionFitScore` | integer | no | yes | A whole number from 1 to 5. |
| `communicationScore` | integer | no | yes | A whole number from 1 to 5. |
| `motivationScore` | integer | no | yes | A whole number from 1 to 5. |
| `recommendation` | string | no | yes | `pass` or `fail`. |

  A score or a recommendation that is left out is stored as `null`, the same as sending `null`:
  the interviewer gave none (PO-07).

- **Rules:** the interview has ended (*When something can be recorded*). One assessment per
  interview; it cannot be edited afterwards (PO-12). No assessment for an interview recorded as
  `no_show`. No assessment once the final results are published.
- **Checks, in this order:** `401`, `403` (role), `404`, `403` (not assigned), then `409`
  `RESULTS_PUBLISHED`, `INTERVIEW_NOT_FINISHED`, `ASSESSMENT_EXISTS`, `APPLICANT_ABSENT`, then
  `400`.

| Status | Answer |
|---|---|
| 201 | The interview object, with the assessment and `outcome` `completed`. |
| 400 | `VALIDATION_FAILED`. |
| 401 | `UNAUTHENTICATED`. |
| 403 | `FORBIDDEN`: another role, or not the assigned interviewer. |
| 404 | `NOT_FOUND`. |
| 409 | `RESULTS_PUBLISHED`; `INTERVIEW_NOT_FINISHED`; `ASSESSMENT_EXISTS`; `APPLICANT_ABSENT`. |

A full assessment of A01:

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{
  "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.",
  "positionFitScore": 5,
  "communicationScore": 4,
  "motivationScore": 5,
  "recommendation": "pass"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "applicationId": "A01",
  "applicantName": "Nguyễn Trần Bảo Anh",
  "studentId": "S241001",
  "faculty": "Information Technology",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "date": "2026-11-24",
  "startTime": "09:00",
  "endTime": "09:20",
  "roomName": "A101",
  "interviewerId": "u-int-content",
  "interviewerName": "Phạm Quang Huy",
  "motivation": "I have written content for campus events and enjoy explaining complex topics in a clear, accessible way. I want to help HCS publish thoughtful campaigns that new students can trust.",
  "cvFileName": "A01-CV.pdf",
  "cvSizeBytes": 44542,
  "finished": true,
  "outcome": "completed",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": "2026-11-25T09:00:00+07:00",
    "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.",
    "positionFitScore": 5, "communicationScore": 4, "motivationScore": 5, "recommendation": "pass"
  }
}
```

A second assessment of the same interview is refused:

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"comments": "A second opinion."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "ASSESSMENT_EXISTS", "message": "An assessment has already been submitted for this interview.",
    "fields": [], "details": []
  }
}
```

```http
POST /api/interviews/A04/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"comments": "", "positionFitScore": 7, "recommendation": "maybe"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {"field": "comments", "message": "Write the assessment."},
      {"field": "positionFitScore", "message": "A score must be a whole number from 1 to 5, or left empty."},
      {"field": "recommendation", "message": "Use pass or fail, or leave the recommendation empty."}
    ],
    "details": []
  }
}
```

A written assessment alone is enough (PO-07):

```http
POST /api/interviews/A04/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"comments": "Good research habits and a calm interview. Needs guidance on shorter formats."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "applicationId": "A04",
  "applicantName": "Lê Hoàng Gia Bảo",
  "studentId": "S241211",
  "faculty": "Information Technology",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "date": "2026-11-24",
  "startTime": "10:00",
  "endTime": "10:20",
  "roomName": "A101",
  "interviewerId": "u-int-content",
  "interviewerName": "Phạm Quang Huy",
  "motivation": "I enjoy interviews, research and editing short articles. My goal is to help students discover club activities and opportunities.",
  "cvFileName": "A04-CV.pdf",
  "cvSizeBytes": 44172,
  "finished": true,
  "outcome": "completed",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": "2026-11-25T09:00:00+07:00",
    "comments": "Good research habits and a calm interview. Needs guidance on shorter formats.",
    "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null
  }
}
```

A02 is assessed by its own interviewer, independently of A01:

```http
POST /api/interviews/A02/assessment
Authorization: Bearer {{token:int-comms}}
Content-Type: application/json

{
  "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.",
  "positionFitScore": 2,
  "communicationScore": 3,
  "motivationScore": 4,
  "recommendation": "fail"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "applicationId": "A02",
  "applicantName": "Nguyễn Trần Bảo Anh",
  "studentId": "S241001",
  "faculty": "Information Technology",
  "positionId": "pos-comms",
  "positionTitle": "Communications Officer",
  "date": "2026-11-24",
  "startTime": "09:20",
  "endTime": "09:40",
  "roomName": "A101",
  "interviewerId": "u-int-comms",
  "interviewerName": "Trương Mỹ Duyên",
  "motivation": "I ran the social channels of my class union for a year and enjoy turning event details into short, friendly announcements. I would like to help HCS keep its members informed and answer their questions quickly.",
  "cvFileName": "A02-CV.pdf",
  "cvSizeBytes": 44538,
  "finished": true,
  "outcome": "completed",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": "2026-11-25T09:00:00+07:00",
    "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.",
    "positionFitScore": 2, "communicationScore": 3, "motivationScore": 4, "recommendation": "fail"
  }
}
```

## `PUT /api/interviews/:applicationId/outcome`

Records what happened to an interview without an assessment: the applicant did not attend, or the
interview took place and the case is closed although no assessment was sent.

- **Who:** the assigned interviewer; or the Executive, for any interview. The Executive uses it
  to confirm that an interview with no recorded outcome has been dealt with (PO-11).
- **Path:** `applicationId`.
- **Body:**

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `outcome` | string | yes | no | `completed` or `no_show`. `pending` cannot be sent: an outcome is not taken back. |
| `note` | string | no | yes | At most 300 characters. Left out, `null` or `""`: the outcome has no note. |

- **Rules:** the interview has ended (*When something can be recorded*). The outcome can be
  changed between `completed` and `no_show` until the final results are published. `no_show` is
  refused for an interview that has an assessment. Marking an interview `completed` does not
  create an assessment: the Interviewer can still submit it until the results are published.
- **Checks, in this order:** `401`, `403` (role), `404`, `403` (not assigned), then `409`
  `RESULTS_PUBLISHED`, `INTERVIEW_NOT_FINISHED`, `ASSESSMENT_EXISTS`, then `400`.

| Status | Answer |
|---|---|
| 200 | The interview object. |
| 400 | `VALIDATION_FAILED`. |
| 401 | `UNAUTHENTICATED`. |
| 403 | `FORBIDDEN`: an Applicant, or an Interviewer who is not assigned. |
| 404 | `NOT_FOUND`. |
| 409 | `RESULTS_PUBLISHED`; `INTERVIEW_NOT_FINISHED`; `ASSESSMENT_EXISTS` (for `no_show`). |

The interviewer of A05 records that the applicant did not come:

```http
PUT /api/interviews/A05/outcome
Authorization: Bearer {{token:int-design}}
Content-Type: application/json

{"outcome": "no_show", "note": "Did not attend and did not answer the reminder call."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A05",
  "applicantName": "Phạm Thùy Minh Trang",
  "studentId": "S241258",
  "faculty": "Chemistry",
  "positionId": "pos-design",
  "positionTitle": "Visual Designer",
  "date": "2026-11-24",
  "startTime": "09:20",
  "endTime": "09:40",
  "roomName": "A103",
  "interviewerId": "u-int-design",
  "interviewerName": "Vũ Thanh Trúc",
  "motivation": "I would like to practise digital design with the club and learn how creative projects are coordinated.",
  "cvFileName": "A05-CV.pdf",
  "cvSizeBytes": 44040,
  "finished": true,
  "outcome": "no_show",
  "outcomeNote": "Did not attend and did not answer the reminder call.",
  "assessment": {
    "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
    "motivationScore": null, "recommendation": null
  }
}
```

An absent applicant is not assessed:

```http
POST /api/interviews/A05/assessment
Authorization: Bearer {{token:int-design}}
Content-Type: application/json

{"comments": "Did not attend."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "APPLICANT_ABSENT",
    "message": "The applicant is recorded as absent, so this interview takes no assessment.", "fields": [],
    "details": []
  }
}
```

The interviews of A03 and A06 are left `pending`; `08-results.md` shows how the Executive deals
with them.

## Changes

| Date | Endpoint | What changed | Why |
|---|---|---|---|
| 2026-12-05 | PA4 default seed and acceptance | Prepare the six confirmed assignments using ordinary API requests. | Approved P01 findings. |
| 2026-11-30 | assessment and outcome endpoints | New precondition: the interview has ended; new error `409 INTERVIEW_NOT_FINISHED`; new field `finished` in the interview object. Made during contract review, before the mock and any front-end code. | Review: an interview cannot be assessed, or recorded as attended or missed, before it has taken place. |
| 2026-11-30 | assessment and outcome endpoints | The request tables say which fields are nullable and what leaving a field out means; the order of the `409` checks is stated. | Review: optional and nullable were mixed up. |
