#!/usr/bin/env python3
"""
JobKhabri.pk — Punjab Job Portal parser
=======================================

Source: https://jobs.punjab.gov.pk/new_recruit/jobs
        (Punjab Job Portal, run by PITB for the Government of the Punjab)

WHY THIS FILE EXISTS
--------------------
The generic `collect_ads()` in scraper.py splits a page on phrases like
"Applications are invited". That works on a newspaper page. It does NOT work
on the Punjab portal, which is a real listing table, not prose.

This module reads the actual markup. Verified against the live page structure:

  <div class="col-md-9 job-applied all_jobs_list">
    <table class="table table-hover" id="myTable">
      <thead>
        <tr><th>Job Title</th><th>Department</th><th>Project</th>
            <th>Province</th><th>Last Apply Date</th><th></th></tr>
      </thead>
      <tbody>
        <tr>
          <td data-label="Job Title">
            <strong><a href="https://jobs.punjab.gov.pk/new_recruit/job_detail/SLUG">
              Principal Aquaculturist (pps-9)</a></strong>
          </td>
          <td data-label="Department">Punjab Fisheries Department</td>
          <td data-label="Project" attr-cid="617">Establishment of Aquaculture Business Hub at Lahore</td>
          <td data-label="Province">PUNJAB</td>
          <td>20-Apr-2026</td>
          <td data-label="">
            <button onclick="applyJob1('principal-aquaculturist-pps-9')">Apply</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

And the detail page (/new_recruit/job_detail/<slug>) carries a two-column
key/value table:

  <table><tbody>
    <tr><td>Division</td><td>Lahore</td></tr>
    <tr><td>District</td><td>LAHORE</td></tr>
    <tr><td>Industry</td><td>Punjab Govt.</td></tr>
    <tr><td>Project</td><td>Establishment of Aquaculture Business Hub at Lahore</td></tr>
    <tr><td>Total Positions</td><td>2</td></tr>
    <tr><td>Employment Status</td><td>Contract</td></tr>
    <tr><td>Role</td><td>Principal Aquaculturist (PPS-9)</td></tr>
    <tr><td>Monthly Salary</td><td>495,000 - 500,000</td></tr>
    <tr><td>Job Posted</td><td>03-04-2026</td></tr>
    <tr><td>Level</td><td>(PPS-9)</td></tr>
    <tr><td>Last Date to Apply</td><td>20-04-2026</td></tr>
  </tbody></table>

  ... plus:
  <h6 class="bottom-line heading_wizard_form">Job Description</h6>
  <p><strong>Qualification:</strong> PhD/ M.Phil./ ...</p>
  <p><strong>Experience:</strong> with PhD requires 10 years ...</p>

  <h6 ...>Degree Level</h6>  <ul class="additional-requirements"><li>...</li></ul>
  <h6 ...>Degree Area</h6>   <ul class="additional-requirements"><li>...</li></ul>

  <a href=".../PJP-Uploads/news_advertisements/1775222336_fisheries.png"
     class="btn btn-warning ...">View Advertisement</a>

IMPORTANT — GEO BLOCK
---------------------
jobs.punjab.gov.pk only answers requests from inside Pakistan. From a
non-Pakistani IP (including most CI runners and cloud hosts) the TCP
connection is refused, so the fetch fails with a connection error, not a 404.
The scraper therefore:
  1. tries the live site,
  2. falls back to the Wayback Machine snapshot if the live fetch fails,
  3. logs a clear message telling you to run it from a Pakistani IP or a
     Pakistani proxy if both fail.

Set PUNJAB_PROXY=http://user:pass@host:port to route through a Pakistani proxy.
"""

from __future__ import annotations

import hashlib
import logging
import os
import re
import time
from datetime import datetime, timezone
from typing import Any

import requests
from bs4 import BeautifulSoup

log = logging.getLogger("jobkhabri.punjab")

LIST_URL = "https://jobs.punjab.gov.pk/new_recruit/jobs"
DETAIL_URL = "https://jobs.punjab.gov.pk/new_recruit/job_detail/{slug}"
BASE = "https://jobs.punjab.gov.pk"

USER_AGENT = os.getenv(
    "SCRAPER_USER_AGENT",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
)
PROXY = os.getenv("PUNJAB_PROXY", "").strip()

# Wayback fallback — used only when the live site is unreachable.
WAYBACK_API = "https://archive.org/wayback/available?url={url}"
WAYBACK_RAW = "https://web.archive.org/web/{ts}id_/{url}"


# ─────────────────────────────────────────────────────────────────────
# Fetch
# ─────────────────────────────────────────────────────────────────────


def _proxies() -> dict[str, str] | None:
    if not PROXY:
        return None
    return {"http": PROXY, "https": PROXY}


