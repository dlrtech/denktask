import { useState } from 'react';

interface SwapRequest {
  id: number;
  from: string;
  timeAgo: string;
  incomingTask: string;
  myTask: string;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

const INITIAL_REQUESTS: SwapRequest[] = [
  {
    id: 1,
    from: 'Can',
    timeAgo: '2 saat önce',
    incomingTask: 'Market alışverişi · 2 puan',
    myTask: 'Ortak alanı süpürme · 3 puan',
    message: 'Cuma şehir dışındayım, değiştirebilir miyiz?',
    status: 'PENDING',
  },
  {
    id: 2,
    from: 'Ece',
    timeAgo: '4 saat önce',
    incomingTask: 'Yerleri silme · 3 puan',
    myTask: 'Ortak alanı süpürme · 3 puan',
    message: 'Perşembe evdeyim, süpürmeyi ben yapabilirim.',
    status: 'PENDING',
  },
];

export function TaskSwap() {
  const [requests, setRequests] = useState<SwapRequest[]>(INITIAL_REQUESTS);
  const [myTask, setMyTask] = useState('Ortak alanı süpürme · 3 puan');
  const [mate, setMate] = useState('Ece');
  const [wantedTask, setWantedTask] = useState('Yerleri silme · 3 puan');
  const [note, setNote] = useState('');
  const [sentBanner, setSentBanner] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setSentBanner(true);
    setNote('');
    setTimeout(() => setSentBanner(false), 3000);
  };

  const handleAction = (id: number, status: 'ACCEPTED' | 'REJECTED') => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Görev Takası</h1>
        <p className="page-subtitle">Planın değiştiyse görevini bir ev arkadaşınla değiştir.</p>
      </section>

      <div className="two-col-asymmetric">
        <section className="panel-card">
          <h2 className="panel-title">Yeni takas isteği</h2>
          <p className="muted-meta" style={{ marginBottom: '1rem' }}>Yalnızca tamamlanmamış görevler takas edilebilir.</p>

          <form onSubmit={handleSend} className="form-stack">
            <label className="field-label">
              <span>Benim görevim</span>
              <select className="text-input" value={myTask} onChange={(e) => setMyTask(e.target.value)}>
                <option>Ortak alanı süpürme · 3 puan</option>
                <option>Mutfak temizliği · 2 puan</option>
              </select>
            </label>

            <label className="field-label">
              <span>Ev arkadaşım</span>
              <select className="text-input" value={mate} onChange={(e) => setMate(e.target.value)}>
                <option>Ece</option>
                <option>Can</option>
              </select>
            </label>

            <label className="field-label">
              <span>İstediğim görev</span>
              <select className="text-input" value={wantedTask} onChange={(e) => setWantedTask(e.target.value)}>
                <option>Yerleri silme · 3 puan</option>
                <option>Market alışverişi · 2 puan</option>
              </select>
            </label>

            <label className="field-label">
              <span>Mesaj (isteğe bağlı)</span>
              <textarea
                className="text-input textarea-input"
                rows={3}
                placeholder="Perşembe sınavım var. Cumartesiyle değişebilir miyiz?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>

            <div>
              <button type="submit" className="btn-solid">Takas İsteği Gönder</button>
            </div>
            {sentBanner && <p className="field-hint">✓ Takas isteği {mate} kullanıcısına iletildi.</p>}
          </form>
        </section>

        <div>
          <div className="panel-header-row" style={{ marginBottom: '0.85rem' }}>
            <h2 className="section-heading">Gelen istekler</h2>
            <span className="muted-meta">
              {requests.filter((r) => r.status === 'PENDING').length} bekleyen
            </span>
          </div>

          <div className="form-stack">
            {requests.map((req) => (
              <article key={req.id} className="panel-card">
                <div className="panel-header-row" style={{ marginBottom: '0.85rem' }}>
                  <strong>{req.from}</strong>
                  <span className="muted-meta">{req.timeAgo}</span>
                </div>

                <div className="swap-compare-box">
                  <div>
                    <div className="eyebrow">SANA GELECEK</div>
                    <div className="row-title">{req.incomingTask}</div>
                  </div>
                  <div>
                    <div className="eyebrow">SENİN GÖREVİN</div>
                    <div className="row-title">{req.myTask}</div>
                  </div>
                </div>

                <p className="muted-meta" style={{ margin: '0.85rem 0' }}>{req.message}</p>

                {req.status === 'PENDING' ? (
                  <div className="filter-group">
                    <button type="button" className="btn-solid" onClick={() => handleAction(req.id, 'ACCEPTED')}>
                      Kabul Et
                    </button>
                    <button type="button" className="pill-btn" onClick={() => handleAction(req.id, 'REJECTED')}>
                      Reddet
                    </button>
                  </div>
                ) : (
                  <span className="task-badge">
                    {req.status === 'ACCEPTED' ? 'Kabul edildi' : 'Reddedildi'}
                  </span>
                )}
              </article>
            ))}
            <p className="field-hint">Kabul edildiğinde her iki kişinin görev listesi güncellenir.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
