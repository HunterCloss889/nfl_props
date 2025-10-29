import Database from 'better-sqlite3';
import path from 'path';

// We bundle the sqlite DB file read-only with the deployment.
// The file lives at project root as nfl_player_stats.db
// On Vercel serverless functions, process.cwd() will be the function working dir,
// so we resolve relative to that.
const dbPath = path.join(process.cwd(), 'nfl_player_stats.db');

// We create one shared connection per invocation.
export function getDb() {
  // readonly: true prevents accidental writes (Vercel FS is read-only anyway)
  return new Database(dbPath, { readonly: true });
}