def _get(url: str, timeout: int = 30) -> str | None:
    """Live fetch. Returns None on any failure (geo block, timeout, 5xx)."""
    try:
        r = requests.get(
            url,
            timeout=timeout,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "text/html,application/xhtml+xml",
                "Accept-Language": "en-PK,en;q=0.9",
            },
            proxies=_proxies(),
        )
        r.raise_for_status()
        return r.text
    except Exception as e:
        log.warning("  live fetch failed (%s): %s", url, type(e).__name__)
        return None


def _get_wayback(url: str) -> str | None:
    """
    Fallback: newest Wayback snapshot of the page.

    archive.org rate-limits aggressively (HTTP 429) when several requests land
    close together, which is exactly what happens when you fetch a listing page
    and then 40 detail pages. Retry with backoff, and cache each page on disk so
    a second run in the same day does not hit the network at all.
    """
    cache_dir = os.getenv("PUNJAB_CACHE_DIR", ".punjab_cache")
    os.makedirs(cache_dir, exist_ok=True)
    cache_key = hashlib.sha256(url.encode()).hexdigest()[:20]
    cache_file = os.path.join(cache_dir, f"{cache_key}.html")

    if os.path.exists(cache_file):
        age_h = (time.time() - os.path.getmtime(cache_file)) / 3600
        if age_h < 20:  # fresh enough for a daily run
            log.info("  using cached copy (%s)", cache_file)
            return open(cache_file, encoding="utf-8", errors="ignore").read()

    for attempt in range(4):
        try:
            meta = requests.get(WAYBACK_API.format(url=url), timeout=30).json()
            snap = meta.get("archived_snapshots", {}).get("closest")
            if not snap or not snap.get("available"):
                return None
            raw = WAYBACK_RAW.format(ts=snap["timestamp"], url=url)
            log.info("  using Wayback snapshot %s", snap["timestamp"])
            r = requests.get(raw, timeout=90, headers={"User-Agent": USER_AGENT})
            if r.status_code == 429:
                wait = 5 * (attempt + 1)
                log.warning("  archive.org rate limit (429), waiting %ss", wait)
                time.sleep(wait)
                continue
            r.raise_for_status()
            with open(cache_file, "w", encoding="utf-8") as f:
                f.write(r.text)
            return r.text
        except Exception as e:
            log.warning("  wayback attempt %d failed: %s", attempt + 1, e)
            time.sleep(3 * (attempt + 1))

    return None


def fetch(url: str) -> str | None:
    html = _get(url)
    if html:
        return html
    log.warning(
        "  %s unreachable from this IP. jobs.punjab.gov.pk is geo-blocked to "
        "Pakistan — set PUNJAB_PROXY to a Pakistani proxy, or run the scraper "
        "from a Pakistani server.",
        url,
    )
    return _get_wayback(url)


# ─────────────────────────────────────────────────────────────────────
# Parse — listing page
# ─────────────────────────────────────────────────────────────────────


def _clean(s: str | None) -> str:
    return re.sub(r"\s+", " ", (s or "")).strip()


def parse_listing(html: str) -> list[dict[str, Any]]:
    """
    Return one dict per row of the listing table.

    Keys: slug, url, title, department, project, province, last_date
    """
    soup = BeautifulSoup(html, "html.parser")

    table = soup.find("table", id="myTable") or soup.find(
        "div", class_="all_jobs_list"
    )
    if table is None:
        log.error("  listing table not found — page structure changed?")
        return []

    rows: list[dict[str, Any]] = []
    for tr in table.find_all("tr"):
        tds = tr.find_all("td")
        if len(tds) < 5:
            continue  # header row

        link = tds[0].find("a", href=True)
        if not link:
            continue

        href = link["href"]
        m = re.search(r"/job_detail/([^/?#]+)", href)
        if not m:
            continue
        slug = m.group(1)

        # The last <td> holds the Apply button; the date is the 5th cell.
        last_date = _clean(tds[4].get_text()) if len(tds) > 4 else ""

        rows.append(
            {
                "slug": slug,
                "url": href if href.startswith("http") else f"{BASE}{href}",
                "title": _clean(link.get_text()),
                "department": _clean(tds[1].get_text()) if len(tds) > 1 else "",
                "project": _clean(tds[2].get_text()) if len(tds) > 2 else "",
                "province": _clean(tds[3].get_text()) if len(tds) > 3 else "PUNJAB",
                "last_date": last_date,
            }
        )

    log.info("  → %d rows parsed from listing", len(rows))
    return rows


# ─────────────────────────────────────────────────────────────────────
# Parse — detail page
# ─────────────────────────────────────────────────────────────────────


