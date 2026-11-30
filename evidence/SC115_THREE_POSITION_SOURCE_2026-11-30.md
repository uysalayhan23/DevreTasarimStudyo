# SC115 — Ara vaviyen ile üç noktadan kontrol: kaynak pedagojisi ve metadata

Tarih: 2026-11-30. Başlangıç uzak `main`: `457486723021948619733b71d97c3c0b5a445f56`.

## Kanonik kaynak, iki doğrulanmış kusur ve metadata

`installation-systems-src-04` sanal devresindeki beş cihaz: `g1/supply-1p/G1`, `s1/wall-vavien/S1`, `sx/wall-intermediate/S2`, `s2/wall-vavien/S3`, `h/ceiling-light/H1`. Yedi terminal bağlantısı: `g1/L→s1/11`, `s1/12→sx/1`, `s1/14→sx/3`, `sx/2→s2/12`, `sx/4→s2/14`, `s2/11→h/X1`, `h/X2→g1/N`.

Kanonik açıklamada **7** özgün pedagojik adım vardır: iki uç vaviyen ile bir ara çapraz anahtarın uçları, düz/çapraz geçiş ve üç ayrı noktadan H1 kontrolü. Son `tutorial-installation-first10-specific.js` katmanı bunların tamamını **“Aydınlatma anahtarı hangi görevi yapar?”** başlıklı **3 genel adıma** indirip konuya özgü açıklama ve soruyu siliyordu. Negatif cihaz/ref/terminal/rehber adımı koruması da yoktu. Ayrıca önceden `pedagogyReview.componentIds`, gerçek projede olan `wall-intermediate` ara vaviyenini listesinde taşımıyordu.

Test-first: iki yeni kaynak/negatif testinde **FAIL**, sekiz durumlu native testte **PASS**. Son yükleme katmanında bütün kanonik cihaz ve terminal çiftleri doğrulanarak özgün pedagojik içerik korunur, sahte topoloji fail-closed reddedilir. Ara vaviyenin düz/çapraz geçişine özgü `tutorial-installation-source-batch-s.js` quizi kaynakla tutarlı biçimde geri getirildi. Metadata gerçek beş cihaz türüyle eşitlendi.

## Native güvenlik sınırı

Native sekiz giriş durumu (`S1,S2 ara,S3`) için 000→H1 ON, 001→OFF, 010→OFF, 011→ON, 100→OFF, 101→ON, 110→ON, 111→OFF; tümü kararlı, kısa devresiz ve blokajsız. Bu sekizli native kontrolün bir bölümü önceki MQ07 testlerinde de vardı; yeni test ayrıca son öğretici katmanı çalıştıktan sonraki davranışı korur. Gerçek 230 VAC güç/koruma, PE ve ölçüm doğrulanmış değildir.

SC112–SC114 ortak JS kaynak SHA kayıtları güncellendi; SC116–SC121 genel kartları ve Golden değiştirilmedi. SC115 **REVIEW**, Windows/Edge görsel, kayıt-yeniden açma, bağımsız pedagojik ve fiziksel kabul **NOT_RUN**. SC331 K1 A1/A2 geri bağlandığında START'sız motor çalışma riski **REVIEW/BLOCKED** kalır.

## Test-first / regresyon

SC115'te önce **2 FAIL / 1 PASS**, onarım sonrası **3/3 PASS**. SC112–SC115 ile ortak son-katman hedefli paket **13/13 PASS**.

- Temiz başlangıç `main`: **5.151 test / 4.870 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.154 test / 4.873 PASS / 280 FAIL / 1 SKIP**.
- `not ok` isimleri karşılaştırıldı: **0 yeni FAIL adı**; 280 tarihsel FAIL onarılmış sayılmaz.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
