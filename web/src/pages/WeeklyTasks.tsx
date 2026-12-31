import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import rawWeekData from '../mocks/week.json';
import type { Assignment, WeeklyData } from '../types/weekly';
import { LoadBar } from '../components/LoadBar';
import { ChoreCard } from '../components/ChoreCard';

type FilterTab = 'all' | 'mine';
const initialData = rawWeekData as WeeklyData;

interface WeeklyTasksProps {
  activeUserId: number;
  assignments: Assignment[];
  setAssignments: Dispatch<SetStateAction<Assignment[]>>;
}

export function WeeklyTasks({ activeUserId, assignments, setAssignments }: WeeklyTasksProps) {
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [selectedMemberFilter, setSelectedMemberFilter] = useState<number | null>(null);
  const [showAllRows, setShowAllRows] = useState<boolean>(false);

  const membersWithComputedLoad = useMemo(
    () =>
      initialData.members.map((m) => ({
        ...m,
                load: assignments
          .filter((a) => a.memberId === m.id)
          .reduce((sum, a) => sum + a.effort, 0),

      })),
    [assignments]
  );

  const activeUser =
    membersWithComputedLoad.find((m) => m.id === activeUserId) ?? membersWithComputedLoad[0];

  const memberNameById = useMemo(() => {
    const map = new Map<number, string>();
    membersWithComputedLoad.forEach((m) => map.set(m.id, m.name));
    return map;
  }, [membersWithComputedLoad]);

  const myTasksCount = useMemo(
    () => assignments.filter((a) => a.memberId === activeUserId).length,
    [assignments, activeUserId]
  );

  const filteredAssignments = useMemo(() => {
    if (filterTab === 'mine') return assignments.filter((a) => a.memberId === activeUserId);
    if (selectedMemberFilter !== null) return assignments.filter((a) => a.memberId === selectedMemberFilter);
    return assignments;
  }, [assignments, filterTab, activeUserId, selectedMemberFilter]);

  const visibleAssignments = useMemo(() => {
    if (showAllRows || filterTab === 'mine' || selectedMemberFilter !== null) return filteredAssignments;
    return filteredAssignments.slice(0, 6);
  }, [filteredAssignments, showAllRows, filterTab, selectedMemberFilter]);

  const remainingCount = filteredAssignments.length - visibleAssignments.length;
  const totalCompleted = useMemo(() => assignments.filter((a) => a.status === 'CONFIRMED').length, [assignments]);
  const totalPoints = useMemo(
    () => membersWithComputedLoad.reduce((sum, m) => sum + m.load, 0),
    [membersWithComputedLoad]
  );
  const avgPoints = (totalPoints / Math.max(membersWithComputedLoad.length, 1)).toFixed(1).replace('.', ',');

  const handleMarkDone = (id: number) => {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id && item.status === 'PENDING'
          ? { ...item, status: 'MARKED', completedByName: activeUser?.name }
          : item
      )
    );
  };

  const handleConfirm = (id: number) => {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id && item.status === 'MARKED' && item.memberId !== activeUserId
          ? { ...item, status: 'CONFIRMED' }
          : item
      )
    );
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">
          {initialData.householdName.toUpperCase()} / {initialData.dateRange}
        </div>
        <h1 className="page-title">Bu Haftanın Görevleri</h1>
        <p className="page-subtitle">Herkesin katkısı görünür, evin dengesi yerinde.</p>
      </section>

      <section className="member-grid" aria-label="Hane üyeleri iş yükü">
        {membersWithComputedLoad.map((member) => {
          const memberItems = assignments.filter((a) => a.memberId === member.id);
          const doneItems = memberItems.filter((a) => a.status === 'CONFIRMED').length;
          return (
            <LoadBar
              key={member.id}
              member={member}
              completedCount={doneItems}
              totalCount={memberItems.length}
              isSelected={filterTab === 'all' && selectedMemberFilter === member.id}
              onSelect={() => {
                setFilterTab('all');
                setSelectedMemberFilter((prev) => (prev === member.id ? null : member.id));
              }}
            />
          );
        })}
      </section>

      <section className="tasks-section">
        <div className="tasks-toolbar">
          <h2 className="section-heading">Haftalık görevler</h2>
          <div className="filter-group">
            <button
              type="button"
              className={`pill-btn ${filterTab === 'all' ? 'pill-btn--active' : ''}`}
              onClick={() => { setFilterTab('all'); setSelectedMemberFilter(null); }}
            >
              Tümü ({assignments.length})
            </button>
            <button
              type="button"
              className={`pill-btn ${filterTab === 'mine' ? 'pill-btn--active' : ''}`}
              onClick={() => { setFilterTab('mine'); setSelectedMemberFilter(null); }}
            >
              Benim görevlerim ({myTasksCount})
            </button>
          </div>
        </div>

        <div className="task-grid">
          {visibleAssignments.map((item) => (
            <ChoreCard
              key={item.id}
              assignment={item}
              assigneeName={memberNameById.get(item.memberId) ?? 'Üye'}
              activeUserId={activeUserId}
              onMarkDone={handleMarkDone}
              onConfirm={handleConfirm}
            />
          ))}
        </div>

        {remainingCount > 0 && (
          <div className="show-more-row">
            <span>{visibleAssignments.length} / {filteredAssignments.length} görev gösteriliyor · </span>
            <button type="button" className="text-link-btn" onClick={() => setShowAllRows(true)}>
              Diğer {remainingCount} görevi göster
            </button>
          </div>
        )}

        {showAllRows && filteredAssignments.length > 6 && (
          <div className="show-more-row">
            <button type="button" className="text-link-btn" onClick={() => setShowAllRows(false)}>
              Daha az göster (6 görev)
            </button>
          </div>
        )}

        <div className="summary-strip">
          <strong>{totalCompleted} / {assignments.length} görev tamamlandı</strong>
          <span>Toplam {totalPoints} puan · Kişi başına ortalama {avgPoints} puan</span>
        </div>
      </section>
    </main>
  );
}
