import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getTeamLeaderboard, getPlayerLeaderboard } from '../lib/db';

export default function LeaderboardPage() {
  const [tab, setTab] = useState<'teams' | 'players'>('teams');
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [{ data: teamsData }, { data: playersData }] = await Promise.all([
      getTeamLeaderboard(),
      getPlayerLeaderboard(),
    ]);
    if (teamsData) setTeams(teamsData);
    if (playersData) setPlayers(playersData);
    setLoading(false);
  };

  const getRankStyle = (i: number) => {
    if (i === 0) return { bg: 'rgba(255,215,0,0.1)', border: 'rgba(255,215,0,0.3)', color: '#ffd700' };
    if (i === 1) return { bg: 'rgba(192,192,192,0.1)', border: 'rgba(192,192,192,0.3)', color: '#c0c0c0' };
    if (i === 2) return { bg: 'rgba(205,127,50,0.1)', border: 'rgba(205,127,50,0.3)', color: '#cd7f32' };
    return { bg: 'rgba(255,255,255,0.02)', border: 'rgba(255,255,255,0.04)', color: '#555' };
  };

  const renderRow = (item: any, i: number, isTeam: boolean) => {
    const rs = getRankStyle(i);
    const total = (item.wins || 0) + (item.losses || 0) + (item.draws || 0);
    const wr = total > 0 ? Math.round(((item.wins || 0) / total) * 100) : 0;

    return (
      <motion.div
        key={item.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: i * 0.05 }}
        style={{
          display: 'grid',
          gridTemplateColumns: '60px 1fr 80px 80px 80px 80px 100px',
          gap: '0',
          padding: '0',
          background: rs.bg,
          border: `1px solid ${rs.border}`,
          marginBottom: '6px',
          transition: 'all 0.3s',
          overflow: 'hidden',
        }}
      >
        {/* Rank */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          background: i < 3 ? rs.bg : 'transparent',
          borderRight: '1px solid rgba(255,255,255,0.04)',
        }}>
          {i < 3 ? (
            <div style={{
              width: '28px',
              height: '28px',
              background: `linear-gradient(135deg, ${rs.color}, ${rs.color}aa)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Orbitron, monospace',
              fontWeight: 900,
              fontSize: '0.75rem',
              color: i === 0 ? '#000' : i === 1 ? '#000' : '#fff',
              clipPath: 'polygon(4px 0%, 100% 0%, calc(100% - 4px) 100%, 0% 100%)',
            }}>
              {i + 1}
            </div>
          ) : (
            <span style={{
              fontFamily: 'Orbitron, monospace',
              fontSize: '0.8rem',
              color: '#333',
              fontWeight: 700,
            }}>
              {i + 1}
            </span>
          )}
        </div>

        {/* Name */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '16px 20px',
          borderRight: '1px solid rgba(255,255,255,0.04)',
        }}>
          <div style={{
            fontFamily: 'Rajdhani, sans-serif',
            fontWeight: 700,
            fontSize: '1rem',
            color: i < 3 ? rs.color : 'white',
          }}>
            {isTeam ? item.name : item.nickname}
          </div>
          {!isTeam && item.teams?.name && (
            <div style={{
              fontFamily: 'Rajdhani, sans-serif',
              fontSize: '0.8rem',
              color: '#444',
            }}>
              {item.teams.name}
            </div>
          )}
        </div>

        {/* W */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 8px',
          borderRight: '1px solid rgba(255,255,255,0.04)',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '1px', marginBottom: '2px' }}>V</div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '0.9rem', color: '#86efac' }}>{item.wins || 0}</div>
        </div>

        {/* L */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 8px',
          borderRight: '1px solid rgba(255,255,255,0.04)',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '1px', marginBottom: '2px' }}>D</div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '0.9rem', color: '#fc8181' }}>{item.losses || 0}</div>
        </div>

        {/* D */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 8px',
          borderRight: '1px solid rgba(255,255,255,0.04)',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '1px', marginBottom: '2px' }}>E</div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '0.9rem', color: '#93c5fd' }}>{item.draws || 0}</div>
        </div>

        {/* WR */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 8px',
          borderRight: '1px solid rgba(255,255,255,0.04)',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '1px', marginBottom: '2px' }}>WIN%</div>
          <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '0.85rem', color: wr >= 60 ? '#86efac' : wr >= 40 ? '#fbbf24' : '#fc8181' }}>{wr}%</div>
        </div>

        {/* Points */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px 12px',
        }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '1px', marginBottom: '2px' }}>PTS</div>
          <div style={{
            fontFamily: 'Orbitron, monospace',
            fontWeight: 900,
            fontSize: '1rem',
            color: i === 0 ? '#ffd700' : '#e53e3e',
            textShadow: i === 0 ? '0 0 10px rgba(255,215,0,0.4)' : '0 0 10px rgba(229,62,62,0.3)',
          }}>
            {item.points || 0}
          </div>
        </div>
      </motion.div>
    );
  };

  const currentData = tab === 'teams' ? teams : players;

  return (
    <div style={{ minHeight: '100vh', paddingTop: '80px' }}>
      {/* Header */}
      <div style={{
        padding: '60px 40px 40px',
        borderBottom: '1px solid rgba(229,62,62,0.1)',
        background: 'linear-gradient(180deg, rgba(30,5,5,0.3) 0%, transparent 100%)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{
            fontFamily: 'Orbitron, monospace',
            fontSize: '0.7rem',
            letterSpacing: '4px',
            color: '#e53e3e',
            marginBottom: '8px',
          }}>
            RANKING GERAL
          </div>
          <h1 style={{
            fontFamily: 'Orbitron, monospace',
            fontWeight: 900,
            fontSize: '2.5rem',
            color: 'white',
            marginBottom: '24px',
          }}>
            CLASSIFICACAO
          </h1>

          <div style={{ display: 'flex', gap: '4px' }}>
            {(['teams', 'players'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: '10px 24px',
                  background: tab === t ? 'rgba(229,62,62,0.15)' : 'transparent',
                  border: tab === t ? '1px solid rgba(229,62,62,0.4)' : '1px solid rgba(255,255,255,0.05)',
                  color: tab === t ? '#e53e3e' : '#555',
                  fontFamily: 'Orbitron, monospace',
                  fontSize: '0.75rem',
                  letterSpacing: '2px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                }}
              >
                {t === 'teams' ? 'EQUIPES' : 'JOGADORES'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        {/* Column headers */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '60px 1fr 80px 80px 80px 80px 100px',
          gap: '0',
          marginBottom: '8px',
          padding: '0 0 8px 0',
          borderBottom: '1px solid rgba(229,62,62,0.1)',
        }}>
          {['#', tab === 'teams' ? 'EQUIPE' : 'JOGADOR', 'V', 'D', 'E', 'WIN%', 'PONTOS'].map((h, i) => (
            <div key={h} style={{
              padding: '0 8px',
              paddingLeft: i === 0 ? '16px' : i === 1 ? '20px' : '8px',
              textAlign: i > 1 ? 'center' : 'left',
              fontFamily: 'Orbitron, monospace',
              fontSize: '0.6rem',
              letterSpacing: '2px',
              color: '#e53e3e',
            }}>
              {h}
            </div>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
            <div className="spinner" />
          </div>
        ) : currentData.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '80px',
            color: '#333',
            fontFamily: 'Rajdhani, sans-serif',
          }}>
            Nenhum {tab === 'teams' ? 'equipe' : 'jogador'} registrado ainda
          </div>
        ) : (
          currentData.map((item, i) => renderRow(item, i, tab === 'teams'))
        )}

        {/* Top 3 highlight */}
        {!loading && currentData.length >= 3 && (
          <div style={{ marginTop: '60px' }}>
            <div style={{
              fontFamily: 'Orbitron, monospace',
              fontSize: '0.65rem',
              letterSpacing: '3px',
              color: '#e53e3e',
              marginBottom: '24px',
              textAlign: 'center',
            }}>
              TOP 3 - {tab === 'teams' ? 'EQUIPES' : 'JOGADORES'}
            </div>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', alignItems: 'flex-end' }}>
              {/* 2nd place */}
              <div style={{ flex: 1, maxWidth: '240px' }}>
                <div style={{
                  padding: '24px 20px',
                  background: 'rgba(192,192,192,0.06)',
                  border: '1px solid rgba(192,192,192,0.2)',
                  textAlign: 'center',
                  marginTop: '20px',
                }}>
                  <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '1.5rem', color: '#c0c0c0', marginBottom: '4px' }}>2</div>
                  <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white', marginBottom: '8px' }}>
                    {tab === 'teams' ? currentData[1]?.name : currentData[1]?.nickname}
                  </div>
                  <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, color: '#c0c0c0', fontSize: '1.4rem' }}>{currentData[1]?.points || 0} pts</div>
                </div>
              </div>

              {/* 1st place */}
              <div style={{ flex: 1, maxWidth: '280px' }}>
                <img src="/images/trophy.png" alt="Trophy" style={{ width: '60px', display: 'block', margin: '0 auto 12px', filter: 'drop-shadow(0 0 15px rgba(255,215,0,0.5))' }} />
                <div style={{
                  padding: '28px 20px',
                  background: 'rgba(255,215,0,0.06)',
                  border: '1px solid rgba(255,215,0,0.25)',
                  textAlign: 'center',
                }}>
                  <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '2rem', color: '#ffd700', marginBottom: '4px', textShadow: '0 0 20px rgba(255,215,0,0.5)' }}>1</div>
                  <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'white', marginBottom: '8px' }}>
                    {tab === 'teams' ? currentData[0]?.name : currentData[0]?.nickname}
                  </div>
                  <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, color: '#ffd700', fontSize: '1.6rem', textShadow: '0 0 10px rgba(255,215,0,0.4)' }}>{currentData[0]?.points || 0} pts</div>
                </div>
              </div>

              {/* 3rd place */}
              <div style={{ flex: 1, maxWidth: '240px' }}>
                <div style={{
                  padding: '24px 20px',
                  background: 'rgba(205,127,50,0.06)',
                  border: '1px solid rgba(205,127,50,0.2)',
                  textAlign: 'center',
                  marginTop: '40px',
                }}>
                  <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '1.5rem', color: '#cd7f32', marginBottom: '4px' }}>3</div>
                  <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white', marginBottom: '8px' }}>
                    {tab === 'teams' ? currentData[2]?.name : currentData[2]?.nickname}
                  </div>
                  <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, color: '#cd7f32', fontSize: '1.4rem' }}>{currentData[2]?.points || 0} pts</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
