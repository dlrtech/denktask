import { useState } from 'react';
import type { SessionStore } from '../hooks/useSession';
import { errorMessage } from '../services/apiContract';
import type { Household as HouseholdData } from '../types/session';

interface HouseholdProps {
  store: SessionStore;
  onGoToLogin: () => void;
}

export function Household({ store, onGoToLogin }: HouseholdProps) {
  const { status, session, activeHousehold } = store;

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">
          {activeHousehold ? activeHousehold.name.toLocaleUpperCase('tr') : 'DENKTASK / BİRLİKTE YAŞAM'}
        </div>
        <h1 className="page-title">Hane Yönetimi</h1>
        <p className="page-subtitle">Haneni oluştur, ev arkadaşlarını davet et ve yeni dönemi planla.</p>
      </section>

      {status === 'loading' && <p className="muted-meta" role="status">Yükleniyor…</p>}

      {status === 'error' && (
        <section className="panel-card">
          <h2 className="panel-title">Hane bilgisi alınamadı</h2>
          <p className="muted-meta" style={{ marginBottom: '0.9rem' }}>Sunucudan yanıt gelmedi. Biraz sonra tekrar dene.</p>
          <button type="button" className="btn-solid" onClick={store.retry}>Tekrar Dene</button>
        </section>
      )}

      {status === 'ready' && !session && (
        <section className="panel-card">
          <h2 className="panel-title">Önce giriş yap</h2>
          <p className="muted-meta" style={{ marginBottom: '0.9rem' }}>Hane oluşturmak veya bir haneye katılmak için hesabına giriş yapmalısın.</p>
          <button type="button" className="btn-solid" onClick={onGoToLogin}>Giriş Yap veya Kayıt Ol</button>
        </section>
      )}

      {status === 'ready' && session && session.households.length > 1 && activeHousehold && (
        <label className="field-label" style={{ maxWidth: 320, marginBottom: '1.1rem' }}>
          <span>Aktif hane</span>
          <select className="text-input" value={activeHousehold.id} onChange={(e) => store.selectHousehold(Number(e.target.value))}>
            {session.households.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </label>
      )}

      {status === 'ready' && session && activeHousehold && (
        <HouseholdDetails key={activeHousehold.id} household={activeHousehold} currentUserId={session.user.id} />
      )}

      {status === 'ready' && session && (
        <div className="two-col-equal">
          <HouseholdForm
            title="Hane oluştur"
            description="Birlikte yaşayacağınız alan için yeni bir hane aç."
            label="Hane adı"
            placeholder="Örn. Kampüs Evi"
            maxLength={100}
            buttonLabel="Hane Oluştur"
            errors={{ 400: 'Hane adını kontrol edip tekrar dene.' }}
            onSubmit={store.createHousehold}
          />
          <HouseholdForm
            title="Davet koduyla katıl"
            description="Ev arkadaşından aldığın kodla mevcut bir haneye katıl."
            label="Davet kodu"
            placeholder="Örn. DENK26"
            maxLength={20}
            buttonLabel="Haneye Katıl"
            errors={{
              400: 'Davet kodu geçersiz.',
              404: 'Bu davet koduyla bir hane bulunamadı.',
              409: 'Bu haneye zaten üyesin.',
            }}
            onSubmit={(code) => store.joinHousehold(code.toUpperCase())}
          />
        </div>
      )}
    </main>
  );
}

interface HouseholdFormProps {
  title: string;
  description: string;
  label: string;
  placeholder: string;
  maxLength: number;
  buttonLabel: string;
  errors: Record<number, string>;
  onSubmit: (value: string) => Promise<void>;
}

function HouseholdForm({ title, description, label, placeholder, maxLength, buttonLabel, errors, onSubmit }: HouseholdFormProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError(`${label} boş olamaz.`);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      setValue('');
    } catch (err) {
      setError(errorMessage(err, errors));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel-card">
      <h2 className="panel-title">{title}</h2>
      <p className="muted-meta" style={{ marginBottom: '0.9rem' }}>{description}</p>
      <form onSubmit={handleSubmit}>
        <label className="field-label">
          <span>{label}</span>
          <span className="input-with-button">
            <input type="text" className="text-input" placeholder={placeholder} value={value} maxLength={maxLength} autoComplete="off" required onChange={(e) => setValue(e.target.value)} />
            <button type="submit" className="btn-solid" disabled={submitting}>{buttonLabel}</button>
          </span>
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
      </form>
    </section>
  );
}

function HouseholdDetails({ household, currentUserId }: { household: HouseholdData; currentUserId: number }) {
  const [copied, setCopied] = useState(false);
  const [periodStarted, setPeriodStarted] = useState(false);
  const isAdmin = household.members.some((m) => m.userId === currentUserId && m.role === 'ADMIN');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(household.inviteCode);
    } catch {
      return; // Pano izni yoksa kod ekranda görünür, elle kopyalanabilir.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="two-col-wide-left" style={{ marginBottom: '1.1rem' }}>
      <section className="panel-card">
        <div className="panel-header-row" style={{ marginBottom: '0.85rem' }}>
          <h2 className="panel-title">{household.name}</h2>
          <span className="muted-meta">{household.members.length} üye</span>
        </div>

        <div className="invite-banner">
          <div>
            <span className="muted-meta" style={{ marginRight: '0.75rem' }}>Davet kodu</span>
            <strong style={{ letterSpacing: '0.06em' }}>{household.inviteCode}</strong>
          </div>
          <button type="button" className="pill-btn" onClick={handleCopy}>{copied ? 'Kopyalandı' : 'Kopyala'}</button>
        </div>

        <div className="divide-list" style={{ marginTop: '0.5rem' }}>
          {household.members.map((member) => (
            <div key={member.userId} className="member-list-row">
              <div className="row-title">{member.name}{member.userId === currentUserId ? ' (sen)' : ''}</div>
              <span className="muted-meta">{member.role === 'ADMIN' ? 'Yönetici' : 'Üye'}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel-card">
        <h2 className="panel-title">Yeni dönem</h2>
        <p className="demo-note" style={{ marginTop: 0 }}>Örnek görünüm: bu bölüm henüz hanenin verisine bağlı değil.</p>
        <p className="muted-meta">Sıradaki hafta</p>
        <div style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0.45rem 0 0.65rem' }}>19–25 Ekim 2026</div>
        <p className="muted-meta">Kilitlenen tercihlere göre yeni haftanın görev dağılımını oluştur.</p>
        <div className="swap-compare-box" style={{ gridTemplateColumns: '1fr', margin: '0.9rem 0' }}>
          <div className="row-title">Tercihlerini kilitleyen: 2 / 3 üye</div>
          <div className="muted-meta">Can'ın tercihleri bekleniyor.</div>
        </div>
        <button type="button" className="btn-solid" disabled={!isAdmin} onClick={() => setPeriodStarted(true)}>
          {periodStarted ? '✓ Yeni Dönem Başlatıldı' : 'Yeni Dönemi Başlat'}
        </button>
        <p className="field-hint" style={{ marginTop: '0.75rem' }}>Bu işlem yalnızca hane yöneticisi tarafından yapılabilir.</p>
      </section>
    </div>
  );
}
