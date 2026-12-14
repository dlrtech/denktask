# DenkTask simülasyon akışı (teknik taslak, 14 Aralık 2026)

> Bu belge danışmana gösterilecek teknik akıştır. Sentetik veri kullanılır; gerçek katılımcı verisi yoktur.
> Aşağıdaki varsayımlar **danışman onayı bekliyor**; onaylanmış karar olarak okunmamalıdır.

## 1. Genel akış

```mermaid
flowchart TD
    P["Parametreler<br/>n = 3,4,5,6 · m = 10,15,20,25 · rho = 0, 0.5, 0.8<br/>tekrar sayısı · 4 hafta · ana seed"] --> S["Örnek seed'i<br/>SplitMix64(ana seed, n, m, rho, tekrar)"]
    S --> G["Sentetik w(c), g(c), u_i(c)<br/>bağımsız 1–5 düzgün tamsayı"]
    G --> R["r_i(c) = round(rho·g(c) + (1−rho)·u_i(c))"]
    R --> N["Normalizasyon<br/>r_norm = 3·r / ortalama(r), üye başına"]
    N --> Z["z_i(c) = w(c) · r_norm_i(c)"]
    Z --> M["Aynı örnek 5 yönteme verilir<br/>B1 · B2 · B3 · A1 · A2<br/>(her yöntemin RNG'si kendi seed'inden türer)"]
    M --> W["Haftalık atamalar (4 hafta, aynı örnek)"]
    W --> H["Haftalık ölçüm<br/>total · gini · max · spread · EF1"]
    W --> C["4 hafta birikim<br/>kişi bazlı toplam yük"]
    C --> K["4 haftalık ölçüm<br/>total · gini · max · spread"]
    H --> CSV["weekly.csv"]
    K --> CSV2["summary4w.csv"]
    CSV --> A["Analiz (Python, ayrı aşama)"]
    CSV2 --> A
    P --> MF["manifest.json<br/>konfig · seed · git commit · komut"]
```

Önemli ayrım: haftalık EF1 **haftalık** atamada kontrol edilir. Dört haftalık Gini, haftalık Gini'lerin ortalaması
değildir; kişi bazlı birikimli yükten ayrıca hesaplanır.

## 2. A2 akışı

```mermaid
flowchart TD
    L["Önceki haftalardan birikimli yük<br/>(yeni hanede 0'dan başlar)"] --> O["Üyeleri yüke göre sırala<br/>en yüklü ilk; eşitlik rastgele"]
    O --> D["İş sayısı üye sayısına bölünmüyorsa<br/>sanal (sıfır maliyetli) işler:<br/>sıranın ilk k kişisi ilk hakkını atlar"]
    D --> T["Sıra gelen üye, kalan işlerden<br/>kendi maliyeti en düşük olanı seçer<br/>(eşitlikte rastgele)"]
    T --> E{"Kalan iş var mı?"}
    E -- Evet --> T
    E -- Hayır --> U["Haftalık yükü hesapla ve<br/>birikimli yüke ekle"]
    U --> L
```

A1 aynı seçim kuralını kullanır; tek fark sıranın her hafta rastgele (birikimli yüke bakmadan) belirlenmesidir.

## 3. Gerçek çalıştırmadan tek küçük örnek

