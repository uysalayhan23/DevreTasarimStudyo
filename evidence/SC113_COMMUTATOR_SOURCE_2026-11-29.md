# SC113 — Komütatör ile iki lamba: iki bağımsız kolun pedagojik korunması

Tarih: 2026-11-29. Başlangıç uzak `main`: `efe2a498133d2aeb6a4e7516155ef1cc026092aa`.

## Kanonik kaynak ve kusur kanıtı

`installation-systems-src-02` sanal şeması dört cihazı (`g1/supply-1p/G1`, `s/wall-commutator/S1`, `h1/ceiling-light/H1`, `h2/lampholder-e27/H2`) ve **altı** kabloyu içerir: `g1/L→s/1`, `g1/L→s/3`, `s/2→h1/X1`, `s/4→h2/X1`, `h1/X2→g1/N`, `h2/X2→g1/N`. Kanonik kaynakta **beş** adım iki bağımsız anahtar kolunu, ayrı lamba beslemesini ve ortak nötr dönüşünü açıklar; lamba akımı/gücü uydurulmaz.

Son yükleme katmanı `tutorial-installation-first10-specific.js` SC113'ün hedefini, beş adımını, açıklamasını ve quizini konu dışı **“Kolon hattı ne taşır?”** üç adımlı genel karta dönüştürüyordu. Önce yazılan koruma testleri özgün anlatım kaybında **FAIL**, cihaz/terminal/adım sahteciliğini reddetmeyen kapıda **FAIL** verdi. `tutorial-installation-source-batch-s.js` içinde önceki kaynak-gerekçeli iki bağımsız kola özgü quiz zaten bulunuyordu; son yüklemede kaybolmuştu.

## Dar onarım ve native sınır

- Son katman SC113 için yalnız tam kanonik dört cihaz kimliği/türü/ref, altı yönlü terminal-kablo çifti, altı kaynak bağlantı adımı ve beş özgün öğrenme adımı varsa kaynak pedagojisini korur; aksi halde kaynak uyuşmazlığı hatası verir.
- Kaynakla uyumlu **“Komütatörün iki kolu hangi işi yapar?”** quizi kaynak batch'indeki özgün seçeneklerle yeniden uygulanır. Doğru cevap H1 ve H2'yi ayrı ayrı anahtarlamaktır; olmayan amper/enerji ölçümü uydurulmaz.
- Native `switchStates.a/b` için **00→iki lamba sönük, 10→yalnız H1, 01→yalnız H2, 11→iki lamba yanık**; dört durumda da çözüm kararlı, kısa devresiz ve blokajsız. Sadece ortak `state` kontrolünü ayrı kol kanıtı saymadık.
- SC112'nin aynı ortak dosyadaki kaynak blob SHA'sı ledger'da güncellendi; SC114–SC121 genel kartları değiştirilmedi; önbellek sürümü yenilendi.
- SC113 **REVIEW**. Windows/Edge ve bağımsız pedagojik, gerçek AC tesisat/PE ve fiziksel koruma kabulü **NOT_RUN**. SC331 K1 A1/A2 geri bağlama riski **REVIEW/BLOCKED** olarak kalır.

## Test-first ve regresyon

Yeni üç kaynak/negatif/native testinde onarım öncesi **2 FAIL / 1 PASS**, onarım sonrası **3 PASS**. SC112/SC113 ve ortak kaynak testi **7/7 PASS**.

- Temiz başlangıç `main`: **5.145 test / 4.864 PASS / 280 FAIL / 1 SKIP**.
- Onarım sonrası: **5.148 test / 4.867 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları birebir kıyaslandı: **0 yeni FAIL adı**; 280 tarihsel FAIL çözülmüş sayılmaz.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
