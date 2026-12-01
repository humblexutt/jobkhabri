#!/usr/bin/env python3
"""
JobKhabri.pk — Daily Job Scraper & AI Auto-Poster
=================================================

Pipeline
--------
1. FETCH     — pull job ads from configured sources (newspapers, PSCs, testing agencies)
2. EXTRACT   — parse raw ad text into structured fields (title, org, city, BPS, ...)
3. REWRITE   — send the structured data to Gemini/OpenAI and get back 100% unique HTML
4. PUBLISH   — POST to the Next.js /api/ingest endpoint (dedupe by source hash)
5. LOG       — write a run report to logs/ and the IngestLog table

Run
---
    python scraper.py                 # full run
    python scraper.py --dry-run       # fetch + rewrite, print JSON, do not publish
    python scraper.py --source fpsc   # one source only
    python scraper.py --limit 5       # cap jobs per run

Cron (daily 06:00 PKT)
----------------------
    0 6 * * * cd /srv/jobkhabri/scraper && /srv/jobkhabri/venv/bin/python scraper.py >> logs/cron.log 2>&1

Requirements
------------
    pip install -r requirements.txt
    playwright install chromium

Environment (.env in the scraper folder)
----------------------------------------
    SITE_URL=https://jobkhabri.pk
    INGEST_API_KEY=...
    AI_PROVIDER=gemini
    GEMINI_API_KEY=...
    SCRAPER_MAX_JOBS_PER_RUN=40
"""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
import os
import re
import sys
import time
from dataclasses import dataclass, field, asdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable

import requests
from bs4 import BeautifulSoup
from dotenv import load_dotenv

load_dotenv()

# ─────────────────────────────────────────────────────────────
# Config
# ─────────────────────────────────────────────────────────────

SITE_URL = os.getenv("SITE_URL", "https://jobkhabri.pk").rstrip("/")
INGEST_API_KEY = os.getenv("INGEST_API_KEY", "")
AI_PROVIDER = os.getenv("AI_PROVIDER", "gemini").lower()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
MAX_JOBS = int(os.getenv("SCRAPER_MAX_JOBS_PER_RUN", "40"))
HEADLESS = os.getenv("SCRAPER_HEADLESS", "true").lower() == "true"
USER_AGENT = os.getenv(
    "SCRAPER_USER_AGENT",
    "JobKhabriBot/1.0 (+https://jobkhabri.pk/about)",
)

LOG_DIR = Path(__file__).parent / "logs"
LOG_DIR.mkdir(exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-7s %(message)s",
    datefmt="%H:%M:%S",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(LOG_DIR / f"run-{datetime.now():%Y%m%d}.log", encoding="utf-8"),
    ],
)
log = logging.getLogger("jobkhabri")

# ─────────────────────────────────────────────────────────────
# Data model
# ─────────────────────────────────────────────────────────────


@dataclass
class RawAd:
    """One advertisement as fetched, before extraction."""

    source_name: str          # "FPSC", "Jang", ...
    source_type: str          # newspaper | psc | testing | defence | private
    source_url: str
    raw_text: str
    newspaper: str | None = None
    published_hint: str | None = None


@dataclass
class JobRecord:
    """Structured job, ready for the AI rewriter and the ingest API."""

    title: str = ""
    organization: str = ""
    department: str | None = None
    city: str = ""
    province: str = ""
    newspaper: str | None = None
    profession: str | None = None
    category: str = "GOVERNMENT"
    bpsScale: str | None = None
    vacancies: int | None = None
    qualification: str | None = None
    ageMin: int | None = None
    ageMax: int | None = None
    experience: str | None = None
    salaryMin: int | None = None
    salaryMax: int | None = None
    deadline: str | None = None          # ISO 8601
    applyUrl: str | None = None
    sourceUrl: str | None = None
    sourceName: str | None = None
    sourceHash: str = ""
    tags: list[str] = field(default_factory=list)
    positions: list[dict[str, Any]] = field(default_factory=list)
    descriptionHtml: str = ""
    howToApplyHtml: str | None = None

    def to_payload(self) -> dict[str, Any]:
        d = asdict(self)
        d.pop("raw_text", None)
        return d


