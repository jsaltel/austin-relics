# ★ Keep Austin Buried

An interactive 3D map of lost and legendary Austin places that only a true Austinite remembers — the Armadillo, Liberty Lunch, Las Manitas, Taco Xpress and dozens more — plus the classic signs that now hang at Sign Bar in far East Austin. A funny "Keep Austin Weird" memorial map, in Texas red, white and blue.

**Live:** https://austin-relics.vercel.app

## Features

- 3D Mapbox Standard map with terrain, dusk lighting and fog
- Clustered, category-colored markers with hover animations; clusters zoom open on click
- Rich popups: era, category, an "only a true Austinite knows" blurb, full story and what's there now
- Fast fly-to camera moves, an intro swoop, and Tour mode (chronological by closing year, ~4s per stop)
- Filters: category toggles, a Sign Bar chip, search, and an era slider (1970–today) with a live count
- Sign Bar pin, with the signs on its walls listed

## Stack

Vite + React + TypeScript · mapbox-gl · @supabase/supabase-js · Vercel

## Data

Relics are bundled in `src/data/relics.ts`, so the app works with no backend. Supabase is optional: `supabase/migrations/` defines a `relics` table (RLS on, public read). Set `VITE_RELICS_SOURCE=supabase` to read from it. On any error the app falls back to the bundled data.

60 places. Closing dates and statuses come from Austin Chronicle, KUT, Community Impact, CultureMap, Fox 7 and others, and every popup links its sources. Coordinates are geocoded from addresses. Entries marked **⚠ Verify** are the ones where sources were thin or disagreed. Corrections welcome.

## Run locally

```bash
cp .env.example .env.local   # add your public Mapbox token (pk.…)
npm install
npm run dev
```
