import { create } from 'zustand';

const NICKNAME_TTL = 30 * 60 * 1000; // 30 dakika

function loadNickname() {
  try {
    const raw = localStorage.getItem('cafe_nickname');
    if (!raw) return '';
    const { value, savedAt } = JSON.parse(raw);
    if (Date.now() - savedAt > NICKNAME_TTL) {
      localStorage.removeItem('cafe_nickname');
      return '';
    }
    return value;
  } catch {
    return '';
  }
}

function saveNickname(value) {
  localStorage.setItem('cafe_nickname', JSON.stringify({ value, savedAt: Date.now() }));
}

function clearNickname() {
  localStorage.removeItem('cafe_nickname');
}

export const useGameStore = create((set) => ({
  nickname: loadNickname(),
  cafeId: null,
  room: null,
  gameState: null,
  players: [],

  setNickname: (nickname) => {
    saveNickname(nickname);
    set({ nickname });
  },
  clearNickname: () => {
    clearNickname();
    set({ nickname: '' });
  },
  setCafeId: (cafeId) => set({ cafeId }),
  setRoom: (room) => set({ room }),
  setGameState: (gameState) => set({ gameState }),
  setPlayers: (players) => set({ players }),
  reset: () => set({ room: null, gameState: null, players: [] }),
}));

export const useAdminStore = create((set) => ({
  token: localStorage.getItem('admin_token') || null,
  setToken: (token) => {
    localStorage.setItem('admin_token', token);
    set({ token });
  },
  logout: () => {
    localStorage.removeItem('admin_token');
    set({ token: null });
  },
}));
