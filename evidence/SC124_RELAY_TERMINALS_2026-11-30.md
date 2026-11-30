# SC124 — K1 röle uçlarının bulunması: gerçek kaynak ve native kabul sınırı

Tarih 2026-11-30. Ders `electronic-switching-src-01`. Başlangıç canlı `main`: `d34010eb204f124001f9ab9d82cb16916a735f04`. Karar: **REVIEW / COMPLETE değil**.

## Kaynak, sıralama ve onarılan kusurlar

- Gerçek kaynakta **7 cihaz**: `G1` 24 VDC ayarlı sanal güç kaynağı, `S1` 13–14 NO buton, `K1` A1/A2 röle bobini, `K1` 13–14 yardımcı NO, `K1` 21–22 yardımcı NC, yeşil `H1` ve kırmızı `H2` lamba. **9 kablo, 9 rehber bağlantı ve 5 özgün öğretim adımı**.
- Doğru kablolar/roller: `g1/P>b/13 CONTROL`, `b/14>k/A1 CONTROL`, `k/A2>g1/M 0V`, `g1/P>q/13 CONTROL`, `q/14>h/X1 CONTROL`, `h/X2>g1/M 0V`, `g1/P>nc/21 +24V`, `nc/22>h2/X1 SIGNAL`, `h2/X2>g1/M 0V`.
- **Gerçek yükleme sırası:** kanonik `QA.curriculum()` pedagojik MQ07 kaynağı → `tutorial-switching-relay-source-batch-u.js` → `tutorial-next50-guidance.js`. Tek başına `QA.curriculum()` eski genel quiz/boş güvenlik gösterir ama **kullanıcıya giden son katmanda doğru K1 A1/A2 quiz ve sanal 24 VDC uyarısı zaten vardı**. Bu ikisi yazılım kusuru diye sayılmadı veya gereksiz değiştirilmedi.
- Kanıtlı pedagojik kusur: son `batch-u` özgün beş ayrıntılı adımı **dört genel adıma indiriyor**, OFF→ON→OFF deneyi, ayrıntılı anlatım/hedef/özet nüanslarını siliyordu. Şimdi kaynaktaki beş adım, tam açıklama, hedef ve özet aynen korunuyor.
- Kanıtlı kaynak koruma kusuru: `batch-u` yalnız cihaz türü/kablo sayısı ve kablo-adım iç eşleşmesine bakıyordu; yanlış ama birlikte değiştirilmiş terminaller, `K1→K2` tag ikamesi, rol/ref değiştirmesi, sahte fiziksel/simülasyon kabulü ve 24→230 V kaynak bozulması geçebiliyordu. Yalnız tam yazarlı SC124'te **erken kabul atlamasından önce** yedi cihazın ID/tür/ref, 24 V/1 A kaynağı, dokuz gerçek terminal çifti/rol, malzemeler, öğretim adımları, junction yokluğu ve kabul sınırları fail-closed doğrulanıyor.
- `pedagogyReview.componentIds` artık kanonik yedi türü, ayrı `contact-no` ve `contact-nc` ile içeriyor; eski hayalî `contact-both` dışlandı. `SC125`, SC122/123 ve SC331 kaynaklarına dokunulmadı. Çevrimdışı tarayıcı önbellek sürümü `tutorial-mode.js` içinde yenilendi.

## Test-first kanıtları

Kalıcı test: `tests/tutorial-sc124-relay-terminal-source-preservation.test.cjs`.

- **RED** (kaynak onarımı öncesi): **3 test / 1 PASS / 2 FAIL** — pedagojik truncation/metadata, yanlış K1 referansı/terminal ve sahte kabul reddedilmiyordu. Native mevcut doğru OFF→ON→OFF PASS idi.
- **GREEN** (onarımdan sonra): **3/3 PASS**; genişletilmiş **23 topoloji, kaynak, malzeme ve sahte kabul negatif vakası**; native OFF→ON→OFF ve bobin/NO/NC hat kopma testleri. Kaynak ve komşu SC125 native testleriyle birlikte hedefli **6/6 PASS**.
- Native gerçek gözlem: S1 bırakılmış → `K1 off/H1 off/H2 on`; basılı → `on/on/off`; yeniden bırakılmış → `off/off/on`. K1 A1 veya dönüş kopukta bobin ve H1 sönük kalır; NO kolu kopukta H1 sönük; NC kolu kopukta H2 sönük. Bu sanal davranış **üreticiyle ölçülmüş mekanik güvenlik** değildir.

Tam regresyon için temiz önceki `main` dosyası `../sc123_final.tap`: **5.178 test / 4.897 PASS / 280 tarihsel FAIL / 1 SKIP**. SC124 `../sc124_final.tap`: **5.181 test / 4.900 PASS / 280 FAIL / 1 SKIP**. `node scripts/run-tests.cjs` tarihsel 280 FAIL nedeniyle çıkış kodu 1 döndürür, sahte tam PASS ilan edilmez. `not ok` test isimleri iki yönde `comm` ile karşılaştırıldı: **yeni FAIL adı 0 / kaybolan tarihsel FAIL adı 0**; +3 test / +3 PASS.

`node scripts/check.cjs`: **PASS**, 983 sözdizimi dosyası, 132 yerel bağımlılık, 738 katalog tanımı, 75 korumalı proje. `node scripts/lesson-acceptance-gate.cjs`: **PASS**, 0 COMPLETE, 77/1686 tarihsel, 48 REVIEW/HOLD kaydı.

Gerçek Windows/Edge çizim/terminal konumu, kayıt-yeniden açma, gerçek 24 VDC bobin/akım/ısı, kontak dayanımı/yapışması, üretici ve bağımsız pedagojik kabul **NOT_RUN**. `LESSON_PROGRESS.json` **REVIEW**, bağımsız COMPLETE **0/1686**, geçmiş sıralı gösterge **77/1686**.

**SC331 ayrı açık tehlike:** K1 A1/A2 kontrol kablosu kesilip geri bağlandığında PLC Q aktif kalırsa motor START olmadan yeniden çalışabilir. SC124 eğitim rölesinin sanal NO/NC başarısı SC331 için güvenlik sertifikası değildir. Siemens 3RH2911 21/22 katalog ve normal 3000 ms STOP korunur; SC331 **BLOCKED/REVIEW**.

Teslim sınırları: canlı uzak `main` expected-HEAD koşullu ileri sarma, `[skip ci]`, `force:false`; Golden, Actions ve saatlik otomasyonun kendi commitleri korunur.
