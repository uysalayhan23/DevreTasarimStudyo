# DTS V3 — Zorunlu Ürün Bütünleşme Protokolü V1.0 (LOCKED)
12.12.2026 kullanıcı kararı. ANA, LAB, SEN, SEC, SCALE ve diğer DTS adaylarının tamamı için geçerli. Önce mevcut ürünleri birleştir; yeni bağımsız atölye açma. Mevcut güvenlik, ortak main koordinasyonu, kayıpsız birikimli geliştirme, dört ana kart ve kalite kilitlerini kaldırmaz.

## Tek gerçek envanter
[Atölye envanteri](DTS_V3_ATOLYE_ENVANTERI.md) başlangıç kaydıdır. Tüm eski sohbetler, teslim ZIP/HTML, Library, GitHub adayları, recovery ve kabul kanıtlarını fiziksel olarak incele. Her bağımsız ortamın benzersiz kimliği, sahibi, sürüm zinciri, özgün kaynak ve SHA256/blob, giriş yolu, menü yolu, geri dönüş, bağımlılıklar, kayıt şeması, paket allowlist ve kabul kanıtı kaydedilir. Tarihsel sürümü yeni ürün sayma; içerik ve davranış karşılaştırmasıyla mükerrerleri birleştir. Erişilemeyen kanıtı açık göster, silme veya uydurma.

## Bütünleşme sırası
1. Canlı main HEAD/tree/parent ve tüm diğer hatların sahipliğini doğrula. Eski tam ZIP ile main'i ezme.
2. En yeni fiziksel kümülatif adayları edin; kayıp/çatışma ve önceki kazanımları üç yönlü path/mode/blob ile karşılaştır.
3. Ana dashboard'da uygun kategoriler altında gerçek girişler, açık anlaşılır adlar ve ana menüye dönüş sağla; dört kilitli ana kartı koru. Bir modül birden fazla erişim yolu içerebilir, tek kanonik ürün kimliği korunur.
4. Yerel file:// ve BASLAT, bağımlılıklar, şema uyumluluğu, kayıt/yeniden açma, simülasyon davranışı, Türkçe görsel ve pedagojik kaliteyi koru. Ortak paket allowlist ile gerçek kaynakları dağıtıma kat.
5. Gerçek dashboard → modül → etkileşim → kayıt/açma (uygulanabilirse) → geri dönüş, Windows/Edge ve çevrimdışı kabul; pozitif/negatif testler ve yeni birleşik tree üzerinde mevcut tam regresyon/check/gate/package, CRC ve manifest. Önceki izole PASS'i birleşik PASS sayma.
6. Yetkili yayın: yalnız main, expected-HEAD, force:false, [skip ci], uzak tree/parent/blob readback. Açık kapıda REVIEW/BLOCKED; kullanıcıdan teknik işlem isteme. Yeni Actions/rerun/Work/Codex/PR/dal/force-push veya hesap ayarı değişikliği yok. Otomasyon kimlik ve zamanları değişmez.
7. Nihai teslim ancak yayımlanmış aynı paket içinde gerçek giriş ve işlevsel kabul ile tamamlanır. Bağımsız ZIP veya QA recovery, ana ürüne yayın değildir.

Durumlar: KAYNAK_BEKLENIYOR, ADAY, BAGLANTI_VAR_KABUL_ACIK, ENTEGRASYON_BEKLIYOR, BLOCKED, ENTEGRE_KABUL. Kanıt olmadan son durum atanamaz.
Her tur gerçek ilerleme, kayıp/çakışma ve sıradaki tek iş, eksiksiz devir; görünmeyen atölyeleri önce tamamla. Yeni bağımsız modül açma yasağı kullanıcı tarafından kaldırılana kadar sürer.
