import type { NextApiRequest, NextApiResponse } from 'next';
import { getDb } from '@/lib/db';

// Helper that returns per-player per-game averages for a given team+season.
function getTeamPlayerAverages(team: string, season: number) {
  const db = getDb();

  // We pull all offensive players (QB/RB/WR/TE) for that team+season
  // Then aggregate their stats across all games that season,
  // divide by games played (distinct weeks for that player).
  const stmt = db.prepare(`
    WITH player_weeks AS (
      SELECT
        player_id,
        player_display_name,
        position,
        week,
        COALESCE(receptions, 0)            AS receptions,
        COALESCE(receiving_yards, 0)       AS receiving_yards,
        COALESCE(receiving_tds, 0)         AS receiving_tds,
        COALESCE(carries, 0)               AS rushes,
        COALESCE(rushing_yards, 0)         AS rushing_yards,
        COALESCE(rushing_tds, 0)           AS rushing_tds,
        COALESCE(passing_yards, 0)         AS passing_yards,
        COALESCE(passing_tds, 0)           AS passing_tds
      FROM player_game_stats
      WHERE recent_team = ?
        AND season = ?
        AND position IN ('QB','RB','WR','TE')
    ),
    player_totals AS (
      SELECT
        player_id,
        player_display_name,
        position,
        COUNT(DISTINCT week)                       AS games_played,
        SUM(receiving_yards)                       AS rec_yds_total,
        SUM(rushing_yards)                         AS rush_yds_total,
        SUM(passing_yards)                         AS pass_yds_total,
        SUM(passing_tds)                           AS pass_tds_total,
        SUM(receiving_tds)                         AS rec_tds_total,
        SUM(rushing_tds)                           AS rush_tds_total
      FROM player_weeks
      GROUP BY player_id, player_display_name, position
    )
    SELECT
      player_display_name,
      position,
      CASE WHEN games_played > 0 THEN (rec_yds_total * 1.0 / games_played) ELSE 0 END AS receiving_yards_pg,
      CASE WHEN games_played > 0 THEN (rush_yds_total * 1.0 / games_played) ELSE 0 END AS rushing_yards_pg,
      CASE WHEN games_played > 0 THEN (pass_yds_total * 1.0 / games_played) ELSE 0 END AS passing_yards_pg,
      CASE WHEN games_played > 0 THEN (pass_tds_total * 1.0 / games_played) ELSE 0 END AS passing_tds_pg,
      CASE WHEN games_played > 0 THEN (rec_tds_total * 1.0 / games_played) ELSE 0 END AS receiving_tds_pg,
      CASE WHEN games_played > 0 THEN (rush_tds_total * 1.0 / games_played) ELSE 0 END AS rushing_tds_pg
    FROM player_totals
    ORDER BY
      -- Show QBs first, then RB, WR, TE for convenience:
      CASE position
        WHEN 'QB' THEN 1
        WHEN 'RB' THEN 2
        WHEN 'WR' THEN 3
        WHEN 'TE' THEN 4
        ELSE 5
      END,
      receiving_yards_pg DESC,
      rushing_yards_pg DESC,
      passing_yards_pg DESC
  `);

  const rows = stmt.all(team, season);
  db.close();
  return rows;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { season, team } = req.query;

  // Basic validation
  const seasonNum = Number(season);
  const teamStr = typeof team === 'string' ? team.toUpperCase() : '';

  if (!seasonNum || !teamStr) {
    res.status(400).json({ error: 'season and team are required query params' });
    return;
  }

  try {
    const players = getTeamPlayerAverages(teamStr, seasonNum);
    res.status(200).json({ season: seasonNum, team: teamStr, players });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
}
