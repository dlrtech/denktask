interface NavbarProps {
  week: number;
  activeUserName: string;
}

export function Navbar({ week, activeUserName }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <span className="brand-badge">DT</span>
          <div>
            <div className="brand-title">DenkTask</div>
            <div className="brand-sub">Adil Ev İşi Dağıtımı</div>
          </div>
        </div>
        <div className="navbar-meta">
          <span className="week-pill">{week}. Hafta</span>
          <span className="user-pill">Aktif Üye: {activeUserName}</span>
        </div>
      </div>
    </header>
  );
}
