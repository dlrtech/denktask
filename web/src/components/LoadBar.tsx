import type { Member } from '../types/weekly';

interface LoadBarProps {
  member: Member;
  completedCount: number;
  totalCount: number;
  isSelected: boolean;
  onSelect: () => void;
}

export function LoadBar({ member, completedCount, totalCount, isSelected, onSelect }: LoadBarProps) {
  const ratio = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <button
      type="button"
      className={`member-card ${isSelected ? 'member-card--selected' : ''}`}
      onClick={onSelect}
      aria-pressed={isSelected}
    >
      <div className="member-card-top">
        <span className="member-card-name">{member.name}</span>
        <span className="member-card-points">{member.load} puan</span>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${ratio}%` }} />
      </div>
      <div className="member-card-bottom">
        <span>{completedCount} / {totalCount} görev tamamlandı</span>
      </div>
    </button>
  );
}
