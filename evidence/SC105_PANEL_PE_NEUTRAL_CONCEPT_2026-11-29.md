# SC105 — Dağıtım panosu PE/N ayrımı, kaynak ve negatif pedagojik kabul

Tarih: 2026-11-29. Aktif kaynak: `main`, başlangıç `31ac844248ec20cc74b2ab76f22b55214c7cf849`.

## Kanıtlanan kusur ve sınır

`installation-grounding-src-04` özgün kaynak dört adımda gerçek kablolu laboratuvar ağı olmadığını, PE ile N'nin ayrı görevlerini ve ölçüm/simülasyon kabulünün bulunmadığını söyler. `tutorial-grounding-first10-specific.js` son katmanı bu dört adımı üç genel adıma indiriyor; özgün PE/N açıklamasını ve referans quizini değiştiriyordu. Önce yazılan SC105 pozitif test bu uyuşmazlıkta FAIL oldu.

Katalogdaki dört sembol: `pg0/supply-3p`, `pg1/mcb-3p`, `pg2/bar-pe`, `pg3/ground`. `referenceOnly=true`, **0 kablo, 0 junction, 0 öğretici bağlantı adımı**. Devrede N barası bulunmaz; gerçek pano bağlantısı, PE sürekliliği, dokunma gerilimi, topraklama direnci veya koruma koordinasyonu doğrulanmış değildir.

## Dar onarım ve kalıcı negatifler

- Yalnız doğrulanmış referans cihaz kimlikleri, eşleşen malzeme, sıfır kablo/bağlantı, özgün açıklama/quiz ve `REVIEW` fiziksel, Windows ve bağımsız kabul kapıları korunuyorsa dört adımlı kaynak pedagojisi son katmanda değiştirilmez.
- Sahte kablo, PE barasını N ile değiştirme, başka cihaz kimliği, eksik toprak, yanlış malzeme, sahte öğretici bağlantı, üç kabul bayrağından herhangi birini PASS yapma, kaynak açıklamasını, sıfır-kablo uyarısını veya quiz yanıtını değiştirme negatifleri eski korunmuş kaynak anlatımını devralamaz.
- Önceki SC102/SC103/SC104 kaynak katmanı SHA'ları yeni blob SHA'ya taşınır; SC105 `REVIEW` defterine eklenir. `verifiedCompleteCount=0`, tarihsel 77 korunur.
- `tutorial-mode.js` cache sürümü SC105 revizyonuna yükseltilir. Golden, GitHub Actions ve SC331 mantığı değiştirilmez.

## Açık risk

SC331'de K1'in A1/A2 kablosu kesilip geri bağlanırsa PLC çıkışı açık kalabileceğinden yeni START olmadan motor çalışabilir. Bu risk **REVIEW/BLOCKED** kalır; sanal test fiziksel güvenlik sertifikası değildir. SC105 için Windows/Edge, bağımsız pedagojik/3D ve fiziksel saha kabulü **NOT_RUN**; dolayısıyla COMPLETE verilmez.

## Test kaydı

Test-first: `tests/tutorial-sc105-panel-pe-neutral-concept.test.cjs` pozitif kaynak korunumu ve ledger koşulları onarım öncesinde FAIL. Tam regresyonun temiz `main` isim-bazlı başarısızlık tabanı ayrı worktree'de alınır; son sonuç teslimden önce bu belgeye eklenir.

- SC102–SC105 hedefli çapraz doğrulama: **45/45 PASS**.
- Temiz başlangıç `main`: **5.015 test / 4.734 PASS / 280 FAIL / 1 SKIP**.
- Onarılmış kaynak: **5.030 test / 4.749 PASS / 280 FAIL / 1 SKIP**.
- Tarihsel 280 `not ok` test adının iki logda birebir karşılaştırılması: **0 yeni FAIL adı**.
- `node scripts/check.cjs`: PASS. `node scripts/lesson-acceptance-gate.cjs`: PASS, `lessons=0`, `historical=77/1686`.
- Mevcut 280 tarihsel başarısızlık giderilmiş sayılmaz; Windows/Edge veya Siemens fiziksel onayı verilmez.
