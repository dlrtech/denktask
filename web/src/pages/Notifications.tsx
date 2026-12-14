import { useState } from 'react';

type NotifType = 'Görev' | 'Takas';

interface NotifItem {
  id: number;
  type: NotifType;
  title: string;
  desc: string;
  time: string;
  actionLabel: string;
  unread: boolean;
  targetPage: string;
}

const INITIAL_NOTIFS: NotifItem[] = [
  { id: 1, type: 'Görev', title: 'Can bir görevi tamamladı', desc: 'Banyo temizliği tamamlandı. Görevi inceleyip onaylayabilirsin.', time: '10 dakika önce', actionLabel: 'Görevi Gör', unread: true, targetPage: 'gorevler' },
  { id: 2, type: 'Takas', title: 'Can sana takas isteği gönderdi', desc: 'Market alışverişi ile ortak alanı süpürme görevini değiştirmek istiyor.', time: '2 saat önce', actionLabel: 'İsteği Gör', unread: true, targetPage: 'takas' },
  { id: 3, type: 'Takas', title: 'Ece sana takas isteği gönderdi', desc: 'Yerleri silme ile ortak alanı süpürme görevini değiştirmek istiyor.', time: '4 saat önce', actionLabel: 'İsteği Gör', unread: true, targetPage: 'takas' },
  { id: 4, type: 'Görev', title: 'Bugünkü görevini hatırlatalım', desc: 'Ortak alanı süpürme görevin bugün seni bekliyor.', time: 'Bugün · 09.00', actionLabel: 'Görevi Gör', unread: false, targetPage: 'gorevler' },
  { id: 5, type: 'Görev', title: 'Görevin onaylandı', desc: 'Mutfak temizliği görevin hane tarafından onaylandı. Teşekkürler!', time: '12 Ekim · 20.30', actionLabel: 'Görevi Gör', unread: false, targetPage: 'gorevler' },
  { id: 6, type: 'Görev', title: 'Haftalık görevlerin hazır', desc: '12–18 Ekim için sana 3 görev atandı. Toplam iş yükün: 8 puan.', time: '12 Ekim · 09.00', actionLabel: 'Görevleri Gör', unread: false, targetPage: 'gorevler' },
];

interface NotificationsProps {
  onNavigate: (page: string) => void;
}

export function Notifications({ onNavigate }: NotificationsProps) {
  const [items, setItems] = useState<NotifItem[]>(INITIAL_NOTIFS);
  const [filter, setFilter] = useState<'all' | 'unread' | 'Görev' | 'Takas'>('all');

  const unreadCount = items.filter((i) => i.unread).length;
  const filtered = items.filter((item) => {
    if (filter === 'unread') return item.unread;
    if (filter === 'Görev' || filter === 'Takas') return item.type === filter;
    return true;
  });

  return (
    <main className="main-container">
      <section className="hero-header">
        <div className="eyebrow">MODA EVİ / 12–18 EKİM 2026</div>
        <h1 className="page-title">Bildirimler</h1>
        <p className="page-subtitle">Görevlerin ve takas isteklerinle ilgili son gelişmeler.</p>
      </section>

      <div className="tasks-toolbar">
        <div className="filter-group">
          <button type="button" className={`pill-btn ${filter === 'all' ? 'pill-btn--active' : ''}`} onClick={() => setFilter('all')}>Tümü ({items.length})</button>
          <button type="button" className={`pill-btn ${filter === 'unread' ? 'pill-btn--active' : ''}`} onClick={() => setFilter('unread')}>Okunmamış ({unreadCount})</button>
          <button type="button" className={`pill-btn ${filter === 'Görev' ? 'pill-btn--active' : ''}`} onClick={() => setFilter('Görev')}>Görevler</button>
          <button type="button" className={`pill-btn ${filter === 'Takas' ? 'pill-btn--active' : ''}`} onClick={() => setFilter('Takas')}>Takas</button>
          <span className="muted-meta" style={{ marginLeft: '0.35rem' }}>{unreadCount} yeni bildirim</span>
        </div>
        <button type="button" className="pill-btn" onClick={() => setItems((prev) => prev.map((i) => ({ ...i, unread: false })))}>
          Tümünü Okundu İşaretle
        </button>
      </div>

      <section className="panel-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="divide-list">
          {filtered.map((item) => (
            <div key={item.id} className={`notif-row ${item.unread ? 'notif-row--unread' : ''}`}>
              <span className="task-badge">{item.type}</span>
              <div style={{ flex: 1 }}>
                <div className="row-title">
                  {item.title} {item.unread && <span className="eyebrow" style={{ marginLeft: '0.35rem' }}>YENİ</span>}
                </div>
                <div className="muted-meta">{item.desc}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="muted-meta" style={{ marginBottom: '0.25rem' }}>{item.time}</div>
                <button type="button" className="text-link-dark" onClick={() => onNavigate(item.targetPage)}>
                  {item.actionLabel}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="field-hint" style={{ marginTop: '0.85rem' }}>Son 7 güne ait tüm bildirimler gösteriliyor.</p>
    </main>
  );
}
