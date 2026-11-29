# SC111 — Kaçak akım koruma: yanlış malzeme quizi ve ölçülmemiş RCD açması

Tarih: 2026-11-29. Başlangıç uzak `main`: `244ff64727d0903ffcd6365d5e68a4d62c97aada`.

## Kanonik kaynak / iki kanıtlanan kusur

`installation-grounding-src-10` sahnesi: `pg0/supply-1p/G1`, `pg1/rcd-2p/F1`, `pg2/socket-power/X1`, `pg3/ground/PE`. `referenceOnly=true`, **0 kablo, 0 junction, 0 bağlantı adımı**. Gerçek RCD açma akımı/süresi veya PE sürekliliği ölçümü yoktur. Özgün dört adım, RCD'nin faz/dönüş akım farkını algıladığını; aşırı akım korumasıyla aynı şey olmadığını anlatır. Son `tutorial-grounding-first10-specific.js` katmanı bu dört adımı üç genel adıma indiriyordu. Ayrıca özgün quiz `Ampermetre, Dirençli yük` gibi **sahnede bulunmayan** malzemeleri sıralıyordu. Test-first önce pozitif kaynak koruma/quiz ve ledger koşullarında FAIL oldu; yanlış malzeme durumu ayrı testle kanıtlandı.

## Dar onarım ve negatifler

- Orijinal dört adım, hedef ve doğrulanmamış açma süresi/kaçak akım açıklaması yalnız kanonik dört cihaz/ref/malzeme, sıfır kablo ve üç açık fiziksel/Windows/bağımsız kabul kapısında korunur.
- Bu kanonik durumda quiz, faz–nötr akım farkını soran ve RCD'nin aşırı akım koruması/PE sürekliliğinin yerine geçmediğini açıklayan, **kaynak/RCD/priz/toprak sembollerini doğru sayan** sürümle değiştirilir. Gerçek açma süresi veya güvenlik sonucu uydurulmaz.
- Sahte RCD kablosu, RCD/MCB değişimi, başka kaynak/priz/toprak, yanlış ref/malzeme, bağlantı adımı, fiziksel/Windows/bağımsız kabulü PASS sayma, ölçüm uyarısını kaldırma ve quiz sorusunu manipüle etme negatifleri korumayı devralamaz.
- Ortak JS nedeniyle SC102–SC110 kaynak SHA'ları yenilenir. SC111 `REVIEW`, tarihsel sıralı 77, doğrulanmış COMPLETE 0/1686 korunur. Önbellek sürümü yenilenir.
- SC331 K1 A1/A2 geri bağlanınca START olmadan motor çalışma riski fiziksel **REVIEW/BLOCKED** olarak korunur; güvenlik sertifikasyonu verilmez.

Windows/Edge, gerçek RCD diferansiyel akım/açma süresi, bağımsız pedagojik/3D ve fiziksel PE/koruma kabulü **NOT_RUN**.

## Test-first / regresyon

SC111 kaynak, quiz ve ledger koşulları onarım öncesi FAIL. Temiz başlangıç `main` ile son regresyonun başarısız test adları teslimden önce kıyaslanacaktır.

- SC102–SC111 hedefli testler: **157/157 PASS** (SC111 21 yeni test).
- Temiz başlangıç `main`: **5.121 test / 4.840 PASS / 280 FAIL / 1 SKIP**.
- Onarılmış sürüm tam regresyon: **5.142 test / 4.861 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları birebir kıyaslandı: **0 yeni FAIL adı**.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
- 280 tarihsel FAIL kapatılmış sayılmaz; fiziksel RCD açma ve Windows/Edge kabulü verilmedi.
