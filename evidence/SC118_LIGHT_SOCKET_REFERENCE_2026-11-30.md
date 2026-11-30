# SC118 — Aydınlatma/priz tesisatı: kablosuz referans kartının korunması

Tarih: 2026-11-30. Başlangıç uzak `main`: `afd975f59b6b5d8d4aeb33613c8c4b0ea2173127`.

## Kanonik kaynak ve kanıtlanan kusurlar

`installation-systems-src-07` bir **quiz/referans kartıdır**, tamamlanmış tesisat değildir. `referenceOnly:true`, beş cihaz, **sıfır kablo, sıfır junction, sıfır bağlantı adımı**, dört özgün `beginnerSteps` içerir. Kaynak aygıt tür/ID eşleşmesi `pg0/supply-1p`, `pg1/mcb-1p`, `pg2/ceiling-light`, `pg3/socket-power`, `q2/mcb-1p` biçimindedir. Q1 ve Q2 aydınlatma/priz koruması ayrımını kavramsal olarak anlatır; gerçek koruma doğrulamaz.

- Kanonik açıklama ve malzeme amaçları kaynağa **G1**, lambaya **H1**, prize **X1** derken proje sembolleri sırasıyla `X1`, `X3`, `X4` olarak çiziliyordu. Bu üç referans etiketi çelişkiydi.
- Son yüklenen `tutorial-installation-first10-specific.js` katmanı SC118'in dört özgün adımını **üç genel adıma**, Q1/Q2'ye özel sorusunu konu dışı **“Merdiven otomatiği ne sağlar?”** sorusuna ve açıklamasını genel metne dönüştürüyordu. Kaynaktaki **“HİÇ kablo yoktur”** uyarısı kayboluyordu.
- Test-first üç negatif/pozitif testten onarım öncesi **2 FAIL / 1 PASS**: özgün içerik ve etiket beklentisi ile sahte topoloji koruması FAIL; native kablosuz/enerjisiz durum PASS.

## Dar onarım, negatif testler ve sınırlar

Son katmanda SC118 kaynak/kart yapısını cihaz ID/türü/eski ref, malzemeler, dört adım, özgün quiz ve **fiziksel/elektriksel/Windows/bağımsız pedagojik kabul=false** ile fail-closed doğrular. Uygun kartın sadece üç ref etiketi `G1/H1/X1` olarak eşitlenir. Özgün açıklama, quiz, dört adım ve `referenceOnly` korunur. Hatalı ref, yanlış Q2 cihazı, sahte kablo, sahte yönlendirilmiş bağlantı adımı, `referenceOnly:false` veya uydurulmuş `physicalAcceptance:true` **reddedilir**.

Native `Simulation.solve` testinde ne H1 lamba ne X1 priz enerjilenir; gerçek devre, PE sürekliliği, koruma koordinasyonu veya elektriksel işlev kanıtlanmaz. **Hiç kablo eklenmedi**. SC118 **REVIEW** olarak kaydedilir. Gerçek Windows/Edge, kayıt-yeniden açma, bağımsız pedagojik ve fiziksel/üretici/PE kabulü **NOT_RUN**; **COMPLETE değil**. SC331 K1 A1/A2 yeniden bağlantıda START'sız motor çalıştırma riski hâlâ **REVIEW/BLOCKED**. Golden, Actions ve force-push kapsam dışı.

## Test-first / regresyon

- Onarımdan sonra SC118 üç yeni test **3/3 PASS**, SC112–SC118 ile ortak son-katman hedefli paket **22/22 PASS**.
- Temiz başlangıç `main`: **5.160 test / 4.879 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.163 test / 4.882 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adlarının birebir kıyası: **0 yeni FAIL adı, 0 kaybolan FAIL adı**. 280 tarihsel FAIL çözülmüş sayılmaz.
- `node scripts/check.cjs`: **PASS** (977 sözdizimi dosyası, 132 yerel bağımlılık, 738 kütüphane tanımı, 75 korumalı proje).
- `node scripts/lesson-acceptance-gate.cjs`: **PASS**, `lessons=0`, tarihsel `77/1686`; hiçbir ders otomatik COMPLETE ilan edilmedi.
