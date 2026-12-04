# Campaign

Steps C1 and C3. The club runs one campaign at a time, so the campaign has no id in its paths.

The campaign exists in two versions:

- the **published version**, which visitors, applicants and interviewers see
  (`GET /api/campaign`). It is the *effective* campaign: every rule of the flow reads it;
- the Executive's **working copy**, which *Save as Draft* stores without showing it to anyone
  (`/api/campaign/draft`). *Publish Campaign* checks the working copy and makes it the published
  version. Editing a campaign that is already published works the same way: the changes are a
  draft until they are published (PO-03).

*Preview Campaign* needs no endpoint: the front end shows the working copy the way the public
page would.

## Life cycle

| `status` | `applicationState` | When | `GET /api/campaign` |
|---|---|---|---|
| `draft` | `unpublished` | No campaign has been published yet: the clean-start fixture, before the first *Publish Campaign*. | `404` |
| `published` | `upcoming` | Published; the server's time is before `opensAt`. | `200` |
| `published` | `open` | From `opensAt`, before `closesAt`. | `200` |
| `published` | `closed` | From `closesAt`: the clock reached it (natural closing), or the Executive closed applications (early closing). | `200` |

- `draft` → `published` happens once, with the first successful `POST /api/campaign/publish`.
  A campaign never goes back to `draft`, is never unpublished and is never deleted.
- `upcoming` → `open` → `closed` follows `opensAt`, `closesAt` and the server's clock. `closed` is
  final: applications are never reopened.
- The working copy always exists. In the default fixture it starts equal to the published
  version. In the clean-start fixture it starts empty.

The default fixture starts at `published` and `open` (`README.md`, section 9.1). The two answers
below are what the **clean-start fixture** gives first; they are illustrations, not sent by
`contract-check`, which runs on the default fixture. The public campaign:

```json
{"error": {"code": "NOT_FOUND", "message": "No campaign has been published yet.", "fields": [], "details": []}}
```

and the working copy, with nothing saved and nothing locked:

```json
{
  "id": "camp-new",
  "status": "draft",
  "hasUnpublishedChanges": false,
  "savedAt": null,
  "publishedAt": null,
  "applicationState": "unpublished",
  "closesAt": null,
  "closedEarly": false,
  "scheduleConfirmedAt": null,
  "serverTime": "2026-11-12T09:00:00+07:00",
  "locks": {"opensOn": false, "closesOn": false, "interviewDate": false, "availabilityWindows": false, "all": false},
  "name": "",
  "club": "HCMUS Creative Society (HCS)",
  "description": "",
  "instructions": "",
  "opensOn": null,
  "closesOn": null,
  "interviewDate": null,
  "positions": [],
  "availabilityWindows": []
}
```

From there *Save as Draft* and *Publish Campaign* work exactly as in the examples of this file,
except that no field is locked and no position has applications.

## The campaign configuration

The body of both `PUT /api/campaign/draft` and `POST /api/campaign/publish`. **Every key of this
table is required in both requests**: it must be present. The two endpoints differ in the values
they accept: a draft may be unfinished, a published campaign may not.

| Field | Type | Save as Draft | Publish |
|---|---|---|---|
| `name` | string | not nullable; may be empty; at most 120 characters | not nullable; 3 to 120 characters |
| `club` | string | not nullable; may be empty; at most 120 characters | not nullable; 2 to 120 characters |
| `description` | string | not nullable; may be empty; at most 2000 characters | not nullable; 1 to 2000 characters |
| `instructions` | string | not nullable; may be empty; at most 2000 characters | not nullable; 1 to 2000 characters |
| `opensOn` | date | nullable | not nullable |
| `closesOn` | date | nullable | not nullable; on or after `opensOn`; while it is not locked, not before the server's current date (the date of `serverTime`) |
| `interviewDate` | date | nullable | not nullable; later than `closesOn` |
| `positions` | list | not nullable; 0 to 20 rows | not nullable; 1 to 20 rows |
| `positions[].id` | string | nullable: `null` marks a new row; otherwise the id the server gave the row | the same |
| `positions[].department` | string | not nullable; may be empty; at most 80 characters | not nullable; 1 to 80 characters |
| `positions[].title` | string | not nullable; may be empty; at most 80 characters | not nullable; 1 to 80 characters; no two rows with the same department and title |
| `positions[].quota` | integer | nullable; otherwise a whole number from 0 to 50 | not nullable; a whole number from 1 to 50 |
| `positions[].description` | string | not nullable; may be empty; at most 1000 characters | not nullable; 1 to 1000 characters |
| `positions[].requirements` | string | not nullable; may be empty; at most 1000 characters | not nullable; 1 to 1000 characters |
| `availabilityWindows` | list | not nullable; 0 to 12 rows | not nullable; 3 to 12 rows that do not overlap |
| `availabilityWindows[].id` | string | nullable: `null` marks a new row; otherwise the id the server gave the row | the same |
| `availabilityWindows[].startTime` | time | nullable | not nullable |
| `availabilityWindows[].endTime` | time | nullable | not nullable; later than `startTime`; with at least one slot duration, every window holds an interview slot of its own (below) |

