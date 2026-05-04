import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import toast, { Toaster } from 'react-hot-toast';

interface LoginPageProps {
  setCurrentPage: (page: string) => void;
}

export default function LoginPage({ setCurrentPage }: LoginPageProps) {
  const [tab, setTab] = useState<'admin' | 'team' | 'player'>('admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (tab === 'admin') {
        const ok = login(username, password, 'admin');
        if (ok) {
          toast.success('Bem-vindo, Administrador!');
          setTimeout(() => setCurrentPage('admin'), 800);
        } else {
          toast.error('Credenciais de administrador invalidas');
        }
      } else if (tab === 'team') {
        const { data, error } = await supabase
          .from('teams')
          .select('*')
          .eq('username', username)
          .single();

        if (error || !data) {
          toast.error('Equipe nao encontrada');
        } else if (data.password_hash !== password) {
          toast.error('Senha incorreta');
        } else {
          login(username, password, 'team', { id: data.id, name: data.name });
          toast.success(`Bem-vindo, ${data.name}!`);
          setTimeout(() => setCurrentPage('home'), 800);
        }
      } else {
        const { data, error } = await supabase
          .from('players')
          .select('*')
          .eq('username', username)
          .single();

        if (error || !data) {
          toast.error('Jogador nao encontrado');
        } else if (data.password_hash !== password) {
          toast.error('Senha incorreta');
        } else {
          login(username, password, 'player', { id: data.id, name: data.nickname });
          toast.success(`Bem-vindo, ${data.nickname}!`);
          setTimeout(() => setCurrentPage('home'), 800);
        }
      }
    } catch {
      toast.error('Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      paddingTop: '64px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '100px 20px',
    }}>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#111', color: '#e2e8f0', border: '1px solid rgba(229,62,62,0.3)' },
      }} />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#111',
          border: '1px solid rgba(229,62,62,0.15)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top red line */}
        <div style={{
          height: '3px',
          background: 'linear-gradient(90deg, transparent, #e53e3e, transparent)',
        }} />

        {/* Corner decorations */}
        <div style={{ position: 'absolute', top: 0, right: 0, width: '60px', height: '60px', borderTop: '2px solid rgba(229,62,62,0.3)', borderRight: '2px solid rgba(229,62,62,0.3)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, width: '60px', height: '60px', borderBottom: '2px solid rgba(229,62,62,0.1)', borderLeft: '2px solid rgba(229,62,62,0.1)' }} />

        <div style={{ padding: '40px' }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <img
              src="/images/pokeball-logo.png"
              alt="Logo"
              style={{ width: '60px', height: '60px', objectFit: 'contain', marginBottom: '12px', filter: 'drop-shadow(0 0 15px rgba(229,62,62,0.5))' }}
            />
            <div style={{
              fontFamily: 'Orbitron, monospace',
              fontWeight: 900,
              fontSize: '1.4rem',
              color: '#e53e3e',
              letterSpacing: '3px',
              textShadow: '0 0 20px rgba(229,62,62,0.4)',
            }}>
              ACESSO
            </div>
          </div>

          {/* Tabs */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '4px',
            marginBottom: '28px',
            background: '#0a0a0a',
            padding: '4px',
          }}>
            {(['admin', 'team', 'player'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: '10px',
                  background: tab === t ? 'rgba(229,62,62,0.15)' : 'transparent',
                  border: tab === t ? '1px solid rgba(229,62,62,0.3)' : '1px solid transparent',
                  color: tab === t ? '#e53e3e' : '#555',
                  fontFamily: 'Orbitron, monospace',
                  fontSize: '0.65rem',
                  letterSpacing: '1px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                }}
              >
                {t === 'admin' ? 'ADMIN' : t === 'team' ? 'EQUIPE' : 'JOGADOR'}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                fontFamily: 'Orbitron, monospace',
                fontSize: '0.65rem',
                letterSpacing: '2px',
                color: '#555',
                marginBottom: '8px',
              }}>
                USUARIO
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder={tab === 'admin' ? 'adm' : tab === 'team' ? 'usuario_equipe' : 'usuario_jogador'}
                className="input-dark"
                required
              />
            </div>

            <div style={{ marginBottom: '28px' }}>
              <label style={{
                display: 'block',
                fontFamily: 'Orbitron, monospace',
                fontSize: '0.65rem',
                letterSpacing: '2px',
                color: '#555',
                marginBottom: '8px',
              }}>
                SENHA
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-dark"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                fontFamily: 'Orbitron, monospace',
                fontSize: '0.85rem',
                fontWeight: 700,
                letterSpacing: '3px',
                border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                clipPath: 'polygon(10px 0%, 100% 0%, calc(100% - 10px) 100%, 0% 100%)',
              }}
            >
              {loading ? 'VERIFICANDO...' : 'ENTRAR'}
            </button>
          </form>

          <div style={{
            textAlign: 'center',
            marginTop: '24px',
            fontFamily: 'Rajdhani, sans-serif',
            color: '#333',
            fontSize: '0.85rem',
          }}>
            Nao tem acesso? Contate o administrador do servidor
          </div>
        </div>
      </motion.div>
    </div>
  );
}
