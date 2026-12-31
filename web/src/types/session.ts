export type HouseholdRole = 'ADMIN' | 'MEMBER';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface HouseholdMember {
  userId: number;
  name: string;
  email: string;
  role: HouseholdRole;
}

export interface Household {
  id: number;
  name: string;
  inviteCode: string;
  members: HouseholdMember[];
}

export interface Session {
  user: User;
  /** Kullanıcı henüz bir haneye katılmadıysa null. */
  household: Household | null;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
}
