# SC126 — Röle ile motor yönü değiştirme: sanal kaynak ve sınır kanıtı

Tarih: 2026-11-30. Ders: `electronic-switching-src-03` / “Röle ile motor yönü değiştirme”. Başlangıç canlı uzak `main`: `218ea0639666842843e75b366fc9c1361b2181fe`. Karar: **REVIEW**; Windows/Edge, fiziksel ve bağımsız kabul yapılmadan COMPLETE değildir.

## Orijinal, değiştirilmeyen kaynak

`dist/tutorial-pedagogy.js` gerçek kanonik altı elemanı kurar: `g1/arduino-bench-supply/G1` sanal **24 VDC** (bu dersin kaynağında akım limiti alanı tanımlı değildir), `sw/push-no/S1`, `k1/coil-relay/K1`, `ka/contact-both/K1`, `kb/contact-both/K1`, `m1/motor-dc/M1`. Her iki değiştirici kontaktaki `11=COM`, `21=NC`, `13=NO` uçları gerçek katalog modellerinden alınmıştır. Projede **9 kablo, 9 rehber bağlantı, 6 malzeme ve 6 özgün başlangıç adımı** bulunur.

| Sıra | Tam gerçek terminal güzergâhı | Rol |
| --- | --- | --- |
| 1 | `G1/P → S1/13` | +24V |
| 2 | `S1/14 → K1/A1` | CONTROL |
| 3 | `K1/A2 → G1/M` | 0V |
| 4 | `G1/P → K1A/21` | +24V |
| 5 | `G1/P → K1B/13` | +24V |
| 6 | `G1/M → K1A/13` | 0V |
| 7 | `G1/M → K1B/21` | 0V |
| 8 | `K1A/11 → M1/+` | CONTROL |
| 9 | `K1B/11 → M1/−` | CONTROL |

**Kanıtlanan pedagojik kusurlar:** Son öğretim katmanındaki genel röle quizi, motor polaritesini ve K1A/K1B kontak seçimlerini ölçmüyordu; `pedagogyReview.componentIds` gerçek S1 `push-no` türünü atlıyordu. Ayrıca gerçek kaynağa uygulanmış 15 ayrı bozuk K1 tag/terminal/rol/sahte fiziksel kabul müdahalesi korunmadan geçiyordu, üstelik `nonWorkingDiagramWarning=false` kalıyordu.

**Test-first onarım:** Yalnız `dist/tutorial-next50-guidance.js` içindeki tam yazarlı SC126 dersine özgü kapı eklenir. Bileşen `id/typeId/ref`, 24 V kaynak, dokuz kablonun iki ucu ve rolü, dokuz rehber adımı, malzemeler, özgün altı pedagojik adım, güvenliğin temel kaynak metni ve tüm fiziksel/native/Windows kabul sınırları *fail-closed* korunur. Değişen alanlar yalnız gerçeğe özgü S1 OFF→ON→OFF sınavı, gerçek altı elemanı içeren `componentIds`, açık STOP-değildir uyarısı ve `false` kalan pedagojik kabul bayraklarıdır. Kaynak topolojisi ve özgün 6 öğretim adımı **değiştirilmez**. Çıplak 50-ders taslağına uygulanan genel rehberin bağımsız testi korunur. Çevrimdışı tarayıcı katmanı cache anahtarı yenilenir; SC122, SC123 ve SC126 paylaşılan rehber dosyasının SHA değeri ilerleme defterinde birlikte güncellenir.

## Kayıtlı RED → GREEN ve gerçek Native çözüm

Yeni test dosyası: `tests/tutorial-sc126-motor-reversal-source-preservation.test.cjs`.

