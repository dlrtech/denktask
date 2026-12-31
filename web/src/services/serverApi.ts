import type { Household, Session } from '../types/session';
import { ApiError, type Api } from './apiContract';

function csrfHeader(): Record<string, string> {
  // Spring Security'nin tarayıcı uygulamaları için kullandığı çerez/başlık çifti.
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match ? { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) } : {};
}

async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(method === 'GET' ? {} : csrfHeader()),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0);
  }
  if (!response.ok) throw new ApiError(response.status);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const serverApi: Api = {
  async getSession() {
    try {
      return await request<Session>('GET', '/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  register: (input) => request<Session>('POST', '/auth/register', input),
  login: (input) => request<Session>('POST', '/auth/login', input),
  logout: () => request<void>('POST', '/auth/logout'),
  createHousehold: (name) => request<Household>('POST', '/households', { name }),
  joinHousehold: (inviteCode) => request<Household>('POST', '/households/join', { inviteCode }),
};