# ─────────────────────────────────────────────────────────────
# 1. FETCH
# ─────────────────────────────────────────────────────────────

SOURCES: dict[str, dict[str, Any]] = {
    "punjab": {
        "name": "Punjab Job Portal",
        "type": "portal",
        "url": "https://jobs.punjab.gov.pk/new_recruit/jobs",
        "newspaper": None,
        "default_province": "Punjab",
        "default_city": "Lahore",
        "category": "GOVERNMENT",
        # Handled by punjab_parser.py — a real table parser, not the generic
        # ad-block splitter. See collect_ads() below.
        "parser": "punjab",
    },
    "fpsc": {
        "name": "FPSC",
        "type": "psc",
        "url": "https://www.fpsc.gov.pk/",
        "newspaper": "The News",
        "default_province": "Islamabad Capital Territory",
        "default_city": "Islamabad",
        "category": "GOVERNMENT",
    },
    "ppsc": {
        "name": "PPSC",
        "type": "psc",
        "url": "https://ppsc.gop.pk/",
        "newspaper": "Jang",
        "default_province": "Punjab",
        "default_city": "Lahore",
        "category": "GOVERNMENT",
    },
    "nts": {
        "name": "NTS",
        "type": "testing",
        "url": "https://www.nts.org.pk/",
        "newspaper": "Express",
        "default_province": "Sindh",
        "default_city": "Karachi",
        "category": "GOVERNMENT",
    },
    "kppsc": {
        "name": "KPPSC",
        "type": "psc",
        "url": "https://www.kppsc.gov.pk/",
        "newspaper": "Jang",
        "default_province": "Khyber Pakhtunkhwa",
        "default_city": "Peshawar",
        "category": "GOVERNMENT",
    },
    "spsc": {
        "name": "SPSC",
        "type": "psc",
        "url": "https://www.spsc.gov.pk/",
        "newspaper": "Dawn",
        "default_province": "Sindh",
        "default_city": "Karachi",
        "category": "GOVERNMENT",
    },
    "bpsc": {
        "name": "BPSC",
        "type": "psc",
        "url": "https://www.bpsc.gob.pk/",
        "newspaper": "Express",
        "default_province": "Balochistan",
        "default_city": "Quetta",
        "category": "GOVERNMENT",
    },
}


def fetch_static(url: str, timeout: int = 30) -> str:
    """Plain HTTP fetch — works for server-rendered pages."""
    r = requests.get(
        url,
        timeout=timeout,
        headers={"User-Agent": USER_AGENT, "Accept-Language": "en-PK,en;q=0.9"},
    )
    r.raise_for_status()
    return r.text


def fetch_rendered(url: str, wait_selector: str | None = None, timeout: int = 45) -> str:
    """
    Playwright fetch — for JS-rendered pages and newspaper e-paper viewers.
    Falls back to fetch_static if Playwright is unavailable.
    """
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        log.warning("Playwright not installed — falling back to static fetch for %s", url)
        return fetch_static(url)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=HEADLESS)
        ctx = browser.new_context(user_agent=USER_AGENT, locale="en-PK")
        page = ctx.new_page()
        page.goto(url, timeout=timeout * 1000, wait_until="domcontentloaded")
        if wait_selector:
            try:
                page.wait_for_selector(wait_selector, timeout=15_000)
            except Exception:
                log.debug("Selector %s not found on %s", wait_selector, url)
        page.wait_for_timeout(1500)
        html = page.content()
        browser.close()
        return html


def html_to_text(html: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "nav", "footer", "header", "noscript"]):
        tag.decompose()
    text = soup.get_text("\n", strip=True)
    return re.sub(r"\n{3,}", "\n\n", text)


