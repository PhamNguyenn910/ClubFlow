# Applications — CV screening by the Executive

## Setup on the fresh PA4 seed

Run these successful HTTP requests once in the order shown, using the step clock.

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

## Resource scenarios

Step C7: *Application Review*. The Executive lists the applications of the campaign, opens one in
the drawer beside the list, reads the CV and the statement, keeps an internal note and shortlists
or rejects **that application**. A decision never touches another application of the same student.

The applicant's side of the same records is in `04-applications.md`; the CV itself is
`GET /api/applications/:id/cv`, described there.

## CV screening status

| `screeningStatus` | Meaning |
|---|---|
| `submitted` | Received, not reviewed yet. |
| `shortlisted` | Passed CV screening: eligible for an interview. It does not mean accepted, and it does not mean an interview is confirmed. |
| `rejected` | Rejected at CV screening. Takes no interview and no final decision (PO-09). |

**Recording a decision publishes it** (provisional team decision, not a confirmed product-owner
requirement; the full statement is in `04-applications.md`):

- *Shortlist Candidate* and *Reject* record the decision and show it to the applicant of that
  application in the same action. There is no separate publication of screening results.
- Saving the internal note alone decides nothing and shows nothing to anyone else.
- The internal note stays with the Executive. The only text an applicant receives is
  `screeningMessage`, which the Executive writes for the applicant.
- A decision concerns one application. Another application of the same student is not touched.
- The final recruitment result is a different thing, published for the whole campaign at once
  (`08-results.md`).

The Executive may change a decision between `shortlisted` and `rejected` until the schedule is
confirmed; an application does not go back to `submitted`. When an application stops being
shortlisted its assignment is removed from the draft schedule; when it becomes shortlisted it
appears in the draft as `unassigned`.

## `GET /api/applications`

The application list with its statistics.

- **Who:** executive.
- **Query:** every parameter is optional. A parameter that is left out, or sent empty, has its
  default.

| Parameter | Type | Default | Limits |
|---|---|---|---|
| `q` | string | none | At most 100 characters. Finds the applications whose id, applicant name, student ID, position title or department contains the text, ignoring case and Vietnamese diacritics (`bao anh` finds *Bảo Anh*). |
| `status` | string | all | `submitted`, `shortlisted` or `rejected`. |
| `positionId` | string | all | A position id. An id that matches no position gives an empty list. |
| `sort` | string | `submittedAt` | `submittedAt` (oldest first), `-submittedAt` (newest first), `applicantName` (A to Z by full name, Vietnamese alphabet), `-applicantName`. Ties are ordered by id. |
| `page` | integer | `1` | From 1. A page past the last one gives an empty list. |
| `pageSize` | integer | `5` | From 1 to 50. |

- **Answer:**

| Field | Type | Notes |
|---|---|---|
| `items` | list | The rows of the requested page: `id`, `applicantName`, `studentId`, `positionId`, `positionTitle`, `department`, `submittedAt`, `screeningStatus`. |
| `pagination` | object | `page`, `pageSize`, `totalItems` (rows matching the filters), `totalPages`. |
| `stats` | list | The statistics of the **whole campaign**, whatever the filters: entries `key` and `count` for `applications`, `applicants` (different students), `submitted`, `shortlisted` and `rejected`, in that order. `submitted` + `shortlisted` + `rejected` = `applications`. |

*Continue to Interview Scheduling* is available when the `shortlisted` count is at least 1.

| Status | Answer |
|---|---|
| 200 | The list. |
| 400 | `VALIDATION_FAILED`: a query parameter is not valid; `field` is its name. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

The first page, with the defaults:

