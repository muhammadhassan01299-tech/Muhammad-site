# Digital Universe 2.0 — upgrade notes

## What changed
| Area | Files |
| --- | --- |
| Cinematic intro (video, sound, skip, replay) | `src/components/IntroOverlay.tsx`, `public/videos/wali-intro.mp4`, `public/videos/wali-intro-poster.webp` |
| Shared pointer engine (tilt, magnetic, parallax) | `src/lib/interaction.ts`, `src/components/TiltCard.tsx` |
| Swarm engine: 7 formations, scroll morphing, pointer + hover physics, nodes, trail | `src/components/SwarmBackground.tsx` |
| Seven story scenes | `src/pages/HomePage.tsx`, `ServicesSection.tsx`, `TechUniverse.tsx`, `AppsShowcase.tsx` |
| Project cards tilt + optional screenshots | `src/components/ProjectCard.tsx` |
| Styles | `src/styles/universe.css` (imported in `src/App.tsx`) |
| Asset check now also covers the intro video | `scripts/verify-assets.mjs` |

No new npm dependencies. Routes, Supabase, admin, CV, contact page and the `public/apks/` files are untouched.

## Particle formations (one per scene, `data-scene="n"`)
0 orbital rings · 1 digital sphere · 2 neural network · 3 DNA helix · 4 geometric lattice · 5 brain network · 6 contact portal.
Other pages (no `data-scene`) morph by scroll position instead.

## Intro behaviour
- Opens on first visit of a browser session; dismissal is stored in `sessionStorage`.
- Starts muted; sound only after the visitor presses **Enable sound**.
- **Skip intro**, `Esc`, or finishing the video all close it. **Replay introduction** is on the hero.
- With `prefers-reduced-motion` the video does not autoplay (a Play button is shown). With data-saver on, the intro does not open by itself.
- If the video fails to load, a message and a Continue button appear.

## Tuning
- Particle counts: `createSwarm()` in `SwarmBackground.tsx` (1500 mobile / 3000 tablet / 6500 desktop).
- Intro video: replace `public/videos/wali-intro.mp4` (keep the file name). Vertical 9:16 is assumed.
- Project screenshots: add `screenshots: ["images/…"]` to a project's data and the card shows the first one.
