# Applications — the applicant's side

Steps C5 and C6. An Applicant submits one application per position and reads their own
applications. The Executive's side of the same records is in `05-screening.md`.

A student who wants two positions sends two applications. They are separate records with separate
ids, CVs, statements, decisions, interviews and results: nothing done to one changes the other.

## The application object (applicant view)

Answered by the three `/api/my/applications` endpoints. It never contains the internal screening
note, an assessment or a recommendation.

| Field | Type | Notes |
|---|---|---|
| `id` | string | `A01`, `A02`, … |
| `positionId`, `positionTitle`, `department` | string | The position applied for. |
| `submittedAt` | instant | |
| `fullName`, `studentId`, `faculty` | string | Copied from the account when the application was submitted (PO-04). |
| `email`, `phone` | string | As entered in this application; they may differ from the account's (PO-04). |
| `motivation` | string | |
| `availabilityWindowIds` | list of strings | The windows the applicant chose, in the order of the campaign's windows. |
| `cvFileName` | string | The name of the uploaded file. |
| `cvSizeBytes` | integer | |
| `screening.status` | string | `submitted` (not reviewed yet), `shortlisted` or `rejected`. |
| `screening.message` | string or null | What the Executive wrote for the applicant when rejecting; `null` when nothing was written. |
| `interview.date`, `.startTime`, `.endTime`, `.roomName`, `.interviewerName` | date, time, time, string, string, or null | All `null` until the schedule is confirmed, and for an application that was not shortlisted. |
| `finalResult.decision` | string or null | `pass` or `fail`; `null` until the final results are published, and for an application that was not shortlisted. |
| `finalResult.publishedAt` | instant or null | |

**What an applicant sees, and when.**

