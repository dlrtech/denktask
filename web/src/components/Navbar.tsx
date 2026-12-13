import type { Member } from '../types/weekly';

interface NavbarProps {
  householdName: string;
  members: Member[];
  activeUserId: number;
  onChangeActiveUser: (id: number) => void;
}

const NAV_ITEMS = [
  { id: 'gorevler', label: 'Görevler', active: true },
  { id: 'ev-isleri', label: 'Ev İşleri', active: false },
  { id: 'tercihler', label: 'Tercihler', active: false },
  { id: 'takas', label: 'Takas', active: false },
  { id: 'giderler', label: 'Giderler', active: false },
  { id: 'anket', label: 'Anket', active: false },
  { id: 'bildirimler', label: 'Bildirimler', active: false },
  { id: 'hane', label: 'Hane', active: false }
];

export function Navbar({ householdName, members, activeUserId, onChangeActiveUser }: NavbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-wordmark">DenkTask</div>
        <nav className="nav-links" aria-label="Ana menü">
          {NAV_ITEMS.map((item) => (
            <button key={item.id} type="button" className={`nav-link ${item.active ? 'nav-link--active' : ''}`}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="household-meta">
          <div className="household-name">{householdName}</div>
          <div className="household-sub">
            <select
              aria-label="Aktif üye seçimi"
              className="member-inline-select"
              value={activeUserId}
              onChange={(e) => onChangeActiveUser(Number(e.target.value))}
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
            <span>· {members.length} üye</span>
          </div>
        </div>
      </div>
    </header>
  );
}
