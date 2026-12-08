import json
import time
import pandas as pd
from datetime import datetime, timedelta
from jobspy import scrape_jobs

locations = ["Kasur", "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Pakistan"]
all_jobs = []

for loc in locations:
    print(f"Searching jobs in {loc}...")
    # 1. LinkedIn (Guest Mode)
    try:
        li_jobs = scrape_jobs(
            site_name=["linkedin"],
            search_term="",
            location=loc,
            results_wanted=30,
            hours_old=24,
            linkedin_fetch_description=False
        )
        if not li_jobs.empty:
            all_jobs.append(li_jobs)
    except Exception as e:
        print(f"LinkedIn skip ({loc}): {e}")

    time.sleep(2)

    # 2. Indeed & Google Jobs (Guest Mode)
    try:
        ig_jobs = scrape_jobs(
            site_name=["indeed", "google"],
            search_term="hiring",
            google_search_term=f"jobs in {loc} posted today",
            location=loc,
            country_indeed="Pakistan",
            results_wanted=30,
            hours_old=24
        )
        if not ig_jobs.empty:
            all_jobs.append(ig_jobs)
    except Exception as e:
        print(f"Indeed/Google skip ({loc}): {e}")

    time.sleep(2)

formatted_jobs = []
default_last_date = (datetime.now() + timedelta(days=15)).strftime("%Y-%m-%d")

if all_jobs:
    final_df = pd.concat(all_jobs, ignore_index=True).drop_duplicates(subset=["job_url"])
    
    for _, row in final_df.iterrows():
        title = str(row.get("title", "")).strip()
        company = str(row.get("company", "Private Organization")).strip()
        if company == "nan" or not company:
            company = "Private Organization"
            
        loc_val = str(row.get("location", "Pakistan")).strip()
        if loc_val == "nan" or not loc_val:
            loc_val = "Pakistan"
            
        url = str(row.get("job_url", "")).strip()
        logo = str(row.get("company_logo", "")).strip()
        if logo == "nan":
            logo = ""

        if title and url.startswith("http"):
            formatted_jobs.append({
                "title": title,
                "organization": company,
                "location": loc_val,
                "category": "Private",
                "qualification": "See Details",
                "last_date": default_last_date,
                "source_url": url,
                "logo": logo
            })

with open("jobs.json", "w", encoding="utf-8") as f:
    json.dump(formatted_jobs, f, ensure_ascii=False, indent=2)

print(f"Total {len(formatted_jobs)} jobs saved to jobs.json!")
