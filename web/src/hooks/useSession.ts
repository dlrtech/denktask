import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { ApiError, errorMessage } from '../services/apiContract';
import type { Household, LoginInput, RegisterInput, Session } from '../types/session';

const ACTIVE_HOUSEHOLD_KEY = 'denktask-active-household';

function readActiveHouseholdId(): number | null {
  const raw = localStorage.getItem(ACTIVE_HOUSEHOLD_KEY);
  return raw === null ? null : Number(raw);
}

export type SessionStatus = 'loading' | 'ready' | 'error';

export interface SessionStore {
  status: SessionStatus;
  session: Session | null;
  /** Seçili hane; seçim yoksa veya üyelik bittiyse ilk hane. */
  activeHousehold: Household | null;
  logoutError: string | null;
  selectHousehold: (id: number) => void;
  retry: () => void;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  /** Hata fırlatmaz; başarısız olursa logoutError dolar ve oturum açık kalır. */
  logout: () => Promise<void>;
  createHousehold: (name: string) => Promise<void>;
  joinHousehold: (inviteCode: string) => Promise<void>;
}

/** Oturumu sayfa açılışında sunucudan okur; yenilemeden sonra üyelik bu sayede korunur. */
export function useSession(): SessionStore {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [session, setSession] = useState<Session | null>(null);

  const [activeHouseholdId, setActiveHouseholdId] = useState(readActiveHouseholdId);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const selectHousehold = (id: number) => {
    localStorage.setItem(ACTIVE_HOUSEHOLD_KEY, String(id));
    setActiveHouseholdId(id);
  };

  const load = useCallback(
    () =>
      api.getSession().then(
        (current) => {
          setSession(current);
          setStatus('ready');
        },
        () => setStatus('error')
      ),
    []
  );

  useEffect(() => {
    void load();
  }, [load]);

  const open = (next: Session) => {
    setLogoutError(null);
    setSession(next);
    setStatus('ready');
  };

  const addHousehold = async (action: () => Promise<Household>) => {
    try {
      const household = await action();
      setSession((prev) =>
        prev ? { ...prev, households: [...prev.households, household] } : prev
      );
      selectHousehold(household.id);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setSession(null);
      // 409: bu haneye zaten üye; üyelik başka bir sekmede eklenmiş olabilir.
      if (error instanceof ApiError && error.status === 409) void load();
      throw error;
    }
  };

  return {
    status,
    session,
    activeHousehold:
      session?.households.find((h) => h.id === activeHouseholdId) ?? session?.households[0] ?? null,
    logoutError,
    selectHousehold,
    retry: () => {
      setStatus('loading');
      void load();
    },
    login: async (input) => open(await api.login(input)),
    register: async (input) => open(await api.register(input)),
    logout: async () => {
      setLogoutError(null);
      try {
        await api.logout();
      } catch (error) {
        // 401: oturum sunucuda zaten kapanmış.
        if (!(error instanceof ApiError && error.status === 401)) {
          setLogoutError(`Çıkış yapılamadı, oturumun hâlâ açık. ${errorMessage(error)}`);
          return;
        }
      }
      setSession(null);
    },
    createHousehold: (name) => addHousehold(() => api.createHousehold(name)),
    joinHousehold: (inviteCode) => addHousehold(() => api.joinHousehold(inviteCode)),
  };
}
