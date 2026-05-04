import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getPlayers } from '../lib/db';

export default function PlayersPage() {
  const [players, setPlayers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const { data } = await getPlayers();
    if (data) setPlayers(data);
    setLoading(false);
  };

  const filtered = players.filter(p =>
    p.nickname.toLowerCase().includes(search.toLowerCase()) ||
    p.username.toLowerCase().includes(search.toLowerCase()) ||
    (p.teams?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', paddingTop: '80px' }}>
      <div style={{
        padding: '60px 40px 40px',
        borderBottom: '1px solid rgba(229,62,62,0.1)',
        background: 'linear-gradient(180deg, rgba(30,5,5,0.3) 0%, transparent 100%)',
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', letterSpacing: '4px', color: '#e53e3e', marginBottom: '8px' }}>
            COMPETIDORES
          </div>
          <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '2.5rem', color: 'white', marginBottom: '24px' }}>
            JOGADORES
          </h1>

          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar jogador por nome, usuario ou equipe..."
            className="input-dark"
            style={{ maxWidth: '480px' }}
          />
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
            <div className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px', color: '#333', fontFamily: 'Rajdhani, sans-serif', fontSize: '1.1rem' }}>
            {search ? 'Nenhum jogador encontrado' : 'Nenhum jogador registrado ainda'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {filtered.map((player, i) => {
              const total = (player.wins || 0) + (player.losses || 0) + (player.draws || 0);
              const wr = total > 0 ? Math.round((player.wins / total) * 100) : 0;

              return (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="tournament-card"
                  style={{ padding: '24px', cursor: 'default' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                    <div style={{
                      width: '48px', height: '48px', flexShrink: 0,
                      background: 'linear-gradient(135deg, rgba(229,62,62,0.2), rgba(229,62,62,0.05))',
                      border: '1px solid rgba(229,62,62,0.25)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Orbitron, monospace', fontWeight: 900, fontSize: '1.2rem',
                      color: '#e53e3e', borderRadius: '50%',
                    }}>
                      {player.nickname.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: '1rem', color: 'white' }}>
                        {player.nickname}
                      </div>
                      <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.8rem', color: '#444' }}>
                        @{player.username}
                      </div>
                    </div>
                  </div>

                  {player.teams?.name && (
                    <div style={{
                      display: 'inline-block',
                      padding: '3px 10px',
                      background: 'rgba(229,62,62,0.08)',
                      border: '1px solid rgba(229,62,62,0.15)',
                      fontFamily: 'Orbitron, monospace',
                      fontSize: '0.6rem',
                      color: '#e53e3e',
                      letterSpacing: '1px',
                      marginBottom: '16px',
                    }}>
                      {player.teams.name}
                    </div>
                  )}

                  <div className="red-line" style={{ marginBottom: '16px' }} />

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                    {[
                      { label: 'PTS', value: player.points || 0, color: '#e53e3e' },
                      { label: 'V', value: player.wins || 0, color: '#86efac' },
                      { label: 'D', value: player.losses || 0, color: '#fc8181' },
                      { label: 'WIN%', value: `${wr}%`, color: wr >= 60 ? '#86efac' : wr >= 40 ? '#fbbf24' : '#fc8181' },
                    ].map(s => (
                      <div key={s.label} style={{ textAlign: 'center', padding: '8px 4px', background: 'rgba(255,255,255,0.02)' }}>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.5rem', color: '#333', letterSpacing: '1px', marginBottom: '2px' }}>{s.label}</div>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, color: s.color, fontSize: '0.9rem' }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
