# Meri Madad Kya Chahiye

**Sirf 3 cheezein.** Baqi sab kuch main ne kar diya hai.

Ye 3 kaam main aap ki taraf se nahi kar sakta, kyunke inke liye **aap ka email**,
**aap ka paisa**, ya **aap ki identity** chahiye. Har ek ke saath exact link diya hai.

---

## 1. Apne email se account banana

**Kya karna hai:** GitHub, Vercel, Neon aur Google — in 4 par apne email se
account banayein. Main aap ke email ka password nahi rakh sakta, is liye ye
aap ko khud karna hoga.

**Kitna waqt:** 10 minute (chaaron mila kar)

**Kharcha:** Zero

| Kahan | Link | Kya chahiye |
|---|---|---|
| GitHub | https://github.com/signup | Email + password + username |
| Vercel | https://vercel.com/signup | "Continue with GitHub" dabayein — alag password nahi chahiye |
| Neon | https://neon.tech | "Continue with GitHub" dabayein |
| Google (Gemini key) | https://aistudio.google.com/apikey | Gmail account |

> 💡 **Tip:** Chaaron ke liye **ek hi email** use karein. Isse cheezein jurnay
> mein aasani hoti hai.

**Kya nazar aana chahiye:** Chaaron par login hone ke baad dashboard khulega.

---

## 2. Domain khareedna (jobkhabri.pk)

**Kya karna hai:** `jobkhabri.pk` domain khareedein. Ye aap ka pata hai internet
par — iske baghair site ka link `jobkhabri-abc123.vercel.app` jaisa bhadda rahega.

**Kitna waqt:** 10 minute

**Kharcha:** ~Rs 3,000 se Rs 4,000 saal ka

**Card chahiye:** Haan. Debit ya credit card. JazzCash/Easypaisa se virtual card
bana sakte hain agar card na ho.

| Provider | Link | Note |
|---|---|---|
| **Namecheap** *(recommend)* | https://www.namecheap.com/domains/registration/results/?domain=jobkhabri.pk | Sab se asaan, English, card chalta hai |
| GoDaddy Pakistan | https://pk.godaddy.com/ | Rupees mein payment, mehnga thora |
| PKNIC (direct) | https://pknic.net.pk/ | Sasta lekin process mushkil |

**Khareedne ke baad:** Domain ka **login** mujhe na dein. Sirf itna bata dein ke
khareed liya hai — DNS records set karna main guide mein step-by-step likh
chuka hoon (Step 7), wo aap khud kar sakte hain.

> ⚠ **Agar `jobkhabri.pk` available na ho:** `jobkhabri.com.pk` ya
> `jobkhabri.pk.com` bhi chalega. Guide mein jahan `jobkhabri.pk` likha hai,
> wahan apna domain daal dein.

**Kya nazar aana chahiye:** Namecheap se email: "Your domain jobkhabri.pk is now active".

---

## 3. API keys lena

**Kya karna hai:** 3 keys banayein. Ye "passwords" hain jo site ko doosri
services se baat karne dete hain. Main inhein aap ke account se nahi bana sakta.

**Kitna waqt:** 10 minute

**Kharcha:** Zero (teeno free hain)

### 3.1 Gemini API key — AI ke liye

**Kahan:** https://aistudio.google.com/apikey

1. Gmail se login karein
2. **"Create API key"** dabayein
3. **"Create API key in new project"** chunein
4. Key copy karein (`AIzaSy...` se shuru hoti hai)
5. Notepad mein save karein

**Free limit:** Roz ~1,500 requests — 40 jobs ke liye kaafi.

### 3.2 GitHub Token — rozana scraping ke liye

**Kahan:** https://github.com/settings/tokens

1. **Generate new token** → **Generate new token (classic)**
2. Note: `jobkhabri-cron`
3. Expiration: `No expiration`
4. Scopes: ☑ `repo` aur ☑ `workflow`
5. **Generate token** → copy karein

> ⚠ **Ye token sirf ek dafa nazar aata hai.** Copy kar ke foran Notepad mein
> save karein. Kho gaya to naya banana padega.

### 3.3 Neon connection string — database ke liye

**Kahan:** https://console.neon.tech

1. Project kholein → **Connect** button
2. **"Pooled connection"** wala link copy karein
3. Notepad mein save karein

> ⚠ Link mein `-pooler` lafz hona chahiye. Bina pooler wala Vercel par
> "too many connections" error deta hai.

---

## Ye 3 cheezein mukammal? Ab kya?

Jab teeno ho jayein, to **`DEPLOY-SIMPLE-URDU.md`** kholein aur Step 1 se shuru karein.

Us guide mein har jagah likha hai ke kaunsi value kahan paste karni hai.
Aap ko sirf copy-paste karna hai.

---

## Jo main kar chuka hoon (aap ko kuch nahi karna)

✅ Poora website code likh diya (Next.js + database + scraper)
✅ Browser se tables banane wala page bana diya (`/setup`) — command line ki zaroorat nahi
✅ Rozana scraping ka system bana diya (GitHub Actions, muft)
✅ AdSense ke liye 5 zaroori pages likh diye
✅ SEO — sitemap, schema, meta tags — sab laga diya
✅ Har environment variable ki wazahat likh di
✅ 9-step Roman Urdu guide likh di, har step par troubleshooting ke sath

---

## Agar phir bhi atak jayein

Mujhe bata dein:

1. **Kaunse step par** atke hain (jaise "Step 4")
2. **Kya error** aa raha hai (exact text copy karein)
3. **Screenshot** (agar ho sake)

Main foran hal bata dunga.
