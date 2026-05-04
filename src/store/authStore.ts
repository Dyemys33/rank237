import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isAdmin: boolean;
  currentUser: { id: string; username: string; type: 'team' | 'player'; name: string } | null;
  login: (username: string, password: string, type: 'admin' | 'team' | 'player', userData?: any) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAdmin: false,
      currentUser: null,
      login: (username, password, type, userData) => {
        if (type === 'admin') {
          if (username === 'adm' && password === 'adm') {
            set({ isAdmin: true, currentUser: null });
            return true;
          }
          return false;
        }
        if (userData) {
          set({ isAdmin: false, currentUser: { id: userData.id, username, type: type as 'team' | 'player', name: userData.name || userData.nickname } });
          return true;
        }
        return false;
      },
      logout: () => set({ isAdmin: false, currentUser: null }),
    }),
    { name: 'pokearena-auth' }
  )
);
