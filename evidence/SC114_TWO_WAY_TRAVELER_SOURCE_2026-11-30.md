# SC114 — İki noktadan vaviyen: gezgin uçlar ve özgün pedagojik içerik

Tarih: 2026-11-30. Başlangıç uzak `main`: `820d27ea059848a816cfd25a17152bc72816b468`.

## Kaynak ve kanıtlanan kusur

`installation-systems-src-03` kanonik sanal devresinde dört cihaz vardır: `g1/supply-1p/G1`, `s1/wall-vavien/S1`, `s2/wall-vavien/S2`, `h/ceiling-light/H1`. Beş yönlü terminal bağlantısı: `g1/L→s1/11`, `s1/12→s2/12`, `s1/14→s2/14`, `s2/11→h/X1`, `h/X2→g1/N`. Kanonik beş öğrenme adımı ortak 11 ve gezgin 12/14 uçlarını, iki konumun birbirine etkisini ve değer uydurmadan çalışma tablosunu açıklıyor.

Son `tutorial-installation-first10-specific.js` yüklemesi bu gerçek iki noktadan kontrolün hedef, açıklama, beş adım ve quizini **“Linye ile sorti arasındaki temel fark nedir?”** başlıklı, konuyla ilgisiz üç genel adıma indiriyordu. Test-first özgün kaynak pedagojisi ve yanlış terminal/cihaz/adım korunması testlerinde **2 FAIL**, native simülasyon testinde **1 PASS** gösterdi.

## Dar onarım ve güvenlik sınırı

- Yalnız SC114 için kanonik dört cihazın id/tür/ref eşleşmesi, beş tam yönlü terminal-kablo ve beş eşleşen yönlendirilmiş adım kontrol edilir. Yanlış cihaz/ref/gezgin terminal/rehber adımı fail-closed hata verir; kanonik durumda beş özgün adım, hedef ve açıklama değiştirilmez.
- `tutorial-installation-source-batch-s.js` içindeki daha önce kaynak-gerekçeli iki gezgin hattı sorusu ve seçenekleri son katmana geri getirildi. Sahte lamba akımı veya fiziksel tesisat uygunluğu eklenmedi.
- Native `S1.state`,`S2.state`: 00→H1 yanık, 10→sönük, 01→sönük, 11→yanık. Dört durumda da solver kararlı, kısa devresiz ve blokajsız. Gerçek 230 VAC tesisat güvenliği simülatörle sertifikalandırılmaz.
- SC112/SC113 aynı ortak JS üzerinden kaynak blob SHA kayıtları güncellendi; SC115–SC121 genel katmanı ve Golden değiştirilmedi; önbellek sürümü yenilendi.
- SC114 **REVIEW**. Windows/Edge, kayıt-yeniden açma görsel testi, bağımsız pedagojik/fiziksel kabul **NOT_RUN**. SC331 K1 A1/A2 START'sız geri çalışma riski **REVIEW/BLOCKED** kalır.

## Test-first / regresyon

Yeni üç test: onarım öncesi **2 FAIL / 1 PASS**; onarım sonrası **3/3 PASS**. SC112–SC114 ve ortak son-katman testleri **10/10 PASS**.

- Temiz başlangıç `main`: **5.148 test / 4.867 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.151 test / 4.870 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları tek tek kıyaslandı: **0 yeni FAIL adı**; 280 tarihsel FAIL çözülmüş sayılmaz.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
