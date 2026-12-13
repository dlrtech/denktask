import { useMemo, useState } from 'react';
import rawWeekData from '../mocks/week.json';
import type { Assignment, WeeklyData } from '../types/weekly';
import { Navbar } from '../components/Navbar';
import { LoadBar } from '../components/LoadBar';
import { ChoreCard } from '../components/ChoreCard';

type ViewMode = 'normal' | 'empty' | 'error';

const initialData = rawWeekData as WeeklyData;

export function WeeklyTasks() {
  const [assignments, setAssignments] = useState<Assignment[]>(initialData.assignments);
  const [activeUserId, setActiveUserId] = useState<number>(initialData.members[0]?.id ?? 1);
  const [selectedMemberFilter, setSelectedMemberFilter] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('normal');

  const members = initialData.members;
  const activeUser = members.find((m) => m.id === activeUserId) ?? members[0];

  const maxLoad = useMemo(
    () => Math.max(...members.map((m) => m.load), 1),
    [members]
  );

  const memberNameById = useMemo(() => {
    const map = new Map<number, string>();
    members.forEach((m) => map.set(m.id, m.name));
    return map;
  }, [members]);

  const displayedAssignments = useMemo(() => {
    if (viewMode === 'empty') return [];
    if (selectedMemberFilter === null) return assignments;
    return assignments.filter((a) => a.memberId === selectedMemberFilter);
  }, [assignments, selectedMemberFilter, viewMode]);

  const handleMarkDone = (id: number) => {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id && item.status === 'PENDING'
          ? { ...item, status: 'MARKED' }
          : item
      )
    );
  };

  const handleConfirm = (id: number) => {
    setAssignments((prev) =>
      prev.map((item) => {
        if (item.id === id && item.status === 'MARKED' && item.memberId !== activeUserId) {
          return { ...item, status: 'CONFIRMED' };
        }
        return item;
      })
    );
  };

  const handleResetDemo = () => {
    setAssignments(initialData.assignments);
    setSelectedMemberFilter(null);
    setViewMode('normal');
  };

  return (
    <div className="app-shell">
      <Navbar week={initialData.week} activeUserName={activeUser?.name ?? 'Ada'} />

      <main className="container">
        <section className="toolbar" aria-label="Demo kontrolleri">
          <div className="user-switcher">
            <label htmlFor="active-user-select">Görünüm (Kimin gözünden?):</label>
            <select
              id="active-user-select"
              value={activeUserId}
              onChange={(e) => setActiveUserId(Number(e.target.value))}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="state-toggles">
            <button
              type="button"
              className={`chip ${viewMode === 'normal' ? 'chip--active' : ''}`}
              onClick={() => setViewMode('normal')}
            >
              Normal Hafta
            </button>
            <button
              type="button"
              className={`chip ${viewMode === 'empty' ? 'chip--active' : ''}`}
              onClick={() => setViewMode('empty')}
            >
              Boş Hafta Testi
            </button>
            <button
              type="button"
              className={`chip ${viewMode === 'error' ? 'chip--active' : ''}`}
              onClick={() => setViewMode('error')}
            >
              Hata Testi
            </button>
            <button type="button" className="chip chip--ghost" onClick={handleResetDemo}>
              Sıfırla
            </button>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Hane Üyeleri ve Haftalık Yük Dengesi</h2>
            {selectedMemberFilter !== null && (
              <button
                type="button"
                className="link-btn"
                onClick={() => setSelectedMemberFilter(null)}
              >
                Tüm üyeleri göster
              </button>
            )}
          </div>

          <div className="load-grid">
            {members.map((member) => {
              const memberItems = assignments.filter((a) => a.memberId === member.id);
              const doneItems = memberItems.filter((a) => a.status === 'CONFIRMED').length;

              return (
                <LoadBar
                  key={member.id}
                  member={member}
                  maxLoad={maxLoad}
                  completedCount={doneItems}
                  totalCount={memberItems.length}
                  isSelected={selectedMemberFilter === member.id}
                  onSelect={() =>
                    setSelectedMemberFilter((prev) =>
                      prev === member.id ? null : member.id
                    )
                  }
                />
              );
            })}
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">
              Bu Haftanın Görevleri
              {selectedMemberFilter !== null &&
                ` — ${memberNameById.get(selectedMemberFilter)}`}
            </h2>
            <span className="count-pill">{displayedAssignments.length} görev</span>
          </div>

          {viewMode === 'error' ? (
            <div className="state-box state-box--error" role="alert">
              <h3>Görev listesi yüklenemedi</h3>
              <p>Sunucu bağlantısı geçici olarak kurulamadı. Lütfen tekrar deneyin.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setViewMode('normal')}
              >
                Tekrar Dene
              </button>
            </div>
          ) : displayedAssignments.length === 0 ? (
            <div className="state-box">
              <h3>Bu hafta için atanmış görev bulunmuyor</h3>
              <p>Yeni dönem dağıtımı başlatıldığında haftalık işler burada görünecektir.</p>
            </div>
          ) : (
            <div className="chore-list">
              {displayedAssignments.map((item) => (
                <ChoreCard
                  key={item.id}
                  assignment={item}
                  assigneeName={memberNameById.get(item.memberId) ?? 'Bilinmiyor'}
                  activeUserId={activeUserId}
                  onMarkDone={handleMarkDone}
                  onConfirm={handleConfirm}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
