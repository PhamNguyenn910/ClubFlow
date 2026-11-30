# Final decisions and results

Step C11. After the interviews the Executive records *Pass* or *Fail* for each shortlisted
application and then publishes the results of the whole campaign at once (PO-09). Publication is
what applicants see: until then a recorded decision is visible to the Executive only.

Three things are kept apart and never share a field:

| What | Values | Where |
|---|---|---|
| CV screening | `submitted`, `shortlisted`, `rejected` | `05-screening.md` |
| Interview outcome and assessment | `pending`, `completed`, `no_show`; an optional recommendation | `07-interviews.md` |
| Final decision | `pass`, `fail`, or none yet | this file |

Only shortlisted applications take a final decision. An application rejected at CV screening
stays "rejected at CV screening" and is not part of the results (PO-09).

## The results object

| Field | Type | Notes |
|---|---|---|
| `scheduleConfirmedAt` | instant or null | Final decisions open when the schedule is confirmed. |
| `publishedAt` | instant or null | Set by publication. |
| `items` | list | One result item per shortlisted application of the confirmed schedule, ordered by application id. `[]` before confirmation. |
| `blockers` | list | Issues (`code`, `message`, `ids`) that stop publication now. `[]` when the results can be published, and after publication. |
| `warnings` | list | Issues the Executive must know about that do **not** stop publication. |

**Result item:**

| Field | Type | Notes |
|---|---|---|
| `applicationId`, `applicantName`, `studentId` | string | |
| `positionId`, `positionTitle` | string | |
| `startTime`, `endTime`, `roomName`, `interviewerName` | time, time, string, string | The confirmed interview. |
| `finished` | boolean | `true` when the interview has ended on the server's clock; an outcome can be recorded only then (`07-interviews.md`). |
| `outcome`, `outcomeNote` | string, string or null | As in `07-interviews.md`. |
| `assessment` | object | As in `07-interviews.md`; all fields `null` when the interviewer has not submitted one. |
| `decision` | string or null | `pass` or `fail`; `null` while undecided. |
| `decidedAt` | instant or null | |

| Blocker `code` | Meaning | `ids` |
|---|---|---|
| `SCHEDULE_NOT_CONFIRMED` | The schedule is not confirmed yet, so there is nothing to decide. | none |
| `MISSING_DECISIONS` | Shortlisted applications have no final decision. | those applications |
| `UNPROCESSED_INTERVIEWS` | Interviews still have the outcome `pending`. | those applications |

| Warning `code` | Meaning | `ids` |
|---|---|---|
| `MISSING_ASSESSMENTS` | Interviews are `completed` but have no assessment. | those applications |

**Rules (PO-08, PO-09, PO-11).**

- A final decision does not need an assessment: the Executive may decide while the assessment is
  missing, while the interview is still `pending`, or after a no-show.
- Publication needs two things: every shortlisted application has a decision, and no interview is
  `pending`. A `pending` interview is settled by the Interviewer submitting the assessment, or by
  the outcome endpoint of `07-interviews.md`, with which the Executive confirms the case has been
  dealt with (`completed` or `no_show`).
- A missing assessment alone does not stop publication. It is reported in `warnings`, so the
  Executive is told before publishing.
- Time: an outcome can be recorded only when the interview has ended (`finished`,
  `07-interviews.md`), so results cannot be published before the last interview is over. A
  decision itself has no such condition.
- The results are published together, once. There is no publication of a part of them and no
  second publication.
- After publication, assessments, outcomes and decisions are read-only.

## `GET /api/results`

- **Who:** executive.
- **Parameters and body:** none.

| Status | Answer |
|---|---|
| 200 | The results object. Before the schedule is confirmed it has no items and the blocker `SCHEDULE_NOT_CONFIRMED` (example in `06-schedule.md`). |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

After the interviews: three assessments are in, A05 did not attend, and nothing is recorded yet
for A03 and A06.

