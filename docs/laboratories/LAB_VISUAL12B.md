# VISUAL12-B — Gerçek model tabanlı uygulamalı transformatör sınavı

**Durum:** Bağımsız, gerçek çalışan hedefli B kaynak adayı. Birleşik VISUAL12 A+B tam kaynak ve main teslimi bekleniyor; DONE/nihai kabul değil.

Canlı okunan main: `bf0b7fc2dbdac7027ec929a43c0d0a115f1d08c8`. Commit mesajı önceki VISUAL11 1955 kaynak/tree `7976ce094d31894b5416f83c024d6ebb26ca7af8` kabulünü bildiriyor. Bu oturumda tam tree veya parent yeniden doğrulanamadı; HEAD ve koordinasyon belgesi okundu. `AGENTS.md` ve VISUAL11-B model/test/dokümantasyonu okundu. Koordinasyon SHA1 `4dfed77fa078f3f3fba5f912c935972f64c7c454`. Önceki 842/842 kabul kullanıcı devrinden korunacak tarihsel kanıttır, burada yeniden çalıştırılmadı. VISUAL12-A kaynak ZIP ve kanıt ZIP Library aramasında bulunmadı, önceki dizin bu oturumda yok. B, A yeniden üretilmeden bağımsız geliştirildi. A dosyaları, motor modelleri, ANA/LAB/SEC/SEN ortak altyapısı ve otomasyonlara yazılmadı.

## Kaynak değişiklikleri

- `dist/tutorial-labs-transformer-exam-model.js`: VISUAL11-B Session üzerinde özel oturum, tek gönderim, kanıt ve puan kilitleri; mevcut modellerden hesaplama hedefi; onarım sonrası yeni üç kanıt ve referans eşitliği.
- `dist/tutorial-labs-transformer-exam.html`, `.css`, `.js`: çevrimdışı sınav sayfası, kanıt defteri, iki kanallı SVG dalga şekli, erişilebilir yerel kontroller, puan dökümü, JSON indirme.
- `tests/tutorial-labs-visual12-transformer-exam.test.cjs`: 20 Node testi.
- `docs/laboratories/LAB_VISUAL12B.md`: bu belge.
- `dist/tutorial-labs-transformer-diagnostics.html`: doğrulanmış önceki blob üzerine tek gezinme bağlantısı. Orijinal SHA1 `0580e02e56aae4fe69bbf4d0f7d52418079a6e2e`. Diğer içerik aynen korunur.

8 önceki model GitHub kaynakları ile Git blob SHA1 eşitliği doğrulandı. `dist` içindeki bu 8 eski dosya yalnız bağımsız test/önizleme bağımlılıklarıdır, entegrasyonda üzerine yazılmaz. Yalnız 6 yeni + 1 LAB yolu değiştirilir. A ve yeni canlı HEAD üzerinde entegrasyon yapılmadan bu paketten tam kaynak/tree/Windows kabulü iddia edilemez.

## Eğitim kapsamı

Altı arıza (`open`, `polarity`, `delta`, `frequency`, `clock`, `voltage`) × altı döngüsel sıra; her sırada altı görev, her görev 100 puan. Ön inceleme → sanal enerji denemesi → ölçüm/kilit kaydı → enerjiyi kes → tek tanı ve hesap gönderimi. Üç kanıt 30, tanı 30, hesap 20, yeniden doğrulama 20. Matematik hedefleri: eksik iletken sayısı (sağlıklı referans ile fark), |faz farkı|, primer/sekonder hat RMS oranı, V/f, açık devre kaynak faz farkı, |UB−UA|/UA ×100. Toleranslar sırasıyla 0 adet, ±0,1°, ±0,05 V/V, ±0,05 V/Hz, ±0,1°, ±0,1 yüzde puanı; sayısal kayan nokta eşiği 1e-10. Virgül/nokta ondalık kabulü; boş, sonsuz, hex, bilimsel gösterim ve artıklı metin reddi. Yanlış tanı onarımı kilitler. Doğru tanıdan sonra enerjisiz kontrollü sanal onarım; sıfırlanan kanıt, gerçek yeni enerji ve aynı sağlıklı çözümün tam JSON eşitliği. Kilitli modelde ölçüm null; sıfır veya sanal akım uydurulmaz. Açık devre fazör ön karşılaştırması canlı prob ölçümü değildir. 101 nokta dalga örnekleri, farklı tepe normalizasyonu ve açık etiketler. THD yüzde olarak gösterilir; rapor ham model oranını saklar. Puanlar ve kayıtlar özel alanlarda ve savunmacı kopyalarda; yalnız oturum, JSON şema 1, PII yok, kalıcı otomatik veri kaydı yok.