- In a draft, "not filled in yet" is `""` for a text and `null` for a date, a time or the quota.
  A text is never `null`.
- A row is removed by leaving it out. The server gives a new position the id `pos-<n>` and a new
  window the id `win-<n>` when the row is first saved; the rows keep the order of the body.
- `availabilityWindows` are the windows of the interview date that applicants choose from in the
  application form (PO-06). They are not interview slots, and the slot duration never changes
  them (`06-schedule.md`).
- **At least one slot duration gives every published window an interview slot of its own.** The
  durations are those of `06-schedule.md` (15, 20 or 30 minutes), one duration for all the
  windows, and the slots are counted as `06-schedule.md` (*Slots*) counts them: every
  `slotMinutes` from the start of the earliest window. An applicant who chose only windows that
  hold no slot of the chosen duration could not be interviewed with it, and the windows are locked
  from the first application; with this rule there is always a duration with which every window
  holds an interview slot of its own. Whether an interview is placed still depends on the
  interviewers and the rooms (`06-schedule.md`). When no duration does, the windows refused are
  those without a slot of the duration that leaves the fewest of them (the shortest of the
  durations that tie). The message names that duration, the earliest window and a slot the window
  could cover:
  `"No slot duration of 15, 20 or 30 minutes gives every window an interview slot of its own. With
  15 minutes, slots are counted every 15 minutes from 09:00, the start of the earliest window, and
  this window holds none: make it cover one, for example 10:00–10:15."` on
  `availabilityWindows[i].endTime`. Windows 09:00–09:20, 10:20–10:40 and 11:00–11:20 are
  published (20 minutes), three windows of 10 minutes are refused.

### What can change, and when (PO-03)

| Field | Before the first application | Applications received, period open | Period closed | Schedule confirmed |
|---|---|---|---|---|
| `name`, `club`, `description`, `instructions` | editable | editable | editable | read-only |
| `opensOn` | editable | **locked** | locked | read-only |
| `closesOn` | editable, validated | editable, validated: the deadline may be moved to any day from the server's current date on | **locked** | read-only |
| `interviewDate` | editable, validated | **locked** | locked | read-only |
| `availabilityWindows` | editable, validated | **locked** | locked | read-only |
| A position's texts and `quota` | editable, validated | editable, validated | editable, validated | read-only |
| Adding a position | allowed | allowed | allowed | refused |
| Removing a position that has no application | allowed | allowed | allowed | refused |
| Removing a position that has applications | — | **refused** | refused | refused |

- *Validated* means the rules of the *Publish* column.
- *Locked* means the body must carry the published value. Any other value is
  `409 CAMPAIGN_FIELD_LOCKED`, with the field in `error.fields`. For `availabilityWindows` that is
  the same rows, with the same ids and times, in the same order.
- Leaving out a position that has applications is `409 POSITION_HAS_APPLICATIONS`, with the
  position in `error.details`.
- Once the schedule is confirmed every writing endpoint of this file answers
  `409 SCHEDULE_CONFIRMED`.
- The `locks` object of the working copy tells the form which inputs to disable, and
  `applicationCount` which rows cannot be removed.

### The closing instant and the working copy

