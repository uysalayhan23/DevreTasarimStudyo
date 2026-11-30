# SC116 — Bir butonlu zil: yalıtılmış sanal sekonder ve öğretim katmanı

Tarih: 2026-11-30. Başlangıç uzak `main`: `06c55b2fac5587fb2e2f3c7a02bfddf5c50b65e8`.

## Kanonik kaynak ve test-first kusur

`installation-systems-src-05` kanonik sanal dersinde üç cihaz var: `tr/bell-transformer/TR1`, `b0/bell-push/B1`, `z/bell-electronic/Z1`. Yalnız **üç sekonder bağlantı** bulunur: `TR1/S1→B1/13`, `B1/14→Z1/1`, `Z1/2→TR1/S2`. 12 V AC **sanal yalıtılmış** zil trafosunun öğrenci tarafından kablolanabilecek primer şebeke ucu bulunmaz. Kanonik beş adım yalıtım, NO 13–14 butonu, basma/bırakma ve trafonun devreden çıkması koşullarını öğretir.

Son `tutorial-installation-first10-specific.js` katmanı bu beş özgün adımı konu dışı **“Priz tesisatında hangi kontrol önemlidir?”** genel quiz/üç adımla değiştiriyordu; yanlış şebeke kaynağı, sekonder terminal veya güvensiz uyarının kabulünü de denetlemiyordu. Test-first pedagojik koruma ve sahte cihaz/terminal/step negatiflerinde **2 FAIL**, native davranış testinde **1 PASS** elde edildi.

## Dar onarım ve güvenlik sınırı

- Yalnız SC116 için kanonik cihaz id/tür/ref, üç yönlü terminal-kablo, üç yönlendirilmiş kaynak adımı, beş özgün öğrenme adımı, açıklamanın alçak gerilim sınırı ve güvenlik uyarısı kontrol edilir. Yanlış veri varsa fail-closed hata verir. Kaynak anlatımı ve sanal sekonder aynen korunur.
- Kaynaktaki `tutorial-installation-source-batch-s.js` tek butonlu zili ölçen **“Tek butona basınca hangi yol kapanır?”** sorusu ve doğru 12 V sekonder cevabı geri getirildi. 230 VAC şebeke, PE veya üretici fiziksel trafo yetenekleri uydurulmaz.
- Native dört koşul: (`transformerEnabled`,`B1.state`) `true/false`→zil OFF, `true/true`→ON, `false/false`→OFF, `false/true`→OFF. Doğru trafo kontrolü `transformerEnabled` alanıdır (`state` değil); her durum kararlı, kısa devresiz ve blokajsız. Gerçek 230 VAC primer tesisatı modellenmez.
- SC112–SC115 ortak kaynak SHA ledger kayıtları güncellendi, SC117–SC121 genel kartları/Golden değiştirilmedi. SC116 **REVIEW**, Windows/Edge ve bağımsız pedagojik/fiziksel/üretici kabul **NOT_RUN**. SC331 K1 A1/A2 yeniden bağlantı riski **REVIEW/BLOCKED**.

## Test-first / regresyon

Yeni üç testte onarım öncesi **2 FAIL / 1 PASS**, onarım sonrası **3/3 PASS**. SC112–SC116 ve ortak son-katman hedefli paket **16/16 PASS**.

- Temiz başlangıç `main`: **5.154 test / 4.873 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.157 test / 4.876 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları birebir karşılaştırıldı: **0 yeni FAIL adı**; 280 tarihsel FAIL çözülmüş sayılmaz.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
