# DTS V3 — Ortak main koordinasyon protokolü (2026-12-02)
Kullanıcının 2026-12-02 18:06 TRT tarihli açık kararı. Bu protokol mevcut AGENTS ve kabul kilitlerini tamamlar; yalnız yetkilendirilmiş koordinasyon kapsamını düzenler.

## İki bağımsız hat
- ANA: mevcut DTS V3 ders/simülasyon/PLC/UI/kalite görevleri ve DTS V3 Güvenli Devam otomasyonu. Ana devir: docs/DTS_V3_YENI_SOHBET_DEVIR.md ve docs/dts-recovery/.
- LAB: Motorlar ve Transformatörler Laboratuvarları, ayrı sohbet, ayrı saatlik otomasyon, kendi kaynak/test/kanıt/backlog/devir belgeleri. LAB dosyalarının gerçek yolları ve otomasyon ID'si kendi kalıcı devir kayıtlarından canlı doğrulanır; yol veya ID uydurulmaz. ANA, LAB geliştirmesine müdahale etmez, LAB dosyalarını/devirlerini değiştirmez, silmez veya eski adayla geri almaz. LAB otomasyonu ANA tarafından oluşturulmaz, değiştirilmez veya tetiklenmez.
- Tek repo uysalayhan23/DevreTasarimStudyo, mevcut main. İki ayrı yerel çalışma kopyası ve ayrı aday arşiv/manifestleri; aynı dosyaya eşzamanlı yazma yok. Paylaşılan AGENTS/manifestler ve runtime dosyaları ortak sözleşmedir; yalnız açık yetki ve etkilenmeyen hattın korunumu kanıtıyla değişebilir.

## Her tur zorunlu senkronizasyon
1. İlk gerçek işlem canlı main HEAD/tree/parent ve her hattın mevcut devir belgeleri/aktif iş kapsamını okumak; diğer otomasyonların gözlenebilen çalışma durumunu salt okunur kontrol etmek. Erişilemeyen LAB kayıtlarını yok kabul etme. Bilinen dosya sahipliği ve ilgili import, test, loader, cache, paket yollarını kaydet. Yalnız ana görev kapsamındaki yolları yazılabilir olarak belirle.
2. Immutable SC146 1690 ZIP ve ANA kümülatif aday, geçmiş baz ve aday kanıtıdır; güncel main değildir. Yeni canlı main kaynak değişikliği varsa live tree manifesti ve gerçek blob baytlarını edin; önceki ortak baz, canlı main ve yerel aday arasında üç yönlü path/blob karşılaştırması yap. Diğer hattın eklenen/değişen/silinen dosyalarını ve devirlerini canlı hâliyle koru; eski arşivi komple checkout/push yapma. Metadata-only farkları kaynak farklarından ayır.
3. Ortak path iki hatta değişmiş veya sahipliği belirsizse otomatik üzerine yazma/revert yok. Çakışan görevi REVIEW/BLOCKED işaretle, kesinleşen dosya kapsamıyla bağımsız güvenli backlog işine geç. Çakışma çözülmeden ortak dosya teslimi yok.
4. Test-first RED/GREEN, her iki hattın kazanımlarına ait erişilebilir hedefli/negatif koruma testleri, tam node scripts/run-tests.cjs, check/gate/package ve FAIL adı/çokluğu iki yönlü kıyaslama. Birleştirilmiş gerçek adayda test et; eski bazın PASS'ını yeni main kabulü sayma. LAB kapsamı/kanıtları yoksa LAB kabulü verilmez.
5. Teslimden hemen önce canlı main'i yeniden oku. HEAD değişirse eski tree üzerindeki teslimi durdur; yeni HEAD'i eşitle, koruma ve tam regresyonu yeni birleşik adayda yeniden yürüt, eski kabulü yeni tree için kullanma. Compare ile yalnız yetkili dosyaların değiştiğini kontrol et. [skip ci], expected-HEAD, force:false fast-forward, ardından uzak HEAD/tree/parent ve değişen blob read-back. Golden, yeni dal, PR, force-push yok.
6. ANA uygulama kaynaklarını main'e gönderme sınırı ayrı açık izin ve kabul kapılarıyla devam eder. SC147 A REVIEW, A/B sırası, SC331 OPEN/BLOCKED/REVIEW, gerçek Windows/Edge/fiziksel/bağımsız kabul sınırları korunur. Kullanıcının önceki 10 Actions hakkı yalnız ihtiyaç halinde doğrulanmış doğru aday için; kota kaydedilir, diğer hatta otomatik aktarılmaz. Hesap/ödeme/abonelik/bağlantı ayarı değişmez.
7. Her tur ANA devir ve kanıt arşivini güncelle; gerçek canlı HEAD, test edilen birleşik tree, diğer hatla korunmuş path'ler, çakışma/engel, test sonucu ve sonraki tek iş kaydedilir. Bağımsız LAB devir kayıtları olduğu gibi korunur. Kullanıcıdan arşiv indirme/yükleme isteme. Tamamlanmamış test PASS değildir.

