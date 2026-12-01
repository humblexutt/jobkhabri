# JobKhabri.pk — Automated Pakistani Job Portal

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR-USERNAME%2Fjobkhabri&env=DATABASE_URL,NEXT_PUBLIC_SITE_URL,INGEST_API_KEY,SETUP_SECRET,CRON_SECRET&envDescription=Neon%20connection%20string%20aur%20random%20secrets%20—%20poori%20tafseel%20.env.example%20mein%20hai&envLink=https%3A%2F%2Fgithub.com%2FYOUR-USERNAME%2Fjobkhabri%2Fblob%2Fmain%2F.env.example&project-name=jobkhabri&repository-name=jobkhabri)

> **Coding nahi aati?** 👉 **[DEPLOY-SIMPLE-URDU.md](DEPLOY-SIMPLE-URDU.md)** parhein — har step Roman Urdu mein, screenshot-style, koi command line nahi.

---

A fully automated Pakistani job portal: Next.js 14 (App Router) + PostgreSQL/Prisma
+ a Python scraper that rewrites newspaper ads with an LLM and auto-publishes them.

## Folder structure

```
jobkhabri/
├── prisma/
│   ├── schema.prisma          # Job, Position, Source, IngestLog, Subscriber
│   └── seed.ts                # 6 realistic seed jobs
├── src/
│   ├── app/
│   │   ├── layout.tsx         # root layout, metadata, AdSense script
│   │   ├── page.tsx           # homepage (ISR 5 min)
│   │   ├── globals.css        # design system
│   │   ├── sitemap.ts         # dynamic XML sitemap
│   │   ├── robots.ts          # robots.txt
│   │   ├── setup/             # ★ browser se tables banane ka page
│   │   ├── jobs/[slug]/       # job detail + JobPosting JSON-LD
│   │   ├── [kind]/[slug]/     # city | province | newspaper | organization | profession
│   │   ├── search/            # search results (noindex)
│   │   ├── about/ contact/ privacy-policy/ disclaimer/ terms-and-conditions/
│   │   └── api/
│   │       ├── setup/         # ★ POST — tables banata hai (browser se)
│   │       ├── setup/seed/    # ★ POST — sample jobs daalta hai
│   │       ├── ingest/        # POST — scraper publishes here
│   │       ├── jobs/          # GET  — public read API
│   │       ├── subscribe/     # POST — job alerts
│   │       ├── contact/       # POST — contact form
│   │       └── cron/
│   │           ├── expire/    # GET  — expire past-deadline jobs
│   │           └── scrape/    # GET  — GitHub Actions ko trigger karta hai
│   ├── components/            # Header, Footer, JobCard, AdSlot
│   └── lib/                   # db.ts, seo.ts, schema.ts
├── scraper/
│   ├── scraper.py             # fetch → extract → AI rewrite → publish
│   └── requirements.txt
├── .github/workflows/
│   └── scraper.yml            # ★ rozana scraping (GitHub ke free servers par)
├── vercel.json                # ★ cron schedules + region
├── .env.example               # ★ har variable ki wazahat
├── DEPLOY-SIMPLE-URDU.md      # ★ step-by-step, Roman Urdu
├── MERI-MADAD-KYA-CHAHIYE.md  # ★ 3 cheezein jo aap ko khud karni hain
├── DEPLOYMENT.md              # technical reference (English)
├── next.config.mjs
├── package.json
└── tsconfig.json
```

## Quick start (local)

```bash
# 1. Install
npm install
cp .env.example .env        # fill DATABASE_URL + INGEST_API_KEY + GEMINI_API_KEY

# 2. Database
npx prisma db push
npm run db:seed

# 3. Run
npm run dev                 # http://localhost:3000
```

## Deploy (bina command line)

1. GitHub par repo banayein, code upload karein
2. Neon par free database banayein, connection string copy karein
3. Vercel par import karein, environment variables daalein
4. Deploy ke baad `https://aapki-site.vercel.app/setup` kholein → secret daalein → "Tables banayein" → "Sample jobs daalein"
5. Domain connect karein
6. GitHub Actions secrets daalein → rozana scraping khud shuru

Poori tafseel: **[DEPLOY-SIMPLE-URDU.md](DEPLOY-SIMPLE-URDU.md)**

## Scraper (manual run)

```bash
cd scraper
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium

python scraper.py --dry-run --limit 2   # test without publishing
python scraper.py                       # full run
```

Vercel par Python nahi chalta, is liye production mein scraping **GitHub Actions**
se hoti hai (`.github/workflows/scraper.yml`) — bilkul muft, roz subah 06:00 PKT.

## Environment variables

Har variable ki poori wazahat `.env.example` mein hai. Sab se zaroori 6:

| Variable | Kahan se | Kya hota hai agar na ho |
|---|---|---|
| `DATABASE_URL` | neon.tech (pooled) | Site khali, koi job nahi |
| `NEXT_PUBLIC_SITE_URL` | Aap khud | Sitemap mein ghalat links |
| `INGEST_API_KEY` | randomkeygen.com | Scraper 401 error |
| `SETUP_SECRET` | Aap khud | `/setup` page 404 |
| `CRON_SECRET` | Aap khud | Cron routes khule |
| `GEMINI_API_KEY` | aistudio.google.com | AI rewrite band |

## Deploy

See `DEPLOYMENT.md` for the full technical walkthrough, AdSense setup
and the launch checklist.
