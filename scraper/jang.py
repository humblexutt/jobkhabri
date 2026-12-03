#!/usr/bin/env python3
"""Jang Lahore e-paper: roz ke pages se jobs, internships, training, scholarships."""
import argparse
import base64
import hashlib
import json
import sys
import time
from datetime import datetime

import requests

from scraper import GEMINI_API_KEY, GEMINI_MODEL, USER_AGENT, log, publish

EPAPER = "https://e.jang.com.pk"
EDITION = "lahore"

PROMPT = """This is one page of the Urdu newspaper Jang (Lahore edition).
Find EVERY advertisement about: job vacancies, internships, training courses, scholarships, admissions or tests.
IGNORE completely: tenders, bids, procurement, supply, purchase, auction and sale notices, news, columns, matrimonial, property and car ads.
Return ONLY a JSON array (no prose, no markdown). Each item must have:
{"type": "job|internship|training|scholarship|admission|test",
 "title": "short English title",
 "organization": "name in English",
 "city": "city or null",
 "vacancies": number or null,
 "qualification": "short English text or null",
 "deadline": "YYYY-MM-DD or null",
 "applyInfo": "how to apply, one short English line, or null"}
If the page has no such ads, return []. Write everything in English, in your own words."""


def pages_for(day):
    # Sunday = 22 pages, baqi din 10
    return 22 if day.weekday() == 6 else 10


def image_url(day, page):
    d = f"{day.day}-{day.month}-{day.year}"  # e.g. 12-2-2026 (no leading zeros)
    return f"{EPAPER}/static_pages/{d}/{EDITION}/mainpage/page{page}.jpg"


def page_url(day, page):
    return f"{EPAPER}/{EDITION}/{day:%d-%m-%Y}/page{page}"


def read_page(day, page):
    img = requests.get(image_url(day, page), headers={"User-Agent": USER_AGENT}, timeout=60)
    img.raise_for_status()
    data = img.content
    is_jpeg = data[:2] == b"\xff\xd8"
    is_png = data[:8] == b"\x89PNG\r\n\x1a\n"
    if not (is_jpeg or is_png):
        raise ValueError(
            f"page image nahi hai (type={img.headers.get('Content-Type')}, "
            f"size={len(data)}, shuru={data[:20]!r})"
        )
    mime = "image/png" if is_png else "image/jpeg"

    body = {
        "contents": [{"role": "user", "parts": [
            {"text": PROMPT},
            {"inline_data": {"mime_type": mime,
                             "data": base64.b64encode(data).decode()}},
        ]}],
        "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
    for attempt in range(3):
        r = requests.post(url, params={"key": GEMINI_API_KEY}, json=body, timeout=180)
        if r.status_code == 503 and attempt < 2:
            log.info("Gemini busy (503), 20 second baad dobara koshish")
            time.sleep(20)
            continue
        break
    if r.status_code != 200:
        log.warning("Gemini jawab: %s", r.text[:400])
    r.raise_for_status()
    text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)


def to_payload(it, day, page):
    kind = (it.get("type") or "job").lower()
    title = (it.get("title") or "").strip()
    org = (it.get("organization") or "Jang Classified").strip()
    city = it.get("city") or "Lahore"
    apply_info = it.get("applyInfo") or ""
    deadline = it.get("deadline")
    if deadline and len(deadline) == 10:
        if deadline < datetime.now().strftime("%Y-%m-%d"):
            deadline = None  # purani date: khali chhor dein
        else:
            deadline = f"{deadline}T23:59:59Z"
    return {
        "title": title,
        "organization": org,
        "department": None,
        "city": city,
        "province": "Punjab",
        "newspaper": "Jang",
        "profession": None,
        "category": "INTERNSHIP" if kind == "internship" else "PRIVATE",
        "bpsScale": None,
        "vacancies": it.get("vacancies"),
        "qualification": it.get("qualification"),
        "ageMin": None,
        "ageMax": None,
        "experience": None,
        "salaryMin": None,
        "salaryMax": None,
        "deadline": deadline,
        "applyUrl": None,
        "sourceUrl": page_url(day, page),
        "sourceName": "Jang ePaper",
        "sourceHash": hashlib.sha256(
            f"jang|{day:%Y%m%d}|{page}|{title}|{org}".lower().encode()
        ).hexdigest(),
        "tags": [kind, "lahore"],
        "positions": [],
        "descriptionHtml": (
            f"<p>{title} ({kind}) by {org}, {city}.</p>"
            f"<p>{apply_info}</p>"
            "<p>Original advertisement: see the link to the Jang ePaper page.</p>"
        ),
        "howToApplyHtml": None,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="Publish nahi karega, sirf print karega")
    args = ap.parse_args()

    day = datetime.now()
    pages = pages_for(day)
    created = 0
    page_errors = 0
    for n in range(1, pages + 1):
        try:
            items = read_page(day, n)
        except requests.HTTPError as e:
            code = e.response.status_code if e.response is not None else None
            if code == 404:
                log.info("Jang page %d nahi mila, edition yahin khatam", n)
                break
            if code == 429:
                log.warning("Gemini quota khatam ho gaya, baqi pages skip")
                page_errors += 1
                break
            log.warning("Jang page %d: %s", n, e)
            page_errors += 1
            continue
        except Exception as e:
            log.warning("Jang page %d: %s", n, e)
            page_errors += 1
            continue

        log.info("Jang page %d: %d item(s)", n, len(items))
        for it in items:
            if it.get("title"):
                if publish(to_payload(it, day, n), dry_run=args.dry_run):
                    created += 1
        time.sleep(8)  # Gemini free limit ke liye

    log.info("Jang done: published=%d page_errors=%d", created, page_errors)
    return 0 if page_errors == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