def collect_ads(source_key: str, limit: int) -> list[RawAd]:
    """
    Fetch one source and return RawAd objects.

    Two strategies:

    * "parser": "punjab"  → punjab_parser.py reads the real listing table and
      each job's detail page, and returns fully-structured records. Those skip
      the regex pre-pass entirely (see run()).

    * everything else     → the generic strategy: grab the page text and split
      it into candidate advertisement blocks on common headings. Every site has
      a different structure, so for a production deployment add a per-source
      parser here — the shape of the function stays the same.
    """
    cfg = SOURCES[source_key]

    # ── Dedicated parser path ────────────────────────────────────────
    if cfg.get("parser") == "punjab":
        try:
            import punjab_parser
        except ImportError:
            log.error("punjab_parser.py not found next to scraper.py")
            return []

        records = punjab_parser.collect(limit=limit, fetch_details=True)
        ads: list[RawAd] = []
        for rec in records:
            raw = rec.pop("_raw_description", "") or ""
            # Keep the extra parse hints on the record for the AI prompt.
            rec["_degree_level"] = rec.pop("_degree_level", [])
            rec["_degree_area"] = rec.pop("_degree_area", [])
            rec["_ad_image"] = rec.pop("_ad_image", None)
            rec.pop("_portal_slug", None)

            ad = RawAd(
                source_name=cfg["name"],
                source_type=cfg["type"],
                source_url=rec.get("sourceUrl") or cfg["url"],
                raw_text=raw[:8000],
                newspaper=None,
            )
            # Stash the structured record so run() can skip pre_extract().
            ad.parsed = rec  # type: ignore[attr-defined]
            ads.append(ad)

        log.info("  → %d jobs from %s (dedicated parser)", len(ads), cfg["name"])
        return ads

    # ── Generic path ─────────────────────────────────────────────────
    log.info("Fetching %s (%s)", cfg["name"], cfg["url"])

    try:
        html = fetch_rendered(cfg["url"])
    except Exception as e:
        log.error("Fetch failed for %s: %s", cfg["name"], e)
        return []

    text = html_to_text(html)

    # Split on advertisement boundaries.
    blocks = re.split(
        r"(?i)(?=applications?\s+(?:are\s+)?invited|(?=advertisement\s+no)|(?=situation\s+vacant))",
        text,
    )
    blocks = [b.strip() for b in blocks if len(b.strip()) > 200]

    ads = []
    for block in blocks[:limit]:
        ads.append(
            RawAd(
                source_name=cfg["name"],
                source_type=cfg["type"],
                source_url=cfg["url"],
                raw_text=block[:8000],
                newspaper=cfg.get("newspaper"),
            )
        )

    log.info("  → %d candidate ads from %s", len(ads), cfg["name"])
    return ads


# ─────────────────────────────────────────────────────────────
# 2. EXTRACT (regex pre-pass — the AI does the heavy lifting)
# ─────────────────────────────────────────────────────────────

PROVINCE_MAP = {
    "lahore": "Punjab", "karachi": "Sindh", "islamabad": "Islamabad Capital Territory",
    "rawalpindi": "Punjab", "faisalabad": "Punjab", "multan": "Punjab",
    "peshawar": "Khyber Pakhtunkhwa", "quetta": "Balochistan", "hyderabad": "Sindh",
    "gujranwala": "Punjab", "sialkot": "Punjab", "abbottabad": "Khyber Pakhtunkhwa",
    "muzaffarabad": "AJK", "gilgit": "Gilgit-Baltistan",
}

BPS_RE = re.compile(r"\bBPS[-\s]?(\d{1,2})\b", re.I)
VACANCY_RE = re.compile(r"\b(\d{1,4})\s*(?:posts?|vacanc(?:y|ies)|seats?)\b", re.I)
AGE_RE = re.compile(r"age[^.\n]{0,40}?(\d{2})\s*(?:to|-|–)\s*(\d{2})", re.I)
DEADLINE_RE = re.compile(
    r"(?:last\s+date|closing\s+date|apply\s+(?:before|by)|deadline)[^\d]{0,30}"
    r"(\d{1,2})[\s./-](\d{1,2})[\s./-](\d{2,4})",
    re.I,
)


