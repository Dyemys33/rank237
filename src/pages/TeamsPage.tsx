import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getTeams, getPlayers } from '../lib/db';

export default function TeamsPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [{ data: teamsData }, { data: playersData }] = await Promise.all([
      getTeams(),
      getPlayers(),
    ]);
    if (teamsData) setTeams(teamsData);
    if (playersData) setPlayers(playersData);
    setLoading(false);
  };

  const teamPlayers = (teamId: string) => players.filter((p: any) => p.team_id === teamId);

  return (
    <div style={{ minHeight: '100vh', paddingTop: '80px' }}>
      <div style={{
        padding: '60px 40px 40px',
        borderBottom: '1px solid rgba(229,62,62,0.1)',
        background: 'linear-gradient(180deg, rgba(30,5,5,0.3) 0%, transparent 100%)',
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', letterSpacing: '4px', color: '#e53e3e', marginBottom: '8px' }}>
            COMPETIDORES
          </div>
          <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '2.5rem', color: 'white' }}>
            EQUIPES
          </h1>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
            <div className="spinner" />
          </div>
        ) : teams.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px', color: '#333', fontFamily: 'Rajdhani, sans-serif', fontSize: '1.1rem' }}>
            Nenhuma equipe registrada ainda. O administrador pode registrar equipes na area admin.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.2fr' : 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
            <div style={{ display: selected ? 'flex' : 'contents', flexDirection: 'column', gap: '16px' }}>
              {teams.map((team, i) => {
                const tPlayers = teamPlayers(team.id);
                const isSelected = selected?.id === team.id;
                return (
                  <motion.div
                    key={team.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    onClick={() => setSelected(isSelected ? null : team)}
                    style={{
                      padding: '24px',
                      background: isSelected ? 'rgba(229,62,62,0.06)' : '#111',
                      border: isSelected ? '1px solid rgba(229,62,62,0.3)' : '1px solid rgba(229,62,62,0.08)',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {isSelected && (
                      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', background: '#e53e3e' }} />
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                      <div style={{
                        width: '50px',
                        height: '50px',
                        background: 'linear-gradient(135deg, rgba(229,62,62,0.2), rgba(229,62,62,0.05))',
                        border: '1px solid rgba(229,62,62,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'Orbitron, monospace',
                        fontWeight: 900,
                        fontSize: '1.2rem',
                        color: '#e53e3e',
                        flexShrink: 0,
                        clipPath: 'polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)',
                      }}>
                        {team.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '1rem', color: 'white', marginBottom: '2px' }}>
                          {team.name}
                        </div>
                        <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.8rem', color: '#444' }}>
                          @{team.username} • {tPlayers.length} jogador{tPlayers.length !== 1 ? 'es' : ''}
                        </div>
                      </div>
                    </div>

                    <div className="red-line" style={{ marginBottom: '16px' }} />

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                      {[
                        { label: 'PTS', value: team.points || 0, color: '#e53e3e' },
                        { label: 'V', value: team.wins || 0, color: '#86efac' },
                        { label: 'D', value: team.losses || 0, color: '#fc8181' },
                        { label: 'E', value: team.draws || 0, color: '#93c5fd' },
                      ].map(s => (
                        <div key={s.label} style={{ textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.02)' }}>
                          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '1px', marginBottom: '2px' }}>{s.label}</div>
                          <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, color: s.color, fontSize: '1rem' }}>{s.value}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Team detail */}
            {selected && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{
                  background: '#111',
                  border: '1px solid rgba(229,62,62,0.15)',
                  height: 'fit-content',
                  position: 'sticky',
                  top: '80px',
                }}
              >
                <div style={{ height: '3px', background: 'linear-gradient(90deg, #e53e3e, transparent)' }} />
                <div style={{ padding: '28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '2px', color: '#e53e3e' }}>
                      DETALHES DA EQUIPE
                    </div>
                    <button onClick={() => setSelected(null)} style={{
                      background: 'transparent', border: '1px solid rgba(229,62,62,0.2)',
                      color: '#555', padding: '6px 12px', cursor: 'pointer',
                      fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '1px',
                    }}>
                      FECHAR
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <div style={{
                      width: '64px', height: '64px',
                      background: 'linear-gradient(135deg, rgba(229,62,62,0.2), rgba(229,62,62,0.05))',
                      border: '1px solid rgba(229,62,62,0.3)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '1.8rem',
                      color: '#e53e3e',
                      clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                    }}>
                      {selected.name.charAt(0)}
                    </div>
                    <div>
                      <h2 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '1.2rem', color: 'white', marginBottom: '4px' }}>
                        {selected.name}
                      </h2>
                      <div style={{ fontFamily: 'Rajdhani, sans-serif', color: '#555', fontSize: '0.85rem' }}>@{selected.username}</div>
                    </div>
                  </div>

                  <div className="red-line" style={{ marginBottom: '20px' }} />

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '24px' }}>
                    {[
                      { label: 'PONTOS', value: selected.points || 0, color: '#e53e3e' },
                      { label: 'VITORIAS', value: selected.wins || 0, color: '#86efac' },
                      { label: 'DERROTAS', value: selected.losses || 0, color: '#fc8181' },
                      { label: 'EMPATES', value: selected.draws || 0, color: '#93c5fd' },
                    ].map(s => (
                      <div key={s.label} style={{ textAlign: 'center', padding: '12px 6px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.5rem', color: '#333', letterSpacing: '1px', marginBottom: '4px' }}>{s.label}</div>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, color: s.color, fontSize: '1.2rem' }}>{s.value}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', letterSpacing: '2px', color: '#e53e3e', marginBottom: '12px' }}>
                    ROSTER ({teamPlayers(selected.id).length} JOGADORES)
                  </div>

                  {teamPlayers(selected.id).length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: '#333', fontFamily: 'Rajdhani, sans-serif', border: '1px solid rgba(229,62,62,0.05)' }}>
                      Nenhum jogador nesta equipe ainda
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {teamPlayers(selected.id).map((p: any) => (
                        <div key={p.id} style={{
                          display: 'flex', alignItems: 'center', gap: '12px',
                          padding: '12px 16px', background: 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.04)',
                        }}>
                          <div style={{
                            width: '32px', height: '32px',
                            background: 'rgba(229,62,62,0.1)', border: '1px solid rgba(229,62,62,0.2)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'Orbitron, monospace', fontSize: '0.8rem', color: '#e53e3e', fontWeight: 700,
                            flexShrink: 0,
                          }}>
                            {p.nickname.charAt(0)}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white' }}>{p.nickname}</div>
                            <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.75rem', color: '#444' }}>@{p.username}</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333' }}>PTS</div>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, color: '#e53e3e', fontSize: '0.85rem' }}>{p.points || 0}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
