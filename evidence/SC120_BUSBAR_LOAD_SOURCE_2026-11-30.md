# SC120 — Bara çıkış tapı, F1 ve R1: gerçek öğretici devrenin korunması

Tarih: 2026-11-30. Başlangıç uzak `main`: `16e112e758df0dda5e8f214a4453715b324f3abe`.

## Kanonik kaynak ve kanıtlanan hatalar

`installation-systems-src-09` gerçek, dört kablolu **sanal** devredir: `g1/supply-1p/G1`, `bt/one-line-bus-tap/BT1`, `f1/mcb-1p/F1`, `r1/resistor/R1 (1000 Ω)`. Tam hat: `g1/L→bt/1`, `bt/2→f1/1`, `f1/2→r1/1`, `r1/2→g1/N`. Dört kaynak rehber adımı ve **beş** özgün öğretim adımı bulunur. G1 230 V RMS ve R1 1 kΩ **kuramsal** kabulünde I=0,23 A, P=52,9 W; bunlar cihaz üzerinde fiziksel olarak ölçülmedi.

- Son `tutorial-installation-first10-specific.js` yüklemesi, BT1–F1–R1 açıklamasını, beş adımı ve MCB açma eğrisi/güç dayanımı uyarısını silip **üç genel adıma** ve devrede bulunmayan **RCD/kaçak akım koruması** sorusuna dönüştürüyordu.
- Kanonik kaynak `safety` alanı boştu; 230 V teorik sanal devrenin gerçek tesisat/güç dayanımı uyarısı ders içinde ayrıca görünür değildi.
- Yeni üç testin ilk koşumunda **2 FAIL / 1 PASS**: son katman kaynak/pedagoji koruması ve sahte topoloji reddi FAIL; özgün native çözüm PASS.

## Dar onarım, negatif ve pozitif kanıt

- SC120 için son katman, dört ID/tür/ref, 1000 Ω direnç değeri, dört tam yönlü terminal/kablo ve L1/N rollerini, dört rehber adımı, beş öğretim adımını ve kaynak açıklamasının teorik güç/akım sınırını **fail-closed** korur.
- Beş adım, açıklama, özgün proje ve dört kablo değiştirilmedi. Quiz BT1/2→F1/1→F1/2→R1/1 gerçek faz yoluna bağlandı. `safety` alanına 230 V AC, yetkin kişi, **0,23 A ve 52,9 W teorik hesabı**, MCB açma eğrisi, PE ve gerçek direnç watt dayanımının doğrulanmadığı açıklaması eklendi.
- Dokuz sahte durumun her biri reddedilir: F1'i sahte RCD yapma, BT1 ref'i, 1 kΩ değerini değiştirme, yanlış kablo uçları, yanlış kaynak rehber adımı, öğretim adımı kaybı, uydurulmuş pedagojik/fiziksel kabul.
- Native `Simulation.solve`: F1 `state=false` (sanal kapalı) iken R1 **ON**, 230 V ve 0,23 A sanal sonuç; F1 `state=true` (açık) veya dört telden biri kesikse **OFF/0 A**; doğrudan F1/2→G1/N bypass'da **shortCircuit=true**. Sanal F1 modeli **üretici trip eğrisi veya 52,9 W fiziksel direnç gücü garantisi** değildir.
- Çapraz native incelemede genel `current-model` sıfır ohm girişi 1 kΩ varsayımına düşürebilir; SC120'nin gerçek 1 kΩ kaynak değeri değiştirilmedi, genel malzeme/fiziksel kabul bu bulgu nedeniyle **REVIEW** kalır. Fiziksel kısa devreye karşı koruma iddiası üretilmedi.

## Koruma ve kabul

SC120 **REVIEW**, gerçek Windows/Edge, kayıt-yeniden açma, bağımsız pedagojik ve fiziksel/üretici/PE kabulü **NOT_RUN**. **COMPLETE değil**; 0/1686 tam sertifika korunur. SC331 K1 A1/A2 kablo onarımındaki yeni START'sız yeniden çalışma riski **REVIEW/BLOCKED** kalır. Golden, Actions ve force-push değişmez.

Kullanıcının 2026-11-30 çok ajanlı ana çalışma kararı, mevcut MQ-00/MQ-12/MQ-13 düzeniyle uyumlu olarak `AGENTS.md` içinde kalıcı kural hâline getirildi. Altı ajan kaynak/topoloji, native, pedagoji, negatif QA, GitHub sürekliliği ve ayrı test-first yazımı üstlendi; tek kaynak onarımı merkezden yapıldı. Saatlik otomasyonun zamanlaması değiştirilmedi.

## Test-first / regresyon

- Yeni üç test: **2 FAIL / 1 PASS → 3/3 PASS**.
- SC112–SC120 ve komşu öğretici/native korumalar: **30/30 PASS**, `--test-concurrency=2`.
- İlk eşzamanlı hedefli koşumda, büyük tam regresyonun kaynak kullanımı nedeniyle üç eski test dosyası sonuç üretmeden kapandı; bu kaynak kusuru sayılmadı. Sınırlı eşzamanlılıkla aynı komşu paket temiz biçimde 30/30 PASS vererek yeniden doğrulandı. İlk eşzamanlı tam taban koşumu da eksik test işlemiş olduğundan geçerli baz alınmadı; temiz tek başına karşılaştırma esastır.
- Tek başına doğrulanan temiz başlangıç `main`: **5.166 test / 4.885 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.169 test / 4.888 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adlarının birebir kıyası: **0 yeni FAIL, 0 kaybolan FAIL**; 280 tarihsel başarısızlık çözülmüş sayılmaz.
- `node scripts/check.cjs`: **PASS** (979 sözdizimi dosyası, 132 yerel bağımlılık, 738 tanım, 75 korumalı proje).
- `node scripts/lesson-acceptance-gate.cjs`: **PASS** (`lessons=0`, tarihsel `77/1686`, `records=44`). Gerçek görsel/donanım kanıtı olmayan ders COMPLETE sayılmadı.
