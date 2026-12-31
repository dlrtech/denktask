import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { ApiError } from '../services/apiContract';
import type { Household, LoginInput, RegisterInput, Session } from '../types/session';

export type SessionStatus = 'loading' | 'ready' | 'error';

export interface SessionStore {
  status: SessionStatus;
  session: Session | null;
  retry: () => void;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  createHousehold: (name: string) => Promise<void>;
  joinHousehold: (inviteCode: string) => Promise<void>;
}

/** Oturumu sayfa açılışında sunucudan okur; yenilemeden sonra üyelik bu sayede korunur. */
export function useSession(): SessionStore {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [session, setSession] = useState<Session | null>(null);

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
    setSession(next);
    setStatus('ready');
  };

  const updateHousehold = async (action: () => Promise<Household>) => {
    try {
      const household = await action();
      setSession((prev) => (prev ? { ...prev, household } : prev));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setSession(null);
      // 409: üyelik başka bir sekmede değişmiş; güncel halini göster.
      if (error instanceof ApiError && error.status === 409) void load();
      throw error;
    }
  };

  return {
    status,
    session,
    retry: () => {
      setStatus('loading');
      void load();
    },
    login: async (input) => open(await api.login(input)),
    register: async (input) => open(await api.register(input)),
    logout: async () => {
      try {
        await api.logout();
      } catch (error) {
        // 401: oturum sunucuda zaten kapanmış.
        if (!(error instanceof ApiError && error.status === 401)) throw error;
      }
      setSession(null);
    },
    createHousehold: (name) => updateHousehold(() => api.createHousehold(name)),
    joinHousehold: (inviteCode) => updateHousehold(() => api.joinHousehold(inviteCode)),
  };
}
