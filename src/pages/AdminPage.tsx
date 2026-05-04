import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import {
  getTournaments, createTournament, updateTournament, deleteTournament,
  getTeams, createTeam, deleteTeam, updateTeamPoints,
  getPlayers, createPlayer, deletePlayer, updatePlayerPoints,
  getTournamentTeams, getTournamentPlayers, registerTeamInTournament,
  registerPlayerInTournament, removeTeamFromTournament, removePlayerFromTournament,
  getMatches, createMatch, updateMatch, deleteMatch,
} from '../lib/db';
import toast, { Toaster } from 'react-hot-toast';

interface AdminPageProps {
  setCurrentPage: (page: string) => void;
}

type AdminTab = 'tournaments' | 'teams' | 'players' | 'matches' | 'points';

export default function AdminPage({ setCurrentPage }: AdminPageProps) {
  const { isAdmin } = useAuthStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('tournaments');
  const [loading, setLoading] = useState(false);

  // Data
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<any | null>(null);
  const [tournamentParticipants, setTournamentParticipants] = useState<any[]>([]);

  // Forms
  const [showModal, setShowModal] = useState('');
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!isAdmin) { setCurrentPage('login'); return; }
    loadAll();
  }, [isAdmin]);

  const loadAll = async () => {
    setLoading(true);
    const [t, te, p] = await Promise.all([getTournaments(), getTeams(), getPlayers()]);
    if (t.data) setTournaments(t.data);
    if (te.data) setTeams(te.data);
    if (p.data) setPlayers(p.data);
    setLoading(false);
  };

  const loadTournamentParticipants = async (t: any) => {
    setSelectedTournament(t);
    if (t.type === 'team') {
      const { data } = await getTournamentTeams(t.id);
      setTournamentParticipants(data || []);
    } else {
      const { data } = await getTournamentPlayers(t.id);
      setTournamentParticipants(data || []);
    }
    const { data: m } = await getMatches(t.id);
    setMatches(m || []);
  };

  const handleCreateTournament = async () => {
    if (!formData.name || !formData.type) { toast.error('Preencha todos os campos'); return; }
    const { data, error } = await createTournament({
      name: formData.name,
      type: formData.type,
      description: formData.description,
      max_participants: parseInt(formData.max_participants) || 16,
      prize: formData.prize,
    });
    if (error) { toast.error('Erro ao criar torneio: ' + error.message); return; }
    toast.success('Torneio criado!');
    setShowModal('');
    setFormData({});
    loadAll();
    if (data) loadTournamentParticipants(data);
  };

  const handleUpdateTournament = async () => {
    if (!selectedTournament) return;
    const { error } = await updateTournament(selectedTournament.id, {
      status: formData.status,
      name: formData.name,
      description: formData.description,
      prize: formData.prize,
    });
    if (error) { toast.error('Erro: ' + error.message); return; }
    toast.success('Torneio atualizado!');
    setShowModal('');
    loadAll();
  };

  const handleDeleteTournament = async (id: string) => {
    if (!confirm('Deletar este torneio?')) return;
    const { error } = await deleteTournament(id);
    if (error) { toast.error('Erro: ' + error.message); return; }
    toast.success('Torneio deletado!');
    setSelectedTournament(null);
    loadAll();
  };

  const handleCreateTeam = async () => {
    if (!formData.name || !formData.username || !formData.password) { toast.error('Preencha todos os campos'); return; }
    const { error } = await createTeam({
      name: formData.name,
      username: formData.username,
      password_hash: formData.password,
    });
    if (error) { toast.error('Erro: ' + (error.message.includes('unique') ? 'Usuario ja existe' : error.message)); return; }
    toast.success('Equipe criada!');
    setShowModal('');
    setFormData({});
    loadAll();
  };

  const handleCreatePlayer = async () => {
    if (!formData.nickname || !formData.username || !formData.password) { toast.error('Preencha todos os campos'); return; }
    const { error } = await createPlayer({
      nickname: formData.nickname,
      username: formData.username,
      password_hash: formData.password,
      team_id: formData.team_id || undefined,
    });
    if (error) { toast.error('Erro: ' + (error.message.includes('unique') ? 'Usuario ja existe' : error.message)); return; }
    toast.success('Jogador criado!');
    setShowModal('');
    setFormData({});
    loadAll();
  };

  const handleRegisterInTournament = async () => {
    if (!selectedTournament || !formData.participant_id) { toast.error('Selecione um participante'); return; }
    let error;
    if (selectedTournament.type === 'team') {
      const r = await registerTeamInTournament(selectedTournament.id, formData.participant_id);
      error = r.error;
    } else {
      const r = await registerPlayerInTournament(selectedTournament.id, formData.participant_id);
      error = r.error;
    }
    if (error) { toast.error('Erro: ' + (error.message.includes('unique') ? 'Ja inscrito' : error.message)); return; }
    toast.success('Inscrito com sucesso!');
    setShowModal('');
    setFormData({});
    loadTournamentParticipants(selectedTournament);
  };

  const handleRemoveParticipant = async (_participantId: string, entityId: string) => {
    if (!selectedTournament) return;
    let error;
    if (selectedTournament.type === 'team') {
      const r = await removeTeamFromTournament(selectedTournament.id, entityId);
      error = r.error;
    } else {
      const r = await removePlayerFromTournament(selectedTournament.id, entityId);
      error = r.error;
    }
    if (error) { toast.error('Erro: ' + error.message); return; }
    toast.success('Removido!');
    loadTournamentParticipants(selectedTournament);
  };

  const handleCreateMatch = async () => {
    if (!selectedTournament) return;
    const match: any = {
      tournament_id: selectedTournament.id,
      round: parseInt(formData.round) || 1,
    };
    if (selectedTournament.type === 'team') {
      match.team1_id = formData.team1_id;
      match.team2_id = formData.team2_id;
    } else {
      match.player1_id = formData.player1_id;
      match.player2_id = formData.player2_id;
    }
    if (formData.scheduled_at) match.scheduled_at = formData.scheduled_at;
    const { error } = await createMatch(match);
    if (error) { toast.error('Erro: ' + error.message); return; }
    toast.success('Partida criada!');
    setShowModal('');
    setFormData({});
    loadTournamentParticipants(selectedTournament);
  };

  const handleFinishMatch = async () => {
    if (!formData.match_id) return;
    const m = matches.find(x => x.id === formData.match_id);
    if (!m) return;
    const s1 = parseInt(formData.score1) || 0;
    const s2 = parseInt(formData.score2) || 0;
    const updates: any = {
      score_team1: s1,
      score_team2: s2,
      status: 'finished',
      played_at: new Date().toISOString(),
    };

    if (selectedTournament?.type === 'team') {
      if (s1 > s2 && m.team1_id) updates.winner_team_id = m.team1_id;
      else if (s2 > s1 && m.team2_id) updates.winner_team_id = m.team2_id;
    } else {
      if (s1 > s2 && m.player1_id) updates.winner_player_id = m.player1_id;
      else if (s2 > s1 && m.player2_id) updates.winner_player_id = m.player2_id;
    }

    const { error } = await updateMatch(formData.match_id, updates);
    if (error) { toast.error('Erro: ' + error.message); return; }

    // Update points
    const pts = parseInt(formData.points_win) || 3;
    const ptsDraw = parseInt(formData.points_draw) || 1;

    if (selectedTournament?.type === 'team') {
      if (s1 > s2 && m.team1_id && m.team2_id) {
        await updateTeamPoints(m.team1_id, pts, 'win');
        await updateTeamPoints(m.team2_id, 0, 'loss');
      } else if (s2 > s1 && m.team1_id && m.team2_id) {
        await updateTeamPoints(m.team2_id, pts, 'win');
        await updateTeamPoints(m.team1_id, 0, 'loss');
      } else if (m.team1_id && m.team2_id) {
        await updateTeamPoints(m.team1_id, ptsDraw, 'draw');
        await updateTeamPoints(m.team2_id, ptsDraw, 'draw');
      }
    } else {
      if (s1 > s2 && m.player1_id && m.player2_id) {
        await updatePlayerPoints(m.player1_id, pts, 'win');
        await updatePlayerPoints(m.player2_id, 0, 'loss');
      } else if (s2 > s1 && m.player1_id && m.player2_id) {
        await updatePlayerPoints(m.player2_id, pts, 'win');
        await updatePlayerPoints(m.player1_id, 0, 'loss');
      } else if (m.player1_id && m.player2_id) {
        await updatePlayerPoints(m.player1_id, ptsDraw, 'draw');
        await updatePlayerPoints(m.player2_id, ptsDraw, 'draw');
      }
    }

    toast.success('Partida finalizada e pontos atualizados!');
    setShowModal('');
    setFormData({});
    loadAll();
    if (selectedTournament) loadTournamentParticipants(selectedTournament);
  };

  const handleAddPoints = async () => {
    const pts = parseInt(formData.points);
    if (!pts || (!formData.entity_id)) { toast.error('Preencha todos os campos'); return; }
    const result = formData.result || 'win';
    if (formData.entity_type === 'team') {
      const { error } = await updateTeamPoints(formData.entity_id, pts, result);
      if (error) { toast.error('Erro: ' + error.message); return; }
    } else {
      const { error } = await updatePlayerPoints(formData.entity_id, pts, result);
      if (error) { toast.error('Erro: ' + error.message); return; }
    }
    toast.success('Pontos adicionados!');
    setShowModal('');
    setFormData({});
    loadAll();
  };

  const sidebarItems: { id: AdminTab; label: string; icon: string }[] = [
    { id: 'tournaments', label: 'Torneios', icon: '◈' },
    { id: 'teams', label: 'Equipes', icon: '◆' },
    { id: 'players', label: 'Jogadores', icon: '◉' },
    { id: 'matches', label: 'Partidas', icon: '◐' },
    { id: 'points', label: 'Pontos', icon: '◈' },
  ];

  if (!isAdmin) return null;

  const inputStyle = {
    background: 'rgba(10,10,10,0.8)',
    border: '1px solid rgba(229,62,62,0.2)',
    color: '#e2e8f0',
    padding: '10px 14px',
    width: '100%',
    fontFamily: 'Rajdhani, sans-serif',
    fontSize: '0.95rem',
    outline: 'none',
    marginBottom: '12px',
  };

  const labelStyle = {
    display: 'block' as const,
    fontFamily: 'Orbitron, monospace',
    fontSize: '0.6rem',
    letterSpacing: '2px',
    color: '#555',
    marginBottom: '6px',
  };

  const selectStyle = {
    ...inputStyle,
    cursor: 'pointer',
  };

  return (
    <div style={{ minHeight: '100vh', paddingTop: '64px', display: 'flex' }}>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#111', color: '#e2e8f0', border: '1px solid rgba(229,62,62,0.3)' },
      }} />

      {/* Sidebar */}
      <div className="side-nav" style={{ width: '220px', flexShrink: 0, minHeight: 'calc(100vh - 64px)' }}>
        <div style={{ padding: '24px 20px 16px' }}>
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '3px', color: '#333', marginBottom: '16px' }}>
            ADMINISTRACAO
          </div>
        </div>

        {sidebarItems.map(item => (
          <div
            key={item.id}
            className={`side-nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span style={{ fontFamily: 'monospace', fontSize: '1rem' }}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}

        <div style={{ padding: '20px', marginTop: 'auto' }}>
          <div className="red-line" style={{ marginBottom: '16px' }} />
          <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', letterSpacing: '2px', color: '#333' }}>
            ADMIN PANEL v1.0
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {/* Header */}
        <div style={{
          padding: '24px 32px',
          borderBottom: '1px solid rgba(229,62,62,0.1)',
          background: 'rgba(17,17,17,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '3px', color: '#e53e3e', marginBottom: '4px' }}>
              PAINEL ADMINISTRATIVO
            </div>
            <h1 style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '1.4rem', color: 'white' }}>
              {sidebarItems.find(s => s.id === activeTab)?.label}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {activeTab === 'tournaments' && (
              <button onClick={() => { setFormData({}); setShowModal('create-tournament'); }}
                className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.75rem', letterSpacing: '1px', border: 'none', cursor: 'pointer', fontFamily: 'Orbitron, monospace' }}>
                + NOVO TORNEIO
              </button>
            )}
            {activeTab === 'teams' && (
              <button onClick={() => { setFormData({}); setShowModal('create-team'); }}
                className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.75rem', letterSpacing: '1px', border: 'none', cursor: 'pointer', fontFamily: 'Orbitron, monospace' }}>
                + NOVA EQUIPE
              </button>
            )}
            {activeTab === 'players' && (
              <button onClick={() => { setFormData({}); setShowModal('create-player'); }}
                className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.75rem', letterSpacing: '1px', border: 'none', cursor: 'pointer', fontFamily: 'Orbitron, monospace' }}>
                + NOVO JOGADOR
              </button>
            )}
            {activeTab === 'points' && (
              <button onClick={() => { setFormData({ entity_type: 'team' }); setShowModal('add-points'); }}
                className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.75rem', letterSpacing: '1px', border: 'none', cursor: 'pointer', fontFamily: 'Orbitron, monospace' }}>
                + ADICIONAR PONTOS
              </button>
            )}
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
              <div className="spinner" />
            </div>
          ) : (
            <>
              {/* TOURNAMENTS TAB */}
              {activeTab === 'tournaments' && (
                <div style={{ display: 'grid', gridTemplateColumns: selectedTournament ? '1fr 1.2fr' : '1fr', gap: '24px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {tournaments.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '60px', color: '#333', fontFamily: 'Rajdhani, sans-serif', border: '1px solid rgba(229,62,62,0.05)' }}>
                        Nenhum torneio criado ainda
                      </div>
                    ) : tournaments.map((t) => (
                      <div key={t.id} style={{
                        padding: '20px', background: selectedTournament?.id === t.id ? 'rgba(229,62,62,0.06)' : '#111',
                        border: `1px solid ${selectedTournament?.id === t.id ? 'rgba(229,62,62,0.3)' : 'rgba(229,62,62,0.08)'}`,
                        cursor: 'pointer', transition: 'all 0.3s', position: 'relative',
                      }}
                        onClick={() => loadTournamentParticipants(t)}
                      >
                        {selectedTournament?.id === t.id && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', background: '#e53e3e' }} />}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '0.95rem', color: 'white', marginBottom: '4px' }}>{t.name}</div>
                            <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.8rem', color: '#555' }}>
                              {t.type === 'team' ? 'EQUIPES' : 'SOLO'} • Max: {t.max_participants} • {t.status.toUpperCase()}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={(e) => { e.stopPropagation(); setFormData({ name: t.name, status: t.status, description: t.description, prize: t.prize }); setShowModal('edit-tournament'); setSelectedTournament(t); }}
                              style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(229,62,62,0.2)', color: '#e53e3e', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                              EDITAR
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); handleDeleteTournament(t.id); }}
                              style={{ padding: '6px 12px', background: 'transparent', border: '1px solid rgba(229,62,62,0.2)', color: '#555', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                              DEL
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tournament management panel */}
                  {selectedTournament && (
                    <div style={{ background: '#111', border: '1px solid rgba(229,62,62,0.1)', height: 'fit-content' }}>
                      <div style={{ height: '3px', background: 'linear-gradient(90deg, #e53e3e, transparent)' }} />
                      <div style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                          <div>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '2px', color: '#e53e3e', marginBottom: '4px' }}>GERENCIAR</div>
                            <div style={{ fontFamily: 'Orbitron, monospace', fontWeight: 700, color: 'white' }}>{selectedTournament.name}</div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => { setFormData({}); setShowModal('register-participant'); }}
                              style={{ padding: '8px 14px', background: 'rgba(229,62,62,0.1)', border: '1px solid rgba(229,62,62,0.3)', color: '#e53e3e', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                              + INSCRICAO
                            </button>
                            <button onClick={() => { setFormData({}); setShowModal('create-match'); }}
                              style={{ padding: '8px 14px', background: 'transparent', border: '1px solid rgba(229,62,62,0.2)', color: '#555', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                              + PARTIDA
                            </button>
                          </div>
                        </div>

                        <div className="red-line" style={{ marginBottom: '20px' }} />

                        {/* Participants */}
                        <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '2px', color: '#e53e3e', marginBottom: '12px' }}>
                          {selectedTournament.type === 'team' ? 'EQUIPES' : 'JOGADORES'} ({tournamentParticipants.length})
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '20px' }}>
                          {tournamentParticipants.length === 0 ? (
                            <div style={{ padding: '16px', textAlign: 'center', color: '#333', fontFamily: 'Rajdhani, sans-serif', border: '1px solid rgba(229,62,62,0.04)' }}>
                              Nenhum participante inscrito
                            </div>
                          ) : tournamentParticipants.map((p: any) => {
                            const entity = selectedTournament.type === 'team' ? p.teams : p.players;
                            return (
                              <div key={p.id} style={{
                                display: 'flex', alignItems: 'center', gap: '10px',
                                padding: '10px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.03)',
                              }}>
                                <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white', flex: 1 }}>
                                  {entity?.name || entity?.nickname}
                                </div>
                                <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', color: '#e53e3e' }}>
                                  {entity?.points || 0} pts
                                </div>
                                <button
                                  onClick={() => handleRemoveParticipant(p.id, selectedTournament.type === 'team' ? p.team_id : p.player_id)}
                                  style={{ padding: '4px 8px', background: 'transparent', border: '1px solid rgba(229,62,62,0.15)', color: '#555', fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', cursor: 'pointer' }}
                                >
                                  REM
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        {/* Matches */}
                        {matches.length > 0 && (
                          <>
                            <div className="red-line" style={{ marginBottom: '20px' }} />
                            <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', letterSpacing: '2px', color: '#e53e3e', marginBottom: '12px' }}>
                              PARTIDAS ({matches.length})
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {matches.map((m: any) => (
                                <div key={m.id} style={{
                                  padding: '12px 14px', background: 'rgba(255,255,255,0.02)',
                                  border: '1px solid rgba(255,255,255,0.04)',
                                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                }}>
                                  <div>
                                    <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', color: '#333', marginBottom: '2px' }}>ROUND {m.round}</div>
                                    <div style={{ fontFamily: 'Rajdhani, sans-serif', color: 'white', fontSize: '0.9rem' }}>
                                      {m.status === 'finished' ? `${m.score_team1} x ${m.score_team2}` : 'Aguardando'}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{
                                      padding: '2px 8px', fontSize: '0.55rem', fontFamily: 'Orbitron, monospace',
                                      background: m.status === 'finished' ? 'rgba(107,114,128,0.2)' : 'rgba(59,130,246,0.2)',
                                      color: m.status === 'finished' ? '#9ca3af' : '#93c5fd',
                                      border: `1px solid ${m.status === 'finished' ? 'rgba(107,114,128,0.3)' : 'rgba(59,130,246,0.3)'}`,
                                    }}>
                                      {m.status === 'finished' ? 'FIM' : 'PEND'}
                                    </span>
                                    {m.status !== 'finished' && (
                                      <button
                                        onClick={() => { setFormData({ match_id: m.id, points_win: 3, points_draw: 1 }); setShowModal('finish-match'); }}
                                        style={{ padding: '4px 10px', background: 'rgba(229,62,62,0.1)', border: '1px solid rgba(229,62,62,0.3)', color: '#e53e3e', fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', cursor: 'pointer' }}>
                                        FINALIZAR
                                      </button>
                                    )}
                                    <button onClick={() => deleteMatch(m.id).then(() => { toast.success('Partida deletada'); loadTournamentParticipants(selectedTournament); })}
                                      style={{ padding: '4px 8px', background: 'transparent', border: '1px solid rgba(229,62,62,0.1)', color: '#444', fontFamily: 'Orbitron, monospace', fontSize: '0.55rem', cursor: 'pointer' }}>
                                      DEL
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TEAMS TAB */}
              {activeTab === 'teams' && (
                <table className="table-dark">
                  <thead>
                    <tr>
                      <th>EQUIPE</th>
                      <th>USUARIO</th>
                      <th>PONTOS</th>
                      <th>V/D/E</th>
                      <th>ACOES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teams.length === 0 ? (
                      <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#333' }}>Nenhuma equipe registrada</td></tr>
                    ) : teams.map((t) => (
                      <tr key={t.id}>
                        <td style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white' }}>{t.name}</td>
                        <td style={{ color: '#555' }}>@{t.username}</td>
                        <td style={{ fontFamily: 'Orbitron, monospace', color: '#e53e3e', fontWeight: 700 }}>{t.points || 0}</td>
                        <td style={{ color: '#a0aec0', fontFamily: 'Orbitron, monospace', fontSize: '0.8rem' }}>
                          <span style={{ color: '#86efac' }}>{t.wins || 0}</span>/<span style={{ color: '#fc8181' }}>{t.losses || 0}</span>/<span style={{ color: '#93c5fd' }}>{t.draws || 0}</span>
                        </td>
                        <td>
                          <button onClick={() => deleteTeam(t.id).then(() => { toast.success('Equipe deletada'); loadAll(); })}
                            style={{ padding: '5px 12px', background: 'transparent', border: '1px solid rgba(229,62,62,0.2)', color: '#e53e3e', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                            DELETAR
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* PLAYERS TAB */}
              {activeTab === 'players' && (
                <table className="table-dark">
                  <thead>
                    <tr>
                      <th>JOGADOR</th>
                      <th>USUARIO</th>
                      <th>EQUIPE</th>
                      <th>PONTOS</th>
                      <th>V/D/E</th>
                      <th>ACOES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#333' }}>Nenhum jogador registrado</td></tr>
                    ) : players.map((p) => (
                      <tr key={p.id}>
                        <td style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white' }}>{p.nickname}</td>
                        <td style={{ color: '#555' }}>@{p.username}</td>
                        <td style={{ color: '#a0aec0' }}>{(p as any).teams?.name || '-'}</td>
                        <td style={{ fontFamily: 'Orbitron, monospace', color: '#e53e3e', fontWeight: 700 }}>{p.points || 0}</td>
                        <td style={{ color: '#a0aec0', fontFamily: 'Orbitron, monospace', fontSize: '0.8rem' }}>
                          <span style={{ color: '#86efac' }}>{p.wins || 0}</span>/<span style={{ color: '#fc8181' }}>{p.losses || 0}</span>/<span style={{ color: '#93c5fd' }}>{p.draws || 0}</span>
                        </td>
                        <td>
                          <button onClick={() => deletePlayer(p.id).then(() => { toast.success('Jogador deletado'); loadAll(); })}
                            style={{ padding: '5px 12px', background: 'transparent', border: '1px solid rgba(229,62,62,0.2)', color: '#e53e3e', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                            DELETAR
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* MATCHES TAB */}
              {activeTab === 'matches' && (
                <div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={labelStyle}>SELECIONAR TORNEIO</label>
                    <select
                      style={selectStyle}
                      onChange={async (e) => {
                        const t = tournaments.find(x => x.id === e.target.value);
                        if (t) await loadTournamentParticipants(t);
                      }}
                    >
                      <option value="">Selecione um torneio...</option>
                      {tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>

                  {selectedTournament && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: '#e53e3e', letterSpacing: '2px' }}>
                          PARTIDAS: {selectedTournament.name}
                        </div>
                        <button onClick={() => { setFormData({}); setShowModal('create-match'); }}
                          className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.7rem', border: 'none', cursor: 'pointer', fontFamily: 'Orbitron, monospace' }}>
                          + CRIAR PARTIDA
                        </button>
                      </div>

                      {matches.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: '#333', fontFamily: 'Rajdhani, sans-serif', border: '1px solid rgba(229,62,62,0.05)' }}>
                          Nenhuma partida criada
                        </div>
                      ) : (
                        <table className="table-dark">
                          <thead>
                            <tr>
                              <th>ROUND</th>
                              <th>PARTICIPANTE 1</th>
                              <th>RESULTADO</th>
                              <th>PARTICIPANTE 2</th>
                              <th>STATUS</th>
                              <th>ACOES</th>
                            </tr>
                          </thead>
                          <tbody>
                            {matches.map((m) => (
                              <tr key={m.id}>
                                <td style={{ fontFamily: 'Orbitron, monospace', color: '#555', fontSize: '0.8rem' }}>{m.round}</td>
                                <td style={{ color: 'white', fontFamily: 'Rajdhani, sans-serif', fontWeight: 700 }}>
                                  {selectedTournament.type === 'team'
                                    ? teams.find(t => t.id === m.team1_id)?.name || '-'
                                    : players.find(p => p.id === m.player1_id)?.nickname || '-'}
                                </td>
                                <td style={{ fontFamily: 'Orbitron, monospace', color: '#e53e3e', textAlign: 'center' }}>
                                  {m.status === 'finished' ? `${m.score_team1} x ${m.score_team2}` : 'x'}
                                </td>
                                <td style={{ color: 'white', fontFamily: 'Rajdhani, sans-serif', fontWeight: 700 }}>
                                  {selectedTournament.type === 'team'
                                    ? teams.find(t => t.id === m.team2_id)?.name || '-'
                                    : players.find(p => p.id === m.player2_id)?.nickname || '-'}
                                </td>
                                <td>
                                  <span style={{
                                    padding: '3px 8px', fontSize: '0.55rem', fontFamily: 'Orbitron, monospace', borderRadius: '1px',
                                    background: m.status === 'finished' ? 'rgba(107,114,128,0.2)' : 'rgba(59,130,246,0.2)',
                                    color: m.status === 'finished' ? '#9ca3af' : '#93c5fd',
                                    border: `1px solid ${m.status === 'finished' ? 'rgba(107,114,128,0.3)' : 'rgba(59,130,246,0.3)'}`,
                                  }}>
                                    {m.status === 'finished' ? 'FINALIZADA' : 'PENDENTE'}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: '6px' }}>
                                    {m.status !== 'finished' && (
                                      <button onClick={() => { setFormData({ match_id: m.id, points_win: 3, points_draw: 1 }); setShowModal('finish-match'); }}
                                        style={{ padding: '4px 10px', background: 'rgba(229,62,62,0.1)', border: '1px solid rgba(229,62,62,0.3)', color: '#e53e3e', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                                        RESULT
                                      </button>
                                    )}
                                    <button onClick={() => deleteMatch(m.id).then(() => { toast.success('Deletada'); loadTournamentParticipants(selectedTournament); })}
                                      style={{ padding: '4px 8px', background: 'transparent', border: '1px solid rgba(229,62,62,0.15)', color: '#555', fontFamily: 'Orbitron, monospace', fontSize: '0.6rem', cursor: 'pointer' }}>
                                      DEL
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* POINTS TAB */}
              {activeTab === 'points' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                    <div style={{ background: '#111', border: '1px solid rgba(229,62,62,0.1)', padding: '24px' }}>
                      <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', letterSpacing: '2px', color: '#e53e3e', marginBottom: '16px' }}>RANKING EQUIPES</div>
                      {teams.sort((a, b) => (b.points || 0) - (a.points || 0)).map((t, i) => (
                        <div key={t.id} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '10px 12px', marginBottom: '6px',
                          background: i < 3 ? 'rgba(229,62,62,0.04)' : 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.03)',
                        }}>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: i === 0 ? '#ffd700' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : '#333', width: '20px' }}>{i + 1}</span>
                            <span style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white' }}>{t.name}</span>
                          </div>
                          <span style={{ fontFamily: 'Orbitron, monospace', color: '#e53e3e', fontWeight: 700 }}>{t.points || 0} pts</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ background: '#111', border: '1px solid rgba(229,62,62,0.1)', padding: '24px' }}>
                      <div style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.65rem', letterSpacing: '2px', color: '#e53e3e', marginBottom: '16px' }}>RANKING JOGADORES</div>
                      {players.sort((a, b) => (b.points || 0) - (a.points || 0)).map((p, i) => (
                        <div key={p.id} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '10px 12px', marginBottom: '6px',
                          background: i < 3 ? 'rgba(229,62,62,0.04)' : 'rgba(255,255,255,0.02)',
                          border: '1px solid rgba(255,255,255,0.03)',
                        }}>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontFamily: 'Orbitron, monospace', fontSize: '0.7rem', color: i === 0 ? '#ffd700' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : '#333', width: '20px' }}>{i + 1}</span>
                            <div>
                              <div style={{ fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, color: 'white' }}>{p.nickname}</div>
                              {(p as any).teams?.name && <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.75rem', color: '#444' }}>{(p as any).teams.name}</div>}
                            </div>
                          </div>
                          <span style={{ fontFamily: 'Orbitron, monospace', color: '#e53e3e', fontWeight: 700 }}>{p.points || 0} pts</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setShowModal('')}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: '#111',
                border: '1px solid rgba(229,62,62,0.2)',
                width: '100%',
                maxWidth: '480px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
              }}
            >
              <div style={{ height: '3px', background: 'linear-gradient(90deg, #e53e3e, transparent)' }} />
              <div style={{ padding: '28px' }}>
                {/* MODAL: Create Tournament */}
                {showModal === 'create-tournament' && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '24px', fontSize: '1rem' }}>CRIAR TORNEIO</h3>
                    <label style={labelStyle}>NOME DO TORNEIO *</label>
                    <input style={inputStyle} placeholder="Ex: Copa Pokemon 2025" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    <label style={labelStyle}>TIPO *</label>
                    <select style={selectStyle} value={formData.type || ''} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                      <option value="">Selecione...</option>
                      <option value="team">Equipes</option>
                      <option value="solo">Solo (Individual)</option>
                    </select>
                    <label style={labelStyle}>DESCRICAO</label>
                    <input style={inputStyle} placeholder="Descricao do torneio" value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                    <label style={labelStyle}>MAX PARTICIPANTES</label>
                    <input style={inputStyle} type="number" placeholder="16" value={formData.max_participants || ''} onChange={e => setFormData({ ...formData, max_participants: e.target.value })} />
                    <label style={labelStyle}>PREMIO</label>
                    <input style={inputStyle} placeholder="Ex: 1000 Pokécoins" value={formData.prize || ''} onChange={e => setFormData({ ...formData, prize: e.target.value })} />
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                      <button onClick={handleCreateTournament} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>CRIAR</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}

                {/* MODAL: Edit Tournament */}
                {showModal === 'edit-tournament' && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '24px', fontSize: '1rem' }}>EDITAR TORNEIO</h3>
                    <label style={labelStyle}>NOME</label>
                    <input style={inputStyle} value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    <label style={labelStyle}>STATUS</label>
                    <select style={selectStyle} value={formData.status || ''} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                      <option value="upcoming">Em Breve</option>
                      <option value="active">Ativo</option>
                      <option value="finished">Finalizado</option>
                    </select>
                    <label style={labelStyle}>DESCRICAO</label>
                    <input style={inputStyle} value={formData.description || ''} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                    <label style={labelStyle}>PREMIO</label>
                    <input style={inputStyle} value={formData.prize || ''} onChange={e => setFormData({ ...formData, prize: e.target.value })} />
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                      <button onClick={handleUpdateTournament} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>SALVAR</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}

                {/* MODAL: Create Team */}
                {showModal === 'create-team' && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '24px', fontSize: '1rem' }}>REGISTRAR EQUIPE</h3>
                    <label style={labelStyle}>NOME DA EQUIPE *</label>
                    <input style={inputStyle} placeholder="Ex: Team Rocket" value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    <label style={labelStyle}>USUARIO (LOGIN) *</label>
                    <input style={inputStyle} placeholder="Ex: teamrocket" value={formData.username || ''} onChange={e => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s/g, '') })} />
                    <label style={labelStyle}>SENHA *</label>
                    <input style={inputStyle} type="password" placeholder="Senha da equipe" value={formData.password || ''} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    <div style={{ padding: '10px 12px', background: 'rgba(229,62,62,0.06)', border: '1px solid rgba(229,62,62,0.15)', marginBottom: '16px' }}>
                      <p style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.85rem', color: '#e53e3e' }}>
                        A equipe podera fazer login com usuario e senha cadastrados aqui.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={handleCreateTeam} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>REGISTRAR</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}

                {/* MODAL: Create Player */}
                {showModal === 'create-player' && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '24px', fontSize: '1rem' }}>REGISTRAR JOGADOR</h3>
                    <label style={labelStyle}>NICKNAME (NOME NO JOGO) *</label>
                    <input style={inputStyle} placeholder="Ex: AshKetchum" value={formData.nickname || ''} onChange={e => setFormData({ ...formData, nickname: e.target.value })} />
                    <label style={labelStyle}>USUARIO (LOGIN) *</label>
                    <input style={inputStyle} placeholder="Ex: ash_ketchum" value={formData.username || ''} onChange={e => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s/g, '') })} />
                    <label style={labelStyle}>SENHA *</label>
                    <input style={inputStyle} type="password" placeholder="Senha do jogador" value={formData.password || ''} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    <label style={labelStyle}>EQUIPE (OPCIONAL)</label>
                    <select style={selectStyle} value={formData.team_id || ''} onChange={e => setFormData({ ...formData, team_id: e.target.value })}>
                      <option value="">Sem equipe</option>
                      {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <div style={{ padding: '10px 12px', background: 'rgba(229,62,62,0.06)', border: '1px solid rgba(229,62,62,0.15)', marginBottom: '16px' }}>
                      <p style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.85rem', color: '#e53e3e' }}>
                        O jogador podera fazer login com usuario e senha cadastrados aqui.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={handleCreatePlayer} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>REGISTRAR</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}

                {/* MODAL: Register participant in tournament */}
                {showModal === 'register-participant' && selectedTournament && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '8px', fontSize: '1rem' }}>INSCREVER NO TORNEIO</h3>
                    <p style={{ fontFamily: 'Rajdhani, sans-serif', color: '#555', marginBottom: '20px', fontSize: '0.9rem' }}>{selectedTournament.name}</p>
                    <label style={labelStyle}>SELECIONAR {selectedTournament.type === 'team' ? 'EQUIPE' : 'JOGADOR'} *</label>
                    <select style={selectStyle} value={formData.participant_id || ''} onChange={e => setFormData({ ...formData, participant_id: e.target.value })}>
                      <option value="">Selecione...</option>
                      {selectedTournament.type === 'team'
                        ? teams.filter(t => !tournamentParticipants.find((p: any) => p.team_id === t.id)).map(t => <option key={t.id} value={t.id}>{t.name}</option>)
                        : players.filter(p => !tournamentParticipants.find((tp: any) => tp.player_id === p.id)).map(p => <option key={p.id} value={p.id}>{p.nickname} (@{p.username})</option>)
                      }
                    </select>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                      <button onClick={handleRegisterInTournament} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>INSCREVER</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}

                {/* MODAL: Create Match */}
                {showModal === 'create-match' && selectedTournament && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '8px', fontSize: '1rem' }}>CRIAR PARTIDA</h3>
                    <p style={{ fontFamily: 'Rajdhani, sans-serif', color: '#555', marginBottom: '20px', fontSize: '0.9rem' }}>{selectedTournament.name}</p>
                    <label style={labelStyle}>ROUND</label>
                    <input style={inputStyle} type="number" placeholder="1" value={formData.round || ''} onChange={e => setFormData({ ...formData, round: e.target.value })} />
                    {selectedTournament.type === 'team' ? (
                      <>
                        <label style={labelStyle}>EQUIPE 1 *</label>
                        <select style={selectStyle} value={formData.team1_id || ''} onChange={e => setFormData({ ...formData, team1_id: e.target.value })}>
                          <option value="">Selecione...</option>
                          {tournamentParticipants.map((p: any) => <option key={p.teams?.id} value={p.teams?.id}>{p.teams?.name}</option>)}
                        </select>
                        <label style={labelStyle}>EQUIPE 2 *</label>
                        <select style={selectStyle} value={formData.team2_id || ''} onChange={e => setFormData({ ...formData, team2_id: e.target.value })}>
                          <option value="">Selecione...</option>
                          {tournamentParticipants.filter((p: any) => p.teams?.id !== formData.team1_id).map((p: any) => <option key={p.teams?.id} value={p.teams?.id}>{p.teams?.name}</option>)}
                        </select>
                      </>
                    ) : (
                      <>
                        <label style={labelStyle}>JOGADOR 1 *</label>
                        <select style={selectStyle} value={formData.player1_id || ''} onChange={e => setFormData({ ...formData, player1_id: e.target.value })}>
                          <option value="">Selecione...</option>
                          {tournamentParticipants.map((p: any) => <option key={p.players?.id} value={p.players?.id}>{p.players?.nickname}</option>)}
                        </select>
                        <label style={labelStyle}>JOGADOR 2 *</label>
                        <select style={selectStyle} value={formData.player2_id || ''} onChange={e => setFormData({ ...formData, player2_id: e.target.value })}>
                          <option value="">Selecione...</option>
                          {tournamentParticipants.filter((p: any) => p.players?.id !== formData.player1_id).map((p: any) => <option key={p.players?.id} value={p.players?.id}>{p.players?.nickname}</option>)}
                        </select>
                      </>
                    )}
                    <label style={labelStyle}>DATA/HORA (OPCIONAL)</label>
                    <input style={inputStyle} type="datetime-local" value={formData.scheduled_at || ''} onChange={e => setFormData({ ...formData, scheduled_at: e.target.value })} />
                    <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                      <button onClick={handleCreateMatch} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>CRIAR</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}

                {/* MODAL: Finish Match */}
                {showModal === 'finish-match' && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '24px', fontSize: '1rem' }}>REGISTRAR RESULTADO</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                      <div>
                        <label style={labelStyle}>PLACAR {selectedTournament?.type === 'team' ? 'EQUIPE' : 'JOGADOR'} 1</label>
                        <input style={{ ...inputStyle, textAlign: 'center', fontSize: '1.5rem', fontFamily: 'Orbitron, monospace', marginBottom: 0 }} type="number" min="0" placeholder="0" value={formData.score1 || ''} onChange={e => setFormData({ ...formData, score1: e.target.value })} />
                      </div>
                      <div style={{ fontFamily: 'Orbitron, monospace', color: '#e53e3e', fontSize: '1.5rem', fontWeight: 700, marginTop: '20px' }}>X</div>
                      <div>
                        <label style={labelStyle}>PLACAR {selectedTournament?.type === 'team' ? 'EQUIPE' : 'JOGADOR'} 2</label>
                        <input style={{ ...inputStyle, textAlign: 'center', fontSize: '1.5rem', fontFamily: 'Orbitron, monospace', marginBottom: 0 }} type="number" min="0" placeholder="0" value={formData.score2 || ''} onChange={e => setFormData({ ...formData, score2: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '8px' }}>
                      <div>
                        <label style={labelStyle}>PONTOS VITORIA</label>
                        <input style={inputStyle} type="number" placeholder="3" value={formData.points_win ?? 3} onChange={e => setFormData({ ...formData, points_win: e.target.value })} />
                      </div>
                      <div>
                        <label style={labelStyle}>PONTOS EMPATE</label>
                        <input style={inputStyle} type="number" placeholder="1" value={formData.points_draw ?? 1} onChange={e => setFormData({ ...formData, points_draw: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ padding: '10px 12px', background: 'rgba(229,62,62,0.06)', border: '1px solid rgba(229,62,62,0.15)', marginBottom: '16px' }}>
                      <p style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '0.85rem', color: '#e53e3e' }}>
                        Os pontos serao automaticamente distribuidos baseados no resultado. Vitoria = pontos de vitoria. Empate = pontos de empate. Derrota = 0 pontos.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={handleFinishMatch} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>CONFIRMAR</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}

                {/* MODAL: Add Points Manually */}
                {showModal === 'add-points' && (
                  <>
                    <h3 style={{ fontFamily: 'Orbitron, monospace', color: 'white', marginBottom: '24px', fontSize: '1rem' }}>ADICIONAR PONTOS</h3>
                    <label style={labelStyle}>TIPO</label>
                    <select style={selectStyle} value={formData.entity_type || 'team'} onChange={e => setFormData({ ...formData, entity_type: e.target.value, entity_id: '' })}>
                      <option value="team">Equipe</option>
                      <option value="player">Jogador</option>
                    </select>
                    <label style={labelStyle}>{formData.entity_type === 'team' ? 'EQUIPE' : 'JOGADOR'} *</label>
                    <select style={selectStyle} value={formData.entity_id || ''} onChange={e => setFormData({ ...formData, entity_id: e.target.value })}>
                      <option value="">Selecione...</option>
                      {formData.entity_type === 'team'
                        ? teams.map(t => <option key={t.id} value={t.id}>{t.name} ({t.points || 0} pts)</option>)
                        : players.map(p => <option key={p.id} value={p.id}>{p.nickname} ({p.points || 0} pts)</option>)
                      }
                    </select>
                    <label style={labelStyle}>PONTOS (use negativo para remover)</label>
                    <input style={inputStyle} type="number" placeholder="Ex: 10 ou -5" value={formData.points || ''} onChange={e => setFormData({ ...formData, points: e.target.value })} />
                    <label style={labelStyle}>RESULTADO</label>
                    <select style={selectStyle} value={formData.result || 'win'} onChange={e => setFormData({ ...formData, result: e.target.value })}>
                      <option value="win">Vitoria</option>
                      <option value="loss">Derrota</option>
                      <option value="draw">Empate</option>
                    </select>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={handleAddPoints} className="btn-primary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', border: 'none', cursor: 'pointer' }}>CONFIRMAR</button>
                      <button onClick={() => setShowModal('')} className="btn-secondary" style={{ flex: 1, padding: '12px', fontFamily: 'Orbitron, monospace', fontSize: '0.75rem', letterSpacing: '2px', cursor: 'pointer' }}>CANCELAR</button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
