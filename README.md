# JobKhabri.pk — Production Source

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
│   │   ├── jobs/[slug]/       # job detail + JobPosting JSON-LD
│   │   ├── [kind]/[slug]/     # city | province | newspaper | organization | profession
│   │   ├── search/            # search results (noindex)
│   │   ├── about/ contact/ privacy-policy/ disclaimer/ terms-and-conditions/
│   │   └── api/
│   │       ├── ingest/        # POST — scraper publishes here
│   │       ├── jobs/          # GET  — public read API
│   │       ├── subscribe/     # POST — job alerts
│   │       ├── contact/       # POST — contact form
│   │       └── cron/expire/   # GET  — expire past-deadline jobs
│   ├── components/            # Header, Footer, JobCard, AdSlot
│   └── lib/                   # db.ts, seo.ts, schema.ts
├── scraper/
│   ├── scraper.py             # fetch → extract → AI rewrite → publish
│   └── requirements.txt
├── .env.example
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

## Scraper

```bash
cd scraper
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
playwright install chromium

python scraper.py --dry-run --limit 2   # test without publishing
python scraper.py                       # full run
```

Cron (daily 06:00 PKT):

```cron
0 6 * * * cd /srv/jobkhabri/scraper && /srv/jobkhabri/venv/bin/python scraper.py >> logs/cron.log 2>&1
0 1 * * * curl -s -H "Authorization: Bearer $CRON_SECRET" https://jobkhabri.pk/api/cron/expire
```

## Deploy

See `DEPLOYMENT.md` for the full Vercel + Neon + cron walkthrough, AdSense setup
and the launch checklist.