def pre_extract(ad: RawAd) -> JobRecord:
    """Cheap regex pass. Anything not found stays None and the AI fills it."""
    cfg = SOURCES.get(ad.source_name.lower(), {})
    text = ad.raw_text
    rec = JobRecord(
        organization=ad.source_name,
        newspaper=ad.newspaper,
        sourceUrl=ad.source_url,
        sourceName=ad.source_name,
        category=cfg.get("category", "GOVERNMENT"),
        city=cfg.get("default_city", ""),
        province=cfg.get("default_province", ""),
    )

    if m := BPS_RE.search(text):
        rec.bpsScale = f"BPS-{m.group(1)}"

    if m := VACANCY_RE.search(text):
        rec.vacancies = int(m.group(1))

    if m := AGE_RE.search(text):
        rec.ageMin, rec.ageMax = int(m.group(1)), int(m.group(2))

    if m := DEADLINE_RE.search(text):
        d, mo, y = m.groups()
        y = int(y) + (2000 if len(y) == 2 else 0)
        try:
            rec.deadline = datetime(int(y), int(mo), int(d), 23, 59, 59,
                                    tzinfo=timezone.utc).isoformat()
        except ValueError:
            pass

    # City detection
    low = text.lower()
    for city, prov in PROVINCE_MAP.items():
        if city in low:
            rec.city = city.title()
            rec.province = prov
            break

    # Dedupe hash: source + normalised first 400 chars of the ad
    normalised = re.sub(r"\s+", " ", text[:400]).strip().lower()
    fingerprint = f"{ad.source_name}|{normalised}"
    rec.sourceHash = hashlib.sha256(fingerprint.encode()).hexdigest()

    return rec


# ─────────────────────────────────────────────────────────────
# 3. REWRITE (AI)
# ─────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """You are a senior job-content editor for JobKhabri.pk, a Pakistani job portal.

You receive the raw text of a newspaper or government job advertisement and the
partially-extracted fields. Return ONE JSON object — no markdown fences, no prose.

RULES (non-negotiable):
1. NEVER copy sentences from the source. Rewrite everything in your own words.
   The output must be 100% original and pass a plagiarism check.
2. NEVER invent facts. If a field is not in the source, use null (or the exact
   string "[Check Official Ad]" inside HTML text).
3. Write for a Pakistani job seeker: plain English, short sentences, no fluff.
4. descriptionHtml must be valid HTML using only: h2, h3, p, ul, ol, li, strong, em, a.
   Include sections: Job Overview, Eligibility Criteria, Salary & Benefits (if known),
   Selection Process (if known), Important Dates.
5. howToApplyHtml must be an <ol> with 4-7 concrete numbered steps.
6. seoTitle: max 65 characters, pattern "{Title} Jobs {Year} — {N} Posts | {Org}".
7. seoDescription: max 155 characters, must include the city and the last date.
8. tags: 3-6 short lowercase tags (e.g. "bps-17", "teaching", "punjab").
9. category must be one of: GOVERNMENT, PRIVATE, CONTRACT, INTERNSHIP.
10. province must be one of: Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan,
    Islamabad Capital Territory, AJK, Gilgit-Baltistan.

