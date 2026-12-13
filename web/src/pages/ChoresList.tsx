import { useState } from 'react';

interface ChoreItem {
  id: number;
  name: string;
  frequency: string;
  effort: number;
  note?: string;
}

const INITIAL_CHORES: ChoreItem[] = [
  { id: 1, name: 'Mutfak temizliği', frequency: 'Haftada bir', effort: 2 },
  { id: 2, name: 'Banyo temizliği', frequency: 'Haftada bir', effort: 3 },
  { id: 3, name: 'Çöpleri çıkarma', frequency: 'Haftada üç', effort: 1 },
  { id: 4, name: 'Ortak alanı süpürme', frequency: 'Haftada bir', effort: 3 },
  { id: 5, name: 'Market alışverişi', frequency: 'Haftada bir', effort: 2 },
  { id: 6, name: 'Yerleri silme', frequency: 'Haftada bir', effort: 3 },
];

export function ChoresList() {
  const [chores, setChores] = useState<ChoreItem[]>(INITIAL_CHORES);
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('Haftada bir');
  const [effort, setEffort] = useState(3);
  const [note, setNote] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setChores((prev) => [
      ...prev,
      { id: Date.now(), name: name.trim(), frequency, effort, note: note.trim() },
    ]);
    setName('');
    setNote('');
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Ev İşleri Listesi</h1>
        <p className="page-subtitle">Ortak sorumlulukları belirle, evinin işlerini tek yerden yönet.</p>
      </section>

      <div className="two-col-asymmetric">
        <section className="panel-card">
          <h2 className="panel-title">Yeni ev işi ekle</h2>
          <form onSubmit={handleAdd} className="form-stack">
            <label className="field-label">
              <span>Ev işi adı</span>
              <input
                type="text"
                className="text-input"
                placeholder="Örn. balkon temizliği"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className="field-label">
              <span>Tekrarlanma sıklığı</span>
              <select
                className="text-input"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
              >
                <option value="Haftada bir">Haftada bir</option>
                <option value="Haftada iki">Haftada iki</option>
                <option value="Haftada üç">Haftada üç</option>
                <option value="İki haftada bir">İki haftada bir</option>
              </select>
            </label>

            <div className="field-label">
              <span>Efor düzeyi</span>
              <div className="rating-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`rating-box ${effort === n ? 'rating-box--active' : ''}`}
                    onClick={() => setEffort(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <small className="field-hint">1 = Çok kolay · 5 = Çok zor</small>
            </div>

            <label className="field-label">
              <span>Açıklama (isteğe bağlı)</span>
              <textarea
                className="text-input textarea-input"
                placeholder="Yapılacakları kısaca yaz."
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>

            <div>
              <button type="submit" className="btn-solid">Ev İşi Ekle</button>
            </div>
            <p className="field-hint">Yeni ev işleri gelecek haftanın dağılımına dahil edilir.</p>
          </form>
        </section>

        <section className="panel-card">
          <div className="panel-header-row">
            <h2 className="panel-title">Hanenin ev işleri</h2>
            <span className="muted-meta">{chores.length} ev işi</span>
          </div>

          <div className="table-header-row">
            <span>Ev işi</span>
            <span>Sıklık</span>
            <span>Efor</span>
            <span>İşlem</span>
          </div>

          <div className="divide-list">
            {chores.map((c) => (
              <div key={c.id} className="table-data-row">
                <strong>{c.name}</strong>
                <span className="muted-meta">{c.frequency}</span>
                <span className="muted-meta">{c.effort} / 5</span>
                <button
                  type="button"
                  className="text-link-dark"
                  onClick={() => setChores((prev) => prev.filter((item) => item.id !== c.id))}
                >
                  Sil
                </button>
              </div>
            ))}
          </div>

          <p className="field-hint" style={{ marginTop: '1.25rem' }}>
            Efor puanı, haftalık iş yükünün dengelenmesinde kullanılır.
          </p>
        </section>
      </div>
    </main>
  );
}
