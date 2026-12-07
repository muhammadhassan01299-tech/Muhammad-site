# TEST REPORT

Date: 2026-12-03. Nothing is reported as passed unless it was actually run.

## Results

| # | Test | Where | Result |
|---|---|---|---|
| 1 | `npm ci` + `npm run build` on the **original, unmodified** project | Owner's Windows PC (output supplied by owner) | **PASSED** — 97 modules, built in 363 ms |
| 2 | `npm ci` in the working environment | Sandbox | **FAILED** — npm registry unreachable (`ENOTFOUND`); not a code problem |
| 3 | `npm run build` / `tsc -b` / `vite build` on the **modified** project | — | **NOT RUN** — must be run by the owner: `npm run check` |
| 4 | `npm run verify` (`scripts/verify-assets.mjs`) | Sandbox | **PASSED** — 17 checks: APK size + SHA-256 in `content.ts` and `seed.sql`, icons, CV, portrait, turnaround |
| 5 | SHA-256 of owner's original APKs vs bundled APKs | Sandbox | **PASSED** — both pairs identical |
| 6 | APK manifest parse (`tools/apk-info.py`) | Sandbox | **PASSED** — package, version, SDK, debug flag, permissions read; signing block present |
| 7 | TypeScript check with **stub** React/router/Supabase types (TS 6.0.3, strict, unused-locals on, implicit-any off) | Sandbox | **PASSED** (exit 0). Partial: it checks our own types and unused code, not the real library types |
| 8 | Syntax parse of all 25 TS/TSX files with esbuild | Sandbox | **PASSED** |
| 9 | `vercel.json` JSON validity; workflow YAML validity | Sandbox | **PASSED** (syntax only) |
| 10 | Pattern scan for hard-coded secrets | Sandbox | **PASSED** — none found (not a full security audit) |

## NOT TESTED
Real build of the modified code · browser rendering and console · all routes and navigation · responsive layouts (desktop/laptop/tablet/Android/iPhone) · reachability of GitHub repos, LinkedIn, Instagram, TikTok and `my-love-sanctuary.vercel.app` · CV and APK download behaviour on a real host · APK installation on a device and signing certificate validation · Supabase auth, RLS, uploads and admin CRUD · Vercel/GitHub Pages deployment · accessibility (screen reader, contrast) · performance/Lighthouse.

## How to run the missing tests (PowerShell)
```powershell
npm ci
npm run check
npm run preview
```
Then open the preview URL and click through every page; check the browser console (F12) for red errors.
