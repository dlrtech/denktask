import { useState } from 'react';

interface PrefRow {
  id: number;
  name: string;
  desc: string;
  effort: number;
  reluctance: number | null;
}

const INITIAL_PREFS: PrefRow[] = [
  { id: 1, name: 'Mutfak temizliği', desc: 'Tezgâh, ocak ve lavabo', effort: 2, reluctance: null },
  { id: 2, name: 'Banyo temizliği', desc: 'Duş, lavabo ve tuvalet', effort: 3, reluctance: null },
  { id: 3, name: 'Çöpleri çıkarma', desc: 'Evsel atık ve geri dönüşüm', effort: 1, reluctance: null },
  { id: 4, name: 'Ortak alanı süpürme', desc: 'Salon ve koridor', effort: 3, reluctance: null },
  { id: 5, name: 'Market alışverişi', desc: 'Ortak ihtiyaçların alınması', effort: 2, reluctance: null },
  { id: 6, name: 'Yerleri silme', desc: 'Ortak alanların paspaslanması', effort: 3, reluctance: null },
];

export function Preferences() {
  const [rows, setRows] = useState<PrefRow[]>(INITIAL_PREFS);
  const [locked, setLocked] = useState(false);

  const ratedCount = rows.filter((r) => r.reluctance !== null).length;
  const allRated = ratedCount === rows.length;

  const updateReluctance = (id: number, val: number) => {
    if (locked) return;
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, reluctance: val } : r)));
  };

  const handleLock = () => {
    if (!allRated || locked) return;
    setLocked(true);
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Tercihlerim</h1>
        <p className="page-subtitle">İş yükünü sana göre dengeleyelim. Her ev işini yapmaktan ne ölçüde hoşlanmadığını puanla.</p>
      </section>

      <div className="summary-strip" style={{ marginBottom: '1.25rem' }}>
        <strong>Nasıl puanlamalısın?</strong>
        <span>Hoşlanmama: 1 = Hiç rahatsız olmam, 5 = Hiç hoşlanmam · Efor puanı hane genelinde ortaktır</span>
      </div>

      <section className="panel-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="pref-grid-head">
          <span>Ev işi</span>
          <span>Ortak efor w(c)</span>
          <span>Hoşlanmama düzeyim</span>
        </div>

        <div className="divide-list">
          {rows.map((row) => (
            <div key={row.id} className="pref-grid-row">
              <div>
                <div className="row-title">{row.name}</div>
                <div className="muted-meta">{row.desc}</div>
              </div>

              <div>
                <span className="task-badge">{row.effort} / 5 efor</span>
              </div>

              <div className="rating-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={locked}
                    aria-pressed={row.reluctance === n}
                    className={`rating-box ${row.reluctance === n ? 'rating-box--active' : ''}`}
                    style={{ opacity: locked && row.reluctance !== n ? 0.5 : 1 }}
                    onClick={() => updateReluctance(row.id, n)}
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
            {locked
              ? 'Bu haftanın tercihleri kalıcı olarak kilitlendi'
              : `Tercih durumu: ${ratedCount} / ${rows.length} ev işi puanlandı`}
          </div>
          <div className="muted-meta">
            Kilitledikten sonra tercihler değiştirilemez ve haftalık dağıtım algoritmasında kullanılır.
          </div>
        </div>
        <button
          type="button"
          className="btn-solid"
          disabled={!allRated || locked}
          style={{ opacity: !allRated || locked ? 0.45 : 1, cursor: !allRated || locked ? 'not-allowed' : 'pointer' }}
          onClick={handleLock}
        >
          {locked ? 'Tercihler Kilitlendi' : 'Kaydet ve Kilitle'}
        </button>
      </div>
    </main>
  );
}
