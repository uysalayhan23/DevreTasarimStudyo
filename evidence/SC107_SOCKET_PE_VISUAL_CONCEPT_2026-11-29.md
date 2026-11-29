# SC107 — Prizde L/N/PE kavramı, test-first koruma ve negatif kabul

Tarih: 2026-11-29. Başlangıç uzak `main`: `11fcd02aface4a532fda985b57874a3af3121f17`.

## Gerçek kaynak ve kanıtlanan kusur

`installation-grounding-src-06` özgün dört adımda L, N ve PE işlevlerini ayırt etmeyi; görünüş/renkle süreklilik, kutuplama veya koruma doğrulanamayacağını ve ölçüm kanıtı bulunmadığını öğretiyor. `tutorial-grounding-first10-specific.js` son katmanı dört adımı üç genel soruya düşürüyor, özgün açıklama/quiz ve somut ölçüm eksikliği uyarısını değiştiriyordu. Test-first pozitif koruma testi bu durum karşısında FAIL oldu.

Kanonik kaynak: `pg0/socket-power/X1`, `pg1/terminal-pe/X2`, `pg2/ground/X3`. `referenceOnly=true`, **0 kablo, 0 junction, 0 bağlantı adımı**. PE bağlantısı görselde bulunabilir ancak gerçek priz güvenliği, kutuplama, süreklilik, topraklama direnci veya koruma açması doğrulanmış değildir.

## Dar onarım ve kalıcı negatifler

- Dört özgün adım, L/N/PE kavram açıklaması ve quiz, ancak tam cihaz kimlikleri/ref'leri/malzemeleri, sıfır bağlantı ve üç başarısız fiziksel/Windows/bağımsız kabul bayrağında korunur.
- Sahte PE kablosu, priz/PE klemens değiştirme, yanlış N klemensi, referans/malzeme kimliği değişikliği, eksik toprak, sahte bağlantı adımı, üç kabul bayrağının herhangi birini geçme, görünüş/ölçüm uyarısını veya quiz yanıtını bozma orijinal anlatımı devralamaz.
- Ortak betiğe bağlı SC102–SC106 defter SHA'ları yeni blob ile eşlenir. SC107 `REVIEW`; `verifiedCompleteCount=0`, tarihsel 77 korunur.
- `tutorial-mode.js` cache işareti yükseltilir. SC331 K1 A1/A2 geri bağlamada START olmadan motor çalışma açık riski ve testler değiştirilmez.

Windows/Edge, gerçek priz ölçümü, bağımsız pedagojik/3D ve fiziksel koruma testi **NOT_RUN**; bu sanal referans koruma garantisi değildir.

## Test-first ve regresyon

SC107 özgün içerik koruması ve ledger testleri düzeltme öncesinde FAIL. Başlangıç ve onarılmış tam regresyon isim-bazlı karşılaştırmaları, teslimden önce aşağıda kesinleştirilecektir.

- SC102–SC107 hedefli testler: **80/80 PASS** (SC107 18 yeni test).
- Sağlam başlangıç `main` regresyon logu: **5.047 test / 4.766 PASS / 280 FAIL / 1 SKIP**.
- Onarılmış sürüm tek başına yeniden çalıştırıldı: **5.065 test / 4.784 PASS / 280 FAIL / 1 SKIP**.
- `not ok` test adları kümeleri karşılaştırıldı: **0 yeni FAIL adı**.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
- İlk paralel regresyon denemeleri bellek baskısıyla `SIGKILL` gördüğünden kabul edilmedi; son hedefli ve tam regresyon sıralı çalıştırıldı.
- 280 tarihsel hata onarılmış sayılmaz; fiziksel priz ve Windows/Edge kabulü verilmez.
