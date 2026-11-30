# Interview setup

Step C4. The Executive's internal preparation for the interview date: which interviewer interviews
for which positions, when each interviewer is available, which rooms are used, and how long a slot
is. None of it is shown to applicants.

The interview date and the windows offered to applicants are part of the campaign
(`02-campaign.md`); `interviewDate` is repeated here for display only.

Interviewer accounts and rooms exist in advance, in both fixtures. This endpoint assigns and
selects them; it does not create them.

## One slot duration

A campaign has exactly one interview slot duration, `slotMinutes`: 15, 20 or 30 minutes. It is
stored once. `slotMinutes` here and `parameters.slotMinutes` of the schedule (`06-schedule.md`)
are that one value and are always equal. It can be written from two places, with one result:

| Written by | What happens |
|---|---|
| `PUT /api/interview-setup`, with a value that differs from the current one | The duration changes. The `slots` of the schedule are cut again with the new duration, and **every assignment of the draft is cleared**: each row becomes `unassigned` with its reason, the counts and the confirmation blockers follow, and `savedAt` of the schedule is set. Nothing is regenerated: the Executive generates again or assigns by hand. |
| `POST /api/schedule/generate`, with any value | The duration becomes that value and the whole draft is generated with it. This endpoint shows the new value from then on. |
| Either, once the schedule is confirmed | Refused with `409 SCHEDULE_CONFIRMED`: a confirmed schedule keeps its duration. |

Assignments are cleared rather than kept, because an interview of another length occupies
another span and may overlap what it did not overlap before.

The duration cuts the interview date into slots. It never changes the **availability windows**
of the campaign: those are what applicants chose from, they are locked from the first
application (`02-campaign.md`), and they stay the same whatever the slot duration is.

## The setup object

| Field | Type | Notes |
|---|---|---|
| `interviewDate` | date or null | From the published campaign; `null` while no campaign is published. Read-only here. |
| `slotMinutes` | integer | `15`, `20` or `30`: the one slot duration of the campaign. |
| `locked` | boolean | `true` once the schedule is confirmed: the setup is read-only. |
| `rooms` | list | Every room of the list, ordered by `id`: `id`, `name`, `selected` (boolean: used for this campaign). |
| `interviewers` | list | Every interviewer account, ordered by `id`. |
| `interviewers[].id`, `.fullName`, `.email` | string | The interviewer's account. |
| `interviewers[].positionIds` | list of strings | The positions this person interviews for. May be `[]`; may hold several. |
| `interviewers[].availability` | list | Spans of the interview date, each `startTime` and `endTime` (times, never `null`), ordered by `startTime`. May be `[]`. |

## `GET /api/interview-setup`

- **Who:** executive.
- **Parameters and body:** none.

| Status | Answer |
|---|---|
| 200 | The setup object. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |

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
    {"id": "room-a103", "name": "A103", "selected": false},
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
      "positionIds": ["pos-content"], "availability": [{"startTime": "09:00", "endTime": "11:00"}]
    },
    {
      "id": "u-int-design", "fullName": "Vũ Thanh Trúc", "email": "int-design@clubflow.test",
      "positionIds": ["pos-design"],
      "availability": [{"startTime": "09:00", "endTime": "10:00"}, {"startTime": "14:00", "endTime": "15:00"}]
    }
  ]
}
```

An Interviewer does not see the setup:

```http
GET /api/interview-setup
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json

{
  "error": {"code": "FORBIDDEN", "message": "Your role (interviewer) cannot use this endpoint.", "fields": [], "details": []}
}
```

## `PUT /api/interview-setup`

Stores the whole setup.

- **Who:** executive.
- **Body:**

| Field | Type | Required | Nullable | Limits |
|---|---|---|---|---|
| `slotMinutes` | integer | yes | no | `15`, `20` or `30`. |
| `roomIds` | list of strings | yes | no | At least one. Each an `id` of the room list, no repeats. These become the selected rooms. |
| `interviewers` | list | yes | no | Every interviewer of the setup object exactly once, by `id`. |
| `interviewers[].id` | string | yes | no | An interviewer account. |
| `interviewers[].positionIds` | list of strings | yes | no | Ids of positions of the published campaign, no repeats. May be `[]`. |
| `interviewers[].availability` | list | yes | no | At most 8 spans. May be `[]`. |
| `interviewers[].availability[].startTime` | time | yes | no | |
| `interviewers[].availability[].endTime` | time | yes | no | Later than `startTime`. The spans of one interviewer must not overlap. |

- **Effect on a draft schedule.**
  - `slotMinutes` changed: every assignment is cleared, as described in *One slot duration*.
  - `slotMinutes` unchanged: each stored assignment is checked against the new setup. An
    assignment that no longer fits (its room is no longer selected, its interviewer no longer
    has the position or is no longer available for that slot) is cleared, and its row becomes
    `unassigned`. The others stay.
  - In both cases the rows, their statuses and the blockers of `GET /api/schedule` are worked out
    from what is left, so they are consistent at once.

| Status | Answer |
|---|---|
| 200 | The setup object. |
| 400 | `VALIDATION_FAILED`. |
| 401, 403 | `UNAUTHENTICATED`, `FORBIDDEN`. |
| 409 | `SCHEDULE_CONFIRMED`. |

A setup that is refused, with a message for each field, including fields inside the rows:

```http
PUT /api/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "slotMinutes": 25,
  "roomIds": ["room-a101", "room-z999"],
  "interviewers": [
    {
      "id": "u-int-comms", "positionIds": ["pos-comms", "pos-events"],
      "availability": [{"startTime": "09:00", "endTime": "11:00"}, {"startTime": "15:00", "endTime": "16:00"}]
    },
    {
      "id": "u-int-content", "positionIds": ["pos-content"],
      "availability": [{"startTime": "11:00", "endTime": "09:00"}]
    },
    {
      "id": "u-int-design", "positionIds": ["pos-design", "pos-unknown"],
      "availability": [{"startTime": "09:00", "endTime": "10:00"}, {"startTime": "14:00", "endTime": "15:00"}]
    }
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
      {"field": "slotMinutes", "message": "Choose 15, 20 or 30 minutes."},
      {"field": "roomIds[1]", "message": "room-z999 is not in the room list."},
      {
        "field": "interviewers[1].availability[0].endTime",
        "message": "The end time must be later than the start time (11:00)."
      },
      {"field": "interviewers[2].positionIds[1]", "message": "pos-unknown is not a position of the campaign."}
    ],
    "details": []
  }
}
```

The Executive selects room A103 as well and extends Phạm Quang Huy's availability to 12:00:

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

Trương Mỹ Duyên keeps her two positions: one interviewer may interview for several. The slot
duration is unchanged here, and every assignment of the saved draft still fits, so the draft is
not touched. Changing the duration, and what that does to the draft, is shown in
`06-schedule.md`.

## Changes

| Date | Endpoint | What changed | Why |
|---|---|---|---|
| 2026-11-30 | `PUT /api/interview-setup` | New section *One slot duration*: what a change of `slotMinutes` does to the draft, from this endpoint and from generation. The request table says which fields are nullable; `interviewDate` may be `null`. Made during contract review, before the mock and any front-end code. | Review: one duration for the whole campaign, synchronised everywhere. |
