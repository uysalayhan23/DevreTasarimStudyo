# SC121 — Telefon terminal kutusu: a/b damar eşlemesi, yanlış zil güvenliği onarımı

Tarih: 2026-11-30. Başlangıç uzak `main`: `dcbc4a30a2cf37deb1bfbfc70e68fc5d1d38df45`.

## Kanonik kaynak ve iki doğrulanmış pedagojik kusur

`installation-systems-src-10` üç salt-şema cihazından oluşan **pasif telefon çift yoludur**: `f1/phone-floor-box/KTK`, `a1/phone-apartment-box/DTK`, `t1/telephone/T1`. Tam dört `SIGNAL` bağlantısı: `f1/a→a1/a`, `f1/b→a1/b`, `a1/a→t1/a`, `a1/b→t1/b`; dört kaynak bağlantı adımı, beş özgün öğretim adımı. Kaynak açıklaması santral, hat gerilimi, zil veya konuşma devresi **bulunmadığını** açıklar.

- Son `tutorial-installation-first10-specific.js` katmanı, bu özgün beş adımı üç genel adıma indirerek telefon açıklamasını ve a/b gözlem rehberini siliyor; konu dışı **“Tesisat tesliminde hangisi gereklidir?”** sorusu gösteriyordu. Kaynağın önceki quizi de konuyla ilgisiz faz/nötr/PE genellemesiydi.
- **Daha erken kanonik katmanın gerçek kusuru:** `safety` alanı yanlışlıkla “yalıtılmış 12 VAC zil trafosu” ve zil butonu uyarısı içeriyordu. Bu derste trafo, zil veya elektriksel telefon santrali bulunmuyor.
- Test-first yeni üç test: **2 FAIL / 1 PASS** (özgün açıklama/quiz/güvenlik ve sahte-topoloji reddi FAIL; native pasif model PASS).

## Dar kaynak onarımı ve yanlışlanabilir native sınır

- SC121 son yükleme katmanında üç cihazın kimliği/türü/referansı, dört `SIGNAL` telinin bütün a/b terminal uçları, dört yönlendirilmiş adım, beş özgün adım, malzemeler, kaynağın santral/yokluk açıklaması ve REVIEW kabul sınırı fail-closed doğrulanır.
- Gerçek proje/kablo ve özgün beş adım **değişmedi**. Quiz doğrudan `KTK/a→DTK/a→T1/a` ve `KTK/b→DTK/b→T1/b` ayrımına uyarlandı. Yanlış zil trafosu güvenlik metni, telefon çifti güzergâhının **sanal ve beslemesiz** olduğunu, ölçülmüş hat gerilimi, konuşma, çağrı ve fiziksel hat kabulü bulunmadığını bildiren uyarıyla değiştirildi.
- On negatif kaynak değişikliği (yanlış cihaz/ref, çapraz a/b, ek/fantazi besleme, değişmiş yönlendirilmiş adım, eksik öğrenme adımı, sahte pedagojik/fiziksel kabul) fail-closed reddedilir.
- Native `Simulation.solve` özgün, kopuk ve çaprazlanmış telefon çiftlerinde **stable=true**, **blocked=false**, bileşenler **enerjisiz**. Bunların hepsinde `shortCircuit=false`: salt-şema telefon parçaları için santral/sinyal/arıza fiziği **yoktur**. Native yanlış a/b çaprazı veya kısa bağlantıyı teşhis ediyormuş gibi PASS verilmedi; kaynak kablo uçları ayrı negatif testlerde korunur.

## Güvenlik, kabul ve çok ajanlı süreç

SC121 **REVIEW**: Windows/Edge, kayıt-yeniden açma, gerçek telekom ürün/gerilim, bağımsız pedagojik ve fiziksel kabul **NOT_RUN**. **COMPLETE değil**; 0/1686 tam kabul korunur. SC331 K1 A1/A2 kablo onarımında yeni START olmadan motorun geri çalışabilmesi **REVIEW/BLOCKED** kalır. Golden, Actions ve force-push değişmez.

Altı ajan (kaynak, native, pedagoji, MQ12 negatif, MQ13 süreklilik, test-first yazarı) bağımsız kanıt/negatifleri üretti; üretim kaynağı tek koordinatörden düzeltildi. Saatlik DTS otomasyonu aktiftir, `main` teslimi expected-HEAD/force:false koşuluyla yapılır.

## Test-first / regresyon

- SC121 yeni testler: **2 FAIL / 1 PASS → 3/3 PASS**.
- SC112–SC121 ve komşu kaynak/native koruma: **33/33 PASS**, `--test-concurrency=2`.
- Değişmeyen başlangıç `main`in önceki doğrulanmış temiz regresyonu: **5.169 test / 4.888 PASS / 280 FAIL / 1 SKIP**.
- SC121 sonrası: **5.172 test / 4.891 PASS / 280 FAIL / 1 SKIP**.
- Tam test `not ok` adları kıyası: **0 yeni FAIL, 0 kaybolan FAIL**; tarihsel 280 başarısızlık çözülmüş sayılmaz.
- `node scripts/check.cjs`: **PASS** (980 sözdizimi dosyası, 132 yerel bağımlılık, 738 katalog tanımı, 75 korumalı proje).
- `node scripts/lesson-acceptance-gate.cjs`: **PASS** (`lessons=0`, tarihsel `77/1686`, `records=45`); kanıtsız COMPLETE yok.
