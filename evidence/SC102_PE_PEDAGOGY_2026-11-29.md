# SC102 PE dersi — doğrulanmış kaynak onarımı

- Başlangıç uzak `main`: `8c80ee870e207b0d2798ea1b3201cdf251773133`.
- Hata: `installation-grounding-src-01` dersi, özgün G1/PE → XPE1/1 → XPE1/2 → PE1/PE güzergâhını beş özel adımda anlatırken son `tutorial-grounding-first10-specific.js` katmanı bunu üç genel kavram adımına indiriyordu.
- Onarım: Yalnız kanıtlı üç bileşen kimliği/türü, iki PE hattı ve uçları tam eşleşiyorsa özgün beş adım ve açıklama korunuyor; benzersiz quiz kalıyor. Eksik kablo, değiştirilmiş pin veya cihazda kavramsal REVIEW koruması devam ediyor.
- Pozitif native: özgün topoloji ve beş adım değişmedi; `Simulation.solve` kararlı, blocked=false, shortCircuit=false; başka enerji taşıyan L/N hattı kurulmadı.
- Negatif native: cihaz değiştirme, terminal yönü değiştirme ve kablo çıkarma karşı örnekleri özgün deneyin kanıtını devralamıyor.
- Kabul sınırı: Bir PE çizimi gerçek koruma düzeninin açmasını, elektrot direncini veya dokunma gerilimini kanıtlamaz. Windows/Edge, görsel, fiziksel ve pedagojik bağımsız kabul NOT_RUN/REVIEW; COMPLETE değil. SC331 K1 mekanik kaynak-yapışması ve gerilim geri dönüş riskleri açık.
- Golden, SC1194 HOLD, 3000 ms STOP, 0/1686 COMPLETE, 77 tarihsel sıra ve Actions yasağı korunur.