Sınav öğrenme amaçlı öz değerlendirmedir; güvenli gözetimli sınav değildir. Görev türü ve hesap ipuçları görünür, görev sıraları döngüsel (720 farklı permütasyon değil). Serbest terminal kablolaması mevcut atölyede kalır; burada ölçüm/teşhis ve kontrollü sağlıklı reset yapılır. Fiziksel ekipman, gerçek saha enerjileme/koruma/sertifika iddiası yok.

## Gerçek test kanıtı

- İlk RED: yeni modül yok, Node yükleme FAIL (`evidence/red.tap`).
- Sekiz gerçek GitHub modülünün kaynak içerikleri hem izole JavaScript ortamında 20/20 davranış kontrolünde hem yerel Node `--test` 20/20'de kullanıldı; yeni model eşitliği FNV1a UTF16 `daacb83b`, 5512 JS kod birimi. Sekiz bağımlılık Git blob SHA1 eşitliği doğrulandı.
- Chromium ilk file:// girişimi ortam politikası `net::ERR_BLOCKED_BY_ADMINISTRATOR`, kabul dışı. Tarayıcıda gerçek HTML/CSS/JS kaynakları aynı sırada bellek içinde yüklenerek 121/121 hedefli kontrol: 6/6 arızalı ve 6/6 sağlıklı doğrulama, 600/600 tam sınav, gerçek JSON indirme, yanlış tanı doğru hesap 50/100, doğrulama atlama 80/100, geçersiz sayı ve 320 px yatay taşma 0. JS hata0, HTTP(S) istek0. Native Windows/Edge/file:// başlatma kabulü değildir. Ekran görüntüleri ve sonuç JSON gerçek Chromium çıktısıdır.
- Node altı görev sırasının her birinde 600/600 ve tüm altı VISUAL11-B kanıt nesnesinin aynılığı doğrulandı. Chromium ilk sıra, ek negatif mobil senaryo; diğer 5 sıra Node'da doğrulandı.
- Bu bağımsız B adayında önceki A+VISUAL11 tüm 265 hedefli test, tam regresyon, check/gate, gerçek Windows/Edge/bağımsız/fiziksel kabul NOT_RUN. Mevcut kabul kanıtı yeni birleşik adayın yerine geçmez.

## Sıradaki iş

VISUAL12-A tam kaynak ve kanıt arşivini erişilebilir gerçek dosya kimliğiyle bul, hash doğrula, yeni canlı main ile üç yönlü kaynak eşitle. Bu paketin SHA korumalı `apply_visual12b.py` ile yalnız 7 LAB yolunu uygula; çakışmada otomatik üzerine yazma yok. A kanıtını ve tüm önceki LAB, ANA, SEC, SEN kaynaklarını koru. Birleşik hedefli A+B, gerçek Chromium ve tam taze regresyon; önceki özgün 842 TAP isim/durum/çokluk/exit karşılaştırması, check/gate/Windows TEST_ONLY, yeni FAIL0 şartı; expected-HEAD force:false [skip ci] LAB-only teslim ve uzak blob readback. Sonrasında VISUAL13. Actions/Work/Codex/PR/yeni dal/force-push, Golden ve SC331/SC147 değişikliği yasak. Otomasyonlara müdahale yok.