- **RED**: 3 test, **1 PASS / 2 FAIL**; sınav/bileşen envanteri ve bozuk kaynak reddi gerçek kusur olarak başarısızdı, Native deneyi geçti.
- **GREEN**: 3/3 PASS; **43 topoloji/terminal/kaynak/öğretim/uydurma kabul negatif müdahalesi** reddedildi. Bir başka bağımsız incelemede mevcut final katmanının 15/15 olumsuz girişi daha önce fail-open kabul ettiği doğrulandı.
- **Native.solve** özgün sanal proje: S1 OFF / ON / OFF dizisinde K1 bobini OFF / ON / OFF, M1 `spin=+1 / −1 / +1`; motor **üç durumda da enerjili** kalır. Bobin kontrol kablosu kopuksa ON komutu yön değiştirmez; motor ortak kolu koparsa motor çalışmaz; farklı K1/K2 röle etiketi yön değiştirme işlevini bozar. Dokuz kablo ayrı ayrı açılarak iki S1 durumunda da denetlendi. Model stabil, engellenme/kısa devre/oscillation yok. Gerçek motorun güvenli yön değiştirmesi bu verilerden çıkmaz.
- `node scripts/check.cjs` **PASS**: 985 sözdizimi dosyası, 132 yerel bağımlılık, 738 katalog tanımı, 75 korumalı proje.
- `node scripts/lesson-acceptance-gate.cjs` **PASS**: 0 bağımsız COMPLETE, 77/1686 tarihsel, 50 ilerleme kaydı.
- Hedefli komşu regresyon (SC122/123/124/125/126 + MQ-07 Native + 50-ders katmanı): **21 test / 19 PASS / 2 tarihsel FAIL**, yeni SC126 ve SC122–125 testlerinin tümü PASS. İki eski MQ-07/MQ-12 FAIL adı SC125 bazında da aynıdır.
- Önceki SC125 tam baz `../sc125_final.tap`: **5.184 test / 4.903 PASS / 280 tarihsel FAIL / 1 SKIP**. İlk SC126 koşusunda iki yeni dosya henüz Git tarafından izlenmediği için `package.py --list` JSON önüne “izlenmeyen dosyalar” uyarısı koydu ve **3 WP-019 paketleme testi geçici FAIL** oldu (5.187 / 4.903 PASS / 283 FAIL / 1 SKIP). `git add` ile beş teslim dosyası izlenir yapıldı; WP-019 **3/3 PASS**, paketleme kaynak kodu değiştirilmedi.
- İkinci, indeksli, gerçek tam regresyon `../sc126_final_staged.tap`: **5.187 test / 4.906 PASS / 280 tarihsel FAIL / 1 SKIP**. Test sıralı adları birebir küme karşılaştırmasında SC125 bazına göre **0 yeni FAIL adı / 0 eksilen tarihsel FAIL adı**. Tam test komutunun exit kodu 280 tarihsel FAIL sebebiyle sıfır değildir; tüm testler PASS iddia edilmez.

## Sınır ve teslim

**S1'i bırakmak STOP değildir:** S1 enerjisizken iki NC kontağı motoru ileri çalıştırır; basılması iki NO seçerek ideal polariteyi anında ters çevirir. Gerçek rölenin kontak geçiş boşluğu, eşzamanlılığı, motor inersisi/akım darbesi, frenleme, kilitleme, kontaktör seçimi, koruma ve E-STOP işlevi burada üretilmez/doğrulanmaz. Windows/Edge çizim, terminal erişimi, kaydet-yeniden açma, ürün/üretici, gerçek elektriksel ve bağımsız pedagojik kabul **NOT_RUN**; lesson REVIEW.

**SC331 K1 ayrı açık risk:** Fiziksel K1 A1/A2 kontrol kablosu yeniden bağlandığında PLC Q hâlâ aktifse motor yeni START olmadan çalışabilir; SC126 sanal motor dönüşü bunu kapatmaz. SC331 K1 3000 ms normal STOP ve Siemens 3RH2911 NC21/22 kayıtları korunur; fiziksel emniyet kabulü yapılmaz.

Saatlik otomasyon her saat 26. dakikada çalışır; bu turun başında uzak HEAD doğrulandı ve saatlik okuma-only iş tamamlandı. Teslim yalnız taze beklenen `main` HEAD üzerinden `[skip ci]` ve `force:false` fast-forward ile yapılır. Golden'a ve GitHub Actions'a dokunulmaz.
