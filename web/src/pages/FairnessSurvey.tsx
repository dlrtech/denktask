import { useState } from 'react';

// Etik kurul başvurusundaki ölçek (07 Veri Toplama Araçları, bölüm C).
// İlk üç madde Lee ve Baykal (2017) çalışmasından uyarlandı, dördüncüsü projeye özgü.
// İfadeler başvuru belgesiyle birebir aynı kalmalı.
const QUESTIONS = [
  '1. Bana verilen ev işi dağılımı adildir.',
  '2. Evdeki diğer kişilere verilen ev işi dağılımı adildir.',
  '3. Evimiz için ortaya çıkan genel görev dağılımı sonucu adildir.',
  '4. Bu haftaki görev dağılımı ev içindeki iş yükünü adil bir şekilde dengelemektedir.',
];

export function FairnessSurvey() {
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null, null]);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = answers.filter((v) => v !== null).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  const setAnswer = (qIdx: number, score: number) => {
    setSubmitted(false);
    setAnswers((prev) => prev.map((v, i) => (i === qIdx ? score : v)));
  };

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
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
            Bu haftaki ev işi dağılımını düşünerek aşağıdaki ifadelere ne ölçüde katıldığınızı işaretleyiniz.
            <br />
            1 = Kesinlikle katılmıyorum · 4 = Ne katılıyorum ne katılmıyorum · 7 = Kesinlikle katılıyorum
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
                      aria-pressed={answers[idx] === n}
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
              <span>
                5. (İsteğe bağlı) Bu haftaki görev dağılımı, iş yükü dengesi veya görev takası deneyiminizle ilgili
                eklemek istediğiniz düşünce ve önerileriniz nelerdir?
              </span>
              <textarea
                className="text-input textarea-input"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </label>

            <div className="panel-header-row" style={{ marginTop: '0.5rem' }}>
              <span className="muted-meta">
                {submitted
                  ? '✓ Yanıtların takma kodla kaydedildi, teşekkürler!'
                  : `${answeredCount} / ${QUESTIONS.length} puanlama yanıtlandı.`}
              </span>
              <button
                type="button"
                className="btn-solid"
                disabled={!allAnswered || submitted}
                style={{ opacity: !allAnswered || submitted ? 0.45 : 1, cursor: !allAnswered || submitted ? 'not-allowed' : 'pointer' }}
                onClick={handleSubmit}
              >
                {submitted ? 'Gönderildi' : 'Anketi Gönder'}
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
            <p className="muted-meta">Yanıtların görev dağıtımını etkilemez, yalnızca araştırma için kullanılır.</p>
          </section>

          <section className="panel-card">
            <h2 className="panel-title">Gizlilik ve kullanım</h2>
            <p className="muted-meta">
              Yanıtların kişisel kimlik bilgilerin gizlenerek takma kodla yalnızca bilimsel araştırma kapsamında haftalık adalet ve iş bölümü analizi için değerlendirilir; bireysel yanıtların diğer ev arkadaşlarınla paylaşılmaz.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
