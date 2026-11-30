# SC122 — Anten tesisatı: kaynak, native ve pedagojik kabul delili

Tarih: 2026-11-30. Ders: `installation-systems-src-11` / “Anten tesisatı temel bağlantısı”. Başlangıç `main`: `b1ed54d18957efb44f38cd486e24552cacaa29ee`. Durum: **REVIEW, COMPLETE değil**.

## Kanonik kaynak ile ölçülebilir kapsam

- `d1` / `satellite-dish` / `ANT1`, `a1` / `antenna-distributor` / `AD1`, `tv` / `tv-socket` / `TV1` — yalnız üç pasif tesisat sembolü.
- İki gerçek `SIGNAL` kablosu ve aynı iki rehber adımı: `d1/OUT → a1/IN` ve `a1/OUT → tv/IN`. Kaynaktaki beş özgün başlangıç öğretim adımı ve merkez iletken/kalkan açıklaması korunur.
- Bu bir RF kaynak/uydu yayını, koaksiyel ekran/şase devresi veya anten seviyesi ölçme simülasyonu **değildir**. Kalkanın ayrı fiziksel terminali, LNB beslemesi, RF seviye ve alım doğrulaması yoktur. Native.solve'a gerçek TV alımı/sinyal gücü veya fiziksel güvenlik başarısı atfedilemez.

## Test-first kusurlar ve onarım

1. Son öğretici katmanı SC122'ye ders dışı faz/nötr/PE quizini yazıyordu. Doğru ANT1/OUT → AD1/IN → AD1/OUT → TV1/IN yolunu ölçen soru geri geldi.
2. Güvenlik metni boştu; RF ve koaksiyel ekran/saha ölçümü sınırı görünür değildi. Kaynağı bozmadan açık uyarı eklendi.
3. Son katman pasif anten çizimini `nonWorkingDiagramWarning:false` gösteriyordu. Artık `true`, `nativeAcceptanceRequired:true`, `nativeReviewReason:RF_SOURCE_AND_SHIELD_MODEL_UNVERIFIED`.
4. Kanonik kaynakta yanlış anten/dağıtıcı/priz cihazı, ref, terminal, sinyal kablosu, rehber adımı, beş öğretim adımı veya sahte `physicalAcceptance` ile `independentPedagogicalAcceptance` geçerli sayılabiliyordu. Yalnız tam yazarlı kaynakta çalışan **fail-closed** koruma eklendi. `tutorial-source-outline.js` çıplak/özet ders fikstürü özel olarak değiştirilmedi; diğer 49 ders de etkilenmedi.
5. `tutorial-mode.js` son katman önbellek sürümü yükseltildi; korunmuş kaynak başka pakete çevrilmedi. Golden ve SC331 koduna dokunulmadı.

Yeni kalıcı test: `tests/tutorial-sc122-antenna-signal-source-preservation.test.cjs` — (i) kaynak/topoloji/pedagoji korunumu, (ii) 10 bozma/sahte kabul vakasında FAIL-CLOSED, (iii) özgün, açık hat ve yanlış uç bağlantıda pasif Native sonucu. Önce **3 test / 1 PASS / 2 FAIL** (kanıtlı RED), onarımdan sonra **3/3 PASS** (GREEN).

## Regresyon / kabul

Karşılaştırma başlatma `main`iyle tam eşleşen temiz önceki çalıştırma: `../sc121_final.tap`: **5.172 test / 4.891 PASS / 280 tarihsel FAIL / 1 SKIP**.

- Hedefli: `node --test --test-concurrency=2 tests/tutorial-next50-guidance.test.cjs tests/tutorial-sc122-antenna-signal-source-preservation.test.cjs`: **4/4 PASS**, 0 FAIL (`../sc122_target.tap`).
- Kod/şema `node scripts/check.cjs`: **PASS**, 981 sözdizimi dosyası, 132 yerel bağımlılık, 738 katalog tanımı, 75 korumalı proje.
- Kabul `node scripts/lesson-acceptance-gate.cjs`: **PASS**, kanıtlanmış COMPLETE 0, tarihsel 77/1686, 46 ders kaydı.
- Tam regresyon `node scripts/run-tests.cjs`: **5.175 test / 4.894 PASS / 280 FAIL / 1 SKIP** (`../sc122_final.tap`). Çıkış kodu 1 tarihsel FAIL'ler nedeniyle; PASS gibi raporlanmaz.
- Başlangıç bazına göre **+3 test / +3 PASS / +0 FAIL**. `not ok` test adları iki yönlü `comm` karşılaştırmasında aynı; **yeni başarısızlık adı sıfır, düşen tarihsel başarısızlık adı sıfır**. 280 başarısızlık önceden vardı; otomatik olarak düzeltildi denmez.

Gerçek Windows/Edge çizim ve kaydet-yeniden açma, bağımsız pedagojik değerlendirme, üretici katalog bilgisi ve fiziksel RF/koaksiyel ölçümleri **NOT_RUN**. `LESSON_PROGRESS.json` statüsü **REVIEW**; `verifiedCompleteCount=0`, geçmiş sıralı gösterge `77/1686` korunur.

**SC331 K1 açık risk:** K1 A1/A2 kontrol kablosu yeniden bağlandığında PLC çıkışı hâlâ aktif olabilir ve motor yeni START olmadan yeniden çalışabilir. SC122 bu riski çözmez; negatif testler veya simülasyon sonucu fiziksel güvenlik garantisine çevrilmez.

Teslim kuralı: değişmeyen uzak `main` beklenen SHA (`expected_sha`) ile yalnız ileri-sarma, `[skip ci]`; **Actions çağrısı, force-push ve Golden değişikliği yok**. Saatlik otomasyonun güncel HEAD'i commit/ref güncellemesi öncesi yeniden doğrulanır.
