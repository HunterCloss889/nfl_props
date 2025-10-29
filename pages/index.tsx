import { useState } from 'react';

type PlayerRow = {
  player_display_name: string;
  position: string;
  receptions_pg: number;
  receiving_yards_pg: number;
  receiving_tds_pg: number;
  rushes_pg: number;
  rushing_yards_pg: number;
  rushing_tds_pg: number;
  passing_yards_pg: number;
  passing_tds_pg: number;
};

export default function Home() {
  const [season, setSeason] = useState('2024');
  const [team, setTeam] = useState('BUF');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PlayerRow[]>([]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/stats?season=${season}&team=${team}`);
      if (!res.ok) {
        throw new Error('Request failed');
      }
      const body = await res.json();
      setData(body.players || []);
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: '100vh',
      backgroundColor: '#0f172a',
      color: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '2rem'
    }}>
      <div style={{maxWidth: '800px', width: '100%'}}>
        <header style={{textAlign: 'center', marginBottom: '2rem'}}>
          <h1 style={{fontSize: '2rem', fontWeight: 600}}>NFL Team Offensive Averages</h1>
          <p style={{color: '#94a3b8', fontSize: '0.9rem'}}>
            Enter a season and team code (ex: BUF, KC, PHI). We'll show each offensive player's per-game averages
            for that season up to now: receiving yards, rushing yards, passing yards, and TDs.
          </p>
        </header>

        <form onSubmit={handleSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr auto',
            gap: '1rem',
            backgroundColor: '#1e293b',
            padding: '1rem',
            borderRadius: '0.75rem',
            marginBottom: '2rem',
            border: '1px solid #334155'
          }}>
          <div style={{display: 'flex', flexDirection: 'column'}}>
            <label style={{fontSize: '0.8rem', color: '#cbd5e1'}}>Season</label>
            <input
              value={season}
              onChange={e => setSeason(e.target.value)}
              style={{
                backgroundColor: '#0f172a',
                border: '1px solid #475569',
                color: 'white',
                borderRadius: '0.5rem',
                padding: '0.5rem'
              }}
              placeholder="2024"
            />
          </div>

          <div style={{display: 'flex', flexDirection: 'column'}}>
            <label style={{fontSize: '0.8rem', color: '#cbd5e1'}}>Team</label>
            <input
              value={team}
              onChange={e => setTeam(e.target.value.toUpperCase())}
              style={{
                backgroundColor: '#0f172a',
                border: '1px solid #475569',
                color: 'white',
                borderRadius: '0.5rem',
                padding: '0.5rem'
              }}
              placeholder="BUF"
              maxLength={3}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              alignSelf: 'end',
              backgroundColor: '#3b82f6',
              border: 'none',
              color: 'white',
              fontWeight: 600,
              borderRadius: '0.5rem',
              padding: '0.75rem 1rem',
              cursor: 'pointer'
            }}
          >
            {loading ? 'Loading...' : 'Get Stats'}
          </button>
        </form>

        {error && (
          <div style={{
            backgroundColor: '#7f1d1d',
            border: '1px solid #dc2626',
            color: 'white',
            borderRadius: '0.5rem',
            padding: '0.75rem',
            marginBottom: '1rem',
            fontSize: '0.9rem',
          }}>
            {error}
          </div>
        )}

        <section style={{
          backgroundColor: '#1e293b',
          borderRadius: '0.75rem',
          border: '1px solid #334155',
          overflowX: 'auto'
        }}>
          <table style={{width: '100%', borderCollapse: 'collapse', minWidth: '700px'}}>
            <thead style={{backgroundColor: '#334155'}}>
              <tr>
                {[
                  'Player',
                  'Pos',
                  'Rec Yds/G',
                  'Rush Yds/G',
                  'Pass Yds/G',
                  'Pass TD/G',
                  'Rec TD/G',
                  'Rush TD/G'
                ].map(h => (
                  <th key={h}
                    style={{
                      textAlign: 'left',
                      fontWeight: 500,
                      fontSize: '0.8rem',
                      color: '#e2e8f0',
                      padding: '0.75rem',
                      borderBottom: '1px solid #475569',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && !loading ? (
                <tr>
                  <td colSpan={8} style={{color:'#94a3b8', fontSize:'0.9rem', padding:'1rem', textAlign:'center'}}>
                    No data yet. Try a query.
                  </td>
                </tr>
              ) : data.map((row, i) => (
                <tr key={i} style={{borderBottom:'1px solid #475569'}}>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem', fontWeight:500}}>{row.player_display_name}</td>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem', color:'#94a3b8'}}>{row.position}</td>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem'}}>{row.receiving_yards_pg.toFixed(1)}</td>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem'}}>{row.rushing_yards_pg.toFixed(1)}</td>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem'}}>{row.passing_yards_pg.toFixed(1)}</td>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem'}}>{row.passing_tds_pg.toFixed(2)}</td>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem'}}>{row.receiving_tds_pg.toFixed(2)}</td>
                  <td style={{padding:'0.75rem', fontSize:'0.9rem'}}>{row.rushing_tds_pg.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <footer style={{textAlign:'center', marginTop:'2rem', fontSize:'0.75rem', color:'#475569'}}>
          Data is read from a bundled sqlite database on the server.
        </footer>
      </div>
    </main>
  );
}
