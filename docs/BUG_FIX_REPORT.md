# BUG FIX REPORT

IDs refer to the initial audit (`AUDIT_REPORT.md`). "Verified" means what was actually checked in this work. The real `tsc`/`vite build` of the modified code was **not** run in the working environment (no npm registry access); see `TEST_REPORT.md`.

| ID | Sev | Status | What was done | Verification |
|---|---|---|---|---|
| BUG-01 | High | FIXED | `usePublicContent` keeps built-in content when the database returns no published rows; `ContactPage` returns early if the profile is missing. | Stub type-check + syntax check only |
| BUG-02 | Medium | FIXED | `.gitignore` now ignores `.env`, `.env.*` (keeps `.env.example`), `.vercel`. | File inspected |
| BUG-03 | Medium | RESOLVED | Uploaded originals are byte-identical to the bundled files: `app-debug.apk` = `belc-fitness.apk` (E17BECC2…DAE30), `Calculas_Calculator_by_Wali_Hassan.apk` = `calcverse.apk` (A1563B0C…940E0). Public paths kept; download names now `Calculas Calculator by Wali Hassan.apk` and `BELC-Fitness_app-debug.apk`; original names stored in data. Binaries untouched. | SHA-256 compared (4 files), `npm run verify` PASS |
| BUG-04 | Medium | PARTLY RESOLVED | Package, version name/code, min/target SDK, debug flag and permissions read from each `AndroidManifest.xml` and shown on the app page. An APK signing block (v2/v3 magic) exists in both files. | Parsed with `tools/apk-info.py`. Certificate NOT validated; install on a device NOT TESTED |
| BUG-05 | Medium | FIXED | Live demo support added to project card and detail page. My Love Sanctuary uses `https://my-love-sanctuary.vercel.app`, the website field of the owner's repository. | URL reachability NOT TESTED |
| BUG-06 | Medium | FIXED | Project search (title, description, category, technologies) added next to the category filter. | Code only; not run in a browser |
| BUG-07 | Medium | FIXED | LinkedIn, Instagram and TikTok set to published/verified in `content.ts` and `seed.sql` (owner approved); shown on Contact and in the footer. | Link reachability NOT TESTED |
| BUG-08 | Medium | PARTLY FIXED | After an upload the admin shows size, SHA-256 and public URL, with "Use as APK record" / "Use as CV record" templates. Version, package ID, icon and category are still entered by hand (use `tools/apk-info.py`). | Code only; needs a Supabase project to test |
| BUG-11 | Low | FIXED | Titles for `/apps/:slug`, `/projects/:slug` and unknown pages. | Code only |
| BUG-12 | Low | FIXED | "DEBUG" badge comes from `build_type` in the data. | Code only |
| BUG-13 | Low | PARTLY FIXED | Open Graph/Twitter basic tags, `author`, `noscript`, `robots.txt`. No sitemap and no preview image (they need your final domain). | Files inspected |
| BUG-15 | Low | PARTLY FIXED | Added `typecheck`, `verify`, `check` scripts and `verify-assets.mjs`. No unit-test framework added (no new dependencies). | `verify` PASS (17 checks) |
| BUG-19 | Medium | RESOLVED | Owner confirmed the turnaround sheet is AI-generated from his real photo shoot and approved it. The About page now says so in the caption and alt text. Hero portrait is the real photo. | Text changed |
| BUG-23 | Low | PARTLY FIXED | LAXEN technologies and description now come from its repository README. BELC keeps the stack from the CV. Bagzinic, My Love Sanctuary and Personal Portfolio stacks are still unspecified (repository pages could not be read). | — |
| BUG-09, 10, 14, 16, 18, 20, 21, 22 | Low/Med | OPEN | Raw JSON editor; contact form is `mailto:` only; portrait resolution 490×441; APKs bundled in the repo; 24 MiB APK upload cap; iframe PDF preview on mobile; APK headers depend on host (Vercel config added, untested); placeholders inside the original CV (left unchanged by request). | — |

## New work beyond the bug list
- Page transitions and a loading state (lazy-loaded routes), respecting `prefers-reduced-motion`.
- "Skip to content" link and `id="main-content"`.
- Footer social links, APK permission list and requirements on the app page.
- Vercel config and a GitHub Pages workflow; beginner README and deployment guide.

## Rules followed
Original CV, APK binaries and photographs were not modified. No secrets, keys or fake data were added.
