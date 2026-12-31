import { useState } from 'react';
import type { SessionStore } from '../hooks/useSession';
import { isDemo } from '../services/api';
import { errorMessage } from '../services/apiContract';

const MIN_PASSWORD_LENGTH = 8;

interface AuthProps {
  store: SessionStore;
  onSuccess: () => void;
}

export function Auth({ store, onSuccess }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const changeMode = (next: 'login' | 'register') => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = fullName.trim();
    if (mode === 'register' && !name) {
      setError('Adını yaz.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await store.login({ email: email.trim(), password });
      } else {
        await store.register({ name, email: email.trim(), password });
      }
      onSuccess();
    } catch (err) {
      setError(
        errorMessage(
          err,
          mode === 'login'
            ? { 400: 'E-posta veya şifre geçersiz.', 401: 'E-posta veya şifre hatalı.' }
            : {
                400: 'Bilgilerini kontrol edip tekrar dene.',
                409: 'Bu e-posta ile bir hesap zaten var. Giriş yapmayı dene.',
              }
        )
      );
      setSubmitting(false);
    }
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
          {store.session ? (
            <>
              <h2 className="panel-title">Oturumun açık</h2>
              <p className="muted-meta" style={{ marginBottom: '1.1rem' }}>
                {store.session.user.name} olarak giriş yaptın.
              </p>
              {store.logoutError && (
                <p className="form-error" role="alert" style={{ marginBottom: '1.1rem' }}>{store.logoutError}</p>
              )}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn-solid" onClick={onSuccess}>Hane sayfasına git</button>
                <button type="button" className="pill-btn" onClick={() => void store.logout()}>Çıkış yap</button>
              </div>
            </>
          ) : (
            <>
              <div className="segmented-tabs">
                <button type="button" className={`segmented-tab ${mode === 'login' ? 'segmented-tab--active' : ''}`} onClick={() => changeMode('login')}>Giriş Yap</button>
                <button type="button" className={`segmented-tab ${mode === 'register' ? 'segmented-tab--active' : ''}`} onClick={() => changeMode('register')}>Kayıt Ol</button>
              </div>

              <h2 className="panel-title" style={{ marginTop: '1.25rem' }}>{mode === 'login' ? 'Tekrar hoş geldin' : 'Yeni hesap oluştur'}</h2>
              <p className="muted-meta" style={{ marginBottom: '1.1rem' }}>
                {mode === 'login' ? 'Devam etmek için hesabına giriş yap.' : 'Hanene katılmak için bilgilerini doldur.'}
              </p>

              <form onSubmit={handleSubmit} className="form-stack">
                {mode === 'register' && (
                  <label className="field-label">
                    <span>Ad Soyad</span>
                    <input type="text" className="text-input" placeholder="Ada Yılmaz" autoComplete="name" required maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} />
                  </label>
                )}
                <label className="field-label">
                  <span>E-posta</span>
                  <input type="email" className="text-input" autoComplete="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label className="field-label">
                  <span>Şifre</span>
                  <input type="password" className="text-input" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? MIN_PASSWORD_LENGTH : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
                  {mode === 'register' && <span className="field-hint">En az {MIN_PASSWORD_LENGTH} karakter.</span>}
                </label>
                {error && <p className="form-error" role="alert">{error}</p>}
                <button type="submit" className="btn-solid" disabled={submitting} style={{ width: '100%', padding: '0.65rem' }}>
                  {submitting ? 'Gönderiliyor…' : mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                </button>
              </form>
              {isDemo && (
                <p className="demo-note">
                  Demo modu: bilgiler yalnızca bu tarayıcıda durur, şifre kontrol edilmez ve kaydedilmez. Örnek hesap: ada@universite.edu.tr
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