```http
GET /api/applications
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": [
    {
      "id": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "positionId": "pos-content",
      "positionTitle": "Content Writer", "department": "Content & Communications",
      "submittedAt": "2026-11-05T09:15:00+07:00", "screeningStatus": "submitted"
    },
    {
      "id": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "positionId": "pos-comms",
      "positionTitle": "Communications Officer", "department": "Content & Communications",
      "submittedAt": "2026-11-06T14:30:00+07:00", "screeningStatus": "submitted"
    },
    {
      "id": "A03", "applicantName": "Võ Trần Minh Khánh Ngọc", "studentId": "S241129", "positionId": "pos-design",
      "positionTitle": "Visual Designer", "department": "Design & Media", "submittedAt": "2026-11-07T10:05:00+07:00",
      "screeningStatus": "shortlisted"
    },
    {
      "id": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211", "positionId": "pos-content",
      "positionTitle": "Content Writer", "department": "Content & Communications",
      "submittedAt": "2026-11-07T16:40:00+07:00", "screeningStatus": "shortlisted"
    },
    {
      "id": "A05", "applicantName": "Phạm Thùy Minh Trang", "studentId": "S241258", "positionId": "pos-design",
      "positionTitle": "Visual Designer", "department": "Design & Media", "submittedAt": "2026-11-08T08:20:00+07:00",
      "screeningStatus": "shortlisted"
    }
  ],
  "pagination": {"page": 1, "pageSize": 5, "totalItems": 11, "totalPages": 3},
  "stats": [
    {"key": "applications", "count": 11},
    {"key": "applicants", "count": 8},
    {"key": "submitted", "count": 5},
    {"key": "shortlisted", "count": 4},
    {"key": "rejected", "count": 2}
  ]
}
```

Search and filter together, newest first:

```http
GET /api/applications?q=bao%20anh&status=submitted&sort=-submittedAt
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": [
    {
      "id": "A02", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "positionId": "pos-comms",
      "positionTitle": "Communications Officer", "department": "Content & Communications",
      "submittedAt": "2026-11-06T14:30:00+07:00", "screeningStatus": "submitted"
    },
    {
      "id": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "positionId": "pos-content",
      "positionTitle": "Content Writer", "department": "Content & Communications",
      "submittedAt": "2026-11-05T09:15:00+07:00", "screeningStatus": "submitted"
    }
  ],
  "pagination": {"page": 1, "pageSize": 5, "totalItems": 2, "totalPages": 1},
  "stats": [
    {"key": "applications", "count": 11},
    {"key": "applicants", "count": 8},
    {"key": "submitted", "count": 5},
    {"key": "shortlisted", "count": 4},
    {"key": "rejected", "count": 2}
  ]
}
```

The second page of the Content Writer applications, two per page, by name:

```http
GET /api/applications?positionId=pos-content&sort=applicantName&page=2&pageSize=2
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": [
    {
      "id": "A04", "applicantName": "Lê Hoàng Gia Bảo", "studentId": "S241211", "positionId": "pos-content",
      "positionTitle": "Content Writer", "department": "Content & Communications",
      "submittedAt": "2026-11-07T16:40:00+07:00", "screeningStatus": "shortlisted"
    },
    {
      "id": "A01", "applicantName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "positionId": "pos-content",
      "positionTitle": "Content Writer", "department": "Content & Communications",
      "submittedAt": "2026-11-05T09:15:00+07:00", "screeningStatus": "submitted"
    }
  ],
  "pagination": {"page": 2, "pageSize": 2, "totalItems": 4, "totalPages": 2},
  "stats": [
    {"key": "applications", "count": 11},
    {"key": "applicants", "count": 8},
    {"key": "submitted", "count": 5},
    {"key": "shortlisted", "count": 4},
    {"key": "rejected", "count": 2}
  ]
}
```

```http
GET /api/applications?status=archived&page=0&pageSize=500
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {"field": "status", "message": "Use submitted, shortlisted or rejected."},
      {"field": "page", "message": "The page must be a whole number from 1."},
      {"field": "pageSize", "message": "The page size must be a whole number from 1 to 50."}
    ],
    "details": []
  }
}
```

An Applicant cannot list applications:

```http
GET /api/applications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (applicant) cannot use this endpoint.", "fields": [], "details": []}
}
```

## `GET /api/applications/:id`

One application with everything the review drawer shows.