- *CV screening:* `screening.status` shows the Executive's decision as soon as it is recorded
  (see the team decision below). A rejected application shows `rejected` ("Rejected at CV
  screening") with `screening.message` when the Executive wrote one for the applicant.
- *Interview:* the time and the room appear when the Executive confirms the schedule, never while
  it is a draft.
- *Final result:* appears when the Executive publishes the results of the whole campaign, never
  when a decision is only recorded.

**Team decision: CV screening results are published per application, at once.** The product
owners wrote that an applicant sees "Rejected at CV screening" *once CV screening results are
published* (PO-10) and did not say what publishes them. For this milestone the team reads it as
follows. This is the team's provisional design decision, not a confirmed product-owner
requirement, and it is on the list of points to confirm (`FRONTEND.md`).

- *Shortlist Candidate* and *Reject* both record the screening decision **and** publish it, for
  that one application, in the same action. There is no separate publication step and no
  endpoint for one.
- Saving an internal note alone publishes nothing and changes no decision: the application stays
  `submitted` for its applicant.
- An applicant sees only the screening status of their own applications, and only the message the
  Executive addressed to the applicant. The internal note is never sent to an applicant.
- Each application is decided and shown on its own: a decision on A01 is not a decision on A02.
- The Executive may change a decision until the schedule is confirmed; the applicant then sees
  the new status. From confirmation on it is final.
- This visibility has nothing to do with the **final** recruitment results, which stay hidden
  until the Executive publishes them for the whole campaign at once (`08-results.md`).

The label of a row in *My applications* follows from these fields, first match first:
`finalResult.decision` → *Passed* / *Not selected*; `interview.startTime` → *Interview scheduled*;
otherwise `screening.status` → *Submitted* / *Shortlisted* / *Rejected at CV screening*.

## `GET /api/my/applications`

*My applications*: the caller's own applications, oldest first.

- **Who:** applicant.
- **Parameters and body:** none.

| Status | Answer |
|---|---|
| 200 | `items`: list of application objects. `[]` when the applicant has not applied yet. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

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
      "screening": {"status": "submitted", "message": null},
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

The synthetic applicant studentEmpty starts with no applications.

```http
GET /api/my/applications
Authorization: Bearer {{token:studentEmpty}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": []
}
```

The Executive has another endpoint for applications:

```http
GET /api/my/applications
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (executive) cannot use this endpoint.", "fields": [], "details": []}
}
```

## `GET /api/my/applications/:id`

One of the caller's own applications. This is what "opens the existing application" when a
student applies for the same position again.

- **Who:** applicant, owner of the application.
- **Path:** `id`, the application id.

| Status | Answer |
|---|---|
| 200 | The application object. |
| 401 | `UNAUTHENTICATED`. |
| 403 | `FORBIDDEN`: another role, or the application belongs to another applicant. |
| 404 | `NOT_FOUND`: no application has this id. |

```http
GET /api/my/applications/A01
Authorization: Bearer {{token:studentA}}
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
  "availabilityWindowIds": ["win-1", "win-2", "win-3"],
  "cvFileName": "A01-CV.pdf",
  "cvSizeBytes": 44542,
  "screening": {"status": "submitted", "message": null},
  "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
  "finalResult": {"decision": null, "publishedAt": null}
}
```

A03 exists but belongs to another student:

```http
GET /api/my/applications/A03
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "This application belongs to another applicant.", "fields": [], "details": []}
}
```

```http
GET /api/my/applications/A99
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json

{"error": {"code": "NOT_FOUND", "message": "There is no application A99.", "fields": [], "details": []}}
```

## `POST /api/my/applications`

Submits the fixed application form for one position.

- **Who:** applicant.
- **Body:** `multipart/form-data` with these parts. The student's name, student ID and faculty
  are not sent: the server takes them from the account, because they are read-only in the form
  (PO-04).

A multipart part has no `null`: a part is there or it is not. All six parts are required, and a
text part that is empty after trimming counts as missing.

| Part | Kind | Required | Limits |
|---|---|---|---|
| `positionId` | text | yes | The id of a position of the published campaign. |
| `email` | text | yes | At most 254 characters, of the form `name@domain.tld`, without spaces. Prefilled from the account, editable. |
| `phone` | text | yes | 9 to 15 digits, with an optional `+` in front; no spaces or other characters. Prefilled from the account, editable. |
| `motivation` | text | yes | 1 to 300 words. A word is a run of characters with no whitespace in it; the text is trimmed and split on whitespace (spaces, tabs, line breaks), and the pieces are counted. Punctuation and numbers attached to a word belong to it (PO-05). |
| `availabilityWindowIds` | text, once per window | yes | At least 3 **different** ids of the campaign's `availabilityWindows`; a repeated id counts once (PO-06). |
| `cv` | file | yes | Exactly one file. It is a PDF when its content starts with the five bytes `%PDF-`; the declared type and the file name are not trusted. Its size is the number of bytes of the file itself and must be from 1 to 5 242 880 bytes (5 MB = 5 × 1024 × 1024) (PO-05). |

- **Checks, in this order:**
  1. `401`, `403`.
  2. `409 CAMPAIGN_NOT_OPEN` when no campaign is published.
  3. `400` when the body is not multipart, or `positionId` is missing or not a position of the
     campaign.
  4. `409 DUPLICATE_APPLICATION` when the applicant already has an application for that position.
     `error.details[0].ids[0]` is its id, so the front end can open it. This comes before the
     checks below: a second try for the same position always leads to the existing application.
  5. The application period, against the server's time and the **effective** instants of the
     published campaign: `409 CAMPAIGN_NOT_OPEN` before `opensAt`, `409 CAMPAIGN_CLOSED` from
     `closesAt` on, whether the campaign closed at the end of its closing day or was closed early.
  6. `400` for the other parts, all of them reported together.
- **Effect:** creates the application with `screening.status` `submitted` and the next id. The
  first application a campaign receives locks its `opensOn`, `interviewDate` and
  `availabilityWindows` (`02-campaign.md`).

The front end checks the same limits before sending (PDF, 5 MB, 300 words, three windows) and
keeps everything the student entered when the answer is `400` or `409`.

| Status | Answer |
|---|---|
| 201 | The new application object. |
| 400 | `VALIDATION_FAILED`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `DUPLICATE_APPLICATION`; `CAMPAIGN_NOT_OPEN`; `CAMPAIGN_CLOSED`. |

`studentB` already owns A09 for Visual Designer and applies for Content Writer with a PDF of 200 KB:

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
  "availabilityWindowIds": ["win-2", "win-3", "win-4"],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 204800,
  "screening": {"status": "submitted", "message": null},
  "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
  "finalResult": {"decision": null, "publishedAt": null}
}
```

These four validation cases target Events, which Student B has not applied for. The duplicate-position check precedes multipart field validation.

A file that is not a PDF:

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F positionId=pos-events \
  -F email=studentb@clubflow.test \
  -F phone=0912345678 \
  -F "motivation=I take photos for my class and want to learn layout with the design team." \
  -F availabilityWindowIds=win-1 -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 \
  -F "cv=@{{file:cv.png:20KB}};type=image/png"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [{"field": "cv", "message": "The CV must be a PDF file."}], "details": []
  }
}
```