3 üye × 4 iş × 4 hafta, rho = 0.5, ana seed 20261214, tekrar 0 (örnek seed'i −2016473122143919572).
Değerler `Example` programından (geçici betik, depoda değil) gerçek çalıştırmayla alınmıştır.
4 iş 3 üyeye bölünmediği için 2 sanal iş vardır.

**Girdi**

| | iş 0 | iş 1 | iş 2 | iş 3 |
|---|---|---|---|---|
| w(c) | 5 | 2 | 2 | 4 |
| ham r, üye 0 | 2 | 3 | 3 | 3 |
| ham r, üye 1 | 4 | 1 | 2 | 3 |
| ham r, üye 2 | 4 | 3 | 2 | 3 |

**Maliyet z = w · r_norm** (normalizasyon sonrası; ortalaması 3 olan r_norm ile)

| | iş 0 | iş 1 | iş 2 | iş 3 |
|---|---|---|---|---|
| üye 0 | 10.91 | 6.55 | 6.55 | 13.09 |
| üye 1 | 24.00 | 2.40 | 4.80 | 14.40 |
| üye 2 | 20.00 | 6.00 | 4.00 | 12.00 |

**A2, 4 hafta** (atama = her iş için sahibi olan üye)

| Hafta | Atama (iş0..iş3) | Haftalık yükler (ü0, ü1, ü2) | Total | Gini | EF1 | Birikimli yük |
|---|---|---|---|---|---|---|
| 1 | 0, 2, 0, 1 | 17.45, 14.40, 6.00 | 37.85 | 0.20 | geçti | 17.45, 14.40, 6.00 |
| 2 | 2, 0, 2, 1 | 6.55, 14.40, 24.00 | 44.95 | 0.26 | geçti | 24.00, 28.80, 30.00 |
| 3 | 0, 0, 2, 1 | 17.45, 14.40, 4.00 | 35.85 | 0.25 | geçti | 41.45, 43.20, 34.00 |
| 4 | 0, 1, 2, 2 | 10.91, 2.40, 16.00 | 29.31 | 0.31 | geçti | 52.36, 45.60, 50.00 |

4 haftalık sonuç: A2 total = 147.96, Gini = 0.03. Aynı örnekte A1 (bu örnekte dört haftada da aynı atamayı üretti):
total = 151.42, Gini = 0.20.

**Hafta 2 nasıl işledi:** önceki yükler (17.45, 14.40, 6.00) olduğu için sıra: üye 0, üye 1, üye 2. 2 sanal iş
sıranın ilk ikisine (üye 0 ve 1) denk geldiği için ilk gerçek seçimi üye 2 yaptı ve kendi en ucuzu olan iş 2'yi
aldı; sonra üye 0 iş 1'i, üye 1 iş 3'ü seçti; kalan iş 0 (üye 2 için 20.00) üye 2'ye kaldı.

> Bu örnek tek bir örnektir; A2'nin A1'e üstün olduğuna dair kanıt değildir. Sanal işin sıranın başında atlanması
> (ve düşük yüklü üyenin son seçimi zorunlu olarak pahalı iş alabilmesi) açık karar listesindedir.

## 3.1 CSV çıktıları ve sütunların anlamı

Ortak anahtarlar: `dataset_type, run_id, scenario_id, n, m, rho, replicate_id, seed, method`. Eşleştirme anahtarı
`(scenario_id, replicate_id)`; yöntemler aynı örnek üzerinde karşılaştırılır. `person_loads` kişi bazlı yüklerdir
(`|` ile ayrılmış, 6 ondalık).

| Dosya | Satır birimi | total / gini / max / spread | EF1 |
|---|---|---|---|
| `weekly.csv` | (senaryo, tekrar, yöntem, **hafta**) | O **haftanın** atamasındaki kişi yüklerinden | `ef1_pass`: o haftanın ataması EF1 mi (true/false) |
| `summary4w.csv` | (senaryo, tekrar, yöntem) | **4 haftalık birikimli** kişi yüklerinden | `ef1_violation_weeks`: 4 haftanın kaçında haftalık atama EF1'i ihlal etti (0–4) |

Dikkat: `ef1_violation_weeks`, birikimli yük üzerinde bir EF1 testi değildir; haftalık kontrollerin sayısıdır. 4 haftalık
`gini`, haftalık Gini'lerin ortalaması da değildir; birikimli kişi yüklerinden ayrıca hesaplanır. Analizde H1a ve H1c için
`summary4w.csv` total, H1b için `summary4w.csv` gini; D1 (EF1 ihlal payı) için `weekly.csv` `ef1_pass` kullanılır.

## 4. Açık karar listesi (danışman yanıtı bekliyor)

| # | Konu | Mevcut davranış | Durum |
|---|---|---|---|
| 1 | Normalizasyon birimi | Sentetikte tüm iş örnekleri; gerçek veride 15 görev türü (toplam 45) | onay bekliyor |
| 2 | Kırpma | Normalize değer 1–5 dışına çıkabilir, kırpma yok | onay bekliyor |
| 3 | Yuvarlama | `Math.round` (yarım yukarı) | onay bekliyor |
| 4 | Aynı profil ve iş listesi 4 hafta | Evet (tekrar eden görev kurgusu) | onay bekliyor |
| 5 | A1 sırası | Her hafta rastgele | onay bekliyor |
| 6 | A2 sırası ve eşitlik | Birikimli yükü en yüksek ilk; eşitlik rastgele (tam double eşitliği) | onay bekliyor |
| 7 | Sanal iş | Sıranın ilk k kişisi ilk hakkını atlar | onay bekliyor |
| 8 | B1 / B3 ayrıntıları | B1: (iş + hafta) mod n. B3: rastgele sıra, kararlı sıralama, en az efor | onay bekliyor |
| 9 | Takas sonrası yük | Birikim yalnızca algoritmanın ataması; takas yok | onay bekliyor |
| 10 | Birikimin sıfırlanması | Her yeni hanede sıfırdan; haftalar içinde korunur | onay bekliyor |
| 11 | EF1 garantisi | Literatür ve kod doğrulanmadı; ilan edilmiyor (bkz. `docs/osf-analysis-plan-draft.md` sonrası aşama) | doğrulanmadı |

## 5. Yeniden çalıştırma

```
mvn -B test
java -cp "allocation-core/target/classes;simulation/target/classes" org.denktask.simulation.Main --replicates 3 --run-id pilot_smoke_rep3
```

Argümansız çalıştırma eski seed=42 örneğini yazar. 100'ün üzeri tekrar `--allow-large` ister; nihai deney
danışman kararı ve OSF ön kaydı sonrasına bırakılmıştır.