İlk tespit: c9d0051746b381dc906f8f5339f0d03cb6c4f03a ile immutable kaynak arasında yalnız ANA metadata yolları ve AGENTS değişikliği var; LAB kaynak değişikliği gözlenmedi. Görev listesinde ayrı LAB otomasyonu henüz görünmedi. Bu gelecekte LAB yoktur anlamına gelmez; canlı kayıtları her tur yeniden kontrol et.


## SEC bağımsız üçüncü hat (2026-12-02)
- SEC yalnız Güvenlik Sistemleri eğitim atölyesi; ANA ve LAB hükümleri yürürlükte kalır. Üç ayrı yerel aday ve tek mevcut main. SEC sahipliği dist/security-*, dist/security/, tests/security-*.test.cjs, docs/SEC_* ve docs/sec-recovery/. Ortak dosyalar yalnız gerekli eklemeli ve çakışmasız değişikliklerle güncellenir.
- SEC devir: docs/SEC_YENI_SOHBET_DEVIR.md; sıradaki iş: docs/SEC_NEXT_TASK.md. SEC adayının test edilmiş kaynak tree ve canlı HEAD farkları korunur.
- ANA :26, LAB :56, SEC :11 planlanan başlama dakikalarıdır; eşzamanlı çalışma ihtimalini ortadan kaldırmaz. Diğer otomasyonların prompt/kimlik/takvim/etkinlik durumuna müdahale edilmez.
- Üç yönlü blob karşılaştırması ve teslim öncesi canlı HEAD yeniden okuması zorunlu; yalnız SEC değişiklikleri, [skip ci], expected-HEAD force=false. ANA Tur28/29 ve LAB yayımlanmamış adayları SEC teslimine dahil edilmez. Golden, SC331, SC147 A/B, Actions yasağı korunur.
- SEC gerçek saha/can güvenliği kabulü vermez; üretici ve sanal modeller açık ayrılır. Tam regresyon yeni FAIL ad/çokluk denetimi ve gerçek kanıt olmadan teslim yok.


## 2026-12-03 — SEC-05G geçici ortak main kabul penceresi

Kullanıcının bu turdaki açık ortak sabit main yayın penceresi koordinasyon talebi kapsamında, SEC-05G tam kabulünün sürekli değişen metadata commitleri nedeniyle başa dönmesini engellemek için geçici seri yayın kuralı uygulanır. Pencere: 2026-12-03 21:21–23:00 TRT (18:21–20:00 UTC); sahibi yalnız SEC-05G nihai kabul turu. Bu bir sunucu branch protection veya teknik kilit değildir; tüm üç hattın ortak çalışma sözleşmesidir.

