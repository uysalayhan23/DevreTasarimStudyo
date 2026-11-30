# SC119 — Buat içi bağlantı: faz/nötr ek ayrımının korunması

Tarih: 2026-11-30. Başlangıç uzak `main`: `00b5359bf2eeec57a0790a9a0f9946e9183845f7`.

## Gerçek kaynak ve test-first kusuru

`installation-systems-src-08` dört cihazlı, dört kablolu **çalışan sanal** bir öğretici devredir: `g1/supply-1p/G1`, `j1/building-junction/B1-L`, `j2/building-junction/B1-N`, `h1/ceiling-light/H1`. Faz güzergâhı `g1/L→j1/1`, `j1/2→h1/X1`; nötr güzergâhı `g1/N→j2/3`, `j2/4→h1/X2`. İki ayrı buat ekinin dört bağlantı adımı ve **beş** özgün anlatım adımı vardır. Kaynak açıklaması özellikle **aydınlatma anahtarı ve armatür PE bağlantısının yokluğunu** söyler.

Son `tutorial-installation-first10-specific.js` yüklemesi gerçek G1/B1-L/B1-N/H1 öğretimini, beş adımı ve koruma eksikliği uyarısını silip **üç genel adıma**, **konu dışı bir sigorta/aşırı akım sorusuna** dönüştürüyordu. Bu kurulumda MCB yoktur. Kanonik temel ilke quizi de yalnız genel koruma ilkesini soruyordu; iki ekin yanlış birleştirilmesi tehlikesini değerlendirmiyordu.

Test-first SC119 için üç yeni testte ilk durumda **2 FAIL / 1 PASS**: anlatım/quiz koruması ile koruma kapısı FAIL, mevcut native iki ayrı ekin davranışı PASS.

## Dar onarım, native ve güvenlik sınırı

- SC119'a özel son katman; dört cihaz ID/tür/ref, dört yönlü kablo ucu ve L1/N rollerini, dört rehber bağlantı adımını, malzemeleri, beş kaynak anlatım adımını, PE/anahtar uyarısını ve kabul kapılarını kontrol edip beklenmeyen kaynak değişikliğinde **fail-closed** durur.
- Kaynaktaki beş adım, açıklama, dört kablo, uçlar, elektriksel model ve öğretim hedefi değişmeden korunur. Yalnız quiz iki ayrı ekin neden gerekli olduğuna çevrilir; yanlış ek/terminal/yönlendirilmiş adım, silinmiş pedagojik adım ve uydurulmuş bağımsız kabul reddedilir.
- Native `Simulation.solve`: dört bağlantı mevcutken **H1 ON**; faz kesik veya nötr kesik iken **H1 OFF**; nötr faz ekine bağlanınca **shortCircuit=true**. Simülasyon elektrikli saha testi veya PE süreklilik doğrulaması değildir.
- **Gerçek anahtar ve PE bağlantısı yoktur**. Gerçek Windows/Edge, kayıt-yeniden açma, bağımsız pedagojik ve fiziksel koruma/üretici kabulü **NOT_RUN / REVIEW**; **COMPLETE değil**. SC331 K1 A1/A2 koparıp onarmada yeni START'sız motor yeniden çalışması **REVIEW/BLOCKED**. Golden, Actions ve force-push değiştirilmez.

## Test-first / regresyon

- Yeni SC119 üç test: **2 FAIL / 1 PASS → 3/3 PASS**.
- SC112–SC119, eski son-katman ve buat ek izolasyonu birlikte: **27/27 PASS**.
- Temiz başlangıç `main`: **5.163 test / 4.882 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.166 test / 4.885 PASS / 280 FAIL / 1 SKIP**.
- `not ok` adlarının birebir kıyası: **0 yeni FAIL, 0 kaybolan FAIL**; 280 tarihsel başarısızlık çözülmüş sayılmaz.
- `node scripts/check.cjs`: **PASS** (978 sözdizimi dosyası, 132 yerel bağımlılık, 738 katalog tanımı, 75 korumalı proje).
- `node scripts/lesson-acceptance-gate.cjs`: **PASS** (`lessons=0`, tarihsel `77/1686`, kayıt `43`). Windows/Edge ve fiziksel kabulü yapılmamış dersi COMPLETE saymaz.
