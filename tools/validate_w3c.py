"""Validate the three static HTML pages against the official W3C Nu API.

Usage (with an Internet connection): python3 tools/validate_w3c.py
The script never fabricates a validator result when the server is unreachable.
"""
from __future__ import annotations
import json
import hashlib
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
CHECKS = ROOT / 'checks'
URL = 'https://validator.w3.org/nu/?out=json'
PAGES = ('index', 'review', 'schedule')


def run() -> int:
    CHECKS.mkdir(exist_ok=True)
    failures = 0
    for n, page in enumerate(PAGES):
        path = ROOT / f'{page}.html'
        html_bytes = path.read_bytes()
        source_sha256 = hashlib.sha256(html_bytes).hexdigest()
        request = Request(
            URL, data=html_bytes, method='POST',
            headers={
                'Content-Type': 'text/html; charset=utf-8',
                'Accept': 'application/json',
                'User-Agent': 'ClubFlow-PA2-Student-Validation/1.0',
            },
        )
        try:
            with urlopen(request, timeout=35) as response:
                payload = json.loads(response.read().decode('utf-8'))
            if not isinstance(payload.get('messages'), list):
                raise ValueError('Nu API returned no messages list')
        except (HTTPError, URLError, TimeoutError, OSError, ValueError, json.JSONDecodeError) as exc:
            print(f'NOT VERIFIED {page}.html: {exc}', file=sys.stderr)
            failures += 1
            continue
        errors = [m for m in payload['messages'] if m.get('type') in ('error', 'non-document-error')]
        warnings = [m for m in payload['messages'] if m.get('type') == 'info' and m.get('subType') == 'warning']
        now = datetime.now(timezone.utc).isoformat(timespec='seconds')
        lines = [
            'W3C Nu HTML Checker — official service response',
            f'Page: {page}.html',
            f'Source SHA-256: {source_sha256}',
            f'Endpoint: {URL}',
            f'Checked at (UTC): {now}',
            f'Errors: {len(errors)}',
            f'Warnings: {len(warnings)}',
            f'Result: {"PASS (0 errors)" if not errors else "FAIL (errors found)"}',
            '', 'Diagnostic messages:',
        ]
        if not payload['messages']:
            lines.append('(none)')
        for m in payload['messages']:
            where = f"line {m.get('lastLine', '?')}, col {m.get('lastColumn', '?')}"
            lines.append(f"- {m.get('type', 'info').upper()} ({where}): {m.get('message', '')}")
        lines += ['', 'Raw JSON returned by W3C Nu:', json.dumps(payload, ensure_ascii=False, indent=2)]
        (CHECKS / f'validator-{page}.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')
        print(f'{"PASS" if not errors else "FAIL"} {page}.html: {len(errors)} error(s), {len(warnings)} warning(s); saved checks/validator-{page}.txt')
        if errors: failures += 1
        if n < len(PAGES)-1: time.sleep(1.0)
    return 0 if not failures else 1


if __name__ == '__main__':
    sys.exit(run())