- ANA, LAB ve diğer SEC yürütmeleri kendi yerel geliştirme, hedefli test ve Library kanıtlarını sürdürür; bu pencere boyunca main'e uygulama, devir veya metadata commit'i göndermeden adaylarını saklar. Her yayın denemesinden hemen önce canlı ortak koordinasyon belgesini yeniden okur. Otomasyon kimliği, prompt, takvim, enabled durumu veya tetikleme değişmez.
- Yalnız pencerenin sahibi SEC-05G, bu koordinasyon kaydını içeren gerçek canlı main ile birleştirilmiş adayda 785 taze dosya regresyonu, 784 eski dosyanın isim/durum/çokluk/exit eşitliği, 9 yeni PASS, yeni FAIL0, check/gate/package ve expected-HEAD force=false [skip ci] güvenli teslim koşullarını sağlar; uzak readback doğrulanır. Metadata istisnası yok. Diğer hatların yayımlanmamış kaynakları teslim kapsamı değildir.
- Pencere, SEC-05G başarılı tesliminin canlı commit/tree ve SEC devir kanıtıyla doğrulanması, kullanıcının açık kaldırma kararı veya 23:00 TRT sona erme zamanından hangisi önce gelirse otomatik olarak sona erer; süresi kendiliğinden uzamaz. Başarısız/eksik kabulde PASS veya teslim iddiası yok. Aktif pencere ihlalinde eski tree ile yayın yok; gerçek kaynak eşitlemesi ve yeni kabul şartı korunur.
- Golden, SC331, SC147, ANA/LAB/SEC dosya sahipliği, ayrı uygulama kaynak yayın yetkileri, Actions/Work/Codex/PR/yeni dal/force-push yasakları ve gerçek Windows/Edge/fiziksel/bağımsız kabul sınırları aynen geçerlidir.


## 2026-12-03 — SEC-05H geçici ortak main kabul penceresi

SEC-05G teslimi 008b3a4f24b9bb64c981b343a92fae74e80ce927 ile önceki pencere sona ermiştir. Kullanıcının yeni büyük kabul için gerektiğinde süre sınırlı koordinasyon talimatı kapsamında SEC-05H sahibi için 2026-12-03 21:50–23:00 TRT (18:50–20:00 UTC) geçici seri yayın penceresi uygulanır. ANA, LAB ve diğer SEC yürütmeleri yerel geliştirme, hedefli test ve Library kanıtlarını sürdürür; bu sürede main'e metadata dahil hiçbir yayın yapmadan adaylarını saklar. Her yayın denemesinden hemen önce ortak koordinasyon belgesi canlı okunur. Bu protokol sunucu branch protection değildir; otomasyon kimliği/prompt/takvim/enabled/tetikleme değişmez.

SEC-05H sahibi, bu kaydı içeren gerçek birleşik adayda 786 taze regresyon dosyası, 785 eski dosyanın test adı/durum/çokluk/exit eşitliği, 17 yeni PASS, yeni FAIL0, check/gate/package ve kaynak hash kapıları ile expected-HEAD force=false [skip ci] güvenli teslim ve uzak readback şartlarını sağlar. Metadata istisnası yok. Başarılı H teslimi ve readback kanıtı, kullanıcının açık kaldırma kararı veya 23:00 TRT hangisi önce gelirse pencere sona erer; otomatik uzatma yok. İhlalde eski tree yayınlanmaz; yeni canlı kaynak eşitlemesi ve taze kabul gerekir. Golden/SC331/SC147, ANA/LAB/SEC sahiplik ve yayın izinleri, Actions/Work/Codex/PR/yeni dal/force-push yasakları ve gerçek Windows/Edge/fiziksel/bağımsız kabul sınırları aynen korunur.


## 2026-12-03 — SEC-05I geçici ortak main kabul penceresi

