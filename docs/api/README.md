# ClubFlow API contract

**CSC13008 · PA#3 and PA#4 · team 24127295 – 24127431 – 24127455**

This folder specifies the ClubFlow HTTP API. The original PA3 mock implements the PA3 specification at 90ef7ed. The revised examples below target the PA4 default seed and Express server on the same port. The front end in `client/` calls only the endpoints in
the table below, with relative paths (`/api/...`).

Decisions of the ClubFlow product owners are cited as `PO-01` … `PO-14`; `FRONTEND.md`,
section *Product owner decisions*, lists them; the team adds the link to each post there.

Contents of this file: [base path](#1-base-path-and-format) · [who is calling](#2-who-is-calling) ·
[errors](#3-errors) · [status codes](#4-status-codes) · [dates and times](#5-dates-and-times) ·
[requests](#6-requests-required-optional-nullable) · [answers](#7-answers) ·
[endpoints](#8-endpoints) · [fixtures](#9-fixtures) ·
[order of the examples](#10-order-of-the-examples) · [the mock](#11-the-mock-start-up-options-and-modes) ·
[team decisions](#12-decisions-of-the-team) · [not in this contract](#13-not-in-this-contract) ·
[changes](#changes)

## 1. Base path and format

- Base path: **`/api`**. The server listens on port 3001 (`PORT` changes it).
- Requests and answers are JSON in UTF-8 (`Content-Type: application/json`), with three exceptions:
  the application form is sent as `multipart/form-data`, a CV is answered as `application/pdf`,
  and the two exports are answered as `text/csv`.
- Field names are camelCase. Ids are strings and are case-sensitive.
- A request body may contain fields this contract does not list; the server ignores them.

**PA4 server requirements.** Bind request values in SQL and allowlist ordering choices. Require a configured JWT secret at startup and keep actual secrets out of Git. Restrict cross-origin access. Derive role and ownership from verified identity. Accept CVs only up to 5 MiB with PDF magic bytes, store them under generated private filenames, clean up failed writes, and authorize every download. The step clock never controls JWT expiry.

## 2. Who is calling

A request says who is calling with one header:

```text
Authorization: Bearer <token>
```

The token comes from `POST /api/auth/login`. It is the only way to identify the caller: there are
no cookies and a token is never accepted in the URL, so a CV address opened without the header is
refused like any other request (PO-14).

There are three roles. An account has exactly one, and it never changes.

| Role | Value of `role` | What it may do |
|---|---|---|
| Executive | `executive` | Manages the one campaign of the club: configuration, interview setup, CV screening, schedule, final decisions. |
| Applicant | `applicant` | Reads the published campaign, submits applications, reads **their own** applications, CVs and notifications. |
| Interviewer | `interviewer` | Reads the interviews assigned to them in the confirmed schedule and the CVs of those applications, records an assessment. |

In the endpoint table, *public* means the endpoint needs no token. Every other endpoint answers
`401` without a valid token and `403` to a role that is not listed for it. Where a role is listed
with *owner* or *assigned*, the same role asking for somebody else's record also gets `403`.

Internal screening notes, assessments and recommendations never appear in an answer to an
Applicant; internal screening notes never appear in an answer to an Interviewer (PO-10).

## 3. Errors

Every error, on every endpoint and in every mock mode, has this one shape:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Some fields are not valid.",
    "fields": [
      { "field": "positions[4].quota", "message": "The quota must be a whole number from 1 to 50." }
    ],
    "details": []
  }
}
```

| Field | Type | Meaning |
|---|---|---|
| `error.code` | string | Stable machine-readable code from the table below. The front end branches on it. |
| `error.message` | string | One English sentence that is safe to show to the user. |
| `error.fields` | list | One entry per rejected input: `field` (see [Validation](#6-requests-required-optional-nullable)) and `message`. At most one entry per field. `[]` when the error is not about inputs. |
| `error.details` | list | The records that cause a refusal, as *issues*: `code`, `message`, `ids` (list of strings, may be empty). `[]` when there is nothing to name. |

All four fields are always present. An *issue* (`code`, `message`, `ids`) is the same object
wherever it appears: in `error.details`, in the `blockers` of the schedule and in the `blockers`
and `warnings` of the results.

| `error.code` | Status | When |
|---|---|---|
| `VALIDATION_FAILED` | 400 | A body field, a multipart part or a query parameter is missing or not valid; `fields` says which. |
| `INVALID_CREDENTIALS` | 401 | Sign-in with an unknown e-mail or a wrong password. |
| `UNAUTHENTICATED` | 401 | The `Authorization` header is missing or its token is not valid. |
| `FORBIDDEN` | 403 | The role may not call this endpoint, or the record belongs to someone else. |
| `NOT_FOUND` | 404 | The path or the record does not exist. |
| `CAMPAIGN_FIELD_LOCKED` | 409 | A campaign field that is locked was changed; `fields` names it. |
| `POSITION_HAS_APPLICATIONS` | 409 | A position with applications was left out of the campaign; `details` names it. |
| `APPLICATIONS_ALREADY_CLOSED` | 409 | Applications are closed already. |
| `CAMPAIGN_NOT_OPEN` | 409 | An application was sent, or closing was asked, while no campaign is published or before the opening instant. |
| `CAMPAIGN_CLOSED` | 409 | An application was sent at or after the closing instant. |
| `DUPLICATE_APPLICATION` | 409 | The applicant already has an application for this position; `details` gives its id. |
| `NO_SHORTLISTED_APPLICATIONS` | 409 | A draft was requested while no application is shortlisted. |
| `SCHEDULE_NOT_GENERATED` | 409 | The draft was edited before any draft was generated. |
| `CONFIRMATION_BLOCKED` | 409 | The schedule cannot be confirmed; `details` lists the blockers. |
| `SCHEDULE_CONFIRMED` | 409 | The schedule is confirmed: campaign, setup, applications and schedule are read-only. |
| `SCHEDULE_NOT_CONFIRMED` | 409 | A final decision was sent before the schedule was confirmed. |
| `INTERVIEW_NOT_FINISHED` | 409 | An assessment or an outcome was sent before the end of the interview. |
| `ASSESSMENT_EXISTS` | 409 | The interview already has its one assessment. |
| `APPLICANT_ABSENT` | 409 | An assessment was sent for an interview recorded as a no-show. |
| `NOT_SHORTLISTED` | 409 | A final decision was sent for an application that was not shortlisted. |
| `PUBLICATION_BLOCKED` | 409 | The final results cannot be published; `details` lists the blockers. |
| `RESULTS_PUBLISHED` | 409 | The final results are published: assessments, outcomes and decisions are read-only. |
| `INTERNAL_ERROR` | 500 | The server failed. The mock answers this to every request except sign-in in `error` mode. |

## 4. Status codes

| Status | Used for |
|---|---|
| 200 | A read, or a change to something that exists. The answer is the current state of the resource. |
| 201 | A new application or a new assessment. The answer is the created resource. |
| 400 | The request is malformed or a value is not valid. Nothing was changed. |
| 401 | Nobody is signed in, or sign-in failed. |
| 403 | The caller is signed in but may not do this. |
| 404 | No such path or record. |
| 409 | The request is well-formed but the current state does not allow it. Nothing was changed. |
| 500 | Server error. |

No other status code is used. Unless an endpoint says otherwise, the checks run in this order and
the first that fails decides the answer: `401` → `403` (role) → `404` → `403` (owner or assigned)
→ `409` → `400`.

## 5. Dates and times

ClubFlow runs on Vietnam time, UTC+7, with no daylight saving (PO-02). Every instant in the API
carries the `+07:00` offset. Three formats are used, each for one kind of value:

| Kind | Format | Example | Used for |
|---|---|---|---|
| Instant | ISO 8601 with seconds and the `+07:00` offset | `2026-11-21T00:00:00+07:00` | Fields ending in `At`, and `serverTime`. |
| Calendar date | `YYYY-MM-DD` | `2026-11-24` | Fields ending in `On`, `interviewDate`, `date`. |
| Time of day | `HH:mm`, 24-hour | `09:20` | Fields ending in `Time`, `windowStart`, `windowEnd`: a time on the interview date of the campaign. |

A span of time is always a start and an end; the start belongs to it and the end does not. Two
spans overlap when each starts before the other ends, so `09:00`–`09:20` and `09:20`–`09:40` do
not overlap.

### 5.1 Business time

Every rule that depends on time reads one value, *now*, from the server's clock. There are four
such rules and no other:

1. the application period: `applicationState`, and whether an application is accepted;
2. the check that a new `closesOn` is not in the past when a campaign is published;
3. the check that an interview has ended before an assessment or an outcome is recorded
   (`07-interviews.md`);
4. the value written into every field ending in `At`.

The rules are the same wherever the clock comes from. No rule changes the clock, and no business
action depends on which clock is in use.

### 5.2 The application period

| Case | `closesAt` | `closesOn` | `closedEarly` |
|---|---|---|---|
| **Natural closing.** The Executive enters dates only. | 00:00 on the day **after** `closesOn`, so the whole closing day is open (PO-02). | The date entered. | `false` |
| **Early closing.** The Executive uses *Close applications* (PO-03). | The instant of that action. The end-of-day rule does **not** apply. | The day of that instant. | `true` |

- Applications are accepted from `opensAt` (00:00 on `opensOn`) and refused from `closesAt`: an
  application at exactly `closesAt` is refused.
- `closesAt` is the one effective closing instant. The application endpoint, `applicationState`,
  the locks of the campaign and the confirmation of the schedule all read it; nothing recomputes
  the closing from `closesOn` on its own.
- A screen shows `closesAt`, never a closing time it worked out from `closesOn`.
- Once `applicationState` is `closed` it stays closed: `closesOn` is locked, and publishing the
  working copy later does not touch `closesAt` or `closedEarly` (`02-campaign.md`).

### 5.3 Where the time comes from

| Environment | Clock |
|---|---|
| **PA#3 mock** | A deterministic **demo clock**, so that the November 2026 story works on any day. It starts at `DEMO_NOW`, by default `2026-11-12T09:00:00+07:00`, and does not tick. |
| **PA#4 server in production** | The real clock, read as Vietnam time. |
| **PA#4 server under test** | Use the configured step clock and the revised PA4 default seed for each independent resource run. |

In PA4, DEMO_NOW selects demo mode, with DEMO_CLOCK=step (default) or fixed. Persist the demo instant in PostgreSQL; a normal restart resumes it. Without DEMO_NOW use real time. JWT issuance and expiry always use real time.

**One test-environment behaviour.** With the demo clock, confirming the schedule sets the clock
forward to 09:00 on the day after the interview date (`2026-11-25T09:00:00+07:00` in the sample
story), so that assessments and final results can be recorded without waiting for the real date.
This belongs to the demo clock, not to ClubFlow:

- it is not a business rule, and a production server does nothing to its clock when a schedule
  is confirmed;
- the clock only moves forward: if it is already later, it stays where it is;
- `confirmedAt` is written before the step, so it keeps the earlier instant;
- `DEMO_CLOCK=fixed` switches the step off; the clock then stays at `DEMO_NOW`.

The server reads the time through one function. PA#4 keeps that as a small module with two
implementations, the real clock and the demo clock, and picks one from its configuration (the
demo clock when `DEMO_NOW` is set). Neither the routes nor the front end know which one is in use.

### 5.4 What the front end uses

The current value of the clock is `serverTime` in `GET /api/campaign` and in the working copy
(`GET /api/campaign/draft`). The front end never compares a date with the browser's clock:
whether applications are open is `applicationState`, whether an interview has ended is
`finished`, and both come from the server.

## 6. Requests: required, optional, nullable

Two separate questions are answered for every request field, in two columns of its table:

| Word | Meaning |
|---|---|
| **Required** | The key must be present in the request. |
| **Optional** | The key may be left out. The endpoint says what leaving it out means. |
| **Nullable** | The value may be `null`. |
| **Not nullable** | The value must not be `null`. |

A field can be required and nullable: the key must be there, and `null` is one of its values
(`rows[].startTime` of a schedule row that takes the interview away, a date of an unfinished
campaign draft).

**Left out, `null` and `""` are three different things.**

| Sent | Meaning |
|---|---|
| Key left out | Only for optional fields. In a `PATCH`: this field does not change. In a `POST` or `PUT`: the field is `null`. For a required field: `400`. |
| `null` | Only for nullable fields: there is no value. For a field that is not nullable: `400`. |
| `""` (or only spaces) | A text with nothing in it. Accepted where the table says *may be empty*; `400` for a text that must have content. For a nullable text an empty text is stored as `null`. |

- A `PUT` replaces the whole resource and a `POST` creates one: an optional key that is left out
  is `null`, it is not kept from before. A `PATCH` changes only the keys that are sent.
- A query parameter cannot be `null`. Leaving it out, or sending it empty (`status=`), means its
  default.
- A multipart part cannot be `null` either: it is there or it is not. An empty text part is `""`.

**Validation.**

- A `400` names every rejected input in `error.fields`, in the order of the endpoint's field
  table, with one message each.
- `field` is the name of the body field. A field inside an object is written with a dot, and an
  item of a list with its position, counted from 0, in the order it was sent:
  `positions[4].quota`, `interviewers[1].availability[0].endTime`, `rows[0].startTime`.
- For a query parameter `field` is the parameter's name (`page`); for a multipart part it is the
  part's name (`cv`). `body` means the body as a whole cannot be read (not JSON, not multipart).
- Text is trimmed before it is checked and stored. Lengths are counted in characters after
  trimming.
- A request that fails is never applied in part: after a `400` or a `409` nothing has changed.

## 7. Answers

- Every key of a documented answer is always present; none is ever left out. A value that does
  not exist yet is `null`.
- In the answer tables a type written "… or null" is nullable. Every other field is never `null`.
  A text that is not nullable may be `""`.
- A nested object is never `null`: when a part does not exist yet (no interview, no assessment,
  no result) the object is there and its fields are `null`.
- A list is never `null`; an empty list is `[]`. A collection is answered as an object with an
  `items` list, never as a bare list.
- Numbers shown as totals come from the API as lists, never as loose numbers: `stats` in the
  application list, and the rows themselves in the schedule. A screen counts what the API returned.

## 8. Endpoints

| Method | Path | Roles | Described in |
|---|---|---|---|
| POST | `/api/auth/login` | public | [01-auth.md](01-auth.md) |
| GET | `/api/auth/me` | executive, applicant, interviewer | [01-auth.md](01-auth.md) |
| GET | `/api/campaign` | public | [02-campaign.md](02-campaign.md) |
| GET | `/api/campaign/draft` | executive | [02-campaign.md](02-campaign.md) |
| PUT | `/api/campaign/draft` | executive | [02-campaign.md](02-campaign.md) |
| POST | `/api/campaign/publish` | executive | [02-campaign.md](02-campaign.md) |
| POST | `/api/campaign/close-applications` | executive | [02-campaign.md](02-campaign.md) |
| GET | `/api/interview-setup` | executive | [03-interview-setup.md](03-interview-setup.md) |
| PUT | `/api/interview-setup` | executive | [03-interview-setup.md](03-interview-setup.md) |
| GET | `/api/my/applications` | applicant | [04-applications.md](04-applications.md) |
| POST | `/api/my/applications` | applicant | [04-applications.md](04-applications.md) |
| GET | `/api/my/applications/:id` | applicant (owner) | [04-applications.md](04-applications.md) |
| GET | `/api/applications/:id/cv` | executive, applicant (owner), interviewer (assigned) | [04-applications.md](04-applications.md) |
| GET | `/api/applications` | executive | [05-screening.md](05-screening.md) |
| GET | `/api/applications/:id` | executive | [05-screening.md](05-screening.md) |
| PATCH | `/api/applications/:id` | executive | [05-screening.md](05-screening.md) |
| GET | `/api/exports/applications` | executive | [05-screening.md](05-screening.md) |
| GET | `/api/schedule` | executive | [06-schedule.md](06-schedule.md) |
| POST | `/api/schedule/generate` | executive | [06-schedule.md](06-schedule.md) |
| POST | `/api/schedule/draft/check` | executive | [06-schedule.md](06-schedule.md) |
| PUT | `/api/schedule/draft` | executive | [06-schedule.md](06-schedule.md) |
| POST | `/api/schedule/confirm` | executive | [06-schedule.md](06-schedule.md) |
| GET | `/api/exports/schedule` | executive | [06-schedule.md](06-schedule.md) |
| GET | `/api/interviews` | interviewer | [07-interviews.md](07-interviews.md) |
| GET | `/api/interviews/:applicationId` | interviewer (assigned) | [07-interviews.md](07-interviews.md) |
| POST | `/api/interviews/:applicationId/assessment` | interviewer (assigned) | [07-interviews.md](07-interviews.md) |
| PUT | `/api/interviews/:applicationId/outcome` | interviewer (assigned), executive | [07-interviews.md](07-interviews.md) |
| GET | `/api/results` | executive | [08-results.md](08-results.md) |
| PUT | `/api/results/:applicationId` | executive | [08-results.md](08-results.md) |
| POST | `/api/results/publish` | executive | [08-results.md](08-results.md) |
| GET | `/api/notifications` | executive, applicant, interviewer | [09-notifications.md](09-notifications.md) |

Any other path under `/api` answers `404 NOT_FOUND`.

`contract-check` reads this table: keep one endpoint per row, with the method and the path each
alone in a cell, and do not write a method and a path together in any other table of this file.

## 9. Fixtures

For PA4 marking, seed PostgreSQL and start the Express server. Section 9.1 defines the default PA4 data. Each resource file starts from a fresh seed. The continuous C1–C11 browser walkthrough uses one campaign from start to finish. Restarting Express resumes the stored campaign and demo time.

For historical PA3 frontend checks, `node mock/server.mjs` loads the eight-application in-memory fixture. `MOCK_FIXTURE=clean node mock/server.mjs` loads the empty campaign described in section 9.2. Both fixtures are selected at mock startup.

### 9.1 The default fixture

A fresh seed begins in the middle of the recruitment campaign. The examples of this contract
use this PA4 default seed. The archived PA3 mock retains its original eight applications.

**Club and campaign.** One club, HCMUS Creative Society (HCS), and one campaign,
`camp-2026-autumn`, *HCS Recruitment 2026 — Autumn Intake*: published on 1 November 2026,
applications open from 2 to 20 November 2026, interviews on 24 November 2026. At the demo time,
12 November 2026 09:00, applications are open.

| Position id | Department | Title | Quota |
|---|---|---|---|
| `pos-content` | Content & Communications | Content Writer | 3 |
| `pos-comms` | Content & Communications | Communications Officer | 2 |
| `pos-design` | Design & Media | Visual Designer | 2 |
| `pos-events` | Event Operations | Event Coordinator | 3 |

Availability windows offered to applicants on the interview date: `win-1` 09:00–10:00, `win-2`
10:00–11:00, `win-3` 11:00–12:00, `win-4` 14:00–15:00, `win-5` 15:00–16:00.

**Accounts.** The accounts that can sign in are in `FRONTEND.md`, *Demo accounts*. The user ids
are `u-exec`, `u-studenta`, `u-studentb`, `u-int-comms`, `u-int-content`, `u-int-design`, and PA4-only `u-studentempty`. No
person is both an applicant and an interviewer.

**Applications.** Nine applications from eight students. Student A (`u-studenta`, Nguyễn Trần
Bảo Anh) has two, A01 and A02, which are separate records in every step. Student B owns A09 for Visual Designer.

| Id | Applicant | Position | Submitted | CV screening | Windows chosen |
|---|---|---|---|---|---|
| A01 | Nguyễn Trần Bảo Anh | Content Writer | 2026-11-05 09:15 | submitted | win-1, win-2, win-3 |
| A02 | Nguyễn Trần Bảo Anh | Communications Officer | 2026-11-06 14:30 | submitted | win-1, win-2, win-3 |
| A03 | Võ Trần Minh Khánh Ngọc | Visual Designer | 2026-11-07 10:05 | shortlisted | win-1, win-2, win-4 |
| A04 | Lê Hoàng Gia Bảo | Content Writer | 2026-11-07 16:40 | shortlisted | win-2, win-3, win-4 |
| A05 | Phạm Thùy Minh Trang | Visual Designer | 2026-11-08 08:20 | shortlisted | win-1, win-2, win-3 |
| A06 | Trần Đình Khánh | Event Coordinator | 2026-11-08 19:45 | shortlisted | win-3, win-4, win-5 |
| A07 | Đặng Nhật Huy | Content Writer | 2026-11-09 11:10 | rejected | win-1, win-2, win-3 |
| A08 | Nguyễn Hoàng Thảo My Phương Anh | Event Coordinator | 2026-11-10 21:30 | rejected | win-2, win-3, win-4, win-5 |
| A09 | Huỳnh Lê Minh Quân | Visual Designer | 2026-11-11 10:00 | submitted | win-1, win-2, win-3 |

New applications receive A10, A11, and so on. Each of the nine applications has a
one-page sample CV in PDF whose content agrees with its id, applicant and position.

A09 uses student ID S241507, Mathematics and Computer Science, studentb@clubflow.test, phone 0901234502. Motivation: “I want to design posters for the club recruitment campaign.” The PA4 seed must provide a valid, readable one-page synthetic PDF named A09-CV.pdf, exactly 1390 bytes long. Verify that its displayed application, applicant and position match A09, Student B and Visual Designer, and that the stored and downloaded bytes match the filename and size metadata. A01 starts with this exact executive-only note: `Executive review only — A01 indigo folder 47.` Only the authorized executive screening detail and update responses include it. All other projections, exports and errors exclude it. The empty-account fixture (u-studentempty, S249999, Demo Empty Applicant, Mathematics and Computer Science, phone 0900000099) owns no applications.

**Interview setup.** Slots of 20 minutes. Rooms in the list: `room-a101` (A101), `room-a103`
(A103), `room-b203` (B203), `room-c305` (C305); A101 and B203 are selected.

| Interviewer | Positions | Available on the interview date |
|---|---|---|
| `u-int-comms`, Trương Mỹ Duyên | Communications Officer and Event Coordinator | 09:00–11:00 and 15:00–16:00 |
| `u-int-content`, Phạm Quang Huy | Content Writer | 09:00–11:00 |
| `u-int-design`, Vũ Thanh Trúc | Visual Designer | 09:00–10:00 and 14:00–15:00 |

**Saved draft schedule.** The Executive generated a draft on 11 November for the time window
09:00–12:00 and then moved A05 by hand. The draft therefore starts with every kind of row:

| Application | Slot | Interviewer | Room | Status |
|---|---|---|---|---|
| A03 | 09:00–09:20 | Vũ Thanh Trúc | A101 | conflict: the interviewer is also booked for A05 |
| A04 | 10:00–10:20 | Phạm Quang Huy | A101 | proposed |
| A05 | 09:00–09:20 | Vũ Thanh Trúc | B203 | conflict: the interviewer is also booked for A03 |
| A06 | none | none | none | unassigned: between 09:00 and 12:00 no slot suits both the applicant and the interviewer |

The schedule is not confirmed, no assessment or final decision exists, the results are not
published and there is no notification.

### 9.2 Historical PA3 clean-start fixture

No campaign has been published, there is no application and no schedule. The Executive creates
the campaign with the same endpoints, in the same order as in the default fixture: *Save as
Draft*, *Preview Campaign*, *Publish Campaign*. Nothing is locked until the first application
arrives.

| Endpoint | First answer in this fixture |
|---|---|
| Published campaign | `404 NOT_FOUND`, until the first publication. |
| Working copy | `200`: an empty working copy with `status` `draft` (`02-campaign.md` shows it). |
| Interview setup | `200`: `interviewDate` `null`, slots of 20 minutes, no room selected, every interviewer with no position and no availability. |
| Application lists (Applicant and Executive) | `200` with no items; the five `stats` entries are there with `count` 0. |
| Submitting an application | `409 CAMPAIGN_NOT_OPEN`, until a campaign is published and open. |
| Schedule | `200`: `state` `none`, no rows, the blockers `APPLICATIONS_OPEN` and `NO_SHORTLISTED_APPLICATIONS`. |
| Interviews, results, notifications | `200` with no items; the results carry the blocker `SCHEDULE_NOT_CONFIRMED`. |

From there every rule of this contract applies unchanged, including the locks from the first
application on. The demo clock is the same (`DEMO_NOW`): for the new campaign to accept
applications at once, its `opensOn` is on or before the server's date in `serverTime`, and its
`closesOn` on or after it.

## 10. Order of the examples

Run each resource on its own default fresh seed with the deterministic step clock. Stop, seed and restart between files. From the repository root run the original checker with `--only <filename.md>`. Execute the listed HTTP prerequisites and scenarios in order; the checker sends both. The README endpoint table is the inventory. The continuous checker run is diagnostic: duplicate applications, frozen campaign writes, repeated confirmation and repeated publication can legitimately be refused when setup is repeated on shared state. The separate C1–C11 browser acceptance walk uses one continuous campaign.

PA4 requires a consistent campaign-level transaction boundary for confirmation and competing writes. Draft conflicts can be stored. Confirmation recomputes blockers under lock. Publication atomically records the timestamp and notifications once. The team retains the PO-10 interpretation that a screening decision is immediately visible per application; saving a private note alone has no publication effect. PO-09 requires campaign-wide publication after all required decisions and outcomes. Until then applicant final-result fields stay null.

In an example, `{{token:<name>}}` is the token of the demo account `<name>`, and
`{{file:<name>:<size>}}` is a file that `contract-check` generates.

## 11. The mock: start-up options and modes

These options describe the historical PA3 mock only. PA4 marking exercises Express with PostgreSQL and the fresh-file procedure in section 10. The separate PA3 mock reads these variables at startup:

| Variable | Default | Values |
|---|---|---|
| `PORT` | `3001` | The port. |
| `MOCK_MODE` | `normal` | `normal`, `slow`, `error`, `empty`: see below. |
| `MOCK_FIXTURE` | `default` | `default` or `clean`: section 9. |
| `DEMO_NOW` | `2026-11-12T09:00:00+07:00` | The instant the demo clock starts at: section 5.3. |
| `DEMO_CLOCK` | `step` | `step`: the clock moves forward when the schedule is confirmed. `fixed`: it never moves. |

| Mode | Behaviour |
|---|---|
| `normal` | Answers using the PA3 contract and fixture after about 150 ms. |
| `slow` | The same answers after about 2 seconds. |
| `error` | Every request except sign-in is answered `500` with `INTERNAL_ERROR` in the error shape of section 3. Nothing is changed. |
| `empty` | Every list in a successful JSON answer is `[]`, including a list inside an object. Single objects still answer: the campaign, an application, the signed-in user. |

In `empty` mode the totals disappear with the lists (`stats` is `[]`, the schedule has no rows),
and `pagination.totalItems` and `pagination.totalPages` are `0`, so a screen that counts what the
API returned shows 0 and its empty message. Error answers are not emptied. A CSV export answers
its header line only.

Tokens are fixed (`token-<user id>`) and the same in every mode and fixture, so a token keeps
working after the mock is restarted. A `500` or a lost connection therefore never means the
session is gone: `01-auth.md` says what the front end does with each kind of failure.

## 12. Decisions of the team

These rules are choices of the team where the brief and the product owners leave room. They are
not confirmed product-owner requirements; the ones marked *open* are to be confirmed with the
product owners (`FRONTEND.md` keeps the list).

| Decision | Where | Status |
|---|---|---|
| *Shortlist Candidate* and *Reject* record the screening decision and show it to the applicant at once; there is no separate step that publishes screening results. | `04-applications.md`, `05-screening.md` | approved team interpretation of PO-10 |
| The campaign has a published version and an Executive working copy. | `02-campaign.md` | team decision |
| *Close applications* rewrites `closesOn` to the day of the close; applications are never reopened. | `02-campaign.md` | team decision |
| Saved but unpublished campaign changes block the confirmation of the schedule. | `06-schedule.md` | team decision |
| An assignment that breaks availability or qualification is refused; one that only overlaps another is saved as `conflict`. | `06-schedule.md` | team decision |
| At least one slot duration (15, 20 or 30 minutes) gives every published availability window an interview slot of its own, so that no window is published that could never hold an interview. | `02-campaign.md` | team decision |
| Generating a draft replaces assignments made by hand. Changing the slot duration clears the draft. | `03-interview-setup.md`, `06-schedule.md` | team decision |
| An interview has an outcome (`pending`, `completed`, `no_show`) next to its optional assessment. | `07-interviews.md` | team decision (shape of PO-08 and PO-11) |
| The demo clock, its step at confirmation, and the two fixtures. | sections 5.3, 9, 11 | test environment, not a product rule |
| Client-side sign-out; fixed tokens only in the historical PA3 mock. | `01-auth.md` | team decision |

## 13. Not in this contract

- **Sign-out** is not an endpoint. The front end discards the session on sign-out. PA4 rejects expired, unsigned, altered or incorrectly signed tokens.
- **A separate publication of CV screening results.** See section 12.
- **Editing or withdrawing a submitted application**, and **editing a submitted assessment**,
  are optional (PO-12) and are left out of this milestone.
- **E-mail** of any kind (PO-13). Notifications exist in the app only.
- **Registration, password recovery, several clubs or several campaigns, creating rooms**: outside
  the scope of the brief.

## Changes

From the first commit of front-end code that calls an endpoint, every change to `docs/api/` or
`mock/` gets a line: here when it concerns the whole API, otherwise in the *Changes* section of
the file of its endpoint. The lines below were made earlier, during the team's review of the
contract, before the mock and before any front-end code existed.

| Date | What changed | Why |
|---|---|---|
| 2026-12-05 | Added A09, private A01 note, empty account, real-time JWT expiry and independent-file procedure. | Approved PA4 P01 decisions. |
| 2026-11-30 | Section 5 rewritten: business time, natural and early closing, the demo clock as a test-environment clock. New field `closedEarly`; new error `INTERVIEW_NOT_FINISHED`. | Review: the clock step is not a product rule, and an interview must have ended before it is assessed. |
| 2026-11-30 | Section 6 rewritten: *required* now means the key is present; *nullable* is a separate property; left out, `null` and `""` are told apart. Every request table has both columns. | Review: several required keys take `null`. |
| 2026-11-30 | Section 9 now describes two fixtures; section 11 lists the start-up options `MOCK_FIXTURE`, `DEMO_NOW`, `DEMO_CLOCK`. | Review: creating a campaign from nothing must be possible without changing the marked configuration. |
| 2026-11-30 | New confirmation blocker `UNPUBLISHED_CAMPAIGN_CHANGES`; section 12 lists the team's decisions. | Review: working copy and published version must not drift apart silently. |

Since the first commit of front-end code:

| Date | What changed | Why |
|---|---|---|
| 2026-11-30 | Section 3, row `error.fields`: the link to section 6 pointed at `#6-validation`, which is not an anchor of this file; it now points at `#6-requests-required-optional-nullable`. Documentation only: no endpoint, request, answer, rule or example changed. | The link led nowhere. |
| 2026-11-30 | Section 5.4: `serverTime` is also in the working copy (`02-campaign.md`). Section 12: new team decision, every published window holds a 15-minute slot (`02-campaign.md`). Made after the front-end code, at the team's request. | Review of the final build: the closing date could not be checked before sending, and windows too short for any interview could be published and then locked. |
| 2026-11-30 | Section 12, the team decision on 15-minute slots: "so that a campaign can always be scheduled" replaced by what the rule ensures, a slot of its own in every window. Documentation only: no rule, request, answer or example changed. | Final documentation review: a slot in every window does not by itself mean that every application is placed. |
| 2026-11-30 | Section 12, the team decision on slots: every window needs a slot of its own with one duration of 15, 20 or 30 minutes, the same for all the windows, instead of 15 minutes (`02-campaign.md`). Made after the front-end code, at the team's request. | Third review of the final build: windows of 20 minutes off the 15-minute grid were refused, although 20 minutes schedules them. |
