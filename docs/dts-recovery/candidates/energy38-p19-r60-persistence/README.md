# ANA Energy38 P19 R60 — kalıcı teslim ve kurtarma

Kullanıcının 10.12.2026 yeni talimatı: önceden üretilen fiziksel dosyaları koru, nihai kazanımları repoda sakla. Bu ANA-only kurtarma dizini, uygulama kaynak yayınından ayrıdır; main'e uygulama yazma yetkisi değildir.

## Mevcut durum
Üç özgün R60 erişim devir dosyası yerel SHA256 ve Git blob ile doğrulanıp aynen saklanır. recovery-index.json içindeki eksik R59 ve P19-R21 pinleri tarihsel bildirimdir; arşiv veya gerçek kaynak yedeği değildir. R60 BLOCKED; R61 yok. Yeni ürün/test yok. R59 tam iç zincirini elde etmeden eski kaynakla ikame veya sahte birleşim yok.

## Bundan sonraki nihai kazanımlar için kalıcı teslim kapısı
1. Önce fiziksel özgün girdileri salt okunur koru; dosya adı, bayt sayısı, SHA256, varsa Git blob ve özgün kaynak zinciri kaydet. Eski arşivi silme, yeniden sıkıştırıp özgün diye sunma veya üzerine yazma.
2. TESPİT ET–ÜRET–GELİŞTİR–DOĞRULA–TESLİM ET. Gerçek yeni kaynak, hedefli pozitif/negatif kabul, manifest ve eksiksiz devir üret. CGI V1.0 19 madde ve Q1–Q4 ayrı kanıt. Native NOT_RUN, file BLOCKED sınırları kanıtsız değiştirilmez.
3. Nihai kabul edilmiş aday kazanımlarını, gerçek fiziksel kaynak ve arşiv baytlarını, test/manifest/devir dosyalarını mevcut main'de yalnız ANA'ya ait ayrı immutable kurtarma dizininde arşiv olarak sakla; runtime/dist uygulama yayınına karıştırma. Önceki adayların üzerine yazma. Tam kabul ve ayrı açık izin olmadan uygulama kaynaklarını main'in çalıştırılabilir yollarına yazma. Gerekirse aday arşivini .zip veya kayıpsız base64 parça dosyaları olarak sakla; parça düzeni, boyut, SHA256 ve restore yöntemi açık olmalı. İzinli aktarım ve boyut sınırlarına uy; engeli aşma.
4. Uzak arşivi ve tüm manifest girdilerini bağımsız geri oku; gerçek byte SHA256, ZIP CRC, manifest ve gerekiyorsa parça birleşimi doğrula. Yalnız hash listesi veya sandbox yolu kalıcı fiziksel teslim değildir. Erişim/geri okuma doğrulanmazsa NOT_PERSISTED/BLOCKED kaydet; sonraki tur başlamadan önce kayıp riskini bildir. Başarılı teslimden sonra Git commit, tree, parent, dosya yolu ve blob kimlikleri devre yazılır.
5. Tek repo/tek main, canlı HEAD/tree/parent, üç yönlü blob/mode karşılaştırması, yalnız yetkili ANA arşiv yolları, [skip ci], expected-HEAD force=false ve uzak readback. Golden, SC331 REVIEW/BLOCKED, SC147 A REVIEW/B, LAB/SEC/SEN ve otomasyonlar değişmez. Work, Codex, Actions, PR, yeni dal, force-push, izinsiz silme, ücret ve yönetici engelini aşma yasak.
6. Bu dizin yalnız süreklilik kaydıdır. R59 ve P19-R21 özgün kaynakları ancak sabit pinleri ve tam iç zinciri doğrulandıktan sonra R60 geliştirmesine alınır. Yeni erişim kanıtı yokken başarısız aramaları tekrarlama. Kullanıcıdan teknik işlem isteme.