```http
GET /api/results
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "scheduleConfirmedAt": "2026-11-12T09:00:00+07:00",
  "publishedAt": null,
  "items": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer", "startTime": "09:00", "endTime": "09:20",
      "roomName": "A101", "interviewerName": "Phạm Quang Huy", "finished": true, "outcome": "completed",
      "outcomeNote": null,
      "assessment": {
        "submittedAt": "2026-11-25T09:00:00+07:00",
        "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.",
        "positionFitScore": 5, "communicationScore": 4, "motivationScore": 5, "recommendation": "pass"
      },
      "decision": null, "decidedAt": null
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer", "startTime": "09:20", "endTime": "09:40",
      "roomName": "A101", "interviewerName": "Trương Mỹ Duyên", "finished": true, "outcome": "completed",
      "outcomeNote": null,
      "assessment": {
        "submittedAt": "2026-11-25T09:00:00+07:00",
        "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.",
        "positionFitScore": 2, "communicationScore": 3, "motivationScore": 4, "recommendation": "fail"
      },
      "decision": null, "decidedAt": null
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer", "startTime": "09:00", "endTime": "09:20",
      "roomName": "A103", "interviewerName": "Vũ Thanh Trúc", "finished": true, "outcome": "pending",
      "outcomeNote": null,
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      },
      "decision": null, "decidedAt": null
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer", "startTime": "10:00", "endTime": "10:20",
      "roomName": "A101", "interviewerName": "Phạm Quang Huy", "finished": true, "outcome": "completed",
      "outcomeNote": null,
      "assessment": {
        "submittedAt": "2026-11-25T09:00:00+07:00",
        "comments": "Good research habits and a calm interview. Needs guidance on shorter formats.",
        "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null
      },
      "decision": null, "decidedAt": null
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer", "startTime": "09:20", "endTime": "09:40",
      "roomName": "A103", "interviewerName": "Vũ Thanh Trúc", "finished": true, "outcome": "no_show",
      "outcomeNote": "Did not attend and did not answer the reminder call.",
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      },
      "decision": null, "decidedAt": null
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "startTime": "15:00", "endTime": "15:20", "roomName": "A101",
      "interviewerName": "Trương Mỹ Duyên", "finished": true, "outcome": "pending", "outcomeNote": null,
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      },
      "decision": null, "decidedAt": null
    }
  ],
  "blockers": [
    {
      "code": "MISSING_DECISIONS", "message": "6 shortlisted applications have no final decision.",
      "ids": ["A01", "A02", "A03", "A04", "A05", "A06"]
    },
    {
      "code": "UNPROCESSED_INTERVIEWS",
      "message": "2 interviews have no recorded outcome. Record an assessment, mark the interview completed or mark the applicant absent.",
      "ids": ["A03", "A06"]
    }
  ],
  "warnings": []
}
```

## `PUT /api/results/:applicationId`

Records or changes the final decision of one application. Nothing is shown to the applicant.

- **Who:** executive.
- **Path:** `applicationId`.
- **Body:**

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `decision` | string | yes | no | `pass` or `fail`. A recorded decision can be changed, not removed: `null` is refused. |

| Status | Answer |
|---|---|
| 200 | The result item of that application. |
| 400 | `VALIDATION_FAILED`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 404 | `NOT_FOUND`: no application has this id. |
| 409 | In this order: `SCHEDULE_NOT_CONFIRMED`; `RESULTS_PUBLISHED`; `NOT_SHORTLISTED`. |

Student A's two applications are decided separately: A01 passes,

