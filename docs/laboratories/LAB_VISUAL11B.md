# VISUAL11-B — Ölçüm kanıtına dayalı transformatör teşhis atölyesi

Temel: kabul edilmiş VISUAL10 A+B / SEC06I3 main 5e727c344fdc97026160918b42ed03d4d2b68aad, tree 4a4c8731aa7b0f46a003bd04da8214bd252e00c7, 1943 kaynak, özgün 840/840 taze kabul (6007/5727/279/1) korunur. VISUAL11-A 1949 kaynak, tree 3be19880ca75ee2a8ed345217e74ef0aea9b0721; doğrulanmış arşiv üzerinden ayrı LAB adayı. Önceki elektriksel model blobları değişmez.

## Altı kontrollü, birbirinden ayrı sanal deney

- Açık primer iletken: gerçek ThreePhase.Workbench içinde L1-U1 iletkeni eksik. 9 iletken; topoloji reddi. Canlı primer/sekonder RMS veya osiloskop izi yok (null, sıfır değil).
- Tüm sekonder sargılarının ters polaritesi: gerçek Yy6; 400 V primer, 40 V sekonder, -180° faz farkı. Aynı RMS büyüklüğü tek başına yeterli değildir.
- Yıldız yerine üçgen sekonder: gerçek Yd1; 400 V, 40/√3 V sekonder, -30° faz farkı. Sağlıklı referans Yy0.
- Düşük frekans: mevcut VISUAL10-B örnek ayarlarıyla 230 V / 25 Hz, B tepe 2,760970 T, akım RMS 17,876290 A, THD %37,9739. Sağlıklı 50 Hz çözümü aynı modelden hesaplanır. Gerilim ve akım dalgası Magnetics.sample; yalnız seçilen simetrik kayıpsız B-H eğrisi için geçerli.
- Paralel saat uyumsuzluğu: iki kaynak 400 V, 0 ve 1 saat. Gerçek fazör farkı -30°, hat eşdeğeri 207,055 V; paralel model sanal enerjiyi reddeder. Pens, bara ve güç ölçümü null.
- Paralel gerilim uyumsuzluğu: 400/420 V, aynı saat. Hesaplanan açık devre kaynak gerilim farkı 20 V, sanal bağlantı reddi. Bu hesap fiziksel ölçüm veya dolaşım akımı değildir.

Üç fazlı gerilim ve dalga fazı mevcut Meter.measure / Scope.voltage / Scope.phaseDifference ve Scope.value fonksiyonlarından. Paralel referans ve onarım sonrası yük 100 kVA nominal, cosφ=0,8 endüktif; A/B 100/200 kVA, R=%1/X=%4, aynı saat/400 V. Mevcut parallel(), Current.Meter ve Power.Analyzer gerçek çözümü: yük 142,808965 A, 78,314498 kW, 58,735873 kvar, bara 395,763813 V. Yalnız kilidi geçen sanal durumda canlı akım/güç. Dalga çizgileri bir periyot 101 nokta, kanal başına ayrı normalize tepe ölçeği; etikette örneklenmiş tepe değerleri yazılır. Frekans 50 Hz kararlı Scope modeli; B-H ayrı 25/50 Hz kendi zaman tabanı. Üç farklı modelin ölçümleri birbirine karıştırılmaz.

## Pedagojik görev ve durum kilitleri

Enerjisiz ön inceleme (gerçek iletken listesi ya da model ayarı/hesaplanmış açık devre kaynak karşılaştırması) → sanal enerji denemesi → gerçek ölçüm veya reddedilen kilidin kaydı → tanı. Üç kanıt zorunlu. Yanlış cevap ve tanı seçimini değiştirme önceki tanı kredisini iptal eder. Enerjiliyken yeni senaryo, ön inceleme, reset ve onarım engelli. Enerji kesilince yeni canlı ölçüm yok; önceki kanıt tarihsel olarak korunur. Tekrar başlatma eski ölçümü ve krediyi iptal eder. Kanıtla doğru tanı ve enerjisiz durumdan sonra sanal örneğin sağlıklı ayarlarla yeniden kurulması; önceki kanıtlar silinir ve üç yeni kanıtla sağlıklı tanı zorunlu. Bu onarım kontrollü örnek resetidir; serbest kablolama önceki atölyelerde kalır. Durum ve referans kopyaları dışarıdan değiştirilemez (savunmacı kopya). Yeni sayfaya üç fazlı, manyetik ve paralel atölyelerden erişim. Yerel kaynaklar, harici bağımlılık yok.

Modelde fiziksel izolasyon direnci, gerçek kısa devre veya fiziksel koruma, ısıl davranış, saha teşhisi, inrush, histerezis ve gerçek malzeme/üretici parametreleri bulunmaz. Daha önceki LAB_VISUAL08B, LAB_VISUAL08D, LAB_VISUAL09A-D ve LAB_VISUAL10B kaynak açıklamaları korunur; yeni dış üretici verisi iddiası yok.

## Kanıt

İlk eksik modül RED bir test dosyası yükleme hatası; model 21/22 (tek eksik arayüz bağlantı testi) →22/22. Ek seçim kredisi negatif testi 22 PASS/1 FAIL →23/23. 245/245 hedefli Node (önceki222 +23 yeni). 104/104 gerçek Chromium yeni görev kontrolleri; önceki motor teşhis38, manyetik50, voltmetre22, pens31, osiloskop48, zigzag/paralel36 =225/225 korunum. İlk tarayıcı testinde yanlış elle yazılmış beklenen akım değeri gerçek model çıktısı ile düzeltildi; üretim kodu bu nedenle değiştirilmedi. Eski D tarayıcı yükleyicisi yalnız iki eski JS dosyasını yüklüyordu; güncel sayfanın tüm yerel CSS/JS dosyalarını aynı sırada yükleyecek biçimde değiştirildi, 36 kontrol aynı kaldı. Chromium in-memory gerçek üretim kaynakları, native Windows/Edge navigasyonu değildir. 320 px taşma0, JS0, harici ağ0. Statik check1113/135/738/75 ve ders gate PASS. Yeni tam regresyon ve native Windows/Edge/fiziksel/bağımsız kabul NOT_RUN. Main'e yazma yok; ANA/SEC/SEN/Golden/SC331/SC147/otomasyon/Actions/Work/Codex/PR/yeni dal/force-push korunur.
