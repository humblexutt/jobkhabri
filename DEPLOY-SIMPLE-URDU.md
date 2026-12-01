# JobKhabri.pk — Deploy Karne Ka Aasaan Tareeqa

**Ye guide un logon ke liye hai jinhein coding nahi aati.**

Aap ko sirf browser chahiye. Koi command line nahi, koi terminal nahi, koi code nahi.
Har step par likha hai: **kya karna hai**, **kahan click karna hai**, **kya likhna hai**,
aur **kya nazar aana chahiye**.

**Kitna waqt lagega:** taqreeban 60 se 90 minute (pehli dafa).
**Kitna kharcha hoga:** zero. Sab kuch free plan par ho jayega.

---

## Shuru karne se pehle — 3 cheezein

Ye 3 cheezein aap ko khud karni hongi, main aap ki taraf se nahi kar sakta
(kyunke inke liye aap ka email aur paisa chahiye):

1. **Ek email address** — Gmail theek hai
2. **Ek debit/credit card** — sirf domain khareedne ke liye (~Rs 3,000 saal ka).
   Vercel, Neon, GitHub — sab free hain, card nahi chahiye.
3. **Thora sabr** — pehli dafa har cheez nayi lagti hai, ye normal hai

Baqi sab kuch main ne pehle se tayyar kar diya hai. Aap ko sirf copy-paste karna hai.

---

## Guide ka naqsha

| Step | Kya karna hai | Waqt |
|---|---|---|
| 1 | GitHub par account aur code upload | 15 min |
| 2 | Neon par free database | 5 min |
| 3 | Vercel par account aur import | 10 min |
| 4 | Environment variables paste karna | 10 min |
| 5 | Deploy button aur site ka link | 5 min |
| 6 | Database tables banana (browser se) | 5 min |
| 7 | Domain JobKhabri.pk connect karna | 20 min |
| 8 | Rozana scraper chalana | 10 min |
| 9 | Google Search Console | 10 min |

---

# STEP 1 — GitHub par account aur code upload

GitHub ek almari ki tarah hai jahan aap ka code rakha jata hai. Vercel wahan se
code utha kar site banata hai. **Command line ki zaroorat nahi** — browser se
drag-and-drop ho jayega.

### 1.1 Account banayein

1. Browser mein kholein: **https://github.com/signup**
2. Apna email daalein → **Continue**
3. Password banayein (kam az kam 8 characters) → **Continue**
4. Username chunein — chhota aur saaf rakhein, jaise `jobkhabri` ya `ali786`
   *(ye aap ka public naam hoga, is liye soch kar chunein)*
5. Email verification code aayega → daalein
6. "Free" plan chunein (default hota hai) → **Continue**

**Kya nazar aana chahiye:** GitHub ka homepage, upar right corner mein aap ka
chhota round photo/icon.

### 1.2 Naya repository banayein

Repository ka matlab "project ka folder".

1. Upar right corner mein **+** ka nishan → **New repository**
2. **Repository name** mein likhein: `jobkhabri`
3. **Description** (optional): `Pakistani job portal`
4. **Public** ko tick karein *(Private bhi chalega, lekin Public mein Vercel free
   aur asaan rehta hai)*
5. **Add a README file** ko tick **na** karein *(hum apni README upload karenge)*
6. **Create repository** dabayein

**Kya nazar aana chahiye:** Ek khali page jis par likha ho
"Quick setup — if you've done this kind of thing before".

### 1.3 Code upload karein (drag-and-drop)

1. Us khali page par ek neela link hoga: **"uploading an existing file"**
   → us par click karein
   *(Agar nazar na aaye: page par "uploading an existing file" likha hua dhoondein,
   ya address bar mein `github.com/aapka-username/jobkhabri/upload/main` kholein)*
2. Ab aap ke computer se `jobkhabri-source.zip` ko **extract** karein
   *(right click → Extract All)*
3. Extract hone ke baad ek folder khulega jis mein `src`, `prisma`, `scraper`,
   `package.json` waghera honge
4. **Us folder ke andar jayein**, phir **saari files aur folders select karein**
   (Ctrl+A) aur browser ki upload window mein **drag** kar dein
5. Neeche **Commit changes** dabayein

> ⚠ **ZAROORI:** Folder ke andar ki files upload karein, folder khud nahi.
> Agar aap `jobkhabri` folder ko drag karenge to GitHub usay ek folder ke andar
> daal dega aur Vercel ko samajh nahi aayega. Sahi tareeqa: folder **kholein**,
> phir andar ki cheezein select karein.

