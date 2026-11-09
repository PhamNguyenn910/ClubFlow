"""Check links, labels, and sample data coherence for ClubFlow PA#2.

Run from the repository root: python3 tools/check_consistency.py
This is NOT a substitute for the official W3C Nu validator or browser tests.
"""
from collections import Counter
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
import re

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("index.html", "review.html", "schedule.html")

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.links = []
        self.labels = set()
        self.fields = []
        self.h1 = 0
        self.duplicate_ids = []

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if "id" in d:
            if d["id"] in self.ids:
                self.duplicate_ids.append(d["id"])
            self.ids.add(d["id"])
        if tag == "h1":
            self.h1 += 1
        if tag in {"a", "link", "form", "script", "img"}:
            uri = d.get("action") if tag == "form" else d.get("src") if tag in {"script", "img"} else d.get("href")
            if uri:
                self.links.append(uri)
        if tag == "label" and "for" in d:
            self.labels.add(d["for"])
        if tag in {"input", "select", "textarea"} and d.get("type") != "hidden":
            self.fields.append(d.get("id"))


def check_links_and_labels():
    for filename in PAGES:
        page = PageParser()
        page.feed((ROOT / filename).read_text(encoding="utf-8"))
        assert page.h1 == 1, f"{filename}: expected exactly one h1"
        assert not page.duplicate_ids, f"{filename}: duplicate IDs {page.duplicate_ids}"
        for field in page.fields:
            assert field in page.labels, f"{filename}: missing visible/associated label for {field}"
        for uri in page.links:
            parts = urlsplit(uri)
            assert not parts.scheme and not parts.netloc, f"{filename}: remote dependency: {uri}"
            if parts.path:
                assert (ROOT / parts.path).is_file(), f"{filename}: missing target {uri}"
            if parts.fragment and not parts.path:
                assert parts.fragment in page.ids, f"{filename}: missing anchor {uri}"
        print(f"PASS {filename}: links exist, field labels associated, unique IDs, one h1")


def check_rendered_scenario():
    """Compare visible sample content with the canonical scenario fixture."""
    data = json.loads((ROOT / 'data' / 'clubflow-fixture.json').read_text(encoding='utf-8'))
    index = (ROOT / 'index.html').read_text(encoding='utf-8')
    review = (ROOT / 'review.html').read_text(encoding='utf-8')
    schedule = (ROOT / 'schedule.html').read_text(encoding='utf-8')
    assert f'value="{data["application_open"]}"' in index
    assert f'value="{data["application_close"]}"' in index
    assert f'value="{data["interview_date"]}"' in schedule
    assert '<h1>Application Review</h1>' in review
    assert '<h1>Interview Scheduling</h1>' in schedule
    counts = Counter(re.findall(r'<tr data-status="(shortlisted|rejected)">', review))
    assert counts == {'shortlisted': 4, 'rejected': 4}, counts
    for app in data['applications']:
        aid = app['id']
        assert f'id="detail-{aid}"' in review, f'missing detail for {aid}'
        assert f'href="#detail-{aid}"' in review, f'missing Review navigation for {aid}'
        assert f'href="assets/cvs/{aid}-CV.pdf"' in review, f'missing CV for {aid}'
    draft = schedule.split('Draft interview assignments for', 1)[1].split('</tbody>', 1)[0]
    confirmed = schedule.split('Resolved and confirmed interview assignments for', 1)[1].split('</tbody>', 1)[0]
    assert draft.count('<tr class=') == 4, 'draft HTML row count is inconsistent'
    assert confirmed.count('<tr class=') == 4, 'confirmed HTML row count is inconsistent'
    for status, expected in [('Proposed', 2), ('Conflict', 1), ('Unassigned', 1)]:
        assert draft.count('>' + status + '</span>') == expected, (status, expected)
    assert confirmed.count('>Confirmed</span>') == 4
    forbidden = ('Verified Student', '100% verified', 'Verified Attachments', 'Privacy Policy',
                 'Terms of Service', 'Support Center', '© 2025', 'href="#"', 'onclick=')
    for filename, markup in [('index.html', index), ('review.html', review), ('schedule.html', schedule)]:
        assert not any(value in markup for value in forbidden), f'{filename}: prohibited reference text or false navigation'
    print('PASS visible pages: cross-screen timeline, applicant rows/details, schedule counts and Fix-these exclusions')


def mins(time):
    hour, minute = map(int, time.split(":"))
    return 60 * hour + minute


def overlaps(a, b):
    return mins(a[0]) < mins(b[1]) and mins(b[0]) < mins(a[1])


def slot(value):
    return value.split("–")


def check_data():
    data = json.loads((ROOT / "data" / "clubflow-fixture.json").read_text(encoding="utf-8"))
    apps = {a["id"]: a for a in data["applications"]}
    assert len(apps) == 8
    assert len(set(a["sid"] for a in apps.values())) == 7
    assert Counter(a["status"] for a in apps.values()) == {"Shortlisted": 4, "Rejected": 4}
    assert date.fromisoformat(data["application_open"]) < date.fromisoformat(data["application_close"]) < date.fromisoformat(data["interview_date"])
    assert not set(data["interviewers"]) & set(a["name"] for a in apps.values())
    draft = {row["id"]: row for row in data["draft_assignments"]}
    approved = {row["id"]: row for row in data["resolved_assignments"]}
    assert len(draft) == len(approved) == 4
    assert set(draft) == set(approved) == {a["id"] for a in apps.values() if a["status"] == "Shortlisted"}
    assert Counter(r["status"] for r in draft.values()) == {"Proposed": 2, "Conflict": 1, "Unassigned": 1}
    assert Counter(r["status"] for r in approved.values()) == {"Confirmed": 4}
    assert apps["A001"]["sid"] == apps["A002"]["sid"]
    assert overlaps(slot(draft["A001"]["time"]), slot(draft["A002"]["time"]))
    for i, left in enumerate(approved.values()):
        for right in list(approved.values())[i+1:]:
            if overlaps(slot(left["time"]), slot(right["time"])):
                assert apps[left["id"]]["sid"] != apps[right["id"]]["sid"], (left["id"], right["id"], "applicant conflict")
                assert left["room"] != right["room"], (left["id"], right["id"], "room conflict")
                assert left["interviewer"] != right["interviewer"], (left["id"], right["id"], "interviewer conflict")
    for app_id in apps:
        assert (ROOT / "assets" / "cvs" / f"{app_id}-CV.pdf").is_file()
    print("PASS ClubFlow fixture: dates, counts, distinct roles, real draft conflict, valid confirmed timetable, eight CV PDFs")


if __name__ == "__main__":
    check_links_and_labels()
    check_data()
    check_rendered_scenario()
    print("Local checks passed. Still run browser checks at 360/768/1280px and the official W3C Nu validator.")
