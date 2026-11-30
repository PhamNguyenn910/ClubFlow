# Notifications

Step C11. Notifications are in-app only; ClubFlow sends no e-mail (PO-13).

A notification is created for one event only: the publication of the final results. Each
applicant gets one notification per application that received a final decision. An application
rejected at CV screening gets none: its status in *My applications* already says so.

## `GET /api/notifications`

The caller's own notifications, newest first; notifications created at the same instant are
ordered by id.

- **Who:** executive, applicant, interviewer. Each caller sees only their own; in this milestone
  only applicants receive any.
- **Parameters and body:** none.

| Field | Type | Notes |
|---|---|---|
| `items` | list | |
| `items[].id` | string | `N01`, `N02`, … |
| `items[].type` | string | `final_result`. |
| `items[].applicationId` | string | The application the notification is about; the front end links to it. |
| `items[].title`, `.message` | string | |
| `items[].createdAt` | instant | |

| Status | Answer |
|---|---|
| 200 | `items`; `[]` when the caller has no notification. |
| 401 | `UNAUTHENTICATED`. |

After publication Student A has one notification for each application:

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "items": [
    {
      "id": "N01", "type": "final_result", "applicationId": "A01", "title": "Final result for Content Writer",
      "message": "Your application A01 for Content Writer was successful. Welcome to HCS!",
      "createdAt": "2026-11-25T09:00:00+07:00"
    },
    {
      "id": "N02", "type": "final_result", "applicationId": "A02",
      "title": "Final result for Communications Officer",
      "message": "Your application A02 for Communications Officer was not successful this time. Thank you for the time you gave to it.",
      "createdAt": "2026-11-25T09:00:00+07:00"
    }
  ]
}
```

The Executive has none:

```http
GET /api/notifications
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"items": []}
```

```http
GET /api/notifications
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

## Changes

| Date | Endpoint | What changed | Why |
|---|---|---|---|
| — | — | No change yet. | — |
