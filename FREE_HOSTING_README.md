# Free Hosting Guide (bina card ke) — Wali Hassan Digital Universe

Is guide se aap apni website **bilkul free** online kar sakte hain, **credit/debit card ke baghair**. Har step simple hai. Commands Windows PowerShell ke liye hain.

---

## 0. Pehle ye samajh lein

| Service | Free? | Card chahiye? | Link kaisa banta hai | Kis ke liye behtar |
|---|---|---|---|---|
| **Vercel (Hobby plan)** ⭐ | Haan | Sign up par nahi. Card sirf paid Pro plan par upgrade karte waqt maanga jata hai | `https://aap-ka-naam.vercel.app` | **Sab se aasan. Yehi chunein** |
| **GitHub Pages** | Haan | Nahi | `https://USERNAME.github.io/REPO/` | Agar sab kuch GitHub par hi rakhna ho |

**Zaroori shartein (official docs ke mutabiq):**
- **Vercel Hobby sirf personal / non-commercial** use ke liye hai. Aap ka portfolio personal hai, to theek hai. Agar baad mein isay business/kamai ke liye use karein to Vercel Pro (paid) chahiye hoga.
- **GitHub Pages free account par sirf PUBLIC repository** ke liye hai. Private repo par Pages ke liye paid plan chahiye.
- Dono services free plan ki shartein kabhi bhi badal sakti hain.

**Meri recommendation:** Vercel. Aap ki `my-love-sanctuary` site bhi Vercel par hai, to aap ko ye pehle se aata hoga.

---

## 1. Tayyari (sirf ek baar)

1. **Node.js 22 LTS** install karein: https://nodejs.org
2. **Git** install karein: https://git-scm.com/downloads
3. **GitHub account** banayen (free): https://github.com/signup
4. Project ZIP ko extract karein aur folder mein PowerShell kholen (folder par right-click → *Open in Terminal*).
5. Pehle check kar lein ke sab theek hai:
   ```powershell
   npm ci
   npm run check
   ```
   Agar yahan koi **error** aaye to hosting se pehle usay theek karwayen (mujhe error paste kar dein).

---

## 2. Code GitHub par upload karein

1. GitHub par **New repository** banayen. Naam jaise `wali-hassan-digital-universe`. **Public** rakhein. (README/gitignore add **na** karein, kyunke project mein pehle se hain.)
2. Project folder ke PowerShell mein ye chalayen (`YOUR_USERNAME` aur `YOUR_REPO` badalna na bhulein):
   ```powershell
   git init
   git add .
   git commit -m "Wali Hassan Digital Universe"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. GitHub par page refresh karein. Files nazar aani chahiye (APK files `public/apks/` mein hongi).

Aap ki `.env.local` file (secrets) `.gitignore` ki wajah se **upload nahi hoti**. Aur kabhi bhi `service_role` ya secret key GitHub par mat daalna.

---

## 3A. Vercel par host karein (recommended)

1. https://vercel.com par jayen → **Sign Up** → **Continue with GitHub**. (Email se bhi ho sakta hai.)
2. Agar Vercel plan poochhe to **Hobby** (free) chunein. Card mat daalein.
3. Dashboard par **Add New… → Project**.
4. Apni repository ke samne **Import** dabayen. (Pehli dafa "GitHub se access do" ka option aayega, allow karein.)
5. Settings ko **jaisa hai waisa** rehne dein:
   - Framework Preset: **Vite** (khud detect hoga)
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variable `VITE_BASE_PATH` **na** daalein.
6. **Deploy** dabayen. 1–2 minute intezar.
7. Congratulations screen par link milega, jaise `https://wali-hassan-digital-universe.vercel.app`.

Ab aage jaisa Vercel kehta hai, har `git push` par website khud update ho jati hai.

---

## 3B. GitHub Pages par host karein (alternative)