```http
PUT /api/results/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A01",
  "applicantName": "Nguyễn Trần Bảo Anh",
  "studentId": "S241001",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "startTime": "09:00",
  "endTime": "09:20",
  "roomName": "A101",
  "interviewerName": "Phạm Quang Huy",
  "finished": true,
  "outcome": "completed",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": "2026-11-25T09:00:00+07:00",
    "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.",
    "positionFitScore": 5, "communicationScore": 4, "motivationScore": 5, "recommendation": "pass"
  },
  "decision": "pass",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

and A02 fails:

```http
PUT /api/results/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "fail"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A02",
  "applicantName": "Nguyễn Trần Bảo Anh",
  "studentId": "S241001",
  "positionId": "pos-comms",
  "positionTitle": "Communications Officer",
  "startTime": "09:20",
  "endTime": "09:40",
  "roomName": "A101",
  "interviewerName": "Trương Mỹ Duyên",
  "finished": true,
  "outcome": "completed",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": "2026-11-25T09:00:00+07:00",
    "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.",
    "positionFitScore": 2, "communicationScore": 3, "motivationScore": 4, "recommendation": "fail"
  },
  "decision": "fail",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

A03 has no assessment and its interview has no recorded outcome; the Executive may still decide
(PO-08):

```http
PUT /api/results/A03
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A03",
  "applicantName": "Võ Trần Minh Khánh Ngọc",
  "studentId": "S241129",
  "positionId": "pos-design",
  "positionTitle": "Visual Designer",
  "startTime": "09:00",
  "endTime": "09:20",
  "roomName": "A103",
  "interviewerName": "Vũ Thanh Trúc",
  "finished": true,
  "outcome": "pending",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
    "motivationScore": null, "recommendation": null
  },
  "decision": "pass",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

```http
PUT /api/results/A04
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A04",
  "applicantName": "Lê Hoàng Gia Bảo",
  "studentId": "S241211",
  "positionId": "pos-content",
  "positionTitle": "Content Writer",
  "startTime": "10:00",
  "endTime": "10:20",
  "roomName": "A101",
  "interviewerName": "Phạm Quang Huy",
  "finished": true,
  "outcome": "completed",
  "outcomeNote": null,
  "assessment": {
    "submittedAt": "2026-11-25T09:00:00+07:00",
    "comments": "Good research habits and a calm interview. Needs guidance on shorter formats.",
    "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null
  },
  "decision": "pass",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

A05 did not attend its interview:

```http
PUT /api/results/A05
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "fail"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A05",
  "applicantName": "Phạm Thùy Minh Trang",
  "studentId": "S241258",
  "positionId": "pos-design",
  "positionTitle": "Visual Designer",
  "startTime": "09:20",
  "endTime": "09:40",
  "roomName": "A103",
  "interviewerName": "Vũ Thanh Trúc",
  "finished": true,
  "outcome": "no_show",
  "outcomeNote": "Did not attend and did not answer the reminder call.",
  "assessment": {
    "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
    "motivationScore": null, "recommendation": null
  },
  "decision": "fail",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

A07 was rejected at CV screening and takes no final decision:

```http
PUT /api/results/A07
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "pass"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "NOT_SHORTLISTED", "message": "A07 was rejected at CV screening and takes no final decision.",
    "fields": [], "details": []
  }
}
```

```http
PUT /api/results/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "maybe"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [{"field": "decision", "message": "Use pass or fail."}], "details": []
  }
}
```

## `POST /api/results/publish`

Publishes the final results of the campaign. Every applicant with a decided application sees the
result on that application and receives one in-app notification for it (`09-notifications.md`).

- **Who:** executive.
- **Body:** none.

| Status | Answer |
|---|---|
| 200 | The results object, with `publishedAt` set and no blockers. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `PUBLICATION_BLOCKED`, with the blockers in `error.details`; `RESULTS_PUBLISHED` when they are published already. |

Refused: A06 has no decision, and the interviews of A03 and A06 have no recorded outcome.

```http
POST /api/results/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "PUBLICATION_BLOCKED", "message": "The final results cannot be published yet.", "fields": [],
    "details": [
      {"code": "MISSING_DECISIONS", "message": "1 shortlisted application has no final decision.", "ids": ["A06"]},
      {
        "code": "UNPROCESSED_INTERVIEWS",
        "message": "2 interviews have no recorded outcome. Record an assessment, mark the interview completed or mark the applicant absent.",
        "ids": ["A03", "A06"]
      }
    ]
  }
}
```

The Executive settles the two interviews with the outcome endpoint of `07-interviews.md`. The
interview of A03 took place, but its assessment never arrived:

```http
PUT /api/interviews/A03/outcome
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"outcome": "completed", "note": "Interview took place; the interviewer has not sent an assessment."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A03",
  "applicantName": "Võ Trần Minh Khánh Ngọc",
  "studentId": "S241129",
  "faculty": "Physics and Engineering Physics",
  "positionId": "pos-design",
  "positionTitle": "Visual Designer",
  "date": "2026-11-24",
  "startTime": "09:00",
  "endTime": "09:20",
  "roomName": "A103",
  "interviewerId": "u-int-design",
  "interviewerName": "Vũ Thanh Trúc",
  "motivation": "I use typography, layout and photography to communicate simple stories. I would like to support the club with visual posts and on-campus media.",
  "cvFileName": "A03-CV.pdf",
  "cvSizeBytes": 44520,
  "finished": true,
  "outcome": "completed",
  "outcomeNote": "Interview took place; the interviewer has not sent an assessment.",
  "assessment": {
    "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
    "motivationScore": null, "recommendation": null
  }
}
```

The applicant of A06 did not attend:

```http
PUT /api/interviews/A06/outcome
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"outcome": "no_show", "note": "Did not attend; confirmed with the interviewer."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A06",
  "applicantName": "Trần Đình Khánh",
  "studentId": "S241323",
  "faculty": "Electronics and Telecommunications",
  "positionId": "pos-events",
  "positionTitle": "Event Coordinator",
  "date": "2026-11-24",
  "startTime": "15:00",
  "endTime": "15:20",
  "roomName": "A101",
  "interviewerId": "u-int-comms",
  "interviewerName": "Trương Mỹ Duyên",
  "motivation": "I am interested in event logistics and want to contribute to campus activities.",
  "cvFileName": "A06-CV.pdf",
  "cvSizeBytes": 44472,
  "finished": true,
  "outcome": "no_show",
  "outcomeNote": "Did not attend; confirmed with the interviewer.",
  "assessment": {
    "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
    "motivationScore": null, "recommendation": null
  }
}
```

```http
PUT /api/results/A06
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "fail"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "applicationId": "A06",
  "applicantName": "Trần Đình Khánh",
  "studentId": "S241323",
  "positionId": "pos-events",
  "positionTitle": "Event Coordinator",
  "startTime": "15:00",
  "endTime": "15:20",
  "roomName": "A101",
  "interviewerName": "Trương Mỹ Duyên",
  "finished": true,
  "outcome": "no_show",
  "outcomeNote": "Did not attend; confirmed with the interviewer.",
  "assessment": {
    "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
    "motivationScore": null, "recommendation": null
  },
  "decision": "fail",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

Every decision is recorded, but nothing is published: Student A still sees no result.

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

Publication succeeds. The missing assessment of A03 is a warning, not a blocker (PO-11):