- **Who:** executive.
- **Path:** `id`, the application id.
- **Answer:** the fields of the applicant view `id` … `cvSizeBytes` (see `04-applications.md`),
  and:

| Field | Type | Notes |
|---|---|---|
| `motivationWordCount` | integer | Counted as the form counts it. |
| `screening.status` | string | |
| `screening.decidedAt` | instant or null | The latest decision; `null` while `submitted`. |
| `screening.internalNote` | string | The Executive's private note; `""` when none. **Only in this answer**: never sent to an Applicant or an Interviewer (PO-10). |
| `screening.message` | string or null | What the applicant is told with a rejection. |

| Status | Answer |
|---|---|
| 200 | The application. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 404 | `NOT_FOUND`. |

```http
GET /api/applications/A01
Authorization: Bearer {{token:exec}}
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
  "availabilityWindowIds": ["win-1", "win-2", "win-3"],
  "cvFileName": "A01-CV.pdf",
  "cvSizeBytes": 44542,
  "screening": {"status": "submitted", "decidedAt": null, "internalNote": "Executive review only — A01 indigo folder 47.", "message": null}
}
```

The Executive opens the CV shown in the drawer:

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

## `PATCH /api/applications/:id`

Saves the internal note, records *Shortlist Candidate* or *Reject*, or both in one request. Only
the application in the path changes.

- **Who:** executive.
- **Path:** `id`, the application id.
- **Body:** at least one of the three fields. A field that is left out does not change.

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `internalNote` | string | no | no | At most 1000 characters. `""` clears the note. |
| `screeningStatus` | string | no | no | `shortlisted` or `rejected`. |
| `screeningMessage` | string | no | yes | At most 300 characters. Shown to the applicant with a rejection. `null` or `""` removes the message. Accepted only when the application is, or becomes, `rejected`; it is removed when the application becomes `shortlisted`. |

- **Effect:** a request with `screeningStatus` records the decision, sets `screening.decidedAt`
  and shows the new status to the applicant at once. A request without it changes only the note
  or the message.

| Status | Answer |
|---|---|
| 200 | The application, as `GET /api/applications/:id` answers it. |
| 400 | `VALIDATION_FAILED`; `field` is `body` when none of the three fields was sent. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 404 | `NOT_FOUND`. |
| 409 | `SCHEDULE_CONFIRMED`: applications are read-only. |

The list and its statistics are read again with `GET /api/applications` after a decision.

Saving an internal note decides nothing:

```http
PATCH /api/applications/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"internalNote": "Strong writing sample and portfolio. Recommended for the Content team."}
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
  "availabilityWindowIds": ["win-1", "win-2", "win-3"],
  "cvFileName": "A01-CV.pdf",
  "cvSizeBytes": 44542,
  "screening": {
    "status": "submitted", "decidedAt": null,
    "internalNote": "Strong writing sample and portfolio. Recommended for the Content team.", "message": null
  }
}
```

*Shortlist Candidate* on A01:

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
  "availabilityWindowIds": ["win-1", "win-2", "win-3"],
  "cvFileName": "A01-CV.pdf",
  "cvSizeBytes": 44542,
  "screening": {
    "status": "shortlisted", "decidedAt": "2026-11-12T09:00:00+07:00",
    "internalNote": "Strong writing sample and portfolio. Recommended for the Content team.", "message": null
  }
}
```

Student A sees A01 shortlisted while A02, the other application of the same student, is
untouched. The internal note is not in the answer:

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
      "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
      "finalResult": {"decision": null, "publishedAt": null}
    },
    {
      "id": "A02", "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "department": "Content & Communications", "submittedAt": "2026-11-06T14:30:00+07:00",
      "fullName": "Nguyễn Trần Bảo Anh", "studentId": "S241001", "faculty": "Information Technology",
      "email": "studenta@clubflow.test", "phone": "0901234501",
      "motivation": "I ran the social channels of my class union for a year and enjoy turning event details into short, friendly announcements. I would like to help HCS keep its members informed and answer their questions quickly.",
      "availabilityWindowIds": ["win-1", "win-2", "win-3"], "cvFileName": "A02-CV.pdf", "cvSizeBytes": 44538,
      "screening": {"status": "submitted", "message": null},
      "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
      "finalResult": {"decision": null, "publishedAt": null}
    }
  ]
}
```