`closesAt` belongs to the published version. It is written in two ways only (`README.md`,
section 5.2):

1. **By a publication, while applications are not closed.** When the published `closesOn`
   changes, `closesAt` becomes 00:00 on the day after it. `closedEarly` stays `false`.
2. **By *Close applications*.** `closesAt` becomes the server's current time, `closesOn` the day
   of that instant and `closedEarly` `true`. The end-of-day rule is not applied.

When the clock reaches `closesAt` by itself (natural closing) nothing is written.

The working copy follows the effective closing, and nothing else in it is touched:

- *Close applications* also writes the new `closesOn` into the working copy. If the working copy
  held a change of `closesOn` that was not published yet, the close replaces that one value: a
  campaign cannot be closed and have a later deadline waiting. **Every other field of the working
  copy stays exactly as it was**, so `hasUnpublishedChanges` is still `true` when other changes
  are waiting.
- From the moment applications are closed, in either way, `closesOn` is locked and no publication
  writes `closesAt` or `closedEarly` again. Publishing the working copy afterwards therefore
  cannot reopen the campaign; it publishes the other changes and leaves the closing as it is.
- Changes that are saved but not published block the confirmation of the schedule
  (`UNPUBLISHED_CAMPAIGN_CHANGES`, `06-schedule.md`): confirmation never publishes them and never
  throws them away. The Executive clears the blocker with the endpoints of this file, either by
  publishing the working copy, or by discarding the changes: saving, with
  `PUT /api/campaign/draft`, the configuration that `GET /api/campaign` returns.

`06-schedule.md` shows all of this in order: a change saved as a draft, applications closed with
that change still waiting, the change published without the campaign reopening.

## `GET /api/campaign`

The published campaign: what a visitor sees before signing in, and what the application form is
built from.

- **Who:** public.
- **Parameters and body:** none.

| Field | Type | Notes |
|---|---|---|
| `id` | string | `camp-2026-autumn` in the default fixture. |
| `name`, `club`, `description`, `instructions` | string | |
| `opensOn`, `closesOn` | date | The first and the last day of the application period. After an early close `closesOn` is the day it was closed. |
| `opensAt` | instant | 00:00 on `opensOn`. |
| `closesAt` | instant | The effective closing instant: 00:00 on the day after `closesOn`, or the instant of the early close (PO-02). This, not `closesOn`, is what a screen shows as the closing time. |
| `closedEarly` | boolean | `true` when the Executive closed applications before the planned closing. |
| `applicationState` | string | `upcoming` before `opensAt`, `open` from `opensAt`, `closed` from `closesAt`. Computed against `serverTime`. |
| `interviewDate` | date | The one interview date of the campaign. |
| `publishedAt` | instant | The latest publication. |
| `scheduleConfirmedAt` | instant or null | Set when the interview schedule is confirmed. |
| `resultsPublishedAt` | instant or null | Set when the final results are published. |
| `serverTime` | instant | The server's current time (`README.md`, section 5). |
| `positions` | list | `id`, `department`, `title`, `quota` (integer), `description`, `requirements`. None is nullable in the published version. |
| `availabilityWindows` | list | `id`, `startTime`, `endTime`. None is nullable in the published version. |

| Status | Answer |
|---|---|
| 200 | The published campaign. |
| 404 | `NOT_FOUND`: no campaign has been published yet (clean-start fixture only). |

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
  "closesOn": "2026-11-20",
  "opensAt": "2026-11-02T00:00:00+07:00",
  "closesAt": "2026-11-21T00:00:00+07:00",
  "closedEarly": false,
  "applicationState": "open",
  "interviewDate": "2026-11-24",
  "publishedAt": "2026-11-01T18:00:00+07:00",
  "scheduleConfirmedAt": null,
  "resultsPublishedAt": null,
  "serverTime": "2026-11-12T09:00:00+07:00",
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
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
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

## `GET /api/campaign/draft`

The Executive's working copy with everything the campaign form needs.

- **Who:** executive.
- **Parameters and body:** none.

