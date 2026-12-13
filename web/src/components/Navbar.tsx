import type { Member } from '../types/weekly';

export type PageId =
  | 'gorevler'
  | 'ev-isleri'
  | 'tercihler'
  | 'takas'
  | 'giderler'
  | 'anket'
  | 'bildirimler'
  | 'hane'
  | 'giris';

interface NavbarProps {
  householdName: string;
  members: Member[];
  activeUserId: number;
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  onChangeActiveUser: (id: number) => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'gorevler', label: 'Görevler' },
  { id: 'ev-isleri', label: 'Ev İşleri' },
  { id: 'tercihler', label: 'Tercihler' },
  { id: 'takas', label: 'Takas' },
  { id: 'giderler', label: 'Giderler' },
  { id: 'anket', label: 'Anket' },
  { id: 'bildirimler', label: 'Bildirimler' },
  { id: 'hane', label: 'Hane' },
];

export function Navbar({
  householdName,
  members,
  activeUserId,
  activePage,
  onSelectPage,
  onChangeActiveUser,
}: NavbarProps) {
  const isGuest = activePage === 'giris';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="brand-wordmark"
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
          onClick={() => onSelectPage('gorevler')}
        >
          DenkTask
        </button>

        <nav className="nav-links" aria-label="Ana menü">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${activePage === item.id ? 'nav-link--active' : ''}`}
              onClick={() => onSelectPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="household-meta">
          <div className="household-name">{isGuest ? 'Hoş geldin' : householdName}</div>
          <div className="household-sub">
            {isGuest ? (
              <span>Misafir oturumu</span>
            ) : (
              <>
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
                <span>· {members.length} üye ·</span>
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: '0.78rem' }}
                  onClick={() => onSelectPage('giris')}
                >
                  Çıkış
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
