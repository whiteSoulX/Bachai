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

## Prices from people (Phase 2)

Every trip and dish has a **Report price** button. Reports go to a free Supabase database, wait for a person to approve them, and once an item has at least 3 approved reports from the last 120 days, the app shows the middle half of those prices (25th to 75th percentile) instead of the estimate, and ranks with them.

The browser can only add pending reports and read the approved summary; raw reports and the random device codes stay private. Without a connected database, reports wait on the phone and are sent later.

### Connect the database (once, about 5 minutes)

1. Sign in at [supabase.com](https://supabase.com) (you can use your GitHub account) and create a **New project** named `bachai`. Pick the **Mumbai** or **Singapore** region and the free plan.
2. Open **SQL Editor**, paste all of [`supabase/schema.sql`](supabase/schema.sql), and press **Run**.
3. Open **Project Settings > API Keys** and copy the **Project URL** and the **publishable key** (`sb_publishable_...`). Never copy the secret key anywhere.
4. In this GitHub repo, open **Settings > Secrets and variables > Actions > Variables** and add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` with those values.
5. Re-run the latest **Test and deploy** workflow (Actions tab). Reports now go to the database.

### Approving reports

In Supabase, open **Table Editor > price_reports**, check the pending rows, and change `status` to `approved` or `rejected`. The SQL at the end of `schema.sql` does the same in bulk. Free projects pause after a week with no activity, so open the dashboard at least weekly while the app is new.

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

Bachai has no account. Saved items, hidden items and your language stay in your browser's local storage. A price report sends only the item, the price, the app language and a random code made on the phone for spam limits. "Use my location" runs on the phone; the position is never stored or sent.

Built by [Prisom Halder](https://github.com/whiteSoulX).