**Kya nazar aana chahiye:** Files ki list — `src`, `prisma`, `scraper`,
`package.json`, `README.md`, `vercel.json` waghera. Upar likha ho
"2 branches" ya "1 branch".

### 1.4 `.github` folder check karein

Ye folder chhupa hua hota hai (naam dot se shuru hota hai), is liye GitHub
kabhi kabhi isay upload nahi karta.

1. Repository ke main page par dekhein — kya `.github` naam ka folder nazar aa raha hai?
2. **Agar haan:** aage barhein, sab theek hai
3. **Agar nahi:** ghabrayein nahi, ye baad mein bana lenge (Step 8 mein bataya hai)

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| "uploading an existing file" link nazar nahi aa raha | Address bar mein seedha kholein: `github.com/AAPKA-USERNAME/jobkhabri/upload/main` |
| Files upload nahi ho rahin, "too many files" error | Ek dafa mein 100 files se zyada nahi. Folder ko hisson mein upload karein — pehle `src`, phir `prisma`, phir baqi |
| Upload ke baad files ek folder ke andar chali gayin | Ghalat. Repository khali karein (Settings → scroll down → Delete this repository) aur dobara sahi tareeqe se karein |
| `.github` folder nazar nahi aa raha | Koi masla nahi. Step 8 mein browser se bana lenge |
| "Repository name already taken" | Koi doosra naam lein, jaise `jobkhabri-pk` ya `jobkhabri-site` |

---

# STEP 2 — Neon par free database

Database wo jagah hai jahan jobs save hoti hain. Neon free mein 0.5 GB deta hai —
shuru ke liye bohat zyada hai (hazaron jobs aa jayengi).

### 2.1 Account banayein

1. Kholein: **https://neon.tech**
2. **Sign up** dabayein
3. **Continue with GitHub** chunein *(sab se asaan — GitHub se seedha login ho jayega)*
4. "Authorize Neon" wali screen aaye to **Authorize** dabayein

**Kya nazar aana chahiye:** Neon ka dashboard, "Create your first project" wala box.

### 2.2 Project banayein

1. **Project name** mein likhein: `jobkhabri`
2. **Postgres version**: jo default hai wahi rehne dein (16 ya 17)
3. **Region**: **AWS Asia Pacific (Singapore)** chunein
   *(Pakistan ke sab se qareeb, is liye site tez chalegi)*
4. **Create project** dabayein

**Kya nazar aana chahiye:** Ek page jis par "Connection string" likha hoga aur
ek lamba text box jis mein `postgresql://...` se shuru hone wala link hoga.

### 2.3 Connection string copy karein

1. Us page par **"Connection string"** ka box dekhein
2. Upar ek dropdown hoga jis par **"Pooled connection"** likha hoga —
   **yaqeen karein ke ye "Pooled" par set hai**
3. Text box ke right side mein **copy icon** dabayein
4. Ise **Notepad** mein paste kar ke rakh lein

**Kya nazar aana chahiye:** Aisa kuch text:

