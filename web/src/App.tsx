import { useState } from 'react';
import rawWeekData from './mocks/week.json';
import type { Assignment, WeeklyData } from './types/weekly';
import { Navbar, type PageId } from './components/Navbar';
import { WeeklyTasks } from './pages/WeeklyTasks';
import { ChoresList } from './pages/ChoresList';
import { Preferences } from './pages/Preferences';
import { TaskSwap } from './pages/TaskSwap';
import { FairnessSurvey } from './pages/FairnessSurvey';
import { SharedExpenses } from './pages/SharedExpenses';
import { Notifications } from './pages/Notifications';
import { Household } from './pages/Household';
import { Auth } from './pages/Auth';
import { useSession } from './hooks/useSession';

const initialData = rawWeekData as WeeklyData;

const PAGE_NUMBERS: Record<PageId, string> = {
  gorevler: '01',
  tercihler: '02',
  takas: '03',
  anket: '04',
  giderler: '05',
  giris: '06',
  hane: '07',
  'ev-isleri': '08',
  bildirimler: '09',
};

export function App() {
  const store = useSession();
  const [activePage, setActivePage] = useState<PageId>('gorevler');
  const [activeUserId, setActiveUserId] = useState<number>(initialData.members[0]?.id ?? 1);
  // Ekran değişince WeeklyTasks kaldırıldığı için görev durumu burada tutulur.
  const [assignments, setAssignments] = useState<Assignment[]>(initialData.assignments);

  return (
    <div className="page-shell">
      <Navbar
        householdName={initialData.householdName}
        members={initialData.members}
        activeUserId={activeUserId}
        activePage={activePage}
        onSelectPage={setActivePage}
        onChangeActiveUser={setActiveUserId}
        session={store.session}
        activeHouseholdName={store.activeHousehold?.name ?? null}
        onLogout={() => {
          setActivePage('giris');
          void store.logout();
        }}
      />

      {activePage === 'gorevler' && (
        <WeeklyTasks
          activeUserId={activeUserId}
          assignments={assignments}
          setAssignments={setAssignments}
        />
      )}
      {activePage === 'ev-isleri' && <ChoresList />}
      {activePage === 'tercihler' && <Preferences />}
      {activePage === 'takas' && <TaskSwap />}
      {activePage === 'giderler' && <SharedExpenses />}
      {activePage === 'anket' && <FairnessSurvey />}
      {activePage === 'bildirimler' && (
        <Notifications onNavigate={(p) => setActivePage(p as PageId)} />
      )}
      {activePage === 'hane' && (
        <Household store={store} onGoToLogin={() => setActivePage('giris')} />
      )}
      {activePage === 'giris' && <Auth store={store} onSuccess={() => setActivePage('hane')} />}

      <footer className="page-footer">
        <div className="footer-inner">
          <span>DenkTask · Birlikte yaşamanın dengesi</span>
          <span>
            {activePage === 'giris' || activePage === 'hane'
              ? (store.activeHousehold?.name ?? 'DenkTask')
              : initialData.householdName} &nbsp;/&nbsp;{' '}
            {PAGE_NUMBERS[activePage]}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
