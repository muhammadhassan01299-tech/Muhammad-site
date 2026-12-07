# AUDIT REPORT — Wali Hassan Digital Universe

> This is the **initial audit** of the supplied ZIP, kept unchanged for the record. What was fixed afterwards is in `BUG_FIX_REPORT.md`; current test status is in `TEST_REPORT.md`.

Audit date: 2026-12-03 · Mode: read-only (no project file was modified)
Source: `Wali_Hassan_Digital_Universe_Source.zip` (52 files, ~40 MB, extracted to a scratch copy)

## 1. Detected stack (from files, not assumed)
- Vite 8 + React 19 + TypeScript 7 + react-router-dom 7 (SPA, `BrowserRouter` style routes), plain CSS files (no Tailwind).
- Optional Supabase backend (`@supabase/supabase-js`): one `site_content` table, `admin_users` allowlist, `public-assets` storage bucket, RLS policies.
- No Express/FastAPI server. Static hosting target (`404.html` copy trick, `VITE_BASE_PATH`).
- Scripts available: `dev`, `build` (`tsc -b && vite build`), `preview`. No `lint`, `typecheck`, `test`.

## 2. What was and was NOT verified

| Check | Result |
|---|---|
| Static source inspection (all `src/`, `supabase/`, config, README) | DONE |
| Secret scan (pattern based, paths only, values never printed) | DONE — no hardcoded secret found. Pattern scan only, not a full security audit |
| APK SHA-256 vs value recorded in site data | DONE — both match |
| APK file size vs recorded `file_bytes` | DONE — both match |
| APK is a readable ZIP with `AndroidManifest.xml` + `classes.dex` | DONE — both OK |
| CV PDF text vs site data | DONE — consistent |
| Images viewed | DONE |
| `npm ci` / typecheck / build | **NOT TESTED** — sandbox network is disabled, dependencies could not be installed |
| Dependency versions exist/compatible (e.g. TypeScript ^7, Vite ^8) | **NOT TESTED** |
| Runtime/browser console, routes rendering, responsive layouts | **NOT TESTED** |
| External links (GitHub repos, LinkedIn, Instagram) reachable | **NOT TESTED** |
| APK package name / version / icon read from binary | **NOT TESTED** — `aapt`, `apkanalyzer`, `apksigner` not installed |
| APK signature (v2/v3) and device install | **NOT TESTED** |
| Supabase live DB, RLS, auth, uploads | **NOT TESTED** — no project/credentials (and none were requested) |
| Download response headers on a real host | **NOT TESTED** |

## 3. Severity summary
| Severity | Count | IDs |
|---|---|---|
| Critical | 0 confirmed (build status unverified, see T-01) | — |
| High | 1 | BUG-01 |
| Medium | 9 | BUG-02, 03, 04, 05, 06, 07, 08, 10, 19 |
| Low | 12 | BUG-09, 11, 12, 13, 14, 15, 16, 18, 20, 21, 22, 23 |

Details: see `BUG_LIST.md`.

## 4. Confirmed correct
- Contact data matches the brief: email, phone, location, GitHub.
- Education: BS Computer Science, GCUF, 2021–2025, CGPA 3.22/4.00; Intermediate ICS (Physics), Aspire College; Matriculation, Islamia School Sambrial.
- Experience: three entries match the CV; no invented employer, dates or duties. Government role says details were not provided.
- Skills: grouped lists taken from the CV; no fake proficiency percentages.
- Brand line "ENGINEERING THE FUTURE, ONE PROJECT AT A TIME." appears on Home and About.
- Both APK hashes and sizes shown on the site equal the real files. Site text honestly says APKs are debug builds and not device-tested.
- Original CV is served as a static PDF (not rewritten).
- Admin design is real, not fake: Supabase Auth + `has_admin_access()` RLS allowlist, no public sign-up, no service-role key in the frontend, upload path locked to the admin's own UID folder.
- `.env.example` holds placeholders only.
- Portrait (`wali-hassan-portrait.webp`) is a photograph of a person; the audit cannot verify identity.

## 5. Key risks
1. Build has never been confirmed in this audit (T-01).
2. BUG-01: if Supabase is enabled but the seed is not loaded, pages go empty and Contact can crash.
3. Expected APK originals (`app-debug.apk`, `Calculas Calculator by Wali Hassan.apk`) are not in the ZIP under those names; the two present files are renamed.
4. Several brief items are absent: project search, live demo links, screenshots, page transitions, upload-to-record linking in admin.
5. `.gitignore` does not exclude `.env`.

## 6. Decisions needed from the owner (to be asked one at a time later)
- Are `calcverse.apk` and `belc-fitness.apk` the same builds as the originals in the brief? (compare hashes)
- Is `wali-hassan-turnaround.webp` a real photo shoot or an AI-generated reference sheet?
- Publish LinkedIn / Instagram (/ TikTok)? Provide the My Love Sanctuary live demo URL.
- Provide a higher-resolution portrait if available.
