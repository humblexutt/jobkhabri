# JobKhabri.pk — v3 Changes (1 December 2026)

Ye file batati hai ke is round mein kya kya badla, kyun badla, aur aap ko kya deploy karna hai.

---

## 1. Live site check — jo masle mile aur theek kiye

Site chalu thi (`https://jobkhabri-mu.vercel.app/`), lekin 4 asli masle the:

| # | Masla | Kya hua tha | Hal |
|---|-------|-------------|-----|
| 1 | **Sitemap aur canonical galat domain par** | `SITE_URL` hardcoded `https://jobkhabri.pk` tha. Jab tak domain connect nahi hua, sitemap aur har page ka canonical ek aisi site ko point kar raha tha jo exist nahi karti — Google aise pages ko drop kar deta hai. | `src/lib/seo.ts` ab `NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` → `VERCEL_URL` → localhost ke tarteeb se uthata hai. Domain connect karne ke baad sirf env var set karna hai. |
| 2 | **`/guides/*` pages 404 de rahe the** | Footer mein "CV Writing Guide", "Interview Tips", "Test Preparation" ke links the magar pages maujood nahi the. AdSense ke liye original content bhi zaroori hai. | `src/app/guides/[slug]/page.tsx` bana — 3 mukammal guides, Article schema ke saath, sitemap mein bhi shamil. |
| 3 | **Title mein BPS aur posts do dafa** | Scraper jo title laata hai usme pehle se `(BPS-17)` hota hai, phir card wahi suffix dobara laga deta tha → `Lecturer Physics (BPS-17) — 214 Posts (BPS-17) — 214 Posts`. | `cleanTitle()` aur `displayTitle()` `src/lib/seo.ts` mein. JobCard aur job detail page dono ab inhi se guzarte hain. |
| 4 | **Purani job update nahi hoti thi** | Ingest API duplicate dekh kar `skipped` return kar deta tha. Deadline barhne ya vacancies badalne par bhi site par purana data rehta tha. | Ingest API ab badli hui job ko **update** karta hai (deadline, vacancies, qualification, title compare karke). Deadline aage barhe to job dobara `PUBLISHED` ho jati hai. |

**Jo cheezein theek thin (koi tabdeeli nahi):** saare 7 pages HTTP 200, JobPosting JSON-LD maujood, `[Check Official Ad]` placeholders jagah par, mobile par horizontal overflow nahi.

---

## 2. Design change — har card ka alag border + hover glow

Aap ne kaha tha: *"sab cards ke borders mukhtalif colors ke hone chahiye, aur mouse aaye to border glow kare."*

**Kya kiya:**

- 8 rangon ka palette banaya: green, blue, yellow, purple, pink, cyan, orange, violet.
- Har card ko `nth-child(8n+N)` se apna rang milta hai — list neeche jate hue rang badalte rehte hain, aur 8 ke baad wapas green se shuru.
- **Resting state:** border apne rang mein, 85% opacity — halka magar saaf nazar aata hai.
- **Hover:** border poora rang pakadta hai + teen layer ka glow (`box-shadow`), background halka sa roshan, aur card 2px khisakta hai.
- **Keyboard focus** par bhi wahi glow (`:focus-within` / `:focus-visible`) — accessibility ke liye.

**Kis kis par lagaya:**

| Element | File | Rang |
|---|---|---|
| Job cards (`.job`) | `globals.css` + demo `styles.css` | 8 rang cycle |
| Category cards (`.cat`) — city, province, newspaper, org, profession | dono | 8 rang cycle |
| Sidebar panels (`.panel`) | dono | 8 rang cycle |
| Job detail header (`.detail-head`) | dono | blue |
| Apply box (`.applybox`) | dono | green |

**Ahem:** pehli koshish mein border ka alpha `.34` tha — screenshot mein rang nazar hi nahi aaye. `.85` karne par saaf dikhe. Ye maine browser mein `getComputedStyle` se verify kiya, sirf code dekh kar nahi chhora.

---

## 3. Naya scraper source — Punjab Job Portal

**Source:** `https://jobs.punjab.gov.pk/new_recruit/jobs`

### Pehle ek zaroori baat

Ye site **sirf Pakistan ke andar se** khulti hai. Sandbox, GitHub runners, aur Vercel — teeno bahar hain, is liye direct connection refuse hota hai (404 nahi, connection hi nahi banti). Is liye maine:

1. Wayback Machine se asli HTML nikala aur uska structure parha,
2. parser us asli markup ke against likha aur test kiya,
3. scraper mein **do-tarfa fetch** daala: pehle live site, na chale to Wayback snapshot.

### Page ka asli structure (jo parser parhta hai)

**Listing page** — `table#myTable` ke andar har `<tr>`:

```
<td data-label="Job Title">  <a href=".../job_detail/SLUG">Title</a>
<td data-label="Department"> Punjab Fisheries Department
<td data-label="Project">    Establishment of Aquaculture Business Hub at Lahore
<td data-label="Province">   PUNJAB
<td>                         20-Apr-2026          ← last date
<td>                         [Apply button]
```

**Detail page** — do key/value tables + description block:

