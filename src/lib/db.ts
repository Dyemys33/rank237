import { supabase } from './supabase';

// Initialize database tables - tables must be created in Supabase dashboard
export async function initializeDB() {
  // Tables should be pre-created in Supabase dashboard
  console.log('DB initialized');
}

// Tournaments
export async function getTournaments() {
  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .order('created_at', { ascending: false });
  return { data, error };
}

export async function getTournament(id: string) {
  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .eq('id', id)
    .single();
  return { data, error };
}

export async function createTournament(tournament: {
  name: string;
  type: 'team' | 'solo';
  description?: string;
  max_participants?: number;
  prize?: string;
  banner_url?: string;
}) {
  const { data, error } = await supabase
    .from('tournaments')
    .insert([tournament])
    .select()
    .single();
  return { data, error };
}

export async function updateTournament(id: string, updates: Partial<{
  name: string;
  status: 'upcoming' | 'active' | 'finished';
  description: string;
  max_participants: number;
  prize: string;
}>) {
  const { data, error } = await supabase
    .from('tournaments')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteTournament(id: string) {
  const { error } = await supabase
    .from('tournaments')
    .delete()
    .eq('id', id);
  return { error };
}

// Teams
export async function getTeams() {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false });
  return { data, error };
}

export async function getTeam(id: string) {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .eq('id', id)
    .single();
  return { data, error };
}

export async function createTeam(team: {
  name: string;
  username: string;
  password_hash: string;
  logo_url?: string;
}) {
  const { data, error } = await supabase
    .from('teams')
    .insert([team])
    .select()
    .single();
  return { data, error };
}

export async function updateTeamPoints(id: string, points: number, result: 'win' | 'loss' | 'draw') {
  const team = await getTeam(id);
  if (team.error || !team.data) return { error: team.error };
  
  const updates: Record<string, number> = {
    points: (team.data.points || 0) + points,
  };
  
  if (result === 'win') updates.wins = (team.data.wins || 0) + 1;
  else if (result === 'loss') updates.losses = (team.data.losses || 0) + 1;
  else updates.draws = (team.data.draws || 0) + 1;

  const { data, error } = await supabase
    .from('teams')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteTeam(id: string) {
  const { error } = await supabase.from('teams').delete().eq('id', id);
  return { error };
}

// Players
export async function getPlayers() {
  const { data, error } = await supabase
    .from('players')
    .select('*, teams(name)')
    .order('points', { ascending: false });
  return { data, error };
}

export async function getPlayer(id: string) {
  const { data, error } = await supabase
    .from('players')
    .select('*, teams(name)')
    .eq('id', id)
    .single();
  return { data, error };
}

export async function createPlayer(player: {
  username: string;
  password_hash: string;
  nickname: string;
  team_id?: string;
  avatar_url?: string;
}) {
  const { data, error } = await supabase
    .from('players')
    .insert([player])
    .select()
    .single();
  return { data, error };
}

export async function updatePlayerPoints(id: string, points: number, result: 'win' | 'loss' | 'draw') {
  const player = await getPlayer(id);
  if (player.error || !player.data) return { error: player.error };
  
  const updates: Record<string, number> = {
    points: (player.data.points || 0) + points,
  };
  
  if (result === 'win') updates.wins = (player.data.wins || 0) + 1;
  else if (result === 'loss') updates.losses = (player.data.losses || 0) + 1;
  else updates.draws = (player.data.draws || 0) + 1;

  const { data, error } = await supabase
    .from('players')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deletePlayer(id: string) {
  const { error } = await supabase.from('players').delete().eq('id', id);
  return { error };
}

// Tournament registrations
export async function getTournamentTeams(tournamentId: string) {
  const { data, error } = await supabase
    .from('tournament_teams')
    .select('*, teams(*)')
    .eq('tournament_id', tournamentId);
  return { data, error };
}

export async function getTournamentPlayers(tournamentId: string) {
  const { data, error } = await supabase
    .from('tournament_players')
    .select('*, players(*)')
    .eq('tournament_id', tournamentId);
  return { data, error };
}

export async function registerTeamInTournament(tournamentId: string, teamId: string) {
  const { data, error } = await supabase
    .from('tournament_teams')
    .insert([{ tournament_id: tournamentId, team_id: teamId }])
    .select()
    .single();
  return { data, error };
}

export async function registerPlayerInTournament(tournamentId: string, playerId: string) {
  const { data, error } = await supabase
    .from('tournament_players')
    .insert([{ tournament_id: tournamentId, player_id: playerId }])
    .select()
    .single();
  return { data, error };
}

export async function removeTeamFromTournament(tournamentId: string, teamId: string) {
  const { error } = await supabase
    .from('tournament_teams')
    .delete()
    .eq('tournament_id', tournamentId)
    .eq('team_id', teamId);
  return { error };
}

export async function removePlayerFromTournament(tournamentId: string, playerId: string) {
  const { error } = await supabase
    .from('tournament_players')
    .delete()
    .eq('tournament_id', tournamentId)
    .eq('player_id', playerId);
  return { error };
}

// Matches
export async function getMatches(tournamentId: string) {
  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .eq('tournament_id', tournamentId)
    .order('round', { ascending: true });
  return { data, error };
}

export async function createMatch(match: {
  tournament_id: string;
  team1_id?: string;
  team2_id?: string;
  player1_id?: string;
  player2_id?: string;
  round?: number;
  scheduled_at?: string;
}) {
  const { data, error } = await supabase
    .from('matches')
    .insert([match])
    .select()
    .single();
  return { data, error };
}

export async function updateMatch(id: string, updates: {
  score_team1?: number;
  score_team2?: number;
  winner_team_id?: string;
  winner_player_id?: string;
  status?: 'pending' | 'active' | 'finished';
  played_at?: string;
}) {
  const { data, error } = await supabase
    .from('matches')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
}

export async function deleteMatch(id: string) {
  const { error } = await supabase.from('matches').delete().eq('id', id);
  return { error };
}

// Leaderboard
export async function getTeamLeaderboard() {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false })
    .order('wins', { ascending: false });
  return { data, error };
}

export async function getPlayerLeaderboard() {
  const { data, error } = await supabase
    .from('players')
    .select('*, teams(name)')
    .order('points', { ascending: false })
    .order('wins', { ascending: false });
  return { data, error };
}
