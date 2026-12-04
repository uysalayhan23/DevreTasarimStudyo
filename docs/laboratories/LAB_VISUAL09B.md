# VISUAL09-B — bağımsız AC pens ampermetre

Canlı temel main 4eac58fe8a19d458193ed542efa99004c615b3c7; tree eb6e61db6610234335c4fed4a6f82cc50990c6ad, 1913 kaynak, 833/833 VISUAL08 kabulü korunur. VISUAL09-A 1916 kaynak / 0797845c4d428e2253127e36b59a7148a432bcc7 fiziksel ZIP ve manifest eşitliği 1916/1916. Bu yeni yerel aday henüz main'e yazılmadı.

## Model ve pedagojik sıra
1. VISUAL08-D paralel modelinin mevcut `parallel()` çözümündeki iA/iB/iLoad ve bus kompleks RMS fazörleri salt okunur olarak alınır. Önceki elektriksel model değiştirilmez. Üç dengeli faz için a, b ve c, sırasıyla 0°, −120°, +120° döndürülür. Dokuz bağımsız tek-iletken konumu vardır; sanal pens devreyi açmaz ve topolojiyi değiştirmez.
2. Sanal ölçüm enerjisi kapalı başlar. Mevcut ideal `closeEligible` false veya geçersiz girişte canlı ölçüm yok; varsayımsal dolaşım hesabı ayrı kalır. Ayar değişikliği enerjiyi keser. Yeniden açıkça başlatılır. Fiziksel ekipman için izin değildir.
3. Öğrenci 100/200 kVA örneğinde A, B ve yükü ayrı ölçer. 400 V, R%1, X%4, 100 kVA nominal sabit empedans yükü, cosφ 0,8: 47,60 A / 95,21 A / 142,81 A. Geciken yük −36,87°, ilerleyen +36,87° (aynı faz bara gerilimine göre). RMS yön terslemesinde değişmez; vektör 180° döner. Sıfır akımda açı tanımsız. Tüm üç fazın dengeli vektör toplamı sıfırdır; çoklu iletken seçimi desteklenmez.
4. Akım hesabı bulunmayan ideal boşta üç fazlı/zigzag deneyine akım değeri uydurulmaz. Gerçek pens ölçüm hatası, dalga biçimi/harmonik, arıza akımı, DC, geçici rejim, fiziksel seri ampermetre ve koruma koordinasyonu kapsam dışıdır.

## Kabul
Başlangıç RED eksik modül düzeyinde 19 test FAIL; 19 ayrı üretim kusuru iddiası yok. GREEN 19/19; A+B+C+D ve A voltmetre ile 109/109 hedefli Node. Gerçek yerel HTML/CSS/JS in-memory Chromium 31/31; önceki D atölye kontrolü ayrıca çalıştırıldı. Tam yeni regresyon ve gerçek Windows/Edge/fiziksel/bağımsız kabul NOT_RUN. Ana/SEC/SEN, Golden, SC331 REVIEW/BLOCKED, SC147, çevrimdışı ve otomasyonlar korunur. Actions/Work/Codex/PR/yeni dal/force-push yok. Sonraki VISUAL09-C: gerçek ölçüm fazörlerinden çok kanallı osiloskop; VISUAL09-D P/Q/S ve ölçüm görevleri. Büyük pakette güncel canlı temel ile birleşik kabul.
