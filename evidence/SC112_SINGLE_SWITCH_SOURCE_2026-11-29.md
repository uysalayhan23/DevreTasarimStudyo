# SC112 — Adi anahtarlı aydınlatma: kanonik sanal kaynak ve öğretim katmanı

Tarih: 2026-11-29. Başlangıç uzak `main`: `3cba3243132a055fe52945cde6c84ecdf496dcb0`.

## Kanıtlanmış kusur

`installation-systems-src-01` kanonik kaynaktan ve `tutorial-curriculum.js` katmanından sonra `G1/supply-1p`, `Q1/mcb-1p`, `S1/wall-switch`, `H1/ceiling-light` cihazlarını ve dört terminal bağlantısını taşır: `G1/L→Q1/1`, `Q1/2→S1/13`, `S1/14→H1/X1`, `H1/X2→G1/N`. Sanal anahtar/koruma durumu native çözücüyle sınanır. Öğretici içerik beş özgün adımda açık anahtar, kapalı anahtar ve açılmış koruma karşılaştırması yapar; quiz faz, nötr ve PE görevlerini ayırır.

En son `tutorial-installation-first10-specific.js` katmanı bunları genel konut besleme/linye anlatımına ve ilgisiz quiz sorusuna çevirerek beş adımı üç genel adıma indiriyordu. Son katman yanlış cihaz veya terminal ucunu da denetlemiyordu. Test-first pozitif kaynak koruması ve üç sahte-topoloji negatifinde **FAIL** alındı.

## Dar onarım ve güvenlik sınırı

- Yalnız SC112'de dört cihaz kimliği/türü, dört terminal çifti, dört özgün bağlantı adımı, beş özgün öğrenme adımı ve kaynak bağlantı açıklaması katı biçimde denetlenir. Kanonik durumdaysa kaynak pedagojisi/quiz aynen korunur. Sahte topoloji hata verir.
- SC113–SC121 genel katmanı ve diğer dersler değiştirilmedi; üretici/veri dışı fiziksel tesisat modeli veya kablo eklenmedi. Önbellek sürümü yenilendi.
- SC112 **REVIEW** olarak kaydedildi. Native simülasyon gerçek şebeke montajının/korumanın kabulü değildir. Windows/Edge görsel ve bağımsız pedagojik/fiziksel kabul **NOT_RUN**.
- SC331 K1 A1/A2 bağlantısı geri geldiğinde START olmadan motor yeniden çalışma riski **REVIEW/BLOCKED**; hiçbir güvenlik kabulü yükseltilmedi.

## Test-first ve regresyon

İlk iki yeni testte kayıp öğretim adımları ve sahte-topoloji kabulleri kanıtlanan **FAIL**; dar onarım sonrası PASS. Mevcut MQ07 testindeki eski `48` sayısı önceki temel sürümde de `26` olarak **tarihsel FAIL**; bu görev kapsamındaki kusur değildir.

- SC112 yeni kaynak/üç sahte-topoloji negatifi ve native ON/OFF testi: **3/3 PASS**. Önceden var olan SC112–121 koruma testi de PASS.
- Temiz başlangıç `main`: **5.142 test / 4.861 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.145 test / 4.864 PASS / 280 FAIL / 1 SKIP**.
- `not ok` tarihsel başarısızlık adları birebir karşılaştırıldı: **0 yeni FAIL adı**; 280 tarihsel FAIL çözüldü sayılmaz.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
