# JobKhabri.pk — Deployment Guide

Everything needed to take this from source to a live, AdSense-ready site.

---

## 0. Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 20 LTS | Vercel default is fine |
| PostgreSQL | 15+ | Neon free tier is enough to start |
| Python | 3.11+ | Only for the scraper host |
| Domain | — | `jobkhabri.pk` (or `.com`) |
| Gemini API key | — | aistudio.google.com — free tier covers ~1,500 req/day |

---

## 1. Database (Neon — 5 minutes)

1. Create a project at **neon.tech** → copy the pooled connection string.
2. It looks like:
   ```
   postgresql://user:pass@ep-xxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. Paste it into `.env` as `DATABASE_URL`.

```bash
npx prisma db push      # creates all tables
npm run db:seed         # 6 sample jobs so the site isn't empty
```

> **Why Neon:** serverless Postgres with connection pooling — required because
> Vercel serverless functions open a new connection per invocation. A plain
> Postgres without a pooler will exhaust connections under load.

---

## 2. Deploy the Next.js app (Vercel)

```bash
npm i -g vercel
vercel link
vercel env add DATABASE_URL production
vercel env add INGEST_API_KEY production
vercel env add NEXT_PUBLIC_SITE_URL production
vercel --prod
```

Or connect the GitHub repo in the Vercel dashboard — build command
`npm run build`, output is auto-detected.

**Environment variables to set in Vercel:**

| Key | Value |
|---|---|
| `DATABASE_URL` | Neon pooled string |
| `NEXT_PUBLIC_SITE_URL` | `https://jobkhabri.pk` |
| `NEXT_PUBLIC_SITE_NAME` | `JobKhabri.pk` |
| `INGEST_API_KEY` | `openssl rand -hex 32` |
| `CRON_SECRET` | `openssl rand -hex 32` |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | `ca-pub-…` (after approval) |
| `NEXT_PUBLIC_ADSENSE_SLOT_HEADER` | slot id |
| `NEXT_PUBLIC_ADSENSE_SLOT_INLINE` | slot id |
| `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR` | slot id |
| `NEXT_PUBLIC_ADSENSE_SLOT_FOOTER` | slot id |

### Custom domain

Vercel → Project → Settings → Domains → add `jobkhabri.pk` and `www.jobkhabri.pk`.
At your registrar set:

```
A      @      76.76.21.21
CNAME  www    cname.vercel-dns.com
```

SSL is issued automatically within a few minutes.

---

## 3. Scraper host (any small VPS)

The scraper needs a persistent process with Chromium — Vercel serverless is not
suitable. A $5 Hetzner/Contabo VPS or a Railway worker both work.

```bash
# On the VPS
sudo apt update && sudo apt install -y python3.11 python3.11-venv git
git clone <your-repo> /srv/jobkhabri && cd /srv/jobkhabri/scraper

python3.11 -m venv /srv/jobkhabri/venv
source /srv/jobkhabri/venv/bin/activate
pip install -r requirements.txt
playwright install --with-deps chromium
```

Create `/srv/jobkhabri/scraper/.env`:

```env
SITE_URL=https://jobkhabri.pk
INGEST_API_KEY=<same value as Vercel>
AI_PROVIDER=gemini
GEMINI_API_KEY=<your key>
GEMINI_MODEL=gemini-2.0-flash
SCRAPER_MAX_JOBS_PER_RUN=40
SCRAPER_HEADLESS=true
```

Test:

```bash
python scraper.py --dry-run --source fpsc --limit 2
```

### Cron

```bash
crontab -e
```

```cron
# Scrape + publish every morning at 06:00 PKT
0 6 * * * cd /srv/jobkhabri/scraper && /srv/jobkhabri/venv/bin/python scraper.py >> logs/cron.log 2>&1

# Expire past-deadline jobs at 01:00 PKT
0 1 * * * curl -s -H "Authorization: Bearer YOUR_CRON_SECRET" https://jobkhabri.pk/api/cron/expire
```

> **Timezone:** the VPS is usually UTC. `0 6 * * *` in UTC = 11:00 PKT.
> For 06:00 PKT use `0 1 * * *` (UTC) or set `CRON_TZ=Asia/Karachi` at the top
> of the crontab.

---

## 4. Google Search Console + indexing

1. Add the property `https://jobkhabri.pk` in **search.google.com/search-console**.
2. Verify with the DNS TXT record (fastest, survives redeploys).
3. Submit `https://jobkhabri.pk/sitemap.xml`.
4. Use **URL Inspection → Request Indexing** on the homepage and 3–5 job pages.

The sitemap regenerates hourly and includes every `PUBLISHED` job.

### Google Jobs eligibility checklist

Google Jobs requires, per job page:

- [x] `JobPosting` JSON-LD with `title`, `description`, `datePosted`,
      `hiringOrganization`, `jobLocation` — all present in `src/lib/schema.ts`
