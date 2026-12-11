# K4 — kalıcı Cycles ürün kurtarma paketi

Kabul edilmiş bağımsız LAB uygulamasının 35 dosyasını kayıpsız geri yükleyen kaynak paketi. Yeni render veya internet gerekmez. Python yalnız geliştirici kurtarma aracıdır; son kullanıcı uygulaması BASLAT.bat ve çevrimdışı HTML ile açılır.

Depo kökünde, hedef dizinler mevcut değilken:
```sh
python qa/k4-q2-studio/restore.py
python qa/k4-cycles-release/restore.py qa/k4-q2-studio/product qa/k4-cycles-release/product
```
Ürün dizini önceden mevcutsa üzerine yazılmaz. 17 ikili parça SHA256 ve Git SHA1, birleştirilmiş delta SHA256, CRC, 35 dosya ve 34 iç manifest kaydı doğrulanır. ZIP dış ambalajının birebir yeniden üretileceği iddia edilmez.

Kabul edilen aday: 04cf75ccf3a9b19215d65651b199fa707ec00e4f.
Actions 48825887307, render 150126838013 ve Windows 150172767551 SUCCESS.
Altı 3840×2496 gerçek Cycles renderı; özgün geometri korunur. Ubuntu Blender 4.0.2, 96 örnek maksimum, adaptif eşik .02, OIDN kapalı. Resmi paket indirme HTTP 403.
HTML SHA256 915e91d150e8c74f4ebbe8e380b2d4326bfeb43e6430dff62a0533fec5a2d99c.
Delta 12829045 bayt, SHA256 c7fdce593181dce676dd83cb0f62065b15b87e408a8d8eb230a374c31c2be103.
Özgün uygulama ZIP 44735382 bayt, SHA256 4b4ea6468abea7c9b02ba72077635dfb7f7e10e14311aa0def2798badd0cd8fd.
Windows/Edge altı görsel, offline file://, görünür BASLAT kabulü önceki adayda PASS. Tam ortak DTS regresyonu bu arşiv aktarımıyla tekrar yapılmadı; dist veya ortak runtime yayını değildir. Üreticinin özgün CAD ve ölçülmüş BRDF doğrulaması açık. Artifact ID: ürün 16552330999, render 16553005475, Windows 16552876597. Ham PNG ve dış Windows kanıt arşivleri bu delta içinde değildir. Önceki kaynaklar silinmez.
