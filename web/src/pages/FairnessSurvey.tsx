import { useState } from 'react';

const QUESTIONS = [
  '1. Görevler ev arkadaşlarım arasında adil dağıtıldı.',
  '2. Bu haftaki iş yüküm benim için uygundu.',
  '3. Ev arkadaşlarım sorumluluklarını yerine getirdi.',
  '4. Genel olarak bu haftaki iş bölümünden memnunum.',
];

export function FairnessSurvey() {
  const [answers, setAnswers] = useState<number[]>([5, 4, 6, 5]);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const setAnswer = (qIdx: number, score: number) => {
    setSubmitted(false);
    setAnswers((prev) => prev.map((v, i) => (i === qIdx ? score : v)));
  };

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Haftalık Adalet Anketi</h1>
        <p className="page-subtitle">Bu hafta evde iş bölümü nasıldı? Deneyimini paylaş.</p>
      </section>

      <div className="two-col-wide-left">
        <section className="panel-card">
          <h2 className="panel-title">Bu haftayı değerlendir</h2>
          <p className="muted-meta" style={{ marginBottom: '1.25rem' }}>
            1 = Kesinlikle katılmıyorum · 7 = Kesinlikle katılıyorum
          </p>

          <div className="form-stack">
            {QUESTIONS.map((q, idx) => (
              <div key={q}>
                <div className="row-title" style={{ marginBottom: '0.55rem' }}>{q}</div>
                <div className="rating-row">
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`rating-box ${answers[idx] === n ? 'rating-box--active' : ''}`}
                      onClick={() => setAnswer(idx, n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <label className="field-label">
              <span>Eklemek istediklerin (isteğe bağlı)</span>
              <textarea
                className="text-input textarea-input"
                rows={3}
                placeholder="Bu haftayı daha adil kılmak için ne değişebilirdi?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </label>

            <div className="panel-header-row" style={{ marginTop: '0.5rem' }}>
              <span className="muted-meta">
                {submitted ? '✓ Yanıtların kaydedildi, teşekkürler!' : '4 sorunun tamamı yanıtlandı.'}
              </span>
              <button type="button" className="btn-solid" onClick={() => setSubmitted(true)}>
                Anketi Gönder
              </button>
            </div>
          </div>
        </section>

        <div className="form-stack">
          <section className="panel-card">
            <h2 className="panel-title">12–18 Ekim</h2>
            <p className="muted-meta">Haftalık değerlendirme</p>
            <div className="swap-compare-box" style={{ gridTemplateColumns: '1fr', margin: '0.85rem 0' }}>
              <div className="eyebrow">SON YANIT TARİHİ</div>
              <div className="row-title">18 Ekim Pazar · 23.59</div>
            </div>
            <p className="muted-meta">Yanıtların, gelecek haftanın iş bölümünü iyileştirmeye yardımcı olur.</p>
          </section>

          <section className="panel-card">
            <h2 className="panel-title">Bir puandan fazlası</h2>
            <p className="muted-meta">
              Sonuçlar haftalık hane değerlendirmesinde birlikte ele alınır. Lütfen yalnızca bu haftayı düşünerek yanıtla.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
