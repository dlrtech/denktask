import { useState } from 'react';

interface PrefRow {
  id: number;
  name: string;
  desc: string;
  effort: number;
  reluctance: number;
}

const INITIAL_PREFS: PrefRow[] = [
  { id: 1, name: 'Mutfak temizliği', desc: 'Tezgâh, ocak ve lavabo', effort: 2, reluctance: 2 },
  { id: 2, name: 'Banyo temizliği', desc: 'Duş, lavabo ve tuvalet', effort: 4, reluctance: 5 },
  { id: 3, name: 'Çöpleri çıkarma', desc: 'Evsel atık ve geri dönüşüm', effort: 1, reluctance: 2 },
  { id: 4, name: 'Ortak alanı süpürme', desc: 'Salon ve koridor', effort: 3, reluctance: 3 },
  { id: 5, name: 'Market alışverişi', desc: 'Ortak ihtiyaçların alınması', effort: 2, reluctance: 1 },
  { id: 6, name: 'Yerleri silme', desc: 'Ortak alanların paspaslanması', effort: 3, reluctance: 4 },
];

export function Preferences() {
  const [rows, setRows] = useState<PrefRow[]>(INITIAL_PREFS);
  const [locked, setLocked] = useState(false);

  const updateScore = (id: number, field: 'effort' | 'reluctance', val: number) => {
    if (locked) return;
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Tercihlerim</h1>
        <p className="page-subtitle">İş yükünü sana göre dengeleyelim. Her ev işi için puanlarını belirle.</p>
      </section>

      <div className="summary-strip" style={{ marginBottom: '1.25rem' }}>
        <strong>Nasıl puanlamalısın?</strong>
        <span>Efor: 1 = Çok kolay, 5 = Çok zor · İsteksizlik: 1 = Severim, 5 = Hiç sevmem</span>
      </div>

      <section className="panel-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="pref-grid-head">
          <span>Ev işi</span>
          <span>Efor düzeyi</span>
          <span>İsteksizlik düzeyi</span>
        </div>

        <div className="divide-list">
          {rows.map((row) => (
            <div key={row.id} className="pref-grid-row">
              <div>
                <div className="row-title">{row.name}</div>
                <div className="muted-meta">{row.desc}</div>
              </div>

              <div className="rating-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={locked}
                    className={`rating-box ${row.effort === n ? 'rating-box--active' : ''}`}
                    onClick={() => updateScore(row.id, 'effort', n)}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <div className="rating-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={locked}
                    className={`rating-box ${row.reluctance === n ? 'rating-box--active' : ''}`}
                    onClick={() => updateScore(row.id, 'reluctance', n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="bottom-action-bar">
        <div>
          <div className="row-title">
            {locked ? 'Bu haftanın tercihleri kilitlendi' : 'Bu haftanın tercihleri düzenlemeye açık'}
          </div>
          <div className="muted-meta">Kilitledikten sonra puanların gelecek haftanın görev dağılımında kullanılır.</div>
        </div>
        <button type="button" className="btn-solid" onClick={() => setLocked((v) => !v)}>
          {locked ? 'Kilidi Aç' : 'Kaydet ve Kilitle'}
        </button>
      </div>
    </main>
  );
}