```
Division / District / Industry / Project / Total Positions /
Employment Status / Role / Monthly Salary / Job Posted / Level / Last Date to Apply
+ Preferred Candidates table: Years of Experience / Gender / Age
+ <h6>Job Description</h6> → <p><strong>Qualification:</strong> ... <strong>Experience:</strong> ...
+ <h6>Degree Level</h6> / <h6>Degree Area</h6> → <ul class="additional-requirements">
+ "View Advertisement" → scanned ad image ka link
```

### Parser kya nikalta hai

`scraper/punjab_parser.py` — 400+ lines, sirf is site ke liye:

- **Title** — `(PPS-9)` jaise suffix alag kar ke `bpsScale` mein daalta hai
- **Vacancies** — "Total Positions" se
- **Salary** — "495,000 - 500,000" ko `salaryMin` / `salaryMax` mein todta hai
- **Age** — "21 - 45" ko `ageMin` / `ageMax` mein (ye **doosri** table mein hota hai — pehli table parhne se ye miss ho jata tha, is liye dono tables merge kiye)
- **Deadline** — `20-04-2026` → ISO 8601
- **Qualification / Experience** — description ke `<strong>` labels se
- **Degree Level / Degree Area** — `additional-requirements` list se
- **City** — District se, **Province** — Punjab
- **Profession** — title aur degree area se guess (Teaching / Healthcare / Engineering / IT / Finance / Legal / Clerical)
- **Ad image** — scanned advertisement ka URL

### Duplicate ka hal

`sourceHash = sha256("punjab-portal|" + portal_slug)`. Portal ka apna slug stable hai, is liye:

- **Nayi job** → create
- **Wahi job, kuch nahi badla** → skip (koi duplicate nahi)
- **Wahi job, deadline/vacancies badle** → **update** (yahi aap ne maanga tha)

### Rozana chalana

`.github/workflows/scraper.yml` mein Punjab pehla source hai:

```yaml
run: python scraper.py --source punjab --source fpsc --source ppsc --source nts
```

Roz subah **6:00 PKT** (01:00 UTC) GitHub ke free servers par chalta hai.

### Test kya hua

Asli HTML par chalaya — **61 rows** parse hui, detail page se saare fields sahi aaye:

```
title: Principal Aquaculturist | scale: PPS-9 | vac: 2 | age: 21-45
deadline: 2026-04-20T23:59:59+00:00
qual: PhD/ M.Phil./ M.Sc./ BS in Zoology, Fisheries & Aquaculture from HEC recognized university
```

---

## 4. Deploy kya karna hai

### A. Vercel par (site)

```bash
git add .
git commit -m "v3: card colours + hover glow, guides pages, canonical fix, Punjab parser"
git push
```

Vercel khud build kar dega. **Build ke baad ye 3 env vars check karein** (Settings → Environment Variables):

| Variable | Value | Kyun |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://jobkhabri-mu.vercel.app` (abhi) → `https://jobkhabri.pk` (domain ke baad) | Sitemap aur canonical isi par banenge |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | `ca-pub-XXXX` (agar AdSense mil gaya) | Warna khali "AD" boxes |
| `NEXT_PUBLIC_ADSENSE_SLOT_INLINE` / `_SIDEBAR` | slot IDs | In-article aur sidebar ads |

### B. GitHub par (scraper)

1. `scraper/punjab_parser.py` repo mein upload karein (naya file hai)
2. `scraper/scraper.py` update karein
3. `.github/workflows/scraper.yml` update karein
4. **Settings → Secrets → Actions** mein `PUNJAB_PROXY` add karein (agar Pakistan ka proxy hai)

### C. Pakistan proxy (optional magar recommended)

Bina proxy ke scraper Wayback se purana data laayega. Taaza data ke liye:

- Koi Pakistani VPS (Rs 800–1500/mahina) le kar us par `squid` ya `tinyproxy` chalayein
- Ya koi commercial Pakistani residential proxy
- Phir `PUNJAB_PROXY="http://user:pass@host:port"` secret mein daal dein

**Ya** — sab se aasan: scraper ko Pakistani VPS par cron se chalayein, GitHub Actions ki zaroorat hi nahi.

---

## 5. Jo main verify nahi kar saka

| Cheez | Kyun |
|---|---|
| Next.js build / typecheck | Sandbox mein `node_modules` aur database nahi. Aap ke machine ya Vercel par pehli build hi asli test hogi. |
| `/setup` page live | Deploy ke baghair test nahi ho sakta. |
| Punjab scraper **live site** par | Site geo-blocked hai. Parser asli HTML (Wayback snapshot) par test kiya — 61 rows sahi. Live par pehli dafa chalane par agar 0 jobs aayen, `PUNJAB_PROXY` set karein. |
| Hover glow ka asli mouse test | Browser mein `getComputedStyle` se border colours confirm kiye (green/blue/yellow/purple alag alag), aur CSS rule maujood hai. Magar asli mouse hover main simulate nahi kar saka. |
| Domain / DNS | Aap ke account se hoga. |

---

## 6. Demo pages (design dekhne ke liye)

Live Vercel site par abhi purana design hai — naya design dekhne ke liye:

- **Homepage:** `webpages/jobkhabri_v2/index.html`
- **Job detail:** `webpages/jobkhabri_v2/job-fpsc-assistant-director.html`
- **Naya guide:** `webpages/jobkhabri_v2/guide-cv-writing.html`

Vercel par push karne ke baad wahi design live site par aa jayega.
