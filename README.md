# DenkTask

DenkTask, aynı evde yaşayan öğrencilerin haftalık ev işlerini kişisel tercihlerine ve geçmiş iş yüklerine göre paylaşmalarını amaçlayan bir bitirme projesidir.

**Araştırma sorusu** — Önceki haftalarda daha fazla yük üstlenen kişilere seçim önceliği vermek, hanenin toplam zahmetini fazla artırmadan iş yükünü daha dengeli dağıtabilir mi?

[Geliştirme dalı](https://github.com/dlrtech/denktask/tree/develop) · [Simülasyon akışı](https://github.com/dlrtech/denktask/blob/develop/docs/simulation-flow.md) · [Teknik pilot raporu](https://github.com/dlrtech/denktask/blob/develop/docs/pilot/pilot-2026-12-14.md)

## Projenin durumu

31 Aralık 2026 itibarıyla sentetik pilot tamamlandı. Web arayüzü örnek verilerle çalışıyor. Sunucu PostgreSQL’e bağlanıyor. Arayüzde yapılan değişikliklerin veritabanına kaydedilmesi için entegrasyon gerekiyor.

| Bileşen | Tamamlanan çalışmalar |
| --- | --- |
| `allocation-core/` | Java ile beş dağıtım yöntemi, haftalık EF1 kontrolü ve birikimli yük ölçümleri |
| `simulation/` | 48 deney koşulunda sentetik hane üretimi, haftalık ve dört haftalık CSV çıktıları, çıktı doğrulama ve deney ayarlarının kaydı |
| `web/` | React ve TypeScript ile haftalık görevler, ev işleri, tercihler, takas, giderler, anket, bildirimler ve hane yönetimi ekranları |
| `backend/` | Spring Boot, PostgreSQL bağlantısı, sağlık kontrolü, Flyway ile kullanıcı ve hane tabloları, JPA veri erişimi ve üyelik testleri |
| `docs/` | Simülasyon akışı, pilot kayıtları, analiz planı ve etik başvuru için teknik ek taslağı |

## Görevler nasıl dağıtılıyor?

Hane, her işin ortak eforunu 1–5 arasında puanlar. Her üye de o işi yapmaya ne kadar isteksiz olduğunu aynı ölçekte belirtir. Örneğin banyo temizliği herkes için 3 efor puanı taşısa da bu işi sevmeyen birinin kişisel zahmeti daha yüksek olabilir. Algoritma, ortak eforu üyenin kendi puan ortalamasına göre ölçeklenen isteksizlik puanıyla çarpar.

Üç temel yöntemle iki tercih tabanlı yöntemi aynı hanelerde karşılaştırıyoruz. **A1** her hafta seçim sırasını rastgele belirler. **A2** önceki haftalarda biriken yükü daha yüksek olan üyeleri sırada öne alır. İki yöntemde de sırası gelen üye, kalan işler arasından kendisi için en az zahmetli olanı seçer.

## Sentetik pilot sonuçları

3–6 kişilik haneler, dört farklı haftalık görev sayısı (10, 15, 20, 25) ve üç tercih benzerliği ayarı (ρ = 0, 0,5 ve 0,8) ile **48 koşul** oluşturduk. Her koşulda üç sentetik hane ürettik. Her hanenin görevlerini ve tercihlerini dört hafta boyunca sabit tutarak beş yöntemi denedik.

| Yöntem | Haftalık EF1 ihlali | Dört haftalık medyan Gini |
| --- | ---: | ---: |
| B1 · Dönüşümlü dağıtım | 450 / 576 | 0,029 |
| B2 · Rastgele dengeli dağıtım | 455 / 576 | 0,067 |
| B3 · Efor dengeleme | 236 / 576 | 0,038 |
| A1 · Haftalık sıralı seçim | 0 / 576 | 0,061 |
| A2 · Birikimli yüke göre sıralı seçim | 0 / 576 | 0,016 |

- **EF1** kontrolünde her üyenin kendi listesinden en zahmetli işi çıkardığımızı varsayıyoruz. Kalan yük, o üyenin değerlendirmesine göre başka bir üyenin yükünden hâlâ fazlaysa ihlal vardır. Tablo, yöntem başına 144 hane × 4 haftayı kapsar.
- **Gini** sıfıra yaklaştıkça üyelerin birikimli yükleri birbirine yaklaşır. Tablodaki medyanlar ρ = 0,5 ayarındaki 48 haneye aittir.

Bu 48 hanede A2’nin medyan Gini değeri A1’e göre daha düşüktü. Medyan toplam zahmet ise A1’de 522,12, A2’de 522,26 puandı. Her koşulda yalnızca üç tekrar yaptık. Bu ön bulgularla saha için yöntem seçmedik. Pilot gerçek katılımcı verisi içermiyor.

## Yerelde çalıştırma

Komutları ilgili modüllerin bulunduğu dalda proje kökünden çalıştırın.

### Algoritma ve simülasyon

JDK 17 ve Maven ile testleri çalıştırın.

```sh
mvn -pl simulation -am test
```

Windows PowerShell üzerinde üç tekrarlı pilotu başlatın.

```powershell
java -cp "allocation-core/target/classes;simulation/target/classes" org.denktask.simulation.Main --replicates 3 --run-id demo_3
```

macOS ve Linux üzerinde sınıf yollarını `;` yerine `:` ile ayırın. Çıktılar `simulation/output/demo_3/` altında oluşur. Tekrar çalıştırırken yeni bir `--run-id` seçin.

### Web arayüzü

Node.js ve npm ile örnek verili arayüzü başlatın.

```sh
cd web
npm ci
npm run dev
```

Terminalde Vite’ın gösterdiği yerel adresi açın. Bu sürümde sayfayı yenilediğinizde örnek görevler başlangıç durumuna dönebilir.

### PostgreSQL ve Spring Boot

Docker Compose için proje kökündeki yerel `.env` dosyasında `POSTGRES_PASSWORD` değerini tanımlayın. Parolayı Git’e eklemeyin.

```sh
docker compose up -d postgres
docker compose exec postgres pg_isready -U denktask_user -d denktask
```

PostgreSQL’e yerel makineden `127.0.0.1:5433` üzerinden erişilir. IntelliJ IDEA’da `BackendApplication` çalıştırma ayarlarına aynı `POSTGRES_PASSWORD` ortam değişkenini ekleyin ve uygulamayı başlatın. Flyway başlangıçta bekleyen şema değişikliklerini uygular. Yerel geliştirme ortamında [sağlık kontrolü](http://localhost:8081/api/health) ile bağlantıyı doğrulayın.

## Sıradaki çalışmalar

- Kayıt, giriş, hane oluşturma ve davetle katılma işlemlerini arayüze bağlamak.
- Bir kullanıcının birden fazla haneye katılabildiğini ve yalnızca üyesi olduğu hanelerin verilerine erişebildiğini uçtan uca sınamak.
- Üyelerin kilitlediği tercihleri dağıtım algoritmasına aktarmak ve haftalık sonuçları kaydetmek.
- Ana deney planını danışman görüşüyle kesinleştirmek ve gerekli onaylardan sonra saha değerlendirmesine başlamak.

## Proje ekibi

**Dilara Kılıç** ve **Hilal Zeynep Karaca**

Akademik danışman — Katira Soleymanzadeh Rouhrazi
