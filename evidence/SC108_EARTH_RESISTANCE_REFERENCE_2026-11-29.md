# SC108 — Topraklama direnci ölçer: ölçülemeyen Ω, gerçek kaynak ve negatif kabul

Tarih: 2026-11-29. Uzak `main` başlangıcı `9a93e795d2796390ac7c0f13375808a1c566372b`.

## Kaynaktaki kusur

`installation-grounding-src-07` özgün dört adımda iki referans malzemesini tanıtır: `pg0/tutorial-earth-tester/X1` ve `pg1/ground/X2`. `referenceOnly=true`, **0 kablo, 0 junction, 0 bağlantı adımı**. Kaynakta ölçerin kullanılabilir terminalleri, topraklama direnci ölçüm çözümü ve gerçek Ω sonucu **bulunmaz**. Dört adımlı özgün uyarı, son `tutorial-grounding-first10-specific.js` katmanında genel üç adıma çevriliyor, gerçek Ω ölçülmedi açıklaması ile özgün quiz değişiyordu. Önce yazılan pozitif koruma testi FAIL oldu.

## Dar onarım ve güvenlik reddi

- Özgün adımlar, açıklama, öğrenim hedefi ve quiz yalnız tam iki katalog referansı, eşleşen malzemeler, sıfır bağlantı ve üç açık kabul kapısı ile korunur.
- Sahte ölçer terminalleri/kablo, farklı tester/zemin/N, yanlış kimlik/ref/malzeme, sahte çizim adımı, fiziksel/Windows/bağımsız kabulü PASS sayma, varsayılan Ω değeri veya quiz güvenliği uydurma negatifleri eski korunan anlatımı devralamaz.
- Ortak JS değişikliği nedeniyle SC102–SC107 kaynak SHA'ları yenilenir; SC108 `REVIEW`, `verifiedCompleteCount=0` ve tarihsel 77 korunur. Önbellek sürümü yükseltilir.
- SC331 K1 A1/A2 kesilip geri bağlanınca START olmadan motor çalışma riski aynen açık tutulur; kod veya fiziksel sertifikasyon sonucu değiştirilmez.

Windows/Edge, gerçek ölçüm terminal/zemin/elektrot, 3D görsel, bağımsız pedagojik ve fiziksel koruma kabulü **NOT_RUN**. Sanal karttan Ω veya saha güvenliği sonucu çıkarılamaz.

## Test-first / regresyon

Pozitif kaynak koruması ve ledger testleri onarım öncesinde FAIL. Güncel `main` tam regresyonunun korunmuş logu kullanılarak yeni başarısızlık test adları ayrıca karşılaştırılır; kesin sayılar teslimden önce yazılır.

- SC102–SC108 hedefli testler: **98/98 PASS** (SC108 18 yeni test).
- Başlangıç `main` sağlam regresyonu: **5.065 test / 4.784 PASS / 280 FAIL / 1 SKIP**.
- Onarılmış kaynak tam regresyonu: **5.083 test / 4.802 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları isim bazında karşılaştırıldı: **0 yeni FAIL adı**.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
- 280 tarihsel başarısızlık düzeltilmiş sayılmaz; gerçek Ω veya fiziksel koruma kabulü verilmez.
