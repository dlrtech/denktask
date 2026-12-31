import { useState } from 'react';

interface AuthProps {
  onSuccess: () => void;
}

export function Auth({ onSuccess }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('ada@universite.edu.tr');
  const [password, setPassword] = useState('••••••••');
  const [fullName, setFullName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSuccess();
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">DENKTASK / BİRLİKTE YAŞAM</div>
        <h1 className="page-title">Giriş ve Kayıt</h1>
        <p className="page-subtitle">Ev işlerini, görevleri ve ortak yaşamı birlikte dengele.</p>
      </section>

      <div className="two-col-equal">
        <section className="panel-card" style={{ padding: '1.75rem' }}>
          <h2 style={{ fontSize: '1.45rem', margin: '0 0 0.75rem', lineHeight: 1.25 }}>
            Ev arkadaşlığına<br />biraz denge kat.
          </h2>
          <p className="muted-meta" style={{ marginBottom: '1.5rem' }}>
            Görevleri paylaş, tercihlerini belirt ve evin hesabını birlikte tut.
          </p>
          <div className="form-stack" style={{ gap: '1.1rem' }}>
            <div style={{ display: 'flex', gap: '0.85rem' }}>
              <span className="muted-meta" style={{ fontWeight: 600 }}>01</span>
              <div><div className="row-title">Hanene katıl</div><div className="muted-meta">Yeni bir hane oluştur ya da davet kodunla katıl.</div></div>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem' }}>
              <span className="muted-meta" style={{ fontWeight: 600 }}>02</span>
              <div><div className="row-title">Sorumlulukları paylaş</div><div className="muted-meta">Ev işlerini, tercihleri ve haftalık görevleri belirle.</div></div>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem' }}>
              <span className="muted-meta" style={{ fontWeight: 600 }}>03</span>
              <div><div className="row-title">Dengeyi koru</div><div className="muted-meta">Görevleri tamamla, takas yap ve birlikte değerlendir.</div></div>
            </div>
          </div>
        </section>

        <section className="panel-card" style={{ padding: '1.75rem' }}>
          <div className="segmented-tabs">
            <button type="button" className={`segmented-tab ${mode === 'login' ? 'segmented-tab--active' : ''}`} onClick={() => setMode('login')}>Giriş Yap</button>
            <button type="button" className={`segmented-tab ${mode === 'register' ? 'segmented-tab--active' : ''}`} onClick={() => setMode('register')}>Kayıt Ol</button>
          </div>

          <h2 className="panel-title" style={{ marginTop: '1.25rem' }}>{mode === 'login' ? 'Tekrar hoş geldin' : 'Yeni hesap oluştur'}</h2>
          <p className="muted-meta" style={{ marginBottom: '1.1rem' }}>
            {mode === 'login' ? 'Devam etmek için hesabına giriş yap.' : 'Hanene katılmak için bilgilerini doldur.'}
          </p>

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <label className="field-label">
                <span>Ad Soyad</span>
                <input type="text" className="text-input" placeholder="Ada Yılmaz" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </label>
            )}
            <label className="field-label">
              <span>E-posta</span>
              <input type="email" className="text-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="field-label">
              <span>Şifre</span>
              <input type="password" className="text-input" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <div className="panel-header-row">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                <input type="checkbox" /> Beni hatırla
              </label>
              <span className="row-title" style={{ fontSize: '0.78rem' }}>Şifremi unuttum</span>
            </div>
            <button type="submit" className="btn-solid" style={{ width: '100%', padding: '0.65rem' }}>
              {mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
