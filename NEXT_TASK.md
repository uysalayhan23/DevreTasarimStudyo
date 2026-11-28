# Güncel sıradaki teknik görev — 2026-10-23

Aktif depo/dal: `uysalayhan23/DevreTasarimStudyo` / `main`. Her oturumda önce gerçek HEAD'i doğrula.

## Korunacak tamamlanmış çalışma
SC078–081'in mevcut native ve pedagojik kazanımlarını koru; geçtiği bildirilen testleri sebepsiz yeniden çalıştırma. Ders kaydı `LESSON_PROGRESS.json` içinde dört ayrı `REVIEW` olarak takip edilir. `verifiedCompleteCount=0` yalnız yeni kanıt defterine aktarılan tam sertifikaları ifade eder; tarihsel 77 dersi silmez. Uygulamadaki öğrenci uygulama tamamlama sayacı da bu geliştirme sayacından farklıdır.

## Sıradaki gerçek işlemler
1. SC078–081 için tamamlanmamış **Chrome/3D terminal ve kablo geometrisi kabulü**: kullanıcının Windows uygulaması `file:///.../dist/index.html` ile açılabiliyor. Gerçek görsel/DOM kanıtı ve kaynak geometrisiyle kabulü bitir; kusuru gerçekten düzeltmeden PASS yazma.
2. `dist/tutorial-mode.js` öğretici arama iyileştirmesini (`502275c7...`) koru; **güncel** uygulamada “Bağımsız iki DC kaynak” aramasının doğru dersleri döndürdüğünü doğrula.
3. Tam kabul olunan her dersin kanıtını `LESSON_EVIDENCE.jsonl` ile `LESSON_PROGRESS.json` dosyalarına işle, `node scripts/lesson-acceptance-gate.cjs` ile kontrol et; öğrenci ekran sayacını yapay olarak değiştirme. İlk sıralı artış yalnız SC078 COMPLETE olduğunda 78/1686 olur.
4. Bağımsız teknik sıradaki konu `dc-circuits-src-01` (82. sıradaki ders); aktif teknik incelemeye oradan devam edebilirsin. Önceki açık REVIEW'ları unutma.

## Yasaklar
Actions, Work/Codex, force-push, geçici dal, golden/PASS/HOLD bozulması, eski QA tekrarı, kanıtsız COMPLETE ve rapor-only commit yok. Yalnız gerçek onarım ve çalışan kabul mekanizması değişikliği `[skip ci]` ile doğrudan `main` dalına. İş sonunda gerçek HEAD, uzak blob SHA, doğrulanmış tam kabul sayısı ve kullanıcıdan beklenen tek işlemi açıkça bildir.

## V3 yeni aktif iş — P4-05: 703 malzemede 3D ölçek ve terminal görsel denetimi
Kullanıcı kabulü (2026-11-01): Siemens 3NP1133 boyutlandırması dahil kütüphanenin tüm **703 temel malzemesi** sırayla denetlenecek. Genişletilmiş katalog varlıkları ayrıca sayılmalı, 703 ile karıştırılmamalı.
- Her kayıtta üretici gerçek ölçüsü / gövde footprint'i; kaynak fotoğraf, viewBox ve preserveAspectRatio; 2D/3D terminal numarası ve koordinatları; sol/sağ etiket yönü; çakışma ve taşma; dönüş/ölçek ve kablo-uç eşleşmesi ölçülsün.
- `node scripts/catalog-visual-geometry-audit.cjs` başlangıçta 703 kaydı tarar. İlk taramada 14 uyarının tamamı `temperature-controller` dışarı taşan terminalleridir; bunlar görüntü ve katalog kanıtı olmadan kusur ilan edilmez (**REVIEW**).
- Öncelik 3NP1133 kullanıcı görsel boyut kabulü; katalog ile görselin fiziksel ölçeğini kanıtla. Üretici ölçüsü olmadan yapay küçültme/büyütme yasak. Sonrasında katalogdaki diğer açık geometri adaylarını sırayla onar.
- Her malzeme için PASS / REVIEW / HOLD ve açık kusur kimliği ayrılmalı. Geçerli malzemeyi yeniden çizme. Tespit → minimal kaynak onarımı → özgün render ve pozitif-negatif native test → yalnız PASS sonrası `[skip ci]` main + uzak blob SHA.
- WAZ5/MT031 görsel kabulleri, P3-03 otomasyon alanı, performans, SC1194 ve 3D kablo güzergâhı korunacak. Windows/Edge görsel kabulü NOT_RUN iken PASS sayılmaz.

## 2026-11-28 canlı SC331 devam kapısı — banka ve kontaktörün ayrı kabulü

- `plc-hardware-programming-src-21` SC331 özgün 8 malzeme ve 18 bağlantıyı korur; önceki X12:1→X10:9 I3 pozitif 3L+ hattına sanal KV1 röle (X12:1–A1/A2–X12:2) ve kuru NO→X10:10 I4 hattı eklendi: yeni şablon **10 malzeme/23 kablo/13 network**. Yalnız Native.solve'da 3L+ veya 3M banka besleme kesilip geri gelince yeni START gerekir. Genel PLC runtime ve eski kaydedilmiş `.odsdevre` kopyaları değişmedi.
- **Sıradaki gerçek teknik açık:** Kontaktör K1'in X12:3→A1 ve A2→0V bobin kabloları kesilip geri gelince yeni START olmadan motor yeniden çalışabilir. Yalnız K1 `contact-no` eklenince ilk START öncesi kopuk kablo karşı örneği ve NO yapışması kalır; gerçek K1 üretici modeli/NC mirror, izleme zamanlaması, bağımsız arıza modeli, motor faz dönüşü ve uygun güvenlik kontrolünün kanıtı olmadan fiziksel veya güvenlik PASS verilmez. 3M için sanal KV1 de kaynak/yapışık NO ve düşük gerilim toleransında güvenlik ürünü değildir. Genel CPU belleğini sahte temizleme uygulama.
- Gerçek Windows/Edge sahasında **yeni** KV1/3L+/3M şablonunda çizim, 23 uç/hat, Ladder, normal 3000 ms STOP, kesinti/yeniden START, kaydet/aç ve terminal görünümü **NOT_RUN / REVIEW**. Kullanıcının önceki kısayol açılış teyidi yeni SC331'i onaylamaz. P0-04 KISMİ; Golden, `[skip ci]`, Actions yasağı ve 0 doğrulanmış COMPLETE korunur.
- **Ayrı kanıtlanan zamanlayıcı/Edge planlama kusuru (28.11.2026):** SC331 STOP TOF beklerken Ladder belleğinde süre ilerlese de `Native.solve(...).timed` yanlışlıkla `false` bildiriyordu; `dist/app.js` bu bayrakla 50 ms sonraki görünür yeniden çözümlemeyi kurar. Yalnız bekleyen DTS Ladder TON/TOF/TP için `timed` bildirimi eklendi; 3000 ms normal STOP süresi, gerçek CPU belleği ve K1 kablo onarım riski değiştirilmedi. Yeni önce-FAIL/sonra-PASS hedefli testler ve K1/A1–A2 + sanal NC kısa-devre negatif risk testleri eklendi. Tam regresyon **4.944 toplam / 4.662 PASS / 281 eski FAIL / 1 Windows SKIP**; eski 281 FAIL'e yenisi eklenmedi. K1'in bağımsız mekanik kaynak-yapışması, üreticiye bağlı NC mirror/zamanlama, kısa örneklenmeyen kopma ve Windows/Edge **REVIEW/BLOCKED** kalır.
