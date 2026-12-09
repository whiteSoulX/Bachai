# Bachai — project rules

## What this is
A web app (installable PWA) for Bangladesh that compares trips within Dhaka, trips from Dhaka to
other cities, and everyday dishes on cost (BDT), time, safety or health, and comfort, then
recommends one and says why.
Phase 1 runs entirely in the browser on GitHub Pages. Later phases add Supabase (Phase 2),
Claude-written reasons via a Supabase Edge Function (Phase 3) and an Android app with Capacitor
and AdMob (Phase 4).

## Stack
- Vite + React + TypeScript, react-router-dom (HashRouter, because GitHub Pages has no server routing)
- Plain CSS with custom properties in src/styles.css; fonts self-hosted from @fontsource
- vite-plugin-pwa for the manifest and offline cache
- Vitest for unit tests

## Rules that never bend
- Ranking is deterministic code in src/lib/scoring.ts. Any AI added later may only explain a pick
  that the code made; it must never invent a price, time or grade shown on screen.
- Every price or fare carries `source` ('estimate' or 'checked'). Estimates are labelled in the UI.
- Published government rates (CNG meter, city bus per km, Metro Rail per km) live in src/lib/city.ts
  with their tests; update both together when a rate changes.
- Money is BDT. Show Bangla digits when the language is Bangla (see src/lib/i18n.tsx).
- Safety notes describe the trip (mode, time of day, season). Never label an area or a group of
  people as dangerous.
- Health grades always come with "general nutrition information, not medical advice".
- No API keys in this repository. Phase 2+ secrets live in Supabase, never in the app.
- localStorage access goes through src/lib/storage.ts (wrapped in try/catch).
- All user-facing text exists in both Bangla and English.

## Commands
- npm run dev
- npm test
- npm run build

## How to work with me
- Name the phase and feature number (from the "100 Daily-Habit Features" doc) you are working on.
- Show a plan and the files you will touch before writing code.
- One feature per branch; add or update tests for scoring, grading or price logic and run them.
- Ask before adding a dependency.
