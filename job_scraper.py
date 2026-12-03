import os
import json
import requests
from typing import List, Optional
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

# ==========================================
# 1. API KEYS SETUP
# ==========================================
SERPER_API_KEY = os.getenv("SERPER_API_KEY", "APNI_SERPER_API_KEY_YAHAN_DALEIN")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "APNI_GEMINI_API_KEY_YAHAN_DALEIN")

client = genai.Client(api_key=GEMINI_API_KEY)

# ==========================================
# 2. JSON OUTPUT STRUCTURE (Pydantic Schema)
# ==========================================
class JobItem(BaseModel):
    title: str = Field(description="Job ka mukammal title (e.g., Assistant Director, Lecturer)")
    organization: str = Field(description="Department, company, ya ministry ka naam")
    location: str = Field(description="Shehar ya province ka naam (e.g., Lahore, Punjab, Islamabad)")
    category: str = Field(description="Government, Private, ya Newspaper")
    qualification: Optional[str] = Field(description="Required education (e.g., Bachelors, Masters, Matric)")
    last_date: Optional[str] = Field(description="Apply karne ki aakhri tareekh (YYYY-MM-DD ya text)")
    source_url: str = Field(description="Original job post ka link")

class JobList(BaseModel):
    jobs: List[JobItem]

# ==========================================
# 3. GOOGLE SE JOBS SEARCH KARNA (Serper API)
# ==========================================
def search_latest_jobs(query: str, num_results: int = 5) -> list:
    url = "https://google.serper.dev/search"
    payload = json.dumps({
        "q": query,
        "gl": "pk",       # Pakistan ke results ke liye
        "hl": "en",
        "tbs": "qdr:d",   # Sirf pichle 24 ghanton ki jobs ('qdr:w' for past week)
        "num": num_results
    })
    headers = {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json"
    }
    response = requests.post(url, headers=headers, data=payload)
    response.raise_for_status()
    return response.json().get("organic", [])

# ==========================================
# 4. WEBPAGE KA TEXT NIKAALNA (Jina Reader - Free)
# ==========================================
def fetch_clean_page_text(target_url: str) -> str:
    try:
        # Jina Reader kisi bhi URL ka clean text/markdown de deta hai
        jina_url = f"https://r.jina.ai/{target_url}"
        resp = requests.get(jina_url, timeout=15)
        if resp.status_code == 200:
            # Token bachane ke liye pehle 6000 characters lein
            return resp.text[:6000]
    except Exception as e:
        print(f"Page fetch error ({target_url}): {e}")
    return ""

# ==========================================
# 5. GEMINI SE STRUCTURED JSON BANWANA
# ==========================================
def extract_jobs_with_gemini(raw_text: str, source_url: str) -> List[dict]:
    prompt = f"""
    Neeche diye gaye webpage text se Pakistan ki latest jobs ki maloomat nikaalein.
    Agar is text mein multiple vacancies hain toh sab ko alag alag list karein.
    Agar koi valid job nahi hai toh khali list return karein.
    
    Source URL: {source_url}
    
    Webpage Content:
    {raw_text}
    """
    
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=JobList,
            temperature=0.1,
        ),
    )
    
    parsed_data = json.loads(response.text)
    return parsed_data.get("jobs", [])

# ==========================================
# 6. MAIN PIPELINE CHALAYEIN
# ==========================================
def run_job_pipeline():
    search_queries = [
        "latest government jobs in Pakistan today",
        "PPSC FPSC NTS latest jobs advertisement",
        "Jang Dawn newspaper jobs today Pakistan"
    ]
    
    all_extracted_jobs = []
    visited_urls = set()

    for query in search_queries:
        print(f"\n🔍 Searching: {query}")
        results = search_latest_jobs(query, num_results=4)
        
        for item in results:
            link = item.get("link")
            if not link or link in visited_urls:
                continue
            visited_urls.add(link)
            
            print(f"📄 Reading: {link}")
            page_text = fetch_clean_page_text(link)
            
            # Agar page block ho toh Google ka snippet hi use kar lein
            if not page_text:
                page_text = f"Title: {item.get('title')}\nSnippet: {item.get('snippet')}"
            
            try:
                jobs = extract_jobs_with_gemini(page_text, link)
                all_extracted_jobs.extend(jobs)
                print(f"✅ {len(jobs)} jobs extracted!")
            except Exception as e:
                print(f"❌ Gemini error: {e}")

    # Final JSON file mein save karein
    with open("jobs.json", "w", encoding="utf-8") as f:
        json.dump(all_extracted_jobs, f, indent=2, ensure_ascii=False)
    
    print(f"\n🎉 Total {len(all_extracted_jobs)} jobs 'jobs.json' mein save ho gayi hain!")

if __name__ == "__main__":
    run_job_pipeline()
