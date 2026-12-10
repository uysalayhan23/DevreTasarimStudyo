# R60 RECONSTRUCTED-01 — ölçüm sapması

10.12.2026 kontrollü yeniden geliştirme izniyle gerçek canlı main R5 modülü temel alındı. Özgün R59/P19-R21 erişilemedi; R59 ile eşdeğerlik veya kayıpsız birleşim iddiası yok. Önceki üç devir ve recovery-index aynen korunur. Orijinal R4 ve R5 dosyaları original/ içinde, yeni aday candidate/ içinde; çalıştırılabilir main yolları değişmez.

Ölçüm sapması = ölçülen yüzde − referans yüzde (yüzde puan); PID için gerçek sanal süreç, karşılaştırmada ortak sinyal. Geçersiz ölçüm null; sıfır geçerli olabilir. Dört dar değişiklik; fiziksel donanım kalibrasyonu veya R59 güç teşhisi değil. Sanal modelin mevcut sınırlamaları korunur. Yeni 3D model/render üretilmedi.

Gerçek V8 yürütmesi: 7 yeni test eski kaynakta FAIL, adayda PASS; 5 komşu test iki kaynakta PASS. Gerçek R4/R5 modülleri kullanıldı; pin/clear fixture, genel simülasyon entegrasyonu değildir. Node/Chromium/Windows native ve file:// kabulü yapılmadı. Bağımsız uzman/MQ-00 tam kabulü yok. Q1–Q4 ayrı evidence.json. R60 PARTIAL/REVIEW; R61 yok. `node sensor-deviation.test.cjs` adayda yeniden yürütülebilir (bu tur Node çalıştırılmadı).

Arşiv dizini yalnız ANA kurtarma; tüm eski fiziksel dosyaları koru. SHA256, byte sayısı ve Git blob evidence.json içinde. Uzak geri okuma zorunlu. WORK/Codex yok; Actions 0/1; Golden, SC331, SC147, LAB/SEC/SEN, otomasyonlar ve uygulama main yolları korunur. Sonraki tur bu gerçek adaydan ek hedefli onarım ve genel entegrasyon kanıtına ilerleyebilir; eksik özgün R59/R21 pinlerini muhafaza et.