```
postgresql://neondb_owner:npg_XXXXXXXX@ep-cool-name-12345-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

> ⚠ **SAB SE AAM GHALTI:** "Pooled" ki jagah "Direct connection" copy kar lena.
> Direct connection Vercel par kaam karta hai lekin thori der baad
> "too many connections" error deta hai aur site band ho jati hai.
> **Pooled wale link mein `-pooler` likha hota hai** — ye lafz dhoondein.

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| "Pooled connection" ka option nazar nahi aa raha | Neon ke naye dashboard mein: project kholein → **Connect** button (upar) → wahan "Connection pooling" ka toggle hoga, usay ON karein |
| Copy karne par link adhoora aata hai | Text box ke andar click karein, Ctrl+A (sab select), phir Ctrl+C |
| Neon ne card maanga | Nahi maangta. Agar maange to aap ghalat page par hain — `neon.tech/pricing` par "Free" plan chunein |
| Link mein `sslmode=require` nahi hai | Aakhir mein khud add kar dein: `?sslmode=require` |

---

# STEP 3 — Vercel par account aur import

Vercel wo company hai jo aap ka code le kar internet par chalati hai. Free plan
par 100 GB bandwidth milta hai — shuru ke liye kaafi.

### 3.1 Account banayein

1. Kholein: **https://vercel.com/signup**
2. **Continue with GitHub** dabayein
3. **Authorize Vercel** dabayein
4. Agar poochhe "What's your role?" → **Hobby** chunein
   *(Hobby = free, personal projects ke liye)*
5. Agar poochhe "Where are you working?" → kuch bhi chunein, aage barhein

**Kya nazar aana chahiye:** Vercel ka dashboard, "Let's build something new" ya
"Add New..." wala button.

### 3.2 Repository import karein

1. **Add New...** dabayein → **Project**
2. **"Import Git Repository"** ke neeche aap ka `jobkhabri` repo nazar aayega
3. Us ke saamne **Import** dabayein
4. Agar repo nazar na aaye: **"Adjust GitHub App Permissions"** → **Install** →
   `jobkhabri` ko tick karein → **Install & Authorize**

**Kya nazar aana chahiye:** "Configure Project" ka page. Yahan **abhi Deploy na dabayein** —
pehle Step 4 mein environment variables daalne hain.

### 3.3 Settings check karein

Usi page par neeche dekhein:

- **Framework Preset**: `Next.js` (khud detect ho jata hai)
- **Root Directory**: khali chhorein (`./`)
- **Build Command**: khali chhorein *(vercel.json se khud aa jayega)*
- **Node.js Version**: `20.x` ya `22.x` — dono theek hain

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| Repo list mein `jobkhabri` nazar nahi aa raha | "Adjust GitHub App Permissions" → apna account → "Only select repositories" → `jobkhabri` tick → Save |
| "Framework Preset" mein Next.js nahi hai | Dropdown se manually `Next.js` chunein |
| Build fail ho gaya "No package.json found" | Aap ne files ek folder ke andar upload kar di hain. GitHub par jayein, dekhein `package.json` root par hai ya `jobkhabri/package.json` mein. Agar andar hai to files ko root par move karein |
| "Root Directory" ghalat set hai | Ise khali karein. Agar aap ne files `jobkhabri` folder ke andar daali hain to yahan `jobkhabri` likhein |

---

# STEP 4 — Environment variables paste karna

Ye "settings" hain jo site ko batati hain: database kahan hai, password kya hai,
waghera. **Ye step sab se zaroori hai** — inke baghair site nahi chalegi.

### 4.1 Variables ka box kholein

Usi "Configure Project" page par neeche scroll karein →
**"Environment Variables"** ka section milega.

### 4.2 Ek ek karke daalein

Har variable ke liye: **Name** mein left wali value, **Value** mein right wali.
Phir **Add** dabayein.

**Zaroori 6 (inke baghair site nahi chalegi):**

| # | Name | Value kahan se |
|---|---|---|
| 1 | `DATABASE_URL` | Step 2.3 mein copy kiya hua Neon link |
| 2 | `NEXT_PUBLIC_SITE_URL` | `https://jobkhabri.pk` *(domain connect hone tak `https://jobkhabri.vercel.app` bhi chalega)* |
| 3 | `NEXT_PUBLIC_SITE_NAME` | `JobKhabri.pk` |
| 4 | `INGEST_API_KEY` | Khud banayein — neeche tareeqa |
| 5 | `SETUP_SECRET` | Khud banayein — jaise `mera-setup-2026` |
| 6 | `CRON_SECRET` | Khud banayein — koi doosra lamba text |

**Random password kaise banayein (INGEST_API_KEY aur CRON_SECRET ke liye):**

1. Kholein: **https://randomkeygen.com**
2. "CodeIgniter Encryption Keys" wale box mein 32-character keys hongi
3. Pehli key copy karein → `INGEST_API_KEY` mein paste karein
4. Doosri key copy karein → `CRON_SECRET` mein paste karein
5. **Dono ko Notepad mein save kar lein** — Step 8 mein dobara chahiye hongi

**Baaki (abhi khali chhor sakte hain, baad mein bharenge):**

| Name | Value | Kab chahiye |
|---|---|---|
| `AI_PROVIDER` | `gemini` | Step 8 |
| `GEMINI_API_KEY` | *(khali)* | Step 8 |
| `GITHUB_TOKEN` | *(khali)* | Step 8 |
| `GITHUB_REPO` | *(khali)* | Step 8 |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | *(khali)* | AdSense approval ke baad |

> 💡 **Tip:** Vercel mein har variable ke saamne 3 checkboxes hote hain —
> Production, Preview, Development. **Teeno tick rehne dein.**

### 4.3 Save karein

