# Notifications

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
  "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.", "positionFitScore": 5, "communicationScore": 4, "motivationScore": 5, "recommendation": "pass"}
}
```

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
  "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Good research habits and a calm interview. Needs guidance on shorter formats.", "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null}
}
```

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
  "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.", "positionFitScore": 2, "communicationScore": 3, "motivationScore": 4, "recommendation": "fail"}
}
```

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
  "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null}
}
```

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
  "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.", "positionFitScore": 5, "communicationScore": 4, "motivationScore": 5, "recommendation": "pass"},
  "decision": "pass",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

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
  "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.", "positionFitScore": 2, "communicationScore": 3, "motivationScore": 4, "recommendation": "fail"},
  "decision": "fail",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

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
  "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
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
  "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Good research habits and a calm interview. Needs guidance on shorter formats.", "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
  "decision": "pass",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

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
  "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
  "decision": "fail",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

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
  "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null}
}
```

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
  "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null}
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
  "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
  "decision": "fail",
  "decidedAt": "2026-11-25T09:00:00+07:00"
}
```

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
      "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Clear writing samples and thoughtful answers about editing for a student audience. Ready to start with member stories.", "positionFitScore": 5, "communicationScore": 4, "motivationScore": 5, "recommendation": "pass"},
      "decision": "pass",
      "decidedAt": "2026-11-25T09:00:00+07:00"
    },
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
      "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Friendly and well prepared, but the sample announcements were unclear about dates and places.", "positionFitScore": 2, "communicationScore": 3, "motivationScore": 4, "recommendation": "fail"},
      "decision": "fail",
      "decidedAt": "2026-11-25T09:00:00+07:00"
    },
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
      "outcome": "completed",
      "outcomeNote": "Interview took place; the interviewer has not sent an assessment.",
      "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
      "decision": "pass",
      "decidedAt": "2026-11-25T09:00:00+07:00"
    },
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
      "assessment": {"submittedAt": "2026-11-25T09:00:00+07:00", "comments": "Good research habits and a calm interview. Needs guidance on shorter formats.", "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
      "decision": "pass",
      "decidedAt": "2026-11-25T09:00:00+07:00"
    },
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
      "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
      "decision": "fail",
      "decidedAt": "2026-11-25T09:00:00+07:00"
    },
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
      "assessment": {"submittedAt": null, "comments": null, "positionFitScore": null, "communicationScore": null, "motivationScore": null, "recommendation": null},
      "decision": "fail",
      "decidedAt": "2026-11-25T09:00:00+07:00"
    }
  ],
  "blockers": [],
  "warnings": [
    {
      "code": "MISSING_ASSESSMENTS",
      "message": "1 completed interview has no assessment. Publication is still allowed.",
      "ids": [
        "A03"
      ]
    }
  ]
}
```

## Resource scenarios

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
| 2026-12-05 | PA4 default seed and acceptance | Establish eligible decisions and publish once before reading recipient inboxes. | Approved P01 findings. |
| — | — | No change yet. | — |
