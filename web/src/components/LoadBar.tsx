import type { Member } from '../types/weekly';

interface LoadBarProps {
  member: Member;
  maxLoad: number;
  completedCount: number;
  totalCount: number;
  isSelected: boolean;
  onSelect: () => void;
}

export function LoadBar({
  member,
  maxLoad,
  completedCount,
  totalCount,
  isSelected,
  onSelect,
}: LoadBarProps) {
  const ratio = maxLoad > 0 ? Math.min(100, Math.round((member.load / maxLoad) * 100)) : 0;

  return (
    <button
      type="button"
      className={`load-card ${isSelected ? 'load-card--active' : ''}`}
      onClick={onSelect}
    >
      <div className="load-card-top">
        <span className="member-name">{member.name}</span>
        <span className="member-load">{member.load.toFixed(1)} puan</span>
      </div>
      <div className="load-track" aria-hidden="true">
        <div className="load-fill" style={{ width: `${ratio}%` }} />
      </div>
      <div className="load-card-bottom">
        <span>
          {completedCount}/{totalCount} iş tamamlandı
        </span>
        <span className="filter-hint">{isSelected ? 'Filtre açık' : 'Filtrele'}</span>
      </div>
    </button>
  );
}
