# Deployment Guide (free hosting)

No deployment was performed or verified as part of this work. These steps are prepared for you to run.

## Before you deploy
```powershell
npm ci
npm run check
```
All three steps (typecheck, verify, build) must succeed.

## Option A — Vercel (recommended)
1. Push the project to GitHub (see README section 9).
2. https://vercel.com → Sign up with GitHub → **Add New → Project** → import the repository.
3. Framework preset: **Vite** (auto-detected). Build command `npm run build`, output `dist`.
4. Do **not** set `VITE_BASE_PATH` (the site lives at the domain root).
5. If you use the admin panel: Project → Settings → Environment Variables → add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable key only), then Redeploy.
6. `vercel.json` (included) rewrites deep links to the app and sets `Content-Type: application/vnd.android.package-archive` + `Content-Disposition: attachment` for `/apks/*`.
7. After deploy, open the site and test: every page, CV download, both APK downloads.
   Compare the hash of a downloaded APK with the one on its detail page:
   ```powershell
   Get-FileHash .\downloaded.apk -Algorithm SHA256
   ```

## Option B — GitHub Pages
1. Create a GitHub repository and push the project to the `main` branch.
2. Repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. (Optional, for admin) Settings → Secrets and variables → Actions → **Variables** → add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
4. Push to `main`. The workflow `.github/workflows/deploy-pages.yml` runs `npm ci`, `npm run verify`, `npm run build` and publishes `dist/`.
5. The site opens at `https://USERNAME.github.io/REPOSITORY/` (the workflow sets `VITE_BASE_PATH` automatically).
6. Note: GitHub Pages cannot set custom response headers, and deep links are served from `404.html` (browser shows the page, but the HTTP status is 404). Vercel does not have these limits.

## Supabase when hosted
- Supabase Authentication → URL settings: add your hosted site URL as the Site URL if the dashboard asks for it.
- Keep public sign-up disabled.
- Free projects may pause after inactivity; the public site keeps working with built-in content.

## Updating the live site
Change files → `git add .` → `git commit -m "update"` → `git push`. Both hosts redeploy automatically.

## Maintaining the admin panel
- Rotate the admin password from the Supabase dashboard (Authentication → Users) when needed.
- Never place a `service_role`/secret key in any `VITE_` variable or committed file.
- If a key is ever exposed, rotate it in Supabase immediately.
- Back up content: Supabase → Table Editor → `site_content` → export CSV.
