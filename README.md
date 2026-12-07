# Wali Hassan — Digital Universe

**WALI HASSAN — ENGINEERING THE FUTURE, ONE PROJECT AT A TIME.**

Personal portfolio website with: Home, About, Skills, Projects (search + filter + detail pages), APK Center (real downloads with SHA-256), CV page, Contact, and an optional Supabase-powered **Admin panel**.

Built with Vite + React + TypeScript. No server needed: it is a static website, so hosting is **free**.

> Is README mein sab kuch simple Roman Urdu + English mein hai. Commands **Windows PowerShell** ke liye hain. Har command ko copy karke terminal mein paste karein.

---

## 1. Pehle ye install karein (sirf ek baar)

| Tool | Kyun chahiye | Link |
|---|---|---|
| Node.js **22 LTS** (ya 20.19+) | Website chalane/build karne ke liye | https://nodejs.org |
| Git | Code GitHub par upload karne ke liye | https://git-scm.com/downloads |
| VS Code | Code dekhne/edit karne ke liye | https://code.visualstudio.com |

Check karein (PowerShell mein):
```powershell
node -v
npm -v
git --version
```

## 2. Website apne computer par chalayen

Project folder mein PowerShell kholen (folder par right-click → "Open in Terminal"), phir:
```powershell
npm ci
npm run dev
```
Terminal mein ek link aayega (jaise `http://localhost:5173/`). Usay browser mein kholein. Band karne ke liye `Ctrl + C`.

Website **Supabase ke baghair bhi poori chalti hai** (built-in content use hota hai). Supabase sirf Admin panel ke liye chahiye.

## 3. Production build banayen aur test karein
```powershell
npm run check
```
Ye teen kaam karta hai: TypeScript check, assets verify (APK hash/size, CV, images), aur build. Agar sab theek hai to `dist/` folder banta hai. Build ko dekhne ke liye:
```powershell
npm run preview
```

Aur commands:

| Command | Kaam |
|---|---|
| `npm run dev` | Development server |
| `npm run typecheck` | Sirf TypeScript check |
| `npm run verify` | APK size/SHA-256, CV aur images ka check |
| `npm run build` | Production build (`dist/`) |
| `npm run check` | Teeno upar wale ek saath |

## 4. Supabase (free) — Admin panel setup, A se Z tak

Admin panel se aap bina code likhe projects, skills, APK, CV wagera badal sakte hain. **Optional hai.** Agar na banayen to website built-in content dikhayegi.

> Supabase ki website kabhi kabhi menu ke naam badal deti hai. Agar koi button thora alag naam ka ho to usi jaisa option dhoondein.

1. https://supabase.com par jayen → **Start your project** → GitHub ya email se sign up (free).
2. **New project** → naam likhen (jaise `wali-universe`) → **Database password** banayen (isay kahin save kar lein, is website ko is password ki zaroorat nahi) → Region apne qareeb wala → **Free plan** → Create.
3. 1–2 minute intezar karein jab tak project ready ho.
4. Left menu mein **SQL Editor** → **New query**:
   1. File `supabase/migrations/202612030001_site_content.sql` kholen, **poora** copy karein, SQL Editor mein paste karke **Run** dabayen.
   2. Dobara New query → file `supabase/seed.sql` ka poora content paste karke **Run**. (Ye starter content daalta hai. Dobara chalane se koi nuqsan nahi.)
5. **Authentication** → **Users** → **Add user** → apna email aur strong password dein ("Auto confirm" ya email confirm on rakhein). Ye aap ka admin login hai.
6. Us user ki **UID** copy karein (Users list mein user par click karke). SQL Editor mein ye chalayen (`AUTH_USER_UUID` ki jagah apni UID):
   ```sql
   insert into public.admin_users (user_id)
   values ('AUTH_USER_UUID');
   ```
7. **Authentication** ki settings mein **public sign-up band** kar dein (Allow new users to sign up = off), taake koi aur account na bana sake.
8. **Project Settings → API** se do cheezein copy karein: **Project URL** aur **publishable (anon) key**.
   **Kabhi `service_role` / secret key is website mein mat daalein.**