def _parse_dmy(s: str) -> str | None:
    """'20-04-2026' → ISO 8601. Returns None if unparseable."""
    s = _clean(s)
    m = re.match(r"(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})", s)
    if not m:
        return None
    d, mo, y = (int(x) for x in m.groups())
    try:
        return datetime(y, mo, d, 23, 59, 59, tzinfo=timezone.utc).isoformat()
    except ValueError:
        return None


def _kv_table(soup: BeautifulSoup) -> dict[str, str]:
    """
    Merge every two-column key/value table on the detail page.

    The page has two: the main block (Division, District, Total Positions,
    Salary, Last Date…) and a "Preferred Candidates" block (Years of
    Experience, Gender, Age). Age only exists in the second one, so reading
    just the first table silently loses it.
    """
    out: dict[str, str] = {}
    for table in soup.find_all("table"):
        for tr in table.find_all("tr"):
            tds = tr.find_all("td")
            if len(tds) == 2:
                k = _clean(tds[0].get_text()).rstrip(":").lower()
                v = _clean(tds[1].get_text())
                if k and v and k not in out:
                    out[k] = v
    return out


def _section_list(soup: BeautifulSoup, heading: str) -> list[str]:
    """Read the <ul class="additional-requirements"> that follows a heading."""
    for h in soup.find_all(["h6", "h5", "h4"]):
        if heading.lower() in _clean(h.get_text()).lower():
            ul = h.find_next("ul")
            if ul:
                return [_clean(li.get_text()) for li in ul.find_all("li") if _clean(li.get_text())]
    return []


def _description_block(soup: BeautifulSoup) -> str:
    """The Job Description heading is followed by one or more <p> tags."""
    for h in soup.find_all(["h6", "h5", "h4"]):
        if "job description" in _clean(h.get_text()).lower():
            parts: list[str] = []
            for sib in h.find_next_siblings():
                if sib.name in ("h6", "h5", "h4", "hr"):
                    break
                if sib.name == "p":
                    parts.append(str(sib))
            return "".join(parts)
    return ""


def _advertisement_image(soup: BeautifulSoup) -> str | None:
    """The 'View Advertisement' button links to the scanned ad image."""
    for a in soup.find_all("a", href=True):
        if "news_advertisements" in a["href"]:
            href = a["href"]
            return href if href.startswith("http") else f"{BASE}{href}"
    return None


def parse_detail(html: str, row: dict[str, Any]) -> dict[str, Any]:
    """
    Merge the listing row with everything on the detail page into a flat dict
    that maps 1:1 onto the JobRecord fields the ingest API expects.
    """
    soup = BeautifulSoup(html, "html.parser")
    kv = _kv_table(soup)

    title = kv.get("role") or row["title"]
    # "Principal Aquaculturist (PPS-9)" → title + scale
    scale = None
    m = re.search(r"\((PPS[-\s]?\d{1,2}|BPS[-\s]?\d{1,2})\)", title, re.I)
    if m:
        scale = m.group(1).upper().replace(" ", "-")
        title = _clean(re.sub(r"\([^)]*\)\s*$", "", title))

    # Vacancies
    vacancies = None
    if (v := kv.get("total positions", "")) and v.isdigit():
        vacancies = int(v)

    # Salary "495,000 - 500,000"
    salary_min = salary_max = None
    if sal := kv.get("monthly salary", ""):
        nums = [int(n.replace(",", "")) for n in re.findall(r"[\d,]{3,}", sal)]
        if len(nums) >= 2:
            salary_min, salary_max = nums[0], nums[1]
        elif nums:
            salary_min = salary_max = nums[0]

    # Age "21 - 45"
    age_min = age_max = None
    if age := kv.get("age", ""):
        m2 = re.search(r"(\d{2})\s*[-–to]+\s*(\d{2})", age)
        if m2:
            age_min, age_max = int(m2.group(1)), int(m2.group(2))

    # Employment status → our category enum
    status = kv.get("employment status", "").lower()
    if "contract" in status:
        category = "CONTRACT"
    elif "regular" in status or "permanent" in status:
        category = "GOVERNMENT"
    else:
        category = "GOVERNMENT"

    # Qualification / experience live inside the description HTML
    desc_html = _description_block(soup)
    desc_text = BeautifulSoup(desc_html, "html.parser").get_text(" ", strip=True)

    qualification = None
    if m3 := re.search(r"Qualification\s*:\s*(.+?)(?:\s*Experience\s*:|$)", desc_text, re.I):
        qualification = _clean(m3.group(1))[:400]

    experience = None
    if m4 := re.search(r"Experience\s*:\s*(.+)$", desc_text, re.I):
        experience = _clean(m4.group(1))[:400]

    degree_area = _section_list(soup, "Degree Area")
    degree_level = _section_list(soup, "Degree Level")

    district = kv.get("district") or kv.get("division") or "Lahore"
    city = district.title()

    deadline = _parse_dmy(kv.get("last date to apply", "")) or _parse_dmy(row["last_date"])

    # Dedupe key: the portal's own slug is stable across runs, so a job that is
    # edited on the portal keeps the same hash and gets UPDATED, not duplicated.
    source_hash = hashlib.sha256(f"punjab-portal|{row['slug']}".encode()).hexdigest()

    return {
        "title": title,
        "organization": row["department"] or "Government of the Punjab",
        "department": row["project"] or None,
        "city": city,
        "province": "Punjab",
        "newspaper": None,
        "profession": _guess_profession(title, degree_area),
        "category": category,
        "bpsScale": scale,
        "vacancies": vacancies,
        "qualification": qualification,
        "ageMin": age_min,
        "ageMax": age_max,
        "experience": experience,
        "salaryMin": salary_min,
        "salaryMax": salary_max,
        "deadline": deadline,
        "applyUrl": row["url"],
        "sourceUrl": row["url"],
        "sourceName": "Punjab Job Portal",
        "sourceHash": source_hash,
        "tags": _build_tags(scale, degree_area, city),
        "positions": [],
        # Raw material for the AI rewriter — never published verbatim.
        "_raw_description": desc_html,
        "_degree_level": degree_level,
        "_degree_area": degree_area,
        "_ad_image": _advertisement_image(soup),
        "_portal_slug": row["slug"],
    }


