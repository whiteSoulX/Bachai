# বাছাই · Bachai

**Compare, then choose.** Bachai answers two everyday questions in Bangladesh — *কিভাবে যাবো?* (how should I get there?) and *কী খাবো?* (what should I eat?) — by comparing real options on cost in taka, time, safety or health, and comfort, then recommending one and explaining why.

**Live:** https://whitesoulx.github.io/Bachai/

## What it does (Phase 1)

- **Within Dhaka:** pick two areas (for example Mohammadpur to Uttara) and a time of day (rush hour, normal hours, night). Bachai compares rickshaw, CNG, bike and car ride-share, local bus, walking, and Metro Rail combined with the road legs to and from the stations. CNG, city bus and Metro fares follow published government rates; the rest are labelled estimates.
- **To another city:** Dhaka to 10 cities by non-AC bus, AC bus, train (chair and AC), launch and flight where they exist. Each option shows a cost range for your group, door-to-door time, comfort, and a safety level with tips for night travel, winter fog and the monsoon.
- **Food:** about 40 common Bangladeshi dishes with typical prices and an A–E health grade, filtered by meal, budget and preferences (vegetarian, no beef, light, spicy, sweet). "Find nearby" opens Google Maps for that dish in your area.
- **Priorities:** Balanced, Cheapest, Fastest, Safest or Healthiest change how each factor counts. "Why this pick" shows the scores.
- **Bangla and English**, saved items, hidden items, shareable links, and an installable app that works offline after the first visit.

Phase 1 prices and times are **estimates** and are labelled as such in the app. Checked prices come in Phase 2.

## How the ranking works

Each option gets a 0–1 score on every factor, compared with the options on screen:

- Cost and time use a ratio to the best option (twice the price of the cheapest scores 0.5). City trips compare fare + Tk 150, so a Tk 50 bus doesn't automatically beat a trip that is two hours faster.
- Safety, comfort and health use min–max scaling.

The weighted sum ranks them; weights come from the chosen priority (`src/lib/travel.ts`, `src/lib/food.ts`). The ranking is plain arithmetic in `src/lib/scoring.ts`, so the same search always gives the same answer, and every rule has a unit test.

## Run it locally

```bash
npm install
npm run dev      # development server
npm test         # unit tests (Vitest)
npm run build    # production build in dist/
```

## Project layout

```
src/
  data/       cities.ts (intercity routes), dhaka.ts (areas, Metro stations), dishes.ts
  lib/        scoring, travel (intercity), city (within Dhaka), food, explain, i18n, storage
  pages/      Home, Travel (CityTrip + IntercityTrip), Food, Saved, About
  components/ Layout, Ticket, Controls, Icons
```

## Deployment

Every push to `main` runs the tests, builds the site and publishes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

## Roadmap

| Phase | What it adds |
| --- | --- |
| 1 | Live web version (this) |
| 2 | Checked prices, Supabase backend, sign-in, price reports, moderation |
| 3 | Claude-written reasons, Banglish search, weather alerts, personalisation |
| 4 | Android app (Capacitor), AdMob, Google Play release |
| 5 | Daily-habit features: reminders, money saved, streaks, recaps |
| 6 | Friends, family and community features |
| 7 | Sponsored listings, Bachai Plus, more cities |

## Privacy

Bachai has no account and no backend in Phase 1. Saved items, hidden items and your language stay in your browser's local storage.

Built by [Prisom Halder](https://github.com/whiteSoulX).
