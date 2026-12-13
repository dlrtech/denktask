import { useState } from 'react';

export function Household() {
  const [newHomeName, setNewHomeName] = useState('');
  const [inviteInput, setInviteInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [periodStarted, setPeriodStarted] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText('DENK26');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Hane Yönetimi</h1>
        <p className="page-subtitle">Haneni oluştur, ev arkadaşlarını davet et ve yeni dönemi planla.</p>
      </section>

      <div className="two-col-equal" style={{ marginBottom: '1.1rem' }}>
        <section className="panel-card">
          <h2 className="panel-title">Hane oluştur</h2>
          <p className="muted-meta" style={{ marginBottom: '0.9rem' }}>Birlikte yaşayacağınız alan için yeni bir hane aç.</p>
          <div className="field-label">
            <span>Hane adı</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" className="text-input" placeholder="Örn. Kampüs Evi" value={newHomeName} onChange={(e) => setNewHomeName(e.target.value)} />
              <button type="button" className="btn-solid" style={{ whiteSpace: 'nowrap' }}>Hane Oluştur</button>
            </div>
          </div>
        </section>

        <section className="panel-card">
          <h2 className="panel-title">Davet koduyla katıl</h2>
          <p className="muted-meta" style={{ marginBottom: '0.9rem' }}>Ev arkadaşından aldığın kodla mevcut bir haneye katıl.</p>
          <div className="field-label">
            <span>Davet kodu</span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" className="text-input" placeholder="Örn. DENK26" value={inviteInput} onChange={(e) => setInviteInput(e.target.value)} />
              <button type="button" className="btn-solid" style={{ whiteSpace: 'nowrap' }}>Haneye Katıl</button>
            </div>
          </div>
        </section>
      </div>

      <div className="two-col-wide-left">
        <section className="panel-card">
          <div className="panel-header-row" style={{ marginBottom: '0.85rem' }}>
            <h2 className="panel-title">Moda Evi</h2>
            <span className="muted-meta">3 üye</span>
          </div>

          <div className="invite-banner">
            <div>
              <span className="muted-meta" style={{ marginRight: '0.75rem' }}>Davet kodu</span>
              <strong style={{ letterSpacing: '0.06em' }}>DENK26</strong>
            </div>
            <button type="button" className="pill-btn" onClick={handleCopy}>{copied ? 'Kopyalandı' : 'Kopyala'}</button>
          </div>

          <div className="divide-list" style={{ marginTop: '0.5rem' }}>
            <div className="member-list-row">
              <div><div className="row-title">Ada (sen)</div><div className="muted-meta">ada@universite.edu.tr</div></div>
              <span className="muted-meta">Yönetici</span>
            </div>
            <div className="member-list-row">
              <div><div className="row-title">Can</div><div className="muted-meta">can@universite.edu.tr</div></div>
              <span className="muted-meta">Üye</span>
            </div>
            <div className="member-list-row">
              <div><div className="row-title">Ece</div><div className="muted-meta">ece@universite.edu.tr</div></div>
              <span className="muted-meta">Üye</span>
            </div>
          </div>
        </section>

        <section className="panel-card">
          <h2 className="panel-title">Yeni dönem</h2>
          <p className="muted-meta">Sıradaki hafta</p>
          <div style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0.45rem 0 0.65rem' }}>19–25 Ekim 2026</div>
          <p className="muted-meta">Kilitlenen tercihlere göre yeni haftanın görev dağılımını oluştur.</p>
          <div className="swap-compare-box" style={{ gridTemplateColumns: '1fr', margin: '0.9rem 0' }}>
            <div className="row-title">Tercihlerini kilitleyen: 2 / 3 üye</div>
            <div className="muted-meta">Can'ın tercihleri bekleniyor.</div>
          </div>
          <button type="button" className="btn-solid" onClick={() => setPeriodStarted(true)}>
            {periodStarted ? '✓ Yeni Dönem Başlatıldı' : 'Yeni Dönemi Başlat'}
          </button>
          <p className="field-hint" style={{ marginTop: '0.75rem' }}>Bu işlem yalnızca hane yöneticisi tarafından yapılabilir.</p>
        </section>
      </div>
    </main>
  );
}
