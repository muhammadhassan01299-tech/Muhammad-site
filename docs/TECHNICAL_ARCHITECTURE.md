# TECHNICAL ARCHITECTURE (as found)

## Runtime
Static SPA. Browser → Vite-built bundle → (optional) Supabase REST/Auth/Storage using a publishable key.

```
Browser (React SPA)
 ├─ bundled fallback content  src/data/content.ts
 ├─ usePublicContent() ──► Supabase: site_content (published rows, anon read)
 ├─ /admin ──► Supabase Auth (email+password) ─► rpc has_admin_access()
 │              └─► site_content insert/update/delete + storage.public-assets upload (admin only)
 └─ static files: /apks/*.apk, /cv/*.pdf, /images/*
```

## Folder structure
- `src/pages/` Home, About, Skills, Projects, ProjectDetail, Apps, AppDetail, CV, Contact, Admin, NotFound
- `src/components/` SiteShell, PageIntro, SectionHeading, ProjectCard, ApkDownloadPanel
- `src/hooks/` usePublicContent (Supabase with bundled fallback), useDownloadHistory (localStorage)
- `src/lib/` supabase client, publicUrl helper
- `src/styles/` theme, base, shell, home, pages, apps, admin CSS
- `supabase/` migration `202612030001_site_content.sql`, `seed.sql`
- `public/` apks, cv, images, favicon

## Routes
`/`, `/about`, `/skills`, `/projects`, `/projects/:slug`, `/apps`, `/apps/:slug`, `/cv`, `/contact`, `/admin`, `*`

## Data model
`site_content(id, collection, slug, title, description, data jsonb, published, sort_order, created_at, updated_at)`, unique `(collection, slug)`, per-collection CHECK constraints. Collections: projects, skills, experience, education, apps, socials, resume, profile.
`admin_users(user_id → auth.users)`, no direct grants; read only through `has_admin_access()` (security definer, empty search_path).

## Security model (by reading, not live-tested)
- RLS on both tables. Anonymous: select where `published`. Admin: full CRUD via allowlist.
- Storage bucket `public-assets` is public-read; insert/update/delete require admin and a `<uid>/` path prefix; MIME and size limits on the bucket.
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` reach the browser. No service-role key anywhere.
- Session persists in browser storage (Supabase default).

## Environment variables
`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_BASE_PATH` (see `.env.example`).

## Build / deploy
`npm run build` → `dist/` (+ `dist/404.html` copy of `index.html`). Intended for static hosts (GitHub Pages subpath or root domain). No deployment was performed or verified.

## Architectural notes
- Content precedence: Supabase rows replace bundled content entirely when the query succeeds (see BUG-01).
- APK downloads are plain static files; the site cannot control headers on a static host.
- No code splitting; all pages are eagerly imported.

## Changes after the repair pass
- Routes other than Home/NotFound are lazy-loaded (`React.lazy` + `Suspense`); route changes use a short CSS fade (disabled by `prefers-reduced-motion`).
- `usePublicContent` keeps the built-in content when Supabase returns no published rows.
- Deployment files added: `vercel.json`, `.github/workflows/deploy-pages.yml`.
- Tooling added without new dependencies: `scripts/verify-assets.mjs` (Node built-ins), `tools/apk-info.py` (Python standard library).
