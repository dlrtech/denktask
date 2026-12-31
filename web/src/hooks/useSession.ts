import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { ApiError, errorMessage } from '../services/apiContract';
import { readStored, writeStored } from '../services/browserStorage';
import { openSessionChannel, type SessionChannel } from '../services/sessionChannel';
import type { Household, LoginInput, RegisterInput, Session } from '../types/session';

const ACTIVE_HOUSEHOLD_KEY = 'denktask-active-household';

function readActiveHouseholdId(): number | null {
  const raw = readStored(ACTIVE_HOUSEHOLD_KEY);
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
    writeStored(ACTIVE_HOUSEHOLD_KEY, String(id));
    setActiveHouseholdId(id);
  };

  // Hesap her değiştiğinde artar; eski hesaba ait yanıtlar bu sayede ayırt edilir.
  const epoch = useRef(0);
  const latestLoad = useRef(0);
  const channel = useRef<SessionChannel | null>(null);

  const load = useCallback(() => {
    const id = ++latestLoad.current;
    const startedIn = epoch.current;
    const isCurrent = () => id === latestLoad.current && startedIn === epoch.current;
    return api.getSession().then(
      (current) => {
        if (!isCurrent()) return;
        setSession(current);
        setStatus('ready');
      },
      () => {
        if (isCurrent()) setStatus('error');
      }
    );
  }, []);

  useEffect(() => {
    void load();
    const opened = openSessionChannel(() => {
      // Başka sekmede hesap değişti: yeni oturum okunana kadar hane işlemleri kapalı kalır.
      epoch.current += 1;
      setSession(null);
      setLogoutError(null);
      setStatus('loading');
      void load();
    });
    channel.current = opened;
    return () => opened.close();
  }, [load]);

  const changeAccount = (next: Session | null) => {
    epoch.current += 1;
    setLogoutError(null);
    setSession(next);
    setStatus('ready');
    channel.current?.announce();
  };

  const addHousehold = async (action: () => Promise<Household>) => {
    const startedIn = epoch.current;
    try {
      const household = await action();
      if (startedIn !== epoch.current) {
        // Yanıt eski oturuma ait; yeni kullanıcının listesini yalnızca sunucu belirler.
        void load();
        return;
      }
      setSession((prev) =>
        prev ? { ...prev, households: [...prev.households, household] } : prev
      );
      selectHousehold(household.id);
    } catch (error) {
      if (startedIn !== epoch.current) return;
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
    login: async (input) => changeAccount(await api.login(input)),
    register: async (input) => changeAccount(await api.register(input)),
    logout: async () => {
      const startedIn = epoch.current;
      setLogoutError(null);
      try {
        await api.logout();
      } catch (error) {
        // 401: oturum sunucuda zaten kapanmış.
        if (!(error instanceof ApiError && error.status === 401)) {
          if (startedIn !== epoch.current) return;
          setLogoutError(`Çıkış yapılamadı, oturumun hâlâ açık. ${errorMessage(error)}`);
          return;
        }
      }
      changeAccount(null);
    },
    createHousehold: (name) => addHousehold(() => api.createHousehold(name)),
    joinHousehold: (inviteCode) => addHousehold(() => api.joinHousehold(inviteCode)),
  };
}
