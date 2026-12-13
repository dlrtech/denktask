import { useState } from 'react';

interface ExpenseItem {
  id: number;
  title: string;
  dateAndCat: string;
  payer: string;
  amount: number;
}

const INITIAL_EXPENSES: ExpenseItem[] = [
  { id: 1, title: 'Market alışverişi', dateAndCat: '12 Ekim · Market', payer: 'Ada', amount: 540 },
  { id: 2, title: 'Temizlik ürünleri', dateAndCat: '13 Ekim · Ev ihtiyaçları', payer: 'Can', amount: 150 },
  { id: 3, title: 'İnternet faturası', dateAndCat: '14 Ekim · Fatura', payer: 'Ece', amount: 210 },
];

export function SharedExpenses() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>(INITIAL_EXPENSES);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('15.10.2026');
  const [payer, setPayer] = useState('Ada');
  const [splitMembers, setSplitMembers] = useState<string[]>(['Ada', 'Can', 'Ece']);

  const toggleMember = (name: string) => {
    setSplitMembers((prev) =>
      prev.includes(name) ? (prev.length > 1 ? prev.filter((m) => m !== name) : prev) : [...prev, name]
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount.replace(',', '.'));
    if (!title.trim() || isNaN(numeric) || numeric <= 0) return;
    setExpenses((prev) => [
      { id: Date.now(), title: title.trim(), dateAndCat: `${date} · Ortak`, payer, amount: numeric },
      ...prev,
    ]);
    setTitle('');
    setAmount('');
  };

  const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);
  const equalShare = totalAmount / 3;

  const balances = ['Ada', 'Can', 'Ece'].map((name) => {
    const paid = expenses.filter((e) => e.payer === name).reduce((s, e) => s + e.amount, 0);
    return { name, net: Math.round(paid - equalShare) };
  });

  const formatTRY = (val: number) =>
    `₺${Math.abs(val).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Ortak Giderler</h1>
        <p className="page-subtitle">Ev harcamalarını tek yerde takip et, hesabı birlikte dengele.</p>
      </section>

      <section className="member-grid">
        {balances.map((b) => (
          <div key={b.name} className="member-card" style={{ cursor: 'default' }}>
            <div className="member-card-top">
              <span className="member-card-name">{b.name}</span>
              <span className="muted-meta">{b.net >= 0 ? 'Alacaklı' : 'Borçlu'}</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.35rem 0 0.65rem' }}>
              {b.net >= 0 ? `+${formatTRY(b.net)}` : `−${formatTRY(b.net)}`}
            </div>
            <div className="member-card-bottom">Eşit paylaşım sonrası net bakiye</div>
          </div>
        ))}
      </section>

      <div className="two-col-wide-left">
        <section className="panel-card">
          <div className="panel-header-row" style={{ marginBottom: '0.85rem' }}>
            <h2 className="panel-title">Son giderler</h2>
            <span className="muted-meta">Bu hafta · {formatTRY(totalAmount)}</span>
          </div>

          <div className="expense-table-head">
            <span>Açıklama</span>
            <span>Ödeyen</span>
            <span style={{ textAlign: 'right' }}>Tutar</span>
          </div>

          <div className="divide-list">
            {expenses.map((item) => (
              <div key={item.id} className="expense-table-row">
                <div>
                  <div className="row-title">{item.title}</div>
                  <div className="muted-meta">{item.dateAndCat}</div>
                </div>
                <span className="muted-meta">{item.payer}</span>
                <span style={{ textAlign: 'right', fontWeight: 500 }}>{formatTRY(item.amount)}</span>
              </div>
            ))}
          </div>

          <div className="swap-compare-box" style={{ gridTemplateColumns: '1fr', marginTop: '1.15rem' }}>
            <div className="row-title">Hesabı dengelemek için</div>
            <div className="muted-meta">Can → Ada &nbsp;&nbsp; ₺150,00</div>
            <div className="muted-meta">Ece → Ada &nbsp;&nbsp; ₺90,00</div>
          </div>

          <p className="field-hint" style={{ marginTop: '0.85rem' }}>
            Tüm giderler Ada, Can ve Ece arasında eşit paylaşıldı.
          </p>
        </section>

        <section className="panel-card">
          <h2 className="panel-title">Yeni gider ekle</h2>
          <form onSubmit={handleAdd} className="form-stack">
            <label className="field-label">
              <span>Açıklama</span>
              <input
                type="text"
                className="text-input"
                placeholder="Örn. market alışverişi"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
              <label className="field-label">
                <span>Tutar (₺)</span>
                <input
                  type="text"
                  className="text-input"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </label>
              <label className="field-label">
                <span>Tarih</span>
                <input
                  type="text"
                  className="text-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
            </div>

            <label className="field-label">
              <span>Ödeyen</span>
              <select className="text-input" value={payer} onChange={(e) => setPayer(e.target.value)}>
                <option value="Ada">Ada</option>
                <option value="Can">Can</option>
                <option value="Ece">Ece</option>
              </select>
            </label>

            <div className="field-label">
              <span>Kimler arasında paylaşılsın?</span>
              <div className="filter-group">
                {['Ada', 'Can', 'Ece'].map((name) => {
                  const active = splitMembers.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      className={`pill-btn ${active ? 'pill-btn--subtle' : ''}`}
                      onClick={() => toggleMember(name)}
                    >
                      {active ? `✓ ${name}` : name}
                    </button>
                  );
                })}
              </div>
              <small className="field-hint">{splitMembers.length} kişi arasında eşit paylaşılacak.</small>
            </div>

            <div>
                           <button type="submit" className="btn-solid">Gider Ekle</button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
