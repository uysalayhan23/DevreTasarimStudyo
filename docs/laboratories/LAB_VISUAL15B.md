# VISUAL15-B — Transformatör gerilim düşümü ve anlık enerji deneyi

VISUAL14 paralel atölyesinde akım paylaşımı, P/Q, güç üçgeni ve enerji sayacı vardır. Yeni panel bunları tekrar hesaplayan bir devre çözücüsü değildir. DTSLabAdvanced.parallel ve DTSLabPower.Analyzer ile mevcut sanal ölçüm kapısını kullanır; motor VISUAL15-A değişmez.

- Trafo A/B kolunda sekondere indirgenmiş iç kaynak E, bara V ve fiziksel akım I kullanılarak E=V+RI+jXI çizilir. Küçük düşümler ayrı büyütülmüş vektör alanındadır; V ve I ayrı ölçeklerdedir. Yük kolunda iç kaynak veya seri kayıp gösterilmez.
- Seçilen faz ve kol için RMS V/I fazörleri 50 Hz temsili zaman imlecinde döndürülür; u=√2 Re(V exp(jωt)), i=√2 Re(I exp(jωt)). Tek faz p=u·i; toplam p üç fazın gerçek anlık çarpımlarının toplamıdır. Dengeli sinüste toplam sabittir. Net çevrim enerjisi P/50 J, anlık geri akışla net enerji karıştırılmaz.
- P/Q/|S| Analyzer ölçümünden gelir; ters prob referansı P/Q ve anlık akımı tersler, |S| ve fiziksel kaynak dengesi değişmez. İç kaynak aktif gücü = bara aktif gücü + seri bakır kaybı. Q dengesi seri reaktans tüketimini içerir; |S| büyüklükleri doğrudan toplanmaz. Canlı ekran enerji kapısına bağlı, ayar değişiminde veya geçersiz bağlantıda ölçümler temizlenir.
- Eğitim sınırı: dengeli sinüsoidal RMS eşdeğer, 50 Hz temsili zaman; iç kaynak primer ölçümü değildir. Nüve kaybı, gerçek verim, sıcaklık, transient ya da gerçek saha izni modellenmez. Hareketli akış işaretleri fiziksel enerji parçacığı değildir. Çevrimdışı; gerçek Windows/Edge, fiziksel ve bağımsız kabul NOT_RUN.

Yalnız LAB kaynakları, küçük pakette hedefli test. Birleşik tam regresyon büyük paket sonunda; main yazımı yok.
