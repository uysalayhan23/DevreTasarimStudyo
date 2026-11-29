# SC109 — Yalıtkanlık direnci, gerçek test gerilimi/MΩ yokluğu ve negatif kabul

Tarih: 2026-11-29. Başlangıç uzak `main`: `89532cedce03e8b015269a1e351a609a20bbbb8f`.

## Doğrulanan kaynak ve pedagojik kusur

`installation-grounding-src-08` özgün kaynakta `pg0/tutorial-insulation-tester/X1`, `pg1/terminal-2/X2`, `pg2/ground/X3` referansları vardır. `referenceOnly=true`, **0 kablo, 0 junction ve 0 bağlantı adımı**. Megohmmetre görselindeki L/E işaretleri fiziksel enerjilenmiş bir bağlantı değildir: gerçek test gerilimi, kablo ve doğrulanmış MΩ ölçüm modeli **yoktur**. Özgün dört adım bu sınırı açıkça söyler. Son `tutorial-grounding-first10-specific.js` katmanı dört adımı genel üç adıma indiriyor, özgün MΩ uyarısını ve quiz'i değiştiriyordu. Test-first pozitif kaynak koruması ve defter kontrolü FAIL oldu.

## Onarım ve negatifler

- Özgün adım, açıklama, hedef ve quiz yalnız tam ürün/ref/malzeme kimliği, sıfır kablo/junction/öğretici bağlantı ve fiziksel/Windows/bağımsız kabulün açık kaldığı durumda korunur.
- Sahte ölçüm uçları, değiştirilmiş megohmmetre/klemens/gövde, yanlış ref/malzeme, ek bağlantı, varsayılan test gerilimi veya MΩ sonucu, kabul bayrağı yükseltmesi ve quiz yanıtı bozma testleri korumayı reddeder.
- Ortak JS nedeniyle SC102–SC108 kaynak SHA kayıtları yeni blob ile yenilenir. SC109 `REVIEW`; tarihsel sıralı 77, doğrulanmış 0/1686 korunur. Tutorial-mode önbellek sürümü yükseltilir.
- SC331 K1 A1/A2 kablosu kesilip geri bağlandığında START olmadan motor çalışma açık riski ve ilgili kaynak/testler değiştirilmez.

Windows/Edge, 3D, bağımsız pedagojik ve gerçek yüksek-gerilim izolasyon testi **NOT_RUN**. Simülasyonda MΩ/elektriksel güvenlik sonucu iddia edilmez.

## Test-first ve tam regresyon

Önce SC109 pozitif ve ledger testi FAIL; onarım sonrasında hedefli ve tam testler, önceki `main` sağlam isim-bazlı regresyon loguna göre doğrulanır. Kesin sayılar teslimden önce eklenir.

- SC102–SC109 hedefli testler: **117/117 PASS** (SC109 19 yeni test).
- Başlangıç `main` tam regresyonu: **5.083 test / 4.802 PASS / 280 FAIL / 1 SKIP**.
- Onarılmış sürüm tam regresyonu: **5.102 test / 4.821 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları kıyaslandı: **0 yeni FAIL adı**.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
- 280 tarihsel FAIL düzeltilmiş sayılmaz. Gerçek yüksek gerilim testi, MΩ veya fiziksel koruma sonucu iddia edilmez.
