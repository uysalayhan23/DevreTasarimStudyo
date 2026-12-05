# VISUAL15-A — Asenkron motorun enerji dönüşümü ve fazör deneyleri

## Tespit ve kapsam
VISUAL14 dinamik motor ekranında gerçek RMS eşdeğer devre, rotor dinamiği, tork/hız geçmişi ve hareketli kesit var. Ancak P, kayıplar ve dönüşüm sadece sayısal okunuyordu; kompleks akımlar fazör ve anlık grafik olarak sunulmuyordu. Bu tur yalnız dinamik motor ekranını genişletir. DTSDynamicMotor çözümleyicisi ve önceki VISUAL14 modülleri değiştirilmez.

## Deney
- Enerjiyi aç; durgun rotorda Pg = Pcu2 ve elektromekanik dönüşüm sıfır. +0,1 s ile mekanik zamanı ilerlet; rotor hareket ederken dönüşümü gözlemle.
- Akım okları faz gerilimini referans alır. I1, statora indirgenmiş I2, Ic=V/Rc, Im=V/(jXm) gerçek kompleks değerlerden. RMS fazörler döndürülür; anlık izdüşüm √2·Re(I·e^(jθ)). Faz referansı birim yön; volt ve amper ortak ölçek değildir.
- Faz imleci 0–360°; periyot gerçek f değerinden 1/f. Yavaşlatılmış fazör animasyonu mekanik zamandan bağımsızdır. Giriş akımı = rotor + demir kaybı + mıknatıslanma akımı; anlık toplam kalıntısı gösterilir.
- P=Pst+Pfe+Pg; Pg=Pcu2+Pm. Pm elektromekanik dönüşüm gücüdür, mil çıkış gücü veya doğrudan verim değildir. Rotor kinetik enerjisi Jω²/2, mekanik durumdan türetilir. Enerji kesilirse elektriksel güçler sıfır, fazör/izler temiz, rotor kinetik enerjisi kalabilir. Geçersiz ayarda ölçüm yok.
- Akış çizgilerinin kalınlığı P oranında (minimum görünürlük 1 px); hareketli işaretler ortalama aktif gücün yönünü temsil eder, anlık güç veya fiziksel enerji parçacıkları değildir.

## Sınırlar
Dengeli kararlı RMS eğitim modeli, her mekanik adımda yeniden çözüm; üretici verisi veya elektromanyetik kalkış geçici rejimi, sıcaklık, rejenerasyon ya da fiziksel test değil. Ağ bağımlılığı yok. Mevcut güç modelleri korunur. Windows/Edge gerçek cihaz kabulü NOT_RUN. Yeni birleşik tam regresyon, büyük paket sonunda yapılır. Golden/SC331/SC147/ANA/SEC/SEN korunur.