A PDF of 6 MB:

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F positionId=pos-events \
  -F email=studentb@clubflow.test \
  -F phone=0912345678 \
  -F "motivation=I take photos for my class and want to learn layout with the design team." \
  -F availabilityWindowIds=win-1 -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 \
  -F "cv=@{{file:cv.pdf:6MB}};type=application/pdf"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [{"field": "cv", "message": "The CV is 6291456 bytes; the limit is 5 MB (5242880 bytes)."}],
    "details": []
  }
}
```

A motivation statement of 301 words:

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F positionId=pos-events \
  -F email=studentb@clubflow.test \
  -F phone=0912345678 \
  -F "motivation=I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students I want to help HCS reach students" \
  -F availabilityWindowIds=win-1 -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 \
  -F "cv=@{{file:cv.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [{"field": "motivation", "message": "The motivation statement has 301 words; the limit is 300."}],
    "details": []
  }
}
```

A phone number that is too short and only two different windows; both are reported:

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F positionId=pos-events \
  -F email=studentb@clubflow.test \
  -F phone=12345 \
  -F "motivation=I take photos for my class and want to learn layout with the design team." \
  -F availabilityWindowIds=win-1 -F availabilityWindowIds=win-1 -F availabilityWindowIds=win-2 \
  -F "cv=@{{file:cv.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {"field": "phone", "message": "Enter a phone number of 9 to 15 digits, with an optional leading +."},
      {
        "field": "availabilityWindowIds",
        "message": "Choose at least 3 different availability windows; 2 were chosen."
      }
    ],
    "details": []
  }
}
```

Applying for Content Writer a second time leads to the existing application, A10:

```sh
curl -i http://localhost:3001/api/my/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F positionId=pos-content \
  -F email=studentb@clubflow.test \
  -F phone=0912345678 \
  -F "motivation=I would like to write for HCS." \
  -F availabilityWindowIds=win-2 -F availabilityWindowIds=win-3 -F availabilityWindowIds=win-4 \
  -F "cv=@{{file:cv.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{
  "error": {
    "code": "DUPLICATE_APPLICATION", "message": "You have already applied for Content Writer in this campaign.",
    "fields": [],
    "details": [
      {
        "code": "EXISTING_APPLICATION", "message": "Application A10 is your application for Content Writer.",
        "ids": ["A10"]
      }
    ]
  }
}
```

Applying for a second position works and creates a separate application, A11:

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
  "availabilityWindowIds": ["win-1", "win-2", "win-3", "win-5"],
  "cvFileName": "cv.pdf",
  "cvSizeBytes": 153600,
  "screening": {"status": "submitted", "message": null},
  "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
  "finalResult": {"decision": null, "publishedAt": null}
}
```

`studentB` now has three applications and still sees nothing of Student A's:

```http
GET /api/my/applications
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": [
    {"id": "A09", "positionId": "pos-design", "positionTitle": "Visual Designer", "department": "Design & Media", "submittedAt": "2026-11-11T10:00:00+07:00", "fullName": "Huỳnh Lê Minh Quân", "studentId": "S241507", "faculty": "Mathematics and Computer Science", "email": "studentb@clubflow.test", "phone": "0901234502", "motivation": "I want to design posters for the club recruitment campaign.", "availabilityWindowIds": ["win-1", "win-2", "win-3"], "cvFileName": "A09-CV.pdf", "cvSizeBytes": 1390, "screening": {"status": "submitted", "message": null}, "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null}, "finalResult": {"decision": null, "publishedAt": null}},
    {
      "id": "A10", "positionId": "pos-content", "positionTitle": "Content Writer",
      "department": "Content & Communications", "submittedAt": "2026-11-12T09:00:00+07:00",
      "fullName": "Huỳnh Lê Minh Quân", "studentId": "S241507", "faculty": "Mathematics and Computer Science",
      "email": "studentb@clubflow.test", "phone": "0912345678",
      "motivation": "I edit the newsletter of my faculty and want to write member stories for HCS.",
      "availabilityWindowIds": ["win-2", "win-3", "win-4"], "cvFileName": "cv.pdf", "cvSizeBytes": 204800,
      "screening": {"status": "submitted", "message": null},
      "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
      "finalResult": {"decision": null, "publishedAt": null}
    },
    {
      "id": "A11", "positionId": "pos-comms", "positionTitle": "Communications Officer",
      "department": "Content & Communications", "submittedAt": "2026-11-12T09:00:00+07:00",
      "fullName": "Huỳnh Lê Minh Quân", "studentId": "S241507", "faculty": "Mathematics and Computer Science",
      "email": "studentb@clubflow.test", "phone": "0912345678",
      "motivation": "I enjoy answering questions in student groups and would like to manage announcements for HCS.",
      "availabilityWindowIds": ["win-1", "win-2", "win-3", "win-5"], "cvFileName": "cv.pdf", "cvSizeBytes": 153600,
      "screening": {"status": "submitted", "message": null},
      "interview": {"date": null, "startTime": null, "endTime": null, "roomName": null, "interviewerName": null},
      "finalResult": {"decision": null, "publishedAt": null}
    }
  ]
}
```

The application refused because the campaign is closed is in `06-schedule.md`, after the
Executive closes applications.

## `GET /api/applications/:id/cv`

The CV of an application, as a file.

- **Who** (PO-14):
  - executive: any application of the campaign;
  - applicant: only an application of their own;
  - interviewer: only an application whose interview is assigned to them in the **confirmed**
    schedule. A draft assignment gives no access.
- **Path:** `id`, the application id.
- **Access:** the `Authorization` header is required like everywhere else. There is no public
  address for a CV, so a link opened directly without the header answers `401`. The front end
  fetches the file with the header and shows it from memory.

| Status | Answer |
|---|---|
| 200 | The file: `Content-Type: application/pdf`, `Content-Disposition: inline; filename="<cvFileName>"`. Not JSON. For an application submitted during a run, the PA#3 mock may answer a placeholder PDF instead of the uploaded bytes. |
| 401 | `UNAUTHENTICATED`. |
| 403 | `FORBIDDEN`: not the owner, or not the assigned interviewer. |
| 404 | `NOT_FOUND`: no application has this id. |

Student A opens the CV of A01:

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

Student A cannot open another student's CV:

```http
GET /api/applications/A03/cv
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {
    "code": "FORBIDDEN", "message": "This CV belongs to an application you cannot open.", "fields": [],
    "details": []
  }
}
```

The schedule is not confirmed yet, so no interviewer can open a CV:

```http
GET /api/applications/A01/cv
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

The address alone, without a token:

```http
GET /api/applications/A01/cv
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Sign in to continue: the Authorization header is missing or its token is not valid.", "fields": [],
    "details": []
  }
}
```

The Executive's access is shown in `05-screening.md`, the assigned interviewer's in
`07-interviews.md`.

## Changes

| Date | Endpoint | What changed | Why |
|---|---|---|---|
| 2026-12-05 | PA4 default seed and acceptance | Show all three Student B applications and the empty account. Use Events for the four invalid multipart requests so each reaches its intended validation. | Approved P01 findings. |
| 2026-11-30 | `POST /api/my/applications` | The order of checks names the case "no campaign published" and states that the period is checked against the effective `closesAt`; parts cannot be `null`. Made during contract review, before the mock and any front-end code. | Review: natural and early closing, and the clean-start fixture. |
| 2026-11-30 | the application object | The immediate visibility of a screening decision is written out as a provisional team decision. No field changed. | Review: PO-10 does not say what publishes screening results. |
