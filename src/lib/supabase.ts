import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ywnysemaqsvktaanshqb.supabase.co';
const supabaseKey = 'sb_publishable_hK-wgcGJoeb3b2wfxahPjg_Ta6IPEOJ';

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  tournaments: {
    id: string;
    name: string;
    type: 'team' | 'solo';
    status: 'upcoming' | 'active' | 'finished';
    description: string;
    max_participants: number;
    prize: string;
    created_at: string;
    banner_url?: string;
  };
  teams: {
    id: string;
    name: string;
    username: string;
    password_hash: string;
    points: number;
    wins: number;
    losses: number;
    draws: number;
    logo_url?: string;
    created_at: string;
  };
  players: {
    id: string;
    username: string;
    password_hash: string;
    nickname: string;
    team_id?: string;
    points: number;
    wins: number;
    losses: number;
    draws: number;
    avatar_url?: string;
    created_at: string;
  };
  tournament_teams: {
    id: string;
    tournament_id: string;
    team_id: string;
    registered_at: string;
  };
  tournament_players: {
    id: string;
    tournament_id: string;
    player_id: string;
    registered_at: string;
  };
  matches: {
    id: string;
    tournament_id: string;
    team1_id?: string;
    team2_id?: string;
    player1_id?: string;
    player2_id?: string;
    score_team1?: number;
    score_team2?: number;
    winner_team_id?: string;
    winner_player_id?: string;
    status: 'pending' | 'active' | 'finished';
    round: number;
    scheduled_at?: string;
    played_at?: string;
  };
};