| Field | Type | Notes |
|---|---|---|
| `id` | string | |
| `status` | string | `draft` while the campaign has never been published, then `published`. |
| `hasUnpublishedChanges` | boolean | `true` when a published version exists and the working copy differs from it. `false` while `status` is `draft`. |
| `savedAt` | instant or null | The last *Save as Draft* or *Publish Campaign*; `null` while nothing has been saved (clean-start fixture). |
| `publishedAt` | instant or null | The latest publication; `null` while `status` is `draft`. |
| `applicationState` | string | `unpublished`, `upcoming`, `open` or `closed`: the state of the published version. |
| `closesAt` | instant or null | The effective closing instant of the published version; `null` while `status` is `draft`. |
| `closedEarly` | boolean | As in the published campaign. |
| `scheduleConfirmedAt` | instant or null | |
| `serverTime` | instant | The server's current time, as in `GET /api/campaign` (`README.md`, section 5). The campaign form checks the closing date against its date before sending. |
| `locks` | object | Booleans `opensOn`, `closesOn`, `interviewDate`, `availabilityWindows` and `all`: `true` means the field can no longer be changed; `all` means the whole campaign is read-only. |
| `name`, `club`, `description`, `instructions` | string | The working copy; may be `""`. |
| `opensOn`, `closesOn`, `interviewDate` | date or null | The working copy; `null` while not filled in. |
| `positions` | list | The rows of the working copy: `id` (string), `department`, `title`, `description`, `requirements` (strings, may be `""`), `quota` (integer or null), and `applicationCount` (integer): the number of applications for that position. A row with `applicationCount` above 0 cannot be removed. |
| `availabilityWindows` | list | The rows of the working copy: `id` (string), `startTime`, `endTime` (time or null). |

| Status | Answer |
|---|---|
| 200 | The working copy. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

```http
GET /api/campaign/draft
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
      "applicationCount": 3
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.",
      "applicationCount": 1
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy.",
      "applicationCount": 3
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities.",
      "applicationCount": 2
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

An Applicant is turned away:

```http
GET /api/campaign/draft
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (applicant) cannot use this endpoint.", "fields": [], "details": []}
}
```

So is a caller with no token:

```http
GET /api/campaign/draft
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

## `PUT /api/campaign/draft`

*Save as Draft*: stores the working copy. The published version does not change.

- **Who:** executive.
- **Body:** the campaign configuration, checked by the *Save as Draft* column.
- **Checks, in this order:** `401`, `403`, `409 SCHEDULE_CONFIRMED`, `400`, then
  `409 POSITION_HAS_APPLICATIONS` and `409 CAMPAIGN_FIELD_LOCKED`: a draft cannot hold a change
  that could never be published.
- **Effect:** the working copy becomes the body; `savedAt` is set. While `status` is `published`,
  `hasUnpublishedChanges` says whether it now differs from the published version.

| Status | Answer |
|---|---|
| 200 | The working copy, as `GET /api/campaign/draft` answers it. |
| 400 | `VALIDATION_FAILED`: a key is missing, or a value has the wrong type or format, or is too long. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `SCHEDULE_CONFIRMED`; `POSITION_HAS_APPLICATIONS`; `CAMPAIGN_FIELD_LOCKED`. |