A02 is shortlisted on its own, with its own note:

```http
PATCH /api/applications/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "shortlisted", "internalNote": "Separate application from A01. Clear, friendly announcement samples."}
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
  "availabilityWindowIds": ["win-1", "win-2", "win-3"],
  "cvFileName": "A02-CV.pdf",
  "cvSizeBytes": 44538,
  "screening": {
    "status": "shortlisted", "decidedAt": "2026-11-12T09:00:00+07:00",
    "internalNote": "Separate application from A01. Clear, friendly announcement samples.", "message": null
  }
}
```

*Reject* on A10, with a private note and a message for the applicant:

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
  "availabilityWindowIds": ["win-2", "win-3", "win-4"],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 204800,
  "screening": {
    "status": "rejected", "decidedAt": "2026-11-12T09:00:00+07:00",
    "internalNote": "Newsletter samples are too short to judge. Encourage a new application next intake.",
    "message": "Thank you for applying. We could not shortlist this application in the Autumn intake; you are welcome to apply again next semester."
  }
}
```

The applicant sees the rejection and the message, not the note (PO-10):

```http
GET /api/my/applications/A10
Authorization: Bearer {{token:studentB}}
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
  "availabilityWindowIds": ["win-2", "win-3", "win-4"],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 204800,
  "screening": {
    "status": "rejected",
    "message": "Thank you for applying. We could not shortlist this application in the Autumn intake; you are welcome to apply again next semester."
  },
  "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
  "finalResult": {"decision": null, "publishedAt": null}
}
```

```http
PATCH /api/applications/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "maybe", "internalNote": 42}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {"field": "internalNote", "message": "The internal note must be text of at most 1000 characters."},
      {"field": "screeningStatus", "message": "Use shortlisted or rejected."}
    ],
    "details": []
  }
}
```

```http
PATCH /api/applications/A99
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus": "shortlisted"}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "There is no application A99.", "fields": [], "details": []}}
```

An Interviewer cannot decide on an application:

```http
PATCH /api/applications/A03
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"screeningStatus": "rejected"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (interviewer) cannot use this endpoint.", "fields": [], "details": []}
}
```

A11 is left unreviewed on purpose: `06-schedule.md` shows how it blocks confirmation.

## `GET /api/exports/applications`

The application list as a CSV file: every row that matches the filters, on all pages.

- **Who:** executive.
- **Query:** `q`, `status`, `positionId` and `sort`, as in `GET /api/applications`. `page` and
  `pageSize` are ignored.

| Status | Answer |
|---|---|
| 200 | `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="clubflow-applications.csv"`. UTF-8 with a byte-order mark, comma-separated, every value in double quotes, CRLF line ends. Not JSON. |
| 400 | `VALIDATION_FAILED`: a query parameter is not valid. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

The first line is the header; the internal note is not exported:

```text
"Application ID","Student ID","Applicant","Position","Department","Submitted at","CV screening"
"A01","S241001","Nguyễn Trần Bảo Anh","Content Writer","Content & Communications","2026-11-05T09:15:00+07:00","shortlisted"
```

```http
GET /api/exports/applications?status=shortlisted
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
```

```http
GET /api/exports/applications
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
| 2026-12-05 | PA4 default seed and acceptance | Create two applications locally and update statistics and private-note expectations. | Approved P01 findings. |
| 2026-11-30 | `PATCH /api/applications/:id` | The request table says which fields are nullable and what leaving a field out means; "recording a decision publishes it" is written out as a provisional team decision. No field changed. Made during contract review, before the mock and any front-end code. | Review: PO-10 does not say what publishes screening results; nullable and optional were mixed up. |