```http
POST /api/results/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "scheduleConfirmedAt": "2026-11-12T09:00:00+07:00",
  "publishedAt": "2026-11-25T09:00:00+07:00",
  "items": [
    {
      "applicationId": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-content", "positionTitle": "Content Writer", "startTime": "09:00", "endTime": "09:20",
      "roomName": "A101", "interviewerName": "Phạm Quang Huy", "finished": true, "outcome": "completed",
      "outcomeNote": null,
      "assessment": {
        "submittedAt": "2026-11-25T09:00:00+07:00",
        "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.",
        "positionFitScore": 5, "communicationScore": 4, "motivationScore": 5, "recommendation": "pass"
      },
      "decision": "pass", "decidedAt": "2026-11-25T09:00:00+07:00"
    },
    {
      "applicationId": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001",
      "positionId": "pos-comms", "positionTitle": "Communications Officer", "startTime": "09:20", "endTime": "09:40",
      "roomName": "A101", "interviewerName": "Trương Mỹ Duyên", "finished": true, "outcome": "completed",
      "outcomeNote": null,
      "assessment": {
        "submittedAt": "2026-11-25T09:00:00+07:00",
        "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.",
        "positionFitScore": 2, "communicationScore": 3, "motivationScore": 4, "recommendation": "fail"
      },
      "decision": "fail", "decidedAt": "2026-11-25T09:00:00+07:00"
    },
    {
      "applicationId": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129",
      "positionId": "pos-design", "positionTitle": "Visual Designer", "startTime": "09:00", "endTime": "09:20",
      "roomName": "A103", "interviewerName": "Vũ Thanh Trúc", "finished": true, "outcome": "completed",
      "outcomeNote": "Interview took place; the interviewer has not sent an assessment.",
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      },
      "decision": "pass", "decidedAt": "2026-11-25T09:00:00+07:00"
    },
    {
      "applicationId": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211",
      "positionId": "pos-content", "positionTitle": "Content Writer", "startTime": "10:00", "endTime": "10:20",
      "roomName": "A101", "interviewerName": "Phạm Quang Huy", "finished": true, "outcome": "completed",
      "outcomeNote": null,
      "assessment": {
        "submittedAt": "2026-11-25T09:00:00+07:00",
        "comments": "Good research habits and a calm interview. Needs guidance on shorter formats.",
        "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null
      },
      "decision": "pass", "decidedAt": "2026-11-25T09:00:00+07:00"
    },
    {
      "applicationId": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258",
      "positionId": "pos-design", "positionTitle": "Visual Designer", "startTime": "09:20", "endTime": "09:40",
      "roomName": "A103", "interviewerName": "Vũ Thanh Trúc", "finished": true, "outcome": "no_show",
      "outcomeNote": "Did not attend and did not answer the reminder call.",
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      },
      "decision": "fail", "decidedAt": "2026-11-25T09:00:00+07:00"
    },
    {
      "applicationId": "A06", "applicantName": "Trần Đình Khánh", "studentId": "S241323", "positionId": "pos-events",
      "positionTitle": "Event Coordinator", "startTime": "15:00", "endTime": "15:20", "roomName": "A101",
      "interviewerName": "Trương Mỹ Duyên", "finished": true, "outcome": "no_show",
      "outcomeNote": "Did not attend; confirmed with the interviewer.",
      "assessment": {
        "submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null,
        "motivationScore": null, "recommendation": null
      },
      "decision": "fail", "decidedAt": "2026-11-25T09:00:00+07:00"
    }
  ],
  "blockers": [],
  "warnings": [
    {
      "code": "MISSING_ASSESSMENTS",
      "message": "1 completed interview has no assessment. Publication is still allowed.", "ids": ["A03"]
    }
  ]
}
```

The results are published once:

```http
POST /api/results/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "RESULTS_PUBLISHED", "message": "The final results are published and can no longer be changed.",
    "fields": [], "details": []
  }
}
```

and a decision can no longer be changed:

```http
PUT /api/results/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision": "fail"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "RESULTS_PUBLISHED", "message": "The final results are published and can no longer be changed.",
    "fields": [], "details": []
  }
}
```

Student A sees a separate result on each application: A01 passed, A02 did not.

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
      "finalResult": {"decision": "pass", "publishedAt": "2026-11-25T09:00:00+07:00"}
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
      "finalResult": {"decision": "fail", "publishedAt": "2026-11-25T09:00:00+07:00"}
    }
  ]
}
```

Results are not for interviewers:

```http
GET /api/results
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (interviewer) cannot use this endpoint.", "fields": [], "details": []}
}
```

## Changes

| Date | Endpoint | What changed | Why |
|---|---|---|---|
| 2026-11-30 | the result item | New field `finished`. Made during contract review, before the mock and any front-end code. | Review: the Executive's outcome action needs the same server-side condition as the Interviewer's. |
| 2026-11-30 | `PUT /api/results/:applicationId` | The request table says the field is not nullable. | Review: required and nullable are separate properties. |
