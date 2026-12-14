# Kaynak – kod eşleştirmesi (14 Aralık 2026)

**Durum: kaynakların içeriği doğrulanmadı.** 14 Aralık'ta üç DOI'ye otomatik erişim denendi: Springer giriş
sayfasına, ACM 403'e, AAAI bot korumasına yönlendirdi; başlık, özet veya teorem okunamadı. Aşağıdaki tablo yalnızca
**araştırma önerisinin bu kaynaklara atfettiği rolü** ve **kodun ne yaptığını** yan yana koyar. Teorem, algoritma
veya sayfa numarası yazılmamıştır; kaynak metni açılıp elle doğrulanmalıdır.

| Kaynak (öneriden) | Önerideki rol (doğrulanmadı) | Koddaki karşılığı | Doğrulama durumu |
|---|---|---|---|
| Aziz vd. 2022, DOI 10.1007/s10458-021-09532-8 | A1/A2'nin dayandığı sıralı seçim ve EF1 fikri | `RoundRobin.pick`, `Fairness.isEf1` | metin okunamadı; teorem no yok |
| Feige ve Huang 2023, DOI 10.1145/3580507.3597783 | İşlerde (kötü eşya) adil bölüşüm / yaklaşım | genel EF1 tanımı | metin okunamadı |
| Igarashi vd. 2024, DOI 10.1609/aaai.v38i9.28837 | İş bölüşümünde EF1/sıralı seçim | sanal işle sıra tamamlama (`RoundRobin.pick`) | metin okunamadı |

## Kodun uyguladığı kurallar (kaynaktan bağımsız, koddan okundu)

- **EF1 (iş için):** her üye i, her j için, kendi paketinden kendi maliyetiyle en pahalı işi çıkarınca kendi paketi,
  j'nin paketine (i'nin maliyetiyle) eşit veya daha ucuz olmalı (1e-9 tolerans). `Fairness.isEf1`.
- **A1:** sıra her hafta rastgele; sıradaki üye kalan işlerden kendi maliyeti en düşük olanı seçer.
- **A2:** A1 ile aynı seçim; sıra birikimli yüke göre (en yüklü önce). A2'nin **bu tam kuralı** doğrudan literatürden
  kanıtlanmış gibi sunulmaz; birikimli sıra, öneride tasarlanan bir uyarlamadır ve haftalık EF1 doğrulaması
  simülasyonda ampirik olarak ölçülür (D1).
- **Sanal iş:** iş sayısı üye sayısına bölünmüyorsa sıfır maliyetli sanal işlerle tamamlama; sıranın ilk k
  kişisi ilk hakkını atlar. Bu konumun literatürle uyumu doğrulanmadı (açık karar 7).

## Yapılacak (ekip/danışman)

1. Üç makalenin tam metni açılıp: sıralı seçimin EF1 sağladığı koşul, sanal işin konumu, maliyet işaretinin (iş/kötü eşya) tanımı kontrol edilmeli.
2. Doğrulanana kadar raporlarda "EF1 garantisi" yerine "EF1 ihlali pilotta/simülasyonda gözlenmedi" yazılmalı.
3. Anket maddesi kaynaklandırması Hilal'indir; bu belgeye dahil değildir.
