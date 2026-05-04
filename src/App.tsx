import { useState, useEffect } from 'react';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import TournamentsPage from './pages/TournamentsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import TeamsPage from './pages/TeamsPage';
import PlayersPage from './pages/PlayersPage';
import AdminPage from './pages/AdminPage';
import { useAuthStore } from './store/authStore';
import { Toaster } from 'react-hot-toast';
import { checkAndSetupDB } from './lib/autoSetup';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const { isAdmin } = useAuthStore();

  useEffect(() => {
    checkAndSetupDB();
  }, []);

  // If admin navigates away from admin to protected area
  useEffect(() => {
    if (currentPage === 'admin' && !isAdmin) {
      setCurrentPage('login');
    }
  }, [currentPage, isAdmin]);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage setCurrentPage={setCurrentPage} />;
      case 'login':
        return <LoginPage setCurrentPage={setCurrentPage} />;
      case 'tournaments':
        return <TournamentsPage />;
      case 'leaderboard':
        return <LeaderboardPage />;
      case 'teams':
        return <TeamsPage />;
      case 'players':
        return <PlayersPage />;
      case 'admin':
        return <AdminPage setCurrentPage={setCurrentPage} />;
      default:
        return <HomePage setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      position: 'relative',
    }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111',
            color: '#e2e8f0',
            border: '1px solid rgba(229, 62, 62, 0.3)',
            fontFamily: 'Rajdhani, sans-serif',
          },
          success: {
            iconTheme: { primary: '#e53e3e', secondary: '#fff' },
          },
        }}
      />
      <ParticleBackground />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <main>
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