PROFESSION_HINTS = {
    "Teaching": ["lecturer", "teacher", "professor", "instructor", "education"],
    "Healthcare": ["nurse", "doctor", "medical", "health", "pharmacist", "technician"],
    "Engineering": ["engineer", "engineering", "civil", "electrical", "mechanical"],
    "IT": ["software", "developer", "programmer", "data", "network", "it "],
    "Finance": ["accounts", "finance", "audit", "budget", "treasurer"],
    "Legal": ["legal", "law", "advocate", "prosecutor"],
    "Clerical": ["clerk", "assistant", "stenographer", "typist"],
}


def _guess_profession(title: str, degree_area: list[str]) -> str | None:
    hay = f"{title} {' '.join(degree_area)}".lower()
    for prof, words in PROFESSION_HINTS.items():
        if any(w in hay for w in words):
            return prof
    return None


def _build_tags(scale: str | None, degree_area: list[str], city: str) -> list[str]:
    tags: list[str] = []
    if scale:
        tags.append(scale)
    tags.extend(degree_area[:2])
    tags.append(city)
    tags.append("Punjab")
    # de-dupe, keep order
    seen: set[str] = set()
    return [t for t in tags if not (t.lower() in seen or seen.add(t.lower()))][:6]


# ─────────────────────────────────────────────────────────────────────
# Public entry point — called by scraper.py
# ─────────────────────────────────────────────────────────────────────


def collect(limit: int = 40, fetch_details: bool = True) -> list[dict[str, Any]]:
    """
    Fetch the Punjab portal and return fully-parsed job dicts.

    `fetch_details=False` skips the per-job detail page (faster, but you lose
    qualification, salary, age and the exact deadline).
    """
    log.info("Fetching Punjab Job Portal (%s)", LIST_URL)
    html = fetch(LIST_URL)
    if not html:
        log.error("  could not reach the Punjab portal — 0 jobs this run")
        return []

    rows = parse_listing(html)
    if not rows:
        return []

    jobs: list[dict[str, Any]] = []
    for i, row in enumerate(rows[:limit], 1):
        log.info("  [%d/%d] %s", i, min(len(rows), limit), row["title"][:60])

        if not fetch_details:
            jobs.append(
                {
                    "title": row["title"],
                    "organization": row["department"] or "Government of the Punjab",
                    "department": row["project"] or None,
                    "city": "Lahore",
                    "province": "Punjab",
                    "category": "GOVERNMENT",
                    "deadline": _parse_dmy(row["last_date"]),
                    "applyUrl": row["url"],
                    "sourceUrl": row["url"],
                    "sourceName": "Punjab Job Portal",
                    "sourceHash": hashlib.sha256(
                        f"punjab-portal|{row['slug']}".encode()
                    ).hexdigest(),
                    "tags": ["Punjab"],
                    "positions": [],
                    "_raw_description": "",
                }
            )
            continue

        detail_html = fetch(row["url"])
        if not detail_html:
            log.warning("    detail page unreachable, using listing row only")
            continue

        jobs.append(parse_detail(detail_html, row))

    log.info("  → %d Punjab jobs ready", len(jobs))
    return jobs


if __name__ == "__main__":
    # Quick manual test:  python punjab_parser.py
    logging.basicConfig(level=logging.INFO, format="%(levelname)-7s %(message)s")
    import json

    for j in collect(limit=3)[:3]:
        print(json.dumps({k: v for k, v in j.items() if not k.startswith("_")}, indent=2))