Sab variables daalne ke baad neeche **Deploy** button dabayein.

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| "Environment Variable name is invalid" | Naam mein space ya special character hai. Sirf A-Z, 0-9 aur `_` chalti hai |
| Value paste karte waqt quotes bhi aa gaye | Quotes hata dein. Sirf andar ki value chahiye, `"` ke baghair |
| Deploy ke baad bhool gaye ke koi variable chhoot gaya | Vercel → project → **Settings** → **Environment Variables** → add karein → phir **Deployments** → latest → **⋯** → **Redeploy** |
| `DATABASE_URL` mein `-pooler` nahi hai | Neon se dobara copy karein, "Pooled connection" wala |

---

# STEP 5 — Deploy button aur site ka link

### 5.1 Deploy dabayein

Agar Step 4 ke aakhir mein Deploy nahi dabaya, to ab dabayein.

**Kya nazar aana chahiye:** Ek screen jis par chalte hue steps dikhenge:

```
Cloning github.com/aapka-username/jobkhabri (Branch: main)
Installing dependencies...
Building...
```

Ye 2 se 4 minute lete hain. **Sabr karein, page band na karein.**

### 5.2 Kaamyabi ka nishan

Jab sab theek ho, aap ko dikhega:

- Bara sa **"Congratulations!"** message
- Ek screenshot jaisi tasveer (aap ki site ka preview)
- Neeche **"Visit"** button
- Ek link jaise `jobkhabri-abc123.vercel.app`

**Us link par click karein.** Site khul jayegi.

> ⚠ **Abhi site khali hogi** — koi job nazar nahi aayegi, kyunke database mein
> tables hi nahi bani. Ye normal hai. Step 6 mein theek ho jayega.

### 5.3 Apna link note kar lein

Upar address bar se link copy kar ke Notepad mein rakhein. Aisa kuch hoga:

```
https://jobkhabri-abc123.vercel.app
```

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| **Build failed** — "Prisma Client not generated" | `package.json` mein `postinstall` script hai jo ye khud karta hai. Agar phir bhi fail ho: Settings → Build Command mein likhein `prisma generate && next build` |
| **Build failed** — "Environment variable not found: DATABASE_URL" | Variable add nahi hua. Settings → Environment Variables → check karein → Redeploy |
| **Build failed** — "Module not found: @/lib/db" | Files adhoori upload hui hain. GitHub par `src/lib/db.ts` maujood hai ya nahi check karein |
| **Build 10 minute se zyada chal raha hai** | Vercel free plan par kabhi kabhi slow hota hai. 15 minute tak intezar karein. Phir bhi na ho to Deployments → ⋯ → Cancel → Redeploy |
| **Site khuli lekin "500 Internal Server Error"** | Database connect nahi ho raha. `DATABASE_URL` check karein — `-pooler` wala hona chahiye |
| **Site khuli lekin bilkul khali safed page** | Browser cache clear karein (Ctrl+Shift+R). Phir bhi na ho to Deployments → latest → "Build Logs" dekhein |

---

# STEP 6 — Database tables banana (browser se, command line ke baghair)

Normally developers `npx prisma db push` chalate hain — lekin wo command line
maangta hai. Is liye main ne ek **special page** bana diya hai jahan se sirf
button dabana hai.

### 6.1 Setup page kholein

Apni site ke link ke aakhir mein `/setup` likhein:

```
https://jobkhabri-abc123.vercel.app/setup
```

**Kya nazar aana chahiye:** Ek kaala page jis par likha ho
"JobKhabri.pk — Setup" aur ek password box.

### 6.2 Secret daalein

1. Password box mein wahi value daalein jo aap ne `SETUP_SECRET` mein rakhi thi
   *(jaise `mera-setup-2026`)*
2. **"1. Tables banayein"** button dabayein
3. 5-10 second intezar karein

**Kya nazar aana chahiye:** Hara text:

```
✓ Tables ban gayin (23/23 statements). Job table mein abhi 0 rows hain.
```

### 6.3 Sample jobs daalein

1. Ab **"2. Sample jobs daalein"** button dabayein
2. 5-10 second intezar karein

**Kya nazar aana chahiye:** Hara text:

```
✓ 6 nayi jobs daali gayin, 0 pehle se maujood thin.
```

### 6.4 Site check karein

Ab homepage kholein (bina `/setup` ke):

```
https://jobkhabri-abc123.vercel.app
```