1. Repository **Public** honi chahiye.
2. GitHub mein repo kholen → **Settings → Pages**.
3. **Build and deployment → Source: GitHub Actions** chunein.
4. Project mein workflow pehle se maujood hai (`.github/workflows/deploy-pages.yml`). Aap ne code push kar diya hai, to **Actions** tab mein "Deploy to GitHub Pages" chalta nazar aayega. Khatam hone par green tick aata hai.
5. Link: `https://YOUR_USERNAME.github.io/YOUR_REPO/`
6. Agar Actions tab mein workflow nahi chala: **Actions** tab → "Deploy to GitHub Pages" → **Run workflow**.

Note: GitHub Pages par custom headers nahi lag sakte, aur `/projects` jaise seedhe links ka HTTP status 404 hota hai (page phir bhi khulta hai). Vercel mein ye masla nahi.

---

## 4. Hosting ke baad ye zaroor check karein

1. Har page kholein: Home, About, Skills, Projects, APK Center, CV, Contact.
2. Phone par bhi kholein.
3. Kisi project ki detail page kholein, GitHub aur Live demo links click karein.
4. **CV download** dabayen. PDF khulni/download honi chahiye.
5. **APK download** karein. Phir apne PC par hash compare karein:
   ```powershell
   Get-FileHash "$HOME\Downloads\Calculas Calculator by Wali Hassan.apk" -Algorithm SHA256
   ```
   Ye hash APK Center ke app page par likhe SHA-256 se **bilkul same** hona chahiye.
6. Browser mein F12 → *Console*. Koi **red error** to nahi?

Android par APK install karte waqt phone "unknown source" ki ijazat maangega. Ye normal hai. Ye debug builds hain.

---

## 5. Baad mein tabdeeli (update)

Kuch badal kar:
```powershell
git add .
git commit -m "update"
git push
```
Vercel/GitHub Pages 1–2 minute mein khud update kar dete hain.

---

## 6. Admin panel chahiye? (Supabase, optional)

Bina Supabase ke website poori chalti hai. Admin panel ke liye `README.md` ka **Section 4** follow karein (Supabase project banana, SQL chalana, admin user banana).

Hosting par keys daalne ka tareeqa:
- **Vercel:** Project → **Settings → Environment Variables** → ye do add karein: `VITE_SUPABASE_URL` aur `VITE_SUPABASE_PUBLISHABLE_KEY` → phir **Deployments → Redeploy**.
- **GitHub Pages:** Repo → **Settings → Secrets and variables → Actions → Variables** → wahi do variables → **Actions** tab mein workflow dobara chalayen.

Sirf **publishable (anon) key** daalein. **Secret / service_role key kabhi nahi.**

Mujhe is session mein Supabase ke signup par card ki shart verify karne ka mauqa nahi mila. Agar card maange to Supabase chhor dein; website phir bhi built-in content se chalegi.

---

## 7. Apna naam wala link (domain)

Free link `*.vercel.app` ya `*.github.io` hamesha free hai. Apna `.com` domain **paid** hota hai; ye zaroori nahi.

Vercel par project ka naam badalna ho: Project → **Settings → General → Project Name** (link bhi badal jayega).

---

## 8. Masle aur hal

| Masla | Hal |
|---|---|
| `git push` par login maange | GitHub Desktop install karein ya browser wala login complete karein |
| Vercel build fail | Deployment ka **Build Logs** kholein, error mujhe paste karein. Pehle apne PC par `npm run check` chalayen |
| Website khuli par pages khali / purana content | Supabase ka seed (`supabase/seed.sql`) chalayen ya Supabase variables hata kar Redeploy karein |
| `/projects` par refresh karne se 404 (Vercel) | `vercel.json` upload hona chahiye (project mein maujood hai) |
| GitHub Pages par CSS/images toot gaye | Workflow ke bajaye khud build upload kiya ho to `VITE_BASE_PATH=/REPO/` zaroori hai. Workflow use karein |
| APK ka naam alag aata hai | Host/browser ki setting. Hash match ho to file sahi hai |
| Vercel ne email bheji ke usage limit | Hobby plan ki hadd hoti hai. Zyada traffic ho to dashboard ka Usage dekhein |

Mazeed detail: `docs/DEPLOYMENT_GUIDE.md`.
