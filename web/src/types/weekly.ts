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
  effort: number;
  completedByName?: string;
}

export interface WeeklyData {
  householdName: string;
  dateRange: string;
  weekLabel: string;
  pageNumber: string;
  members: Member[];
  assignments: Assignment[];
}