**Kya nazar aana chahiye:** 6 jobs ki list — Assistant Director, Lecturer Physics,
Junior Clerk, Sub Inspector, Staff Nurse, Software Engineer. Har ek par click
kar ke detail page bhi khulna chahiye.

### 6.5 Setup page band karein (zaroori!)

Kaam ho gaya, ab is page ko band kar dein taake koi aur ise na chala sake:

1. Vercel → project → **Settings** → **Environment Variables**
2. `SETUP_SECRET` ke saamne **⋯** → **Remove**
3. **Deployments** → latest deployment → **⋯** → **Redeploy**

Ab `/setup` page 404 dega. Ye sahi hai.

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| `/setup` par **404** aata hai | `SETUP_SECRET` add nahi hua, ya redeploy nahi kiya. Settings → Environment Variables → add → Redeploy |
| "Ghalat secret" error | Typo hai. Secret dobara check karein — capital/small letters ka farq hota hai |
| "Tables ban gayin" lekin `jobCount` par error | `DATABASE_URL` ghalat hai. Neon se dobara copy karein |
| Tables bane lekin homepage par koi job nahi | Sample jobs nahi daalin. Step 6.3 dobara karein |
| "relation Job does not exist" | Tables nahi banin. Step 6.2 dobara chalayein |
| Setup page par "Setup is disabled" | `SETUP_SECRET` hata diya hai. Dobara add karein, redeploy karein, phir kaam ke baad wapas hatayein |

---

# STEP 7 — Domain JobKhabri.pk connect karna

Ab aap ki site `jobkhabri-abc123.vercel.app` par hai. Ise `jobkhabri.pk` banana hai.

### 7.1 Domain khareedein

`.pk` domain Pakistan mein **PKNIC** se milta hai, lekin sab se asaan tareeqa
resellers se hai:

| Provider | Link | Price (approx) |
|---|---|---|
| **Namecheap** | https://www.namecheap.com/domains/registration/results/?domain=jobkhabri.pk | ~$12/saal |
| **GoDaddy PK** | https://pk.godaddy.com/ | ~Rs 3,500/saal |
| **PKNIC (direct)** | https://pknic.net.pk/ | ~Rs 2,500/saal |

**Sab se aasaan:** Namecheap. Card chahiye, lekin process saaf hai.

1. Link kholein
2. `jobkhabri.pk` search karein
3. **Add to Cart** → **Checkout**
4. Account banayein → card details → **Pay**
5. 5-10 minute mein email aayegi "Your domain is ready"

> 💡 Agar `jobkhabri.pk` available na ho, to `jobkhabri.com.pk` ya
> `jobkhabri.pk.com` bhi chalega. Guide mein jahan `jobkhabri.pk` likha hai,
> wahan apna domain daal dein.

### 7.2 Vercel mein domain add karein

1. Vercel → apna project → **Settings** → **Domains**
2. Box mein likhein: `jobkhabri.pk` → **Add**
3. Vercel poochhega "Add jobkhabri.pk to this project?" → **Add**
4. Ab Vercel do options dega:
   - **Option A:** `A` record (root domain ke liye)
   - **Option B:** `CNAME` record (www ke liye)

Vercel aap ko exact values dikhayega. **Unhein Notepad mein likh lein.**

Aam tor par aisa hota hai:

```
Type: A       Name: @      Value: 76.76.21.21
Type: CNAME   Name: www    Value: cname.vercel-dns.com
```

> ⚠ **Values Vercel se hi lein** — jo main ne upar likhi hain wo sirf misaal hain.
> Vercel waqt ke sath apni IP badalta rehta hai.

### 7.3 Namecheap mein DNS set karein

1. Namecheap → **Domain List** → `jobkhabri.pk` ke saamne **Manage**
2. **Advanced DNS** tab kholein
3. Purane records delete karein (jo Namecheap ne default daale hote hain —
   "Parking Page" wale)
4. **Add New Record** dabayein:

**Pehla record:**
- Type: `A Record`
- Host: `@`
- Value: *(Vercel wali IP, jaise `76.76.21.21`)*
- TTL: `Automatic`

**Doosra record:**
- Type: `CNAME Record`
- Host: `www`
- Value: *(Vercel wali value, jaise `cname.vercel-dns.com`)*
- TTL: `Automatic`

5. Upar **✓ (green tick)** dabayein har record ke saath

**Kya nazar aana chahiye:** Do records ki list, dono ke saath green tick.

### 7.4 Intezar karein

DNS changes ko phailne mein **10 minute se 2 ghante** lagte hain. Aam tor par
15-20 minute.

