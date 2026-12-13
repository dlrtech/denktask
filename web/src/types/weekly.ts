export type AssignmentStatus = 'PENDING' | 'MARKED' | 'CONFIRMED';

export interface Member {
  id: number;
  name: string;
  load: number;
}

export interface Assignment {
  id: number;
  chore: string;
  memberId: number;
  dueDate: string;
  status: AssignmentStatus;
  effort?: number;
}

export interface WeeklyData {
  week: number;
  members: Member[];
  assignments: Assignment[];
}