The Executive adds a row for a fifth position and saves before filling it in: its texts are
`""` and its quota is `null`.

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
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": null, "department": "Design & Media", "title": "Photographer", "quota": null, "description": "",
      "requirements": ""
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
  "publishedAt": "2026-11-01T18:00:00+07:00",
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
      "applicationCount": 3
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.",
      "applicationCount": 1
    },
    {
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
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
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": null, "description": "",
      "requirements": "", "applicationCount": 0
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

Even a draft refuses a value that is not a date or not a number:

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
  "closesOn": "20/11/2026",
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
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": "two", "description": "",
      "requirements": ""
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
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {"field": "closesOn", "message": "Use the date format YYYY-MM-DD."},
      {
        "field": "positions[4].quota",
        "message": "Enter a whole number, or leave the quota empty while the campaign is a draft."
      }
    ],
    "details": []
  }
}
```

## `POST /api/campaign/publish`

*Publish Campaign*: checks the configuration in the body by the *Publish* column, stores it as
the working copy and makes it the published version. When the answer is not `200` nothing is
stored, so the form keeps what the Executive typed and shows the messages.

- **Who:** executive.
- **Body:** the campaign configuration.
- **Checks, in this order:** `401`, `403`, `409 SCHEDULE_CONFIRMED`, `400`, then
  `409 POSITION_HAS_APPLICATIONS` and `409 CAMPAIGN_FIELD_LOCKED`.
- **Effect:** `status` becomes `published` (the first time: the campaign is created for
  visitors), `publishedAt` and `savedAt` are set, `hasUnpublishedChanges` becomes `false`.
  `closesAt` follows the rules of *The closing instant and the working copy*.

| Status | Answer |
|---|---|
| 200 | The working copy, now with `status` `published` and `hasUnpublishedChanges` `false`. |
| 400 | `VALIDATION_FAILED`: one entry in `fields` per missing or impossible value. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `SCHEDULE_CONFIRMED`; `POSITION_HAS_APPLICATIONS` (`details` names the positions); `CAMPAIGN_FIELD_LOCKED` (`fields` names the fields). |

Publishing with a missing name, a closing date before the opening date and an unfinished row
stays a draft and says what is wrong, field by field:

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "",
  "club": "HCMUS Creative Society (HCS)",
  "description": "Join HCS to build engaging campus communications, creative media and reliable student events. We welcome applicants who want to learn and contribute throughout the semester.",
  "instructions": "Choose one or more positions. Submit a separate application for each position with a PDF CV (maximum 5 MB), a motivation statement (maximum 300 words) and at least three interview availability windows.",
  "opensOn": "2026-11-02",
  "closesOn": "2026-10-30",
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
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 0, "description": "",
      "requirements": ""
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
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_FAILED", "message": "Some fields are not valid.",
    "fields": [
      {"field": "name", "message": "Enter the campaign name."},
      {"field": "closesOn", "message": "The closing date must be on or after the opening date (2026-11-02)."},
      {"field": "positions[4].quota", "message": "The quota must be a whole number from 1 to 50."},
      {"field": "positions[4].description", "message": "Describe the position."},
      {"field": "positions[4].requirements", "message": "Enter the requirements of the position."}
    ],
    "details": []
  }
}
```

Event Coordinator has applications, so it cannot be left out:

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
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 1,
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
    "code": "POSITION_HAS_APPLICATIONS", "message": "A position that already has applications cannot be removed.",
    "fields": [],
    "details": [
      {
        "code": "POSITION_HAS_APPLICATIONS",
        "message": "Event Coordinator has 2 applications and must stay in the campaign.", "ids": ["pos-events"]
      }
    ]
  }
}
```

The interview date is locked since the first application:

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
  "interviewDate": "2026-11-25",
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
      "id": "pos-design", "department": "Design & Media", "title": "Visual Designer", "quota": 2,
      "description": "Design social posts, event banners and accessible visual assets for students.",
      "requirements": "Portfolio with two or three examples; attention to typography and visual hierarchy."
    },
    {
      "id": "pos-events", "department": "Event Operations", "title": "Event Coordinator", "quota": 3,
      "description": "Coordinate event logistics, volunteers, schedules and on-campus materials.",
      "requirements": "Planning skills, reliable communication and experience supporting student activities."
    },
    {
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 1,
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
    "code": "CAMPAIGN_FIELD_LOCKED", "message": "Some fields can no longer be changed.",
    "fields": [
      {
        "field": "interviewDate",
        "message": "The interview date is locked because the campaign has received applications."
      }
    ],
    "details": []
  }
}
```

