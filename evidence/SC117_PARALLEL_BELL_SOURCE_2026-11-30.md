# SC117 — İki/üç butonlu zil: paralel çağrı kollarının pedagojik korunması

Tarih: 2026-11-30. Başlangıç uzak `main`: `b3ad39f16d5277f18c3aef4e649c2b9ee6de9584`.

## Kanonik kaynak ve test-first kusur

`installation-systems-src-06` sanal devresinde beş cihaz vardır: `tr/bell-transformer/TR1`, `b0/bell-push/B1`, `b1/bell-push/B2`, `b2/bell-push/B3`, `z/bell-electronic/Z1`. Yalnız yalıtılmış **12 V AC sekonderde** yedi bağlantı: `tr/S1→b0/13`, `b0/14→z/1`, `tr/S1→b1/13`, `b1/14→z/1`, `tr/S1→b2/13`, `b2/14→z/1`, `z/2→tr/S2`. Kaynakta **altı** özgün öğrenme adımı vardır.

Son `tutorial-installation-first10-specific.js` yüklemesi bunları konu dışı **“Vavien düzeninin amacı nedir?”** genel quiz ve üç adımla değiştiriyordu. Kanonik hedef yalnız B1'i tanımladığı için B2/B3'ü yeterince karşılamıyordu; `pedagogyReview.componentIds` de üç buton yerine tek `bell-push` içeriyordu. Test-first özgün pedagojik koruma ve sahte cihaz/terminal/step negatiflerinde **2 FAIL**, native testte **1 PASS** elde edildi.

## Dar onarım ve güvenlik sınırı

- Yalnız SC117 için beş cihazın id/tür/ref değerleri, tam yedi yönlü sekonder bağlantı, yedi yönlendirilmiş kaynak adımı, altı özgün öğrenme adımı ve yalıtılmış 12 V AC güvenlik uyarısı korunur; sahte topoloji fail-closed reddedilir.
- Kaynaktaki `tutorial-installation-source-batch-s.js` üç paralel butona özel hedef ve **“Üç paralel butondan herhangi birine basınca ne olur?”** quizi geri getirildi. `componentIds` beş gerçek cihaz türüyle eşitlendi.
- Native `transformerEnabled=true`: üç butonun 8 kombinasyonundan 000 hariç 7'sinde zil aktif; `transformerEnabled=false`: 8 kombinasyonun tamamında zil devre dışı. **16/16** kararlı, kısa devresiz ve blokajsız. Doğrudan şebeke kaynağıyla değiştirilmiş zilin native engeli `bell-transformer-required` olarak kalır; fiziksel güvenlik sertifikasyonu değildir.
- SC112–SC116 ortak JS kaynak SHA kayıtları güncellendi; SC118–SC121 genel kartları/Golden değiştirilmedi. SC117 **REVIEW**, Windows/Edge, kayıt-yeniden açma, bağımsız pedagojik ve fiziksel/üretici kabul **NOT_RUN**. SC331 K1 A1/A2 START'sız geri çalışma riski **REVIEW/BLOCKED** kalır.

## Test-first / regresyon

Yeni üç testte onarım öncesi **2 FAIL / 1 PASS**, onarım sonrası **3/3 PASS**. SC112–SC117 ve ortak son-katman hedefli paket **19/19 PASS**.

- Temiz başlangıç `main`: **5.157 test / 4.876 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.160 test / 4.879 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları birebir karşılaştırıldı: **0 yeni FAIL adı**; 280 tarihsel FAIL çözülmüş sayılmaz.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
