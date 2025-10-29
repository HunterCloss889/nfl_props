# team-stats-site

Simple Next.js app you can deploy to Vercel.

## What it does
- `/` page: form with Season + Team (ex `2024`, `BUF`).
- Calls `/api/stats`.
- `/api/stats` opens the bundled `nfl_player_stats.db` (SQLite) read-only using `better-sqlite3`.
- Returns each offensive player's per-game averages for that season:
  - receiving_yards_pg
  - rushing_yards_pg
  - passing_yards_pg
  - passing_tds_pg
  - receiving_tds_pg
  - rushing_tds_pg

## Local dev
1. `npm install`
2. `npm run dev`
3. Open `http://localhost:3000`

## Deploy to Vercel
- Push this folder to a GitHub repo.
- Import that repo into Vercel.
- Vercel will run `npm install` then `npm run build`.
- The sqlite DB `nfl_player_stats.db` is included in the repo so the serverless
  API route can read it.

## Notes
- The DB schema is assumed to match `player_game_stats` like in your FastAPI code
  (player_id, player_display_name, position, week, season, recent_team, receptions,
  receiving_yards, receiving_tds, carries, rushing_yards, rushing_tds,
  passing_yards, passing_tds, etc.). fileciteturn0file0
