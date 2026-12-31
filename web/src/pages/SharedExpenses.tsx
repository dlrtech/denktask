import { useState } from 'react';

interface ExpenseItem {
  id: number;
  title: string;
  dateAndCat: string;
  payer: string;
  amountCents: number;
  participants: string[];
}

const MEMBERS = ['Ada', 'Can', 'Ece'];

const INITIAL_EXPENSES: ExpenseItem[] = [
  { id: 1, title: 'Market alışverişi', dateAndCat: '12 Ekim · Market', payer: 'Ada', amountCents: 54000, participants: ['Ada', 'Can', 'Ece'] },
  { id: 2, title: 'Temizlik ürünleri', dateAndCat: '13 Ekim · Ev ihtiyaçları', payer: 'Can', amountCents: 15000, participants: ['Ada', 'Can', 'Ece'] },
  { id: 3, title: 'İnternet faturası', dateAndCat: '14 Ekim · Fatura', payer: 'Ece', amountCents: 21000, participants: ['Ada', 'Can', 'Ece'] },
];

function formatCents(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const lira = Math.floor(abs / 100);
  const kurus = String(abs % 100).padStart(2, '0');
  return `₺${lira.toLocaleString('tr-TR')},${kurus}`;
}

/** Türkçe tutarı kuruşa çevirir ("1.250,50", "1.250", "12,5", "12.50"). Geçersizse null döner. */
function parseAmountToCents(input: string): number | null {
  const value = input.trim();
  let normalized: string;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(value)) {
    normalized = value.replace(/\./g, '').replace(',', '.');
  } else if (/^\d+([.,]\d{1,2})?$/.test(value)) {
    normalized = value.replace(',', '.');
  } else {
    return null;
  }
  const cents = Math.round(Number(normalized) * 100);
  return cents > 0 ? cents : null;
}

export function SharedExpenses() {
  const [expenses, setExpenses] = useState<ExpenseItem[]>(INITIAL_EXPENSES);
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [amountError, setAmountError] = useState(false);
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
    const cents = parseAmountToCents(amountInput);
    setAmountError(cents === null);
    if (!title.trim() || cents === null) return;

    setExpenses((prev) => [
      {
        id: Date.now(),
        title: title.trim(),
        dateAndCat: `${date} · Ortak`,
        payer,
        amountCents: cents,
        participants: [...splitMembers],
      },
      ...prev,
    ]);
    setTitle('');
    setAmountInput('');
  };

  const totalCents = expenses.reduce((sum, item) => sum + item.amountCents, 0);

  const netMap = new Map<string, number>(MEMBERS.map((m) => [m, 0]));
  for (const exp of expenses) {
    netMap.set(exp.payer, (netMap.get(exp.payer) ?? 0) + exp.amountCents);
    const count = exp.participants.length;
    if (count > 0) {
      const baseShare = Math.floor(exp.amountCents / count);
      const remainder = exp.amountCents % count;
           exp.participants.forEach((participant, idx) => {
        const share = baseShare + ((idx + exp.id) % count < remainder ? 1 : 0);
        netMap.set(participant, (netMap.get(participant) ?? 0) - share);
      });

    }
  }

  const balances = MEMBERS.map((name) => ({
    name,
    netCents: netMap.get(name) ?? 0,
  }));

  const debtors = balances
    .filter((b) => b.netCents < 0)
    .map((b) => ({ name: b.name, amount: -b.netCents }));
  const creditors = balances
    .filter((b) => b.netCents > 0)
    .map((b) => ({ name: b.name, amount: b.netCents }));

  const settlements: { from: string; to: string; amountCents: number }[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const transfer = Math.min(debtors[i].amount, creditors[j].amount);
    if (transfer > 0) {
      settlements.push({ from: debtors[i].name, to: creditors[j].name, amountCents: transfer });
    }
    debtors[i].amount -= transfer;
    creditors[j].amount -= transfer;
    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }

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
              <span className="muted-meta">{b.netCents >= 0 ? 'Alacaklı' : 'Borçlu'}</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.35rem 0 0.65rem' }}>
              {b.netCents >= 0 ? `+${formatCents(b.netCents)}` : `−${formatCents(b.netCents)}`}
            </div>
            <div className="member-card-bottom">Paylaşımlı giderler sonrası net bakiye</div>
          </div>
        ))}
      </section>

      <div className="two-col-wide-left">
        <section className="panel-card">
          <div className="panel-header-row" style={{ marginBottom: '0.85rem' }}>
            <h2 className="panel-title">Son giderler</h2>
            <span className="muted-meta">Bu hafta · {formatCents(totalCents)}</span>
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
                  <div className="muted-meta">
                    {item.dateAndCat} · {item.participants.join(', ')}
                  </div>
                </div>
                <span className="muted-meta">{item.payer}</span>
                <span style={{ textAlign: 'right', fontWeight: 500 }}>{formatCents(item.amountCents)}</span>
              </div>
            ))}
          </div>

          <div className="swap-compare-box" style={{ gridTemplateColumns: '1fr', marginTop: '1.15rem' }}>
            <div className="row-title">Hesabı dengelemek için</div>
            {settlements.length === 0 ? (
              <div className="muted-meta">Tüm hesaplar dengede.</div>
            ) : (
              settlements.map((s) => (
                <div key={`${s.from}-${s.to}`} className="muted-meta">
                  {s.from} → {s.to} &nbsp;&nbsp; {formatCents(s.amountCents)}
                </div>
              ))
            )}
          </div>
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
                  value={amountInput}
                  aria-invalid={amountError}
                  onChange={(e) => { setAmountInput(e.target.value); setAmountError(false); }}
                />
                {amountError && (
                  <small className="field-hint" role="alert">Geçerli bir tutar yaz. Örn. 1.250,50</small>
                )}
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
                {MEMBERS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>

            <div className="field-label">
              <span>Kimler arasında paylaşılsın?</span>
              <div className="filter-group">
                {MEMBERS.map((name) => {
                  const active = splitMembers.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={active}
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
