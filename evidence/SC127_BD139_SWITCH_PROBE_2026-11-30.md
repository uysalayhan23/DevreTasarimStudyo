# SC127 — BD139 anahtar ve gerçek UNI-T serbest prob: test-first onarım kanıtı

Tarih: 2026-11-30. Ders `electronic-switching-src-04`, “Transistörün anahtar olarak kullanımı”. Başlangıç canlı uzak `main`: `a354bef73c268a4fc44402b7ac4bdd54a1b9a284`, ağaç `32f8494fd1c8a81892ef1322e23d80fa04ec1028`. Ders kararı **REVIEW**, bağımsız COMPLETE değildir.

## Kanonik kaynak / gerçek yükleme

`dist/tutorial-pedagogy.js` içindeki gerçek özgün ders, **8 bileşen/8 kablo/8 bağlantı rehberi/7 başlangıç adımı** tanımlar. Başlıkla eşleşen sanal yük transistör anahtarlamasıdır; `dist/simulation.js` içinde aynı ders kimliğine bakan eski **5 V Arduino motor** özel modeli bununla aynı devre değildir ve bu çalışma için kanıt sayılmamıştır.

| Bileşen | Özgün kaynak tanımı |
| --- | --- |
| G1 | `arduino-bench-supply`, sanal **24 VDC / 1 A** |
| S1 | `push-no` normalde açık, başlangıçta bırakılmış |
| RB | `resistor`, **4.700 Ω** beyz sınırlama |
| Q1 | `bd139-npn`, katalog **B/C/E** |
| RL | `resistor`, **1.000 Ω** kolektör yükü |
| V1 | `unit-ut33d-plus`, DCV kademe 4 |
| PRV1 | kırmızı serbest prob, temas `Q1/C` |
| PBV1 | siyah serbest prob, temas `G1/M` |

Sekiz tam terminal bağlantısı ve kaydedilen rolü: `G1/P→RL/1 +24V`; `RL/2→Q1/C SIGNAL`; `Q1/E→G1/M 0V`; `G1/P→S1/13 +24V`; `S1/14→RB/1 SIGNAL`; `RB/2→Q1/B SIGNAL`; `V1/V→PRV1/PLUG MEASURE`; `V1/COM→PBV1/PLUG MEASURE`. Probun `TIP` teması ayrı kablo yerine kayıttaki `probeTarget` ile çözülür; malzemeler sekiz gerçek tür/ID ile eşleşir.

## Kanıtlı kusurlar ve dar onarım

1. Kaynak üstündeki quiz genel röle bobini/NO-NC seçeneklerine dayanıyor, BD139 beyz/kollektör anahtarlamasını sınamıyordu.
2. Öğretici, `S1/14→RB/1→RB/2→Q1/B` ve V1 kırmızı/siyah prob temaslarını adım adım açıklamıyor; tek G1 beslemesine rağmen iki ayrı kaynak ayrımını öneriyordu. Güvenlik metni boştu.
3. `dist/tutorial-next50-guidance.js` SC127 gerçek kaynağında 21/21 bağımsız sahte referans/230 V/yanlış B-C-E/direnç/prob/yanlış kabul müdahalesini reddetmiyor, `nonWorkingDiagramWarning=false` kalıyordu. Kaynak 8 bileşen/8 kablo ve sekiz terminal rehberi olduğu halde doğru topoğrafi korunmuyordu.
4. `dist/multimeter.js` SC127'yi serbest prob temas korumasına katmıyordu: boş/yanlış prob hedefinde veya açık RL→Q1/C kolunda, Native `0,0 V` ve uyarı olmadan geçerli okuma gösteriyordu.

Onarım: yalnız tam yazarlı SC127 için gerçek kaynak `id/typeId/ref`, G1 24 V/1 A, RB 4700 Ω, RL 1000 Ω, B/C/E bağlantı çiftleri ve roller, 8 malzeme, 8 kaynak rehberi, iki `probeTarget`, 7 özgün başlangıç adımı ve sahte kabul bayrakları **fail-closed** korunur. Özgün ilk 5 öğretici adım, `summary`, `explanation` ve `learningGoal` korunup anlatım 10 konuya özgü beyz/kollektör/UNI-T/sonuç adımına genişletildi. Konuya özgü S1 OFF→ON→OFF quiz'i ve 24 V sanal/fiziksel-üretici sınırı eklendi. Eski altı bileşenli 5 V Arduino motor kaynak taslağına SC127 kanonik kapısı uygulanmaz; çıplak 50-ders rehberi ve Arduino komşu testleri korunur.

Ölçümde yalnız SC127 V1 `DCV/ACV` probu `Leads.resolve` ile gerçek terminal temasına sahip olmalıdır. Temassız/yanlış prob `OL` ve uyarı verir. Kırmızı prob hâlâ Q1/C ve siyah G1/M üzerindeyken RL besleme/kollektör veya E/M yolunda açıklık varsa yüzer kolektöre **OL** ve açık sebep gösterilir; kullanıcı kırmızı probu geçerli G1/P noktasına taşıdığında gerçek sanal 24 V okumaya devam edebilir. Böylece genel serbest prob davranışı değiştirilmez. Çevrimdışı `dist/index.html` multimetre cache anahtarı ve `dist/tutorial-mode.js` ders katmanı cache anahtarı birlikte yenilendi. Paylaşılan guidance blob'u değiştiğinden SC122/SC123/SC126 ve SC127 kaynak SHA kayıtları birlikte eşitlendi.