- [x] `validThrough` set from the deadline (jobs drop out automatically after)
- [x] `baseSalary` when salary is known
- [x] `employmentType` mapped from the category
- [x] `directApply: false` — we link out, we don't take applications
- [x] Page is indexable and not behind a login
- [x] Description is substantial (300+ words of original text)

Validate at **search.google.com/test/rich-results** before launch.

---

## 5. AdSense setup

### Before you apply

AdSense rejects thin or scraped sites. Make sure you have:

- [x] 5 required pages: About, Contact, Privacy Policy, Disclaimer, Terms
- [x] 30+ published job posts with original descriptions
- [x] Working navigation and no broken links
- [x] A real domain (not a subdomain), live for 2+ weeks
- [x] No copied text — the AI rewriter enforces this

### Apply

1. **adsense.google.com** → Add site → `jobkhabri.pk`.
2. Paste the verification snippet — it's already wired: set
   `NEXT_PUBLIC_ADSENSE_CLIENT` and the script loads in `layout.tsx`.
3. Wait for review (typically 2–14 days).

### After approval

Create four display units in AdSense and paste the slot IDs into Vercel env vars:

| Slot | Placement | Recommended size |
|---|---|---|
| Header | Below the hero, above the job list | Responsive / 970×90 |
| Inline | After the 4th job card and mid-article | Responsive |
| Sidebar | Sticky, top of the right column | 300×250 or 300×600 |
| Footer | Above the footer | 728×90 |

`AdSlot.tsx` renders a labelled placeholder whenever the client ID is unset, so
the layout never shifts between pre- and post-approval.

### Policy notes

- Never place an ad above the H1 or inside the job table.
- Keep at least 3 ad units per page — more than 4 hurts Core Web Vitals.
- The sidebar unit is `position: sticky`; on mobile the sidebar stacks below the
  content, so it never covers text.

### Ezoic (optional, higher RPM)

1. Sign up at **ezoic.com** and add the domain.
2. Ezoic requires Cloudflare — point your nameservers to Cloudflare first.
3. Replace the AdSense script in `layout.tsx` with Ezoic's integration script,
   or run both (Ezoic mediates AdSense).
4. Ezoic's Site Speed Accelerator handles caching; disable Vercel's edge cache
   for HTML if you see stale pages.

---

## 6. Performance targets

| Metric | Target | How |
|---|---|---|
| LCP | < 2.0 s | ISR + no hero image, system fonts preconnected |
| CLS | < 0.05 | Fixed-height ad placeholders |
| INP | < 200 ms | Minimal client JS (only AdSlot + search filter) |
| Page weight | < 120 KB | No framework CSS, no icon library |

Run **PageSpeed Insights** on the homepage and one job page after deploy.

---

## 7. Launch checklist

```
[ ] DATABASE_URL set, prisma db push run, seed loaded
[ ] Site loads on the custom domain over HTTPS
[ ] /sitemap.xml returns XML with job URLs
[ ] /robots.txt points at the sitemap
[ ] Job page passes the Rich Results Test (JobPosting detected)
[ ] All 5 legal pages reachable from the footer
[ ] Mobile: nav collapses, tables scroll, no horizontal overflow
[ ] Scraper dry-run produces valid JSON
[ ] Cron installed and one manual run published a job
[ ] Search Console verified, sitemap submitted
[ ] AdSense application submitted
[ ] Analytics installed (Plausible or GA4)
[ ] Backup: Neon point-in-time restore enabled
```

---

## 8. Ongoing operations

| Task | Frequency | Command |
|---|---|---|
| Scrape + publish | Daily 06:00 | cron |
| Expire old jobs | Daily 01:00 | cron |
| Check scraper report | Daily | `ls scraper/logs/report-*.json` |
| Review Search Console errors | Weekly | dashboard |
| Prune jobs older than 12 months | Monthly | `UPDATE "Job" SET status='ARCHIVED' WHERE "publishedAt" < now() - interval '12 months';` |
| Rotate INGEST_API_KEY | Quarterly | update Vercel + scraper `.env` |

---

## 9. Troubleshooting

**`PrismaClientInitializationError` on Vercel**
→ `DATABASE_URL` must be the *pooled* Neon string (`-pooler` in the host).

**Scraper publishes 0 jobs**
→ Run `--dry-run` first. If the AI returns invalid JSON, check the API key and
quota. If `collect_ads` returns 0, the source changed its HTML — add a
per-source parser in `SOURCES`.

**Jobs not appearing in Google Jobs**
→ Rich Results Test the page. Most common cause: `validThrough` already passed,
or `description` under 100 characters.

**AdSense "low value content"**
→ Publish more original job posts (30+), add the guides section, and make sure
no page is a near-duplicate of another.

**Sitemap shows old jobs**
→ `revalidate = 3600` on `sitemap.ts`; a redeploy forces a rebuild.
