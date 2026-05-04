import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getTournaments, getTournamentTeams, getTournamentPlayers, getMatches } from '../lib/db';

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'team' | 'solo' | 'upcoming' | 'active' | 'finished'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTournaments();
  }, []);

  const loadTournaments = async () => {
    setLoading(true);
    const { data } = await getTournaments();
    if (data) setTournaments(data);
    setLoading(false);
  };

  const selectTournament = async (t: any) => {
    setSelected(t);
    if (t.type === 'team') {
      const { data } = await getTournamentTeams(t.id);
      setParticipants(data || []);
    } else {
      const { data } = await getTournamentPlayers(t.id);
      setParticipants(data || []);
    }
    const { data: matchData } = await getMatches(t.id);
    setMatches(matchData || []);
  };

  const filtered = tournaments.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'team' || filter === 'solo') return t.type === filter;
    return t.status === filter;
  });

  const statusBadge = (status: string) => {
    const map: Record<string, { text: string; cls: string }> = {
      upcoming: { text: 'EM BREVE', cls: 'badge-upcoming' },
      active: { text: 'ATIVO', cls: 'badge-active' },
      finished: { text: 'FINALIZADO', cls: 'badge-finished' },
    };
    return map[status] || { text: status.toUpperCase(), cls: '' };
  };

  return (
    <div style={{ minHeight: '100vh', paddingTop: '80px', padding: '80px 0 0' }}>
      {/* Header */}
      <div style={{
        padding: '60px 40px 40px',
        borderBottom: '1px solid rgba(229,62,62,0.1)',
        background: 'linear-gradient(180deg, rgba(30,5,5,0.3) 0%, transparent 100%)',
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div style={{
              fontFamily: 'Orbitron, monospace',
              fontSize: '0.7rem',
              letterSpacing: '4px',
              color: '#e53e3e',
              marginBottom: '8px',
            }}>
              COMPETICOES
            </div>
            <h1 style={{
              fontFamily: 'Orbitron, monospace',
              fontWeight: 900,
              fontSize: '2.5rem',
              color: 'white',
              marginBottom: '24px',
            }}>
              TORNEIOS
            </h1>
          </motion.div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {([
              { key: 'all', label: 'TODOS' },
              { key: 'team', label: 'EQUIPES' },
              { key: 'solo', label: 'SOLO' },
              { key: 'upcoming', label: 'EM BREVE' },
              { key: 'active', label: 'ATIVOS' },
              { key: 'finished', label: 'FINALIZADOS' },
            ] as const).map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                style={{
                  padding: '8px 16px',
                  background: filter === f.key ? 'rgba(229,62,62,0.15)' : 'transparent',
                  border: filter === f.key ? '1px solid rgba(229,62,62,0.4)' : '1px solid rgba(255,255,255,0.05)',
                  color: filter === f.key ? '#e53e3e' : '#555',
                  fontFamily: 'Orbitron, monospace',
                  fontSize: '0.65rem',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
            <div className="spinner" />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.4fr' : '1fr', gap: '32px' }}>
            {/* Tournament list */}
            <div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {filtered.length === 0 ? (
                  <div style={{
                    padding: '60px',
                    textAlign: 'center',
                    color: '#555',
                    fontFamily: 'Rajdhani, sans-serif',
                    border: '1px solid rgba(229,62,62,0.05)',
                  }}>
                    Nenhum torneio encontrado com esse filtro
                  </div>
                ) : filtered.map((t, i) => {
                  const sb = statusBadge(t.status);
                  const isSelected = selected?.id === t.id;
                  return (
                    <motion.div
                      key={t.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      onClick={() => isSelected ? setSelected(null) : selectTournament(t)}
                      style={{
                        padding: '24px',
                        background: isSelected ? 'rgba(229,62,62,0.08)' : '#111',
                        border: isSelected ? '1px solid rgba(229,62,62,0.3)' : '1px solid rgba(229,62,62,0.08)',
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      {isSelected && (
                        <div style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: '3px',
                          background: '#e53e3e',
                        }} />
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span style={{
                            padding: '3px 10px',
                            background: t.type === 'team' ? 'rgba(99,102,241,0.15)' : 'rgba(245,158,11,0.15)',
                            border: `1px solid ${t.type === 'team' ? 'rgba(99,102,241,0.3)' : 'rgba(245,158,11,0.3)'}`,
                            color: t.type === 'team' ? '#818cf8' : '#fbbf24',
                            fontFamily: 'Orbitron, monospace',
                            fontSize: '0.6rem',
                            letterSpacing: '1px',
                          }}>
                            {t.type === 'team' ? 'EQUIPES' : 'SOLO'}
                          </span>
                        </div>
                        <span className={sb.cls} style={{
                          padding: '3px 10px',
                          fontSize: '0.6rem',
                          fontFamily: 'Orbitron, monospace',
                          letterSpacing: '1px',
                          borderRadius: '1px',
                        }}>
                          {sb.text}
                        </span>
                      </div>

                      <h3 style={{
                        fontFamily: 'Orbitron, monospace',
                        fontWeight: 700,
                        fontSize: '1rem',
                        color: 'white',
                        marginBottom: '8px',
                      }}>
                        {t.name}
                      </h3>

                      {t.description && (
                        <p style={{
                          fontFamily: 'Rajdhani, sans-serif',
                          color: '#555',
                          fontSize: '0.9rem',
                          marginBottom: '16px',
                        }}>
                          {t.description}
                        </p>
                      )}

                      <div style={{ display: 'flex', gap: '24px' }}>
                        <div>
                          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '2px' }}>MAX</div>
                          <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: '#e53e3e', fontSize: '0.95rem' }}>
                            {t.max_participants}
                          </div>
                        </div>
                        {t.prize && (
                          <div>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '2px' }}>PREMIO</div>
                            <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: '#ffd700', fontSize: '0.95rem' }}>
                              {t.prize}
                            </div>
                          </div>
                        )}
                        <div>
                          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', letterSpacing: '2px' }}>DATA</div>
                          <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: '#a0aec0', fontSize: '0.9rem' }}>
                            {new Date(t.created_at).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Tournament detail */}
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
                <div style={{
                  height: '3px',
                  background: 'linear-gradient(90deg, #e53e3e, transparent)',
                }} />

                <div style={{ padding: '28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                    <div>
                      <div style={{
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '0.6rem',
                        letterSpacing: '3px',
                        color: '#e53e3e',
                        marginBottom: '6px',
                      }}>
                        DETALHES DO TORNEIO
                      </div>
                      <h2 style={{
                        fontFamily: 'Orbitron, monospace',
                        fontWeight: 700,
                        fontSize: '1.2rem',
                        color: 'white',
                      }}>
                        {selected.name}
                      </h2>
                    </div>
                    <button
                      onClick={() => setSelected(null)}
                      style={{
                        background: 'transparent',
                        border: '1px solid rgba(229,62,62,0.2)',
                        color: '#555',
                        padding: '6px 12px',
                        cursor: 'pointer',
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '0.6rem',
                        letterSpacing: '1px',
                      }}
                    >
                      FECHAR
                    </button>
                  </div>

                  {selected.description && (
                    <p style={{
                      fontFamily: 'Rajdhani, sans-serif',
                      color: '#666',
                      marginBottom: '20px',
                      lineHeight: 1.6,
                    }}>
                      {selected.description}
                    </p>
                  )}

                  <div className="red-line" style={{ marginBottom: '20px' }} />

                  {/* Participants */}
                  <div>
                    <div style={{
                      fontFamily: 'Orbitron, monospace',
                      fontSize: '0.65rem',
                      letterSpacing: '2px',
                      color: '#e53e3e',
                      marginBottom: '12px',
                    }}>
                      {selected.type === 'team' ? 'EQUIPES INSCRITAS' : 'JOGADORES INSCRITOS'} ({participants.length})
                    </div>

                    {participants.length === 0 ? (
                      <div style={{
                        padding: '24px',
                        textAlign: 'center',
                        color: '#333',
                        fontFamily: 'Rajdhani, sans-serif',
                        border: '1px solid rgba(229,62,62,0.05)',
                      }}>
                        Nenhum participante inscrito ainda
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {participants.map((p: any, i) => {
                          const entity = selected.type === 'team' ? p.teams : p.players;
                          return (
                            <div key={p.id} style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              padding: '12px',
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid rgba(255,255,255,0.03)',
                            }}>
                              <div style={{
                                width: '28px',
                                height: '28px',
                                background: 'rgba(229,62,62,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontFamily: 'Orbitron, monospace',
                                fontSize: '0.7rem',
                                color: '#e53e3e',
                                fontWeight: 700,
                                flexShrink: 0,
                              }}>
                                {i + 1}
                              </div>
                              <div>
                                <div style={{
                                  fontFamily: 'Rajdhani, sans-serif',
                                  fontWeight: 700,
                                  color: 'white',
                                  fontSize: '0.95rem',
                                }}>
                                  {entity?.name || entity?.nickname || 'Desconhecido'}
                                </div>
                                {selected.type === 'solo' && entity?.teams?.name && (
                                  <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.8rem', color: '#555' }}>
                                    {entity.teams.name}
                                  </div>
                                )}
                              </div>
                              <div style={{ marginLeft: 'auto', display: 'flex', gap: '16px' }}>
                                <div>
                                  <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333' }}>PTS</div>
                                  <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.85rem', color: '#e53e3e', fontWeight: 700 }}>
                                    {entity?.points || 0}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Matches */}
                  {matches.length > 0 && (
                    <div style={{ marginTop: '24px' }}>
                      <div className="red-line" style={{ marginBottom: '20px' }} />
                      <div style={{
                        fontFamily: 'Orbitron, monospace',
                        fontSize: '0.65rem',
                        letterSpacing: '2px',
                        color: '#e53e3e',
                        marginBottom: '12px',
                      }}>
                        PARTIDAS ({matches.length})
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {matches.map((m: any) => (
                          <div key={m.id} style={{
                            padding: '12px',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid rgba(255,255,255,0.03)',
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', color: '#555' }}>
                                ROUND {m.round}
                              </div>
                              <span style={{
                                padding: '2px 8px',
                                fontSize: '0.55rem',
                                fontFamily: 'Orbitron, monospace',
                                background: m.status === 'finished' ? 'rgba(107,114,128,0.2)' : m.status === 'active' ? 'rgba(34,197,94,0.2)' : 'rgba(59,130,246,0.2)',
                                color: m.status === 'finished' ? '#9ca3af' : m.status === 'active' ? '#86efac' : '#93c5fd',
                                border: `1px solid ${m.status === 'finished' ? 'rgba(107,114,128,0.3)' : m.status === 'active' ? 'rgba(34,197,94,0.3)' : 'rgba(59,130,246,0.3)'}`,
                              }}>
                                {m.status === 'finished' ? 'FINALIZADA' : m.status === 'active' ? 'ATIVA' : 'AGUARDANDO'}
                              </span>
                            </div>
                            {m.status === 'finished' && (
                              <div style={{
                                marginTop: '8px',
                                fontFamily: 'Orbitron, monospace',
                                fontSize: '0.8rem',
                                color: '#e53e3e',
                                textAlign: 'center',
                              }}>
                                {m.score_team1 ?? '-'} x {m.score_team2 ?? '-'}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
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
