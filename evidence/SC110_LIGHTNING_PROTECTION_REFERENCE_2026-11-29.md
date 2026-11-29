# SC110 — Yıldırımdan korunma iniş hattı: yalnız kavramsal referans

Tarih: 2026-11-29. Başlangıç uzak `main`: `8451599f3bf673618a2f4dee05e27b9d76fd45ac`.

## Kanıtlanan gerçek pedagojik kusur

`installation-grounding-src-09` dört özgün adımda yakalama ucu, iniş iletkeni, topraklayıcı ve bina PE ağı ilişkisini kavramsal biçimde açıklıyor. Son `tutorial-grounding-first10-specific.js` katmanı bu özgün dört adımı genel üç adıma indirgiyor, gerçek yıldırımdan korunma sistemi ve PE ağı arasındaki sınır uyarısını ve quiz'i değiştiriyordu. Önce yazılan pozitif kaynak koruma testi FAIL oldu.

Kaynakta yalnız `pg0/tutorial-conductor-cable/X1` ve `pg1/terminal-2/X2` referansı, **0 kablo, 0 junction, 0 bağlantı adımı** vardır; yakalama ucu, tamamlanmış iniş güzergâhı, toprak elektrodu ve gerçek fiziksel yıldırım koruma tasarımı yoktur.

## Dar onarım ve olumsuz örnekler

- Dört özgün adım, yıldırım akımı/PE ayrımı, standarda göre kesit ve iniş güzergâhı tasarımı uyarısı yalnız kaynak kimlikleri, referanslar, malzemeler, sıfır kablo ve üç açık kabul kapısında korunur.
- Sahte yakalama ucu, uydurma kablo, başka iletken/klemens, ürün veya ref değişimi, eksik malzeme, sahte bağlantı adımı, fiziksel/Windows/bağımsız kabulü PASS sayma, PE-yıldırım uyarısını silme ve quiz yanlışlığı durumları orijinal güvenlik anlatımını devralamaz.
- Ortak pedagojik JS nedeniyle SC102–SC109 kaynak SHA'ları yenilenir; SC110 `REVIEW`. Doğrulanmış COMPLETE 0/1686 ve tarihsel 77 korunur. `tutorial-mode.js` cache sürümü yükseltilir.
- SC331 K1 A1/A2 geri bağlanınca START olmadan motor çalışma tehlikesi **REVIEW/BLOCKED**; kod ve kanıt değiştirilmez.

Gerçek Windows/Edge, bağımsız pedagojik/3D, üretici onayı, fiziksel yıldırım/PE ve topraklama uygunluğu **NOT_RUN**. Kaynak bir güvenlik sertifikası değildir.

## Test-first ve regresyon

Özgün dört adım ve ledger koruma testleri onarım öncesi FAIL. Temiz başlangıç `main` ile onarılmış tam regresyonun başarısız test adları teslimden önce karşılaştırılır.

- SC102–SC110 hedefli testler: **136/136 PASS** (SC110 19 yeni test).
- Temiz `main` tam regresyonu: **5.102 test / 4.821 PASS / 280 FAIL / 1 SKIP**.
- Onarılmış sürüm tam regresyonu: **5.121 test / 4.840 PASS / 280 FAIL / 1 SKIP**.
- `not ok` başarısız test adları birebir karşılaştırıldı: **0 yeni FAIL adı**.
- `node scripts/check.cjs`: PASS; `node scripts/lesson-acceptance-gate.cjs`: PASS (`lessons=0`, tarihsel `77/1686`).
- 280 tarihsel başarısızlık çözülmüş sayılmaz; fiziksel yıldırım/PE ve Windows/Edge kabulü verilmedi.
