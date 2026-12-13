import type { Assignment } from '../types/weekly';

interface ChoreCardProps {
  assignment: Assignment;
  assigneeName: string;
  activeUserId: number;
  onMarkDone: (id: number) => void;
  onConfirm: (id: number) => void;
}

const STATUS_LABELS: Record<Assignment['status'], string> = {
  PENDING: 'Bekliyor',
  MARKED: 'Onay Bekliyor',
  CONFIRMED: 'Onaylandı',
};

export function ChoreCard({
  assignment,
  assigneeName,
  activeUserId,
  onMarkDone,
  onConfirm,
}: ChoreCardProps) {
  const isOwner = assignment.memberId === activeUserId;

  return (
    <article className={`chore-card chore-card--${assignment.status.toLowerCase()}`}>
      <div className="chore-main">
        <div className="chore-title-row">
          <h3 className="chore-title">{assignment.chore}</h3>
          <span className={`status-badge status-badge--${assignment.status.toLowerCase()}`}>
            {STATUS_LABELS[assignment.status]}
          </span>
        </div>
        <div className="chore-meta">
          <span>Sorumlu: <strong>{assigneeName}</strong></span>
          <span>Son tarih: {assignment.dueDate}</span>
          {assignment.effort !== undefined && <span>Efor: {assignment.effort}/5</span>}
        </div>
      </div>

      <div className="chore-actions">
        {assignment.status === 'PENDING' && isOwner && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onMarkDone(assignment.id)}
          >
            Tamamlandı İşaretle
          </button>
        )}

        {assignment.status === 'PENDING' && !isOwner && (
          <span className="action-note">{assigneeName} bekleniyor</span>
        )}

        {assignment.status === 'MARKED' && !isOwner && (
          <button
            type="button"
            className="btn btn-confirm"
            onClick={() => onConfirm(assignment.id)}
          >
            Yapıldığını Onayla
          </button>
        )}

        {assignment.status === 'MARKED' && isOwner && (
          <span className="action-note">Başka üyenin onayı bekleniyor</span>
        )}

        {assignment.status === 'CONFIRMED' && (
          <span className="action-done">✓ Çift onayla tamamlandı</span>
        )}
      </div>
    </article>
  );
}