## Kanıtlı Native ve kabul sınırı

Yeni test: `tests/tutorial-sc127-bd139-source-probe-preservation.test.cjs`.

- **RED**: 4 test / **1 PASS / 3 FAIL**; doğru sanal Native davranış zaten PASS, diğer üçünde pedagojik açıklama, 48 kaynak/yalan kabul negatifleri ve yedi sahte `0 V` ölçümü FAIL.
- **GREEN**: **4/4 PASS**; **48** değiştirilmiş eleman/terminal/rol/quiz/sahte kabul vakası fail-closed reddedildi. **7** geçersiz prob veya yüzer kolektör ölçümü `OL` + anlamlı uyarıya dönüştü.
- Gerçek `Native.solve`, özgün 24 V/1 A G1, 4,7 kΩ RB, 1 kΩ RL ve BD139 devresinde S1 OFF→ON→OFF için `Q1` kesim→iletim→kesim, V1 yaklaşık **23,9976 V→0 V→23,9976 V**, RL iletim akımı yaklaşık **0,024 A**. Kontrol besleme, beyz ve E dönüş hattı kopmaları transistörü iletime geçirmez; iki UNI-T soket kablosu kopunca `OL`. Çözüm stabil, kısa devresiz ve engellenmesiz.
- Yanlış fiziksel çıkarım uyarısı: RB'yi 100 MΩ'a büyütmek bile mevcut sanal eşik modelinde Q1'i ON bırakabiliyor; bu model gerçek BD139 hFE, VBE/Ib, VCE(sat), termik yük, güvenli direnç güç değeri veya ürün kalibrasyonu kanıtı değildir. 24 V/1 kΩ için ideal üst sınır yaklaşık 24 mA / 0,576 W olabilir, fakat RL'nin gerçek watt sınıfı kaynakta belirtilmemiştir.
- `node scripts/check.cjs`: **PASS**; 986 syntax / 132 bağımlılık / 738 katalog / 75 korumalı proje.
- `node scripts/lesson-acceptance-gate.cjs`: **PASS**; 0 COMPLETE, tarihsel 77/1686, 51 ilerleme kaydı.
- Hedefli/komşu `../sc127_target_staged.tap`: **57 test / 57 PASS / 0 FAIL / 0 SKIP**. SC127 48 mutasyon, SC126 43 mutasyon, SC122–123 özgün şema, SC082–084/101 boş prob, eski 5 V Arduino BD139 koruması, çıplak 50-ders rehberi ve WP-019 Windows paket sınırı birlikte doğrulandı. İlk hedefli çağrıda yeni dosyalar henüz Git indeksine alınmadan WP-019 üç geçici `FAIL` üretmiş, eski SC082 önbellek fixture'ı da yeni `multimeter.js` revizyonu nedeniyle bir testte `FAIL` vermişti. Teslim dosyaları `git add` ile izlendi, SC082 fixture yalnız doğru yeni cache anahtarına eşitlendi; ardından tüm 57 test temiz geçti. Ürün kodunda paketleme bypass'ı yapılmadı.
- Tam SC126 başlangıç bazı `../sc126_final_staged.tap`: **5.187 test / 4.906 PASS / 280 tarihsel FAIL / 1 SKIP**. Tam SC127 final, teslim için tüm dosyalar Git indeksindeyken `node scripts/run-tests.cjs` ile `../sc127_full_staged.tap`: **5.191 test / 4.910 PASS / 280 FAIL / 1 SKIP**. İki test raporunun `not ok` adları iki yönlü küme karşılaştırmasında **birebir aynı**: **0 yeni FAIL adı / 0 eksilen tarihsel FAIL adı**, +4 yeni test / +4 PASS. Komutun sıfır olmayan test exit kodu 280 tarihsel FAIL'dendir; tüm testlerin PASS olduğu iddia edilmez.

Gerçek Windows/Edge, terminal/3D görsel, quiz ve kaydet-yeniden açma, üretici, gerçek fiziksel ve bağımsız pedagojik kabul **NOT_RUN/REVIEW**; yeni COMPLETE **0/1686**, tarihsel sıralı **77/1686** korunur.

**SC331 K1 A1/A2 ayrı açık risk:** PLC Q aktif kaldığında fiziksel kontaktör kablosu geri bağlanırsa motor yeni START olmadan çalışabilir. SC127 sanal BJT prob onarımı buna ilişkin güvenlik kapısı değildir. SC331 3000 ms normal STOP, Siemens 3RH2911 NC21/22, Golden v1.18.0 ve önceki kabul kayıtları değişmez.

Saatlik otomasyon her saat 26. dakikada çalışır; canlı uzak HEAD teslim öncesi yeniden okunacak, yalnız `[skip ci]` `expected_sha`/`force:false` hızlı ileri sarma kullanılacak, GitHub Actions, geçici dal ve force-push kullanılmayacaktır.