SEC-05H teslimi 382ae41bbd2b3e130289aaeb91dd88544bf10c2c ile önceki pencere sona ermiştir. Kullanıcının yeni büyük kabul için gerektiğinde süre sınırlı koordinasyon talimatı kapsamında SEC-05I sahibi için 2026-12-03 22:32–23:30 TRT (19:32–20:30 UTC) geçici seri yayın penceresi uygulanır. ANA, LAB ve diğer SEC yürütmeleri yerel geliştirme, hedefli test ve Library kanıtlarını sürdürür; bu sürede main'e metadata dahil yayın yapmadan adaylarını saklar. Her yayın denemesi öncesi ortak koordinasyon belgesi canlı okunur. Bu protokol sunucu branch protection değildir; otomasyon kimliği/prompt/takvim/enabled/tetikleme değişmez.

SEC-05I sahibi, bu kaydı içeren gerçek birleşik adayda 787 taze regresyon dosyası, 786 eski dosyanın test adı/durum/çokluk/exit eşitliği, 14 yeni PASS, yeni FAIL0, check/gate/package ve kaynak hash kapıları ile expected-HEAD force=false [skip ci] güvenli teslim ve uzak readback şartlarını sağlar. Metadata istisnası yok. Başarılı I teslimi ve readback, kullanıcının açık kaldırma kararı veya 23:30 TRT hangisi önce gelirse pencere sona erer; otomatik uzatma yok. İhlalde eski tree yayınlanmaz; yeni canlı kaynak eşitlemesi ve taze kabul gerekir. Golden/SC331/SC147, ANA/LAB/SEC sahiplik ve yayın izinleri, Actions/Work/Codex/PR/yeni dal/force-push yasakları ve gerçek Windows/Edge/fiziksel/bağımsız kabul sınırları korunur.


## 2026-12-03 — SEC-05J geçici ortak main kabul penceresi

SEC-05I teslimi 557459b2cb6ce65a8e29ee41cb7e9949cfa7a4a8 ile önceki pencere sona ermiştir. Kullanıcının yeni büyük kabul için gerektiğinde süre sınırlı koordinasyon talimatı kapsamında SEC-05J sahibi için 2026-12-03 23:04–2026-12-04 00:05 TRT (2026-12-03 20:04–21:05 UTC) geçici seri yayın penceresi uygulanır. ANA, LAB ve diğer SEC yürütmeleri yerel geliştirme, hedefli test ve Library kanıtlarını sürdürür; bu sürede main'e metadata dahil yayın yapmadan adaylarını saklar. Her yayın denemesi öncesi ortak koordinasyon belgesi canlı okunur. Bu protokol sunucu branch protection değildir; otomasyon kimliği/prompt/takvim/enabled/tetikleme değişmez.

SEC-05J sahibi, bu kaydı içeren gerçek birleşik adayda 788 taze regresyon dosyası, 787 eski dosyanın test adı/durum/çokluk/exit eşitliği, 14 yeni PASS, yeni FAIL0, check/gate/package ve kaynak hash kapıları ile expected-HEAD force=false [skip ci] güvenli teslim ve uzak readback şartlarını sağlar. Metadata istisnası yok. Başarılı J teslimi ve readback, kullanıcının açık kaldırma kararı veya 2026-12-04 00:05 TRT hangisi önce gelirse pencere sona erer; otomatik uzatma yok. İhlalde eski tree yayınlanmaz; yeni canlı kaynak eşitlemesi ve taze kabul gerekir. Golden/SC331/SC147, ANA/LAB/SEC sahiplik ve yayın izinleri, Actions/Work/Codex/PR/yeni dal/force-push yasakları ve gerçek Windows/Edge/fiziksel/bağımsız kabul sınırları korunur.


## 2026-12-03 — SEC-06A geçici ortak main kabul penceresi

