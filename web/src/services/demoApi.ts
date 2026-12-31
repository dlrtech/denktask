import type { Household, HouseholdRole, Session, User } from '../types/session';
import { ApiError, type Api } from './apiContract';

/**
 * Sunucu uçları hazır olana kadar kullanılan sahte API. Veriler yalnızca bu tarayıcıda durur.
 * Şifre kontrol edilmez ve hiçbir yere kaydedilmez.
 */
const STORAGE_KEY = 'denktask-demo';

interface StoredHousehold {
  id: number;
  name: string;
  inviteCode: string;
  members: { userId: number; role: HouseholdRole }[];
}

interface DemoState {
  currentUserId: number | null;
  users: User[];
  households: StoredHousehold[];
}

const INITIAL_STATE: DemoState = {
  currentUserId: null,
  users: [
    { id: 1, name: 'Ada', email: 'ada@universite.edu.tr' },
    { id: 2, name: 'Can', email: 'can@universite.edu.tr' },
    { id: 3, name: 'Ece', email: 'ece@universite.edu.tr' },
  ],
  households: [
    {
      id: 1,
      name: 'Moda Evi',
      inviteCode: 'DENK26',
      members: [
        { userId: 1, role: 'ADMIN' },
        { userId: 2, role: 'MEMBER' },
        { userId: 3, role: 'MEMBER' },
      ],
    },
  ],
};

function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {
    // Bozuk kayıt: örnek veriyle baştan başla.
  }
  return structuredClone(INITIAL_STATE);
}

function save(state: DemoState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toHousehold(state: DemoState, stored: StoredHousehold): Household {
  return {
    id: stored.id,
    name: stored.name,
    inviteCode: stored.inviteCode,
    members: stored.members.flatMap(({ userId, role }) => {
      const user = state.users.find((u) => u.id === userId);
      return user ? [{ userId, role, name: user.name, email: user.email }] : [];
    }),
  };
}

function householdOf(state: DemoState, userId: number) {
  return state.households.find((h) => h.members.some((m) => m.userId === userId));
}

function toSession(state: DemoState, user: User): Session {
  const stored = householdOf(state, user.id);
  return { user, household: stored ? toHousehold(state, stored) : null };
}

/** Giriş yapmış ve henüz hanesi olmayan kullanıcı; sunucudan beklenen 401 ve 409 kuralları. */
function requireUserWithoutHousehold(state: DemoState): User {
  const user = state.users.find((u) => u.id === state.currentUserId);
  if (!user) throw new ApiError(401);
  if (householdOf(state, user.id)) throw new ApiError(409);
  return user;
}

function newInviteCode(state: DemoState): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code: string;
  do {
    code = Array.from(
      { length: 6 },
      () => alphabet[Math.floor(Math.random() * alphabet.length)]
    ).join('');
  } while (state.households.some((h) => h.inviteCode === code));
  return code;
}

export const demoApi: Api = {
  async getSession() {
    const state = load();
    const user = state.users.find((u) => u.id === state.currentUserId);
    return user ? toSession(state, user) : null;
  },

  async register({ name, email }) {
    const state = load();
    const normalized = email.toLowerCase();
    if (state.users.some((u) => u.email === normalized)) throw new ApiError(409);
    const user: User = { id: state.users.length + 1, name, email: normalized };
    state.users.push(user);
    state.currentUserId = user.id;
    save(state);
    return toSession(state, user);
  },

  async login({ email }) {
    const state = load();
    const user = state.users.find((u) => u.email === email.toLowerCase());
    if (!user) throw new ApiError(401);
    state.currentUserId = user.id;
    save(state);
    return toSession(state, user);
  },

  async logout() {
    const state = load();
    state.currentUserId = null;
    save(state);
  },

  async createHousehold(name) {
    const state = load();
    const user = requireUserWithoutHousehold(state);
    const stored: StoredHousehold = {
      id: state.households.length + 1,
      name,
      inviteCode: newInviteCode(state),
      members: [{ userId: user.id, role: 'ADMIN' }],
    };
    state.households.push(stored);
    save(state);
    return toHousehold(state, stored);
  },

  async joinHousehold(inviteCode) {
    const state = load();
    const user = requireUserWithoutHousehold(state);
    const stored = state.households.find((h) => h.inviteCode === inviteCode);
    if (!stored) throw new ApiError(404);
    stored.members.push({ userId: user.id, role: 'MEMBER' });
    save(state);
    return toHousehold(state, stored);
  },
};