Vercel → Settings → Domains par wapas jayein. Jab domain ke saamne
**"Valid Configuration"** aur hara tick aa jaye, matlab ho gaya.

### 7.5 Site URL update karein

Ab `NEXT_PUBLIC_SITE_URL` ko naye domain par set karein:

1. Vercel → Settings → Environment Variables
2. `NEXT_PUBLIC_SITE_URL` → **Edit** → value: `https://jobkhabri.pk`
3. **Save**
4. Deployments → latest → **⋯** → **Redeploy**

Ab `https://jobkhabri.pk` kholein — site wahan chal rahi hogi, aur HTTPS
(green lock) khud lag jayega.

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| "Invalid Configuration" 2 ghante baad bhi | DNS records check karein. `@` ki jagah kuch aur likha ho sakta hai. Namecheap mein Host field khali chhorne se bhi `@` ka matlab hota hai |
| "Domain is already in use by another Vercel account" | Domain kisi doosre account se juda hai. Us account se hataayein, ya Vercel support se rabta karein |
| Site khulti hai lekin "Not Secure" likha hai | HTTPS certificate banne mein 10-15 minute lagte hain. Intezar karein. 1 ghante baad bhi na ho to Domains → domain → **Refresh** |
| `www.jobkhabri.pk` khulta hai lekin `jobkhabri.pk` nahi | A record missing hai. Namecheap → Advanced DNS → `A Record` with Host `@` add karein |
| Domain khareedne ke liye card nahi hai | JazzCash/Easypaisa se virtual card banayein, ya kisi dost se madad lein. Ye step main aap ki taraf se nahi kar sakta |

---

# STEP 8 — Rozana scraper chalana

Ab site chal rahi hai, lekin jobs khud nahi aayengi. Scraper roz subah
nayi jobs laata hai.

**Ek zaroori baat:** Vercel par Python nahi chalta. Is liye scraping
**GitHub ke free servers** par hoti hai. GitHub Actions free plan par
mahine mein 2,000 minute deta hai — humein sirf ~30 minute chahiye.

### 8.1 Gemini API key lein

1. Kholein: **https://aistudio.google.com/apikey**
2. Google account se login karein
3. **"Create API key"** dabayein
4. **"Create API key in new project"** chunein
5. Key copy karein (aisa dikhta hai: `AIzaSy...`)
6. Notepad mein save karein

**Ye key muft hai** aur roz ~1,500 requests deti hai — 40 jobs ke liye kaafi.

### 8.2 GitHub token banayein

Ye token Vercel ko batata hai ke scraping kahan shuru karni hai.

1. GitHub → upar right corner → apna photo → **Settings**
2. Left sidebar mein sab se neeche → **Developer settings**
3. **Personal access tokens** → **Tokens (classic)**
4. **Generate new token** → **Generate new token (classic)**
5. **Note**: likhein `jobkhabri-cron`
6. **Expiration**: `No expiration` chunein *(ya 1 year)*
7. **Scopes** mein tick karein:
   - ☑ `repo` *(poora group)*
   - ☑ `workflow`
8. Neeche **Generate token** dabayein
9. Token copy karein — **ye sirf ek dafa nazar aata hai!**
10. Notepad mein save karein

### 8.3 GitHub Actions secrets daalein

1. GitHub → apna `jobkhabri` repo
2. **Settings** tab *(repo ke andar, profile ke nahi)*
3. Left sidebar → **Secrets and variables** → **Actions**
4. **New repository secret** dabayein — har ek ke liye alag:

| Name | Value |
|---|---|
| `SITE_URL` | `https://jobkhabri.pk` |
| `INGEST_API_KEY` | *(Step 4 mein banaya hua — Vercel wala same)* |
| `GEMINI_API_KEY` | *(Step 8.1 wali key)* |
| `AI_PROVIDER` | `gemini` |

Har ek ke baad **Add secret** dabayein.

**Kya nazar aana chahiye:** 4 secrets ki list, har ek ke saath "Updated now".

### 8.4 Workflow file check karein

1. Repo ke main page par `.github` folder dhoondein
2. Andar `workflows` → `scraper.yml` hona chahiye
3. **Agar maujood hai:** aage barhein
4. **Agar nahi hai:** manually banayein:
   - **Add file** → **Create new file**
   - File name mein likhein: `.github/workflows/scraper.yml`
   - *(slash likhne se GitHub khud folders bana dega)*
   - Zip ke andar se `scraper.yml` ka content copy kar ke paste karein
   - **Commit changes**