SEC-05J teslimi c2bc95f5d20138fb649e29255c63455b948f35f1 ile önceki pencere sona ermiştir. Kullanıcının büyük kabul için gerektiğinde süre sınırlı koordinasyon talimatı kapsamında SEC-06A sahibi için 2026-12-03 23:34–2026-12-04 00:34 TRT (2026-12-03 20:34–21:34 UTC) geçici seri yayın penceresi uygulanır. ANA, LAB ve diğer SEC yürütmeleri yerel geliştirme, hedefli test ve Library kanıtlarını sürdürür; bu sürede main'e metadata dahil yayın yapmadan adaylarını saklar. Her yayın denemesi öncesi ortak koordinasyon belgesi canlı okunur. Bu protokol sunucu branch protection değildir; otomasyon kimliği/prompt/takvim/enabled/tetikleme değişmez.

SEC-06A sahibi, bu kaydı içeren gerçek birleşik adayda 789 taze regresyon dosyası, 788 eski dosyanın test adı/durum/çokluk/exit eşitliği, 19 yeni PASS, yeni FAIL0, check/gate/package ve kaynak hash kapıları ile expected-HEAD force=false [skip ci] güvenli teslim ve uzak readback şartlarını sağlar. Metadata istisnası yok. Başarılı 06A teslimi ve readback, kullanıcının açık kaldırma kararı veya 2026-12-04 00:34 TRT hangisi önce gelirse pencere sona erer; otomatik uzatma yok. İhlalde eski tree yayınlanmaz; yeni canlı kaynak eşitlemesi ve taze kabul gerekir. Golden/SC331/SC147, ANA/LAB/SEC sahiplik ve yayın izinleri, Actions/Work/Codex/PR/yeni dal/force-push yasakları ve gerçek Windows/Edge/fiziksel/bağımsız kabul sınırları korunur.


## 2026-12-07 — Kayıpsız Birikimli Geliştirme Protokolü V1.0

Kullanıcının açık talimatı: ANA, LAB, SEC ve SEN hatlarında hiçbir geçmiş veya yeni çalışma ve kazanım kaybolamaz. Mevcut kabul ve dosya sahipliği kilitleri gevşetilmez.

- Her tur canlı main HEAD/tree/parent ve önceki doğrulanmış taban, canlı kaynak, çalışma adayı arasında üç yönlü path/blob/mode karşılaştırması zorunludur. Eski aday canlı main yerine kullanılamaz. Çakışan veya belirsiz yollar REVIEW/BLOCKED; sessiz revert, silme veya üzerine yazma yok.
- Yayımlanmamış adaylar, özgün R2/R3 arşivleri, kaynaklar, kararlar, tespitler, modeller, testler, tarihsel FAIL/SKIP kayıtları, kanıtlar ve eksiksiz devir zinciri erişilebilir kalıcı kayıtlarla korunur. Sohbet veya geçici dizin tek başına kalıcı teslim değildir. Erişim ve hash doğrulanmadan korunmuş ilan edilmez; eksik kanıt kurtarma kuyruğuna alınır, özgün diye yeniden üretilmez.
- Her tur TESPİT ET → ONAR/GELİŞTİR → HEDEFLİ TEST ET → TESLİM ET. Etkilenen eski davranışlar korunur; aynı doğrulanmış ağaçta gereksiz tekrar yapılmaz, yeni birleşik adayın mevcut kabul kapıları atlanmaz.
- Yetkili teslim öncesi canlı HEAD yeniden doğrulanır; [skip ci], expected-HEAD, force:false, uzak HEAD/tree/parent ve değişen blob doğrulaması zorunludur. Diğer hatların yayımlanmamış adayları izinsiz aktarılmaz. Golden, SC331, SC147, otomasyonlar ve Actions/Work/Codex/PR/yeni dal/force-push yasakları korunur.
- Energy37-R9 referansı: HEAD 67cec22c5ae0e5e9a88848824604704410ea646a, bildirilen tree f1ee71f65d270446fab79ce97ce806c70bee11cb; 2225 kaynak, 343 delta, 0 silme, 976 regresyon, 7393 PASS, 96 eşleşen FAIL, 1 SKIP. Native Windows/Edge NOT_RUN, file:// BLOCKED; ertelenmiş kabul PASS değildir. Bu tarihsel teslim referansıdır, yeni aday kabulü değildir.