A valid configuration is published while applications are open: a position is added
(Photographer) and a quota is changed (Visual Designer), both allowed by PO-03.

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
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 1,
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
    {
      "id": "pos-content", "department": "Content & Communications", "title": "Content Writer", "quota": 3,
      "description": "Write clear announcements, member stories and recruitment updates for HCS.",
      "requirements": "Strong Vietnamese writing, editing and teamwork; a writing sample is encouraged.",
      "applicationCount": 3
    },
    {
      "id": "pos-comms", "department": "Content & Communications", "title": "Communications Officer", "quota": 2,
      "description": "Plan and publish HCS announcements across social channels and answer member questions.",
      "requirements": "Clear, friendly writing and reliable follow-up; experience scheduling social posts is a plus.",
      "applicationCount": 1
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
      "id": "pos-5", "department": "Design & Media", "title": "Photographer", "quota": 1,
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

Only the Executive publishes:

```http
POST /api/campaign/publish
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (applicant) cannot use this endpoint.", "fields": [], "details": []}
}
```

## `POST /api/campaign/close-applications`

*Close applications*: closes the application period now, before the planned closing date
(PO-03). The schedule can be confirmed only after applications have closed, so this is the
action that lets the Executive go on to confirmation without waiting for the closing date.

- **Who:** executive.
- **Body:** none.
- **Precondition:** `applicationState` is `open`.
- **Effect:** on the published version, `closesAt` becomes the server's current time, `closesOn`
  the day of that instant, `closedEarly` `true` and `applicationState` `closed`. From that instant
  every new application is refused with `409 CAMPAIGN_CLOSED`. The working copy gets the same
  `closesOn` and `locks.closesOn` `true`; its other fields are not touched (see *The closing
  instant and the working copy*). Applications cannot be reopened.

| Status | Answer |
|---|---|
| 200 | The working copy, with `applicationState` `closed`, `closedEarly` `true` and `locks.closesOn` `true`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `APPLICATIONS_ALREADY_CLOSED` when `applicationState` is `closed`; `CAMPAIGN_NOT_OPEN` when it is `unpublished` or `upcoming`. |

An Interviewer cannot close applications:

```http
POST /api/campaign/close-applications
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (interviewer) cannot use this endpoint.", "fields": [], "details": []}
}
```

The Executive closes applications in `06-schedule.md`, at the point of the flow where the
applications of this run have been received.

## Changes

| Date | Endpoint | What changed | Why |
|---|---|---|---|
| 2026-12-05 | PA4 default seed and acceptance | Recalculate position counts for A09. | Approved P01 findings. |
| 2026-11-30 | all of this file | New sections *Life cycle*, *What can change, and when* and *The closing instant and the working copy*; the configuration table states for each field whether it is nullable; `savedAt` may be `null`. Made during contract review, before the mock and any front-end code. | Review: creation from nothing, the lock rules and the two versions had to be stated field by field. |
| 2026-11-30 | `GET /api/campaign`, `GET /api/campaign/draft` | New field `closedEarly`. | Review: natural and early closing must be told apart. |
| 2026-11-30 | `POST /api/campaign/close-applications` | The effect on the working copy is defined. | Review: unpublished changes must survive a close, and a later publication must not reopen the campaign. |
| 2026-11-30 | `POST /api/campaign/publish` | New publication rule: every availability window holds at least one interview slot of 15 minutes, counted as in `06-schedule.md`; refused with `400` on `availabilityWindows[i].endTime`. Made after the front-end code, at the team's request. | Review of the final build: a campaign could be published with windows too short for any interview; after the first application they were locked and no schedule could be generated. |
| 2026-11-30 | `GET /api/campaign/draft` and every answer with the working copy | New field `serverTime`, as in `GET /api/campaign`. Made after the front-end code, at the team's request. | Review of the final build: the form could not check "not before the server's current date" before sending, also for a campaign that was never published. |
| 2026-11-30 | `POST /api/campaign/publish` (text only) | Two sentences that explain the 15-minute rule reworded: a window without a slot of its own can still share a slot with a window it touches, and a slot does not by itself place an interview. Documentation only: no rule, request, answer or example changed. | Final documentation review: the old wording said more than the rule does. |
| 2026-11-30 | `POST /api/campaign/publish` | Publication rule changed: a campaign is published when at least one slot duration of 15, 20 or 30 minutes gives every window an interview slot of its own (before: 15 minutes had to). Windows that hold a 20- or 30-minute slot of their own but no 15-minute one are now published; three windows of 10 minutes are still refused. New message on `availabilityWindows[i].endTime`. No endpoint, request or answer shape changed. Made after the front-end code, at the team's request. | Third review of the final build: the windows 09:00–09:20, 10:20–10:40 and 11:00–11:20 were refused, although 20 minutes schedules them. |
