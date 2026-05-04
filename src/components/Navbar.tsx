import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
}

export default function Navbar({ currentPage, setCurrentPage }: NavbarProps) {
  const { isAdmin, currentUser, logout } = useAuthStore();
  const [_menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Início' },
    { id: 'tournaments', label: 'Torneios' },
    { id: 'leaderboard', label: 'Classificação' },
    { id: 'teams', label: 'Equipes' },
    { id: 'players', label: 'Jogadores' },
  ];

  const handleNav = (page: string) => {
    setCurrentPage(page);
    setMenuOpen(false);
  };

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      background: 'rgba(10, 10, 10, 0.95)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(229, 62, 62, 0.15)',
      boxShadow: '0 4px 30px rgba(0,0,0,0.5)',
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
          {/* Logo */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
            onClick={() => handleNav('home')}
          >
            <img
              src="/images/pokeball-logo.png"
              alt="Logo"
              style={{ width: '40px', height: '40px', objectFit: 'contain' }}
            />
            <div>
              <div style={{
                fontFamily: 'Orbitron, monospace',
                fontWeight: 900,
                fontSize: '1.1rem',
                color: '#e53e3e',
                letterSpacing: '2px',
                lineHeight: 1,
                textShadow: '0 0 10px rgba(229,62,62,0.5)',
              }}>
                POKEARENA
              </div>
              <div style={{
                fontFamily: 'Rajdhani, sans-serif',
                fontSize: '0.65rem',
                color: '#666',
                letterSpacing: '3px',
                lineHeight: 1,
              }}>
                MINECRAFT PE
              </div>
            </div>
          </div>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                style={{
                  background: 'none',
                  border: 'none',
                  color: currentPage === item.id ? '#e53e3e' : '#a0aec0',
                  fontFamily: 'Rajdhani, sans-serif',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  letterSpacing: '1px',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  transition: 'color 0.3s ease',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Auth section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {isAdmin ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={() => handleNav('admin')}
                  style={{
                    background: 'linear-gradient(135deg, #e53e3e, #c53030)',
                    border: 'none',
                    color: 'white',
                    fontFamily: 'Orbitron, monospace',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    letterSpacing: '1px',
                    padding: '8px 16px',
                    cursor: 'pointer',
                    clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                  }}
                >
                  ADMIN
                </button>
                <button
                  onClick={logout}
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(229,62,62,0.3)',
                    color: '#e53e3e',
                    fontFamily: 'Rajdhani, sans-serif',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    padding: '7px 14px',
                    cursor: 'pointer',
                  }}
                >
                  Sair
                </button>
              </div>
            ) : currentUser ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ color: '#e53e3e', fontFamily: 'Rajdhani, sans-serif', fontWeight: 600 }}>
                  {currentUser.name}
                </span>
                <button onClick={logout} style={{
                  background: 'transparent',
                  border: '1px solid rgba(229,62,62,0.3)',
                  color: '#e53e3e',
                  fontFamily: 'Rajdhani, sans-serif',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  padding: '7px 14px',
                  cursor: 'pointer',
                }}>
                  Sair
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNav('login')}
                className="btn-primary"
                style={{
                  fontFamily: 'Orbitron, monospace',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  letterSpacing: '1px',
                  padding: '8px 20px',
                  clipPath: 'polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                LOGIN
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
