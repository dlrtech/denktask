import type { Household, LoginInput, RegisterInput, Session } from '../types/session';

export interface Api {
  /** Oturum yoksa null döner. */
  getSession(): Promise<Session | null>;
  register(input: RegisterInput): Promise<Session>;
  login(input: LoginInput): Promise<Session>;
  logout(): Promise<void>;
  createHousehold(name: string): Promise<Household>;
  joinHousehold(inviteCode: string): Promise<Household>;
}

/** status 0: sunucuya hiç ulaşılamadı. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`API hatası: ${status}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function errorMessage(error: unknown, byStatus: Record<number, string> = {}): string {
  const status = error instanceof ApiError ? error.status : -1;
  if (byStatus[status]) return byStatus[status];
  if (status === 0 || status === 502 || status === 503 || status === 504) {
    return 'Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.';
  }
  if (status === 401) return 'Oturumun sona ermiş. Yeniden giriş yap.';
  return 'Beklenmeyen bir hata oluştu. Biraz sonra tekrar dene.';
}
