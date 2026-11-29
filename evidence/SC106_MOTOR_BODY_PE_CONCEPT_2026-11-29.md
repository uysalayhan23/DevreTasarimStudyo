# SC106 — Motor gövde PE öğretici kartı, gerçek kaynak ve negatif kabul

Tarih: 2026-11-29. Başlangıç uzak `main`: `e6c2ab2dec6e1c0d08b300d61df13f565fe8b9cd`.

## Kanıtlanan kusur

`installation-grounding-src-05` için kaynak, motor sargı akımı ile koruma iletkeninin farklı görevlerini, gerçek PE sürekliliğinin ölçülmediğini ve izolasyon testinin yapılmadığını dört özgün adımda açıklıyor. Son `tutorial-grounding-first10-specific.js` katmanı bunları üç genel soruya indiriyor, özgün açıklamayı/quiz'i değiştiriyordu. Önce yazılan pozitif koruma testi bu durum karşısında FAIL oldu.

Kanonik kaynakta **gerçek motor yoktur**: yalnız `pg0/tutorial-conductor-cable/X1` ve `pg1/terminal-2/X2`; `referenceOnly=true`, **0 kablo, 0 junction, 0 kablo çizim adımı**. Bu iki sembol gerçek motor gövde topraklaması veya elektriksel emniyet ispatı değildir.

## Onarım ve negatif koruma

- Dört kaynak adımı, motor PE/izolasyon ve ölçüm sınırlamaları, özgün quiz yalnız **tam eşleşen** referans ürünleri/malzeme, 0 bağlantı ve üç açık fiziksel/görsel/bağımsız kabul kapısında korunur.
- Sahte motor, sahte PE kablosu, cihaz/kimlik/ref değişikliği, kayıp klemens, yanlış malzeme, sahte bağlantı adımı, kabul bayrağı yükseltmesi, ölçüm uyarısının veya kaynak quiz yanıtının bozulması özgün korunmuş anlatımı devralamaz.
- Aynı ortak betiğe bağlı SC102–SC105 defter blob SHA'ları yeni sürümle eşlenir. SC106 `REVIEW`, `verifiedCompleteCount=0`, tarihsel sıralı 77 korunur.
- `tutorial-mode.js` kaynak önbellek işareti yenilenir. SC331 kodu ve açık K1 A1/A2 bağlantı geri geldiğinde START'sız motor çalışma riski aynen korunur.

Gerçek Siemens/Windows/Edge donanım/görsel, bağımsız pedagojik/3D ve fiziksel süreklilik/izolasyon kabulü **NOT_RUN**. Sanal kart, gerçek motor koruma garantisi değildir.

## Test-first / regresyon kaydı

Onarım öncesi SC106 koruma ve ledger testleri FAIL, negatifler başlangıçta genel düşüşe gidiyordu. Başlangıç `main` ile onarılmış ağaç tam test çıktıları karşılaştırıldıktan sonra sayılar kesinleştirilecektir.

- SC102–SC106 hedefli testler: **62/62 PASS**.
- Temiz başlangıç `main`: **5.030 test / 4.749 PASS / 280 FAIL / 1 SKIP**.
- Onarılmış sürüm: **5.047 test / 4.766 PASS / 280 FAIL / 1 SKIP**.
- `not ok` test adlarının kümeleri karşılaştırıldı: **0 yeni FAIL adı**.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
- Önceki 280 tarihsel FAIL düzeltilmiş sayılmaz, Windows/Edge ve fiziksel motor koruma kabulü açılmaz.
