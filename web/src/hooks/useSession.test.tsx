import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { api } from '../services/api';
import type { Household, Session } from '../types/session';
import { useSession } from './useSession';

const ada: Session = { user: { id: 1, name: 'Ada', email: 'ada@example.com' }, households: [] };
const can: Session = { user: { id: 2, name: 'Can', email: 'can@example.com' }, households: [] };
const adaninEvi: Household = {
  id: 7,
  name: 'Ada Evi',
  inviteCode: 'ADA777',
  members: [{ userId: 1, name: 'Ada', role: 'ADMIN' }],
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('girişten sonra dönen eski oturum yanıtını yok sayar', async () => {
  const slow = deferred<Session | null>();
  vi.spyOn(api, 'getSession').mockReturnValueOnce(slow.promise);
  vi.spyOn(api, 'login').mockResolvedValue(can);
  const { result } = renderHook(() => useSession());

  await act(() => result.current.login({ email: 'can@example.com', password: 'parola123' }));
  await act(async () => slow.resolve(null));

  expect(result.current.status).toBe('ready');
  expect(result.current.session?.user.name).toBe('Can');
});

it('çıkıştan sonra dönen eski oturum yanıtını yok sayar', async () => {
  const slow = deferred<Session | null>();
  vi.spyOn(api, 'getSession').mockReturnValueOnce(slow.promise);
  vi.spyOn(api, 'logout').mockResolvedValue();
  const { result } = renderHook(() => useSession());

  await act(() => result.current.logout());
  await act(async () => slow.resolve(ada));

  expect(result.current.status).toBe('ready');
  expect(result.current.session).toBeNull();
});

it('eski hesabın geciken hane yanıtını yeni kullanıcıya eklemez', async () => {
  const slow = deferred<Household>();
  vi.spyOn(api, 'getSession').mockResolvedValueOnce(ada).mockResolvedValue(can);
  vi.spyOn(api, 'createHousehold').mockReturnValue(slow.promise);
  vi.spyOn(api, 'login').mockResolvedValue(can);
  const first = renderHook(() => useSession());
  const second = renderHook(() => useSession());
  await waitFor(() => expect(first.result.current.session?.user.name).toBe('Ada'));

  let creating!: Promise<void>;
  act(() => {
    creating = first.result.current.createHousehold('Ada Evi');
  });
  await act(() => second.result.current.login({ email: 'can@example.com', password: 'parola123' }));
  await waitFor(() => expect(first.result.current.session?.user.name).toBe('Can'));
  await act(async () => {
    slow.resolve(adaninEvi);
    await creating;
  });

  expect(first.result.current.session?.user.name).toBe('Can');
  expect(first.result.current.session?.households).toEqual([]);
});

it('depolama engelliyken açılır ve oluşturulan haneyi gösterir', async () => {
  const blocked = () => {
    throw new DOMException('engelli', 'SecurityError');
  };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
  const { result } = renderHook(() => useSession());
  await waitFor(() => expect(result.current.status).toBe('ready'));

  await act(() =>
    result.current.register({ name: 'Ela', email: 'ela@example.com', password: 'parola123' })
  );
  await act(() => result.current.createHousehold('Birinci Ev'));
  await act(() => result.current.createHousehold('İkinci Ev'));

  expect(result.current.session?.households).toHaveLength(2);
  expect(result.current.activeHousehold?.name).toBe('İkinci Ev');
});