### 8.5 Vercel mein GitHub settings daalein

1. Vercel → Settings → Environment Variables
2. Add karein:

| Name | Value |
|---|---|
| `GITHUB_TOKEN` | *(Step 8.2 wala token)* |
| `GITHUB_REPO` | `aapka-username/jobkhabri` *(apna username daalein)* |
| `GITHUB_WORKFLOW` | `scraper.yml` |
| `GITHUB_BRANCH` | `main` |

3. **Deployments** → latest → **⋯** → **Redeploy**

### 8.6 Pehli dafa test karein

Scraper ko manually chala kar dekhein ke sab theek hai:

1. GitHub → repo → **Actions** tab
2. Left sidebar mein **"Daily Job Scraper"** par click
3. Right side **"Run workflow"** dropdown → **Run workflow** dabayein
4. Page refresh karein — ek naya run chal raha hoga (peela circle)
5. Us par click karein → **scrape** job → logs dekhein

**Kya nazar aana chahiye:** 3-5 minute baad hara tick ✓ aur logs mein:

```
✓ published → https://jobkhabri.pk/jobs/...
```

Ab site kholein — nayi jobs nazar aayengi.

### 8.7 Rozana schedule

Kuch karna nahi hai — `scraper.yml` mein pehle se set hai:

```yaml
schedule:
  - cron: '0 1 * * *'   # 01:00 UTC = 06:00 PKT
```

Har roz subah 6 baje Pakistan ke waqt scraper khud chalega.

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| Actions tab par koi workflow nazar nahi | `.github/workflows/scraper.yml` file maujood nahi. Step 8.4 dobara karein |
| Run fail ho gaya — "401 Unauthorized" | `INGEST_API_KEY` GitHub secret aur Vercel variable mein **bilkul same** hona chahiye. Copy-paste dobara karein |
| Run fail — "GEMINI_API_KEY not set" | Secret add nahi hua. Step 8.3 dobara karein |
| Run fail — "playwright install" error | `scraper.yml` mein `--with-deps` missing hai. File check karein |
| Run chala lekin 0 jobs aayin | Sources ka HTML badal gaya hai. `scraper/scraper.py` mein `collect_ads()` function ko update karna hoga — ye technical kaam hai, mujhe bata dein |
| Run chala lekin site par jobs nazar nahi aayin | Site cache 5 minute ka hai. 5 minute intezar karein, ya Vercel se Redeploy karein |
| "Workflow does not have workflow_dispatch trigger" | `scraper.yml` mein `workflow_dispatch: {}` line missing hai. Add karein |
| Rozana khud nahi chal raha | GitHub free plan par scheduled workflows 60 din inactivity ke baad band ho jate hain. Mahine mein ek dafa manually "Run workflow" dabayein |

---

# STEP 9 — Google Search Console mein site submit karna

Ye step Google ko batata hai ke aap ki site maujood hai. Iske baghair Google
ko site milne mein hafte lag sakte hain.

### 9.1 Property add karein

1. Kholein: **https://search.google.com/search-console**
2. Google account se login karein
3. Do options milenge: **Domain** aur **URL prefix**
4. **Domain** chunein *(behtar hai — poora domain cover karta hai)*
5. Apna domain likhein: `jobkhabri.pk`
6. **Continue** dabayein

### 9.2 Verify karein

Google ek **DNS TXT record** dega — aisa kuch:

```
google-site-verification=abc123XYZ...
```

1. Copy karein
2. Namecheap → **Domain List** → `jobkhabri.pk` → **Manage** → **Advanced DNS**
3. **Add New Record**:
   - Type: `TXT Record`
   - Host: `@`
   - Value: *(Google wali value)*
   - TTL: `Automatic`
4. Green tick dabayein
5. Search Console par wapas → **Verify**

**Kya nazar aana chahiye:** "Ownership verified" ka hara message.

> Agar pehli koshish mein fail ho, 10 minute intezar karein aur dobara try karein.
> DNS ko phailne mein waqt lagta hai.

### 9.3 Sitemap submit karein

1. Search Console → left sidebar → **Sitemaps**
2. "Add a new sitemap" mein likhein: `sitemap.xml`
3. **Submit** dabayein

**Kya nazar aana chahiye:** "Sitemap submitted successfully" aur status "Success".

### 9.4 Indexing maangein (tez shuruat ke liye)

