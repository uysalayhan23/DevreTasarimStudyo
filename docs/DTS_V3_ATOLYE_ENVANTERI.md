# DTS V3 — İlk atölye envanteri / 12.12.2026
Canlı başlangıç HEAD 9845a0727e6e100bfd433a63a9d031a8acb0468c, tree edd267f71f8066efca835cd759cfba93ecd9fecc, parent 8f8cc0a5457ed2a16b062407089e86d8d1579b12.
Recursive Git tree: 4531 blob, truncated=false. dist altında 21 HTML (2 tarihsel yedek index, 1 ana index, 18 diğer HTML). Bu sayım tüm JS tabanlı ortamlar veya tüm eski arşivler demek değildir.
## Yayımlanmış HTML giriş grafiği (statik bağlantı, native kabul değil)
- Ana index: dört tasarım kartı, Öğretici Modu, Güvenlik Sistemleri; öğretici motor/transformatör kartları başlangıçta disabled, runtime etkinleşmesi ayrıca doğrulanmalı.
- Öğretici → tutorial-labs-wiring.html → tutorial-labs-threephase.html / tutorial-labs-dynamic-motor.html.
- threephase → tutorial-labs-transformer-diagnostics.html / tutorial-labs-vector-lesson.html / tutorial-labs-magnetics.html.
- vector-lesson → tutorial-labs-advanced.html.
- dynamic-motor → tutorial-labs-diagnostics.html → tutorial-labs-motor-exam.html.
- transformer-diagnostics → tutorial-labs-transformer-exam.html.
- iki sınav → tutorial-labs-report-review.html → tutorial-labs-progress.html.
- security-academy.html → security-studio.html (yangın), security-intrusion.html, security-access.html.
- rlc-explorer.html: ana uygulamada koşullu özellik paneli bağlantısı. normlar.html: kütüphane rehberi.
- ANA ana index örnek butonları: ACS800, V20, ölçüm, X2E servo, DOLD, enkoder; gerçek çalışma ve güncel sürüm karşılaştırması açık.
Tüm yukarıdaki kayıtlar BAGLANTI_VAR_KABUL_ACIK; eski HTML dosyası veya link yeni adayın kabulü değildir.

## Entegrasyon kuyruğu (kanıt dereceli, toplam atölye sayısı değil)
| Kimlik | Hat | Ortam | Kanıt / açık iş |
|---|---|---|---|
| SCALE-PID | SCALE | Analog ölçüm ve PID proses | Kullanıcının ekran görüntüsü; ana index bağlantısı ve dist bağımsız HTML girişi yok; özgün ZIP ve kaynak yolu edinilecek |
| SCALE-PLC | SCALE | PLC ve endüstriyel otomasyon | Aynı durum |
| SCALE-MOTOR | SCALE | İleri-geri motor kumanda | Aynı durum |
| SCALE-ACDC | SCALE | AC/DC | Ekran görüntüsünde bağlantı metni; özgün dosya ve çalışma kabulü doğrulanmadı |
| LAB-K4 | LAB | Cycles elektrik makineleri | qa/k4-cycles-release/README.md, 35 dosya kurtarma, bağımsız kabul; dist yayını değil |
| LAB-EDU15 | LAB | Kümülatif eğitim ortamı | Library listesinde DTS-LAB-EDU15R12-Tek-Girisli-Paket.zip; en son aday ve eski LAB zinciriyle karşılaştırılacak |
| SEN | SEN | Sensörler | docs/sen-recovery/candidates/r68-r17/DEVIR.md: 2728/2898, G4/check/package BLOCKED; sonraki r68-r18-r6 manifestleri var, gerçek en yeni aday ve menü yolu doğrulanacak |
| SEC | SEC | Tam güvenlik stüdyosu | Canlı akademi/yangın/hırsız/access bağlantıları var; sonraki tüm SEC adayları ile kaynak ve davranış karşılaştırması açık |
| ANA | ANA | Energy38/R60 ve diğer eğitim ortamları | qa/ana-r60-remote/r60-source-repair/ ve docs/dts-recovery/candidates/energy38-p19-r60-persistence/ mevcut; özgün aday ve ortak yayın kabulü açık |
| SCALE-COMMON | SCALE | Ortak uygulama onarımları | qa/scale-remote/candidate/ ayrı aday, ana dist ile üç yönlü karşılaştırılacak |
## Sıradaki iş
Tüm Library ve önceki sohbetlerden son fiziksel adayları toparla, kaynak hash ve özellik farkları çıkar; önce SCALE üç bağımsız atölyenin gerçek dosyalarını edin ve uygun dashboard menü kategorisine ekle. Yeni atölye üretme. LAB K4, SEN, SEC, ANA güncel kazanımlarını aynı kanonik envanterde takip et. Bu tur yalnız karar ve ilk statik envanter; hiçbir runtime değişmedi, birleşik Windows kabulü yapılmadı.
