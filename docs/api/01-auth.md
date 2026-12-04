# Authentication

Step C2. Accounts for the three roles exist in advance; nobody registers. The demo accounts and
their passwords are in `FRONTEND.md`, section *Demo accounts*.

PA4 returns a signed JWT with a real-time expiry of at most 24 hours. The server verifies its signature, algorithm and expiry. The response must contain a nonempty signed JWT string. The checker uses the dynamic-value placeholder `…` for that field alone. Verify signature, permitted algorithm and real-time expiry separately. A changed signing secret invalidates prior tokens. The PA3 mock uses fixed demo tokens. The client clears its session on sign-out. There is no sign-out endpoint (see `README.md`, *Not in this contract*).

## The session when a request fails

The PA3 regression run restarts the mock in `slow`, `error` and `empty` modes while a user is signed in,
and expects **Retry** to work without signing in again. A failed request therefore ends the
session only when the server says the token is not valid:

| What comes back | Meaning | What the front end does |
|---|---|---|
| `401 UNAUTHENTICATED` | The token is missing or not valid. | Forgets the token and the user, goes to sign-in, and returns to the requested route after sign-in. |
| `401 INVALID_CREDENTIALS` | Sign-in failed. | Stays on sign-in and shows the message. |
| `403 FORBIDDEN` | Signed in, but not allowed. | **Keeps the session.** Shows that this screen or record is not available to this account. |
| `404`, `409`, `400` | The request, not the session, is the problem. | Keeps the session and shows the message. |
| `500 INTERNAL_ERROR` | The server failed (always, in `error` mode). | **Keeps the session.** Shows the error state with **Retry**. |
| No answer (network failure, the mock is restarting) | Nothing is known about the token. | **Keeps the session.** Shows the error state with **Retry**. |

Consequences:

- After a reload the session is restored from what the front end stored at sign-in, so a
  protected route opened directly shows its own loading, error or empty state in every mock mode
  instead of the sign-in screen.
- `GET /api/auth/me` confirms the stored session. Only its `401` ends the session; a `500`, a
  slow answer or no answer leaves the user signed in.
- Retry sends the failed request once more, when the user asks. Nothing is retried automatically
  or in a loop, and a failure never leads to a redirect that leads back to the same failure.

## The user object

Returned by both endpoints of this file.

| Field | Type | Notes |
|---|---|---|
| `id` | string | For example `u-studenta`. |
| `role` | string | `executive`, `applicant` or `interviewer`. |
| `fullName` | string | |
| `email` | string | The e-mail the account signs in with. |
| `studentId` | string or null | Applicants only; `null` for the other roles. |
| `faculty` | string or null | Applicants only. |
| `phone` | string or null | Applicants only. |

The application form is prefilled from these fields (PO-04).

## `POST /api/auth/login`

Signs a demo account in.

- **Who:** public. This is the only endpoint that still answers in the mock's `error` mode.
- **Body:**

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `email` | string | yes | no | Not empty. Trimmed; compared without regard to case. |
| `password` | string | yes | no | Not empty. Compared exactly. |

- **Checks, in this order:** `400` when a field is missing or empty, then `401` when the e-mail is
  unknown or the password is wrong. The two `401` cases are not told apart.

| Status | Answer |
|---|---|
| 200 | `token` (string) and `user` (the user object). |
| 400 | `VALIDATION_FAILED` with `email` and/or `password` in `fields`. |
| 401 | `INVALID_CREDENTIALS`. |

Sign-in that succeeds:

```http
POST /api/auth/login
Content-Type: application/json

{"email": "studenta@clubflow.test", "password": "studenta-demo"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "token": "…",
  "user": {
    "id": "u-studenta", "role": "applicant", "fullName": "Nguyễn Trần Bảo Anh", "email": "studenta@clubflow.test",
    "studentId": "S241001", "faculty": "Information Technology", "phone": "0901234501"
  }
}
```

A wrong password:

```http
POST /api/auth/login
Content-Type: application/json

{"email": "studenta@clubflow.test", "password": "not-the-password"}
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "error": {
    "code": "INVALID_CREDENTIALS", "message": "The e-mail or the password is not correct.", "fields": [],
    "details": []
  }
}
```

A missing field:

```http
POST /api/auth/login
Content-Type: application/json

{"email": "studenta@clubflow.test"}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [{"field": "password", "message": "Enter your password."}], "details": []
  }
}
```

## `GET /api/auth/me`

The account the token belongs to. The front end calls it to learn the role from the token after a
reload, and to prefill the application form.

- **Who:** executive, applicant, interviewer.
- **Parameters and body:** none.

| Status | Answer |
|---|---|
| 200 | The user object. |
| 401 | `UNAUTHENTICATED`: no header, or a token the server does not know. |

```http
GET /api/auth/me
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "id": "u-exec",
  "role": "executive",
  "fullName": "Đỗ Ngọc Minh Thư",
  "email": "exec@clubflow.test",
  "studentId": null,
  "faculty": null,
  "phone": null
}
```

Without the header:

```http
GET /api/auth/me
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

With a token the server does not know:

```http
GET /api/auth/me
Authorization: Bearer token-u-nobody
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
| 2026-12-05 | PA4 default seed and acceptance | Specify signed, expiring JWTs. | Approved P01 findings. |
| 2026-11-30 | (conventions) | New section *The session when a request fails*; the request table says which fields are nullable. Made during contract review, before the mock and any front-end code. | Review: a `500` or a lost connection must not sign the user out. |
