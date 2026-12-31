# DenkTask haftalık rapor — 14–20 Aralık 2026 (taslak, 14 Aralık durumu)

10 Aralık teslim raporu değiştirilmemiştir. Bu taslak hafta sonunda güncellenecektir.

## 1. Bu hafta gerçekten yapılanlar
- Repo ve Git doğrulandı (dal `setup/simulation`, commit `3762b7c`); kayıtlı yerel kimlik korundu.
- Testler genişletildi: `AllocationCoverageTest` (29 test) ve `simulation/SimulationTest` (12 test) eklendi.
  **Güncel Maven çıktısı: 66 test, 0 hata, 0 başarısızlık, 0 atlanan, çıkış kodu 0** (`docs/pilot/mvn-test-output.txt`).
  DEVAM.md'deki "25 test" tarihseldir.
- Simülasyon altyapısı: 16 senaryo × 3 rho = 48 koşul, ayarlanabilir tekrar/seed, haftalık ve 4 haftalık CSV, CSV
  doğrulayıcı, manifest. 100'ün üzerindeki tekrar `--allow-large` ister.
- Yöntem kodlarına (B1–B3, A1, A2, EF1, ölçütler) dokunulmadı.
- Belgeler: `docs/simulation-flow.md`, `docs/literature-mapping.md`, `docs/osf-analysis-plan-draft.md`,
  `docs/ethics-technical-annex-draft.md`, `docs/pilot/`.

## 2. Teknik pilot (keşfedici, nihai hipotez testi değil)
48 koşul × 3 tekrar × 5 yöntem × 4 hafta; 2880 haftalık + 720 özet satır, doğrulama geçti. EF1 ihlal payı: B1 %78,1,
B2 %79,0, B3 %41,0, A1 %0, A2 %0. Rho=0.5 medyanlarında A2'nin 4 haftalık Gini'si 0.016, A1'inki 0.061; bu betimsel
bir gözlemdir, test veya karar değildir. Ayrıntı: `docs/pilot/pilot-2026-12-14.md`. Akış: `docs/simulation-flow.md`.

## 3. Açık kararlar (danışman yanıtı bekleyen)
10 Aralık raporundaki 12 sorunun yanıtı alınmadı; bu raporda onaylanmış karar yoktur. Teknik olarak ortaya çıkanlar:
normalizasyon birimi, yuvarlama, aynı profilin 4 hafta kullanımı, sanal işin konumu, A2 eşitlik kuralı, H1c test
biçimi, Gini A1=0 durumu, havuzlama, ana rho, nihai tekrar/seed (`docs/simulation-flow.md` §4, OSF taslağı §6).

## 4. Etik / OSF durumu
Etik teknik ek ve OSF analiz planı taslak olarak hazır; gönderilmedi. Kurumsal form, saklama süresi, yetkili listesi
yer tutucu. Kaynak metinleri (3 DOI) otomatik erişimle okunamadı, EF1 garantisi ilan edilmedi.

## 5. Yapılamayan / eksik
- Python analiz betiği yazılmadı (kapsam dışı bırakıldı, plan hazır değil).
- Literatür doğrulaması elle yapılmalı.
- `docs/` yerelde `.git/info/exclude` ile gizli; `*.csv` `.gitignore`'da. Hiçbir şey commit/push edilmedi.

## 6. Sonraki adımlar
Danışman yanıtları → onaylı varsayımlara göre simülasyonu güncelle → OSF ön kaydı → nihai 1000 tekrar çalışması
(yalnızca ondan sonra) → analiz betiği.