Return this exact shape:
{
  "title": string,
  "organization": string,
  "department": string|null,
  "city": string,
  "province": string,
  "newspaper": string|null,
  "profession": string|null,
  "category": "GOVERNMENT"|"PRIVATE"|"CONTRACT"|"INTERNSHIP",
  "bpsScale": string|null,
  "vacancies": number|null,
  "qualification": string|null,
  "ageMin": number|null,
  "ageMax": number|null,
  "experience": string|null,
  "salaryMin": number|null,
  "salaryMax": number|null,
  "deadline": "YYYY-MM-DDTHH:MM:SSZ"|null,
  "applyUrl": string|null,
  "tags": [string],
  "positions": [{"title": string, "bps": string|null, "posts": number|null,
                 "quota": string|null, "qualification": string|null}],
  "descriptionHtml": string,
  "howToApplyHtml": string,
  "seoTitle": string,
  "seoDescription": string
}"""


def call_gemini(prompt: str) -> str:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent?key={GEMINI_API_KEY}"
    )
    body = {
        "system_instruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 4096,
            "responseMimeType": "application/json",
        },
    }
    r = requests.post(url, json=body, timeout=120)
    r.raise_for_status()
    data = r.json()
    return data["candidates"][0]["content"]["parts"][0]["text"]


def call_openai(prompt: str) -> str:
    r = requests.post(
        "https://api.openai.com/v1/chat/completions",
        headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
        json={
            "model": OPENAI_MODEL,
            "temperature": 0.7,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
        },
        timeout=120,
    )
    r.raise_for_status()
    return r.json()["choices"][0]["message"]["content"]


def rewrite(rec: JobRecord, raw_text: str) -> dict[str, Any] | None:
    """Send the ad to the AI and return the rewritten JSON."""
    prompt = (
        "RAW ADVERTISEMENT TEXT:\n"
        f"{raw_text}\n\n"
        "PRE-EXTRACTED FIELDS (may be incomplete — verify against the text):\n"
        f"{json.dumps({k: v for k, v in asdict(rec).items() if v not in (None, '', [], 0)}, indent=2)}\n\n"
        f"Today's date is {datetime.now():%Y-%m-%d}. Use it to resolve relative dates "
        "and to pick the correct year for seoTitle."
    )

    for attempt in range(1, 4):
        try:
            raw = call_gemini(prompt) if AI_PROVIDER == "gemini" else call_openai(prompt)
            raw = re.sub(r"^```(?:json)?|```$", "", raw.strip(), flags=re.M).strip()
            return json.loads(raw)
        except Exception as e:
            log.warning("  AI attempt %d failed: %s", attempt, e)
            time.sleep(2 * attempt)

    log.error("  AI rewrite failed after 3 attempts")
    return None


# ─────────────────────────────────────────────────────────────
# 4. PUBLISH
# ─────────────────────────────────────────────────────────────


def publish(payload: dict[str, Any], dry_run: bool = False) -> bool:
    if dry_run:
        print(json.dumps(payload, indent=2, ensure_ascii=False)[:3000])
        return True

    try:
        r = requests.post(
            f"{SITE_URL}/api/ingest",
            json=payload,
            headers={
                "Authorization": f"Bearer {INGEST_API_KEY}",
                "Content-Type": "application/json",
            },
            timeout=60,
        )
        if r.status_code in (200, 201):
            body = r.json()
            if body.get("skipped"):
                log.info("  ↷ duplicate, skipped (%s)", body.get("slug"))
            else:
                log.info("  ✓ published → %s/jobs/%s", SITE_URL, body.get("slug"))
            return True
        log.error("  ✗ ingest %s: %s", r.status_code, r.text[:300])
        return False
    except Exception as e:
        log.error("  ✗ publish error: %s", e)
        return False


# ─────────────────────────────────────────────────────────────
# 5. MAIN
# ─────────────────────────────────────────────────────────────


def _describe(rec: JobRecord) -> str:
    """
    Fallback source text for the AI when a parser produced structured fields
    but no prose (e.g. a listing row with no detail page). Gives the model the
    facts it needs without inventing anything.
    """
    bits = [
        f"Job title: {rec.title}",
        f"Organisation: {rec.organization}",
        f"Department / project: {rec.department or 'not stated'}",
        f"Location: {rec.city}, {rec.province}",
        f"Scale: {rec.bpsScale or 'not stated'}",
        f"Total positions: {rec.vacancies if rec.vacancies else 'not stated'}",
        f"Qualification: {rec.qualification or 'not stated'}",
        f"Experience: {rec.experience or 'not stated'}",
        f"Age limit: {rec.ageMin}-{rec.ageMax}" if rec.ageMin and rec.ageMax else "Age limit: not stated",
        f"Employment type: {rec.category}",
        f"Last date to apply: {rec.deadline or 'not stated'}",
        f"Official listing: {rec.sourceUrl or 'not stated'}",
    ]
    return "\n".join(bits)


def build_payload(rec: JobRecord, ai: dict[str, Any]) -> dict[str, Any]:
    """Merge the regex pre-pass with the AI output; AI wins where it has data."""
    merged = asdict(rec)
    for k, v in ai.items():
        if k in ("seoTitle", "seoDescription"):
            continue
        if v not in (None, "", [], 0):
            merged[k] = v

    merged["sourceHash"] = rec.sourceHash
    merged["sourceUrl"] = rec.sourceUrl
    merged["sourceName"] = rec.sourceName
    merged["descriptionHtml"] = ai.get("descriptionHtml", "")
    merged["howToApplyHtml"] = ai.get("howToApplyHtml")
    merged["tags"] = ai.get("tags", [])
    merged["positions"] = ai.get("positions", [])

    # Normalise deadline to a full ISO datetime (the API expects datetime).
    if merged.get("deadline") and len(str(merged["deadline"])) == 10:
        merged["deadline"] = f"{merged['deadline']}T23:59:59Z"

    # Drop keys the API does not accept.
    for k in ("seoTitle", "seoDescription", "raw_text"):
        merged.pop(k, None)

    return merged


def run(source_keys: Iterable[str], limit: int, dry_run: bool) -> int:
    started = time.time()
    stats = {"found": 0, "created": 0, "skipped": 0, "failed": 0}

    for key in source_keys:
        if key not in SOURCES:
            log.warning("Unknown source: %s", key)
            continue

        ads = collect_ads(key, limit)
        stats["found"] += len(ads)

        for i, ad in enumerate(ads, 1):
            log.info("[%s %d/%d] %s", key, i, len(ads), ad.raw_text[:70].replace("\n", " "))

            # A dedicated parser already produced structured fields — do not
            # run the regex pre-pass over them, it would only overwrite good
            # data with guesses.
            parsed = getattr(ad, "parsed", None)
            if parsed:
                rec = JobRecord(**{k: v for k, v in parsed.items() if k in JobRecord.__dataclass_fields__})
                rec.sourceHash = parsed.get("sourceHash") or rec.sourceHash
            else:
                rec = pre_extract(ad)

            ai = rewrite(rec, ad.raw_text or _describe(rec))
            if not ai:
                stats["failed"] += 1
                continue

            payload = build_payload(rec, ai)
            if publish(payload, dry_run=dry_run):
                stats["created"] += 1
            else:
                stats["failed"] += 1

            time.sleep(1.5)  # be polite to the AI API

    elapsed = time.time() - started
    log.info(
        "Run complete in %.1fs — found=%d created=%d skipped=%d failed=%d",
        elapsed, stats["found"], stats["created"], stats["skipped"], stats["failed"],
    )

    report = {
        "finishedAt": datetime.now(timezone.utc).isoformat(),
        "elapsedSeconds": round(elapsed, 1),
        **stats,
    }
    (LOG_DIR / f"report-{datetime.now():%Y%m%d-%H%M}.json").write_text(
        json.dumps(report, indent=2), encoding="utf-8"
    )
    return 0 if stats["failed"] == 0 else 1


def main() -> int:
    ap = argparse.ArgumentParser(description="JobKhabri.pk daily scraper")
    ap.add_argument("--source", action="append", help="Source key (repeatable). Default: all")
    ap.add_argument("--limit", type=int, default=MAX_JOBS, help="Max ads per source")
    ap.add_argument("--dry-run", action="store_true", help="Do not publish")
    args = ap.parse_args()

    if not args.dry_run:
        if not INGEST_API_KEY:
            log.error("INGEST_API_KEY is not set")
            return 2
        if AI_PROVIDER == "gemini" and not GEMINI_API_KEY:
            log.error("GEMINI_API_KEY is not set")
            return 2
        if AI_PROVIDER == "openai" and not OPENAI_API_KEY:
            log.error("OPENAI_API_KEY is not set")
            return 2

    sources = args.source or list(SOURCES.keys())
    return run(sources, args.limit, args.dry_run)


if __name__ == "__main__":
    sys.exit(main())
