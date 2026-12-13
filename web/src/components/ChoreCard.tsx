import type { Assignment } from '../types/weekly';

interface ChoreCardProps {
  assignment: Assignment;
  assigneeName: string;
  activeUserId: number;
  onMarkDone: (id: number) => void;
  onConfirm: (id: number) => void;
}

const STATUS_BADGE: Record<Assignment['status'], string> = {
  CONFIRMED: 'Tamamlandı',
  MARKED: 'Onay bekliyor',
  PENDING: 'Sıradaki görev',
};

export function ChoreCard({ assignment, assigneeName, activeUserId, onMarkDone, onConfirm }: ChoreCardProps) {
  const isOwner = assignment.memberId === activeUserId;

  const getFooterHint = () => {
    if (assignment.status === 'CONFIRMED') return 'Hane tarafından onaylandı';
    if (assignment.status === 'MARKED') return `${assignment.completedByName ?? assigneeName} tamamladı`;
    return isOwner ? 'Bu hafta sana atandı' : 'Bu hafta planlandı';
  };

  return (
    <article className="task-card">
      <div className="task-card-top">
        <span className="task-assignee">{assigneeName}</span>
        <span className="task-badge">{STATUS_BADGE[assignment.status]}</span>
      </div>
      <div className="task-card-body">
        <h3 className="task-title">{assignment.chore}</h3>
        <p className="task-meta">{assignment.effort} puan · {assignment.dueDate}</p>
      </div>
      <div className="task-card-footer">
        <span className="task-hint">{getFooterHint()}</span>
        {assignment.status === 'CONFIRMED' && (
          <button type="button" className="btn-outline" disabled>Tamamlandı</button>
        )}
        {assignment.status === 'MARKED' && (
          isOwner ? (
            <button type="button" className="btn-outline" disabled>Onay bekleniyor</button>
          ) : (
            <button type="button" className="btn-solid" onClick={() => onConfirm(assignment.id)}>Onayla</button>
          )
        )}
        {assignment.status === 'PENDING' && (
          isOwner ? (
            <button type="button" className="btn-solid" onClick={() => onMarkDone(assignment.id)}>Tamamlandı</button>
          ) : (
            <button type="button" className="btn-outline" disabled>Tamamlandı</button>
          )
        )}
      </div>
    </article>
  );
}
