# OSF analiz planı — TASLAK (14 Aralık 2026)

> Taslaktır. OSF'ye gönderilmemiş, yayımlanmamıştır; gönderimi ekip/danışman yapar. Danışman yanıtı bekleyen
> noktalar §6'dadır. Pilot sonuçlarına bakılarak eşik, test veya algoritma seçilmeyecektir.

## 1. Veri ve tasarım
- Sentetik simülasyon: n = 3,4,5,6 × haftalık m = 10,15,20,25 (16 senaryo), 4 hafta, senaryo×rho başına 1000 hane örneği,
  rho = 0, 0.5, 0.8. **Ana analiz rho = 0.5** (16 000 örnek); rho = 0 ve 0.8 duyarlılık.
- Üretim: w(c), g(c), u_i(c) bağımsız 1–5 düzgün; r_i(c) = round(rho·g(c) + (1−rho)·u_i(c)); rho karışım ağırlığıdır,
  ölçülmüş korelasyon değildir. z_i(c) = w(c)·r_norm_i(c).
- Her örnek bir kez üretilir, aynı girdi B1, B2, B3, A1, A2'ye verilir (eşleştirilmiş tasarım). Eşleştirme anahtarı:
  (scenario_id, replicate_id).
- Tohum kuralı manifestte kayıtlıdır. Teknik pilot seed'i (20261214) nihai deneyde kullanılmaz; nihai seed ön kayıtta
  yazılacaktır (**boş: danışman/ekip belirleyecek**).
- Önceki işlem: 14 Aralık 2026'da 48 koşul × 3 tekrarlık teknik pilot yapılmıştır (`docs/pilot/`); keşfedicidir, bu
  plandaki eşik veya testler pilota bakılarak seçilmemiştir.

## 2. Hipotezler (yalnızca bu sentetik deney)
| Kod | Hipotez | Karşılaştırma |
|---|---|---|
| H1a | A2 total zahmet < B1, B2, B3 | 3 |
| H1b | A2 4 haftalık Gini < A1, B3 | 2 |
| H1c | A2 total, A1 total'in en fazla %5 üstünde | 1 |
| D1 | Haftalık EF1 doğrulaması | **hipotez değil**; ihlal payı = ihlal eden yöntem-hafta / toplam yöntem-hafta |

H2 ve H3 saha (İP5) için keşfedicidir; bu sentetik deneyle test edilmez.

## 3. Ölçütler
- total, max, spread, Gini: hem haftalık hem 4 haftalık birikimli (kişi bazlı toplam yükten). 4 haftalık Gini,
  haftalık Gini ortalaması **değildir**. H1a ve H1c için 4 haftalık total, H1b için 4 haftalık Gini kullanılır.
- Göreli fark = (A2 − karşılaştırma) / karşılaştırma. Medyan göreli fark: örnek bazlı göreli farkların medyanı
  (öneri; §6'da onay bekler).

## 4. İstatistiksel analiz
- Test: tek yönlü eşleştirilmiş Wilcoxon işaretli sıra testi, α = .05.
- Çoklu karşılaştırma: toplam 6 karşılaştırmaya (3 + 2 + 1) Holm düzeltmesi.
- Özet: medyan ve IQR, medyan göreli fark, etki büyüklüğü r (Wilcoxon z/√N).
- Pratik anlamlılık eşiği: medyan göreli fark %5; duyarlılık %2 ve %10.
- **H1c önerisi:** eşleştirilmiş fark d = A2_total − 1.05·A1_total üzerinde tek yönlü test; H0: medyan(d) ≥ 0,
  H1: medyan(d) < 0. Sınırın eşitliği, simetri varsayımı, sıfır farklar ve bağlar, güven aralığı §6'da sorulur.
- Gini'de A1 = 0 ise göreli iyileşme tanımsızdır; çözüm (dışlama veya mutlak fark) **önceden** kararlaştırılacaktır.
- Örnek büyüklüğü 16 000 çift olduğundan p-değerleri çok küçük çıkabilir; yorum pratik eşik ve etki büyüklüğüne
  dayanır.

## 5. Saha yöntem seçimi (değiştirilmedi)
A2, A1'e göre Gini'de ≥ %5 iyileşme **ve** total en fazla %5 yüksekse seçilir; aksi hâlde A1. Ana rho ve özetleme
yöntemi danışman onayı bekler; nihai seçim bu hafta yapılmaz.

## 6. Danışmana sorulacak / karar bekleyenler
1. Ana rho = 0.5 ve özet (medyan, havuzlama) onayı.
2. 16 senaryonun havuzlanması mı, senaryo bazlı analiz mi; ağırlıklar; medyan göreli farkın nasıl hesaplanacağı.
3. H1c: d = A2 − 1.05·A1 testi, sıfır hipotezi, sınır eşitliği, Wilcoxon varsayımları (simetri), sıfır fark/bağ,
   güven aralığı.
4. A1'in Gini'sinin 0 olduğu örneklerin işlenmesi.
5. Normalizasyon birimi, aynı profilin 4 hafta kullanılması, sanal iş konumu (`docs/simulation-flow.md` §4).
6. Nihai tekrar sayısı (1000) ve nihai seed.
7. EF1 için literatür doğrulaması (`docs/literature-mapping.md`).
8. Etik onay ve ön kayıt tamamlanana dek nihai deney çalıştırılmayacaktır.

## 7. Yapılmayacaklar
Sonuçları gördükten sonra eşik, test veya seçim kuralını değiştirmek; gerçek katılımcı verisini bu analize karıştırmak.
