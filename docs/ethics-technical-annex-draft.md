# Etik başvuru — teknik ek TASLAĞI (14 Aralık 2026)

> Etik kurulun en yakın son başvuru tarihleri: 6 Ocak 2027 (toplantı 20 Ocak) ve 20 Ocak 2027 (toplantı 3 Şubat). Başvuru ekip/danışman tarafından yapılır. Anket ve onam
> metni Hilal'e aittir; burada değiştirilmemiştir. **Henüz hiçbir kontrol uygulanmış değildir.** 31 Aralık 2026
> itibarıyla depoda kullanıcı, hane ve üyelik tablolarını içeren bir backend (Spring Boot, PostgreSQL) vardır; web
> arayüzü buna henüz bağlı değildir, kayıt/giriş ve takma kod ayrımı da henüz geliştirilmemiştir. Aşağıdaki her kontrol "planlanan"dır. Etik onay ve ön kayıt tamamlanmadan
> gerçek katılımcı verisi toplanmayacak, ön deneme yapılmayacaktır.

## 1. Kapsam
İP1 (≥ 40 öğrenci tercih anketi), İP4 (≥ 12 kişi kullanılabilirlik), İP5 (≥ 6 hane, ≥ 24 öğrenci, 4 hafta saha).

## 2. Toplanacak alanlar (planlanan)
| Alan | İP | Amaç | Doğrudan tanımlayıcı mı |
|---|---|---|---|
| Ad, e-posta (iletişim/onam) | 1,4,5 | davet, onam, bildirim | evet |
| Hane ve katılımcı takma kodu | 1,4,5 | araştırma verisini bağlamak | hayır (takma ad) |
| 15 görev türü için efor ve hoşlanmama puanı (1–5) | 1,5 | z = w·r hesabı | takma adlı |
| Haftalık atama, takas, tamamlanma zamanı | 5 | zamanında tamamlama oranı | takma adlı |
| Adalet ölçeği (4 madde, 7'li) | 5 | sonuç ölçümü | takma adlı |
| SUS ve görev başarısı | 4 | kullanılabilirlik | takma adlı |

Gerekmeyen alanlar (konum, cihaz kimliği, banka bilgisi) toplanmaz (planlanan veri minimizasyonu).

## 3. Teknik veri akışı (planlanan)
1. Katılımcı onamı → iletişim bilgisi **ayrı tabloda** tutulur.
2. Kayıtta takma kod üretilir; kod–kimlik eşleme tablosu araştırma veri tablolarından ayrı ve ayrı erişimle saklanır.
3. Araştırma verisi yalnızca takma kodla tutulur; analiz bu veri üzerinden yapılır.
4. Hane içindeki başka üyelerin görebildiği bilgi kapsamı arayüzde ayrıca tanımlanacaktır (Hilal ile ortak karar).

## 4. Güvenlik kontrolleri (hepsi planlanan)
- Erişim: rol bazlı; kimlik–kod eşleme tablosuna yalnızca **[yetkili kişiler: onay bekliyor]**.
- İletim şifreleme (TLS) ve bekleme şifrelemesi (veri tabanı/disk); sunucu Türkiye'de olacaktır (DEVAM.md).
- Yedekler şifreli; erişim kaydı tutulması.
- Kişisel veri koruma mevzuatı (KVKK) kapsamı ve aydınlatma metni kurum/etik kurul ile teyit edilmelidir.

## 5. Saklama, silme, açık veri
- Saklama süresi: **[yer tutucu — onay bekliyor]**. Silme: süre sonunda kimlik–kod tablosu silinir; katılımcı çekilme
  talebinde kendi verisi silinir (**[prosedür onay bekliyor]**).
- Açık veri (planlanan): yalnızca anonimleştirilmiş, hane düzeyine özetlenmiş veri; küçük hane sayısında
  yeniden tanımlama riski ayrıca değerlendirilecektir. Doğrudan tanımlayıcılar paylaşılmaz.
- Sentetik simülasyon verisi katılımcı verisi değildir ve ayrı etiketlenir (`technical_pilot_exploratory`).

## 6. Eksikler / yer tutucular
Kurumsal form numarası ve iletişim, saklama süresi, yetkili kişi listesi, çekilme prosedürü, aydınlatma/onam metni
(Hilal), etik kurulun istediği ek belgeler: **onay bekliyor**.