9. Project folder mein `.env.local` file banayen:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Phir `.env.local` kholkar ye likhein:
   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   VITE_BASE_PATH=/
   ```
10. `npm run dev` dobara chalayen aur browser mein `/admin` kholein. Apne email/password se sign in karein.

`.env.local` ko **kabhi GitHub par upload mat karein** (`.gitignore` isay already rok deta hai).

Free plan ka note: kuch dino tak istemal na ho to Supabase free project pause ho sakta hai. Pause ho to public website phir bhi built-in content dikhati hai; admin ke liye Supabase dashboard se project resume karein.

## 5. Naya project add karna

**Tareeqa A — Admin panel (Supabase ke saath):** `/admin` → Collection = `projects` → **New entry** → Slug (chhote huroof, hyphen se, jaise `my-new-app`), Title, Description, Display order, aur Structured data:
```json
{
  "category": "Web application",
  "technologies": ["React", "Node.js"],
  "repository": "https://github.com/muhammadhassan01299-tech/REPO",
  "featured": false,
  "live_preview": "https://example.com",
  "screenshots": []
}
```
`live_preview` aur `screenshots` optional hain. **Save entry** dabayen.

**Tareeqa B — Bina Supabase:** `src/data/content.ts` mein `projectContent` list mein ek naya item copy-paste karke badlein. Agar Supabase bhi use karte hain to `supabase/seed.sql` mein bhi wahi item rakhein.

Screenshots: image `public/images/projects/` mein rakhein aur `"screenshots": ["/images/projects/my-shot.webp"]` likhein.

## 6. APK upload karna

**Tareeqa A — Admin panel:** `/admin` → "Upload APK, CV, or image" → APK select karein. Upload ke baad website file ka **size aur SHA-256 khud nikalti hai**. **Use as APK record** dabayen — template bhar jata hai. Ab khali cheezein bharen: `version`, `package_id`, `icon_path`, `category`, slug/title/description. Package aur version asani se ye command se milte hain:
```powershell
python tools/apk-info.py "C:\path\to\app.apk"
```
**Limit:** APK 24 MiB tak. Isse bari APK ke liye alag hosting (jaise GitHub Releases) chahiye.

**Tareeqa B — Bina Supabase:**
1. APK ko `public/apks/` mein copy karein.
2. `python tools/apk-info.py public/apks/yourapp.apk` chalayen, package/version/SHA-256/size dekhein.
3. `src/data/content.ts` ke `appContent` mein naya item banayen (copy-paste karke values badlein: `file_path`, `file_bytes`, `sha256`, `package_id`, `version`).
4. `npm run verify` chalayen. Agar hash/size ghalat hua to ye **FAIL** dikhayega.

Original APK ko kabhi edit/rename karke dobara save mat karein — warna hash badal jata hai.

**Zaroori sach:** website APK ko khud install nahi kar sakti. Android hamesha user se install ki ijazat mangta hai. Ye debug builds hain.

## 7. CV update karna

- **Asaan:** nayi PDF ko `public/cv/wali-hassan-cv.pdf` ke naam se replace karein (same naam), phir build/deploy karein.
- **Admin se:** `/admin` mein PDF upload karein → **Use as CV record** → Collection `resume` ka record save karein.

## 8. Free hosting (do tareeqe)

**Bilkul beginner step-by-step (bina card ke): `FREE_HOSTING_README.md`.** Technical detail `docs/DEPLOYMENT_GUIDE.md` mein hai. Mukhtasar:

**Vercel (sab se aasan):** code GitHub par daalein → https://vercel.com → Sign up with GitHub → **Add New → Project** → repo Import → **Deploy**. Framework Vite khud detect hota hai. `VITE_BASE_PATH` **set na karein**. Supabase use karte hain to Settings → Environment Variables mein `VITE_SUPABASE_URL` aur `VITE_SUPABASE_PUBLISHABLE_KEY` daalein, phir Redeploy.

**GitHub Pages:** repo → Settings → Pages → Source: **GitHub Actions**. Ready workflow `.github/workflows/deploy-pages.yml` har `main` push par build + deploy karta hai. Site `https://USERNAME.github.io/REPO/` par aati hai.

## 9. Code GitHub par upload karna
```powershell
git init
git add .
git commit -m "Wali Hassan Digital Universe"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```
Baad mein tabdeeli ke liye: `git add .` → `git commit -m "update"` → `git push`.

## 10. Common masle

| Masla | Hal |
|---|---|
| `npm` command nahi mila | Node.js install karke PowerShell band karke dobara kholein |
| Deep link (jaise `/projects`) par 404 | Vercel: `vercel.json` already hai. GitHub Pages: workflow use karein |
| Admin "setup required" dikhata hai | `.env.local` mein dono Supabase values daalein, `npm run dev` restart |
| Admin "not an admin" | Step 6 (`admin_users` mein UID insert) dobara karein |
| Build ke baad pages khali | `npm run verify` chalayen; Supabase seed (step 4.2) chalayen |
| APK download par naam ajeeb | Browser/host ki setting; Vercel par `vercel.json` sahi headers deta hai |

## 11. Project structure
```
src/pages/        Home, About, Skills, Projects, Apps, CV, Contact, Admin
src/components/   Shared UI (header/footer, cards, APK download panel)
src/hooks/        Content loading (Supabase with built-in fallback)
src/data/content.ts   Built-in content (projects, skills, apps, socials...)
public/apks|cv|images Downloadable and image files
supabase/         SQL migration + starter data
scripts/verify-assets.mjs   Checks APK hashes/sizes and file paths
tools/apk-info.py           Reads package/version/permissions from an APK
docs/             Audit, fix, test and deployment reports
```

## 12. Honest notes
- `wali-hassan-turnaround.webp` AI-generated reference sheet hai jo owner ki asli photos par based hai; About page par yehi likha hai. Hero portrait asli photograph hai.
- Contact form email app mein draft kholta hai (`mailto:`); website khud email nahi bhejti.
- Dono APK debug builds hain; unhein device par install karke test nahi kiya gaya.
- Dekhein `docs/TEST_REPORT.md` — kya test hua aur kya **NOT TESTED** hai.
## 13. Theme and animations

Theme colors live in `src/styles/theme.css`. Edit the semantic variables in `:root` for dark mode and `:root[data-theme="light"]` for light mode; the darker green `--color-accent-text` is intentionally used for readable light-theme text and borders.

The 3D background is loaded lazily from `src/components/SwarmBackground.tsx`. Particle counts are selected there for phone, tablet, and desktop. To disable it, use a reduced-motion preference, enable browser data saving, or remove the `SwarmBackground` render from `src/components/SiteShell.tsx`. The CSS grid/gradient fallback remains available.