1. Upar search box mein apni site ka link daalein: `https://jobkhabri.pk`
2. Enter dabayein
3. **"Request Indexing"** dabayein

Ye har nayi job ke liye nahi karna — Google khud sitemap se utha lega.
Sirf homepage ke liye ek dafa.

### 9.5 Google Jobs ke liye

Kuch karna nahi hai. Aap ki site par pehle se **JobPosting schema** laga hua hai
(har job page par). Google khud ise parh kar Google Jobs mein dikhata hai.

**Lekin:** Google Jobs mein aane mein **2 se 6 hafte** lagte hain. Ye normal hai.

---

### 🔧 Agar masla aaye

| Masla | Hal |
|---|---|
| Verification fail ho gaya | 10-30 minute intezar karein. DNS slow hota hai. Phir "Verify" dobara dabayein |
| "Sitemap could not be read" | `https://jobkhabri.pk/sitemap.xml` browser mein kholein. Agar 404 aaye to `src/app/sitemap.ts` missing hai |
| Sitemap mein 0 URLs | Database khali hai. Step 6.3 dobara karein |
| "Couldn't fetch" error | Site down hai ya domain theek se connect nahi hua. `https://jobkhabri.pk` browser mein kholein |
| Google Jobs mein jobs nazar nahi aa rahin | 2-6 hafte lagte hain. Search Console → **Enhancements** → **Job postings** mein errors check karein |

---

# Sab ho gaya — ab kya?

Agar aap ne 9 steps mukammal kar liye, to ab aap ke paas hai:

✅ Ek chalti hui website `https://jobkhabri.pk` par
✅ 6 sample jobs (baad mein asli jobs aayengi)
✅ Rozana subah 6 baje khud chalne wala scraper
✅ Google Search Console mein registered site
✅ Sitemap submit
✅ JobPosting schema (Google Jobs ke liye)
✅ AdSense ke liye tayyar 5 pages (Privacy, Disclaimer, Terms, About, Contact)

## Agle 2 hafte — AdSense ki tayyari

AdSense apply karne se pehle ye karein:

1. **Rozana scraper chalne dein** — kam az kam 30 asli jobs chahiye
2. **4-5 asli articles likhein** — CV kaise banayein, FPSC test ki tayyari,
   interview tips. Ye khud likhein, AI se nahi *(AdSense ko original content chahiye)*
3. **Contact page test karein** — form se email aani chahiye
4. **Site speed check karein**: https://pagespeed.web.dev
5. **Phir apply karein**: https://adsense.google.com

## Rozana dekhne wali cheezein

| Kya | Kahan | Kitna waqt |
|---|---|---|
| Scraper chal raha hai? | GitHub → Actions | Hafte mein 1 dafa |
| Nayi jobs aa rahin hain? | Site ka homepage | Rozana |
| Google mein index ho rahin hain? | Search Console → Pages | Hafte mein 1 dafa |
| Koi error? | Search Console → Enhancements | Hafte mein 1 dafa |

---

# Aam sawalat

**S: Mujhe coding nahi aati, kya main ye kar sakta hoon?**
J: Haan. Poora process browser se hai. Sirf copy-paste karna hai.

**S: Kitna kharcha aayega?**
J: Sirf domain (~Rs 3,000/saal). Vercel, Neon, GitHub, Gemini — sab free.
Jab traffic barhega (mahine mein 100,000 visits se zyada) tab Vercel ka
$20/month plan lena padega.

**S: Kya main khud jobs add kar sakta hoon?**
J: Haan. Filhaal koi admin panel nahi hai. Sab se asaan tareeqa: mujhe job ad
bhej dein, main usay format kar ke database mein daal dunga.

**S: Scraper kharab ho jaye to?**
J: GitHub → Actions → failed run → logs dekhein. Zyada tar masla API key
expire hone ka hota hai. Mujhe logs bhej dein, main theek kar dunga.

**S: Site slow hai**
J: Neon ka region Singapore hai — Pakistan ke liye theek hai. Agar phir bhi
slow ho to Vercel → Settings → Functions → Region check karein.

**S: AdSense ne reject kar diya**
J: 90% cases mein wajah "low value content" hoti hai. Matlab site par sirf
auto-generated jobs hain, koi asli article nahi. 4-5 asli articles likhein
aur 2 hafte baad dobara apply karein.

**S: Mujhe madad chahiye**
J: Mujhe bata dein kaunse step par atke hain aur kya error aa raha hai.
Screenshot bhej dein to behtar.
