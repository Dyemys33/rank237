import { useEffect, useRef, useState } from 'react';
import { getTournaments } from '../lib/db';
import { motion } from 'framer-motion';

interface HomePageProps {
  setCurrentPage: (page: string) => void;
}

export default function HomePage({ setCurrentPage }: HomePageProps) {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, finished: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    getTournaments().then(({ data }) => {
      if (data) {
        setTournaments(data.slice(0, 3));
        setStats({
          total: data.length,
          active: data.filter((t: any) => t.status === 'active').length,
          finished: data.filter((t: any) => t.status === 'finished').length,
        });
      }
    });
  }, []);

  // 3D rotating globe effect on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 300;
    canvas.height = 300;

    let angle = 0;
    const dots: { lat: number; lng: number; size: number }[] = [];

    // Generate dots on sphere
    for (let i = 0; i < 150; i++) {
      dots.push({
        lat: (Math.random() - 0.5) * Math.PI,
        lng: Math.random() * Math.PI * 2,
        size: Math.random() * 2 + 0.5,
      });
    }

    // Lines on globe (latitude/longitude)
    const lines: { type: 'lat' | 'lng'; value: number }[] = [];
    for (let i = 0; i < 8; i++) lines.push({ type: 'lat', value: (i / 8 - 0.5) * Math.PI * 0.9 });
    for (let i = 0; i < 12; i++) lines.push({ type: 'lng', value: (i / 12) * Math.PI * 2 });

    const project = (lat: number, lng: number, r: number) => {
      const x = r * Math.cos(lat) * Math.cos(lng + angle);
      const y = r * Math.sin(lat);
      const z = r * Math.cos(lat) * Math.sin(lng + angle);
      return { x, y, z };
    };

    const draw = () => {
      ctx.clearRect(0, 0, 300, 300);
      const cx = 150, cy = 150, r = 110;

      // Draw outer glow
      const outerGlow = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.3);
      outerGlow.addColorStop(0, 'rgba(229,62,62,0.05)');
      outerGlow.addColorStop(1, 'rgba(229,62,62,0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Draw sphere outline
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(229,62,62,0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw grid lines
      lines.forEach(line => {
        ctx.beginPath();
        let first = true;
        const steps = 60;
        for (let i = 0; i <= steps; i++) {
          let lat, lng;
          if (line.type === 'lat') {
            lat = line.value;
            lng = (i / steps) * Math.PI * 2;
          } else {
            lat = ((i / steps) - 0.5) * Math.PI;
            lng = line.value;
          }
          const { x, y, z } = project(lat, lng, r);
          const opacity = z > 0 ? 0.15 : 0.03;
          if (first) {
            ctx.moveTo(cx + x, cy - y);
            ctx.strokeStyle = `rgba(229,62,62,${opacity})`;
            first = false;
          } else {
            ctx.lineTo(cx + x, cy - y);
          }
        }
        ctx.stroke();
      });

      // Draw dots
      const sorted = dots
        .map(d => ({ ...d, pos: project(d.lat, d.lng, r) }))
        .sort((a, b) => a.pos.z - b.pos.z);

      sorted.forEach(({ pos, size }) => {
        const visible = pos.z > -r * 0.2;
        const opacity = visible ? (0.3 + (pos.z / r) * 0.7) : 0.05;
        const scale = 0.7 + (pos.z / r) * 0.3;

        ctx.beginPath();
        ctx.arc(cx + pos.x, cy - pos.y, size * scale, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(229,62,62,${opacity})`;
        ctx.fill();

        if (visible && pos.z > r * 0.5) {
          ctx.beginPath();
          ctx.arc(cx + pos.x, cy - pos.y, size * scale * 2, 0, Math.PI * 2);
          const g = ctx.createRadialGradient(cx + pos.x, cy - pos.y, 0, cx + pos.x, cy - pos.y, size * scale * 2);
          g.addColorStop(0, `rgba(229,62,62,${opacity * 0.4})`);
          g.addColorStop(1, 'rgba(229,62,62,0)');
          ctx.fillStyle = g;
          ctx.fill();
        }
      });

      // Center glow
      const centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      centerGlow.addColorStop(0, 'rgba(229,62,62,0.05)');
      centerGlow.addColorStop(0.5, 'rgba(229,62,62,0.02)');
      centerGlow.addColorStop(1, 'rgba(229,62,62,0)');
      ctx.fillStyle = centerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      angle += 0.008;
      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  // Scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(el => {
        if (el.isIntersecting) el.target.classList.add('visible');
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const statusLabel = (status: string) => {
    if (status === 'upcoming') return { text: 'Em Breve', cls: 'badge-upcoming' };
    if (status === 'active') return { text: 'Ativo', cls: 'badge-active' };
    return { text: 'Finalizado', cls: 'badge-finished' };
  };

  const statsData = [
    { label: 'Torneios', value: stats.total, suffix: '' },
    { label: 'Ativos', value: stats.active, suffix: '' },
    { label: 'Finalizados', value: stats.finished, suffix: '' },
  ];

  return (
    <div style={{ minHeight: '100vh', paddingTop: '64px' }}>
      {/* HERO */}
      <section style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
      }}>
        {/* Hero background */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url(/images/hero-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.3)',
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(10,10,10,0.3) 0%, rgba(10,10,10,0.7) 60%, rgba(10,10,10,1) 100%)',
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '80px 40px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '60px',
          alignItems: 'center',
          width: '100%',
        }}>
          {/* Left content */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div style={{
                display: 'inline-block',
                background: 'rgba(229,62,62,0.1)',
                border: '1px solid rgba(229,62,62,0.3)',
                padding: '6px 16px',
                marginBottom: '20px',
                fontFamily: 'Orbitron, monospace',
                fontSize: '0.7rem',
                letterSpacing: '3px',
                color: '#e53e3e',
              }}>
                MINECRAFT PE POKEMON SERVER
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              style={{
                fontFamily: 'Orbitron, monospace',
                fontWeight: 900,
                fontSize: '3.5rem',
                lineHeight: 1.1,
                marginBottom: '24px',
                color: 'white',
              }}
            >
              ARENA DE{' '}
              <span style={{ color: '#e53e3e', textShadow: '0 0 30px rgba(229,62,62,0.8)' }}>
                TORNEIOS
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{
                fontFamily: 'Exo 2, sans-serif',
                fontSize: '1.1rem',
                color: '#a0aec0',
                lineHeight: 1.7,
                marginBottom: '40px',
                maxWidth: '500px',
              }}
            >
              Compita nos maiores torneios Pokemon do servidor. Forme sua equipe, registre-se e mostre quem e o melhor treinador.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}
            >
              <button
                onClick={() => setCurrentPage('tournaments')}
                className="btn-primary"
                style={{
                  padding: '14px 32px',
                  fontSize: '0.9rem',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: 700,
                  letterSpacing: '2px',
                  border: 'none',
                  cursor: 'pointer',
                  clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
                }}
              >
                VER TORNEIOS
              </button>
              <button
                onClick={() => setCurrentPage('leaderboard')}
                className="btn-secondary"
                style={{
                  padding: '14px 32px',
                  fontSize: '0.9rem',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: 700,
                  letterSpacing: '2px',
                  cursor: 'pointer',
                  clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
                }}
              >
                CLASSIFICACAO
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              style={{
                display: 'flex',
                gap: '32px',
                marginTop: '48px',
                paddingTop: '32px',
                borderTop: '1px solid rgba(229,62,62,0.15)',
              }}
            >
              {statsData.map((s) => (
                <div key={s.label}>
                  <div style={{
                    fontFamily: 'Orbitron, monospace',
                    fontWeight: 900,
                    fontSize: '2rem',
                    color: '#e53e3e',
                    textShadow: '0 0 20px rgba(229,62,62,0.5)',
                  }}>
                    {s.value}{s.suffix}
                  </div>
                  <div style={{
                    fontFamily: 'Rajdhani, sans-serif',
                    fontSize: '0.85rem',
                    color: '#666',
                    letterSpacing: '2px',
                    textTransform: 'uppercase',
                  }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right - 3D Globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            <div style={{
              position: 'relative',
              width: '300px',
              height: '300px',
            }}>
              <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
              
              {/* Trophy overlay */}
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <img
                  src="/images/trophy.png"
                  alt="Trophy"
                  className="animate-float"
                  style={{
                    width: '120px',
                    height: '120px',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 0 20px rgba(229,62,62,0.6))',
                  }}
                />
              </div>

              {/* Orbital ring */}
              <div style={{
                position: 'absolute',
                inset: '-20px',
                border: '1px solid rgba(229,62,62,0.15)',
                borderRadius: '50%',
                animation: 'spin 20s linear infinite',
              }} />
              <div style={{
                position: 'absolute',
                inset: '-40px',
                border: '1px solid rgba(229,62,62,0.08)',
                borderRadius: '50%',
                animation: 'spin 30s linear infinite reverse',
              }} />
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute',
          bottom: '30px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          color: '#555',
        }}>
          <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '3px' }}>SCROLL</span>
          <div style={{
            width: '1px',
            height: '40px',
            background: 'linear-gradient(180deg, #e53e3e, transparent)',
            animation: 'pulse-red 2s ease-in-out infinite',
          }} />
        </div>
      </section>

      {/* FEATURED TOURNAMENTS */}
      <section style={{ padding: '100px 40px', maxWidth: '1400px', margin: '0 auto' }}>
        <div className="reveal" style={{ textAlign: 'center', marginBottom: '60px' }}>
          <div style={{
            fontFamily: 'Orbitron, monospace',
            fontSize: '0.7rem',
            letterSpacing: '4px',
            color: '#e53e3e',
            marginBottom: '12px',
          }}>
            COMPETICOES
          </div>
          <h2 style={{
            fontFamily: 'Orbitron, monospace',
            fontWeight: 800,
            fontSize: '2.2rem',
            color: 'white',
          }}>
            TORNEIOS <span style={{ color: '#e53e3e' }}>RECENTES</span>
          </h2>
          <div className="red-line" style={{ width: '120px', margin: '20px auto' }} />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
        }}>
          {tournaments.length > 0 ? tournaments.map((t, i) => {
            const s = statusLabel(t.status);
            return (
              <motion.div
                key={t.id}
                className="tournament-card reveal card-3d"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                viewport={{ once: true }}
                style={{
                  padding: '28px',
                  cursor: 'pointer',
                  borderRadius: '2px',
                }}
                onClick={() => setCurrentPage('tournaments')}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{
                    fontFamily: 'Orbitron, monospace',
                    fontSize: '0.65rem',
                    letterSpacing: '2px',
                    color: '#555',
                    padding: '4px 10px',
                    border: '1px solid #222',
                  }}>
                    {t.type === 'team' ? 'EQUIPES' : 'SOLO'}
                  </div>
                  <span className={s.cls} style={{
                    padding: '4px 12px',
                    fontSize: '0.7rem',
                    fontFamily: 'Orbitron, monospace',
                    letterSpacing: '1px',
                    borderRadius: '2px',
                  }}>
                    {s.text}
                  </span>
                </div>

                <h3 style={{
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  color: 'white',
                  marginBottom: '10px',
                }}>
                  {t.name}
                </h3>
                <p style={{
                  fontFamily: 'Rajdhani, sans-serif',
                  color: '#666',
                  fontSize: '0.95rem',
                  marginBottom: '20px',
                  lineHeight: 1.5,
                }}>
                  {t.description || 'Torneio competitivo do servidor PokeMC'}
                </p>

                <div className="red-line" style={{ marginBottom: '16px' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', color: '#555', letterSpacing: '2px' }}>MAX</div>
                    <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: '#e53e3e' }}>
                      {t.max_participants} {t.type === 'team' ? 'equipes' : 'jogadores'}
                    </div>
                  </div>
                  {t.prize && (
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', color: '#555', letterSpacing: '2px' }}>PREMIO</div>
                      <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: '#ffd700' }}>{t.prize}</div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          }) : (
            <div style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '60px',
              color: '#555',
              fontFamily: 'Rajdhani, sans-serif',
              fontSize: '1.1rem',
            }}>
              Nenhum torneio criado ainda. O administrador pode criar torneios na area admin.
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: '40px' }}>
          <button
            onClick={() => setCurrentPage('tournaments')}
            className="btn-secondary"
            style={{
              padding: '12px 32px',
              fontFamily: 'Orbitron, monospace',
              fontSize: '0.8rem',
              letterSpacing: '2px',
              cursor: 'pointer',
            }}
          >
            VER TODOS OS TORNEIOS
          </button>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{
        padding: '100px 40px',
        background: 'rgba(229,62,62,0.02)',
        borderTop: '1px solid rgba(229,62,62,0.08)',
        borderBottom: '1px solid rgba(229,62,62,0.08)',
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div className="reveal" style={{ textAlign: 'center', marginBottom: '60px' }}>
            <div style={{
              fontFamily: 'Orbitron, monospace',
              fontSize: '0.7rem',
              letterSpacing: '4px',
              color: '#e53e3e',
              marginBottom: '12px',
            }}>
              COMO FUNCIONA
            </div>
            <h2 style={{
              fontFamily: 'Orbitron, monospace',
              fontWeight: 800,
              fontSize: '2.2rem',
              color: 'white',
            }}>
              SISTEMA DE <span style={{ color: '#e53e3e' }}>COMPETICAO</span>
            </h2>
            <div className="red-line" style={{ width: '120px', margin: '20px auto' }} />
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '32px',
          }}>
            {[
              {
                num: '01',
                title: 'Registro',
                desc: 'O administrador registra equipes e jogadores no sistema com login unico para cada um.',
              },
              {
                num: '02',
                title: 'Torneios',
                desc: 'Torneios de equipes ou solo sao criados e os participantes sao inscritos pelo admin.',
              },
              {
                num: '03',
                title: 'Partidas',
                desc: 'As partidas sao gerenciadas e os resultados registrados pelo administrador do servidor.',
              },
              {
                num: '04',
                title: 'Classificacao',
                desc: 'Pontos sao distribuidos baseados nos resultados e as classificacoes sao atualizadas.',
              },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                className="reveal"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                style={{
                  padding: '32px 24px',
                  background: 'rgba(17,17,17,0.8)',
                  border: '1px solid rgba(229,62,62,0.1)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{
                  position: 'absolute',
                  top: '16px',
                  right: '20px',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: 900,
                  fontSize: '3rem',
                  color: 'rgba(229,62,62,0.08)',
                  lineHeight: 1,
                }}>
                  {step.num}
                </div>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: 'rgba(229,62,62,0.1)',
                  border: '1px solid rgba(229,62,62,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: 700,
                  fontSize: '1rem',
                  color: '#e53e3e',
                  clipPath: 'polygon(6px 0%, 100% 0%, calc(100% - 6px) 100%, 0% 100%)',
                }}>
                  {step.num}
                </div>
                <h3 style={{
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: 700,
                  fontSize: '1rem',
                  color: 'white',
                  marginBottom: '12px',
                  letterSpacing: '1px',
                }}>
                  {step.title}
                </h3>
                <p style={{
                  fontFamily: 'Rajdhani, sans-serif',
                  color: '#666',
                  lineHeight: 1.6,
                  fontSize: '0.95rem',
                }}>
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '100px 40px', textAlign: 'center' }}>
        <div className="reveal" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <img
            src="/images/pokeball-logo.png"
            alt="Pokeball"
            className="animate-float"
            style={{
              width: '80px',
              height: '80px',
              objectFit: 'contain',
              marginBottom: '24px',
              filter: 'drop-shadow(0 0 20px rgba(229,62,62,0.5))',
            }}
          />
          <h2 style={{
            fontFamily: 'Orbitron, monospace',
            fontWeight: 800,
            fontSize: '2rem',
            color: 'white',
            marginBottom: '16px',
          }}>
            PRONTO PARA <span style={{ color: '#e53e3e' }}>COMPETIR?</span>
          </h2>
          <p style={{
            fontFamily: 'Exo 2, sans-serif',
            color: '#666',
            marginBottom: '32px',
            lineHeight: 1.7,
          }}>
            Entre em contato com o administrador do servidor para registrar sua equipe e comecar a competir nos torneios oficiais.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => setCurrentPage('tournaments')}
              className="btn-primary"
              style={{
                padding: '14px 32px',
                fontFamily: 'Orbitron, monospace',
                fontSize: '0.85rem',
                letterSpacing: '2px',
                border: 'none',
                cursor: 'pointer',
                clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
              }}
            >
              VER TORNEIOS
            </button>
            <button
              onClick={() => setCurrentPage('leaderboard')}
              className="btn-secondary"
              style={{
                padding: '14px 32px',
                fontFamily: 'Orbitron, monospace',
                fontSize: '0.85rem',
                letterSpacing: '2px',
                cursor: 'pointer',
                clipPath: 'polygon(12px 0%, 100% 0%, calc(100% - 12px) 100%, 0% 100%)',
              }}
            >
              RANKING
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(229,62,62,0.1)',
        padding: '40px',
        textAlign: 'center',
      }}>
        <div style={{
          fontFamily: 'Orbitron, monospace',
          fontWeight: 900,
          fontSize: '1.2rem',
          color: '#e53e3e',
          marginBottom: '8px',
          textShadow: '0 0 10px rgba(229,62,62,0.3)',
        }}>
          POKEARENA
        </div>
        <div style={{
          fontFamily: 'Rajdhani, sans-serif',
          color: '#333',
          fontSize: '0.9rem',
          letterSpacing: '1px',
        }}>
          Sistema de Torneios — Minecraft PE Pokemon Server
        </div>
      </footer>
    </div>
  );
}
