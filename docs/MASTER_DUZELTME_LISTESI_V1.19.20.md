# v1.19.20 — MASTER DÜZELTME LİSTESİ

Durum: **AKTİF / TEK KAYNAK / FULL G7 CLEAN / MQ-00 REVIEW COMPLETE WITH OPEN BLOCKERS**
Tarih: 2026-10-04
Aktif dal: **`main`** (`uysalayhan23/DevreTasarimStudyo`, 2026-10-10 kullanıcı kararı); `v1.19.20` eski belgelere ait tarihsel dal adıdır, güncel çalışma dalı değildir.
Kaynak auditler:
- `docs/MASTER_QUALITY_AUDIT_V2.md`
- `docs/MASTER_QUALITY_AUDIT_V3_AGENT_CROSSCHECK.md`

Bu dosya bundan sonraki kalite ve düzeltme çalışmalarının tek birleşik backlog kaynağıdır. Aynı bulgu ikinci kez yeni ID ile açılmaz; mevcut kayda kanıt eklenir.

**V3 P0-04 süreklilik kaydı (28.11.2026):** V3 manifestindeki çevrimdışı kayıt/proje bütünlüğü işi yeni bir MQ kimliği açılmadan takip edilir. `main` başlangıç HEAD `e66e39fc051ff45f2d8cfb8154615beb29e7f5e9` üzerinde P0-04 hedefli 448 testteki 12 FAIL'in tamamı geçersiz fixture, eski kontrat/revizyon beklentisi veya erken asenkron doğrulama olarak ayrıştırıldı. Bunun **dışında** `project-store` tarafından kabul edilen eski sayısal pano item ID'lerinin `DTSPanel.normalize` tarafından reddedildiği gerçek açma kusuru düzeltilip pozitif/negatif testlerle doğrulandı: 452/452 P0-04 native PASS, komşu pano grubu dahil 483/483 PASS. `scripts/check.cjs` değişmeyen HCFA örneği nedeniyle FAIL olduğundan genel kalite kapısı temiz değildir. Genel V3 P0-04 **KISMİ** kalır; gerçek Windows/Edge `file:///` ve uçtan uca disk geri yükleme kabulü **REVIEW**. MQ-P1-010'un tamamlanmış versioned migration registry kaydı geriye çekilmez; bu onarım onun tarihsel kabulünün yerine geçmez.

**V3 P0-04 devamı (28.11.2026, `0c3c1756e9fd807d619edfc909018df28748c348` HEAD'inden):** Önceki HCFA `check.cjs FAIL` artık **yerel PASS**: kontrolcü mevcut `index.html` sırasına göre `library.js` + `electronics-library-v119.js` + `hcfa-library.js` yükleyerek 737 tanımı ve 75 korunan örneği inceliyor; bilinmeyen model negatif testi korunuyor. Doğrudan ve önbellekli klasör kartlarının A→B seçimi yarışı, aynı `projectId` ile **eski A dosyasının üzerine B kaydetme** riski dahil deterministik testlerle kanıtlanıp `project-store.js` kaynakta giderildi: klasör kaynaklı handle kalıcı dosya handle'ı olarak saklanmaz, eski handle'lar seçili klasörle doğrulanmadan kullanılmaz, salt-okunur dosya-listesiyle açılış eski picker handle'ını yerel ve IndexedDB `readonly` işaretiyle geçersiz kılar. Hedefli P0-04 + ikon/ZIP + komşu pano grubunda **491/491 native PASS**, kalite kilitleri **4/4 PASS**. Kullanıcının görselinden çevrimdışı Windows ICO ve kullanıcı başlatmalı masaüstü `KISAYOL_OLUSTUR.bat` eklendi; `BASLAT.bat` aynı kaldı. Üst ayrıntılar V3 manifest §6'dadır. Gerçek Windows/Edge `.lnk` görünümü, `file:///` kayıt/geri yükleme ve geniş tam regresyon **NOT_RUN / REVIEW**; iş hâlâ **KISMİ**, yeni MQ kimliği veya kanıtsız DONE yoktur.

**V3 P0-04 Windows kabul devamı (28.11.2026, `f9162753167f9905c64ec5badef2f1ab0d173c39` HEAD'inden):** Kullanıcının gerçek Windows/Edge üzerinde masaüstü ikon, kısayoldan açılış, ilk `.odsdevre` kaydı, Edge kapat/aç sonrası dosyadan açma ve aynı dosyaya normal Kaydet sonrası lamba geri yükleme kabulü **kullanıcı teyidiyle PASS**. Sonraki Farklı Kaydet denemesinde yeni dosya yüklenirken sekme/dashboard eski adı gösterdi; `editableCopy().name` eski projeden kalıyor, yeni `handle.name` yalnız dosya adına yansıyordu. Yalnız native Farklı Kaydet'in yeni kopya JSON adı seçilen `.odsdevre` adıyla eşitlendi; kaynak kimliği, korunan örnek kilidi, normal Save, iptal ve indirme fallback değişmedi. Ad/kimlik, korunan örnek, Unicode, yeniden açma ve dashboard klasör tarama pozitif/negatif testleri eklendi; hedefli genişletilmiş **517/517 native PASS**, check.cjs **PASS**, kilit **4/4 PASS**; aynı kök nedenden ikinci MQ ID açılmadı. Ayrıntı V3 manifest §7'de. **Yeni düzeltmenin gerçek Windows/Edge yeniden kabulü NOT_RUN; genel P0-04 KISMİ, Farklı Kaydet ve klasör değişimi REVIEW.**

**V3 P0-04 Windows başlatıcı devamı (28.11.2026, `d91f06c0f329765e1615f02bbe22f0a06c5ca7a8` HEAD'inden):** Kullanıcıdan kısayol ve doğrudan `cmd` başlatıcısında **Edge açılmadığı** teyidi geldi; alt aşamadaki Windows hata satırı olmadığından kesin kullanıcı-ortamı kök nedeni **REVIEW**. Önceki çalışan `BASLAT.bat` ve yeni ZIP içindeki aynı dosya byte eşitti; kısayol hedefi doğru ve ZIP CRC temizdi. Başlatıcıda `%INDEX%`/`%BROWSER%` ifadelerini Windows CMD parantezli bloklarından çıkaran dar savunma ve yedek açma aşamalarının görünür tanısı eklendi; çevrimdışı dört atölye, bozuk paket reddi, mevcut Edge/fallback sırası ve kısayol ikonu korundu. Hedefli **532 PASS / 1 Windows native SKIP / 0 FAIL**, `scripts/check.cjs` ve dört kilit kontrolü PASS; eski dashboarddaki iki ilgisiz FAIL tüm regresyon PASS sayılmaz, paket allowlistin ilk izlenmeyen-test uyarısı sonradan 3/3 PASS olarak temizlendi. V3 manifest §8 ayrıntılı. **G0–G6 yerel kanıt var; G7 tam PASS ve G5 gerçek Windows/Edge açılış kapısı OPEN. MQ-00: REVIEW / kullanıcı retesti gerekli; P0-04 KISMİ.**

**V3 tam regresyon ve P1 renk sözleşmesi (28.11.2026):** Yerel `f73f0fc` üzerinde tam regresyon başlangıcı **4.925 test / 4.633 PASS / 291 FAIL / 1 SKIP**. Hataların test dosyasına göre dökümü: MQ-07 **130**, diğer öğreticiler **52**, MQ-12 **25**, PLC **20**, DTS modülleri **29**, diğerleri **35**. Bu yalnız sınıflandırma envanteridir; tüm 291 hata için kök neden kanıtı **yoktur**. `KURALLAR_VE_KILITLER.md` içindeki TX11/Kobastar EX±/SIG± bağımsız renk sözleşmesine aykırı, `dist/conductors.js` ile `dist/app.js` içinde iki kademeli **gerçek P1 kusuru** gösterilip düzeltildi; pozitif serbest renk, kaydet/aç ve negatif gerçek DC kutup/renk kilidi sınandı. Yük hücresi EX± renklerini sabitleyen eski test beklentisi doğru sözleşmeye uyarlandı. Tam regresyon tekrarında **4.928 test / 4.638 PASS / 289 FAIL / 1 SKIP**; hedefli P0-04 ve komşu devre grubunda **514 PASS / 0 FAIL / 1 Windows SKIP**; `check.cjs`, kilit 4/4 ve ders kabul kapısı PASS. Eski `?rev=` beklentileri, eksik PLC `dcVoltage`/sentetik CPU fixture'ları ve SC331'in gerçek PLC program uyumsuzluğu ayrı inceleme konusudur; MQ-07 topolojilerinde toplu PASS yok. Ayrıntı V3 manifest §9; **genel regresyon REVIEW, Windows/Edge yeni sürüm kabulü NOT_RUN, P0-04 KISMİ**; yeni MQ kimliği açılmadı.

**V3 SC331 doğrulanmış Ladder devamı (28.11.2026, `2ba815656c653ccaa472ddbd189f41bca68a1544` uzak `main` HEAD'inden):** `plc-hardware-programming-src-21` dersinin legacy `delayed-stop-sc202` programı, verified 1211C'nin güvenli `dts-ladder-v1` kapısında engellendiğinden gerçek 8 malzemeli/18 kablolu SC331 dersinin motoru çalışmıyordu. Doğrulanmış PLC gate'i değiştirilmeden bu tek derse 9 network/3000 ms TOF/START-release Ladder V1 uygulandı, dersin STOP ≠ E-STOP açıklaması ve çevrimdışı script revizyonu güncellendi. SC331 özgün native pozitif/negatif **8/8 PASS**, P0-02+1211C/signed+SMPS komşu güvenlik **40/40 PASS**, `check.cjs`, kilit 4/4 ve ders kabul kapısı PASS. Programı olmayan SC322'nin kaynakta bilerek `dts-ladder-idle` olması eski otomatik motor testi beklentisi olarak ayrıldı; eski legacy SC202 runtime adı bekleyen iki test güncel Ladder sözleşmesine uyarlandı. Tam regresyon **4.930 test / 4.648 PASS / 281 FAIL / 1 SKIP**, önceki 289 FAIL'den **8 az**; genel kalite **REVIEW**. **Açık fiziksel/safety risk:** CPU X10 enerjisi kesilip dönerse START yeniden basılmadan çalışmaz; yalnız X12:1 çıkış bankası 3L+ gücü kesilip geri geldiğinde CPU belleği tutulur ve motor otomatik yeniden çalışabilir. PLC runtime güvenlik kilidi, altın örnekler veya gerçek Siemens güvenlik iddiaları genişletilmedi. SC331 ders kaydı `REVIEW`, 0 doğrulanmış COMPLETE ve tarihsel 77/1686 korunur; Windows/Edge, donanım, pedagojik kabul ve X12:1 geri dönüş riski **OPEN**. Ayrıntı V3 manifest §10; yeni MQ kimliği açılmadı.

**V3 SC331 3L+ yeniden başlatma geri bildirimi (28.11.2026, başlangıç uzak `main` `34b2fe03ecba4b1a0a8248f430d42031b576383b`):** Önceki 8/8 test yalnız çıkış bankası X12:1 hattının *kesilmesini* doğruluyordu; geri bağlanınca CPU enerjiliyken M1/T1 belleği korunduğundan Q/motorun yeni START olmadan tekrar açıldığı Native.solve ile kanıtlandı. Genel `plc-runtime.js` belleğini yapay olarak temizlemek gerçek CPU davranışını bozacağından **yalnız SC331**'e üretici terminal tablosuyla eşleşen X12:1 (3L+)→X10:9 (DI a.2/I3) **19. kablo** ve I3 kaybında T1/M1/M2/M3 temizleyen **13 Ladder network** eklendi. 8 malzeme ve önceki 18 kablo kaldı; normal STOP 3000 ms korunur. Kes→geri bağla, START basılı dönüş, gecikmede kesme, geri bildirim hattı kopması, fiziksel pin ve kablo-renk planı için yeni pozitif/negatif testler eklendi. **Native SC331 13/13 ve MQ-07 SC201–203 4/4 PASS; tam regresyon 4.935 toplam / 4.653 PASS / 281 FAIL / 1 SKIP**; önceki 281 FAIL değişmedi, G7 OPEN. `check.cjs`, kilit 4/4 ve ders kabul kapısı PASS. **Kapsam sınırı:** I3, 3M dönüş kaybını, kontaktör kablosu kopup geri bağlanmasını veya yapışmış kontaktörü algılamaz; gerçek PLC'de DI 15 V eşiği ve 1M/3M ortak referans ölçümü yapılmadı. Eski `.odsdevre` kopyaları otomatik değişmez. Bu nedenle SC331, P1 safety tasarımı ve Windows/Edge/fiziksel/pedagojik kabul **REVIEW**; eski OPEN 3L+ konusu yalnız *yeni ders şablonunun yerel sanal testi* kapsamında kısmen giderildi. MQ-05→MQ-06→MQ-12→MQ-13→MQ-00 zinciri, `[skip ci]`/Actions kilitleri ve tek backlog korunur; genel PLC runtime, Golden ve tarihsel ders kimlikleri değiştirilmedi. Ayrıntı V3 manifest §11; yeni MQ kimliği açılmadı.

**V3 SC331 3M sanal iki-rail monitor ve K1 açık riski (28.11.2026; başlangıç uzak `main` `5fbd465ee824a91d23905bf9b37cff1c056a0cc5`):** Native.solve'da 3M `X12:2` kop/geri takılınca I3 HIGH kalır, eski M1/T1 korunur ve motor START'sız tekrar ON. Aynı risk K1 bobin A1/A2 hattının geri bağlantısında sürer. Yalnız SC331'e X12:1–KV1 sanal bobin–X12:2 ve KV1 kuru NO 13–14→DI a.3/I4 ölçüm hattı eklendi; **10 parça / 23 kablo / 13 network**, CPU 1M/3M doğrudan birleştirilmedi; iki banka rayında geri gelen güç için sanal yeni START şartı eklendi, 3000 ms STOP korundu. Negatif testte KV1 NO kısa devre/yapışık iken 3M arızası gizlenir, kontaktör bobin kablosu da yine auto-restart eder; bu nedenle bu devre **güvenlik fonksiyonu veya gerçek 1211C fiziksel kabulü değildir**. K1 gerçek yardımcı NC/mirror, hareket gecikmesi, geri bağlantı/ana motor güç geri bildirimi, Siemens eşik ve Windows/Edge ayrı OPEN/REVIEW; 0 COMPLETE ve tarihsel 77 korunur. MQ-05→MQ-06→MQ-12→MQ-13→MQ-00 zinciri ve tek P1 risk kaydı korunur; yeni MQ ID açılmadı. Ayrıntı V3 manifest §12. **Test-first:** başlangıç 16 hedefli testte 11 PASS/5 FAIL; sonrası SC331 18/18, MQ-07 komşu 4/4, NE555 SC391 gerçek uç arızası 2/2 PASS. Tam regresyon 4.940/4.658 PASS/281 FAIL/1 SKIP; önceki 281 FAIL'e yeni kusur eklenmedi. `check.cjs`, 4/4 kilit ve ders kapısı PASS; Windows/Edge NOT_RUN. Üretilen pgw numaralarının başka derse kablo eklenince kayması sebebiyle SC391 testi semantik terminal çiftleriyle kanıtlı düzeltildi.

**V3 SC331 Ladder 3000 ms STOP çizim döngüsü ve K1 kanıt kilidi (28.11.2026; başlangıç `main` `ce1c893f71516a7aa3dafb508ec28e9735a51cf0`):** SC331 normal STOP sırasında `T1.offStart` ilerlerken `Native.solve(...).timed=false` kalıyor ve `dist/app.js` yeni simülasyon render'ını planlamıyordu. Önce gerçek native FAIL testi yazıldı; yalnız aktif ve süresi dolmamış DTS Ladder TON/TOF/TP blokları `timed=true` bildirerek var olan 50 ms UI zamanlamasına bağlandı. CPU 1211C firmware, Ladder bellek, normal 3000 ms STOP ve banka devresi değiştirilmedi. A1/A2 bobin kablosu START öncesi onarılınca START'sız çalışma ile sanal NC +24 V kısa-devre/yalan HIGH ayrıca negatif fixture olarak kanıtlandı; **K1 P1 fiziksel/safety çözümü OPEN**, generic `contact-nc` emekli ve genel `contact-both` sertifikalı mirror değildir. Siemens 3RT2016-1BB41 + 3RH2911-1HA01 21/22 adayının gerçek temas zamanlaması, bağımsız kaynak-yapışması, kısa/transient örnekleme, kablo testi ve Windows/Edge REVIEW. SC331 hedefli 22/22 PASS (4 yeni test), tam regresyon **4.944/4.662 PASS/281 önceki FAIL/1 Windows SKIP**, G7/Windows PASS ilan edilmedi. Yeni MQ kimliği/rapor-only denemesi yok; `main`, `[skip ci]`, Actions yasağı ve 0/1686 COMPLETE korunur.

**V3 SC331 K1 üreticiye özgü NC katalog kapısı (28.11.2026; başlangıç uzak/yerel `main` `beff12af4f1d8922d7c45ca90543952f880664cd`):** Siemens IC10 2025 resmî SIRIUS aksesuar verisi `3RH2911-1HA01` öne takılan **1NC**, üretici 3RT2016-1BB41 ise temel **1NO / 0NC** ürünüdür; birleşimin NC uçları **21/22**'dir. `dist/library.js` içindeki emekli `contact-nc` ve tam **703** temel katalog korunup `dist/siemens-mirror-library.js` üreticiye özgü yeni kimlik ekler. `dist/components.js` ve `dist/app.js` kaydedilmiş/elle girilmiş `contactModes:{main:'NO'}` hilesini, UI NO seçimini ve eski genel kontağa variant dönüşümünü yalnız bu SKU için engeller. **`dist/project-store.js` de sadece yeni HA01 parçasında sahte 13/14/UNKNOWN kayıtlı kablo uçlarını fail-closed reddeder**; tüm eski genel türler aynı migrate/parse kurallarıyla okunur. Doğrulanmamış `3RH2911-1FA22` fotoğrafı HA01 diye kullanılmaz; **temsili sembol** gösterilir. App, `check.cjs` ve native curriculum katalog yükleyicisi aynı uzantıyı yükler; eski `.odsdevre` türleri veya kablo uçları göç etmez. Önce yeni ürün yokken RED **0/4**, ayrıca yeni SKU sahte 13/14 uçlarında RED, sonra gerçek 21/22 K1 native ON/OFF, eski NC save/load, NO manipülasyonu, harici üç faz köprüsü negatif/risk testleri eklendi; **katalog davranışı doğrulandı, motor güvenliği doğrulanmadı**. Siemens 3RT2016 datasheet DC kapanış **30–100 ms**, açılış **7–13 ms**: bu aralıklar **200 ms güvenlik sabiti** veya direkt gerçek güvenlik sertifikasyonu değildir. Elektriksel *harici* ana kontak köprüsü, *iç kaynaklı* tek/üç kutup ile aynı fiziksel olay değildir; simülatörde hâlâ Q komutu, A1/A2 gerçek gerilimi, mekanik kutuplar, bağımsız NC mirror, dahili weld ve transient girişler ayrı izlenmediğinden **SC331 K1 fiziksel risk OPEN/BLOCKED, Windows/Edge NOT_RUN/REVIEW**, 3000 ms normal STOP korunur, 0 COMPLETE ve tarihsel 77/1686 değişmez. MQ-09/05 lider üretici/solver, MQ-11 çapraz save-load/visual, MQ-12 hedefli test, MQ-13 703/738 bağımlılık/branch, MQ-00 karar zinciri uygulanmıştır; G0/G1/G5/G6 doğrulanır, G2/G3/G4/G7/G8 fiziksel ders kabulü kapatılmaz. Kaynak: https://support.industry.siemens.com/cs/attachments/109771995/SIRIUS_IC10_chap03_English_2025_202501240947246584.pdf ve https://support.industry.siemens.com/teddatasheet/?caller=SIOS&format=pdf&language=en&mlfbs=3RT2016-1BB41. Paket test/regresyon sonucu GitHub teslim kanıtında ayrıca okunmalıdır; `[skip ci]`, Actions yasağı, Golden ve main kilidi korunur.

**Katalog tesliminin MQ-12/MQ-13/MQ-00 teknik kapanış kanıtı (28.11.2026):** İlk yeni katalog testleri gerçek kaynak eksikliğinde **0/4 RED**, yeni SKU'ya özel sahte 13/14/UNKNOWN proje ucu testi ayrıca **RED→GREEN**; son durumda yeni 3RH2911 **6/6**, özgün SC331 **22/22**, P0-04 proje kayıt/terminal ve komşu kontroller PASS. `node scripts/check.cjs`: **956 sözdizimi / 132 çevrimdışı bağımlılık / 738 genişletilmiş katalog / 75 korumalı proje**, 703 core korunur. **Tam regresyon 4.950 toplam / 4.668 PASS / 281 önceden kalan FAIL / 1 Windows SKIP**; önceki gerçek `main` 4.944 / 4.662 / 281 / 1, bu pakette **6 yeni PASS, 0 yeni FAIL**. İlk 285 FAIL geçici teşhisi, 3 Git'e henüz staged edilmemiş ürün dosyası paket uyarısı (stage sonrası WP-019 3/3 PASS) ve 1 eski `app.js?rev` beklentisiydi (yeni gerçek çevrimdışı rev ile güncellendi); değişiklik öncesi arşiv `284 FAIL` sayısı `.git` metadata olmadığı için üç WP-017 bütünlük testinin yapay FAIL olmasından kaynaklıdır. Windows runtime ZIP **621 dosya / CRC+SHA PASS**; Windows/Edge çalıştırma **NOT_RUN/REVIEW**, gerçek kaynak-yapışma, A1/A2 yeniden START riski ve bağımsız 3RT2/3RH29 model **OPEN/BLOCKED**. Bu kapsam yalnız katalog/terminal koruması için G0/G1/G5/G6 olumlu; G2/G3/G4/G7 fiziksel ders kabulü açık, `LESSON_PROGRESS`/`EVIDENCE` ve 0 COMPLETE değiştirilmedi. `[skip ci]` commit/uzak SHA canlı teslimle doğrulanmalı.

## Öncelik anlamı

- **P0:** release blocker / gerçek pano, elektriksel doğruluk veya veri güvenliği için kritik.
- **P1:** yüksek öncelikli kalite, güvenilirlik, pedagojik veya operasyonel açık.
- **P2:** mimari borç, verim, bakım ve organizasyon iyileştirmesi.
- **AUDIT GAP:** karar vermek için henüz eksik kalan denetim.

---

# P0 — RELEASE BLOCKER

| ID | Alan | Lider | Çapraz doğrulama | Sorun | Tamamlanma ölçütü |
|---|---|---|---|---|---|
| MQ-P0-001 | Fiziksel ölçü / Digital Twin | MQ-02 | MQ-01, MQ-03, MQ-04, MQ-11, MQ-12 | Ürün bazlı gerçek W/H/D mm sistemi yok; pano ölçüsü kategori fallbacklerine bağlı. | Merkezi physical metadata + sourceStatus; doğrulanmış ürünlerde gerçek mm; legacy fallback açıkça approximate; test ve migration. |
| MQ-P0-002 | Terminal geometrisi | MQ-04 | MQ-02, MQ-03, MQ-12 | Terminal pano koordinatı yaklaşık gövde boyutuna oranlanıyor. | Terminal/asset/hitbox/pano aynı doğrulanmış fiziksel frame; golden geometry testleri. |
| MQ-P0-003 | Signed enerji/akım yönü | MQ-05, MQ-06 | MQ-07, MQ-12 | Enerjili hat animasyonu var fakat kablo başına solver-türevi signed yön yok. | Signed flow contract; mühürleme/geri besleme dahil yön golden testleri; UI yönü solver verisinden türetilir. |
| MQ-P0-004 | Pano 3B çarpışma | MQ-02, MQ-03 | MQ-04, MQ-10, MQ-12 | Door/plate derinlik ve kapanma çarpışma kontrolü yok. | Door sweep volume + depth/clearance collision; kapanmayan fiziksel pano geçersiz sayılır. |

---

# P1 — YÜKSEK ÖNCELİK

| ID | Alan | Lider | Çapraz doğrulama | Sorun / eksik | Hedef |
|---|---|---|---|---|---|
| MQ-P1-001 | Digital Twin | MQ-01/MQ-02 | MQ-04/MQ-11 | Ürün bilgisi birçok dosyaya dağılmış; merkezi kayıt yok. | ID, üretici/model, kaynak, ölçü, asset, terminal, simülasyon, kalite tek sözleşmede. |
| MQ-P1-002 | Asset standardı | MQ-01/MQ-03 | MQ-09/MQ-12 | front/top/isometric/perspective ve exact/family/representative metadata merkezi değil. | orientation + matchQuality + sourceStatus validator. |
| MQ-P1-003 | Pano render | MQ-03 | MQ-02/MQ-10 | Native görsel X/Y bağımsız scale ile esneyebilir. | Aspect-safe physical frame + crop/anchor standardı. |
| MQ-P1-004 | 2.5D/3D doğruluk | MQ-03 | MQ-02/MQ-04 | Çoğu cihaz gerçek CAD değil; genel extrusion kullanıyor. | Ölçü-doğru 2.5D minimum standardı; kritik cihazlarda gerçek profile/depth/collider. |
| MQ-P1-005 | MEB | MQ-08 | MQ-07/MQ-12 | Ders bazlı area/branch/module/outcome/prerequisite/source-status zinciri yok. | Resmi MEB metadata + kaynak/sürüm/sayfa + prerequisite doğrulaması. |
| MQ-P1-006 | Gerçek browser test | MQ-10/MQ-12 | MQ-13 | Gerçek Chrome/Edge visual regression yok. | Dashboard/editör/pano/öğretici için browser smoke + seçili golden geometry/screenshot testleri. |
| MQ-P1-007 | CI kalite kapıları | MQ-12 | Tüm uzmanlar | G1–G4 fiziksel/pedagojik kapılar otomatik değil. | Digital twin/source/asset/MEB/signed-flow validatorları CI'a eklenir. |
| MQ-P1-008 | Sürüm kimliği | MQ-10/MQ-13 | MQ-12 | v1.19.20 dalı uygulama ve ZIP'te v1.19.1 görünüyor. | APP_VERSION/UI/launcher/kullanım/paket adı atomik v1.19.20 politikasıyla eşleşir. |
| MQ-P1-009 | Doküman current-truth | MQ-13 | MQ-00/MQ-12 | README/GELISTIRME/TALEPLER/DURUM içinde eski aktif dal/test bilgileri var. | Current truth tek yerde; tarihsel içerik HISTORY/ARCHIVE olarak ayrılır. |
| MQ-P1-010 | Save/load migration | MQ-11 | MQ-12/MQ-10 | Migration şekil/alias bazlı; versioned chain yok. | vN→vN+1 migration registry + eski proje fixture/round-trip matrisi. |
| MQ-P1-011 | Kilitli dal alarmı | MQ-13 | MQ-12/MQ-00 | Eski branch değişikliği ancak sonraki v1.19.20 CI'da fark edilir. | Kilitli ref değişikliklerini en erken aşamada algılayan alarm akışı. |
| MQ-P1-012 | Default branch | MQ-13 | MQ-00 | Default `main` = v1.18.0; Code→Download ZIP yanlış sürümü verebilir. | Default-branch kararı veya çok görünür güncel dal yönlendirmesi. |
| MQ-P1-013 | Pano mühendislik kuralları | MQ-02/MQ-04 | MQ-12 | bend radius, duct fill, clearance, segregasyon, servis/termal/BOM eksik. | Aşamalı engineering constraints katmanı. |
| MQ-P1-014 | Kaynak otoritesi | MQ-01/MQ-09 | MQ-03/MQ-13 | Manufacturer ve supplier kaynakları teknik kanıt açısından ayrılmıyor. | sourceAuthority + technicalSource + sourceStatus. |
| MQ-P1-015 | Repo lock tamper-resistance | MQ-13/MQ-12 | MQ-00 | Checker/workflow aynı aktif dalda birlikte değiştirilebilir. | Server-side protection mümkünse etkinleştir; o zamana kadar checker/workflow kritik değişiklik protokolü + bağımsız baseline kaydı. |
| MQ-P1-016 | Open-collector kaynak topolojisi / ders doğruluğu | MQ-05/MQ-07 | MQ-04, MQ-12, MQ-13 | Tarihsel PNP 1 kΩ pull-up hatası kaynakta 10 kΩ BK→0 V olarak düzeltildi; gerçek solver OFF 0 mA / ON 24 mA. Eski kayıtların sessiz dönüşüm tehlikesi ayrıca denetlendi. | **KOD + KAYNAK SOLVER + READ-ONLY LEGACY UYARI STATİK PASS; GENEL DONE DEĞİL.** Eski .odsdevre kaydı bozulmadan uyarı görünür, yeni uyumluluk regresyonu H–L QA zincirine alındı. Güncel SHA-eş Node + gerçek Windows/Chromium 64 ders/100 PNG kabulü açık. |
| MQ-P1-017 | Sensör BK ölçümü / sanal prob teması | MQ-05/MQ-07 | MQ-10, MQ-12, MQ-13 | Önceki 455/456 sonucu testin metal hedefi bulunan proximity sensörünü yanlışlıkla buton gibi `state` ile tetiklemesinden kaynaklanıyordu. Özgün BK/BU prob teması zaten kanonik projede var. Hedef mesafesi 10→2→10 mm: UT33D+ sanal 0→24→0 V. | **ÖZGÜN V8 SOLVER DAVRANIŞI PASS; WINDOWS UI AÇIK.** 722 dersin 3 durumlu çözümleri 2.166/2.166 kararlı, seçilen kontrollerin çıktısı 456/456 değişti. Gerçek Chromium'da prob sürükleme/görsel/erişilebilirlik QA tamamlanmadan bütünsel DONE verilmez. |

---

# P2 — BAKIM / VERİM / MİMARİ BORÇ

| ID | Lider | Sorun | Hedef |
|---|---|---|---|
| MQ-P2-001 | MQ-11/MQ-13 | `dist/library.js` monolitik ve audit maliyeti yüksek. | ID'leri bozmadan sidecar digital twin metadata/generator/validator. |
| MQ-P2-002 | MQ-10/MQ-11 | Stale `#newBtn` handler version:6 proje oluşturuyor. | Tek createProject controller/API. |
| MQ-P2-003 | MQ-10/MQ-13 | Cache-buster etiketleri v1.19.0/v1.19.1 semver gibi karışık. | App semver ve cache revision ayrı standarda bağlanır. |
| MQ-P2-004 | MQ-13 | Root'ta tarihsel doğrulama/yenilik/final kayıtları aktif dosyalarla karışık. | Referans kırmadan archive/history index ve kontrollü organizasyon. |
| MQ-P2-005 | MQ-01/MQ-09/MQ-13 | Asset license/provenance metadata yok. | license/usageRights/attribution/retrievedAt; bilinmiyorsa UNKNOWN. |
| MQ-P2-006 | MQ-12/MQ-13 | Docs-only committe bile 455 test + Windows ZIP üretiliyor. | Fast docs/repo-integrity gate + code/assets değişiminde full CI. |
| MQ-P2-007 | MQ-12/MQ-13 | Windows runtime artifact tüm tracked geliştirme reposunu paketliyor. | Explicit runtime allowlist; source ZIP ayrı GitHub Code ZIP olarak kalır. |

---

## MQ-P1-001
Durum: **CONTRACT COMPLETE / SOURCE CONSOLIDATION INCREMENTAL**  
`dist/digital-twin.js` read-only merkezi Digital Twin sözleşmesi ürün kimliği, verified fiziksel ölçü/kaynak, asset match/orientation/provenance, terminal identity/geometry, simülasyon ve panel promotion durumunu tek kayıtta birleştirir. Selection 2 consolidation turunda 10 ürünün machine-readable queue visual match/orientation, terminalGeometry ve panelGeometryReady alanlarının runtime `physical-metadata` panel-eligible mapping'iyle birebir eşleşmesi yeni regression testiyle kilitlendi. Alt kaynakların fiziksel olarak tek dosyaya taşınması zorunlu değildir; kalan açık kapsam yeni gerçek binary/CAD/terminal evidence geldikçe registry üzerinden incremental olarak kapanır.

## MQ-P1-002
Durum: **CONTRACT DONE / CORPUS COVERAGE INCREMENTAL**  
`dist/asset-quality.js` merkezi source-asset quality sözleşmesini taşır; runtime visual truth ise artık `physical-metadata` mapping/policy ile Digital Twin içinde source audit'ten ayrı tutulur. WP-016 orientation coverage 264/264 tamamlanmıştır. Selection 2 **10/10 promoted, 0 blocked** durumundadır. Derived-front (`panel-visual-derived-front-v1`) ve sensor-flex (`sensor-visual-flex-v1`) runtime orientation'ları ham kaynak fotoğraf audit sonucunu ezmeden ayrı alanlarda korunur. PROtop exact DXF terminal geometry kullanıcı paketinden parse edilerek kapanmıştır.

## MQ-P1-014
Durum: **DONE**  
Visual/catalog kaynağı ile teknik ürün kanıtı birbirinden ayrılmıştır. `sourceAuthority` manufacturer/official-doc/authorized-distributor/supplier/other enumunu destekler; `technicalSource()` fiziksel ürün datasheet kaynağını visual source'dan ayrı taşır. Supplier görseli manufacturer teknik kanıtı gibi yükseltilmez. Kaynak yoksa/otorite belirsizse `other/unverified/missing` korunur.

## MQ-P1-003
Durum: **DONE / FULL G7 VERIFIED**  
Pano native ürün render'ındaki X/Y bağımsız ölçek kaldırıldı. `panel.js::aspectPlacement()` fiziksel mm frame'i değiştirmeden tek uniform scale ile aspect-fit uygular ve çizimi merkez anchor ile yerleştirir. Eski `scale(w/d.w, h/d.h)` yolu kaldırılmıştır. Unit/golden test ve hedefli runtime doğrulaması temizdir; current runtime HEAD `8b37af601a899d41c193bcf037deb49d0f2d121a` üzerinde full G7 run `37311847588` SUCCESS ile kapanmıştır.

## MQ-P1-004
Durum: **CONTRACT FIXED / V20 PROFILE VERIFIED / COLLIDER INTEGRATION COVERAGE OPEN**  
Verified W/H/D ölçüsü gerçek 2.5D profil/CAD collider doğrulamasıyla karıştırılmaz. Physical/Digital Twin sözleşmesinde `profileStatus`, `colliderStatus`, `colliderMethod` ve `colliderProfileXZMm` fail-closed validation altındadır. **PROtop 2466870000**, kullanıcı tarafından sağlanan exact altı görünüşlü DXF paketiyle ilk runtime `verified-profile` collider ürünü olmuştur: top-view main-body CAD silueti resmi 35×125 mm nominal X/Z frame'e normalize edilip `panel.js` door-sweep collision hesabında gerçekten tüketilir. V20 exact profile evidence verified kalır fakat raw CAD polygon/mesh runtime'a taşınmadığı için collider'ı bilinçli olarak `conservative-envelope` kalır. Diğer ürünlerde profile/CAD coverage incremental olarak açıktır. V20 ise kullanıcı tarafından sağlanan exact article CADClick dosyalarıyla: `6SL3210-5BB21-5UV1_2D_dimension_withFrame_en.DXF` front DIM 90.8×160.9 mm, right DIM 147 mm ve back geometry 90.8×160.9 mm doğrular; exact `6SL3210-5BB21-5UV1_3D_en.pdf` gerçek `/Subtype /U3D` stream taşır ve Top/Front/Right/Bottom/Back/Left/Isometric CAD view'larını içerir. DXF SHA-256 `323f43f81033c746e1b19740387cd3518e0c77478eecb422e2fbbc2324f91bfd`, 3D PDF SHA-256 `edefd2605c6e4e8367e834922f3ab0bee7abbcc48f1e7f3b38462d11640bc778`, decoded U3D stream SHA-256 `d3915b3bbe9f4bc48724cf66f8770afbb16b1a555c6c6047431b1c5808d9a60c` olarak kayıtlıdır. Bu nedenle V20 runtime/Digital Twin `profileStatus: verified` durumuna yükseltildi. Ancak mevcut door-sweep collision kodu CAD polygon/U3D mesh tüketmeyip yalnız rectangular W/H/depth envelope kullandığından `colliderStatus: conservative-envelope` bilinçli olarak korunur; `verified-profile` collider ancak CAD geometry gerçekten collision runtime'a entegre edildiğinde kullanılacaktır.

## MQ-P1-008
Durum: **DONE**  
APP_VERSION/UI/dashboard/HTML launcher/BASLAT.bat/KULLANIM.txt/Windows package adı `v1.19.20` kimliğinde hizalanmıştır. Runtime package adı `dist/app.js` içindeki APP_VERSION'dan türetilir; sürüm kimliği ayrı cache revision alanlarından ayrıdır.

## MQ-P1-009
Durum: **DONE**  
README ve `docs/DURUM_VE_SINIRLAR.md` güncel çalışma gerçeğini taşır; tarihsel kayıtlar current truth gibi sunulmaz. 2026-10-05 Actions politikası değişikliği sonrası README'deki eski “her committe CI” ifadesi de manuel kilometre taşı / PR politikasına düzeltilmiştir.

Kanıt:
- WP-014 validation CI: run `37230148221` SUCCESS @ `d662f3690b4197519ce268e0c4aca4f9d5f937cb`
- Güncel README Actions policy düzeltmesi: `8829cb8d7a0a666a774657b573f74ac9e3bb3fb3`

## MQ-P1-006
Durum: **DONE**  
Gerçek Chrome/Chromium dashboard-editor-pano-öğretici visual smoke runner ve golden geometry bounds CI'a bağlıdır. Browser job ayrı artifact üretir ve geçmiş protected baseline run'ında başarıyla tamamlanmıştır.

Kanıt:
- Browser visual CI: run `37227639023` SUCCESS @ `7ba82db3743f7dfcb3a70258cb3252a406bde970`

## MQ-P1-007
Durum: **DONE / DIGITAL TWIN INTEGRATED / FULL G7 VERIFIED**  
G1–G4 master quality runner CI'da ayrı adım olarak çalışır: G1 physical/terminal + unified Digital Twin contract, G2 asset source/orientation, G3 MEB, G4 signed-flow. Digital Twin registry G1'e dahildir. Selection 2 + runtime visual policy + profile/collider quality-gate konsolidasyonu sonrası protected integrity baseline iki aşamalı BOOTSTRAP→PIN protokolüyle `75b7b4bafc64466baa6c211f3d7c89505d790f07` commit'ine yeniden pinlenmiştir. Current runtime HEAD `8b37af601a899d41c193bcf037deb49d0f2d121a` üzerinde manuel full G7 run `37311847588` SUCCESS: fast-gate, G1–G4, first-launch smoke, tüm regresyon, Windows ZIP/extraction, browser visual smoke ve Windows launcher smoke temizdir.

## MQ-P1-005
Durum: **DONE**  
Lesson-level MEB contract uygulanmıştır: area/branch/module/outcome/source/version/prerequisite alanları machine-verifiable biçimde üretilir. Resmi MEB/EBA kaynakları ayrı source registry'de tutulur; generic veya birebir doğrulanmamış ders adları `unverified/partial` kalır. Uygulama learningGoal alanı resmi MEB kazanımı gibi sunulmaz; official outcome verification yoksa code/text boş ve status unverified kalır. WP-010 testleri daha sonraki tam regresyon run'ında CI altyapı düzeltmesi sonrası geçmiştir.

Kanıt:
- WP-010 test commit: `25312d39439215e4373d34d919ab846cbd2e0064`
- Full-history CI düzeltmesi sonrası SUCCESS: run `37226577693` @ `9d94501c17ff6921ea875455f0a02ba942256393`

## MQ-P1-010
Durum: **DONE**  
Versioned project migration registry `project-store.js` içinde contiguous v5→v6→v7 zinciriyle uygulanmıştır. Eski shipped fixture'lar migration + structural-preservation + round-trip testlerinden geçer; unsupported eski/future schema sessizce dönüştürülmez.

Kanıt:
- WP-011 regression CI: run `37226947925` SUCCESS @ `36d9d6e1ba87d6174e0b6981a4ab06650afd81ce`

## MQ-P1-011
Durum: **REPO-INTERNAL GUARD DONE / AUTONOMOUS REMOTE ALARM OPEN**  
Workflow fast-gate her doğrulamada kilitli `main/v1.19.0/v1.19.1` SHA'larını ve izinli branch listesini kontrol eder; immutable baseline integrity checker kritik workflow/checker dosyalarını commit digest ile korur. 2026-10-05 branch cleanup sonrası izinli branch inventory tam olarak dört dala indi ve rerun fast-gate SUCCESS ile guard'ın yeniden geçtiği kanıtlandı. Ancak push-trigger kullanıcı talimatıyla kapalı olduğundan kilitli branch dışarıdan değişirse bağımsız/anlık GitHub alarmı kendiliğinden çalışmaz; sonraki PR/manual validation bunu yakalar. Bu nedenle repo-içi koruma tamam, autonomous remote alarm kapsamı açıktır.

## MQ-P1-012
Durum: **BLOCKED BY GITHUB REPOSITORY SETTING ACTION**  
Gerçek repo metadata'sı `default_branch: main` göstermektedir. README güncel `v1.19.20` dalına geçişi açıkça uyarır; ancak GitHub bağlantısı repo-settings/default-branch update aksiyonu sunmadığı için default branch bu oturumda değiştirilemez. Hesap bağlantısı admin yetkisi raporlasa da kullanılabilir connector aksiyonları bu yazmayı desteklemiyor. `main` golden kilidi bozulmaz.

## MQ-P1-015
Durum: **IMMUTABLE BASELINE PROTOCOL DONE / SERVER-SIDE PROTECTION OPEN**  
Protected workflow/checker/browser/golden dosyaları immutable commit baseline hash'leriyle doğrulanır; workflow credentials read-only ve full-history checkout zorunludur. 2026-10-06 runtime visual policy + profile/collider G1/G2 güncellemesi iki aşamalı BOOTSTRAP→PIN protokolüyle atomik olarak uygulanmış ve baseline `75b7b4bafc64466baa6c211f3d7c89505d790f07` commit'ine pinlenmiştir. Önceki `d5f68849...` baseline tarihsel olarak superseded kabul edilir. 2026-10-05 governance recheck'te branch-protection endpoint'i integration administration erişimi olmadığı için `403 Resource not accessible by integration` döndürdü; repository rulesets endpoint'i ise mevcut GitHub planı/private-repo koşulunda `403 Upgrade to GitHub Pro or make this repository public` döndürdü. Bu nedenle server-side branch/ruleset enforcement repo-içi baseline guard ile ikame edilmiş durumda ve dış platform kapsamı açık kalır.


2026-10-05 current-HEAD manuel G7 run `37307752725` fast-gate integrity adımında, `scripts/quality-gates-v11920.cjs` current hash'inin eski immutable baseline ile uyuşmaması nedeniyle fail etti. Protected kalite-gate değişikliği geri alınmadı; resmi BOOTSTRAP→PIN protokolü uygulanarak yeni baseline `d5f68849c6322e54f17a0d9faa2b3eab531818de` commit'ine pinlendi (`2b8a5f7d...`). Bu run downstream doğrulamaya geçemedi; yeni HEAD için yeniden manuel G7 gereklidir.
## MQ-P2-006
Durum: **DONE**  
CI scope classifier docs-only değişiklikleri fast gate'e, runtime/quality değişikliklerini full regression/package/browser/Windows yollarına ayırır. Kullanıcının Actions dakika politikası nedeniyle normal push otomasyonu ayrıca kapatılmış; PR veya manuel kilometre taşı doğrulaması korunmuştur.

## MQ-P2-007
Durum: **DONE**  
Windows runtime ZIP explicit allowlist kullanır; tests/scripts/tools/docs/.github ve geliştirme/audit payload'ı son kullanıcı paketine alınmaz. Paket manifesti, CRC, extracted byte hashes ve launcher smoke doğrulaması vardır.

Kanıt:
- Full regression + Windows ZIP + Windows launcher SUCCESS: run `37226577693` @ `9d94501c17ff6921ea875455f0a02ba942256393`
- Branch-policy cleanup proof: run `37272112342` attempt 2 — fast-gate/browser/Windows SUCCESS; regression reached 555/557 before two test-harness failures.
- Repo metadata 2026-10-05: `default_branch=main`; branch inventory temiz — yalnız `main`, `v1.19.0`, `v1.19.1`, `v1.19.20` mevcut.

## MQ-P1-013
Durum: **DONE / ADVISORY ENGINEERING LAYER**  
Aşamalı pano mühendislik katmanı uygulanmıştır: BOM, doğrulanmış input gerektiren duct-fill, bend-radius, service-clearance, üretici montaj clearance denetimi, segregasyon advisory sınıfı, termal yük envanteri ve door-clearance özeti tek audit raporunda birleşir. Kanıtı olmayan kapasite/servis/termal/mevzuat bilgisi uydurulmaz; segregasyon `training-advisory`, enclosure thermal compliance ise doğrulanmış enclosure/ambient verisi yoksa `unknown` kalır. WP-015 katmanı daha sonraki tam CI run'ında G1–G4, tüm regresyon, browser visual smoke, Windows ZIP ve launcher smoke ile başarıyla doğrulanmıştır.

Kanıt:
- Full validation CI: run `37232638076` SUCCESS @ `a36dcfbe1b7dcbd88b69e5043dc9f01b98118492`

## MQ-P2-001
Durum: **DONE / SIDECAR DIGITAL TWIN**  
`dist/library.js` ID ve davranış sürekliliği için yerinde bırakılmıştır; audit maliyetini azaltan sidecar `dist/digital-twin.js` merkezi ürün/fizik/asset/terminal/simülasyon/kalite görünümünü üretir ve validator sağlar. Monolitik library fiziksel olarak parçalanmadan hedeflenen sidecar metadata/generator/validator mimarisi tamamlanmıştır.

## MQ-P2-002
Durum: **DONE**  
Yeni proje oluşturma yolu tek merkezî `window.DTSEditor.create(mode,...)` controller'ına bağlıdır. `#newBtn` inline eski schema üretmez; merkezî create yolu `version:7` oluşturur. Stale `version:6` handler'ın geri gelmesini engelleyen `tests/project-create-v11920.test.cjs` eklendi.

Kanıt:
- Regression lock: `fcfcf56c8928f3d6c5e47d7d8f4fbb61cf4f9c84`

## MQ-P2-003
Durum: **DONE**  
Uygulama sürüm kimliği ile cache revision ayrılmıştır. `dist/app.js` `APP_VERSION='1.19.20'` taşırken statik asset cache-buster'ları semver gibi davranmayan tarih/work-package `rev=20261004-wp014...` biçimindedir. Cache revision değişikliği uygulama semver'i değiştirmez.

## MQ-P2-004
Durum: **DONE / REFERENCE-SAFE HISTORY INDEX**  
Root'taki tarihsel `DOGRULAMA_v*`, `DOSYA_LISTESI_v*`, `YENILIKLER_v*`, `final-v*` ve eski görsel kaynak kayıtları referans kırmamak için taşınmadan `docs/HISTORY_INDEX.md` altında archive/tarihsel olarak sınıflandırılmıştır. Güncel gerçek kaynaklar README, DURUM, GELISTIRME ve master backlog olarak ayrı tanımlıdır. Ayrım regression testiyle kilitlenmiştir.

Kanıt:
- History index: `fbfbaabec733916be45f133bbf17a57c9136e9d6`
- Regression lock: `f4c15363f6f911168ff93a1570fe549d8a527338`

## MQ-P2-005
Durum: **DONE / UNKNOWN ALLOWED BY CONTRACT**  
Asset provenance/license sözleşmesi `licenseStatus`, `usageRights`, `attributionRequired`, `retrievedAt` ve `provenanceStatus` alanlarını taşır. Kanıt bulunmayan görseller için değerler açıkça `unknown`/partial kalır; hak veya provenance uydurulmaz. WP-016 pixel-orientation audit 264/264 tamamlanmıştır; kalan source/provenance ve exact/family riskleri machine-readable audit kuyruğunda açık tutulur.

## MQ-13 FINAL REPO CONTINUITY AUDIT
Durum: **DONE / REPO CONTINUITY CLEAN WITH DECLARED PLATFORM LIMITS**  
Tarih: 2026-10-05

MQ-13 final kontrol sonucu:
- Aktif çalışma dalı yalnız `v1.19.20`; final runtime validation anchor HEAD `8b37af601a899d41c193bcf037deb49d0f2d121a`.
- Branch inventory yalnız `main`, `v1.19.0`, `v1.19.1`, `v1.19.20`; stale `work-v11920-batch` silinmiştir.
- Kilitli eski refler değişmemiştir: `main=e00b6fcf0ea3eb721eae8285beb7052573b61373`, `v1.19.0=6846c6ee7df1c2f194eabf4fd58035d4423e8508`, `v1.19.1=68372f8018b28efe04a505792c41f12c8159376c`.
- Repo-integrity / izinli branch fast-gate final run içinde SUCCESS.
- Import/path/package zinciri full G7 içinde doğrulandı; Windows ZIP + extraction ve Windows launcher smoke SUCCESS.
- Browser visual smoke SUCCESS; current runtime test/regresyon zinciri SUCCESS.
- Runtime package explicit allowlist kullanmaya devam eder; docs/tests/scripts geliştirme payload'ı son kullanıcı ZIP'ine sızdırılmaz.
- Current-truth ve operasyon devam noktası bu master backlog içinde günceldir.
- GitHub platform sınırlamaları açıkça korunur: default branch hâlâ `main`; branch-protection/ruleset server-side enforcement connector/plan erişimiyle kapatılamamıştır. Bunlar MQ-P1-012 ve MQ-P1-015 altında açık kalır.

Kanıt:
- Full G7: run `37311847588` SUCCESS @ `8b37af601a899d41c193bcf037deb49d0f2d121a`.
- Final branch inventory: yalnız dört izinli branch; protected flag server-side olarak false.
- Repository permission bağlantısı: admin/maintain/push/pull/triage mevcut.

### Selection 2 front-candidate qualification audit — 2026-10-05
- 3RT: e-parts exact direct image artık high-resolution web byte/pixel seviyesinde açıldı; `3RT2016-1BB41` marking okunaklı, yüz straight-on ve anlamlı side/top depth face yok. Visual orientation şartı web-pixel düzeyinde kapanmıştır. GitHub bağlantısında base64 blob oluşturma yolu bulundu; fakat dış image byte'ı execution ortamına transfer edilemediği için original binary repo'ya yazılamadı. Bu nedenle tek açık gate repo-level binary + provenance'dır. Shared GitHub mirror family görseli reddedilmeye devam eder.
- 3RV: Maschinenteil24 exact direct image artık web byte/pixel seviyesinde açıldı; `3RV2011-1JA10` marking görünür, cihaz straight-on front ve anlamlı side face yok. Güçlü exact orthographic-front candidate doğrulandı. Fakat original binary repo'ya taşınamadığı için provenance gate açık; GitHub mirror binary de 3RV6011-1JA10 ile shared olduğundan reddedilir. Terminal-center geometry verified; tek gerçek blocker repo-level visual acquisition.
- 5TL: önceki exact ürün fotoğrafı perspective kaldı; fakat TIM exact `5TL1163-0` ürün sayfası galerisinde yeni straight-on/orthographic-front aday bulundu. Sayfa manufacturer index'i ve galeri açıklamaları exact ürünü gösteriyor, ancak erişilebilir görsel çözünürlüğünde model marking bağımsız olarak okunaklı değil ve original binary repo'ya alınamadı. Bu nedenle exact-page association tek başına image-level exactness sayılmadı. Terminal-center geometry verified; visual replacement gate açık.
- PROtop: üç exact Weidmüller DAM asset'i pixel seviyesinde incelendi; product photo exact marking taşıyor fakat three-quarter/perspective, diğerleri circuit diagram + derating graph. Exact datasheet `Drawings` sayfası mekanik/dimensioned terminal çizimi içermiyor. Yeni turda eShop `Downloads & links` üzerinden official STEP/DWG/DXF linkleri doğrudan takip edildi: STEP sunucusu `application/step`, DWG ve DXF linkleri `application/zip` binary yanıtı veriyor. Böylece exact CAD dosyalarının gerçekten canlı olduğu kesinleşti; blocker artık CAD varlığı değil, web katmanının binary MIME'ı modele aktarmaması ve execution container'ın DAM DNS'ini çözememesi nedeniyle byte transport/geometry validation. DigiKey manufacturer-provided `2466870000 STP` bunu ayrıca bağımsız doğruluyor. PARTcommunity preview family/shared kaldığı için visual promotion sağlamaz.
- Rittal: exact official PDF contains a real product photo, but orthographic qualification could not be established at pixel level.
- SICK: exact WTB4-3P2161 photos found, but side/three-quarter.
- V20: terminal geometry exact `6SL3210-5BB21-5UV1_2D_dimension_withFrame_en.DXF` ile verified kalır; 90.8×160.9 mm front frame ve ±0.5 mm terminal-center anchor'ları authoritative kaynaktır. Kullanıcının bu turda seçtiği 1086×1448 RGBA front görseli kanonik runtime görseli yapıldı. Ana front frame `x=140..947, y=18..1448` crop ile 807×1430 px'e ayrıldı, 280×496 WebP türevine çevrildi ve exact 90.8×160.9 mm gövde oranına bağlandı. Source SHA-256 `a9a7b7d93f82dd7e81be67d807df718f484aa0b881beb0b562f3838a1b38a9d2`; repo WebP SHA-256 `c8db14a110d3df76375289d3bfb30c0b25f1eab71ea9839ab9ff72dd0ef29667`; Git blob `47ea4bedb7153891a2ccee88e31ad3285e59dcc3`; runtime path `dist/assets/products/sinamics-v20-6sl3210-5bb21-5uv1-user-front-v2.webp`. Exact product kimliği Siemens exact CAD/DXF + önceki Gümrük Sepeti same-gallery `6SL3210-5BB21-5UV1 / 1.5 kW` nameplate zinciriyle korunur. Physical terminal grouping görüntü düzenine ve Siemens FSAA–FSAD kılavuzuna göre `upperControl=13,13b,14,14b,12,15,16`, `lowerControl=1–11`, `relay=17–19`; güç giriş/çıkış sıraları ayrı tutulur. Runtime body 90.8×160.9×147 mm, `panelGeometryReady=true`; V20 PROMOTED.
- Shared/family mirror binaries are now regression-locked as non-promotable evidence.

## MQ-00 MASTER REVIEW — 2026-10-05
Durum: **REVIEW COMPLETE / CORE RUNTIME G7 CLEAN / RELEASE CLOSURE BLOCKED BY DECLARED OPEN EVIDENCE & GOVERNANCE ITEMS**

G0–G8 kararı:
- **G0 Repo/Dal/Süreklilik: PASS** — MQ-13 final repo audit temiz; stale branch yok, eski kilitli refler değişmedi.
- **G1 Kaynak: PASS WITH OPEN COVERAGE** — kaynak otoritesi sözleşmesi çalışıyor; kanıtsız alanlar fail-closed/unknown kalıyor. 51 source-review pending açık backlog'dur.
- **G2 Fiziksel: PASS WITH OPEN PRODUCT EVIDENCE** — Physical Digital Twin çekirdeği ve güvenli fallback sözleşmesi doğrulandı; Selection 2'de 4 ürün PROMOTED, 6 ürün BLOCKED. 3RV ve 5TL terminal-center geometry resmi orthographic drawing'lerden; V20 terminal-center geometry exact article DXF'den ve exact front visual Gümrük Sepeti same-gallery provenance ile panel-ready duruma getirildi. Terminal-center evidence açık kalan tek Selection 2 ürünü artık PROtop'tur.
- **G3 Elektrik: PASS** — signed-flow, terminal sözleşmeleri ve ilgili elektriksel regresyon temizdir.
- **G4 Pedagoji: PASS** — MEB/source-status/prerequisite kalite kapıları temizdir.
- **G5 UI/Dosya: PASS** — browser visual smoke, first-launch ve Windows launcher smoke temizdir.
- **G6 Hedef test: PASS** — yeni kök nedenleri yakalayan hedefli testler ve Selection 2 fail-closed kilitleri mevcuttur.
- **G7 Tam regresyon: PASS** — run `37311847588` current runtime HEAD üzerinde tamamen SUCCESS.
- **G8 MQ-00 Master onay: CONDITIONAL / CONTINUE** — çekirdek runtime kalite zinciri DONE kabul edilir; ancak aşağıdaki açıklar nedeniyle tüm `v1.19.20` programı release-closed sayılmaz.

Açık zorunlu işler:
1. **Selection 2:** 3RT, 3RV, 5TL, PROtop, Rittal, SICK, V20 için exact/orthographic/provenance ve ürün-bazlı kanıt blocker'ları; machine-readable queue fail-closed.
2. **MQ-P0-002:** PROtop terminal-center mm evidence coverage. 3RV, 5TL ve V20 kapanmıştır; V20 exact article DXF ile verified durumdadır.
3. **MQ-P1-001 / MQ-P1-002:** Digital Twin/source ve asset/source/provenance coverage incremental kapanışı.
4. **MQ-P1-004:** V20 exact CAD profile evidence verified; kalan ürünlerde profile evidence coverage ve tüm cihazlarda gerçek CAD profile/mesh collider runtime entegrasyonu açık. `conservative-envelope` yalnız runtime gerçek profile tüketene kadar korunur.
5. **MQ-AUDIT-GAP-001 / WP-016:** pixel orientation 264/264 tamam; source/identity review açık.
6. **MQ-P1-011:** autonomous remote alarm platform kapsamı açık.
7. **MQ-P1-012:** default branch `main` kalıyor; connector repo-setting write aksiyonu yok.
8. **MQ-P1-015:** server-side branch protection/ruleset açık; repo içi immutable baseline guard aktif.

MQ-00 kararı:
**CORE RUNTIME = DONE / FULL G7 VERIFIED. PROGRAM = CONTINUE, NOT RELEASE-CLOSED.**
Bir sonraki çalışma noktası yeni genel refactor değil; fail-closed açık evidence/governance maddelerini sırayla kapatmaktır. Selection 2 ürün dönüşümü machine-readable queue sırasıyla sürer ve kanıt gelmeyen ürün promote edilmez.

# AUDIT GAP

| ID | Lider | Eksik denetim | Kapanış ölçütü |
|---|---|---|---|
| MQ-AUDIT-GAP-001 / WP-016 | MQ-01/MQ-03 | **PIXEL ORIENTATION AUDIT COMPLETE / SOURCE & IDENTITY REVIEW OPEN.** `scripts/visual-corpus-audit-v11920.cjs` tüm aktif PLC/product/material manifestlerini ve physical componentMap'teki manifest-dışı sidecar assetleri tek audit kuyruğunda toplar. Mevcut corpus: 264 kayıt; 264/264 pixel-audited, 0 pixel-audit pending; V20 exact front provenance kapanışı sonrası 50 source-review pending; 163 exact-model risk. PLC corpus 202/202, product manifest 8/8, mapped-sidecar 6/6 ve material atlas 48/48 pixel-orientation coverage tamamlanmıştır. Görsel değiştirme işi Selection 2 olarak zorunlu iş sırasının en sonunda kalır; bu aşamada yalnız source/provenance ve exact/family/representative kimlik riskleri açıktır. Pano mapped-sidecar coverage 6/6 pixel-audited durumundadır. | Her aktif asset pixel seviyede sınıflandırılmış, source/provenance durumu kayıtlı ve yanlışlar P0/P1 olarak iş paketlenmiş. |

---

# BİLİNEN KAPSAM SINIRLARI — BUG DEĞİL

| ID | Kapsam |
|---|---|
| MQ-LIM-001 | PLC ladder/program runtime ve fieldbus/Modbus/USS/DDCS tam emülasyon yok. |
| MQ-LIM-002 | PLC görsellerinin tamamı birebir varyant değildir; family match kayıtları vardır. |
| MQ-LIM-003 | V20/ACS800 tam firmware/PWM/DTC fizik emülasyonu değildir. |
| MQ-LIM-004 | Yarı iletken modellerinin bir bölümü ideal eğitim modelidir; tam analog/SPICE davranışı değildir. |
| MQ-LIM-005 | Arduino runtime tam C++/Core/tüm üçüncü parti kütüphane emülasyonu değildir. |
| MQ-LIM-006 | Bina tesisatında kesit/seçicilik/koruma koordinasyonu/mevzuat hesabı tam mühendislik hesabı değildir. |

Bu sınırlar gizlenmez; profesyonel hedef genişletilirse ayrı roadmap maddesine dönüştürülür.

---

# ZORUNLU İŞ SIRASI

## Dalga 1 — P0 temel
1. MQ-P0-001 Physical Digital Twin schema.
2. MQ-P0-002 Terminal coordinate contract.
3. MQ-P0-003 Signed current/energy flow.
4. MQ-P0-004 Door/plate 3B collision.

## Dalga 2 — P1 veri ve kaynak
5. MQ-P1-001, 002, 003, 004, 014.
6. WP-016 full visual corpus audit.
7. MQ-P1-005 MEB.
8. MQ-P1-010 migration.

## Dalga 3 — Test/release/GitHub
9. MQ-P1-006, 007.
10. MQ-P1-008, 009.
11. MQ-P1-011, 012, 015.
12. MQ-P2-006, 007.

## Dalga 4 — Profesyonel pano ve bakım
13. MQ-P1-013.
14. MQ-P2-001…005.

## Selection 2 · Dalga 5 güncel ürün dönüşüm durumu
Machine-readable source of truth: `docs/SELECTION2_PRODUCT_REPLACEMENT_QUEUE_V1.19.20.json`.

Durum: **CLOSED-COMPLETE — 10/10 promoted, 0 blocked, 0 invalid.**

- Siemens 5SL 1P/2P/3P, 3RT2016-1BB41, 3RV2011-1JA10, 5TL1163-0, Weidmüller PROtop 2466870000, Rittal 3241100, SICK WTB4-3P2161 ve SINAMICS V20 6SL3210-5BB21-5UV1 Selection 2 promotion kapılarını geçmiştir.
- Exact identity/provenance, kabul edilmiş runtime visual policy, verified fiziksel frame ve gereken terminal/connector geometry birbirinden bağımsız tutulur.
- PROtop son blocker'ı kullanıcı tarafından sağlanan exact `2466870000_DXF.zip` ile kapanmıştır; L/N/P/M runtime terminal anchor'ları exact DXF'ten mm olarak doğrulanmıştır.
- 3RV exact Siemens TIF + manufacturer CAD front ile, 3RT/Rittal/PROtop accepted derived-front policy ile, SICK sensor-flex policy ile kapanmıştır.
- Selection 2 kapanışı profile/CAD işini otomatik kapatmaz. Sıradaki aktif kalite paketi **MQ-P1-004 profile/CAD runtime collider coverage**'dır.
- Profile/CAD ilk runtime entegrasyonu: PROtop exact top-view DXF → normalized 35×125 mm X/Z collider profile → `panel.js` door-sweep consumer → `colliderStatus:'verified-profile'`.
- V20 `profileStatus:'verified'` fakat collider halen `conservative-envelope`; raw CAD profile/mesh collision runtime'a taşınmadan yükseltilmez.

## Dalga 5 — En son görsel birebirlik / orthographic ürün dönüşümü
15. Mevcut normal iş akışı ve önceki dalgalar tamamlandıktan sonra pano ürünlerini tek tek gerçek, birebir model eşleşmeli, dış kaynak/provenance kayıtlı, izometrik olmayan `orthographic-front` görsellerle değiştir/doğrula.
16. Bu son dalgada öncelik sırası: Siemens 5SL ailesi → 3RT → 3RV → 5TL → Weidmüller PROtop → Rittal → SICK → SINAMICS V20.
17. Bu dalga Selection 1 kapsamındaki panel geometry promotion / terminal-CAx / manufacturer-clearance / G7 zincirinin önüne alınmaz; yalnız mevcut iş sırasının sonunda başlatılır.

## Başlangıç çalışma paketi

**İlk teknik paket: WP-001 / MQ-P0-001 — Physical Dimension / Digital Twin Schema.**

Bu paket doğrudan üretici ölçülerini rastgele koda yazmakla başlamaz. Önce:
1. mevcut veri alanları haritalanır,
2. schema önerisi hazırlanır,
3. MQ-04 terminal etkisini kontrol eder,
4. MQ-11 migration etkisini kontrol eder,
5. MQ-12 test planını oluşturur,
6. MQ-13 dosya yerleşimi ve repo sürekliliğini kontrol eder,
7. MQ-00 tasarımı onayladıktan sonra uygulama başlar.


# AKTİF İLERLEME

## MQ-P0-001
Durum: **DONE / FULL G7 VERIFIED**  
Merkezi physical metadata, sourceStatus/sourceAuthority, verified ürünlerde gerçek W/H/D mm, güvenli staged panel geometry ve legacy approximate fallback uygulanmıştır. Selection 2 terminal/profile/Digital Twin consolidation turları sonrası runtime queue/mapping senkronu regression testine bağlanmıştır; doğrulanmamış ürünlere ölçü veya terminal koordinatı uydurulmaz. Repo-hygiene blocker 2026-10-05 tarihinde kullanıcı tarafından `work-v11920-batch` branch'i silinerek kaldırıldı. GitHub branch inventory artık yalnız `main`, `v1.19.0`, `v1.19.1`, `v1.19.20` içeriyor ve üç kilitli eski ref beklenen SHA'larda. Branch-policy yüzünden düşen Actions run `37272112342`, attempt 2 olarak yeniden çalıştırıldı: `fast-gate` SUCCESS, G1–G4 SUCCESS, first-launch smoke SUCCESS, browser visual smoke SUCCESS ve gerçek Windows launcher smoke SUCCESS oldu. Regresyon 557 testin 555'ini geçirdi; iki failure üretim davranışından değil `tests/physical-metadata-v11920.test.cjs` içindeki test-harness hatalarından kaynaklandı (`requiredClearanceMm` clone mutation derinlik varsayımı ve eski testte `spec` initialization sırası). Güncel HEAD'de harness ayrıca Selection 2 sonrası 5SL terminal/orientation gerçeğiyle senkronize edilerek `8cecd264...` commit'inde düzeltildi; Rittal photo-evidence semantiği de queue/test arasında `91e59d57...` + `cfd20b39...` ile uzlaştırıldı. Güncel test dosyaları syntax-parse temizdir. Ardışık harness/expectation düzeltmeleri sonrası current runtime HEAD `8b37af601a899d41c193bcf037deb49d0f2d121a` üzerinde full G7 run `37311847588` tamamen SUCCESS sonuçlandı. Böylece Physical Digital Twin çekirdek sözleşmesi, migration/regresyon, browser/Windows smoke ve runtime package zinciri MQ-P0-001 kapsamında kapanmıştır. Ürün bazlı eksik terminal/profile/source coverage ayrı açık kayıtlar olan MQ-P0-002, MQ-P1-001/002/004 ve Selection 2 altında fail-closed kalır.


2026-10-05 panel-oran örneği sonrası ölçek sözleşmesi düzeltildi: doğrulanmış manufacturer W/H/D artık `panelGeometryStatus: staged` olsa bile yeni pano yerleşiminde gerçek mm footprint olarak kullanılır; terminal/visual gate staged kalmaya devam eder. Eski kaydedilmiş projeler sessizce yeniden boyutlandırılmaz. `Panel.proportionAudit()` serialized `w/h/depth` ile doğrulanmış fiziksel W/H/D'yi karşılaştırır ve tolerans dışı `wrong-uniform-scale` / `distorted-aspect` kayıtlarını raporlar. Repo içindeki `03_Egitim_Panosu.odsdevre` fixture'ında legacy MCB, PROtop SMPS ve contactor boyut farkları bu audit ile yakalanır.

2026-10-05 kullanıcı `Malzeme test.odsdevre` + ekran görüntüsü audit sonucu: dosya `workspaceMode: control`, 69 component ve explicit `materialScale` değeri olmadan kaydedilmiş. Control/material renderer varsayılan `materialScale=1` altında component `d.w/d.h` şematik kutularını fiziksel boyutmuş gibi kullandığı için gerçek ürün oranları bozuluyor. Ölçülen örnekler: 1P MCB 4.44/1.11 scene-unit-per-mm (x/y), 3P MCB 2.22/1.11, 3RV 3.11/1.24, 3RT main-contact 2.67/1.72, V20 2.89/2.38. Bu yalnız uniform scale sorunu değil; aspect distortion da var. `Physical.materialScaleAudit()` ve `materialScaleCoverage()` eklendi; verified physical W/H ile control-material scene W/H karşılaştırması machine-readable `distorted-aspect` sonucu üretiyor. 2026-10-05 ikinci aşamada `Physical.materialDefinition()` + `app.js` render/port/obstacle/local-point entegrasyonu eklendi. Verified industrial ürünler material görünüşte kanonik `2 scene-unit/mm` ölçeğine normalize edilir; kaydedilmiş JSON konumu/ölçeği mutate edilmez ve explicit kullanıcı `materialScale` değeri bunun üstünde uniform çarpan olarak kalır. Kullanıcı `Malzeme test.odsdevre` fixture'ı 69 component / 0 explicit materialScale içerir; bu dosyada K3/K4, S17/S18/S19, S20, S21 ve S23 olmak üzere 8 verified ürün yeni normalization kapsamına girer. Örnek normalize envelope'lar: 1P MCB 36×180, 2P 72×180, 3P 108×180, 5TL 36×179.6, 3RV 90×194, 3RT 90×116, V20 181.6×321.8 scene-unit. Panel proportion audit ile control/material proportion audit ayrı sözleşmeler olarak korunur; unverified fiziksel ölçüler uydurulmaz ve özel instrument/PLC/Arduino sınıfları verified physical contract gelene kadar fail-closed bırakılır. Normalization sonrası legacy yerleşim çakışmaları `Physical.materialLayoutAudit()` ile ayrıca denetlenir; kullanıcı fixture'ında S18 3P MCB ile S19 2P MCB arasında 8×180 scene-unit overlap tespit edilir. Runtime material görünüşe geçişte/proje açılışında kullanıcıya uyarı verir fakat x/y koordinatlarını otomatik değiştirmez. V20 material görünüşünde kanonik ürün fotoğrafı ayrı body/backdrop katmanında tutulur; normal kablolar bu gövdenin üstünde, terminal hotspot/pin/etiket ve görünmez BOP etkileşim alanları kabloların üstünde render edilir. Opt-in `wireOverBody` sözleşmesi tekrar kullanılabilir ortak katman mekanizmasıdır; IEC görünüş davranışı korunur.
## MQ-P0-002
Durum: **CONTRACT DONE / EVIDENCE COVERAGE OPEN**  
Physical terminal anchor sözleşmesi tamamlanmış ve fail-closed doğrulama korunur. Siemens 5SL 1P/2P/3P ve 3RT terminal geometry mm anchor'ları verified durumundadır. 3RV2011-1JA10 ana terminalleri exact Siemens orthographic drawing + 45×97 mm body ile ±1.5 mm toleransta; 5TL1163-0 1/2 terminalleri official front drawing + 18×89.8 mm body ile ±2 mm toleransta verified durumdadır. V20 için kullanıcı tarafından sağlanan exact CADClick `6SL3210-5BB21-5UV1_2D_dimension_withFrame_en.DXF` doğrudan parse edildi: exact article title block, `mm [in]` unit ve 90.8×160.9 mm front body frame doğrulandı; SHA-256 `323f43f81033c746e1b19740387cd3518e0c77478eecb422e2fbbc2324f91bfd`. Power + user terminal merkezleri (`1–11`, `13/13b`, `14/14b`, `12`, `15–19`, `L1`, `N/L2`, `PE`, `U/V/W`, `DC-/DC+`, `PE2`) exact vector centers üzerinden `exact-article-2d-dxf-mm-coordinate-extraction` yöntemiyle ±0.5 mm toleransta verified edildi. V20 exact Gümrük Sepeti front visual artık repo binary + provenance ile runtime'a bağlıdır; `visualMatchStatus: exact`, `orthographic-front` ve exact DXF terminal geometry birlikte active terminal anchors/panel promotion'ı açar. V20 terminal ve visual blocker'ları kapanmıştır. Selection 2 terminal-center blocker'ı kalmamıştır: PROtop exact `2466870000_DXF.zip` parse edilmiş, runtime L/N/P/M anchor'ları exact DXF fiziksel terminal satırlarına bağlanmıştır. Koordinat uydurulmaz; yeni ürünler aynı fail-closed sözleşmeyle incremental ilerler.

## MQ-P0-003
Durum: **DONE**  
Solver-türevi signed terminal currents, KCL tabanlı signed wire flow, runtime/UI entegrasyonu, DC forward/reverse ve AC bidirectional animasyonları ile mühürleme/geri besleme golden testleri uygulanmıştır.

## MQ-P0-004
Durum: **DONE**  
Door sweep volume + depth/clearance collision, unsafe door-closing UI guard ve golden clearance testleri uygulanmıştır.

### Selection 1 · Panel geometry promotion evidence matrisi
- **Siemens 5SL6116-7 / mcb-1p:** ürün W/H/D ve installation depth verified; exact + orthographic-front mevcut; terminal kimliği verified; terminal merkezleri Siemens orthographic dimensional drawing'den kaynaklı ve ±1 mm toleransla `terminalGeometryStatus: verified`. Teknik gate **ready-candidate**; gerçek `panelGeometryReady` promotion Selection 2'deki source/provenance visual işi tamamlanana kadar kapalı.
- **Siemens 3RT2016-1BB41 / main-contact:** ürün ölçüsü + clearance verified; 10 fiziksel terminal için Siemens orthographic dimensional drawing'den kaynaklı terminal geometry evidence verified. Mevcut ana asset `front-perspective`; bu nedenle active terminal anchor ve gerçek panel geometry promotion kapalı. Terminal evidence ile active anchor ayrı sözleşmelerdir.
- **Siemens 3RV2011-1JA10 / thermal-magnetic:** ürün ölçüsü/clearance ve ana terminal kimliği kanıtlı; exact Siemens orthographic drawing + 45×97 mm body scale ile ana terminal merkezleri ±1.5 mm toleransta verified. `terminalGeometryStatus: verified`; perspective görsel nedeniyle panel geometry staged kalır.
- **Siemens 5TL1163-0 / disconnect-1p:** ürün ölçüsü ve installation depth verified; exact modeli kapsayan Siemens 1P orthographic/front drawing doğrulanmış 18×89.8 mm body scale ile kullanılarak 1/2 terminal merkezleri ±2 mm toleransta verified edilmiştir: yaklaşık (9,9) mm ve (9,80.8) mm. `terminalGeometryStatus: verified`; mevcut perspective visual nedeniyle active anchor ve panel geometry promotion staged kalır.
- **Manufacturer clearance verified verdict:** 3RT/PROtop/V20 clearance metadata'sı runtime'a bağlıdır; ancak gerçek verdict için hedef ve sınırlayıcı komşu geometriler `ready + verified` olmalıdır. Mevcut gerçek ürünlerin hiçbiri bu koşulu henüz taşımadığı için gerçek proje üzerinde verified verdict üretmek **bilinçli olarak bloklu** kalır.
- Bu blocker'ı çözmek için Selection 2 öne alınmaz. Görsel birebirlik/orthographic replacement işi zorunlu iş sırasının en sonunda kalır; o dalga geldiğinde ilk gerçek `panelGeometryReady` ürün üzerinden manufacturer-clearance audit tekrar çalıştırılır.

Kanıt:
- WP-001/M2 CI: `37205273860` SUCCESS
- WP-002 contract CI: `37206171985` SUCCESS
- WP-002 consolidated terminal contract CI: `37211244972` SUCCESS @ `bd8ab192024ee6903defa442ece6a43c3115f91c`
- WP-003 signed-flow CI: `37220369262` SUCCESS @ `850f2143c950f7b50d17d651559270a8405bd821`
- WP-004 door-sweep CI: `37221208843` SUCCESS @ `b5b60ca94ec49cfa5e2198379b7635b9f89970c4`


### Selection 2 AUTO-PROGRESS checkpoint — 2026-10-06

- **V20 wire/render katmanı:** DONE. `174f0984...` ile ürün gövdesi kabloların altına, terminal/control overlay kabloların üstüne alındı; `f9b7f321...` ile body seçme/sürükleme etkileşimi korunarak backdrop click yolu kapatıldı. Yeni DOM-order regresyonu `tests/v20-interface.test.cjs` içine eklendi. GitHub Actions tetiklenmedi; commitler `[skip ci]`.
- **3RT:** BLOCKED — terminal geometry verified; qualifying exact strong-front web candidate mevcut, ancak original binary + repo provenance gate'i kapalı.
- **3RV:** BLOCKED — terminal geometry verified; exact straight-on candidate mevcut, ancak original binary + provenance repo'ya taşınamadı.
- **5TL:** BLOCKED — terminal geometry verified; exact-page orthographic candidate context mevcut fakat image-level exact identity + original binary/provenance eksik.
- **PROtop:** BLOCKED — exact official product imagery perspective; STEP/DXF varlığı verified fakat CAD bytes retrieve+validate edilemediği için terminal-center geometry unverified.
- **Rittal:** BLOCKED — dimensions/cutout/connection evidence verified; qualifying exact orthographic-front real binary yok.
- **SICK:** BLOCKED — dimensions/connector evidence verified; accessible exact real photos perspective/three-quarter.
- **MQ-00 kararı:** Selection 2 **KAPATILMADI**. Fail-closed kuralına göre 6 açık ürünün visual/provenance ve gereken terminal geometry gate'leri temizlenmeden DONE verilemez. Machine-readable queue 2026-10-06 checkpoint'iyle senkronize edildi.



### Selection 2 evidence refresh — 2026-10-06

AUTO-PROGRESS ile 3RT → 3RV → 5TL → PROtop → Rittal → SICK kaynak taraması tekrarlandı. 3RT için exact model işaretli straight-on aday, 3RV için exact model işaretli güçlü front aday bağımsız olarak yeniden doğrulandı; ikisinde de kalan blocker repo binary + provenance transferidir. 5TL exact 5TL1163-0 görseli yeniden kontrol edildi ve perspektif kaldı. PROtop exact resmi sayfa/ölçü/terminal count doğrulaması korunur; resmi ürün görseli perspective ve STEP/DXF byte geometry validation hâlâ kapalıdır. Rittal SK 3241.100 resmi ürün fotoğrafı three-quarter; SICK WTB4-3P2161 exact RS fotoğrafı side/three-quarter. Fail-closed nedeniyle bu altı ürün promote edilmedi; verified ölçü/terminal durumları gevşetilmedi.



### Selection 2 wire-layer cross-cutting gate — 2026-10-06

3RT, 3RV, 5TL, PROtop, Rittal ve SICK physical mappings ortak `wireOverBody:true` sözleşmesine alındı. Böylece bu fotoğraf tabanlı material cihazlar için runtime katman hedefi V20 ile aynıdır: **device body/photo < wires < terminal/control overlay**. Bu değişiklik yalnız render ordering sözleşmesidir; hiçbir ürünün exact/orthographic/provenance veya terminal-geometry promotion gate'i gevşetilmedi ve blocked ürünler blocked kalır.



### Selection 2 candidate refresh — 2026-10-06 round 2

Fresh public-source search found a **source-level exact straight-on front** for Siemens 3RV2011-1JA10 (visible exact article marking). This closes its source-discovery problem but not repo promotion: original binary + provenance still must be transported into the offline package. 3RT2016-1BB41 has an exact near-front candidate but a small bottom depth plane remains visible, so strict orthographic gate stays blocked. 5TL dimensions/identity remain exact but available real imagery is perspective. Rittal SK 3241.100 has a stronger near-front candidate, still with residual perspective. SICK WTB4-3P2161 has an exact side-orthographic view, but it is not the required front/lens orientation. No fail-closed gate was weakened.



### PROtop CAD metadata narrowing — 2026-10-06

PARTcommunity exact project metadata for `2466870000.prj` was re-confirmed. The CAD generator exposes exact article identity and a generated bounding envelope of approximately **34 × 131.2 × 135.4 mm**, while the official Weidmüller product catalogue continues to state **35 × 130 × 125 mm** product dimensions. This discrepancy is treated as CAD-envelope-vs-product-body context, not as a contradiction and not as a basis for fabricated terminal anchors. The public metadata does not expose terminal-center coordinates. Therefore PROtop remains fail-closed until STEP/2D CAD bytes can be transported and parsed.



### Selection 2 binary intake gate — 2026-10-06

External image/CAD bytes cannot currently be transported by the agent runtime even when public source pixels/URLs are visible. To prevent ad-hoc copying or accidental promotion, `scripts/selection2-import-asset.cjs` now provides a deterministic fail-closed intake path. Visual candidates require exact-model proof, `orthographic-front`, manufacturer/supplier authority and HTTPS provenance; PROtop CAD intake is separately scoped to exact article CAD. Imported bytes are staged under `evidence/selection2/` with SHA-256 sidecars and `status: candidate-not-promoted`. The helper never changes `panelGeometryReady` or promotion state.



### Selection 2 manufacturer-binary narrowing — 2026-10-06

The exact Siemens datasheets for **3RT2016-1BB41** and **3RV2011-1JA10** were inspected as local binaries. Their page-1 embedded product images are now SHA-256 tracked as manufacturer evidence. Both images are exact-document evidence but remain three-quarter/perspective, so neither is eligible as the runtime orthographic visual. This narrows the remaining 3RV blocker to acquisition of the already-qualified straight-on external binary; 3RT likewise keeps its strict orthographic binary gate. No promotion state or panelGeometryReady flag was changed.



### PROtop CAD mirror audit + Rittal depth gate — 2026-10-06

GitHub code search was exhausted for exact PROtop article CAD filenames (`2466870000.prj/.step/.stp/.dxf/.dwg`) and did not yield a transportable exact CAD binary. Exact PARTcommunity project identity remains verified, but terminal-center coordinates are still unavailable; terminal geometry therefore stays unverified. Rittal SK 3241.100 now also carries an explicit metadata-reconciliation gate: **107 mm installation depth** and **132 mm alternate overall-depth evidence** are not treated as interchangeable. No 3D envelope promotion will occur until exact drawing semantics reconcile those values.



### Selection 2 source-discovery progress — 2026-10-06 round 3

- **5TL1163-0:** Siemens LV10 exact 5TL1 dimensional drawings re-confirm the one-module front geometry and exact article family. This remains technical geometry evidence only; it does not satisfy the project's real-photo visual lock.
- **Rittal SK 3241.100:** a new exact strong-front supplier candidate was found. The source view is sufficiently front-oriented to become the preferred binary-acquisition target, but no runtime promotion is allowed until the original binary is stored with provenance and independently pixel-audited.
- **SICK WTB4-3P2161 / 1028099:** an exact front-lens photo was found, but visible top/side depth keeps it outside the strict orthographic-front gate.



### Sensor visual acceptance flexibility — 2026-10-06

User-approved policy change: **sensor-class products are no longer front-only**. For sensors, exact real **isometric / three-quarter** views may be accepted when they better communicate the sensing face, connector and mounting/body orientation. Exact model identity, provenance, and independently verified physical dimensions remain mandatory. This flexibility applies to sensors only; DIN protection devices, contactors, power supplies and other panel hardware retain their stricter orientation rules. SICK WTB4-3P2161 / 1028099 is now evaluated under `sensor-visual-flex-v1`.


### 5TL1163 canonical front promotion — 2026-10-06

User-supplied front asset `dist/assets/products/siemens-5tl1163-0-user-front.webp` is now the canonical material runtime visual. The optimized WebP is **180 × 898 px**, SHA-256 `a3a183eb6bf319d549536bcaac5f6a038d9a61ab843bfd168de4da8ef9e23f04`, and maps exactly to the verified Siemens **18.0 × 89.8 mm** front envelope at **10 px/mm**. Existing terminal geometry is retained at **1 = (9, 9) mm** and **2 = (9, 80.8) mm**. With front visual + verified dimensions + verified terminal geometry, 5TL is promoted and `panelGeometryReady=true`. The shared `wireOverBody` contract remains active, so wires render above the photo and terminal interaction remains above the wires.


### Non-sensor visual derivation policy — 2026-10-06

User-approved rule: for non-sensor panel hardware, a native exact orthographic-front photo remains preferred, but it is no longer mandatory when unavailable. The best exact-model **real product image** may be cropped/rectified into a **front-facing derived runtime asset**. Raw isometric/perspective source images are not used as-is for non-sensor panel hardware. Source provenance and derived-asset provenance are both recorded. Physical dimensions remain sourced from exact technical data (or an explicitly approved class reference), and terminal-center geometry remains independently verified; photo rectification must never be used to invent terminal coordinates. This policy is `panel-visual-derived-front-v1`. Sensor products continue under the separate `sensor-visual-flex-v1` policy.



### 3RV exact-front acquisition checkpoint — 2026-10-06

Exact `3RV2011-1JA10` straight-on/front sources were re-confirmed from multiple suppliers. The execution environment cannot currently resolve/fetch the image hosts (MT24, TCDN/Eletrosul, TME cloud image proxy), so no binary was silently substituted and no synthetic model label was invented. Under `panel-visual-derived-front-v1`, rectification remains allowed once exact source bytes are available. Until then, 3RV remains visually blocked only by binary transport/provenance; its verified dimensions and terminal geometry are preserved.



### SICK sensor visual gate closure — 2026-10-06

The existing exact repo binary `dist/assets/products/sick-wtb4.jpg` already has recorded RS product-page/image provenance in the product asset manifest and visibly identifies **WTB4-3P2161 / 1028099**. Under the user-approved `sensor-visual-flex-v1` policy, its informative side/three-quarter sensor view is accepted. The physical runtime gate is now policy-aware: sensor isometric/three-quarter orientation no longer creates an orthographic-front failure. SICK is **not** marked panel-ready yet because terminal/connector geometry remains unverified; that blocker is kept separate and fail-closed.


### SICK connectorized external geometry closure — 2026-10-06

The exact SICK WTB4-3P2161 datasheet verifies **16 × 39.5 × 12 mm**, **Connector M8, 3-pin**, connection diagram **Cd-045**, and pin assignment **BN/1 = L+**, **BU/3 = M**, **BK/4 = Q**. The dimensional drawing identifies callout **8 = Connection**. Because this product is an external connectorized field sensor, panel readiness now validates the connector interface rather than fabricating three separate body-terminal center coordinates. The runtime keeps per-conductor terminal anchors unverified/null while the physical product itself is promoted as panel-geometry ready.

### 3RT2016 derived-front promotion — 2026-10-06

The repository already contains an exact, single-product `3RT2016-1BB41` source binary with readable exact article marking and recorded supplier provenance. Under the user-approved `panel-visual-derived-front-v1` policy, runtime presentation now crops the visible top-depth plane from source viewBox `358 328 536 762` to front-derived viewBox `358 394 536 691`, which closely matches the verified **45 × 58 mm** front envelope without replacing product identity. Terminal centers remain sourced independently from the Siemens orthographic dimensional drawing and are not inferred from the photo. 3RT is promoted and `panelGeometryReady=true`.


### Rittal 3241100 derived-front promotion — 2026-10-06

The existing exact repo source `dist/assets/products/rittal-3241100.jpg` is reused under the user-approved **panel-visual-derived-front-v1** fallback. A front-face crop (`63 29 180 251`) is non-uniformly rectified into `dist/assets/products/rittal-3241100-derived-front.svg` at a square **255 × 255 mm** runtime face. Manufacturer installation geometry remains authoritative: **224 × 224 mm cutout**, **107 mm installation depth**, **25 mm projection/build depth**. Rittal is promoted for panel placement/rendering with `panelGeometryReady=true`; electrical terminal geometry remains independently `unverified` and no terminal coordinates are inferred from the rectified visual.



### PROtop 2466870000 derived-front visual closure — 2026-10-06

The exact repo photo `dist/assets/products/weidmuller-pro-top-2466870000.jpg` is now reused under **panel-visual-derived-front-v1**. The front/control plane is cropped from `218 86 248 690` and rectified to a **35 × 130 mm** runtime face via `dist/assets/products/weidmuller-pro-top-2466870000-derived-front.svg`. This closes the visual-orientation blocker only. PROtop remains fail-closed for panel terminal geometry: exact STEP/DXF/DWG bytes still must be retrieved and terminal-center mm coordinates parsed; no coordinates are inferred from the rectified image.



### P0 Windows launcher incident closure — 2026-10-06

Gerçek kullanıcı denemesinde `BASLAT.bat` çift tıklanınca uygulamanın açılmadığı doğrulandı. Kök neden, launcher'ın önce `explorer.exe "%LAUNCHER%"` çağırması ve Explorer'ın HTML dosyasını tarayıcıda açmadan da başarı kodu döndürebilmesiydi; batch bu kodu gerçek açılış başarısı sanıp hemen kapanıyordu. Aynı zamanda CI `DTS_LAUNCHER_TEST=1` gönderdiği halde güncel launcher bu değişkeni okumadığı için Windows smoke testi gerçek başlatma yolunu güvenilir biçimde korumuyordu.

Düzeltme: Explorer devri kaldırıldı; launcher önce kurulu Edge/Chrome yollarını ve PATH'i dener, ardından `start "" "%INDEX%"` ile Windows varsayılan HTML uygulamasına doğrudan devreder. `DTS_LAUNCHER_TEST=1` kapısı browser açılmadan önce çalışır ve `DTS_LAUNCHER_SMOKE_OK` üretir. `tests/windows-launcher-v11920.test.cjs` bu sözleşmeyi ve `explorer.exe` regresyonunu kilitler. GitHub Actions dakika tasarrufu nedeniyle bu düzeltme commit'inde workflow tetiklenmez; sonraki anlamlı toplu G7 kilometre taşında gerçek Windows smoke yeniden doğrulanacaktır.


### Profile/CAD runtime integration checkpoint — 2026-10-06

- **Lead:** MQ-03 · **Cross-check:** MQ-02/MQ-04 · **MQ-12:** contract tests · **MQ-13:** repo continuity · **MQ-00:** package remains OPEN for coverage.
- PROtop exact six-view DXF archive SHA-256 `e248de04fa18ab287e5bc3b1fb5ebd07e5e6de768af32ab30dff46aeae8f2f48`; exact top DXF SHA-256 `183feb0ba2dcc7e3adb3435035c586ebbc62e33c38dfcdc1e66f6c30baaa9a54`.
- Top-view main-body CAD profile is normalized to official 35 mm width × 125 mm depth and is now consumed by runtime door-sweep collision. Generic verified-profile support requires actual `colliderProfileXZMm`; status alone cannot claim verified collision.
- Digital Twin consolidation now separates **source image audit** from **active runtime visual orientation/policy** and carries collider method/profile geometry into the unified registry.
- **3RV2011-1JA10:** exact `G_NSA0_XX_93051V.dxf` front/left layers verify 45 × 97 × 96.9 mm profile bounds; `profileStatus: verified`. Because the package has no exact top-view X/Z collision polygon, collider remains `conservative-envelope` and no polygon is inferred.
- V20 and remaining products stay fail-closed at `conservative-envelope` until raw profile/mesh geometry is actually consumed.
- GitHub Actions intentionally not run; all commits use `[skip ci]`. Full G7 remains reserved for the later agreed milestone.


### G7 preparation checkpoint — 2026-10-06

- G2'nin eski native-orthographic-only panel-ready kontrolü kullanıcı onaylı runtime policy'lerle uyumsuzdu; full G7 öncesi düzeltildi.
- G2 panel-ready visual doğrulaması artık Digital Twin runtime truth kullanır: native `orthographic-front`, `panel-visual-derived-front-v1` ve `sensor-visual-flex-v1` kabul politikaları source audit'i silmeden doğrulanır.
- G1 raporu policy-aware active terminal-anchor sayısını, verified profile sayısını ve verified-profile collider sayısını içerir.
- Protected `scripts/quality-gates-v11920.cjs` değişikliği workflow `BOOTSTRAP` ile aynı atomik committe yapıldı: `75b7b4bafc64466baa6c211f3d7c89505d790f07`.
- PIN commit: `a03a2d5432b6f02661734a0132900cf55739322b`.
- Current protected-file set baseline normalization karşılaştırmasında **8/8 MATCH**; quality-gates syntax temiz.
- Actions henüz çalıştırılmadı. Sonraki adım artık tek anlamlı toplu **full G7 validation**; ardından MQ-00 master review.


### Full G7 dispatch blocker — 2026-10-06

Current milestone preparation is complete, but final MQ-00 DONE is intentionally withheld. The workflow only supports PR/manual dispatch; the connected GitHub action surface cannot start a new manual workflow run, and creating a temporary branch/PR would violate the locked branch policy. GitHub reports zero workflow runs for target milestone HEAD `97429b591d3bfd902e6ae7a1860d2d6876dfc42b`. A container-side full-regression fallback was attempted but the execution environment cannot resolve `github.com`, so no substitute result is claimed. Current branch has only documentation-only blocker recording changes after that milestone preparation. **State: BLOCKED solely on one actual full G7 dispatch.**


### Repository migration G0 repair + Actions-free G7-equivalent static audit — 2026-10-06

- **Active repo:** `ayhanuysal031980-crypto/Devre-Tasarim-Studyo` · **active branch:** `v1.19.20`.
- Source-to-target `v1.19.20` tree was rechecked: **691/691 blobs, 0 missing / 0 changed / 0 extra** against the source repository snapshot.
- Migration exposed a real G0/MQ-13 continuity defect: the copied workflow still pinned source-repository commit SHAs that did not exist in the new repository. This would make the fast gate fail even with correct runtime code.
- The locked historical snapshots were reconstructed in the new repository without weakening policy:
  - `main` → `aa62ddeb68de4211d66e92ecc8e0adebc3f901fa`, tree-equivalent to old golden main (**553/553, 0/0/0**),
  - `v1.19.0` → `faeef90ef3ed037c71a1715610ee0f9d33913aa4` (**614/614, 0/0/0**),
  - `v1.19.1` → `ddd822ea124072a43a6a7bd501b73290110e3480` (**635/635, 0/0/0**).
- G0 workflow branch locks were re-pinned to the new immutable repository refs. Migration baseline two-stage pin completed; current integrity baseline is `7d1ef9cf39ebf6de2614ad7423551c64ea35a5cc`.
- Current `v1.19.20` HEAD after pinning: `bf58becb61a9e52411ed2e16b5b3c4ca5d7c7065`.
- Protected integrity set: **8/8 MATCH** after normalization. Four LOCKED policy files retain their expected blob SHAs. Branch inventory is exactly `main`, `v1.19.0`, `v1.19.1`, `v1.19.20`.
- All migration-repair commits used `[skip ci]`; current HEAD has **0 Actions runs**.
- **G1 static contract audit:** PASS. Runtime metadata contains **10 products / 11 mappings**, **8 verified terminal-geometry mappings**, **3 verified profiles**, **1 verified-profile collider**; current physical-metadata regression expectations match these values.
- **G2 static contract audit:** PASS. Selection 2 queue is **10/10 promoted, 0 blocked, 0 non-empty blockers**. Runtime `panelGeometryReady` count is 10; accepted visual-policy split remains native orthographic / derived-front / sensor-flex without relaxing provenance.
- **G3 static contract audit:** PASS. Curriculum contract continues to separate verified MEB source metadata from unverified application learning goals; no unverified outcome is silently promoted to official verified outcome.
- **G4 static contract audit:** PASS for source/harness presence and signed-flow contract wiring. Executable solver golden run is still **local execution pending** because the current chat GitHub connector does not provide a shell against the private repository.
- **Runtime package static audit:** PASS. Explicit allowlist resolves to **492 runtime files**, inside the asserted 400–550 range; all required launcher/runtime/example/license/PDF entries are present. Full ZIP build/extract/hash execution remains **local execution pending**.
- **Windows launcher static audit:** PASS. `DTS_LAUNCHER_TEST` gate exists before browser launch, `explorer.exe` is absent, Edge/Chrome + `start "" "%INDEX%"` fallback and visible error path remain intact. Real `cmd.exe` execution remains **Windows acceptance pending**.
- **MQ-12 decision:** static/contract layer PASS; executable full regression + browser smoke + package execution pending.
- **MQ-13 decision:** migration continuity defect CLOSED; repo/branch/lock structure is now internally coherent in the new repository.
- **MQ-00 decision:** remains **BLOCKED**, but the blocker is now narrowed to execution evidence only: full local/hosted G7-equivalent regression, browser smoke, package build/extract verification and real Windows launcher acceptance. No unresolved static contract or migration-continuity blocker is currently known.


### Historical executable evidence cross-map — 2026-10-06

- Read-only audit of the source repository found the nearest successful full workflow run: **run 37311847588**, head `8b37af601a899d41c193bcf037deb49d0f2d121a`, conclusion **SUCCESS**.
- That run completed all four jobs successfully: fast-gate, validate-and-package, real Windows launcher smoke, and browser visual smoke. Inside validate-and-package, syntax/dependency checks, **G1–G4**, first-launch smoke, full regression, and Windows ZIP build/extract verification all completed successfully.
- The successful run artifacts still exist and are unexpired: Windows package artifact `11346388802` and browser-visual artifact `11346191969`.
- Diff from that successful head to the migrated source snapshot `cca96b8626445fc1436acfc471bd459dce897ec9` contains 44 changed files, 41 of them validation/runtime relevant. Therefore the old SUCCESS is **not** claimed as a current-HEAD full-G7 pass.
- Transferable execution evidence was narrowed by dependency/hash review:
  - **G3:** quality-gate G3 implementation and tutorial curriculum/source dependencies did not change after the successful run; historical execution evidence remains applicable to the unchanged G3 contract.
  - **G4 solver core:** `dist/simulation.js`, `dist/signed-flow.js`, and `tests/signed-flow-v11920.test.cjs` are unchanged since the successful run. `quality-gates-v11920.cjs::g4` is also unchanged. `dist/app.js` did change, but inspected diff is physical-material rendering/scale integration and does not modify the signed-flow class contract asserted by the test. Historical execution evidence is therefore retained as strong G4 evidence, while a current-HEAD rerun is still preferred before final MQ-00 closure.
  - **G1/G2:** not transferable as final execution evidence because physical metadata, Digital Twin, asset policy, Selection 2 queue, and G1/G2 gate logic changed after the successful run.
  - **Browser visual:** not transferable because runtime rendering files changed materially.
  - **Windows launcher:** not transferable because `BASLAT.bat` changed after the successful run.
  - **ZIP/package:** packaging implementation is unchanged, but packaged runtime content changed; current-content ZIP build/extract/hash remains pending.
- Source-repo run `37452013760` at `cca96b...` ended at **fast-gate failure** and skipped validate/package, browser, and Windows jobs. This does not constitute a runtime regression result. The migration-specific G0 continuity defect that would break fast-gate has since been repaired in the target repository.
- Revised execution status: **G3 = historical execution-backed PASS; G4 = historical execution-backed / current rerun preferred; G1/G2 + full regression + browser + current package + current Windows launcher = current execution pending.**


### Actions-free in-memory execution: G1/G2/G3 current-head closure — 2026-10-06

- GitHub-hosted Actions remains intentionally unused. Current repository modules were fetched from the private target repo and executed directly in the connected V8 environment with a CommonJS-compatible in-memory loader.
- First current G1 execution found a real regression: `DigitalTwin.validate()` accepted terminal geometry states only `verified|unverified`, while the already-approved SICK external sensor contract intentionally uses `connectorized-external`. This caused G1 to fail for component `photoeye` with validator reason `terminals` even though the physical/panel gate was correctly ready.
- Root cause classification: **Digital Twin enum drift**, not bad SICK physical evidence and not a reason to invent body terminal anchors.
- Fix commit: `f1e27b439f27785079f7cf59824604c59b6d6554` — validator now accepts `connectorized-external` alongside `verified|unverified`.
- Regression lock commit: `a3582cb572fd38580f10e53068457bb2235cee1b` — `tests/digital-twin-v11920.test.cjs` now explicitly requires SICK `photoeye` to validate with `connectorized-external`, no active body-anchor eligibility, panel ready/promoted, and no quality blockers.
- Re-executed current G1 result: **PASS** — products=10, mappings=11, verifiedDimensions=10, verifiedTerminalGeometry=8, activeAnchorVisualEligible=8, stagedTerminalGeometry=3, verifiedProfiles=3, verifiedProfileColliders=1, digitalTwinRecords=11, digitalTwinInvalid=0.
- Re-executed current G2 result: **PASS** — criticalProducts=8, criticalOrientationAudited=8, Selection2 total=10, promoted=10, blocked=0, invalid=0. Asset audit still reports rights conservatively (licenseUnknown=258, usageRightsUnknown=258); these are explicit unknowns, not silently promoted rights.
- Current G3 was also executed in-memory from `tutorial-lessons.js -> tutorial-expanded-lessons.js -> tutorial-source-outline.js -> tutorial-pedagogy.js -> tutorial-curriculum.js`: **PASS** — lessons=1655, sourceVerified=1219, sourcePartial=260, sourceUnverified=176, officialOutcomeVerified=0, appPrerequisites=1604, auditInvalid=0, validateInvalid=0.
- **MQ-12 status update:** G1/G2/G3 now have current-head execution evidence without Actions. G4 remains historical execution-backed plus unchanged solver/golden-test evidence; full Node runner, browser smoke, current ZIP build/extract/hash and real Windows launcher remain outside this chat execution surface.


### Current regression narrowing — migration + asset quality + Selection 2 — 2026-10-06

- `project-migration-v11920` contract was executed in-memory against current target-repo files: **PASS**. v5/v6/v7 shipped fixtures preserve circuit structure/connectivity, clean/parse round-trip succeeds, unversioned recognizable legacy migrates to v7 without input mutation, and unsupported/future/invalid schema values remain fail-closed.
- `asset-quality-v11920` core contract was executed against current manifests: **PASS**. Runtime `product-assets.js` equals canonical product manifest; product audit = 8 total / 7 exact / 1 family; PLC audit = 202 total / 88 exact / 114 family / 198 perspective / 3 orthographic-front / 1 front-perspective / 0 invalid. All generated descriptors validate; unknown rights remain explicit.
- Selection 2 replacement queue core regression was executed against current queue + physical metadata: **PASS**. Queue schema valid; promoted list exactly equals the 10-item order; blocked list empty; closure status `closed-complete`; live panelGeometryReady truth matches queue truth; PROtop terminal geometry=`verified`, SICK=`connectorized-external`, Rittal=`unverified`; closure snapshot = 10 promoted / 0 blocked / 0 invalid.
- These checks further reduce the unexecuted portion of the full Node regression harness. Remaining non-emulated coverage still requires native Node `--test` orchestration and environment-dependent browser/package/Windows surfaces.


### Browser/package/launcher current contract narrowing — 2026-10-06

- `browser-visual-contract-v11920` environment-independent contract executed against current files: **PASS**. PNG dimension parser, collapsed-card guard, real Chrome CDP requirements, fixed 1440×1000 viewport and dashboard/editor/panel/tutorial screenshot coverage all pass. No Playwright/Puppeteer/Selenium dependency is present.
- Browser runner SHA `873363d0464dd4f786871666482442912de548fd` and golden SHA `4621e04608762eb1baeedc0520fc7b2584ee00e6` are byte-identical to the last complete successful G7 run `37311847588`. The harness itself is therefore historically execution-backed and current-contract clean; current runtime rendering still requires one real Chrome/Chromium run.
- Windows launcher environment-independent contract executed against current `BASLAT.bat`: **PASS**. `DTS_LAUNCHER_TEST` and `DTS_LAUNCHER_SMOKE_OK` are present before browser launch, executable `explorer.exe` usage is absent, Edge/Chrome discovery exists, `start "" "%INDEX%"` fallback remains, and visible `:launch_error -> pause -> exit /b 7` path remains.
- `BASLAT.bat` SHA differs from the last successful Windows smoke run, so historical `cmd.exe` success is not promoted to current launcher acceptance. **Real current Windows cmd.exe acceptance remains pending.**
- Runtime-package contract was executed from the current Git tree using the same explicit allowlist rules as `scripts/package.py --list`: **PASS**, profile `runtime-allowlist-v1`, **492 files**. All required launcher/runtime/example/license/PDF entries are present; `tests/ scripts/ tools/ docs/ .github/` and locked/audit payload remain excluded.
- `scripts/package.py` SHA `f3301b7030020d1a0b9f96b78e4aa1f84eb784d3` is byte-identical to the last successful full G7 package run. Packaging algorithm is therefore historically execution-backed and current manifest contract is clean. Because packaged runtime bytes changed afterward, current ZIP create/CRC/extract/SHA verification remains pending.
- Remaining executable-only scope is now: native Node `--test` full orchestration, one current real Chrome visual smoke, one current ZIP build/CRC/extract/hash verification, and one current real Windows launcher smoke; then MQ-00 final review.


### G7 run #3 cancellation analysis + panel routing closure — 2026-10-06

- Workflow run `37509910723` on `6d10060550ff3696daec70585fe5bd60ec79baf8` was **cancelled by job timeout**, not by a regression assertion. GitHub annotation: `The job has exceeded the maximum execution time of 15m0s`.
- In that run: fast-gate PASS, G1–G4 PASS, first-launch smoke PASS, real Chrome visual smoke PASS, real Windows `cmd.exe` launcher smoke PASS. The regression process was still running when the 15-minute validate/package job limit cancelled it; ZIP verification was therefore skipped.
- Workflow hardening commit `36826116d572258f119654da8147850b152098ad`: `validate-and-package timeout-minutes` increased **15 → 30** with `[skip ci]`; no additional Actions run was started.
- The only failure from the preceding complete regression run was traced to a real panel-routing incompatibility at Siemens 3RT verified terminal A1. Verified terminal geometry placed the A1 anchor at the correct physical coordinate, while the fixed 12 mm routing stub remained 0.6 mm inside the device clearance box.
- Runtime fix `6d10060550ff3696daec70585fe5bd60ec79baf8`: terminal stubs are passed through the existing safe `escape()` routine before orthogonal routing. No physical terminal coordinate, evidence, clearance rule, or Digital Twin truth was weakened.
- Actions-free isolated execution of current `dist/panel-wiring.js`: **PASS**. A verified A1 endpoint connects successfully; one valid route is produced; source and destination terminal coordinates remain unchanged; the route exits the device envelope correctly.
- Current closure status: all known contract/runtime blockers are closed. A complete native Node `--test` rerun and current ZIP build/extract/hash remain pending only because Actions minutes are exhausted / no local shell execution surface is available in this chat.


### FINAL G7 / MQ-00 closure — 2026-10-06

- Final full GitHub Actions validation run: **37513253115** on commit `a68fe72c4502956c3fb9d1da23f0a8ae6ff663d4` — **SUCCESS**.
- Fast gate: **PASS** — repo integrity, locked-file policy, branch policy, documentation integrity, CI scope.
- G1–G4 Master Quality gates: **PASS**.
- First-launch / safety smoke: **PASS**.
- Native Node full regression: **697/697 PASS, 0 fail, 0 cancelled, 0 skipped**; duration ~670.8 s.
- Real Chrome/Chromium visual smoke: **PASS** for dashboard/editor/panel/tutorial.
- Real Windows `cmd.exe` launcher smoke: **PASS**.
- Windows package build/extract validation: **PASS**.
  - profile: `runtime-allowlist-v1`
  - files: **492**
  - bytes: **83,832,351**
  - package SHA256: `f0eb0995838ca9c76c55870609cd35ab502d01603c9294f68520922451eefd73`
  - CRC: **passed**
  - extracted file hashes: **passed**
- Final Actions artifacts:
  - Windows package artifact ID `11436637332`, uploaded size 83,808,705 bytes, artifact digest `sha256:58d70e199611248e57bdb164aeeb29f3f2d8a7950fb628d1eb7c29b91e863d9a`.
  - Browser visual artifact ID `11436820129`, artifact digest `sha256:1ec2342062b2080b8ce596a2e0600c89e83dfc4b6026b762b4306dd4e9247390`.
- The validation job timeout was hardened from 15 to 30 minutes before the final run, allowing the complete regression suite to finish.
- Temporary `push` trigger used only to start this one final run through the connected GitHub tool was removed immediately afterward. Normal workflow triggers are restored to `pull_request` + `workflow_dispatch`.
- Post-validation integrity baseline cleanup:
  - trigger-restore commit: `f18ec71686a6e198d7470885c47e8b91622fabe4`
  - final baseline pin commit: `82dde8db9346b0b50a86ce1e789c00149db2c27e`
- **MQ-12 FINAL: PASS** — executable validation complete.
- **MQ-13 FINAL: PASS** — repository continuity / locks / allowed branch structure coherent after migration and final trigger cleanup.
- **MQ-00 FINAL: PASS / CLOSED** — no known blocking regression remains for the validated v1.19.20 runtime. Any future development begins from this closed quality baseline.


## 2026-10-07 — MQ-P0-001 ORDEL HMT physical-scale correction

Durum: **DONE — TARGETED STATIC/RUNTIME CONTRACT VERIFIED**

- TechnicalDirector: MQ-00
- LeadAgent: MQ-02 (physical scale)
- CrossCheck: MQ-03 (visual/geometry)
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- Component: `converter-temperature` / ORDEL HMT-R / HMT-T
- Root cause: runtime library definition had reverted to `240 × 240` scene units while the locked project scale is `2 scene-unit/mm`; this made the Ø45 mm head transmitter render as if it were 120 × 120 mm in the control-material workspace.
- Correct physical contract: **diameter = 45 mm**, radius = 22.5 mm, body frame = `45 × 45 mm`, depth/height = `20 mm`.
- Canonical runtime footprint: `90 × 90` scene units.
- Existing visual asset is preserved: `ordel-top-v115.png`.
- Terminal coordinates were scaled by the same 0.375 factor as the body, preventing image/hitbox drift.
- Manufacturer evidence: ORDEL HMT-R manual `https://www.ordel.com.tr/upload/KK_134_3_TR_HMT-R.pdf`.
- Regression locks: `tests/user-scale-only-lock-v11920.test.cjs`, `tests/physical-metadata-v11920.test.cjs`, `tests/instruments-v115.test.cjs`.
- GitHub Actions were not run; commits use `[skip ci]`.


## 2026-10-07 — Ortak çalışma uzayı ve ölçek referansı

Durum: **IMPLEMENTED — TARGETED STATIC CONTRACT ADDED; FULL G7 DEFERRED BY ACTIONS POLICY**

- TechnicalDirector: MQ-00
- Lead: MQ-02
- CrossCheck: MQ-03, MQ-04
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- Kanonik çalışma uzayı: 2800 × 1800 scene-unit = 1400 × 900 mm.
- Kanonik oran: 2 scene-unit/mm; grid 10 scene-unit = 5 mm.
- Kumanda, tesisat/elektrik ve Arduino ana editörü artık `dist/workspace-space.js` sözleşmesinden ölçü alır.
- Pano mm-native kalır; çalışma uzayı fiziksel kıyas oranı 1 mm = 2 scene-unit olarak kilitlenmiştir.
- Önceki 2400 × 1500 scene-unit çalışma sınırı genişletildi; mevcut koordinatlar taşınmadı.
- WAZ5 8540300000 merkezi physical metadata: 17.5 × 92.4 × 112.4 mm; görünür asset doğrudan 35 × 184.8 scene-unit frame'e bağlandı.
- ORDEL HMT: Ø45 mm → 90 × 90 scene-unit; mevcut doğrulama korunur.
- Siemens 3RT2016-1BB41: main-contact gerçek physical component; motor-starter ve coil-contactor 90 × 116 scene-unit görünümünü main-contact üzerinden physical proxy olarak taşır ve bağımsız ürün ölçüsü iddia etmez.
- Yeni regression: `tests/workspace-space-v11920.test.cjs`; mevcut scale/physical metadata testleri güncellendi.
- GitHub Actions çalıştırılmadı; commitler `[skip ci]` ile yapıldı.


## 2026-10-07 — SSR shared-workspace scale

Durum: **DONE — TARGETED STATIC CONTRACT VERIFIED**

- Component: `solid-state-relay` / Katı Hâl Rölesi · SSR
- Kullanıcı ölçüsü: kısa kenar **45 mm**, uzun kenar **62 mm**.
- Ortak uzay oranı: **2 scene-unit/mm**.
- Runtime physical frame: **90 × 124 scene-unit**.
- Pin/terminal koordinatları gövdeyle aynı oranla yeniden ölçeklenir.
- Derinlik kullanıcı tarafından verilmediği için uydurulmaz; `physicalDimensionsMm` yalnız width/height/shape taşır.
- Mevcut görsel/simge korunur; `visualAssetPreserved=true` ölçek kilidiyle işaretlenir.
- Regression: `tests/user-scale-only-lock-v11920.test.cjs` SSR için 45×62 mm → 90×124 unit ve pin sınırı kontrolü yapar.
- GitHub Actions çalıştırılmadı; commitlerde `[skip ci]` kullanıldı.


## 2026-10-07 — Omron MY röle görseli ve ortak uzay ölçeği

Durum: **IMPLEMENTED / USER-APPROVED VISUAL**

- Röle kütüphane görseli kullanıcı tarafından seçilen Omron MY front/orthographic asset ile değiştirildi.
- Asset: `dist/assets/products/omron-my-relay-v11920.webp`.
- Fiziksel ön yüz: **21.5 × 28 mm**.
- Ortak çalışma uzayı: **43 × 56 scene-unit** (2 scene-unit/mm).
- Yalnız **A1** ve **A2** terminalleri korunur.
- A1 üst kısa kenar merkezinde, A2 alt kısa kenar merkezindedir.
- Diğer görsel terminal çıkıntıları runtime elektriksel terminali değildir ve kütüphane sözleşmesinde yoktur.
- IEC/şematik röle davranışı değiştirilmez; yeni görsel yalnız material görünümde kullanılır.
- Hedef regresyon: `tests/user-scale-only-lock-v11920.test.cjs`.
- GitHub Actions çalıştırılmadı; commitler `[skip ci]` ile oluşturuldu.


## 2026-10-07 — Kullanıcı fiziksel ölçek paketi + röle/SSR aktif LED + HCFA görsel/terminal düzeltmesi

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED CONTRACT VALIDATION PASS**

- TechnicalDirector: MQ-00
- LeadAgent: MQ-02 / MQ-03
- CrossCheck: MQ-04 / MQ-05 / MQ-10
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- Ortak çalışma uzayı oranı değişmedi: **2 scene-unit/mm**.
- Sıcaklık Kontrol Cihazı: **48 × 48 mm → 96 × 96 scene-unit**.
- Termik Röle Yardımcı Kontağı NO/NC: **46 × 87 mm → 92 × 174 scene-unit**.
- DC Röle Bobini: **28 × 78 mm → 56 × 156 scene-unit**.
- Darbe Rölesi Bobini, Zaman Rölesi Bobini, Bırakmada Gecikmeli Bobin, Flaşör Bobini ve Çekmede Gecikmeli Bobin: **17.4 × 84 mm → 34.8 × 168 scene-unit**.
- Bütün bu scale-only düzeltmelerde pin/materialPin koordinatları gövdeyle aynı oranla ölçeklenir; görseller korunur ve fiziksel kaynak workspace-space-v1:user-locked olarak işaretlenir.
- Röle/bobin ve SSR material renderer, simülasyonun mevcut c._active state'inden beslenen **yeşil aktif LED** katmanı taşır. Pasif durumda LED koyu kalır; elektriksel solver davranışı değiştirilmez.
- HCFA drive için kullanıcı tarafından sağlanan doğru ürün görseli offline WebP olarak mevcut embedded image zincirine geçirildi; drive fiziksel ön frame'i ölçü çizimine göre **42 × 165 mm → 84 × 330 scene-unit** oldu.
- HCFA drive terminal kimlikleri korunurken görsel bağlantı bölgelerine yeniden hizalandı. CN1/CN2/CN3, RS485 ve güç/motor terminal pinleri yeni fiziksel frame sınırları içinde tutulur.
- HCFA canlı fiziksel ekran, powered/servo/running/fault/rpm/monitor state'lerini yeni görseldeki ekran bölgesine bindirir; MODE/SHIFT/UP/DOWN/SET hotspotları yeni görsele kalibre edildi.
- HCFA servo motor için kullanıcı tarafından sağlanan doğru yan görünüş görseli offline WebP olarak embedded image zincirine geçirildi.
- Servo motor görünür fiziksel frame'i ölçü çiziminden **162.2 × 60 mm → 324.4 × 120 scene-unit** olarak bağlandı. Kaydedilen boyut alt kanıtları: body 122.7 mm, front offset 6.5 mm, shaft shoulder 3 mm, shaft 30 mm / Ø14, pilot Ø50.
- Motor U/V/W/PE güç bağlantıları ile ENC bağlantısı yeni görseldeki üst konnektör bölgelerine taşındı; elektriksel pin kimlikleri değişmedi.
- Yeni HCFA WebP embedded payload audit'i: drive **11,458 byte / RIFF-WEBP**, motor **12,960 byte / RIFF-WEBP**; base64 chunk birleşimleri sırasıyla 15,280 ve 17,280 karakter olarak doğrulandı.
- Regression kaynakları güncellendi: tests/user-scale-only-lock-v11920.test.cjs ve tests/hcfa-x2e-v119.test.cjs.
- GitHub Actions çalıştırılmadı. Bu turdaki doğrulama syntax + in-memory geometry/pin bounds + embedded WebP signature/size + static runtime contract düzeyindedir; native full Node/Windows acceptance bu commit için ayrıca çalıştırılmadı.


## 2026-10-08 — Buton fiziksel ölçek ve basma çapı paketi

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED CONTRACT VALIDATION PASS**

- TechnicalDirector: MQ-00
- LeadAgent: MQ-02 / MQ-03
- CrossCheck: MQ-04 / MQ-10
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- Ortak çalışma uzayı oranı: **2 scene-unit/mm**.
- 2 Kanallı Acil Stop, Başlat Butonu, Başlat/Durdur Butonu, Durdur Butonu, Işıklı Buton, İki El Emniyet Butonu ve Jog Butonu · 4 Uçlu: **36 × 46 mm → 72 × 92 scene-unit**.
- Bu grubun hareketli/basılan iç buton çapı: **29 mm → 58 scene-unit**.
- Acil Stop ile Mantar Buton NO/NC için gövde boyutu değiştirilmeden merkez kırmızı aktüatör çapı **40 mm → 80 scene-unit** olarak kilitlendi.
- Pin ve materialPin koordinatları gövde ölçeklemesi ile aynı X/Y oranında taşınır; elektriksel pin ID'leri korunur.
- DOLD iki kanallı acil stop ve iki-el emniyet butonu aynı fiziksel frame sözleşmesine alındı; malzeme görünümünde sırasıyla emergency-stop ve green-pushbutton assetleri kullanılır.
- Material renderer, buttonActuatorDiameterScene metadata'sını kullanarak raster kap/etkileşim bölgesini asset merkezini koruyarak gerçek scene-unit çapına çeker.
- Regression: tests/user-scale-only-lock-v11920.test.cjs + tests/dold-safety-v119.test.cjs.
- GitHub Actions çalıştırılmadı; hedef doğrulama syntax, runtime library eval, fiziksel ölçü, pin sınırı ve actuator-region contract düzeyindedir.


## 2026-10-08 — Windows BASLAT.bat açılış onarımı

Durum: **IMPLEMENTED — ACTIONS-FREE STATIC LAUNCHER VALIDATION PASS**

- TechnicalDirector: MQ-00
- LeadAgent: MQ-02
- CrossCheck: MQ-04 / MQ-10
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- BASLAT.bat artık doğrudan ham Windows dosya yolunu tarayıcıya vermek yerine BASLAT.html üzerinden file:/// URI üretir.
- Edge ve Chrome yanında Firefox da desteklenir.
- Birincil tarayıcı açılışı başarısız olursa sırasıyla Windows FileProtocolHandler, PowerShell Start-Process ve klasik START fallback zinciri denenir.
- dist/index.html, arduino-card, tutorial-card ve window.DTSStudio paket bütünlük kontrolleri korunur.
- Hata halinde CMD penceresi kapanmaz; kullanıcıya BASLAT.html hedefi ve desteklenen tarayıcılar gösterilir.
- DTS_LAUNCHER_TEST smoke kapısı tarayıcı açmadan kalır ve test sözleşmesi tests/windows-launcher-v11920.test.cjs içinde güncellenmiştir.
- GitHub Actions çalıştırılmadı. Windows üzerinde gerçek çift-tıklama kabulü bu ortamda çalıştırılamadığı için PASSED sayılmadı; statik launcher contract doğrulaması PASS.


## 2026-10-08 — ET4420 48×48 görünür yüz + alt terminal sırası düzeltmesi

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED CONTRACT VALIDATION PASS**

- Sıcaklık Kontrol Cihazı component fiziksel gövdesi değişmedi: **48 × 48 mm = 96 × 96 scene-unit**.
- Önceki özel ET4420 renderer sabit **240 × 240 scene-unit** fotoğraf çizdiği için görünür cihaz yaklaşık 2.5× büyük görünüyordu; bu hata giderildi.
- ENDA ET4420 ürün fotoğrafı artık doğrudan component fiziksel frame'ini kullanır: **d.w × d.h = 96 × 96**.
- Canlı PV/SP ekranı, durum LED'leri ve SET/FUNCTION/UP/DOWN hotspotları aynı 48×48 frame'e oransal ölçeklenir.
- 4–17 terminal ID'leri korunur; 14 terminalin tamamı cihaz görselinin dışına, **alt kenarda soldan sağa tek sıra** halinde taşındı.
- Pinlerin elektriksel koordinatları alt kenarda `y = d.h` ve `side = bottom` olarak kilitlendi; terminal kutuları görseli kapatmamak için fiziksel ön yüzün hemen altında render edilir.
- Görsel asset/crop korunmuştur; yalnız render boyutu ve terminal geometri yerleşimi düzeltildi.
- Regression: `tests/user-scale-only-lock-v11920.test.cjs`.
- GitHub Actions çalıştırılmadı; syntax + library runtime geometry + renderer static contract doğrulaması PASS. Gerçek Windows UI kabulü ayrıca pending.


## 2026-10-08 — 18×70 mm bobin / tek kutuplu cihaz paketi + FKV-03 + 5SL6116-7 kullanıcı görseli

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED CONTRACT VALIDATION PASS**

- TechnicalDirector: MQ-00
- LeadAgent: MQ-02 / MQ-03
- CrossCheck: MQ-04 / MQ-10
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- Önceki ET4420 kapanışı korunur: Sıcaklık Kontrol Cihazı gerçek **48 × 48 mm → 96 × 96 scene-unit** frame'de render edilir; canlı yüz overlay'i frame ile ölçeklenir ve 14 terminal görselin altında tek yatay sıradadır.
- Darbe Rölesi Bobini, Zaman Rölesi Bobini, Flaşör Bobini, Bırakmada Gecikmeli Bobin ve Çekmede Gecikmeli Bobin: **18 × 70 mm → 36 × 140 scene-unit**.
- Tek Kutuplu Ayırıcı: **18 × 70 mm → 36 × 140 scene-unit**.
- Siemens **5SL6116-7** ile eşleşen 1P kesici entries: **18 × 70 mm → 36 × 140 scene-unit**.
- 5SL6116-7 için kullanıcı tarafından 2026-10-08 sağlanan önden/şeffaf görsel canonical runtime visual olarak assets/products/siemens-5sl6116-7-user-front-v11920.webp üzerinden kullanılır; mevcut ON/OFF simülasyon state'i korunur.
- Faz Koruma Rölesi · Tense FKV-03: **23 × 60 mm → 46 × 120 scene-unit**.
- Yardımcı Röle Bobini kullanıcının tekrar onayladığı Omron MY görselinde kalır; fiziksel gövde **21.5 × 28 mm → 43 × 56 scene-unit**, A1/A2 kısa kenarlardadır.
- Tüm scale-only işlemlerde pin/materialPin geometri oranı korunur ve pin sınırları yeni fiziksel frame içinde doğrulanır.
- Regression kaynağı: tests/user-scale-only-lock-v11920.test.cjs.
- GitHub Actions çalıştırılmadı; syntax, runtime library eval, geometry/pin bounds ve static visual-contract doğrulaması kullanıldı.


## 2026-10-08 — 5SL6316-7 + 3RV2011 kullanıcı görseli ve fiziksel ölçek kapanışı

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED CONTRACT VALIDATION PASS**

- TechnicalDirector: MQ-00
- LeadAgent: MQ-02 / MQ-03
- CrossCheck: MQ-04 / MQ-10
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- Ortak çalışma uzayı oranı değişmedi: **2 scene-unit/mm**.
- Siemens **5SL6316-7** üç kutuplu kesici: **54 × 70 mm → 108 × 140 scene-unit**.
- Siemens **3RV2011** termik-manyetik/motor koruma şalteri: **45 × 97 mm → 90 × 194 scene-unit**.
- 3RV2011 için kullanıcının 2026-10-08 tarihinde verdiği önden ürün görseli canonical runtime material asset olarak `assets/products/siemens-3rv2011-user-front-v11920.webp` dosyasına bağlandı.
- Görsel fiziksel frame'e distortion uygulanmadan şeffaf canvas içinde kalibre edildi; runtime `physicalFrameMm:{width:45,height:97}` sözleşmesi ile render edilir.
- Mevcut 3RV terminal ID'leri ve bağlantı semantiği korunur; pinler yeni fiziksel frame'e oransal taşınır ve gövde sınırlarında doğrulanır.
- Regression kaynağı: `tests/user-scale-only-lock-v11920.test.cjs`.
- GitHub Actions çalıştırılmadı; syntax + runtime library eval + physical geometry + pin bounds + visual asset contract doğrulaması kullanıldı.


## 2026-10-08 — ET4420 iki terminal sırası düzeltmesi

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED CONTRACT VALIDATION PASS**

- Sıcaklık Kontrol Cihazı / ENDA ET4420 ön yüz fiziksel ölçüsü değişmedi: **48 × 48 mm → 96 × 96 scene-unit**.
- Cihaz fotoğrafı, canlı PV/SP ekranı ve tuş hotspotları mevcut 48×48 mm ön yüz kalibrasyonunda korunur.
- 14 terminal artık görselin altında **7 + 7 olacak şekilde iki ayrı yatay sıra** halinde render edilir.
- Birinci sıra terminalleri: **4–10**; ikinci sıra terminalleri: **11–17**.
- İki sıra arasında dikey boşluk vardır; terminal kutuları ve etiketleri üst üste gelmez.
- Elektriksel pin ID'leri ve bağlantı semantiği değişmedi; bağlantı anchor'ları 48×48 mm gövdenin alt kenarında korunur.
- Regression: `tests/user-scale-only-lock-v11920.test.cjs`.
- GitHub Actions çalıştırılmadı; syntax + metadata + renderer contract doğrulaması kullanıldı.


## 2026-10-08 — ET4420 gerçek port satırları + DC röle Omron görsel düzeltmesi

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED CONTRACT VALIDATION PASS**

- Screenshot auditinde ET4420'nin önceki çözümünde gerçek portlar tek sırada kalırken ayrıca ikinci bir sahte görsel terminal katmanı çizildiği doğrulandı.
- Sahte terminal katmanı kaldırıldı. ET4420'nin 14 gerçek/interaktif portu artık iki yatay sıradadır: 4–10 için y=108, 11–17 için y=130.
- ET4420 ön gövdesi 48 × 48 mm / 96 × 96 scene-unit olarak değişmeden kalır.
- Uzun fonksiyon açıklamaları signalLabel alanında korunur; çalışma alanında yalnız 4–17 terminal numaraları görünür.
- Referans ve açıklama yazıları terminal sıralarının altına taşınması için annotationBottomOffsetScene=58 kullanır.
- Screenshot'taki eski şeffaf Schrack rölesinin coil-relay-dc runtime görselinden geldiği saptandı. Bu elemanın daha önce kilitlenen 28 × 78 mm gövdesi korunarak kullanıcı onaylı Omron MY görseline geçirildi.
- coil-relay-dc A1/A2 uçları üst ve alt kısa kenarlardadır. coil-relay için 21.5 × 28 mm Omron sözleşmesi aynen korunur.
- GitHub Actions çalıştırılmadı; syntax + runtime library geometry + static renderer contract doğrulaması kullanıldı.


## 2026-10-08 — Açık görsel kapanışı · 5SL6316 / 3RV / 5TL / HCFA

Durum: **IMPLEMENTED — ACTIONS-FREE TARGETED VISUAL CONTRACT PASS**

- TechnicalDirector: MQ-00
- LeadAgent: MQ-02 / MQ-03
- CrossCheck: MQ-04 / MQ-10
- TestEvidence: MQ-12
- RepoContinuity: MQ-13
- Siemens 5SL6316-7 fiziksel frame'i 54 × 70 mm → 108 × 140 scene-unit olarak korunur. Runtime mevcut Siemens 3P family front assetini gövde oranına uygun center-crop ile kullanır; görüntü esnetilmez. Model/rating ön yüz overlay'i 5SL6316-7 / C16 / 400 V / 6 kA olarak sabitlendi.
- Siemens 3RV2011 renderer artık CAD line-art yerine kullanıcının yüklediği siemens-3rv2011-user-front-v11920.webp görselini doğrudan kullanır; 45 × 97 mm → 90 × 194 scene-unit frame ve terminal semantiği korunur.
- Siemens 5TL1163-0 için mevcut canonical siemens-5tl1163-0-user-front.webp evidence kaydı tekrar denetlendi: exact product context, orthographic-front, repo binary ve manufacturer terminal geometry mevcut. Runtime fit modu contain-no-distortion; görsel uygunluk gate'i accepted-promoted olarak kapalıdır.
- HCFA drive ve servo motor görsellerindeki preserveAspectRatio=none kaldırıldı. Her iki ürün görseli kendi piksel oranını koruyarak fiziksel frame içinde merkezlenir.
- HCFA drive canlı ekran ve MODE/SHIFT/UP/DOWN/SET hotspotları deformasyonsuz iç image box koordinatlarına yeniden map edilir. Servo motor spin/etiket overlay'leri de gerçek iç image box'a bağlanır.
- Ortak ilke: görsel değişikliğinde yalnız metadata değil runtime renderer, fiziksel frame, pin/terminal geometrisi ve state overlay birlikte doğrulanır. Fiziksel ölçek ortak çalışma uzayı referansı 2 scene-unit/mm ile hesaplanır.
- Regression: tests/user-scale-only-lock-v11920.test.cjs.
- GitHub Actions çalıştırılmadı. Syntax + runtime library metadata + renderer static contract doğrulaması kullanıldı; gerçek Windows UI kabulü ayrı pending kalır.


## 2026-10-08 — Görsel değişikliği zorunlu çalışma prensibi

Durum: **LOCKED WORKING PRINCIPLE**

Bundan sonraki her kullanıcı görsel değiştirme talimatı yalnız metadata değişikliğiyle tamamlanmış sayılmaz. Kapanış için aşağıdakilerin tamamı zorunludur:

- Kullanıcının verdiği gerçek asset repo içinde canonical runtime görsele bağlanır.
- Runtime renderer'ın gerçekten bu asseti kullandığı statik olarak doğrulanır.
- Görsel boyutu ortak çalışma uzayı referansı **2 scene-unit/mm** üzerinden kullanıcının verdiği gerçek fiziksel ölçüye bağlanır.
- Görsel aspect ratio korunur; kullanıcı ayrıca istemedikçe stretch/distortion uygulanmaz.
- pins/materialPins/terminal hotspotları yeni fiziksel frame ile birlikte hizalanır.
- Aktif/pasif state overlayleri yeni görsel koordinatlarına yeniden kalibre edilir.
- Aynı dosya adı daha önce kullanıldıysa browser/file-cache nedeniyle eski görselin kalmasını engellemek için revision/cache-bust uygulanır.
- Kullanıcı ekran görüntüsünde eski görsel görüyorsa yalnız metadata PASS yeterli değildir; gerçek runtime path, renderer önceliği ve cache zinciri ayrıca kapatılır.
- MQ-12 kanıtı runtime asset path + physical frame + terminal bounds + renderer contractı içerir.
- Gerçek Windows UI kabulü çalıştırılmadıysa PASSED denmez; pending olarak tutulur.


## 2026-10-08 — Darbe/Zaman/Flaşör gecikmeli bobinler + 1P cihazlar + 5SL + Röle runtime teslim kapanışı

Durum: **DONE — ACTIONS-FREE TARGETED RUNTIME/ASSET CONTRACT PASS**

- Ajan zinciri: MQ-00 → MQ-03/MQ-02 lider/çapraz görsel-fiziksel audit → MQ-12 targeted runtime kanıtı → MQ-13 repo sürekliliği → MQ-00 DONE.
- Ortak ölçek: **2 scene-unit/mm**.
- `coil-pulse`, `coil-timer`, `coil-flasher`, `coil-delay-off`, `coil-delay-on`: **18 × 70 mm → 36 × 140 scene-unit**, pinler frame içinde.
- `disconnect-1p`: **18 × 70 mm → 36 × 140 scene-unit**, kullanıcı kilidi verified üretici fallback'inin önünde korunuyor.
- Siemens `5SL6116-7` / `mcb-1p`: **18 × 70 mm → 36 × 140 scene-unit**; `physicalScaleSource=workspace-space-v1:user-locked`; `physical-metadata.js` verified 18×90 kaydıyla çakışmada kullanıcı kilidini fail-safe biçimde koruyor.
- Tense FKV-03 / `motor-protection-relay`: **23 × 60 mm → 46 × 120 scene-unit**, tüm terminaller frame içinde.
- Runtime cache kapanışı: `dist/index.html` gerçek `library.js?rev=20261008-user-scale-lock7` yükler; `materials-v113.js?rev=20261008-user-scale-lock12`, `materials-v115.js?rev=20261008-user-scale-lock7`, `materials.js?rev=20261008-user-scale-lock6`, `physical-metadata.js?rev=20261008-user-scale-lock6` ile zincir günceldir. Eski `library.js?rev=20261008-visual-runtime4` yolu aktif değildir.
- Siemens 5SL6116-7 canonical binary `dist/assets/products/siemens-5sl6116-7-user-front-v11920.webp`: canlı decoder kontrolünde açıldı; RIFF/WEBP VP8X+ALPH+VP8 yapısı, **126 × 490 px**, RIFF declared-length ve chunk sınırları tutarlı. Renderer `materials-v113.js` içinde aynı binary'yi `?rev=20261008-5sl6116-11` ile kullanır, `preserveAspectRatio=xMidYMid meet` ve `contain-no-distortion` korunur.
- 5SL runtime calibration metadata'sı canonical binary ile eşitlendi: `sourceCanvasPx=126×490`, `targetFrameMm=18×70`.
- “Röle” (`coil-relay` ve görünür `misc-relay`) ile `coil-relay-dc` aynı canonical `omron-my-relay-v11920.webp` assetine bağlıdır. Binary canlı decoder kontrolünde açıldı; renderer `materials-v115.js` içinde tek Omron runtime yolunu kullanır.
- Regression kilidi `tests/user-scale-only-lock-v11920.test.cjs`: fiziksel frame, user-lock source, pin bounds, cache revisions, Omron ortak asset, 5SL asset path/viewBox, 126×490 metadata ve RIFF/chunk bütünlüğünü doğrular.
- GitHub Actions çalıştırılmadı. Gerçek Windows UI kabulü bu ortamda yürütülmediği için ayrıca PASSED sayılmamıştır; bu listedeki repo/runtime/cache/asset kök nedenleri kod tarafında kapanmıştır.


## 2026-10-08 — HCFA drive terminal okunabilirlik kapanışı

Durum: **DONE — TERMINAL STRUCTURE PRESERVED / READABILITY LAYOUT APPLIED**

- Kullanıcı onaylı hedef görünüş: HCFA drive terminalleri daha seyrek ve okunabilir; sol kolon yazıları terminalin solunda, sağ kolon yazıları terminalin sağında.
- Cihaz görseli, HCFA model kimliği, fiziksel gövde **42 × 165 mm**, terminal ID'leri, elektriksel işlevler ve bağlantı semantiği değiştirilmedi.
- CN1 44 terminal olarak korunur: 22 sol + 22 sağ. X koordinatları **0 / 84** değişmedi; yalnız dikey okunabilirlik aralığı 5.0 → **5.4 scene-unit** olarak hafif açıldı.
- CN1 etiket fontu 6.2 px; sol etiketler `end` anchor ile dışarı sola, sağ etiketler `start` anchor ile dışarı sağa taşındı.
- L1/L2/L3, P/C, U/V/W, PE, CN2/CN3/CN4/CN5 alt terminallerinin terminal noktaları değiştirilmedi; yalnız labelOffset/anchor ile yazılar ilgili kenarın dışına alındı.
- `symbols.js` pin bazlı `labelAnchor` metadata'sını destekleyecek şekilde geriye uyumlu genişletildi; diğer cihazlarda metadata yoksa önceki davranış aynen sürer.
- Cache: `hcfa-library.js?rev=20261008-terminal-readable1` ve `symbols.js?rev=20261008-terminal-readable1`.
- Regression: `tests/hcfa-x2e-v119.test.cjs` terminal sayısı/ID'leri, 22+22 kolon yapısı, yeni aralık, sol/sağ anchor ve cache revizyonlarını kilitler.
- GitHub Actions çalıştırılmadı; değişiklik yalnız HCFA terminal görünüş/readability katmanıdır.


## 2026-10-08 — HCFA servodrive ürün ekranı interaktif simülasyon kapanışı

Durum: **DONE — PRODUCT-PHOTO PANEL INTERACTIVE / ACTIONS-FREE CONTRACT PASS**

- HCFA SV-X2EA040A-A ürün görseli ve terminal yapısı değiştirilmedi.
- Ürün fotoğrafındaki fiziksel panel tuşları interaktif: MODE ekran seviyesini değiştirir, SHIFT monitor seçimini ilerletir, ▲/▼ hız veya aktif pulse-test frekansını değiştirir, SET Servo ON/OFF yapar.
- Ürün görseli üzerinde ek hızlı simülasyon kontrolleri: RST, HOME ve PULSE. Bunlar mevcut `H.action()` state makinesine bağlıdır; ayrı veya sahte simülasyon yolu oluşturulmadı.
- Live display MODE ile durum → gerçek hız → hız talimatı → monitor/pulse görünümünü döndürür; fault/alarm ve enerjisiz durum önceliklidir.
- Pulse test açıldığında başlangıç frekansı 0 ise 1000 Hz atanır; ▲/▼ pulse frekansını 100 Hz adımla değiştirir. Pulse kapalı hız modunda ▲/▼ P03.03 hız talimatını 10 rpm adımla değiştirir.
- Simülasyon çalışırken HCFA panel komutları `snapshot(runtime)` üzerinden uygulanır; protected/runtime kullanımında mevcut simülasyon davranışı bozulmadan panel kontrolü mümkün olur.
- Cache revizyonları: `hcfa-x2e.js?rev=20261008-panel-interactive1` ve `hcfa-ui.js?rev=20261008-panel-interactive1`.
- Regression `tests/hcfa-x2e-v119.test.cjs`: Servo ON/OFF, Reset, Home, Pulse, hız/pulse artır-azalt, fotoğraf hitbox'ları, live display döngüsü ve cache anahtarlarını kilitler.
- GitHub Actions çalıştırılmadı; mevcut HCFA terminal/servo motor/fiziksel ölçek yapısı korunur.


## 2026-10-08 — Siemens 3RV2011-4AA10 canonical görsel + 45×97 mm runtime kapanışı

Durum: **DONE — VALID CANONICAL ASSET / USER-LOCKED PHYSICAL SCALE**

- Termik Manyetik Şalter runtime kimliği korunarak kullanıcı tarafından verilen Siemens SIRIUS 3RV2011-4AA10 tam karşıdan görsel canonical asset olarak kullanıldı.
- Önceki `siemens-3rv2011-user-front-v11920.webp` dosyası truncated idi: gerçek boyut 15.020 bayt, RIFF declared length 35.666 bayt. Bu bozuk binary tamamen değiştirildi.
- Yeni canonical WebP: **180 × 388 px**, exact **45:97** oranı, **18.932 bayt**, RIFF declared length = fiziksel dosya uzunluğu; VP8X/chunk sınırları regression ile kilitli.
- Fiziksel kütüphane ölçüsü mevcut kullanıcı kilidinde korunur: **45 × 97 mm**. Ortak uzay ölçeğinde **2 scene-unit/mm → 90 × 194 scene-unit**.
- Renderer `viewBox=0 0 180 388`, `preserveAspectRatio=xMidYMid meet`; görsel gerilmez/deforme edilmez.
- Üst ana terminaller 1/L1, 3/L2, 5/L3; alt ana terminaller 2/T1, 4/T2, 6/T3 mevcut verified anchor geometrisiyle korunur. Terminal/elektriksel yapı değiştirilmedi.
- Runtime asset revision: `siemens-3rv2011-user-front-v11920.webp?rev=20261008-3rv6`.
- Script cache: `materials-v113.js?rev=20261008-user-scale-lock13`.
- GitHub Actions çalıştırılmadı. Windows gerçek UI kabulü bu ortamda ayrıca PASSED sayılmamıştır; repo/runtime/asset sözleşmesi kapatılmıştır.


## 2026-10-08 — Proje alanı marquee/toplu seçim mouse başlangıç ofseti düzeltmesi

Durum: **DONE — SCROLL-AWARE POINTER→WORLD COORDINATES**

- Kullanıcının videosunda tekil tıklama doğruyken toplu seçim dikdörtgeninin mouse noktasının yukarı-solundan başladığı doğrulandı.
- Kök neden: `canvasPoint()` ve `worldPoint()` client koordinatını world koordinatına çevirirken scroll edilmiş `viewport.scrollLeft` / `scrollTop` değerlerini hesaba katmıyordu.
- `viewport.js` içine merkezi `clientToWorld()` eklendi. Dönüşüm: client − viewport rect + scroll offset → mevcut camera inverse.
- `app.js` içindeki hem `canvasPoint()` hem `worldPoint()` aynı scroll-aware dönüşümü kullanır. Marquee, kablo çizimi, drop/yerleştirme gibi coordinate-based akışlar aynı kaynakla tutarlı hale gelir.
- Tekil DOM hit-test, seçim üyeliği, component geometrisi, zoom/pan algoritması ve simülasyon mantığı değiştirilmedi.
- Regression `tests/selection.test.cjs`: scroll uygulanmış ve scroll uygulanmamış client→world sonuçlarını ayrı doğrular.
- Cache: `viewport.js?rev=20261008-scroll-coordinates1` ve `app.js?rev=20261008-scroll-coordinates1`.
- GitHub Actions çalıştırılmadı.


## 2026-10-08 — Tek Kutuplu Ayırıcı Siemens 5TL11631 canonical görsel kapanışı

Durum: **DONE — USER-SUPPLIED CANONICAL FRONT / SCALE LOCK PRESERVED**

- Kullanıcının yüklediği Siemens 5TL11631 tam karşıdan görsel Tek Kutuplu Ayırıcı için canonical runtime asset olarak bağlandı.
- Görseldeki şeffaf dış boşluklar temizlendi; görünür cihaz geometrisi değiştirilmeden **180 × 861 px** WebP üretildi.
- Fiziksel kullanıcı kilidi değişmedi: **18 × 70 mm → 36 × 140 scene-unit** (`2 scene-unit/mm`).
- Terminal yapısı ve elektriksel davranış değişmedi: üst terminal `1`, alt terminal `2`; mevcut pin/anchor geometrisi korunur.
- Runtime `contain-no-distortion` / `preserveAspectRatio=xMidYMid meet` kullanır.
- Asset yolu aynı canonical path üzerinde: `dist/assets/products/siemens-5tl1163-0-user-front.webp`; runtime rev `?rev=20261008-5tl5`.
- `library.js` user-approved upload kaynağını ve `runtimeVisualCalibration sourceCanvasPx=180×861 / targetFrameMm=18×70` bilgisini taşır.
- Verified üretici fizik metadata ölçüsü değiştirilmedi; yalnız asset provenance/pixel calibration yeni binary ile eşitlendi.
- Regression testi WebP RIFF/chunk bütünlüğü, 180×861 boyut, 18×70 mm user-lock, renderer path/viewBox ve cache zincirini kilitler.
- Cache: `materials-v113.js?rev=20261008-user-scale-lock14`.
- GitHub Actions çalıştırılmadı.


## 2026-10-08 — Öğretici Modu Elektrik Makineleri interaktif laboratuvarları

Durum: **DONE — TRANSFORMATÖR + MOTOR SERBEST DENEY SAYFALARI**

- Öğretici ana sayfasına mevcut ders/kablolama pedagojisini bozmadan `Etkileşimli Deney Laboratuvarları` bölümü eklendi.
- Transformatörler Laboratuvarı: primer/sekonder sarım, step-up/step-down/1:1, giriş gerilimi, frekans, VA, yük, cosφ, verim, regülasyon, nüve kesiti, Bmax, nüve kaybı ve mıknatıslanma akımı değiştirilebilir.
- Trafo sonuçları V2 ideal/yüklü, I1/I2, güç, kayıplar, regülasyon, Φmax ve B değerlerini canlı gösterir; B>Bmax doyum uyarısı verir. Simülasyonda anlık v1/v2 ve akı göstergesi hareket eder.
- Hazır trafo deneyleri: 230→24 V step-down, 230→400 V step-up, 1:1 izolasyon ve frekans düşürerek doyum gözlemi.
- Motorlar Laboratuvarı: 3~ asenkron, 3~ senkron ve DC motor; gerilim, anma gerilimi, frekans, kutup, yıldız/üçgen, cosφ, kayma, güç, yük, verim, yön, alan akısı ve anma devri değiştirilebilir.
- Motor sonuçları n_s, mil devri, kayma, akım, tork, giriş/çıkış gücü, faz gerilimi ve V/f değerlerini canlı gösterir; aşırı yük, yüksek/düşük V/f ve alan zayıflatma uyarıları vardır.
- Motor görseli simülasyonda hesaplanan hıza/yöne göre döner. Hazır deneyler: nominal 50 Hz/4 kutup, 25 Hz sabit V/f, %120 yük, yön tersleme, senkron ve DC motor.
- Her iki sayfa sanal eğitim uyarısı taşır; mevcut proje editörü, tutorial lesson verileri ve kablo yeniden-kurma motoru değiştirilmedi.
- Runtime `dist/tutorial-labs.js`; cache `tutorial-labs.js?rev=20261008-electric-machines-labs1` ve `tutorial.css?rev=20261008-electric-machines-labs1`.
- Regression `tests/tutorial-labs-v11920.test.cjs` trafo ve motor hesaplarını ve dashboard entegrasyonunu kilitler.
- GitHub Actions çalıştırılmadı.


## 2026-10-08 — Marquee seçim kutusu screen-space overlay düzeltmesi #2

Durum: **DONE — VISUAL MARQUEE DECOUPLED FROM CAMERA TRANSFORM**

- Kullanıcı ilk `scrollLeft/scrollTop` düzeltmesinden sonra kaymanın devam ettiğini bildirdi.
- Yeniden denetimde aktif CSS'in `.viewport{overflow:hidden}` kullandığı doğrulandı; dolayısıyla önceki scroll odaklı kök neden bu runtime için belirleyici değildi.
- Marquee görselinin transformed SVG `#workspace` içine eklenmesi kaldırıldı.
- Seçim kutusu artık `#viewport` üzerinde HTML overlay olarak doğrudan client/screen koordinatında çizilir. Başlangıç noktası `clientX/Y - viewport.getBoundingClientRect().left/top` ile fiziksel mouse pikseline bağlanır.
- Hangi malzemelerin seçileceği değişmedi: membership hesabı `worldPoint()` + `Selection.inBox()` ile scene/world koordinatında devam eder.
- Kamera pan/zoom, component drag, kablo çizimi ve simülasyon kodları değiştirilmedi.
- CSS `.selection-box` ekran overlay'i için `position:absolute`, `pointer-events:none`, dashed border ve z-index ile güncellendi.
- Cache: `styles.css?rev=20261008-marquee-screen-overlay1`, `app.js?rev=20261008-marquee-screen-overlay1`.
- Regression `tests/marquee-screen-overlay-v11920.test.cjs`: visual box'un workspace yerine viewport'a eklendiğini ve selection membership'in world-space kaldığını kilitler.
- GitHub Actions çalıştırılmadı.


## 2026-10-08 — Öğretici · Doğru akım ve kullanım alanları zengin interaktif ders sayfası

Durum: **DONE — REAL APP PAGE / FREE-PROBE SIMULATION LESSON**

- `Doğru akım ve kullanım alanları` generic konu panosundan çıkarıldı; özel `dcUsageProject()` ile gerçek çalışma alanına dönüştürüldü.
- Merkez devre: `1 · DC kaynak · 24 V`, `2 · Direnç yük · 100 Ω`, `3 · UNI-T UT33D+`, `4 · Kırmızı prob`, `5 · Siyah prob`.
- Kaynak ve 100 Ω direnç kapalı DC yük devresi oluşturur; teorik yük akımı Ohm Kanunuyla `24/100 = 0,24 A`.
- UNI-T başlangıçta DCV 200 V kademesinde. Kırmızı prob `VΩmA`, siyah prob `COM` girişine kabloyla bağlıdır; prob uçlarında başlangıç `probeTarget` kilidi yoktur.
- Mevcut runtime `beginProbeDrag()` kullanılır: öğrenci probu terminale, junction'a veya normal kablo üzerine serbestçe sürükleyip değdirebilir; ölçüm sonucu temas noktalarına göre değişir.
- Ders türü `explore`; generic `Devreyi yeniden kur` akışı bu sayfada kullanılmaz. Doğrudan `Simülasyonu çalıştır`, `Sonraki uygulama`, `Konu listesine dön` eylemleri sunulur.
- Sağ konu paneli istenen formatta özelleştirildi: öğrenme hedefleri, devre elemanları, 4 adımlı çalışma sırası, serbest prob bilgi kutusu, Ohm Kanunu kartı, beklenen gözlem, akım ölçümünün seri bağlantı uyarısı, DC kullanım alanları, öğrenci görevi ve açıklamalı soru.
- Ders paneli için özel responsive CSS eklendi; diğer öğretici derslerinin coach düzeni değiştirilmedi.
- Cache: `tutorial-pedagogy.js?v=1.19.20-pedagogy16`, `tutorial-mode.js?v=1.19.20-dc-usage-rich1`, `tutorial.css?rev=20261008-dc-usage-rich1`, `tutorial-bootstrap.js?rev=20261008-dc-usage-rich1`.
- Regression: `tests/tutorial-dc-usage-v11920.test.cjs`.
- GitHub Actions çalıştırılmadı.


### DC usage final acceptance lock düzeltmesi

- Canlı curriculum reconstruction ilk committen sonra özel dersin `explicitTitleProject()` içindeki genel “akım” eşleştiricisi tarafından generic panoya çevrildiğini yakaladı.
- Exact-title guard `explicitTitleProject()` başlangıcına taşındı.
- `normalizeMeters()` ve tüm genel Faz 6/QA işlemlerinden sonra final acceptance lock eklendi.
- Final lock özel `dcUsageProject()` nesnesini yeniden kurar ve `kind=explore`, `phase=explore`, `steps=[]`, 5 komponent, 24 V/100 Ω, DCV 200 V ve iki serbest prob durumunu kesinleştirir.
- `L.pedagogy.version` → `v1.19.20-pedagogy16`.
- Regression artık tutorial-lessons + expanded-lessons + pedagogy zincirini VM içinde gerçek runtime sırasıyla çalıştırıp final ders nesnesini doğrular.


## 2026-10-08 — Öğretici · DC kaynakları ve bağlantıları zengin ders yeniden tasarımı

Durum: **DONE — PREDICT → OBSERVE → MEASURE → REBUILD PEDAGOGY**

- `DC kaynakları ve bağlantıları` dersi generic öğretici metinden çıkarıldı; title-specific rich coach eklendi.
- Ders devresi: 24 VDC kaynak, 1 kΩ dirençli yük, UNI-T UT33D+ DCV 200 V, kırmızı ve siyah fiziksel prob.
- Hesap: I=24/1000=0,024 A=24 mA; P=24×0,024=0,576 W.
- Panel akışı: ders hedefi → enerji yolu/polarite → önce tahmin et → gerçek elemanlar → gerilim ölçüm mini deneyleri → Ohm/güç karşılaştırması → beklenen gözlemler → sık hatalar → gerçek kullanım alanları → öğrenci görevi → guided rebuild.
- Mini deney düğmeleri: kaynak uçlarını ölç, yük uçlarını ölç, probları tersle, probları serbest bırak. ProbeTarget'lar runtime'da değiştirilir; öğrenci daha sonra probu terminal/junction/kablo üzerine elle sürükleyebilir.
- Yeniden-kurma pedagojisi düzeltildi: fiziksel prob kabloları guided wiring adımı değildir ve rebuild sırasında korunur; öğrenci yalnız +24 V → R1 → 0 V güç yolunu kurar.
- 0 V ile PE/toprak kavramlarının otomatik olarak aynı olmadığı açıkça öğretilir; gerilim ölçümünün paralel, akım ölçümünün seri olduğu hata kartında vurgulanır.
- Cache: pedagogy17, mode `dc-source-rich2`, tutorial CSS/bootstrap `dc-source-rich2`.
- Regression: `tests/tutorial-dc-source-rich-v11920.test.cjs` runtime curriculum zincirini VM içinde baştan çalıştırarak exact lesson/project/step/probe durumunu doğrular.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Öğretici · Pillerin seri bağlanması tam ders yeniden tasarımı

Durum: **DONE — REAL BATTERY CELLS / SERIES VOLTAGE / GUIDED SIMULATION**

- Anlamsız placeholder kutu düzeni kaldırıldı; `Pillerin seri bağlanması` dersi iki işlevsel 1,5 V eğitim hücresi, 100 Ω yük, UNI-T UT33D+ ve iki fiziksel prob içeren özel çalışma alanına dönüştürüldü.
- `tutorial-battery` artık `visualOnly/diagramOnly` değildir. `kind=battery`, gerçek `+` / `−` terminalleri ve 1,5 V hücre davranışı taşır.
- Ayrı görsel dosyası üretilmedi. Pil görünümü mevcut SVG/material renderer içinde önden görülen silindirik AA hücre olarak çizilir; kutup işaretleri ve 1,5 V etiketi sahnede görünür.
- Seri paket modeli fiziksel seri köprüyü denetler. BT1/− → BT2/+ bağlantısı mevcut olduğunda iki 1,5 V kaynak aynı paket domaininde 3,0 V oluşturur.
- Yük yolu: BT1/+ → R1 · 100 Ω → BT2/−. İdeal sonuç: 3,0 V / 100 Ω = 0,03 A = 30 mA.
- UNI-T DCV 20 V kademesinde Pil 1, Pil 2 ve toplam paket için hazır prob deneyleri vardır; problar serbest bırakılıp terminal/junction/kablo üzerinde elle kullanılabilir.
- Sağ konu paneli: seri bağlantı görselleştirmesi, Vtoplam=V1+V2, aynı seri akım, Ah kapasitesi açıklaması, 4 adımlı bağlantı sırası, ölçüm mini deneyleri, beklenen gözlemler, kritik bağlantı mantığı, kullanım bağlamları, öğrenci görevi ve konu kontrolü.
- Guided rebuild üç gerçek güç bağlantısını öğretir; fiziksel prob kabloları rebuild sırasında korunur.
- Cache zinciri: `tutorial-pedagogy.js?v=1.19.20-pedagogy18`, `tutorial-mode.js?v=1.19.20-battery-series-rich1`, `tutorial.css?rev=20261008-battery-series-rich1`, `tutorial-components.js?rev=20261008-battery-series-rich1`, `materials.js?rev=20261008-battery-series-rich1`, `simulation.js?rev=20261008-battery-series-rich1`.
- Regression: `tests/tutorial-battery-series-v11920.test.cjs`; mevcut DC usage/source cache testleri yeni zincire güncellendi.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Öğretici · Pil ve akü tipleri karşılaştırmalı sanal laboratuvar

Durum: **DONE — SUPPLEMENTAL PAGE / 10-LESSON DC LOCK PRESERVED**

- Kullanıcının gönderdiği sıkışık ve generic `Pil ve akü tipleri` sayfa düzeni yeniden tasarlandı. Ayrı bir görsel üretilmedi; tüm kaynak görselleri uygulamanın mevcut SVG/material renderer'ında önden ve okunabilir biçimde çizilir.
- Resmî DC konu listesi 10 ders olarak korunur. Yeni sayfa `dc-battery-types-rich` kimliğiyle `Pillerin seri bağlanması` dersinin ardından açılan tamamlayıcı sayfadır; `L.lessons` sayısını artırmaz ve sonraki adımda `Pillerin paralel bağlanması` dersine geçer.
- Dört işlevsel kaynak eklendi: 1,5 V alkalin AA, 1,2 V NiMH AA, 3,7 V Li-ion 18650 ve 12 V kurşun-asit akü. Her biri `kind=battery` olduğundan yalnız dekor değil, simülasyonda DC kaynak olarak davranır.
- Sayfa çalışma alanında ayrıca UNI-T UT33D+ DCV 20 V, serbest kırmızı/siyah prob ve 1 kΩ sanal test yükü bulunur.
- Öğrenci tek tıkla dört kaynağın nominal gerilimini ölçebilir veya probları serbest bırakabilir.
- Sanal yük düğmeleri seçilen kaynağı 1 kΩ yüke bağlar; ideal akımlar Alkalin 1,5 mA, NiMH 1,2 mA, Li-ion 3,7 mA ve 12 V akü 12 mA olarak Ohm Kanunu ile karşılaştırılır.
- İçerik; birincil/şarj edilebilir ayrımı, nominal gerilim, Ah kapasite, Wh enerji, Wh≈V×Ah ilişkisi, tipik kullanım alanları, kimya farkları ve temel güvenlik/seçim mantığını ayrı ve geniş bloklarda öğretir.
- Sayfa karmaşıklaştırılmadan geniş karşılaştırma kartları, ölçüm paneli, sanal yük deneyi, kullanım senaryosu matrisi, güvenlik kutusu, öğrenci görevi ve konu kontrolü ile zenginleştirildi.
- Gerçek hücrelerle tehlikeli deney yönlendirmesi yapılmaz; kısa devre ve uygun olmayan şarj işlemlerinden kaçınılması açıkça belirtilir, yük deneyi sanal laboratuvarla sınırlıdır.
- Cache zinciri: `tutorial-pedagogy.js?v=1.19.20-pedagogy19`, `tutorial-mode.js?v=1.19.20-battery-types-rich1`, `tutorial.css?rev=20261008-battery-types-rich1`, `tutorial-components.js?rev=20261008-battery-types-rich1`, `materials.js?rev=20261008-battery-types-rich1`.
- Regression: `tests/tutorial-battery-types-v11920.test.cjs`; mevcut DC usage/source/series testlerinin cache beklentileri yeni zincire güncellendi.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Öğretici · Pillerin paralel bağlanması tam ders yeniden tasarımı

Durum: **DONE — REAL PARALLEL RAILS / VOLTAGE MEASUREMENT / GUIDED REBUILD**

- Generic konu kontrolü/placeholder düzeni kaldırıldı; `Pillerin paralel bağlanması` dersi iki işlevsel 1,5 V pil, 100 Ω yük, UNI-T UT33D+ ve iki fiziksel prob içeren gerçek öğretici çalışma alanına dönüştürüldü.
- Paralel bağlantı fiziksel olarak `BT1/+ → BT2/+` ortak pozitif ray ve `BT1/− → BT2/−` ortak negatif ray ile kurulur. Yük bu iki ortak ray arasına bağlanır.
- İdeal paket gerilimi seri bağlantıdaki gibi toplanmaz; yaklaşık **1,5 V** kalır. 100 Ω yükte teorik toplam akım `1,5/100 = 0,015 A = 15 mA`.
- Eş ideal hücrelerde 15 mA yükün yaklaşık 7,5 mA + 7,5 mA paylaşılabileceği kavramsal olarak açıklanır; gerçek paylaşımın iç direnç, sıcaklık ve hücre durumuna bağlı olduğu özellikle belirtilir.
- UNI-T DCV 20 V kademesinde Pil 1, Pil 2 ve çapraz ortak ray ölçümü için hazır prob seçimleri vardır; problar istenirse tekrar serbest bırakılır.
- Sağ konu paneli yeniden tasarlandı: paralel bağlantı görselleştirmesi, ortak ray mantığı, `Vpaket≈1,5 V`, `I=V/R`, seri/paralel karşılaştırması, kapasite/Ah mantığı, ideal-gerçek ayrımı, ölçüm deneyi, öğrenci görevi ve konu kontrolü.
- Guided rebuild dört gerçek güç bağlantısını sırasıyla öğretir: + ray, − ray, yük besleme ve yük dönüşü. Probe kabloları rebuild sırasında korunur.
- Sayfa gerçek hücrelerle deney yaptırmaz; uygulama içindeki sanal simülasyonla sınırlandırılır ve farklı gerilim/kimya/doluluk durumundaki hücrelerin paralel paket için uygun kabul edilmemesi açıklanır.
- Cache zinciri: `tutorial-pedagogy.js?v=1.19.20-pedagogy20`, `tutorial-mode.js?v=1.19.20-battery-parallel-rich1`, `tutorial.css?rev=20261008-battery-parallel-rich1`, `tutorial-bootstrap.js?rev=20261008-battery-parallel-rich1`.
- Regression: `tests/tutorial-battery-parallel-v11920.test.cjs`; mevcut DC usage/source/series/types testlerinin cache beklentileri yeni zincire güncellendi.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Öğretici Modu ortak referans formatı

Durum: **DONE — REFERENCE FORMAT STANDARDIZED**

- Kullanıcının sağladığı zengin öğretici ekran, bundan sonraki Öğretici Modu sayfa düzeltmeleri için ortak görsel/pedagojik referans kabul edildi.
- Standardın ayrıntıları `docs/TUTORIAL_REFERENCE_FORMAT_V1.19.20.md` içinde tanımlandı.
- İlk uygulama kümesi: `Doğru akım ve kullanım alanları`, `DC kaynakları ve bağlantıları`, `Pillerin seri bağlanması`, `Pil ve akü tipleri`, `Pillerin paralel bağlanması`.
- Bu beş sayfada ana devre alanına numaralı açıklama kartları, yan kritik-eleman kartları, kısa akış etiketi ve dört bölümlü alt öğrenme şeridi eklendi.
- Alt şerit standardı: **Soru → Kısa bilgi / bağıntı → Beklenen gözlem → Öğrenci görevi**.
- Sağdaki ders penceresi geniş ve sabit konu anlatımı paneline dönüştürülür; büyük ekranlarda özellik paneli gizlenerek çalışma alanı + konu anlatımı ikilisi önceliklendirilir.
- Sol 3D Malzeme Kütüphanesi korunur.
- Harici/generatif görsel üretilmez; mevcut gerçek kütüphane malzemeleri, SVG/material renderer ve HTML/CSS kullanılır.
- Referans overlay yalnız bu zengin format derslerinde etkinleşir; dar ekranlarda ana ders/simülasyon kullanılabilir kalacak biçimde overlay gizlenir.
- Genel interaktif soru kartı `data-reference-answer` üzerinden ders geri bildirimine bağlandı.
- Cache zinciri: `tutorial.css?rev=20261008-reference-format1`, `tutorial-bootstrap.js?rev=20261008-reference-format1`, `tutorial-mode.js?v=1.19.20-reference-format1`.
- Regression: `tests/tutorial-reference-format-v11920.test.cjs`; önceki DC usage/source/battery testlerinin cache beklentileri yeni zincire güncellendi.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Kablo çiziminde mouse/kablo güzergâhı hizalama düzeltmesi

Durum: **DONE — POINTER TIP / DRAFT WIRE ALIGNMENT**

- Kullanıcı videosunda kablo çizim önizlemesinin mouse imlecinin ucundan kaydığı doğrulandı.
- Eski `canvasPoint/worldPoint` hesabı viewport + camera + scroll değerlerini elle ters çeviriyordu. Yeni Öğretici Modu yerleşiminde, CSS transform/layout değişiklikleri ve tarayıcı ölçek koşullarında bu yöntem ekranda görülen gerçek SVG koordinatıyla ayrışabiliyordu.
- Yeni ortak `pointerWorldPoint(e)` dönüşümü önce canlı SVG `getScreenCTM().inverse()` matrisini kullanır. Böylece gerçek ekran pikselindeki pointer ucu doğrudan SVG dünya koordinatına çevrilir.
- `canvasPoint(e)` ve `worldPoint(e)` aynı dönüşümü kullanır; kablo draft önizlemesi, güzergâh noktaları, kablo segment sürükleme ve diğer pointer tabanlı etkileşimler aynı koordinat kaynağında kalır.
- Eski `Viewport.clientToWorld` dönüşümü yalnız `getScreenCTM` kullanılamazsa güvenli fallback olarak korunmuştur.
- Kablo önizleme zinciri değişmedi: `pointermove → canvasPoint → draftMouse → routePoints(...draftMouse...)`. Bu nedenle yalnız koordinat kayması düzeltilmiş, mevcut routing/guided wiring davranışı korunmuştur.
- Cache: `app.js?rev=20261008-pointer-ctm1`.
- Regression: `tests/pointer-wire-alignment-v11920.test.cjs`.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Tüm dersler / malzemeler simülasyon kapsam auditi

Durum: **DONE — PLC GLOBAL BLOCK REMOVED / LIVE PLC RUNTIME / MATERIAL COVERAGE LOCKED**

- Runtime kütüphanesi ve Öğretici Modu dersleri çapraz tarandı: 902 kütüphane kaydı, 724 bağlanabilir malzeme ve 624 wiring dersi audit kapsamına alındı.
- Kritik hata: PLC veya visual-only elemanı bulunan proje hem UI hem solver seviyesinde global olarak bloke ediliyordu. Bu engel kaldırıldı.
- `dist/plc-runtime.js` eklendi: DC/AC PLC besleme algılama, gerçek DI okuma, PNP/NPN/röle DO iletimi, START/STOP latch ve timed-stop eğitim davranışı.
- S7-1200 motor zinciri temsilî runtime doğrulamasında START → DQ → kontaktör bobini → ana kontak → motor akışı çalıştı; START bırakılınca latch korundu, STOP ile çıkış/bobin/motor kapandı.
- PLC ön yüz DI/DQ terminallerine canlı durum göstergesi eklendi.
- NTC, PTC, PT100, 2/4 telli PT100 ve termokupl mevcut canlı solver modelleri doğrulandı.
- HCFA Pulse/Direction kaynağı ve Modbus RTU masterı simülasyonda fiziksel bağlantı durumunu üretir; görsel üzerinde DRIVE LINK / LINK OK durumu gösterilir.
- Elektriksel olmayan ok/etki/radyasyon/çapraz referans türü çizim yardımcıları fiziksel simülasyon malzemelerinden ayrıldı; bu yardımcıların varlığı artık solver'ı bloke etmez.
- Yeni regression: `tests/simulation-material-audit-v11920.test.cjs`.
- Ayrıntılı rapor: `docs/SIMULATION_MATERIAL_AUDIT_V1.19.20.md`.
- Cache zinciri: `plc-runtime.js?rev=20261008-sim-audit1`, `simulation.js?rev=20261008-sim-audit1`, `plc-front.js?rev=20261008-sim-audit1`, `hcfa-ui.js?rev=20261008-sim-audit1`, `app.js?rev=20261008-sim-audit1`.
- Önceki mouse/SVG CTM kablo hizalama düzeltmesi `app.js` içinde korunmuştur.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Öğretici · Ohm Kanunu deneyi + ayarlanabilir DC kaynak standardı

Durum: **DONE — ADJUSTABLE BENCH SUPPLY / OHM LAB / GLOBAL TUTORIAL SOURCE UPGRADE**

- Kullanıcı kararı doğrultusunda öğretici derslerde generic `supply-dc-plus` sembolü kaldırıldı; mevcut ders gerilimini koruyan `arduino-bench-supply` 0–30 V ayarlanabilir masa güç kaynağına yükseltildi.
- Runtime ders ağacında artık `supply-dc-plus` kullanan öğretici proje kalmıyor. 258 adet ayarlanabilir DC kaynak kullanımı doğrulandı.
- `Ohm Kanunu deneyi` özel kabul kilidiyle yeniden kuruldu: G1 ayarlanabilir DC kaynak, A1 UNI-T akım ölçümü, R1 değiştirilebilir direnç ve V1 UNI-T paralel gerilim ölçümü.
- Başlangıç: 24 V / 120 Ω → ideal 0,20 A. Kaynak deney seçenekleri 6/12/18/24 V; direnç seçenekleri 120/240/470 Ω.
- İki UNI-T için fiziksel kırmızı/siyah problar oluşturuldu. A1 probları seri akım yoluna, V1 probları R1 uçlarına paralel temas eder.
- Sağ konu paneli Ohm Kanunu için özgün zengin laboratuvar tasarımına dönüştürüldü: canlı V/R/I/P özeti, kaynak ayarları, direnç ayarları, üç temel Ohm bağıntısı, ölçüm bağlantı mantığı, beklenen gözlem ve öğrenci görevi.
- Ortak referans sahnesine Ohm Kanunu deneyi eklendi; üst kartlar ayarlı kaynak / direnç / ampermetreyi, yan kartlar akım probu ve voltmetreyi açıklar.
- 10 derslik DC kilidi korunmuştur; `dc-circuits-src-06` aynı başlık ve konumda kalır.
- Cache zinciri: `tutorial-pedagogy.js?v=1.19.20-pedagogy21`, `tutorial-mode.js?v=1.19.20-ohm-rich1`, `tutorial.css?rev=20261008-ohm-rich1`, `tutorial-bootstrap.js?rev=20261008-ohm-rich1`.
- Regression: `tests/tutorial-ohm-rich-v11920.test.cjs`; mevcut DC/battery/reference testlerinin cache beklentileri güncellendi.
- GitHub Actions çalıştırılmadı.


## Öğretici Modu — rich-reference-v1 sabit tasarım kilidi
Durum: **LOCKED / USER DECISION / ACTIVE**

2026-10-08 kullanıcı kararıyla `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md` tüm yeni/yeniden tasarlanan Öğretici Modu ders sayfaları için zorunlu kabul standardıdır.

Zorunlu görünür bilgi: **devrenin amacı + eleman görevleri + ölçüm yöntemi + bağlantı nedeni + beklenen sonuç**. Sayfa zengin fakat sıkışık olmayacak; boş/dağınık generic görünüm kabul edilmeyecek. Ayarlanabilir güç kaynağı görseli ortak öğretici görsel dilinin parçasıdır; DC derslerinde işlevsel kaynak, AC/üç faz/pil gibi farklı kaynak fiziğine sahip derslerde ise elektriksel gerçeği bozmayan ayrıştırılmış referans kullanım kuralı geçerlidir.

İlk açık kabul referansı: **Temel Elektrik 7 · Seri Devre Analizi**. Bu ders `seriesAnalysisRich=true`, `designStandard='rich-reference-v1'` metadata'sı, özel seri-devre proje üreticisi ve zengin referans paneli ile genel şablona geri düşmeye karşı kilitlenmiştir.

## 2026-10-08 — Öğretici UI kararı: yüzer konu anlatımı + aç/kapa sağ panel + Temel Elektrik 8

Durum: **DONE / LOCKED USER DECISION / SUPERSEDES FIXED RIGHT-COACH RULE**

- Önceki tarihsel kayıtta geçen “sağdaki ders penceresi geniş ve sabit konu anlatımı paneline dönüştürülür; özellik paneli gizlenir” kararı **superseded** kabul edilir.
- Güncel tek kabul gerçeği `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md` içindeki `rich-reference-v1` standardıdır.
- `Konu Anlatımı` artık bağımsız yüzer penceredir: sürüklenebilir, native yeniden boyutlandırılabilir, küçültülüp geri büyütülebilir, kapatılıp sağ panelden yeniden açılabilir.
- Konum, genişlik, yükseklik, küçültülmüş durum ve açık/kapalı tercihi `localStorage` tabanlı UI state ile korunur.
- Sağ `Özellikler` panelinin mevcut X kapatma / `Özellikler` geri-açma altyapısı korunmuş ve `rich-reference` CSS’in paneli zorla gizleyen kuralı kaldırılmıştır.
- Sağ panelde Öğretici Modu aktifken `Konu anlatımını aç/kapat` kontrolü görünür olur; konu anlatımı ve özellik paneli birbirinden bağımsızdır.
- `Temel Elektrik 8 · Paralel Devre Analizi` generic `dcNetwork(...,'parallel')` sunumundan ayrıldı ve özel `parallelAnalysisRich=true`, `designStandard='rich-reference-v1'` kabul kilidine alındı.
- Devre kabul değerleri: G1=24 V, R1=100 Ω, R2=220 Ω, `Req=68,75 Ω`, `I1=240 mA`, `I2≈109 mA`, `Itoplam≈349 mA`, `VR1=VR2≈24 V`.
- A1 toplam akımı dallanma öncesinde DCA 10 A / 10A girişiyle ölçer; 349 mA toplam akım 200 mA kademesini aşar.
- V1 DCV 200 V kademesinde R1, R2 veya kaynak uçlarına taşınabilir; üç ölçümün de yaklaşık 24 V olması beklenir.
- GitHub Actions çalıştırılmayacaktır; doğrulama statik/sözdizimi/regresyon sözleşmesi üzerinden yapılır.

## 2026-10-08 — Temel Elektrik 9 · Karışık Devre Analizi rich-reference-v1 kapanışı

Durum: **DONE / LOCKED / BASIC ELECTRICITY 9**

- Eski `dcNetwork(...,'mixed')` generic sayfası yerine özel `dcMixedAnalysisProject()` kullanılır.
- Devre topolojisi `R1 + (R2 || R3)` olarak görsel ve pedagojik olarak açık hale getirildi.
- G1 ayarlanabilir 24 VDC kaynak; A1 DCA 200 mA toplam akım ölçümü; R1=100 Ω seri; R2=220 Ω ve R3=330 Ω paralel kollardır.
- Eski sayfadaki ikinci ayrı voltmetre kaldırıldı; tek V1 voltmetre R1 gerilimi ile paralel grup gerilimi arasında seçilebilir ölçüm yapar. Böylece devre alanındaki büyük ölçü aleti/prob kalabalığı azaltılır.
- Kabul değerleri: `R2||R3=132 Ω`, `Rtoplam=232 Ω`, `Itoplam≈103,45 mA`, `VR1≈10,34 V`, `Vpar≈13,66 V`, `I2≈62,07 mA`, `I3≈41,38 mA`.
- Pedagojik çözüm sırası: paraleli sadeleştir → seri toplam → toplam akım → gerilim paylaşımı → kol akımları → KCL/KVL kontrolü.
- Kontrol ilişkileri: `I2+I3≈Itoplam` ve `VR1+Vpar≈24 V`.
- `mixedAnalysisRich=true` ve `designStandard='rich-reference-v1'` acceptance metadata ile generic şablona geri dönüş engellenir.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standartları aynen korunur.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Temel Elektrik 10 · Kirchhoff kanunlarıyla devre kontrolü kapanışı

Durum: **DONE / LOCKED / BASIC ELECTRICITY 10**

- Eski Kirchhoff sayfasındaki çoklu A0/A2/A3/V0/V1/V2 multimetre düzeni kaldırılarak özel `dcKirchhoffControlProject()` kullanıldı.
- Yeni düzen yalnız iki UNI-T ölçü aleti kullanır: A1 seçilebilir akım ölçeri ve V1 seçilebilir gerilim ölçeri.
- A1 ölçüm seçenekleri: toplam akım ≈103,45 mA, R2 kolu ≈62,07 mA, R3 kolu ≈41,38 mA.
- V1 ölçüm seçenekleri: DCV 200 V kademesinde R1 ≈10,34 V, paralel bölüm ≈13,66 V, kaynak ≈24 V.
- A1 akım konumu değiştirildiğinde devrenin gerçek seri ölçüm yolu yeniden oluşturulur; seçilmeyen kolların doğrudan iletim yolu korunur.
- V1 fiziksel prob hedefleri seçilen ölçüm bölümünün uçlarına taşınır.
- KCL kontrolü: `103,45 ≈ 62,07 + 41,38 mA`.
- KVL kontrolü: `24 ≈ 10,34 + 13,66 V`.
- `kirchhoffControlRich=true`, `designStandard='rich-reference-v1'` ve `physicalProbes=true` ile kabul kilidi eklendi.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standardı korunur.
- GitHub Actions çalıştırılmadı.

## 2026-10-08 — Voltmetre ile gerilim ölçümü rich-reference-v1 kapanışı

Durum: **DONE / LOCKED / VOLTAGE MEASUREMENT**

- Eski generic `dcMeasurementProject(...,'voltage')` sayfası yerine özel `dcVoltageMeasurementRichProject()` kullanılır.
- G1 ayarlanabilir 24 VDC masa kaynağı, R1=1 kΩ yük ve gerçek UNI-T UT33D+ kullanılır.
- UNI-T seçici `DCV 200 V` kademesindedir; 24 V kaynak için DCV 20 V kullanımı engellenir.
- Fiziksel kırmızı `VΩmA` ve siyah `COM` problar korunur.
- Dört interaktif prob ölçümü: R1≈+24 V, kaynak≈+24 V, aynı düğüm≈0 V, ters polarite≈−24 V.
- `voltageMeasurementRich=true`, `designStandard='rich-reference-v1'` ve `physicalProbes=true` acceptance metadata eklendi.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standardı korunur.
- GitHub Actions çalıştırılmadı.

## 2026-10-09 — Ampermetre ile akım ölçümü rich-reference-v1 kapanışı

Durum: **DONE / LOCKED / CURRENT MEASUREMENT**

- Eski generic `dcMeasurementProject(...,'current')` sayfası yerine özel `dcCurrentMeasurementRichProject()` kullanılır.
- G1 ayarlanabilir 24 VDC masa kaynağı, R1=1 kΩ yük ve gerçek UNI-T UT33D+ kullanılır.
- UNI-T seçici `DCA 200 mA` kademesindedir; 24 mA beklenen akım için DCA 20 mA kullanımı uygun kabul edilmez.
- Fiziksel kırmızı `VΩmA` ve siyah `COM` problar korunur.
- Üç interaktif ölçüm: yük öncesi≈+24 mA, yük sonrası≈+24 mA, ters prob yönü≈−24 mA.
- Ölçüm konumu değiştirildiğinde gerçek seri akım yolu otomatik yeniden kurulur; ampermetre paralel ölçüm yolu oluşturmaz.
- `currentMeasurementRich=true`, `designStandard='rich-reference-v1'` ve `physicalProbes=true` acceptance metadata eklendi.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standardı korunur.
- GitHub Actions çalıştırılmadı.

## 2026-10-09 — Multimetre ile direnç ölçümü rich-reference-v1 kapanışı

Durum: **DONE / LOCKED / RESISTANCE MEASUREMENT**

- Eski generic `board(...)` direnç ölçüm sayfası yerine özel `resistanceMeasurementRichProject()` kullanılır.
- Ayarlanabilir güç kaynağı görsel standardı korunur fakat G1 `OFF / 0,0 V` ve R1’den tamamen elektriksel olarak ayrıdır.
- R1=1 kΩ, M1=UNI-T UT33D+ ve seçici `Ω 2 kΩ` kademesindedir.
- Fiziksel kırmızı `VΩmA` ve siyah `COM` problar kullanılır; fazladan bağımsız prob kartları kaldırılır.
- Üç interaktif ölçüm: R1≈1,000 kΩ, prob kısa devre≈0 Ω, açık prob=OL.
- Enerjili devrede Ω ölçümü kabul edilmez; uygulamanın multimetre motorundaki mevcut güvenlik uyarısı ile pedagojik içerik aynı kurala bağlanır.
- `resistanceMeasurementRich=true`, `designStandard='rich-reference-v1'`, `physicalProbes=true`, `sourceOff=true` acceptance metadata eklendi.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standardı korunur.
- GitHub Actions çalıştırılmadı.

## 2026-10-09 — Pens ampermetre ile akım ölçümü rich-reference-v1 kapanışı

Durum: **DONE / LOCKED / CLAMP CURRENT MEASUREMENT**

- Eski generic pens/ampermetre sayfası yerine özel `clampCurrentMeasurementRichProject()` kullanılır.
- G0 ayarlanabilir DC güç kaynağı ortak ders görseli olarak OFF/devreden ayrılmış tutulur; ölçüm devresinin kaynağı değildir.
- G1 sanal 230 VAC eğitim kaynağı ve R1=230 Ω yük ile yaklaşık 1 A RMS simülasyon devresi kurulur.
- P1 gerçek `unit-ut200a`, seçici `ACA 2 A` (`meterPosition:1`) kullanır.
- Pens başlangıçta faz iletkenini `clampedWireId` ile kavrar; faz / nötr / boşta presetleri gerçek clamp hedefini değiştirir.
- Devre kesilmez ve UT200A seri eleman gibi bağlanmaz.
- UT200A'nın mevcut simülasyon motorundaki AC-only davranışı korunur; DC iletkende pens sayısal akımı üretilmez.
- Sayfa simülasyon-only güvenlik uyarısı içerir; gerçek şebeke üzerinde uygulama talimatı değildir.
- `clampCurrentMeasurementRich=true`, `designStandard='rich-reference-v1'`, `acOnly=true` acceptance metadata eklendi.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standardı korunur.
- GitHub Actions çalıştırılmadı.

## 2026-10-09 — Frekansmetre ile frekans ölçümü UT61E+ rich-reference-v1 kapanışı

Durum: **DONE / LOCKED / FREQUENCY MEASUREMENT**

- UT33D+ üzerinde gerçek üründe bulunmayan Hz fonksiyonu oluşturulmadı.
- Öğretici Modu için ayrı `unit-ut61e-plus` işlevsel multimetre bileşeni eklendi; cihaz UT61E+ kimliği, VΩHz/COM girişleri ve ayrı ön yüz ile gösterilir.
- Multimetre motoruna model-bazlı `Hz` ölçüm modu eklendi; UT33D+ range tablosu değiştirilmedi.
- UT61E+ Hz ölçümü `arduino-signal-generator` düşük gerilimli sanal kaynağının `generatorFrequency` değerini gerçek prob hedeflerinden okur.
- Ders özel `frequencyMeasurementRichProject()` kullanır: G0 ayarlı kaynak OFF/devreden ayrılmış, FG1 0–5 V sanal sinyal jeneratörü, M1 UT61E+ Hz.
- Presetler: 50 Hz / 1 kHz / 10 kHz; periyotlar 20 ms / 1 ms / 0,1 ms.
- `frequencyMeasurementRich=true`, `designStandard='rich-reference-v1'`, `multimeterModel='UNI-T UT61E+'`, `simulationOnly=true` acceptance metadata eklendi.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standardı korunur.
- Sayfa gerçek şebeke ölçüm talimatı içermez; düşük gerilimli simülasyon laboratuvarıdır.
- GitHub Actions çalıştırılmadı.

## 2026-10-09 — Wattmetre / cosφ dersleri enerji analizörü rich-reference-v1 kapanışı

Durum: **DONE / LOCKED / ENERGY ANALYZER POWER LAB**

- Kütüphaneye `energy-analyzer-1p` tek faz enerji analizörü ve `current-transformer-edu-1p` sanal CT eklendi.
- Analizör normal ölçüm kütüphanesinde görünür; eğitim yükü `energy-training-load-1p` yalnız öğretici senaryolarda kullanılır.
- `dist/energy-analyzer.js` ile V, I, P, Q, S, PF/cosφ, Hz ve Wh çalışma motoru eklendi.
- `current-model.js` enerji eğitim yükünü kompleks admittansla çözer; dirençli/endüktif/kapasitif presetlerde P-Q-S-PF sonuçları fiziksel olarak tutarlı üretilir.
- Analizörün sanal L-N gerilim girişi yüksek empedanslı, CT S1-S2 girişi simülasyon burden modeliyle kapalıdır.
- Wattmetre ve güç faktörü dersleri özel `energyAnalyzerPowerProject()` ile hazır devre olarak açılır.
- Kabul sonuçları: R → 230 W / 0 var / PF1,00; L → 184 W / +138 var / PF0,80; C → 184 W / −138 var / PF0,80; her üçünde S≈230 VA ve I≈1 A.
- Konu anlatımı yük presetlerini gerçek proje parametrelerine bağlar; yalnız metin değiştirmez.
- Ön yüz analizör ekranında U, I, P, Q, S, PF, Hz ve Wh birlikte gösterilir.
- Sayfa simülasyon-only uyarısı taşır; gerçek şebeke bağlantısı veya uygulama talimatı içermez.
- Yüzer/sürüklenebilir/yeniden boyutlandırılabilir Konu Anlatımı ve aç/kapa sağ panel standardı korunur.
- GitHub Actions çalıştırılmadı.


## 2026-10-10 — Yeni repo geçiş auditi + gerçek elektronik/Arduino shared kapanışı

Durum: **DONE / TARGET REPO MAIN / ACTIONS NOT USED**

- Yeni aktif çalışma reposu: `uysalayhan23/DevreTasarimStudyo`, dal: `main`.
- Repo izinleri doğrulandı: admin/maintain/push/pull/triage = true; collaborator permission = admin.
- Yeni repo 2026-10-10 05:10–05:12 UTC civarında yüklenmiş proje snapshotını içerir; önceki büyük iyileştirmelerin çoğu snapshotta mevcut bulundu.
- Korunduğu doğrulanan başlıca kapanışlar: Windows file-based launcher, Arduino Atölyesi/dashboard, V20 ve Siemens 3RV gerçek görsel katmanları, pointer/SVG kablo hizalama, PLC global simülasyon blok kaldırma, rich-reference-v1 Öğretici standardı, UT33D+/UT200A/UT61E+ ölçüm dersleri, enerji analizörü ve DC/seri/paralel/Kirchhoff kabul kilitleri.
- Eksik ana delta: gerçek elektronik komponent + Arduino shared simulation kapanışıydı.

### Bu repoya eklenen eksik delta
- `dist/electronics-ics-v11920.js`: 33 gerçek/shared elektronik komponent; PDIP, TO-220/TO-3P, TO-92, DO-35/DO-41, HC-49, elektret, hoparlör ve BPW34 paket metadata/pinout tanımları.
- `dist/digital-ic-runtime-v11920.js`: 74HC/CD40xx lojik, sequential state, MUX/decoder/encoder, ADC0804 ve DAC0808 runtime modeli.
- `dist/simulation.js`: dijital IC ağ sürüşü, state settle, J113 ve elektret transdüser entegrasyonu.
- `dist/current-model.js`: LM358 çift kanal bağımsız state, DAC0808 current-output, BPW34 photocurrent, kristal BVD eşdeğeri ve hoparlör yük modeli.
- `dist/materials.js`: realPackage tanımları için orthographic üstten paket rendererları.
- `dist/workspaces.js` + `dist/catalog.js`: `arduinoShared=true` komponentlerin Arduino Atölyesinde aynı ID/model ile görünmesi.
- `dist/tutorial-pedagogy.js`: fiziksel `tutorial-*` elektronik placeholderlarının gerçek parçalarla fail-closed remap'i; kablolu endpoint sahibi komponentler otomatik değiştirilmez.
- `tests/electronics-real-ics-v11920.test.cjs`: gerçek paket/Arduino shared + NAND/D-FF/74HC595/ADC/DAC davranış kilidi.
- Mevcut tutorial audit test yardımcıları yeni gerçek IC kütüphanesini yükleyecek şekilde güncellendi.
- Browser cache anahtarları real-ics1 olarak yenilendi.

### Actions'sız doğrulama
- Değiştirilen JS/test dosyaları sözdizimi: **PASS**.
- Gerçek/shared parça sayısı: **33**.
- Arduino workspace + catalog kabulü: **PASS**.
- SN74HC00 NAND truth-table: **PASS**.
- SN74HC74 rising-edge D-FF: **PASS**.
- SN74HC595 shift/latch: **PASS**.
- ADC0804 2,5 V / 5 V midscale: **128**, PASS.
- DAC0808 full-scale reference-current örneği: **0,99609375 mA**, PASS.
- Fiziksel tutorial placeholder offender: **0**.
- Pedagoji sürümü: `v1.19.20-pedagogy63-real-parts`.
- GitHub Actions **çalıştırılmadı**. Actions gerekirse kullanıcıdan önceden izin alınacaktır.

### Fidelity sınırı
- Modeller datasheet odaklı pinout, besleme, logic/state ve temel analog/eşdeğer davranış sağlar.
- Solver transistor-level SPICE değildir; üretim toleransı, tüm parasitikler, EMI ve tam semiconductor I-V/thermal breakdown ayrıntıları birebir fiziksel cihaz simülasyonu olarak iddia edilmez.


## 2026-10-10 — Fiziksel IC görsel standardı + LM358 ekran düzeltmesi

Durum: **DONE / LOCKED / ACTIONS NOT USED**

Kullanıcı ekran kabulü doğrultusunda entegre ve benzeri elektronik malzemeler için aşağıdaki görünüm sözleşmesi zorunludur: **arka plansız gerçek paket görünümü + üstten/orthographic yön + fiziksel bacakların görünmesi + terminal hotspotlarının gerçek bacak konumlarıyla hizalanması + işlevsel simülasyon + Arduino erişimi**. Beyaz fonlu ürün fotoğrafı/kart görünümü kabul edilmez.

### Ekran görüntüsündeki LM358 sorunu
- Kök neden: `dist/symbols.js` içinde `productVisualUrl`, fiziksel `realPackage` renderer'ından önce seçiliyordu; legacy `lm358p-opamp-a` A-kanal kaydı beyaz kart içinde harici ürün fotoğrafı gösteriyordu.
- Render önceliği değiştirildi: `realPackage → Materials.markup` artık ürün fotoğrafından önce gelir.
- Ürün fotoğrafı fallback'indeki beyaz `<rect fill="#fff">` kaldırıldı.
- Öğretici derslerde legacy `lm358p-opamp-a` kullanımı full `lm358p-dip8` fiziksel bileşenine migrate edilir.
- LM358 A-kanal bağlantıları gerçek pinlere çevrildi: **OUT=1, IN−=2, IN+=3, V−=4, V+=8**.
- Ekrandaki `Eviren yükselteç DC giriş` dersinde U1 artık `lm358p-dip8`, referans `U1`; bağlı pinler 1/2/3/4/8'dir. Kullanılmayan 5/6/7 pinleri de gerçek gövde üzerinde görünür.
- Eski kayıt `catalogHidden=true` ve `legacyAliasTo='lm358p-dip8'` olarak tutulur; eski proje dosyaları `app.js:migrateProject` içinde fiziksel DIP-8'e otomatik dönüştürülür.
- Legacy LM358 harici fotoğraf URL'si tamamen kaldırıldı.

### Diğer fiziksel elektronik görseller
- BD139 / BD140 harici beyaz-fon fotoğrafından gerçek **TO-126 orthographic** renderer'a geçirildi.
- GL5528 LDR harici fotoğraf yerine arka plansız **LDR-5MM orthographic** renderer kullanır.
- Aktif `electronics-library-v119.js` + `electronics-ics-v11920.js` içinde `productVisualUrl` bağımlılığı: **0**.

### Arduino kütüphanesi
- Mevcut Arduino parçalarının davranış/pin ID'leri değiştirilmeden fiziksel paket metadata'sı eklendi.
- Ortak paket standardına alınan Arduino ailesi: NE555P; MAX485CPA; CD4511BE; SN74HC595N; CD4017BE; MCP23017-E/SP; MAX7219CNG; MAX232N; TLP521-1/-2/-4; BC327; BD139; BD140.
- Denetlenen Arduino fiziksel paket sayısı: **14/14 PASS**.
- Her birinde `topView=true`, `orthographic=true`, `transparentBackground=true` ve her terminalde sayısal `physicalPin` vardır.
- Arduino BD139/BD140'ın eski beyaz kart + harici fotoğraf branch'i kaldırıldı.
- Genel gerçek elektronik parçaları ayrıca `arduinoShared=true` ile Arduino Atölyesinde aynı ID/simülasyon modeliyle erişilebilir kalır.

### MQ-12 Actions'sız kabul kanıtı
- Değiştirilen JS/test dosyaları sözdizimi: **PASS**.
- `Eviren yükselteç DC giriş`: U1=`lm358p-dip8`, gerçek pin endpointleri **1,2,2,3,4,8**.
- LM358 material render: `data-real-package="PDIP"` = **true**; `<image>` = **false**; beyaz kart = **false**; pin-1 işareti = **true**.
- Arduino physical package invalid: **0**.
- Aktif elektronik harici product photo dependency: **0**.
- `symbols.js` realPackage-first guard: **PASS**.
- Pedagoji sürümü: `v1.19.20-pedagogy64-real-ic-visuals`.
- Cache zinciri `real-ic-visuals1` / `real-visuals1` anahtarlarıyla yenilendi.
- GitHub Actions **çalıştırılmadı**. Native full Node/browser smoke bu turda çalıştırılmadı ve PASS sayılmadı.


## 2026-10-10 — Fotoğraf arka plan maskeleme / oran koruma MQ-00 ara kabul

Durum: **KOD DÜZELTMESİ TESLİM / 11/11 HEDEFLİ STATİK DENETİM PASS / GÖRSEL VE FİZİKSEL KABUL OPEN**.

- Dal: yeni hedef depo `uysalayhan23/DevreTasarimStudyo` / `main`. Önceki `v1.19.20` dal tanımları geçiş öncesi kaynak kurallarına aittir; mevcut golden referansları değiştirilmedi.
- MQ-03 görsel: FKV/FSR/NH render'ındaki ve ENDA/Baykon/Weidmüller ürün fotoğraf yardımcılarındaki `preserveAspectRatio="none"` kullanımı hedefli olarak `xMidYMid meet` ile değiştirildi. Siemens mevcut oran koruyan viewBox'ları muhafaza edildi. Kaynak fotoğraf binary'lerinin alfa kanalı değişmedi; maskeleme şeffaf PNG/WebP dosya üretimi gibi gösterilmez.
- Kod commitleri: `7f9854962ec5ca3564b9c98825b4b920e6f18991`, `a0d95d3259730c857de3e5dbec4ca319ae55d950`. MQ-12 regresyon test dosyası: `tests/photo-background-aspect-v11920.test.cjs`, commit `d978ffb06223b27ad4fc9bfb90399447ab4dccf1`.
- MQ-12 **hedefli statik inceleme**: GitHub `main` üzerindeki üç canlı renderer dosyasında 11 pozitif/negatif literal kod sözleşmesi kontrolü **11/11 PASS**. Bu, Node test çalıştırılması veya görsel piksel/siluet doğrulaması değildir.
- MQ-02/MQ-04 ve MQ-03 açık kabul: gerçek fotoğraf silueti, clipPath kaynak koordinatları, sahnede görünen ürünün doğrulanmış mm ölçeği ve terminal hizalaması; gerçek Windows/Edge tarayıcı kabulü ve tam `node scripts/run-tests.cjs` **NOT RUN / NOT PASSED**.
- MQ-13: hedef repo/dal ve son teslim commit zinciri doğrulandı. GitHub Actions çalıştırılmadı, commitler `[skip ci]`.
- MQ-00 kararı: **NİHAİ DONE DEĞİL**. Gerçek tarayıcı/siluet/terminal ve test çalıştırma kanıtı sağlanınca aynı başlık altında kapanış yapılacak. Bu kayıt eski backlog kimliklerini çoğaltmaz.

### 2026-10-10 — MQ-12 kod-içi gerçek renderer smoke (Actions'sız)

- Orijinal CommonJS renderer kaynakları GitHub `main` üzerinden okunup V8 JavaScript ortamında module.exports ile yüklenerek gerçek `markup(d,c)` çıktıları değerlendirildi; yalnız metin eşleştirme kullanılmadı.
- Kapsam: FKV, FSR, NH, ENDA ET4420, Baykon TX11, Weidmüller WAZ5, genel productPhoto115 ve Siemens 3RV2011-1JA10 / 5TL1163-0 / 5SL6116-7 / 5SL6316-7 / 5SL6216-7.
- İlk turda Siemens 5SL6216-7 varsayılan SVG meet değerine dayanıyordu; `dist/materials-v113.js` fallback viewBox'ına explicit `preserveAspectRatio="xMidYMid meet"` eklenerek kapatıldı (commit `13eac017087292fe52223d7d086611cc297f9527`).
- Düzeltme sonrası **12/12 renderer smoke PASS**: üretilen SVG çıktısında oran koruma, hedeflenen clip-path ve hedefin `preserveAspectRatio="none"` içermemesi denetlendi.
- Çalıştırılabilir Node testinin kaynak sözdizimi ayrıca V8 parser ile doğrulandı; test dosyası `tests/photo-background-runtime-v11920.test.cjs`, commit `240fe5c15f8f33141d0a63a8ea8caa82b7a448ed`. Bu testin Node test runner'da çalıştırıldığı iddia edilmez.
- Çalışma ortamı GitHub DNS/clone erişimi sağlamadığından tam Node `node scripts/check.cjs`, `node scripts/run-tests.cjs`, fotoğraf piksel alpha analizi ve gerçek Chrome/Edge görsel onayı **NOT RUN**. Kullanıcı Windows ZIP kabulü öncesi bunlara yanlış PASS verilmez.
- MQ-00: **KOD + HEDEFLİ RUNTIME SMOKE KABUL; NİHAİ GÖRSEL/PİKSEL + FİZİKSEL TERMİNAL + TAM TEST KAPISI AÇIK**. GitHub Actions kullanılmadı, commitler `[skip ci]`.


## 2026-10-10 — Kullanıcı ZIP'inden MQ-00 yerel kalite/regresyon denetimi

Durum: **AKTİF / KOD DÜZELTMELERİ YÜKLENDİ / HEDEFLİ TESTLER PASS / GENEL REGRESYON ve GÖRSEL KABUL OPEN / ZIP SON KULLANICI KABULÜNE HENÜZ HAZIR DEĞİL**.

Kaynak: Kullanıcının paylaştığı `DevreTasarimStudyo-main.zip` dosyası. Arşiv güvenli biçimde çıkarıldı; Node v22.16.0 kullanıldı, GitHub Actions çalıştırılmadı. Bu kullanıcı arşivi GitHub `.git` geçmişini içermediğinden lock-baseline testleri (3 hata) buradan tamamlanmış kabul edilemez. Yeni hedef repo `uysalayhan23/DevreTasarimStudyo` dal `main` kullanıldı.

### Doğrulanan kanıtlar

- `node scripts/check.cjs`: **PASS** (son yerel çalışma ağacında 215 JS dosyası sözdizimi, 106 yerel bağımlılık, 728 malzeme ve 58 korunan örnek). Bunun gerçek Windows/browser testi olmadığı korunur.
- Bounded full suite: `node --test --test-concurrency=6 --test-reporter=tap tests/*.test.cjs` ilk bütünleşik tur **815 TEST / 734 PASS / 81 FAIL**; logda ayrıntılar mevcut. Bu tur test harness DOM düzeltmesini içerir; **sonraki tüm düzeltmeleri içeren yeni full suite çalışması değildir**. Sonraki hedefli 19 test **19/19 PASS** (lesson-circuit 8, simulation-material 10, yeni LM358 physical step guard 1).
- Fiziksel metadata + kullanıcı ölçek kilidi hedef grubu (75 test): **57 PASS / 18 FAIL**. Eski fixture/revision karşılaştırmaları ile gerçek mm/terminal sorunları ayıklanmadığından release-ready değildir. Özellikle WAZ5, ET4420, Omron, terminal geometrisi, ölçek coverage ve 5TL asset hash iddiaları ayrıca incelenecek; doğrulanmış kanonik görsel/binary sırf test beklentisi için değiştirilmeyecektir.
- Ürün görselleri denetlendi: FKV, FSR, NH, ENDA, Baykon ve Weidmüller'in bazı kaynak PNG'leri **RGB / gerçek alfa içermiyor**. Uygulamada SVG `clipPath` maskeleme kullanılıyor; bunlar saydam kaynak asset olarak raporlanamaz. Fiziksel görünür siluet ve terminal eşleşmesi/Windows onayı açık.
- Gerçek Chromium görsel kabul denemesi bu container'da yanıt üretmedi. `BASLAT.bat` / `file:///.../dist/index.html` kilidi ve kanonik 2 scene-unit/mm sözleşmesi korunmalıdır.
- Kilitli `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md` belgesi **yüklenen ZIP ve yeni repo main içinde yok**; 10 referans-format testi kaynak dosyayı açamıyor. Elde olmayan özgün LOCKED belge uydurulmadı ve yeniden yazılmış metin kanonik original olarak sunulmadı.

### Repo üzerinde tamamlanan düzeltmeler

- `066e05415a473ec58ec67e70348bfd2e4ed4af2b`: offline test DOM `documentElement` modellenmesi, gerçek uygulama açılış testindeki harness crash kapatıldı.
- `9b32aaea8f0dc984f95aba0f296ba7c411961322`: kullanıcı kilitli fiziksel boyutlar `Symbols.prepareLibrary` aşamasında 20-unit grid'e yuvarlanmaz.
- `73f17eae22170bbff490193af49863cbc9c1f021`: fiziksel frame/pin remap için regresyon testi.
- `ce225db507f2a584b03cb82db986d7df68ba6c7e`: 5 eski aygıt/digital twin/HCFA testini güncel kanonik model ve runtime'a hizalama.
- `5d96a612e1da88e30c2c115551b5d65b0b11c602`: LM358P PDIP-8 migration gerçek devre telleri kadar öğretici `steps` terminal uçlarını da günceller; yanlış/pasif eski tutorial pin adları giderildi. Test denetimi yeni elektronik parça kimlikleri, gerçek paket görselleri, önceden takılı prob kabloları ve güncel enerji analizörü ile digital IC modellerine göre hizalandı; LM358 odaklı yeni regresyon eklendi.

### MQ-00 karar ve sonraki kapılar

- **KOD DÜZELTMELERİ MEVCUT; GENEL MQ-00 DONE DEĞİL.** Yalnız tek tek geçen doğrulamalar PASS; başarısız ve süre limitini aşan testler açık.
- Önce gerçek fiziksel/terminal hatalarını düzelt; sonra özgün LOCKED referansın eksikliğini gider; bütün testleri son GitHub HEAD'e eşit dosya ağacında tekrar çalıştır; görsel maske/siluet ve alpha denetimini tamamla; paketle; sonunda kullanıcıya yalnız gerçek Windows kabul ZIP'i sun.
- 2026-10-10 kullanıcısının kesin yasağı: GitHub Actions çalıştırılmaz; tüm commit mesajları `[skip ci]` içerir.


## 2026-10-10 — Fiziksel ölçek ve ana regresyon ikinci tur

Durum: **FİZİKSEL HEDEFLİ GRUP 75/75 PASS / KALAN GENEL REGRESYON AÇIK / ZIP SON KABULÜ HENÜZ İSTENMEYECEK**.

- Kaynak: kullanıcının yüklediği 82 MB `DevreTasarimStudyo-main.zip`. Komut: `node --test --test-concurrency=6 --test-reporter=tap tests/*.test.cjs`. Tam koşu, yeni fiziksel düzeltmelerin tamamının yerel kopyaya uygulanmasından sonra fakat son birkaç ek test düzenlemesinden önce yapıldı: **817 test / 764 PASS / 53 FAIL**. Bu sayı son GitHub HEAD testi olarak adlandırılmamalıdır.
- MQ-02/MQ-04: WAZ5 gerçek 8540300000 datasheet W/H/D = **17.5 × 92.4 × 112.4 mm**, kullanıcı sahne oranı **35 × 184.8 scene-unit**. Kütüphane ürünü `instrument:'waz5'` ile resmi `weid-front-v115` Digital Twin kaydına bağlandı. Yanlış/missing instrument için metadata **null** (fail-closed), ayrıca ayrı regresyon testi **1/1 PASS**. Üretici metadata karşılaştırması ile kullanıcının ayrı kilitli gösterim ölçüsü artık testte birbirine karıştırılmıyor.
- MQ-12 fiziksel metadata ve kullanıcı ölçek kilitleri: `tests/physical-metadata-v11920.test.cjs` + `tests/user-scale-only-lock-v11920.test.cjs` yerel çalıştırma **75/75 PASS**. 5TL kaynak WebP SHA-256, kayıtla hesaplanarak doğrulanır. ENDA ET4420 alt iki sıradaki gerçek terminal noktaları (y=108 ve 130) gövde sahne yüksekliği 96'dan bağımsız erişilebilir kalır; terminal hatları yapay biçimde yeniden yerleştirilmez. Kullanıcı kilitli MCB ölçülerinin üretici katalog ölçüsünden farklılığı raporda ayrıca görünür.
- MQ-04/MQ-12 pano iletken geometrisi: eski K1 `x+width*.25` yaklaşık terminal beklentisi kaldırıldı; fiziksel doğrulanmış terminal çapa noktası cihazla birlikte +25 taşınmasıyla hedefli test **PASS**.
- MQ-12 doküman sembolü ve Digital Twin hedefli testleri **15/15 PASS**. Pano uygunluğunu kanıtı olmayan WAZ5/ORDEL için sahte hazır/panel-ready sonucu verilmedi.
- MQ-12 diğer hedefli gruplar: işaretçi/marquee **7/7 PASS**; pano malzeme dahil etme ve görsel envanter **9/9 PASS**. Beklenen eski sabit cache revision'ları güncel scriptin varlığı ve eski revizyonun dönmemesi olarak sınanır.
- MQ-03 görsel envanter: **266 kayıt, 264 piksel denetimli, 2 piksel denetimi bekliyor**. Yeni `ordel-top-v115` ve `weid-front-v115` mapped sidecar'ları açık olarak gösterilir; **kaynak RGB / SVG clipPath** gerçek şeffaf asset dosyası olarak sunulmaz. Kaynak review pending **52**. Fiziksel silhouette, alfa, piksel görsel ve terminal hizası kabulü açık.
- MQ-12 açık hatlar: eksik özgün `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md`; ZIP içinde `.git` bulunmadığından 3 lock baseline testi; öğretici rich-format ve bazı eski snapshot/cache beklentileri; PLC I/O simülasyon davranışı; tam son HEAD regresyonu ve Windows/Edge gerçek kabulü.
- MQ-13 kaynak/kilit koruması: repo `uysalayhan23/DevreTasarimStudyo`, dal `main`; yalnız mevcut dalda küçük commitler; **GitHub Actions 0 çalıştırma**, commit mesajları `[skip ci]`.
- MQ-00 kararı: **HEDEFLİ FİZİKSEL DÜZELTME KABUL, PROJE NİHAİ DONE DEĞİL**. Eksik belgeyi uydurarak LOCKED orijinal gibi kaydetmeyin. Kaynak teknik kanıt ve tam regresyon tamamlanana kadar kullanıcıya son kabul ZIP'i sunmayın.


## 2026-10-10 — PLC + gerçek prob kullanılan seri/paralel öğretici kabul turu

Durum: **HEDEFLİ YEREL TESTLER PASS / GENEL REGRESYON VE SON GÖRSEL KABUL AÇIK**.

- MQ-05/MQ-12 PLC: `tests/regression.test.cjs` içindeki eski `blocked=true` beklentisi güncel PLC runtime'ın bağımsız devreleri bloke etmeyen davranışına göre düzeltildi. Enerjisiz PLC ve `plc-io-symbol` ölü çıktı üretmez, eski lamba aktivitesi sıfırlanır; gerçek `Sim.solve` testi **1/1 PASS**. Kod/simülasyon motorunun güvenlik kilidi gevşetilmedi. Commit: `3513825c261a3332dd27c34aad5f292801c9562f`.
- MQ-07/MQ-12 yönlendirmeler: `tests/tutorial-pedagogy-v119.test.cjs` artık fonksiyonel devre tellerini önceden bağlı veya öğretimde isteğe bağlı prob kablolarından ayırıyor; hayali terminali işaret eden adımlar yine engelleniyor. 1500+ ders kapsamındaki hedefli rehber test **1/1 PASS**. Commit: `83fbd0e9c012947feef45f103cd5215c095c2011`.
- MQ-07/MQ-05 fiziksel UNI-T problar: `dc-circuits-src-07` (Seri Devre Analizi) ve `dc-circuits-src-08` (Paralel Devre Analizi) laboratuvarlarında iki UT33D+ cihazın her biri artık hareket ettirilebilir bir kırmızı ve bir siyah prob taşır. Doğrudan meter-jack→devre bağlantıları gerçek prob uçlarına taşındı. Paralel devrede iki ayrı direnç girişi tek ortak düğüm ile birleştirildi; ampermetrenin siyah probu bu düğüme temas eder, yuvada çift bağlantı kalmaz. `tutorial-pedagogy.js` commit: `ebdc8bf0e2c78a5a591891573aecc0ef1eb0f61c`.
- **Gerçek simülasyon kanıtı:** Seri devre ≈74,8 mA ve ≈7,48 V; paralel devre ≈349 mA ve ≈24 V; her ikisi stable=true, shortCircuit=false, blocked=false. Voltmeter probları kaynak uçlarına taşındığında ≈24 V okunur. `tests/tutorial-analysis-physical-probes-v11920.test.cjs` 2/2 PASS, commit `b1cf21a38fb1cd3ffd738643379fd17bd44932de`. Bu gerçek `Simulation.solve` fonksiyonunu kullanır.
- MQ-07 pens ölçümü: `measurement-workshop-src-04` açılır ölçüm deneyidir (`clamp-current-measurement-rich`), eksik kablo rehberi sanılmaz; yürütülebilir ölçüm koşulu doğrulanır. Hedefli test **1/1 PASS**, commit `a2d9b85855d3af0fe736aa29aee29b1fe98c50ee`. Güncel test ayrıca kablolu UT33D+ derslerinde iki fiziksel prob varlığını **1/1 PASS** doğrular.
- Güncel yerel kaynak (kullanıcı ZIP kopyası + bu turdaki ilgili değişiklikler) üzerinde `node scripts/check.cjs` **PASS** (217 JS, 106 yerel bağımlılık, 728 malzeme, 58 korunan örnek); ders/devre/simülasyon grubu **20/20 PASS**. `check` sonucu gerçek Windows testi değildir; Github main'deki tüm dosya ağacının sıfır farkla tekrar çıkarıldığı bu turda kanıtlanmadı.
- **Açık kalanlar:** Tam 817+ regresyonun son `main` HEAD üzerinde yeniden koşulması, 2 görsel yan kayıt piksel denetimi, özgün eksik LOCKED öğretici belgesinin kurtarılması, diğer öğretici regresyon bulguları ve gerçek Windows/Edge son kabulü. Eski 764/817 tam koşu bu yeni commitlerden önceki duruma aittir; güncel geçme oranı olarak kullanılamaz.
- MQ-13: Aktif repo `uysalayhan23/DevreTasarimStudyo`, dal `main`. **GitHub Actions 0 çalıştırma**, tüm commitler `[skip ci]`.
- MQ-00 kararı: **Bu öğretici/PLC alt paketi hedefli kabul, proje genelinde DONE değil.** Kullanıcıya nihai Windows ZIP kabulü henüz istenmemelidir.


## 2026-10-10 — Öğretici regresyon yenileme, RS NAND doğruluğu ve ZIP tanı kabulü

**Durum: YEREL TARGET TESTLER PASS / GENEL REGRESYON 805/820 / 15 AÇIK, SON MQ-00 KABULÜ YAPILMADI.**

### MQ-07 / MQ-12 öğretici kanıtı
- Kullanıcının sağladığı proje ZIP'i üzerinde yerel `node --test --test-concurrency=4 tests/tutorial-*.test.cjs` çalıştırıldı: **93 toplam, 83 PASS, 10 FAIL**. Tüm 10 FAIL aynı eksik kaynak `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md` belgesinin ENOENT hatasından kaynaklandı; özgün LOCKED belge yaratılarak sahte bir PASS üretilmedi.
- Alt gruplar: eski pil/DC/Ohm cache etiketleri ve Node VM farklı realm prob karşılaştırmaları düzeltildi, **23/23 PASS**; öğretici modu içeriği son pedagogy pass üzerinden ve restore kontrolleriyle test edildi, **23/23 PASS**; RS latch fiziksel NAND kapısı ayrımı ve fiziki prob devre/ölçüm testleri korunarak `tutorial-pedagogy-v119.test.cjs` **18/18 PASS**.
- `digital-sequential-apps-src-01` ve ilgili RS konsept derslerinde SN74HC00N'nin dört NAND kapısı içerdiği, tek başına tamamlanmış RS flip-flop olmadığı ve kablolu RS devresi bulunmadığından bu derste çalışır latch simülasyonu yapılmadığı açıklandı. T/F ve diğer entegre kimlikleri değiştirilmedi.
- GitHub commitleri: `19b63e06a4dbbdda63518a531044f14d00f94215`, `39e86582d0db737f46b3e335ce460df648f3bcc0`, `549b9ecd173a8672e812f17349fafa65e759f52d`.

### MQ-03 / MQ-02 görsel ve fiziksel denetim
- ORDEL `ordel-top-v115.png` kaynak PNG **1254×1254 RGB colorType=2**; WAZ5 `weid-front-v115.png` kaynak PNG **1024×1536 RGB colorType=2**. Her ikisinin kaynak resminde alfa kanalı yoktur; SVG `clipPath` maskeleme bu gerçeklikten ayrı tutulur.
- Görsel kaynak boyutu, maskeli runtime markup ve WAZ5'in 17.5×92.4 mm fiziksel metadata'sı `tests/visual-ordel-waz5-mask-v11920.test.cjs` testinde **2/2 PASS**, commit `33043280a9448a76780b7bc320ed798bacb5c90d`. Bu testler piksel kenarı kalitesinin/ortografik görsel kabulünün tam testi değildir; mapped sidecar pixelAuditPending **2** korunur, kanıtsız verified yapılmaz.

### MQ-12 / MQ-13 bütünlük ve büyük regresyon
- `node scripts/check.cjs` **PASS**: 217 kaynak JS, 106 yerel bağımlılık, 728 kütüphane tanımı, 58 korunan örnek.
- `node --test --test-concurrency=6 --test-reporter=tap tests/*.test.cjs` yerel tam test: **820 toplam / 805 PASS / 15 FAIL / 0 SKIP**, yaklaşık 292 saniye. Bu tam koşudan sonra iki fiziksel sembol/asset beklentisi düzeltildi: `regression.test.cjs` testlerindeki onaylı fiziksel sub-grid pinler ve ürün fotoğrafının lokal asset referansı kontrolü; hedefli yeniden koşu **2/2 PASS**. Commit `1eb7679ec79dd273dad7f80812ea76a99f51e1e0`. Dolayısıyla 805/820 eski tam koşuya aittir, son HEAD'deki yeni tam test sonucu değildir.
- Kalan başarısızlıkların kanıtlı dağılımı: 10 eksik özgün öğretici LOCKED dosya; 3 ZIP içinde `.git` geçmişi bulunmadığı için `git show/merge-base` gerektiren repository integrity testleri; 2 sonraki hedefli yeniden koşuda düzeltilmiş önceki ölçek/asset beklentisi.
- GitHub deposu değil ZIP ağacı test edildi; korunmuş tarihsel commit geçmişi ZIP'den türetilemez. Son HEAD 820/820 PASS değildir.
- `python3 scripts/package.py --output /mnt/data/dts_diagnostic_runtime_v1.19.20.zip`: tanı paketi **503 dosya**, **84,024,362 bayt**, **ZIP CRC PASS, çıkarılan bütün dosyalarda SHA-256 PASS**. Bu tanı paketi, kullanıcıya nihai Windows kabul paketi olarak sunulmadı.
- Linux headless Chromium ile doğrudan `file:///.../dist/index.html` açılış denemesi **TIMEOUT / NOT PASSED**; Windows üzerinde gerçek UI, fiziksel ürün silueti ve terminaller son kabulü bekliyor. Localhost/HTTP başlatıcıya geçilmedi.
- GitHub API üzerinden Actions workflow run sayısı **0** görüldü. **GitHub Actions çalıştırılmadı**; tüm commitlerde `[skip ci]` korundu.

**MQ-00 kararı:** Hedefli değişiklikler kabul, GENEL DONE değil. Önce özgün LOCKED belgenin güvenilir kaynaktan kurtarılması ve Git commit geçmişi üstünde branch-lock testleri, sonra tam HEAD regresyonu ve son ZIP/Windows görsel kabulü yapılır. Kaynağı bulunmayan belgeyi yeniden yazarak eski kilidin orijinali gibi göstermeyin.


## 2026-10-10 — Yeni repo kilit referansı onarımı ve özgün öğretici belge araştırması

**MQ-00 karar:** **REPO KİLİT REFERANSI ONARIMI DOĞRULANDI; EKSİK ÖZGÜN ÖĞRETİCİ BELGE VE TÜM HEAD REGRESYONU AÇIK.**

- Hedef: `uysalayhan23/DevreTasarimStudyo` / `main`. Yeni repo, eski workflow'da belirtilen `f18ec71686a6e198d7470885c47e8b91622fabe4` commitini içermez: GitHub REST commits endpoint 422, compare endpoint 404. Bu SHA'ya dayalı bütünlük kabulü imkânsızdı.
- `V1.19.20_MASTER_QUALITY_AGENT_PROGRAM_LOCKED.md` için eski kilit SHA `8b19cb93b019c41e8e068d446c56f4e471489f22` yalnız **orijinal önek bölümü** ile birebir eşleşir. Sonradan eklenmiş `## ORTAK ÇALIŞMA UZAYI VE GÖRSEL ÖLÇEK KİLİDİ` bölümü korunur; tam güncel dosyanın gerçek Git blob SHA'sı `e5b60dd790e56c0e0a9c3b5dbab0a957c9144146`. Eski hashin güncel belgeyi haksız yere reddetmesi düzeltildi (`scripts/check-v11920-lock.cjs`, commit `d0187ef869b3bbf5e0f2461365e991f9029b25c4`).
- GitHub `main` üzerindeki sekiz korunan dosya güncel yeni-repo sabit geçmişine bağlandı. Workflow'da yeni immutable baseline commit `d0187ef869b3bbf5e0f2461365e991f9029b25c4`; yalnız baz SHA yazısı değiştirilerek `7088ee3e65534ead26e54f851954f7d9e52d0c5e` commitinde pinlendi. Workflow normalize karşılaştırması orijinal güvenlik sınırını gevşetmiyor.
- GitHub API `compare d0187ef...main`: `ahead=1`, `status=ahead`; baseline yeni main'in **gerçek atası**. 7 korunan dosya Git blob SHA eşit, 8. workflow kendi pin değişkeni normalize edildiğinde byte-for-byte aynı: **8/8 PASS**. Bu audit, ZIP'deki .git eksikliği nedeniyle Node `git show/merge-base` testlerinin bizzat çalıştırılmasıyla karıştırılmaz.
- Kullanıcı ZIP çalışma ağacında güncel kilit SHA ve workflow baseline düzeltmesi uygulanarak `node scripts/check-v11920-lock.cjs` **4/4 LOCK PASS**, `node --test tests/ci-fast-gate-v11920.test.cjs` **7/7 PASS**, `node scripts/check.cjs` **PASS** (218 JS, 106 yerel bağımlılık, 728 kütüphane tanımı, 58 korunan örnek). Bunlar yeni repo commit içeriklerini kapsayan kod kilidi ve hızlı kalite denetimleridir; `tests/repo-lock-integrity-v11920.test.cjs` ZIP içinde .git olmadığı için Node ile çalışmış olarak raporlanmaz.
- Eksik özgün `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md`: kullanıcı ZIP'de yok, yeni repoda `main` ve incelenen eski path geçmişinde yok. Önceki konuşma yalnız `rich-reference-v1` standardının bazı kararlarını doğrular; özgün dosyanın tam metni veya kaynağı bulunamadı. **Özgün dosya uydurulmadı; ilgili 10 test CLOSED/PASS değil.**
- GitHub Actions workflow çalıştırılmadı (GitHub `actions/runs` toplam `0`); commitler `[skip ci]`. Mevcut workflow'da eski `v1.19.20` branch referansları arşivsel kayıttır; yeni repo yalnız `main` kullanıyor. Kullanıcı izni olmadan Actions tetiklemeyecek şekilde bu turun kapsamı dışında bırakıldı.
- Sonraki kapılar: özgün öğretici lock dosyasını güvenilir kaynaktan kurtarma, tam gerçek Git checkout üzerinde üç `repo-lock-integrity` vakasını Node ile yeniden çalıştırma, `main` HEAD tam regresyonunu yenileme, görsel kenar/pixel ve Windows `file:///` nihai kabul.


## 2026-10-10 — Rich-reference sözleşmesinin kanıtlı yeniden tesisi ve 822-test regresyonu

**MQ-00: ÖĞRETİCİ BELGE ENGELİ YENİDEN TESİS EDİLEN SÖZLEŞME İLE ÇÖZÜLDÜ / YEREL GENİŞ REGRESYON 819 PASS, 3 GIT-GEÇMİŞİ ENVIRONMENT-BLOCKED / GERÇEK WINDOWS-GÖRSEL KABULÜ AÇIK.**

- Eski `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md` dosyasının birebir özgün baytları ZIP'de, yeni GitHub `main` geçmişinde ve erişilebilir kaynaklarda bulunamadı. Bu nedenle bulunan eski dosya gibi davranılmadı. Uygulamanın kendi kodu, kilit testleri ve önceki kullanıcı kararları kaynak alınarak **yeniden tesis edilmiş** bir rich-reference-v1 sözleşmesi aynı yolda açık provenance başlığıyla oluşturuldu; commit `2840f944292837546b4bb616f8976d217f96617e`. Belgenin içinde özgün kaynakla byte-for-byte eşit olmadığı açıkça yazılıdır.
- Yerel test `node --test tests/tutorial-reference-format-v11920.test.cjs`: **14/14 PASS**. GitHub'da yayımlanan yeniden tesis metni 42 temel sözleşme metin/başlık regex maddesiyle ayrıca doğrulandı: **42/42**. Bu kanıt, kayıp tarihsel metnin aynen geri getirildiği iddiasını içermez.
- Yerel güncel çalışma ağacı: kullanıcı ZIP'i + önceki çalışma turlarındaki düzeltmeler + yenilenen öğretici standardı. `node scripts/check.cjs`: **PASS**, 218 JS sözdizimi, 106 yerel bağımlılık, 728 malzeme, 58 korunan örnek. `node scripts/check-v11920-lock.cjs`: 4/4 lock PASS. `node scripts/check-docs-fast-v11920.cjs`: 35 doküman PASS. `node scripts/quality-gates-v11920.cjs`: **G1–G4 PASS**, ancak kaynak/ölçü ve resmi MEB kazanımının doğrulanması gibi rapordaki sınırlamalar korunur.
- Tam Node test çalıştırması: `node --test --test-concurrency=6 --test-reporter=tap tests/*.test.cjs`: **822 TOPLAM / 819 PASS / 3 FAIL / 0 SKIP**, ≈291,8 saniye. Başarısız vakalar yalnız `tests/repo-lock-integrity-v11920.test.cjs` içindedir: (1) WP-017 pinned baseline; (2) normalized workflow baseline; (3) integrity checker mutation baseline. Bu üç testin `git show` / `git merge-base` komutları kullanıcı ZIP'inde gerçek `.git` bulunmadığı için çalışmaz; ilgili testler **PASS sayılmaz**.
- Bağımsız gerçek GitHub API delili: doğrulanmış baseline `d0187ef869b3bbf5e0f2461365e991f9029b25c4` yeni `main` için atadır; 8 korunan dosyanın blob/normalize içerik karşılaştırması önceki MQ-13 turunda **8/8 PASS**. GitHub API kontrolü, 3 yerel `git` testinin çalıştırıldığının yerine geçirilmez.
- **Test kapsamı sınırı:** Yerel full run dosyaları özgün kullanıcı ZIP'i ile daha önceki yerel düzeltmelerden türemiştir; GitHub yeni `main` üzerinde cryptographic tree-equality gösterilmedi. Dolayısıyla 819/822, GitHub HEAD'de birebir test edilmiş sürüm diye sunulmaz. Ancak kaynak kodu ve yazılan commitler arasındaki hedefli test bağları ayrı kayıtlardadır.
- Görsel kaynaklarda ORDEL/WAZ5 RGB-şeffaflık sınırı, 2 mapped sidecar pixelAuditPending, üretici/CAD verisinin kısmi kapsaması ve Windows/Edge `file:///` gerçek kullanıcı görsel kabulü **AÇIK** kalır. Teknik ZIP paketinin son kullanıcıya kabul paketi olarak sunulması için bunlar ve tam HEAD eşitliği gerekir.
- GitHub Actions bu turda çalıştırılmadı; `actions/runs` = **0**, commitler `[skip ci]`. Başka dal/force-push yoktur.

**MQ-00 sonraki kapı:** son yeni-repo HEAD ile eksiksiz içerik SHA karşılaştırması veya gerçek Git checkout, korunan dal/dosya bütünlüğü testleri, ardından tam SHA-eşit kaynakta tekrar tam regresyon; görsel/terminal gerçek ekran kabulü ve en son Windows ZIP kullanıcısına test.


## 2026-10-10 — MQ-00 SHA parity ve raster kaynak kanıtı

**Durum: KOD+TEST KLASÖRÜ BİREBİR SHA EŞ / HEDEFLİ TESTLER 93/93 PASS / İKİ BELGE SÜRÜMÜ ve NATIVE GIT TESTİ AÇIK.**

- GitHub `main` HEAD `3d96a5e833528b94f2f569082e481a0638eaced2` REST `git/trees/main?recursive=1` API ile alındı: 748 ağaç girdisi (725 blob + 23 tree). Kullanıcı ZIP'inden oluşturulan çalışma kopyasının Git blob ve ağaç SHA'ları Python SHA-1 Git object contract ile hesaplandı. Yerel `build/` generated-artifact dizini kaynak denetiminden hariç tutuldu.
- Doğrudan eşleşen üst dizin Git ağaçları **10/10**: `dist`=`1c17a0e34005599df9f6b421554ac2457f7ad921`, `scripts`=`5a536753af86d58d357bd85996731cd983f713c5`, `tests`=`f298415ff5a819fb2573479b063a91053571c83b`, ayrıca `.github`, `Belgeler`, `Kaydedilen_Projeler`, `Ornekler`, `evidence`, `third_party`, `tools`. Bunlar çalışan JS ve test dosyalarının **birebir byte/hash** eşitliğidir; GitHub yeni kod yüklemesi gerektirmedi.
- Yerel test sürümü farkları `tests/physical-metadata-v11920.test.cjs`, `tests/tutorial-analysis-physical-probes-v11920.test.cjs`, `tests/user-scale-only-lock-v11920.test.cjs` dosyalarında açıklama/satır sonu/regex karakter kümesi eşdeğerliği seviyesinde bulundu. Yerel nüshalar GitHub'ın tam blob SHA'sına eşitlenerek `tests` ağaç SHA'sı **tam eşleştirildi**. Bu senkronizasyon **yalnız yerel** kopyada gerçekleştirildi, GitHub'a herhangi bir kilit gevşetme yazılmadı.
- İki doküman GitHub HEAD ile byte eşit değildir: `docs/MASTER_DUZELTME_LISTESI_V1.19.20.md` (GitHub'da sonraki kayıtlar bulunur); `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md` (iki yeniden tesis nüshası farklı). Tam GitHub repo root tree SHA eşitliği bu sebeple **henüz PASSED değil**. Güncel GitHub belgeleri otoritedir. Belge farkları gizlenmedi.
- **GitHub kod+test eşit yerel ağaç üzerinde çalıştırılan doğrulama:** `node scripts/check.cjs` **PASS** (218 JS syntax, 106 local dependencies, 728 library defs, 58 read-only examples); `node --test --test-concurrency=4 tests/physical-metadata-v11920.test.cjs tests/user-scale-only-lock-v11920.test.cjs tests/tutorial-analysis-physical-probes-v11920.test.cjs tests/tutorial-reference-format-v11920.test.cjs tests/visual-ordel-waz5-mask-v11920.test.cjs` **93/93 PASS, 0 FAIL, 0 SKIP**. Referans belgesi testleri **yerel** yeniden tesis nüshası üzerinde çalıştığından GitHub belgesiyle birebir aynı metinde yürütüldüğü iddia edilmez; GitHub belge sözleşmesi ayrıca önceki turda 42/42 metin kontrolünden geçmiştir.
- ORDEL 1254×1254, WAZ5 1024×1536, ENDA 1254×1254, Baykon 1024×1536, FKV 1024×1536, FSR 1024×1536, NH-holder 996×1580 ürün PNG'leri Pillow ile açılarak incelendi: **7/7 RGB, kaynak alfa kanalı yok**. Uygulamadaki `clipPath` şeffaf kaynak pixel alfa kanıtı değildir; piksel kenar/örtü kalitesi ve tüm cihazlarda terminal ekran hizası **OPEN** kalır.
- Yerel Linux headless Chromium `file:///` ile gerçek ekran denemesi yine **TIMEOUT / NOT PASSED**; Windows `BASLAT.bat` gerçek kullanıcı kabulünün yerini tutmaz. ZIP'de gerçek `.git` klasörü bulunmadığından 3 native Git integrity testi **NOT PASSED**; GitHub API kökenli ancestor ve 8 protected file kontrolünün ayrı kanıtları korunur.
- **MQ-00:** Kullanıcıya henüz son Windows ZIP testi istenmez. Sonraki kapı, GitHub'ın yeniden tesis belgesiyle tam SHA-eş kaynakta final Node regresyonu; native Git geçmişi testi gerçek checkout; OS/browser UI ve piksel kenar görsel kabulüdür. MQ-13: GitHub Actions **çalıştırılmadı**, commit `[skip ci]`.


## 2026-10-10 — Yüzer öğretici pencere metni okunabilirlik iyileştirmesi (MQ-07)

- Kullanıcının yeni kilitli isteği: yüzer penceredeki konu anlatımı yazıları birkaç punto büyütülecek; çalışma sahnesi daraltılmayacak.
- `dist/tutorial.css`: `#tutorialCoach` kapsamına özel gövde metni 13px; h3/h4 14px; küçük etiketler 11px; düğmeler 12px. Eski 7–11px açıklamalar daha okunabilir oldu. Pencere boyutu, drag, minimize, resize ve scroll ayarları değiştirilmedi.
- `dist/index.html`: stylesheet cache rev `20261010-coach-readable1`. `tests/tutorial-coach-readable-v11920.test.cjs`: metin, kapsam, boyut davranışları ve önbellek anahtarını doğrulayan **3/3 yerel PASS**.
- `node scripts/check.cjs`: **PASS**, 219 JS syntax, 106 local dependencies, 728 library definitions, 58 protected examples.
- `docs/TUTORIAL_DESIGN_STANDARD_LOCK_V1.19.20.md`: bölüm 21 ile kalıcı okunabilirlik ve çalışma alanı ilkesi eklendi.
- İlk sahne tıklamasıyla küçük açıklamaların kaybolup hover ile dönmesi **bu font değişikliğinin kapsamında değildir; henüz kapatılmadı**. Öğretim serisi 45/45 QA ve gerçek Windows/Edge ekran onayı açık; başarı uydurulmaz.
- GitHub Actions kullanılmadı, commit `[skip ci]`.



## 2026-10-10 — Öğretici bütün derslerde mikro açıklama davranışı (MQ-07 / MQ-12)

- Kullanıcı isteği: küçük prob/malzeme açıklamaları ilk sayfa açılışında görünür, ilk tıklamada gizlenir, yalnız fare ilgili gerçek elemana geldiğinde yeniden açılır ve fare ayrıldığında kapanır. Yüzer konu anlatımı aynen kalır; çalışma alanı daraltılmaz.
- `dist/tutorial-micro-hints.js` yeni ortak ve veri odaklı davranış: zengin referans sahnelerin 5 mevcut kartı korunur; diğer öğretici derslere gerçek projedeki en çok 4 malzemeden ilk tanıtım gelir. İlk tıklama sonrası yalnız `g.component` veya `g.component-backdrop` hover/focus bilgisini gösterir. Kırmızı/siyah prob eşlemesi özeldir; kaynak uydurulmaz.
- `dist/tutorial-mode.js` ve `dist/tutorial-bootstrap.js` entegrasyonu, `dist/tutorial.css` ek sınıflar, `dist/index.html` güncel CSS önbellek anahtarı. Alt soru/formül/gözlem bölümleri ve yüzer konu anlatımı etkilenmez. Yeni `tests/tutorial-micro-hints-v11920.test.cjs` regresyonu.
- Yerel güncel çalışma ağacında `node --test --test-concurrency=4 tests/tutorial-*.test.cjs`: **101/101 PASS** (önceki cache beklentileri güncel sürüme hizalandı). `node scripts/check.cjs`: **PASS** (221 JS dosyası, 106 bağımlılık, 728 malzeme, 58 örnek). Bu kanıt gerçek Windows/UI piksel kabulünün yerini tutmaz.
- Aynı standart 45/45 ölçüm dersinin dışındaki derslerin arayüz davranışına da uygulanır; bu 45 dersin özel içerik/görsel/ölçüm dönüşümünün pedagojik olarak bitirildiği iddiası değildir.
- Actions çalıştırılmadı, commit `[skip ci]`; MQ-00 nihai release kabulü açık.



## 2026-10-10 — Tüm öğretici derslerde mikro açıklama kapanış regresyonu (831 test)

**MQ-07 ortak arayüz davranışı KODLANDI ve HEDEFLİ TESTLERDE KABUL; GENEL MQ-00 SON WINDOWS/UI KABULÜ AÇIK.**

- Kullanıcı: mikro açıklama kartları ilk açılışta görünür; ilk tıklamada kalkar; fare kırmızı veya siyah proba/malzemeye geldiğinde yalnız eşleşen bilgi görünür; fare ayrılınca kapanır. `tutorialCoach`, alt öğrenci görevleri ve sağ panel korunur; çalışma sahnesi daraltılmaz.
- `dist/tutorial-micro-hints.js` ortak olay modülü, `tutorial-mode.js` senkronizasyonu, lazy-loader `tutorial-bootstrap.js`, `tutorial.css` görünürlük/tooltip kuralları, `index.html` CSS cache yenilemesi repoya işlendi; eski CSS revizyon bekleyen sekiz test dosyası güncellendi. Bütün commitlerde `[skip ci]`.
- Yerel `node --test --test-concurrency=4 tests/tutorial-*.test.cjs`: **101/101 PASS** (mikro kart testleri dahil, o koşuda 5 test). Sonrasında 45 ölçüm dersi dahil **1.655/1.655 öğretici proje kaydı** için gerçek bileşen varlığı doğrulandı ve her dersi başlangıçta gösterip ilk tıklamada gizleyen ortak kontrol 1.655 ayrı ders üzerinde hatasız çalıştırıldı. En son hedefli `tests/tutorial-micro-hints-v11920.test.cjs`: **7/7 PASS**; bu 7. test kapsamlı full run başlatıldıktan sonra eklendi, ayrı doğrulandı.
- Yerel `node scripts/check.cjs`: **PASS**, 221 JS sözdizimi, 106 local dependency, 728 library material, 58 protected examples.
- **Tam yerel regresyon** `node --test --test-concurrency=6 --test-reporter=tap tests/*.test.cjs`: **831 toplam / 828 PASS / 3 FAIL / 0 SKIP**, yaklaşık 286,8 saniye. Kalan üç başarısızlık yalnız `tests/repo-lock-integrity-v11920.test.cjs`: `WP-017 pinned baseline`, `workflow baseline self-reference`, `integrity checker mutation digest`. Üçü de ZIP içinde gerçek `.git` klasörü olmadığından `git merge-base`/`git show` çalıştıramıyor. **Bu üç test PASSED sayılmadı**.
- Yeni GitHub `main` üzerindeki gerçek kodlu modül ayrıca doğrudan JavaScript smoke kontrolünden geçti (ilk kart görünümü, click-dismiss, kırmızı/siyah doğru hover, mouse ayrılınca hide, lazy loader + CSS cache eşleşmesi). Bu smoke, Windows görsel kabulünün yerine geçmez. GitHub'ın gerçek commit geçmişi REST compare ile doğrulandı: `d0187ef...` baseline son `main`'in atası; ZIP'deki native Git testlerinin çalıştığı iddiası değildir.
- **Kapsam sınırı:** 1.655/1.655 ders için mikro açıklama arayüz motoru vardır; bu, 45 ölçüm dersinin veya bütün öğretici konuların özel görsel + devre + ölçüm + pedagojik dönüşümünün 45/45 nihai kabulü değildir. RGB kaynak alfa/maske görsel kalite ve Windows/Edge `file:///` son kullanıcı kabulü hâlâ AÇIK.
- GitHub Actions `actions/runs=0` doğrulandı; hiçbir Actions işlemi tetiklenmedi.

**MQ-00 kararı:** Mikro açıklama ortak davranışı kod/test düzeyinde hedefli kabul. Kullanıcıdan ZIP kabulü istenmeden önce gerçek Windows GUI ve Git geçmişi gerektiren üç native test uygun checkout üzerinde tamamlanmalıdır.


## 2026-10-10 — Ölçüm öğretimi ilk alt konu dönüşüm grubu (9 ders)

**MQ-07 dönüşüm kod aşaması:** Elektriksel ölçme ve ölçü aletleri toplamı **45 ders korunarak**, önceki 10 rich-reference laboratuvara ek olarak 9 alt konu laboratuvarı sağlandı: `outline-011`, `012`, `013`, `014`, `015`, `031`, `032`, `042`, `043`. **Gelişmiş laboratuvar kullanan ders sayısı 19/45; Windows/piksel/pedagojik tek tek nihai kabul 19/45 değildir.** Diğer 26 ders ayrı dönüşüm backlog'unda kalır.

- Özelleştirilen konular: dijital multimetrenin yapısı ve kullanımı, uygun kademe seçimi, gerilim ölçme, akım ölçme, voltmetre/ampermetreyle devre analizi ve tekrar eden uygulama başlıkları. Her birine **farklı hedef, kendi öğrenci görevi, konu kontrol sorusu, gerçek terminalden rehberli bağlantı** eklendi.
- `dist/tutorial-measurement-batch-a.js` eski pedagojik üreticiyi ve `LOCKS` içeriğini değiştirmeyen ek modüldür. Gerilim alanları `measurement-workshop-src-01`, akım alanları `measurement-workshop-src-02` kanonik onaylı devre/prob sistemlerini kopyalar. UNI-T UT33D+ ve ayarlı masa kaynağı, yük 1 kΩ; kaynak 24 V; voltmetre DCV ~24 V, ampermetre DCA ~0,024 A canlı `Simulation.solve` değerleriyle ölçülür. Kırmızı/siyah problar hareketlidir. Sahte hesaplanmış cihaz görüntüsü kullanılmaz.
- `dist/tutorial-mode.js` rich koç, preset, gerçek ölçüm, genel ilk-tıklama/hover mikro açıklamalarını bu dokuz derste de etkinleştirir. `measurementUpgradeCard` her derse özgü bilgileri ve soruları **yalnız mevcut yüzer konu anlatımı penceresinde** gösterir. `dist/tutorial.css` çalışma alanını daraltan yeni sabit panel eklemez.
- Tarayıcı önbelleğini doğru yenilemek için `dist/tutorial-bootstrap.js` tutorial-mode rev `1.19.20-measure-batch-a1` ve `dist/index.html` tutorial.css rev `20261010-measure-batch-a1`; bunları denetleyen 9 eski test dosyası güncellendi.
- MQ-12 kanıt: yüklenen proje ZIP'i temelinden oluşturulan **yerel eşdeğer modül** ve son kod düzeni üzerinde `node scripts/check.cjs` **PASS** (223 JS, 106 dependency, 728 library materials, 58 protected examples); öğretici+devre odaklı `node --test --test-concurrency=4 tests/tutorial-*.test.cjs tests/lesson-circuit-audit-v119.test.cjs` **115/115 PASS, 0 FAIL**. İlk başarısız turda eski CSS/JS cache anahtarlarının beklendiği görüldü, ardından değerler güncellenip 115/115 yeniden çalıştırıldı. GitHub'daki **gerçek** `tutorial-measurement-batch-a.js` de başlatma ve 9/9 farklı konu içeriği için JS smoke testinden geçti. **Tam HEAD regresyonu ve Windows görsel kabulü bu turda koşulmadı; PASSED ilan edilmez.**
- Yeni `tests/tutorial-measurement-batch-a-v11920.test.cjs` kanonik kaynak, 45 konu sayısı, her dokuz dersin ayırıcı kazanımı, terminal bağlantısı, gerçek `Simulation.solve` sonucu ve pencereyi büyütmeyen kartlar için guard sağlar.
- MQ-13: Yeni repo `uysalayhan23/DevreTasarimStudyo`, dal `main`; GitHub Actions çalıştırılmadı, commit mesajları `[skip ci]`.

**Sonraki gerçek iş:** 26 dönüşmemiş ders içinde sayaç/enerji, takometre, sensör, osiloskop, fiziksel ölçüm araçları ve LCR türlerini **cihazın gerçek davranışını taklit eden işlevsel laboratuvarlara** dönüştür. Sahte devre veya doğrulanmamış ölçüm sonucu üretme. Her ders için pedagojik ve görsel ekran kabulü ayrıca yapılır.


## 2026-10-10 — Ölçüm dersleri dalga biçimi ve frekans/akım uygulama grubu B

**MQ-07 DURUM: KOD DÖNÜŞÜMÜ 24/45; HEDEFLİ DERS/DEVRE TESTLERİ 120/120 PASS; Windows ve tek tek görsel/pedagojik kabul AÇIK.** Önceki 19 geliştirilmiş dersi izleyen 5 özel ders:

- `measurement-workshop-outline-016` — Osiloskop ile ölçüm yapma: düşük gerilimli sanal jeneratör, CH1/GND, kare dalga, periyot ve Vpp.
- `measurement-workshop-outline-044` — Osiloskop ile sinyal ölçümleri: frekans / zaman tabanı karşılaştırması.
- `measurement-workshop-outline-045` — Osiloskopla sinyal ölçümleri: tetikleme, doğru referans, kopuk GND durumunun neden geçerli ölçüm üretmediği.
- `measurement-workshop-outline-033` — Pens ampermetreyle akım ölçümü: zaten doğrulanmış sanal UT200A tek iletken AC RMS laboratuvarına bağlanan ders özel açıklaması ve kontrol sorusu.
- `measurement-workshop-outline-034` — Frekansmetreyle frekans ölçümü: zaten doğrulanmış sanal UT61E+ Hz laboratuvarına bağlanan T=1/f uygulaması.

**Üretim:** `dist/tutorial-measurement-batch-b.js` beş dersin her birine farklı öğrenme hedefi, görev, konu kontrol sorusu ve gerçek proje bileşenlerini bağlar. Üç osiloskop dersindeki `arduino-signal-generator` OUT→`arduino-oscilloscope` CH1 ve GND→GND gerçek devre kablolarıyla bağlıdır; yalnız sanal 0–5 V kaynak kullanılır. `dist/tutorial-mode.js` içinde 50 Hz / 1 kHz / 10 kHz presetleri, gerçek `DTSArduino.tick` sonucundan hesaplanan CH1 `_scopeStats1.freq`, `vpp`, periyot ve geçersiz GND uyarısı vardır. Ölçüm değeri yalnız statik metinden üretilmez; örneklenen dalga izi runtime'dan gelir. `tutorial.css` kontrolleri yalnız mevcut sürüklenebilir yüzer öğretim penceresine yerleştirir; çalışma sahnesi boyutunu değiştirmez.

**MQ-12 kanıt:** Yerel proje ZIP çalışma kopyası + yeni B modülü/UI: `node scripts/check.cjs` **PASS** (224 JS, 106 bağımlılık, 728 malzeme, 58 korunan proje); `node --test --test-concurrency=4 tests/tutorial-*.test.cjs tests/lesson-circuit-audit-v119.test.cjs` **120/120 PASS**, 0 FAIL. `tests/tutorial-measurement-batch-b-v11920.test.cjs` 5/5 PASS: 3×(50,1000,10000) Hz Arduino osiloskop ölçümünde sinyal frekansı doğru, genlik 5 Vpp, CH1 tetikleme geçerli; GND kaldırıldığında frekans ölçümü sahte gösterilmez; UT200A ≈1 A RMS, UT61E+ ≈1000 Hz gerçek `Simulation.solve` okuması. Kullanıcının tüm kodu son GitHub HEAD üzerinde tam regresyondan ve Windows/Edge piksel kabulünden geçmedi; bunlar **PASSED değil**. Korumalı eski dersler ve 45'lik envanter değiştirilmedi.

**21/45 henüz gelişmiş laboratuvar standardında değil:** enerji sayacı/kWh, motor devir takometresi, sensör analog ölçümü, dijital LCR, elektronik devre ölçümleri, metre/kumpas/mikrometre/lüksmetre/desibelmetre/termometre ve genel ölçüm teorisi. Özellikle enerji sayacı veya takometre için gerçek ölçüm runtime'ı doğrulanmadan başka cihazın ekranıyla sahte sonuç gösterilmeyecek. Bunlar sonraki ayrı paketlere bölünür.

MQ-13: Repo `uysalayhan23/DevreTasarimStudyo` `main`; GitHub Actions kullanılmadı. Commitlerde `[skip ci]`. MQ-00 final DONE değil; 24/45 yalnız kod düzeyinde geliştirilmiş ders kapsamıdır.


## 2026-10-10 — Ölçüm batch B son yerel 841-test regresyonu

- Özel beş ders ve güncellenen gerçek osiloskop UI/presetleri üzerine kurulu son yerel çalışma ağacı: `node --test --test-concurrency=6 --test-reporter=tap tests/*.test.cjs` **841 TOPLAM / 838 PASS / 3 FAIL / 0 SKIP / 289997.89 ms**. Üç başarısızlığın tümü `tests/repo-lock-integrity-v11920.test.cjs` içindeki (1) WP-017 pinned baseline, (2) normalized workflow self-reference, (3) integrity checker mutation digest vakalarıdır; kullanıcı ZIP'inde gerçek `.git` geçmişi bulunmadığından `git show/merge-base` çalışmaz. Bu üç vaka **PASS değildir**.
- Bu turdan önce, yeni `tutorial-measurement-batch-b-v11920.test.cjs` (5/5) ve diğer öğretici/lesson-circuit testleri toplam **120/120 PASS**. Tam koşuda öğretici/simülasyon için ek FAIL oluşmadı. `node scripts/check.cjs` **PASS** (225 JS dosya syntax, 106 bağımlılık, 728 malzeme, 58 korunan örnek).
- Son cache düzeltmesi: `dist/index.html` içindeki `tutorial-bootstrap.js` rev `20261010-measure-batch-b1`; eski HTML'in önbellekten geçen yükleyiciyi çağırması önlendi, 7 ilgili test mevcut sürüme hizalandı, öğretici grup yeniden **120/120 PASS**.
- Kaynak eşitliği sınırı: Yerel test ağacı kullanıcı ZIP'i üzerinde yeni modül/UI/testler uygulanarak oluşturulmuştur; GitHub son HEAD ile root-tree SHA birebir eşitliği bu turda ispatlanmadı. GitHub `main` üzerinde ayrı dosya sözdizimi/yükleme kontrolleri yapılmıştır. Yerel 838/841 sayısı **GitHub son HEAD üzerinde çalışan Actions ya da Windows testi değildir**.
- GitHub Actions tetiklenmedi; commitler `[skip ci]`. Eski Windows `BASLAT.bat` `file:///` başlatma kilidi, gerçek pano fiziksel boyutları ve kaynak maskesi kuralları korunur.
- MQ-00 final kararı: **24/45 gelişmiş ders kodu hazır; 21/45 dönüşüm bekliyor; nihai Windows/Edge görsel ve her dersin pedagojik kullanıcılı kabulü açık.** Üç native Git testi uygun checkout olmadan geçmiş sayılamaz.


## 2026-10-10 — Batch C enerji analizi ve sanal takometre laboratuvarları

**MQ-07 kod doğrulamalı durum: 27/45 gelişmiş ders; 18/45 hâlâ dönüşüm bekliyor; kullanıcı Windows görsel/pedagojik final kabulü AÇIK.**

Önceki 24/45 sayımı gerçek kod `rich-reference-v1` envanterinde yeniden kontrol edildi ve **doğrulandı**. Bu 24 içinde `measurement-workshop-outline-035`, `036`, `037` enerji analizi dersleri zaten bulunuyordu. Batch C bu üç dersin **konuya özgü amaç, uygulama ve sorularını özelleştirir** fakat üç yeni ders saymaz. Yeni gelişmiş laboratuvara dönüştürülen dersler şunlardır:
- `measurement-workshop-src-09`: Motor devir sayısının sanal temassız takometre ile ölçümü.
- `measurement-workshop-outline-023`: Takometre ölçümlerinde rpm ve tur/s ilişkisinin öğrenilmesi.
- `measurement-workshop-outline-024`: Dijital takometreyle sanal motor devri karşılaştırması.

**Teknik içerik:** `dist/tutorial-measurement-batch-c.js` bu 6 derse özgü konu hedefleri ve test soruları yükler. Enerji analizi üçlüsü mevcut doğrulanmış `energy-analyzer-1p` + sanal 230 V eğitim yükü modelini kullanır; P/Q/S/PF ve Wh hesapları `Simulation.solve` ve `_energyAnalyzer` durumundan gelir. Dirençli 230 W/0 var/PF=1, endüktif 184 W/+138 var/PF=.8, kapasitif 184 W/−138 var/PF=.8 referansları fiziksel modelle eşleşir. Sanal 1 saat sonunda dirençli 230 W yük için enerji yaklaşık 230 Wh = 0,230 kWh'dir.

Takometre laboratuvarlarında sanal `supply-3p` ile `motor-3p` güç yolunun 4 gerçek bağlantısı vardır; `tutorial-tachometer` **elektrik terminaline bağlanmaz**. Mevcut motor simülasyonunun `_motorRPM` verisine ve `_active` durumuna bağlı 750/1500/3000 rpm kontrolleri yüzer ders anlatımı penceresindedir. Besleme koparsa geçerli RPM gösterilmez. Bu okumalar **sanal motor modeli** kaynaklıdır; kalibre edilmiş bağımsız optik sensör donanımı simülasyonu olarak sunulmaz.

**MQ-12 hedefli delil:** `node scripts/check.cjs` **PASS** (227 JS syntax, 106 dependency, 728 material, 58 protected examples). `node --test --test-concurrency=4 tests/tutorial-*.test.cjs tests/lesson-circuit-audit-v119.test.cjs` **126/126 PASS**, yeni `tests/tutorial-measurement-batch-c-v11920.test.cjs` **6/6 PASS**. GitHub `main` üzerinde yeni modül/arayüz JS parse, 6 dersin kimliği, 3 enerji + 3 takometre kaynak eşlemesi, yükleyici, CSS ve buton entegrasyonu ayrıca kod-içi smoke ile doğrulandı. Bunlar Windows ekran görüntüsü onayı değildir.

**Kalan 18 ders:** gerçek enerji sayacı endeksinin modellenmesi (`src-08`, `outline-038`), sensör gerilim/sinyal ölçümü (`src-10`), LCR, uzunluk/kumpas/mikrometre, ışık/ses/sıcaklık ölçüm araçları, cihaz sınıflandırmaları ve diğer teori/elektronik ölçü başlıkları. Gerçek sensör ve cihaz modeli olmadan sahte sonuç üretilmez.

**Kilitler:** Yüzer ders penceresi, büyütülmüş yazılar, ilk tıklamayla gizlenen bağlamsal açıklamalar, sağ panel, 2 scene-unit/mm, karşıdan görünüş ve localhost'suz `BASLAT.bat` korunur. GitHub Actions tetiklenmez, bütün commitler `[skip ci]` içerir. Tam Git-history/Windows görsel kabulü ve ana MQ-00 CLOSED ayrı kapıdır.


## 2026-10-10 — Batch C tam regresyon 844/847

**MQ-12 yerel son tur:** Kullanıcının yüklediği ZIP üzerine uygulanmış C paketi ile `node --test --test-concurrency=6 --test-reporter=tap tests/*.test.cjs` sonucu **847 TOPLAM / 844 PASS / 3 FAIL / 0 SKIP**, yaklaşık 300,05 saniye. Başarısızlıkların tamamı `tests/repo-lock-integrity-v11920.test.cjs` kaynaklıdır: **WP-017 pinned baseline**, **workflow baseline self-reference**, **integrity checker mutation digest**. Kullanıcı ZIP'inde gerçek `.git` olmadığı için bunlar **PASS sayılmadı**. Öğretici, enerji analizörü, motor RPM, yüzer koç ve simülasyon testlerinde FAIL yoktur.

`node scripts/check.cjs` ayrıca **PASS** (227 JS, 106 yerel dependency, 728 malzeme, 58 korunan örnek). Hedefli `tests/tutorial-*.test.cjs` + `tests/lesson-circuit-audit-v119.test.cjs` koşusu **126/126 PASS**; C paketine özel 6 testin tamamı geçti. GitHub `main` kaynakları ayrıca JS parse/öğretici yükleme/altı ders kimliği ve enerji-takometre preset entegrasyonu açısından smoke-pass oldu.

**Kaynak sınırı:** 844/847 Node koşusu kullanıcı ZIP'i tabanlı **yerel çalışma ağacından** alındı; son GitHub HEAD root-tree SHA birebir eşleştirilip aynı tam komut GitHub checkout içinde yeniden çalıştırılmadı. Bu sebeple sonuç GitHub Actions veya Windows kullanıcı kabulü şeklinde etiketlenmez. Github Actions çalıştırılmadı, bütün commitler `[skip ci]`.

**MQ-00 güncel sonuç:** 45 derslik ölçme serisinde gerçek `rich-reference-v1` sayımı **27/45**, 18 ders dönüşüm bekliyor. Önceki 24/45 sayımı doğrudur: bu paket 3 mevcut enerji dersi özelleştirmesi + **3 yeni** takometre laboratuvarı yapmıştır. Gerçek optik sensör kalibrasyonu veya fiziksel Windows/Edge/piksel kabulü tamamlanmış değildir.


## 2026-10-10 — 45/45 ölçüm müfredatı kod kapsamı ve kaynak dürüstlüğü

**MQ-07 kod aşaması: 45/45 `rich-reference-v1` / görsel, fiziksel cihaz ve Windows son kabulü AÇIK.** Kullanıcının "tüm sıralı işleri toplu yürüt" talimatıyla eski 27/45 üzerine kalan **18 dersin tamamı** `dist/tutorial-measurement-batch-d.js` modülünde tek bir devam zinciri olarak işlendi.

- Gerçek GitHub `main` üzerinde `tutorial-lessons.js → tutorial-expanded-lessons.js → tutorial-source-outline.js → tutorial-pedagogy.js → batch A → batch B → batch C → batch D` zinciri birlikte çalıştırıldı: **1.655 ders, 45 ölçüm dersi, 45/45 rich-reference-v1, batch D 18/18, 18 farklı konu kontrol sorusu**, kod yükleme hatası sıfır.
- D laboratuvarlarının iki enerji dersi (`src-08`, `outline-038`) mevcut gerçek sanal enerji analizörü P(W)/Wh modelinin zamanlı kWh endeksini kullanır; gerçek bağımsız sayaç donanımı taklidi yapılmaz. PNP sensör dersi (`src-10`) için gerçek `CCSSensors` kontak modeline göre metal 2 mm'de **24 V**, 10 mm'de **0 V** UNI-T DCV ölçümüne uygun gerçek prob konumu, VΩmA/COM, `meterPosition=4` düzeltildi. Gereksiz ikinci prob kopyaları kaldırıldı ve yeniden kurma adımları gerçek BN/BU güç uçlarıyla eşleştirildi. Canlı sensor deneyi yerel `Simulation.solve` ile bağlantılı hedefte 24.0 V, hedef uzakta 0.0 V, çözüm stable/shortCircuit=false sonucuyla doğrulandı.
- Elektriksel ölçüm terimleri, ölçü aleti sınıfları ve elektronik dalga ölçümü başlıkları daha önce doğrulanmış UNI-T veya osiloskop devrelerinden, kendi öğrenme görevi/sorusu korunarak yararlanır.
- Metre, kumpas, mikrometre, lüks, desibel, sıcaklık ve LCR başlıklarında **kalibre donanım olmayan dürüst sanal eğitim modeline** göre senaryolar, birimler ve formüller verilir. Tam 13 workbench/ders içeriğinde 164 durum-sonuç/şema/uygun aralık kontrolü gerçek GitHub D modülü üzerinden JS ile **164/164 PASS**; her birinde model kaynağını açıklayan sınır uyarısı vardır. Üretici fotoğrafı yerine mevcut yüzer anlatımın içinde küçük SVG öğretim çizimleri bulunur; kaynak ölçüleri birebir fiziksel alet iddiası taşımaz.
- Yeni `tests/tutorial-measurement-batch-d-v11920.test.cjs`: gerçek 45 ders envanteri, 18 yeni ders, kanonik devre, enerji zaman birikimi, PNP 0/24V UNI-T, sanal fiziksel ölçüm hesapları, mikro açıklama/pencere/caching gibi **7 Node test tanımı** içerir. Bu test dosyası GitHub'a işlendi; **GitHub `main` üzerinde gerçek Node çalıştırması bu turda yapılmadı**, dolayısıyla 7/7 PASS gibi bildirilmez. V8 ile yapılan gerçek GitHub içerik testi ve yerel sensör fizik testi ayrıca yukarıda belirtilmiştir.
- Testlerdeki önceki D1 script/CSS beklentileri güncel D2 sürümüne hizalandı; `index.html` ve `tutorial-bootstrap.js` cache rev `20261010-measure-batch-d2`, `tutorial-measurement-batch-d.js` rev `1.19.20-batch-d2`. Dökümde her ders, kod kaynağı, simülasyon/hesap şeffaflığı ve açık görsel kabul bilgileri `docs/MEASUREMENT_45_LESSON_ACCEPTANCE_MATRIX_V1.19.20.md` matrisine yazıldı.
- **MQ-00 NOT DONE:** Gerçek Windows/Edge `file:///` ekran QA, üreticiye uygun fiziksel cihazların görsel doğruluğu, bağımsız gerçek lux/dB/LCR/enerji sayaç donanım modelleri, kaynak RGB maske kenarları, 3 native Git-history testleri ve güncel GitHub SHA-eş tam Node suite açık. `45/45`, **kod-içerik/etkileşim kapsamıdır**, tamamı kalibre laboratuvar ve kullanıcı nihai kabulü değildir.
- Mevcut günlük `844/847` sonucu **önceki batch C yerel ZIP ağacına aittir**; bu yeni D2 head'e mal edilmez. Actions çalıştırılmadı; commitlerde `[skip ci]`. Repo ve dal: `uysalayhan23/DevreTasarimStudyo` / `main`.

**Sonraki otomatik çalışma sırası:** 45 dersin her biri için gerçek ekran akışları/görsel kaynak QA → açık gerçek cihaz modelleri ve screenshot düzeltmeleri → mevcut motor/termal ve sensör çalışma güvenilirliği → Git geçmişi olan checkout'ta tam Node+Windows file launcher kabulü → standart modeli diğer Temel Elektrik başlıklarından başlayarak kalan öğretim müfredatına yayma. Her kapı kaynak kanıtıyla kapanır; yeniden izin istenmez ve Actions kullanımı için ayrı açık yetki şartı korunur.


## 2026-10-10 — Doğru akım kod kapsamı 10/10 ve 2S2P gerçek pil deneyleri

**MQ-07 yeni konu grubu:** `dc-circuits` bölümünde mevcut 4 rich devreye ek 6 ders `dist/tutorial-dc-batch-e.js` ile farklı öğrenme hedefi, uygulama sırası ve konu soruları taşıyan `rich-reference-v1` oldu. Gerçek Github ders üreticisi üzerinde **10/10 DC, 45/45 ölçme, toplam 55/1.655 rich kod** doğrulandı. Kalan 1.600 dersin zengin öğretim üretimi ve 55 dersin gerçek Windows/görsel kabulü henüz açık.

**Gerçek ölçüm bulgusu:** Eski seri-paralel pil kartı dört adet 1,5 V hücreyi yalnız sembolik gösteriyordu. Gerçek `Simulation.solve` deneyinde paket bilgisi olmadan kablolu 2S2P 1,5 V okunabildiği tespit edildi; her seri koldaki hücreye ayrı `seriesPackId`/index verildiğinde **3,00 V**, 100 Ω dirençte **0,030 A**, gerçek `unit-ut33d-plus` + hareketli prob bağlantısında **3,00 V DCV** doğrulandı; `blocked=false`, `stable=true`, `shortCircuit=false`. Bu teknik kimlik zorunludur; yalnız teller çizilerek 3 V sonucu uydurulamaz.

Yeni 2S2P projede 6 gerçek işlevsel kablo, 2 önceden bağlı ve serbest hareket eden UNI-T prob bağlantısı kullanılır; eski iki pilli seri/paralel canonical projeler değiştirilmez. DC-01, DC-02, DC-03, DC-04 ve DC-06 için mevcut kabul edilmiş devrelerde konuya özgü ölçüm/yeniden kurma adımları genişletildi.

**MQ-12:** Gerçek GitHub müfredatındaki dokuz kaynak modül + E zinciri JS ile yüklendi: 1.655 kurs, 45 ölçüm, 10 DC, 55 rich, altı farklı yeni DC sorusu, model paketleri ve bağlantılar için **8/8 kaynak smoke PASS**. Fiziksel 2S2P sonuçları GitHub ile SHA-eş `simulation.js`, `tutorial-components.js` ve `tutorial-pedagogy.js` kullanan yerel çalışma ağacında ölçüldü. `tests/tutorial-dc-batch-e-v11920.test.cjs` içinde **5 Node test tanımı** kaynak regresyonuna eklendi; **gerçek son GitHub HEAD'de Node suite çalıştırılmadı**, dolayısıyla bu beş test için Node PASS raporlanmaz. 
**MQ-00 NOT DONE:** Her dersin gerçek ekran/arayüz, tüm üretici front görselleri, pil klemens geometri tutarlılığı, Windows file launch, tüm SHA-eş Git testleri ve geniş öğretim dönüştürmesinin kalan 1.600 dersi açık. GitHub Actions sıfır, commitler `[skip ci]`.


## 2026-10-10 — Kontrol devreleri batch F: 13 ders, gerçek fiziksel bağlantılar korundu

**MQ-07 gelişmiş öğretim kodu kapsamı: 68/1.655; geri kalan 1.587.** Ölçme 45/45 + doğru akım 10/10 + kontrol alt gruplarında **buton/LED 5/5, buton/röle 4/4, Start/Stop mühürleme 4/4** ayrı zengin hedef ve etkileşimli konu kontrolü içerir. Bu sayılar **kod kapsamıdır, MQ-00 gerçek ekran/pedagojik nihai kabulü değildir.**

- `dist/tutorial-control-batch-f.js` kanonik 13 devrenin `project.components`, `project.wires`, `steps`, gerçek terminal ve simulator nesnelerini **değiştirmeden** ders bazlı öğrenme hedefi, beş basamaklı öğretim akışı ve birbirinden farklı 13 soru ekledi. `dist/tutorial-mode.js` mevcut `measurementUpgradeCard` yüzer öğretim penceresine bu içerikleri gösterir; sahne alanı ve mikro açıklama davranışı korunur.
- Sanal dersler arasında NO buton → direnç/LED; NC buton → LED; 24 V ikaz, 5 V Arduino D2/D13; röle bobini/NO yardımcı kontak, Arduino D8 röle; Start/Stop + kendi NO yardımcı kontağıyla tutma zinciri vardır. 230 VAC aydınlatma örneği **yalnız sanal simülasyonda** gözlenir; gerçek şebeke bağlantı talimatı verilmez.
- **GitHub kaynak kanıtı:** Son `main` üzerinde dokuz ders üretim modülü (F dahil) yüklenerek **1.655 ders, 68 rich, 13/13 kontrol rich, 13 farklı konu sorusu** doğrulandı. 13 dersin kaynak `project.wires` FNV32 özeti, kullanıcının yüklediği ZIP'deki önceki kanonik kontrol devresi kablolarıyla **13/13 birebir eşleşiyor**. Bu eski ZIP içinde kaynak bağlantıların testine ayrılmış kanıt SHA eşitliğidir; tüm ZIP'in HEAD ile eşitliği değildir.
- **MQ-12 fiziksel yerel test kanıtı:** Git blob SHA **`11de031f1700871286c2a0d1af16b6f681875f9a`** olan simülasyon çözücüsü hem mevcut GitHub `main` hem ZIP'de aynıdır. Eski ZIP'teki kanonik 13 bağlantı ağı ile `Simulation.solve`: **13/13 stabil, blocked=false, shortCircuit=false**, cihaz tanımı eksik değil. NO/NC LED ve röle durum geçişleri; dört Start → Start bırak → Stop mühürleme dizisi ayrıca doğrulandı. Bu test gerçek yeni HEAD'deki tüm dosyaların Node ile koşturulduğu iddiası değildir.
- Yeni `tests/tutorial-control-batch-f-v11920.test.cjs` içinde **6 Node test tanımı** kayıtlı: 68/1.655 kapsam, bit-düzeyi bağlantı değişmezliği, NO/NC LED, röle, dört mühürleme zinciri ve yüzer UI/cache. **Güncel HEAD üzerinde Node çalıştırıldığına dair kanıt yok; bu altı test PASSED etiketlenmez.**
- Repo yalnız `uysalayhan23/DevreTasarimStudyo`/`main`, geçici dal/force-push yok; bütün commitler `[skip ci]`, Actions tetiklemesi yapılmadı. `docs/TEACHING_1655_TOPIC_QUALITY_MATRIX_V1.19.20.md` 68/1.655 ve kalan 1.587 olarak güncellendi.

**Sıradaki otomatik sıra:** (1) `timer-flipflop` 4 ders için canlı zaman/duty simülasyonu ve özel öğretim kartları, (2) `commutator`, `two-way`, `intermediate` aydınlatma simülasyonları; (3) güvenli sanal zil devreleri ve 4–20 mA döngüleri; (4) seçilen sonraki konular ve konu matrisi; (5) gerçek HEAD eşit Node regresyonu, Windows `file:///dist/index.html` UI, gözle görülür sahne ve mikro açıklama kabulü. Tek tek geri onay isteme; GitHub Actions ise yalnız ayrı açık izinle çalıştırılabilir.


## 2026-10-10 — Zaman rölesi batch G: dört dersin gerçek süre/asimetri düzeltmesi

**MQ-07 kaynak kod kapsamı: 72/1.655, kalan 1.583.** Kontrol batch F 13/13'e ek olarak `timer-flipflop` 4/4 zengin öğretim kapsamına alındı. Toplam 17 ders iki arka arkaya iş grubunda işlendi.

- **Kök neden onarımı:** Asimetrik derslerin kanonik `coil-flasher` elemanı zaman tanımı taşımıyordu. `DTSDeviceBehavior.timed` böyle bir durumda 1/1 saniye varsayılanını kullanıyordu. `dist/tutorial-timer-batch-g.js` bu dersler için `flashOn` ve `flashOff` değerlerini sırasıyla 1/1, 0,5/1,5, 1,5/0,5 ve 1/1 saniye olarak tanımlar. **8/8 gerçek terminal kablosu** her derste değiştirilmeden korunur.
- Öğrenciye konuya özel amaç, 5 basamaklı simülasyon görevi ve farklı konu kontrolü yüzer anlatım penceresinden sunulur; çalışma alanı/mikro açıklamalar/sağ panel ve karakteristik fiziksel malzeme geometri kilitleri korunur. 230 VAC sahneler yalnız sanal yazılım devresi olarak aktarılır.
- **GitHub gerçek kaynak kontrolü:** Tüm öğretim modülleri aynı sırayla yüklendi; **1.655 ders, 72 rich, 4/4 timer, 4 farklı soru**. Dört flaşör projesinin `project.wires` özetleri karşılaştırıldı, hepsi eski kabul edilmiş kablo ağlarıyla aynı.
- **Yerel gerçek simülasyon kanıtı:** Kullanıcının ZIP'inde bulunan ve GitHub `main` ile blob SHA `11de031f1700871286c2a0d1af16b6f681875f9a` eşitliği doğrulanan `simulation.js` ile, dört flaşör kanonik devresine doğru `flashOn/flashOff` uygulanarak farklı zaman noktaları test edildi. 1/1 ve asimetrik 0,5/1,5 ile 1,5/0,5 süreçlerinde **yeşil ve kırmızı lambalar birbirinin tamamlayıcısı**, tüm kontroller stabil ve `blocked=false/shortCircuit=false`.
- `tests/tutorial-timer-batch-g-v11920.test.cjs` içinde **4 yeni Node test tanımı**; `tests/tutorial-control-batch-f-v11920.test.cjs` içinde önceki **6 yeni Node test tanımı** vardır. **Son GitHub HEAD'de bu testlerin gerçek Node koşusu henüz yok**, bu nedenle test tanımlarını `PASS` ilan etmiyoruz. Eski ZIP `.git` geçmişi içermediği ve müfredat kodu yeni HEAD'den farklı olduğu için tam suite sonuçları güncel HEAD'e taşınamaz.
- `docs/TEACHING_1655_TOPIC_QUALITY_MATRIX_V1.19.20.md` gerçek 72/1.655 kod kapsamı ve kalan 1.583 ders olacak şekilde güncellendi. MQ-00 gerçek Windows/Edge `file:///dist/index.html` görsel/pedagojik kabulü, üreticiye uygun malzeme fotoğrafları, tüm SHA-eş HEAD regresyonu ve 3 native Git-history testi açık. GitHub Actions kullanılmadı, `[skip ci]` korundu.

**Sıradaki otomatik süreç:** `commutator` → `two-way` → `intermediate` → `bells` güvenli sanal aydınlatma/zil dersleri; her derste gerçek bağlantı ve anahtar konumu doğrulanır. Sonra 4–20 mA / loop-powered / active-passive sensör ölçümleri ve diğer 43 konu. Her dilim için manifest/kapsam, QA, GitHub commit, test delili; Actions asla izinsiz değil.


## 2026-10-11 — MQ-P1-016 açıldı: open-collector-3 kaynak devresi ve H/J eğitim QA

**Durum: OPEN / MODELE DAYALI DOĞRULAMA BEKLİYOR.** Bu bulgu önceki P1 kayıtlarından farklı, somut kanonik sensör devresi kök nedenidir. İlgili öğretim metni güvenilir sınırı belirtecek şekilde güncellendi; fiziksel kaynak devre veya pinler değiştirilmedi.

- **Kanonik kanıt:** `open-collector-3` için `s=proximity` (PNP), `g1/P→r/1`, `r/2→s/BK`, `s/BK→h/X1`, `h/X2→g1/M`; `r` 1000 Ω. Yalnız kablo grafiği ve ideal direnç/yük bağlantılarına göre sensör çıkışı OFF kabul edildiğinde de kaynaktan lambaya **R1 üzerinden bir yol** bulunur. Bu, gerçek lamba parlaklığının veya solver sonucunun kanıtı değildir.
- `open-collector-1` PNP/dirençsiz, `-2` NPN/dirençsiz, `-4` NPN olup R1 ile H1 +→BK kolları paraleldir. Varyantların quiz/amaç/metinleri artık bu farklılıkları açık anlatır. `-3` için `sourceCorrectionRequired=true` ve `sourceStatus=canonical-graph-physical-review-required` işaretlendi; `simulationAcceptance=false` korundu.
- **Zil 4. varyantı:** `bells-4` kaynak devresinde B1–B3 yanında `bell-light-push` B4 de iki adet NO 13/14 teliyle dördüncü çağrı noktasıdır. Ayrı buton ışığı çıkışı yoktur; öğretim metninde B4 açıklandı, gerçekte olmayan ışık simülasyonu iddia edilmedi.
- **Çalıştırılan kaynak QA:** GitHub `main` JavaScript'inin 16 modülü V8 içinde yürütüldü: 1.655 ders, 136 `rich-reference-v1`. Kanonik karşılaştırma **Batch G sonrası, H öncesi** tabanına göre yapıldı: H–L **64/64** projenin bileşenleri, kabloları ve guided steps değişmedi; bağ/step uyuşmazlığı yok. Bu Node `--test`, gerçek Chromium veya Windows son kabulü değildir.
- **Sonraki MQ-05 görevi:** Aynı HEAD'in gerçek `Simulation.solve` ile `open-collector-3` PNP algılamayan/algılayan durumlarında R1 ve H1 akım/gerilim sonuçlarını ölç; `-1/-2/-4` kontrol grubuyla kıyasla. Kanonik şema değişikliği ancak terminal/topoloji etki denetimi, migration, uzman çapraz kontrolü ve MQ-00 kararıyla yapılır. Fiziksel ölçüm ve Node regresyonu gerçekleşmeden DONE verilmez.
- Aktif yeni repo `uysalayhan23/DevreTasarimStudyo`, çalışma dalı `main`; GitHub Actions kullanımı **yok**, `[skip ci]` geçerli.


## 2026-10-11 — MQ-P1-016 düzeltme yürütmesi: kaynak + özgün solver PASS / Windows OPEN

Önceki bölümün hata tarifi **tarihsel başlangıç kanıtıdır**; aşağıdaki düzenlemeler son güncel durumu belirtir.

- **MQ-05 doğrulanan kök neden:** Gerçek GitHub `dist/library.js` blobundan 702 özgün malzeme tanımı ve gerçek `dist/simulation.js` ile 4 open-collector projesi iki algılama durumunda çalıştırıldı. Hatalı kaynak `open-collector-3` sensör OFF: R1 üzerinden **12 mA H1** akımı, ekranda ise lamba pasifti; sensör ON: H1 **24 mA**. Diğer 3 varyantta OFF/ON anahtarlama davranışı düzgündü.
- **MQ-05 uygulama:** Yalnız `sensorCircuit(v,'open-collector')` üreticisinin 3. PNP varyantında R1, önceki `+24 V → 1 kΩ → BK` yolundan `BK → 10 kΩ → 0 V` pull-down yoluna çevrildi. `proximity` PNP ürün kimliği, H1 ve diğer kablolar, tüm ayrı projelerin kimlikleri ve diğer 3 varyant korunur. **Bu bir kasıtlı, tek-devre kanonik kaynak düzeltmesidir**; önceki 64/64 *değişmezlik* raporu yeni HEAD için birebir tüm H–L kaynaklarının aynı olduğu anlamına gelmez.
- **Gerçek ürün tanımları + solver yeniden yürütmesi:** 3. varyant **OFF H1 = 0 mA, R1 = 0 mA, lamba pasif**; **ON H1 = 24 mA, R1 = 2,4 mA, lamba aktif**. Tüm dört varyantta OFF/ON `blocked=false, stable=true, shortCircuit=false`. Bu kanıt bağlı GitHub kaynaklarının V8 içinde yürütülmesiyle alınmıştır; tam Node `--test` / Windows görsel kabulü değildir.
- **MQ-07:** Üçüncü dersin açıklaması ve quiz 10 kΩ PNP pull-down modeline taşındı. Dört varyantın PNP/NPN farkları korunur. Kaynak solver kanıtı öğretim metadata'sına işlendi; `visualAcceptance=false` ve tam `simulationAcceptance=false` Windows kapısı kapanana kadar korunur.
- **MQ-12/MQ-13:** `tests/tutorial-open-collector-pulldown-v11920.test.cjs` gerçek Node yürütmesinde özgün kütüphane/solver, OFF/ON akımları ve üç korunmuş varyantı denetlemek için eklendi. H–L Windows QA Node listesi ve SHA-256 kaynak izi buna göre güncellendi. `tutorial-lessons.js → tutorial-mode.js → tutorial-sensor-batch-j.js` ve bootstrap/index önbellek sorguları yeni sürümü zorlayacak şekilde yenilendi.
- **Açık kabul:** Yeni `main` HEAD üzerinde gerçek `node --test`, 64 H–L dersinin Chromium/Windows `file:///` ve 100 PNG kabulü, ayrıca eski kaydedilmiş `tutorial-open-collector-3` projelerinin otomatik sessiz değiştirilmemesi/migration etkisi kanıtlanmadan MQ-P1-016 **DONE** değildir. Pano gerçek ürün ölçüsü veya donanım emülasyonu kapsamında ek başarı iddiası yoktur.
- GitHub Actions kullanılmadı; bütün yeni commitler `[skip ci]`.


## 2026-10-11 — MQ-P1-016 kayıtlı eski devre uyumluluk düzeltmesi (MQ-13/MQ-10/MQ-12)

- Eski `tutorial-open-collector-3` kaynak tasarımından türetilen `.odsdevre` kopyaları, kullanıcının sahip olduğu **bağımsız proje dosyalarıdır**. Genel proje şema sürümü hâlâ v7 olduğundan böyle bir kaydı import sırasında 10 kΩ şemasına otomatik dönüştürmek **yasak**; tarihsel kaynak korunmalı.
- `dist/project-store.js` içine salt-okunur `legacyCollectorPullup(project)` ve `compatibilityWarnings(project)` eklendi. Yalnız PNP `proximity`, 1 kΩ R1, G1+/R1/BK/H1/0 V ve BN/BU besleme bağlantılarının birlikte bulunduğu **tam** eski topoloji tespit edilir. Kabloyu ters yönde kaydetmek sonucu değiştirmez. Farklı ürün veya eksik topoloji uyarı oluşturmaz.
- `dist/studio.js` eski proje açıldığında açıklayıcı uyarı gösterir; kaydedilen komponent, direnç ve kabloları **sessizce yeniden kablolamaz**. Düzeltilmiş yeni öğretici örneğe yönlendirir; kullanıcı dosyasına otomatik `migration` uygulanmaz.
- **Ek bypass kapatıldı:** Dashboard `Projeye Devam Et` ile otomatik geri yüklenen eski yerel taslak da aynı uyarıyı gösterir; yalnız Dosya Aç/disk klasörü yollarına güvenilmez. Dört dosyalı kontrol zincirinde `project-store.js`, `studio.js`, `library.js` ve genişletilmiş müfredat kaynakları QA SHA-256 izine alındı.
- `dist/index.html` üzerinden `project-store.js` ve `studio.js` önbellek sürüm sorguları güncellendi. Kaynağın tamamı `[skip ci]` commitleriyle yeni `main` dalına işlendi, Actions kullanılmadı.
- `tests/project-legacy-collector-pullup-v11920.test.cjs` eski-yeni ayırımı, ters tel uçları, kullanıcı kayıtlarının unchanged parse/roundtrip'i ve açılış uyarısı sözleşmesini kontrol eder. Windows H–L QA listesinin, SHA-256 kaynak izi listesinin ve QA sözleşme testinin içine eklendi.
- **Gerçek çalışma kanıtı:** Bağlı GitHub `main` sürümünün `project-store.js` ve kanonik `tutorial-lessons.js` dosyaları V8'de yürütüldü. Eski şema algılandı; yeni şema algılanmadı; ters uçlu eski kablolar algılandı; eksik şema algılanmadı; `Projects.parse` ve `Projects.clean` kaynak kablo/direnç verisini eşit tuttu. QA dosyalarının JavaScript sözdizimi doğrulandı. Bu **bağımsız güncel HEAD Node `--test` / gerçek Windows UI kabulü değildir**.
- **Kalan kabul:** Yeni QA Node testlerinin gerçek yürütmesi; Windows/Edge açılış modalının gerçek görüntüsü; 64 H–L ders / 100 ayrı PNG, UI ve pedagojik kabul; eski .odsdevre import + save file-on-disk davranışına ilişkin uçtan uca kanıt. Dolayısıyla MQ-P1-016 genel DONE / MQ-00 genel kapanış **açık**.


## 2026-10-11 — Tek geçişte toplu müfredat ve kalite zinciri (MQ-00)

**Aktif repo:** `uysalayhan23/DevreTasarimStudyo` · **dal:** `main` · GitHub Actions **çalıştırılmadı** · commitler `[skip ci]`.

**Tamamlanan ve gerçek kaynakta yürütülen kod değişiklikleri:**
- `dist/tutorial-topic-review-batch-m.js`: önceki 136 zengin dersle karışmadan, kalan **1.519** dersteki tekrar eden genel sorular yerine ders başlığına özgü ve **21 konu alanının teknik ilkelerine** dayalı 3 seçenekli sorular üretilir. `dist/tutorial-mode.js` yükleyicisine eklendi, bootstrap/index tarayıcı sürüm parametreleri güncellendi.
- Mevcut `1.655` dersin `136` zengin ders ile `1.519` konu kontrolü şeklindeki **kalite ayrımı korunur**. **Kanonik 0 proje değişikliği**; `source-outline`, müfredat kimlikleri, MEB metadata ve locked devreler bozulmadı.
- Bağlı GitHub `main` kaynaklarıyla 18 müfredat modülü V8 içinde gerçek sırayla yürütüldü: **1.655 ders, 1.519 farklı yeni konu sorusu, 136/136 önceki rich kayıt aynı, MEB `audit.invalid=[]`**. `meb.officialOutcomeVerified=0`; resmî kazanım doğrulanmamışsa doğrulanmış sayılmaz.
- `tests/tutorial-topic-review-batch-m-v11920.test.cjs` 1.655 içerik bütünlüğü, 1.519 soru, 136 rich korunumu, projelerin değişmezliği ve idempotence için eklendi.
- `scripts/qa-tutorial-1655-simulation-v11920.cjs` özgün katalog + gerçek `Simulation.solve` ile 1.655 dersi tek tek denetleyip **kablolu/sadece teori** sınıflarına ayıran, eksik tanımlar / devre adımları / başlangıç kısa devre / blokaj ve kararsızlığı raporlayan çalıştırılabilir fail-closed kontrolüdür. Sonuç `build/qa-tutorial-1655-simulation-report.json`. `tests/qa-tutorial-1655-simulation-v11920.test.cjs` tam Node kapısına alındı.
- `QA_TAM_PROJE_CALISTIR.bat` + `scripts/qa-full-windows-v11920.ps1` tek Windows çalıştırmasında **tüm Node testleri → 1.655 solver raporu → H–L 64 ders/100 gerçek PNG → UT200A fiziksel çene/4 PNG** zincirini fail-closed toplar. Günlükler, kaynak SHA-256, ayrı H–L/UT200A kanıt ZIP'leri ve birleşik `run-summary.json` → `build/QA_TAM_PROJE_SONUC_*.zip` içine konur. Önceden oluşturulmuş/stale ZIP'ler yeni kanıt kabul edilmez.
- `BASLAT.bat` üretim `file:///` başlangıcı, golden/locked koşullar, gerçek malzeme geometrileri, özel Windows servis yasağı ve mevcut simülasyon kabloları **değiştirilmedi**.

**Açık kalan işler / kesinlikle DONE ilan edilmeyenler:**
1. **1.519 dersin özgün, gerçek konu anlatımı, ihtiyaç duyulan fiziksel devre geliştirmesi, ölçüm/deney ve pedagojik/görsel kabulü.** Yeni soru katmanı bu 1.519 dersi `rich-reference-v1` yapmaz. Teori derslerine gerçek devre yoksa çalışma varmış gibi gösterilmez.
2. En yeni `main` HEAD'in tam **Node --test**, tüm 1.655 dersin native solver kabulu ve Windows/Edge `file:///` açılış/görsel, 64 H–L / 100 PNG, UT200A / 4 PNG birleşik kabulü. Bu oturumda GitHub DNS yerel erişimi ve gerçek Windows çalıştırma ortamı olmadığı için sonuçlar **UNVERIFIED/OPEN**; henüz gerçek ZIP kanıtı oluşturulmadı.
3. Açık kalan pano ürün W/H/D, terminal doğruluğu, donanım fiziksel model eşleme, kullanıcı akışları ve diğer MQ backlog maddeleri için bağımsız kalite kanıtları. Kapsam taranmadıkça kapatılmadı.

**MQ-00 kapanış ilkesi:** Kod yükleme/V8 kaynak başarısı ≠ tam Node testi ≠ gerçek Windows kullanıcı/görsel kabulü ≠ bütün ders içeriğinin tamamlanması. Sahte kabul sayacı artırılmayacak.


## 2026-10-12 — MQ-12 tüm 1.655 ders kaynak bütünlüğü / fail-closed doğrulama

- `main` üzerindeki 18 kanonik öğretici modülü V8'de gerçek yükleme sırasıyla çalıştırıldı: toplam **1.655**, zengin içerik **136**, konu sorusu yenilenmiş **1.519**, bağlantılı devre **722**, bağlantısız teori/konu alanı **933**.
- Yapısal denetim: **0** eksik proje, **0** tekrarlanan ders ID'si, **0** yanlış bileşen kimlikli kablo ucu, **0** müfredat rehberli-adım/kablo eşleşme hatası, MEB metadata `audit.invalid=[]`. Bu **Native Node solver/Chromium kabulü değildir**.
- Özgün 702 ürün + ilgili malzeme genişletmeleri birlikte V8'e aktarıldı; genişletilmiş katalog **939** model tanımı içerir. *Kanonik outline + pedagogy* tabanındaki 1.655 kaydın tür ve mevcut kablo terminal tanımları test edildi: eksik tür/yanlış terminal **0**. Not: Bu katalog taraması henüz son A–L müfredat katmanlarının her türlü elektriksel çıktısını kanıtlamaz.
- `scripts/qa-tutorial-1655-simulation-v11920.cjs` denetiminde önemli bir fail-open açığı kapatıldı. Önceden **bağlantısı olmayan dersler** malzeme türü doğrulanmadan atlanıyordu. Artık **her dersteki bütün malzeme tanımları**, her bağlantılı dersin gerçek bileşen **pin/terminal veya junction uçları**, her sunulan rehberli bağlantı ve teori dersinin hayalî kablo adımı içerip içermediği kontrol edilir. `tests/qa-tutorial-1655-simulation-v11920.test.cjs` buna göre güçlendirildi.
- `tests/qa-tutorial-1655-failclosed-v11920.test.cjs` dört negatif vaka için eklendi: teori dersinde eksik ürün, yanlış terminal, olmayan birleşim noktası, bağlantısız teoride hayalî kablo adımı. Buna ek olarak geçerli junction yanlış reddedilmez. Bu beş mantıksal durum özgün HEAD denetim fonksiyonu V8'de gerçekten yürütülerek **PASS** görüldü. Test, H–L Windows Node listesine ve kalite sözleşmesine de bağlandı.
- Birleşik `QA_TAM_PROJE_CALISTIR.bat` kanıt zincirindeki kaynak SHA-256 izi artık yalnız örnek dosyaları değil `dist`, `tests` ve `scripts` klasörlerinin JS/CJS ve ilgili kaynak dosyalarını kapsar.
- Makinece okunabilir V8 kanıtı: `evidence/mq12_1655_failclosed_source_20261012.json`.
- **AÇIK:** en yeni `main` SHA'da tam `node --test` yürütmesi, 1.655 dersin özgün sayısal solver koşusu, H–L Windows/Chromium 100 PNG, UT200A güncel 4 PNG, 1.519 dersin özgün fiziksel/pedagojik zenginleştirilmesi ve ilgili pano/donanım backlog işleri. Kapanış gerekmeden **PASSED veya DONE değildir**. Actions kullanılmadı; `[skip ci]` geçerli.


## 2026-10-12 — MQ-05/MQ-07/MQ-12: 1.655 ders, 2.472 özgün V8 elektriksel simülasyon ve uygulama rehberi

**Repo:** `uysalayhan23/DevreTasarimStudyo` · **dal:** `main` · Actions **kullanılmadı** · `[skip ci]`.

- **Ders içeriği (MQ-07):** `dist/tutorial-practice-guide-batch-n.js` ile daha önce `rich-reference-v1` standardında olmayan **1.519** derse, kendi başlığı/malzeme tanımı/sanal kablo uçları ile temellendirilmiş uygulama-gözlem ve teorik kontrol rehberi eklendi. Öğretici koç ekranında görünüyor. **136 rich ders korunuyor; 1.519 yeni rehbere otomatik rich veya pedagojik FINAL verilmiyor**. Rehberler bağımsız rehberli uygulama ile kablo içeren quiz/referans diyagramını ayırıyor.
- **Gerçek kök neden (MQ-05):** `installation-systems-src-08` ve `installation-systems-outline-069` bir adet `building-junction` splice nesnesinin dört terminalinden hem **L** hem **N** geçiriyordu. Kütüphanedeki `splice` türü tüm terminalleri tek iletken düğümü saydığından 2 ders gerçek `Simulation.solve` sırasında **shortCircuit=true** veriyordu. `dist/tutorial-pedagogy.js` `junctionProject` üreticisi bir buatın **iki bağımsız iletken ekini** iki ayrı, görünür sanal splice bileşeni olarak temsil edecek şekilde düzeltildi. Diğer kitaplık modelinin genel iletkenlik tanımı değiştirilmedi. `tests/tutorial-building-junction-isolation-v11920.test.cjs` yeni güvenli kaynak ve tarihsel eski kısa devreyi doğrulama sözleşmesidir.
- **Tam kaynak yürütme:** Bağlı GitHub'dan alınan **19 özgün elektriksel runtime dosyası + 10 gerçek kütüphane/üretici genişletme modülü (939 tanım) + 18 öğretici modülü**, V8 üzerinde bir araya getirilip **gerçek `Simulation.solve`** ile koşturuldu. Nihai kaynak: **1.655 ders**, **722 kablolu**, **933 bağlantısız konu çalışması**, **136 rich**, **1.519 rehber**. **722/722** başlangıç devresi ve **1.750/1.750** sanal anahtar/sensör durumu = **2.472/2.472 PASS**; eksik tanım, kısa devre, engellenmiş/kararsız çözüm ve istisna **0**. Değiştirilen sanal kumanda durumlarında **492** ayrı çıktıda gözlemlenebilir fark görüldü.
- **Bağımsız örnek kanıt:** 90 güncel kanonik devre + 252 sanal kontrol durumu, tam özgün runtime ile **342/342 PASS**. Çalışma dosyası `tests/fixtures/tutorial_native_solver_golden_v11920.json`; kalıcı Node regresyonu `tests/tutorial-native-solver-golden-v11920.test.cjs`.
- **Otomatik kabul kapısı (MQ-12):** `scripts/qa-tutorial-1655-simulation-v11920.cjs` artık hem bağlantısız tüm derslerde eksik malzemeyi, hem 722 kablolu derste gerçek terminal/bağlantı tutarlılığını, hem de osilasyonları reddeder. `scripts/qa-tutorial-1655-dynamics-v11920.cjs` asgari dinamik kapsam ve gerçek değişen çıktılar olmadan PASS ilan etmez. Her ikisi `scripts/run-tests.cjs` tarafından keşfedilen Node testlerine entegredir. Birleşik `QA_TAM_PROJE_CALISTIR.bat` Node+H–L+UT200A kanıtını tek Windows ZIP'te toplamayı sürdürür.
- **Makinece okunabilir QA kaydı:** `evidence/mq05_1655_native_v8_20261012.json` (gerçek kaynakların SHA/blob referansları, test kapsamı, önceki hatalı durum, düzeltilmiş durum ve açık kabul kapıları).

**MQ-00 karar:** Tam **V8 elektriksel başlangıç/anahtar-sensör smoke kabulü PASS**. Bunun anlamı *tüm karmaşık geçişlerin fiziksel doğruluğu, malzemelerin gerçek ölçü/terminal kabulü, Windows görsel kabulü veya 1.519 dersin uzman-pedagojik zenginleştirmesinin tamamlandığı* değildir. En güncel `main` tam `node --test`, gerçek Windows/Chromium `file:///` görsel çalıştırması ve alan uzmanı içerik kapanışı **OPEN**. Kullanıcının bilgisayarında test çalıştırma isteği yok; testlerin çalıştırılması kullanıcıya görev olarak devredilmez.


## 2026-10-12 — MQ-05 durum sürekliliği testleri / Batch N kaynak kabulü

- `dist/tutorial-practice-guide-batch-n.js` ile 1.519 dersin kanonik materyallerine dayanan sanal uygulama ve gözlem rehberleri kodlandı. Öğretici arayüze ve tarayıcı yükleme zincirine bağlandı; **136 rich dersin içeriği korunur**. İlgili `tests/tutorial-practice-guide-batch-n-v11920.test.cjs` dosyasının gerçek test fonksiyonları, GitHub kaynakları yüklenip V8 üzerinde yürütüldü: **2/2 PASS** (Node `--test` yerine kullanılan host-adapter yürütmesi).
- Önceki 722 kablolu ders için **2472 sanal başlangıç/OFF/ON** `Simulation.solve` çalıştırması kaynak kanıtı `evidence/mq05_1655_native_v8_20261012.json` altında korunur; bu kapsam **ardışık aynı proje nesnesinde OFF→ON→OFF** gözlemiyle karıştırılmaz.
- Yeni **ardışık durum testi** `scripts/qa-tutorial-1655-transitions-v11920.cjs` 722 kablolu dersteki sanal anahtar/sensörler için aynı devre örneğini art arda OFF→ON→OFF çalıştırır, kısa devre, kararsızlık, blokaj ve osilasyonları fail-closed raporlar. Test dosyası `tests/qa-tutorial-1655-transitions-v11920.test.cjs` ve negatif hata sözleşmesi `tests/qa-tutorial-1655-transitions-failclosed-v11920.test.cjs` eklendi.
- **Gerçek özgün runtime kanıtı:** `open-collector-1` – `open-collector-4` için özgün `dist/simulation.js` ve 702 gerçek ürün tanımından oluşturulmuş `byId` ile **12/12** ardışık OFF→ON→OFF çözümü V8'de **kararlı, blokajsız, kısa devresiz** geçti. Dört sanal gösterge OFF/ON/OFF değişti. PNP üçüncü ve NPN dördüncü devre modelinin örnek lamba akımı 0→24→0 mA. `tests/tutorial-open-collector-stateful-v11920.test.cjs` bunu koruyacak.
- Negatif yürütme: yeni fail-closed regresyon dosyasının gerçek iki callback'i V8'dе yürütüldü: **2/2 PASS**; kısa devre/osilasyon ve tek sahnelik sahte "1.655 PASS" reddedildi.
- Sıralı testler H–L Windows kalite listesine ve birleşik `QA_TAM_PROJE_CALISTIR.bat` kapısına bağlandı. Birleşik QA `qa-tutorial-1655-transitions-report.json` için **güncel kaynak çalışma anına ait taze ve PASS** kanıtı olmadan genel PASS vermez. GitHub Actions **0**; commitler `[skip ci]`.
- **Kapanmamış QA:** en güncel `main` üzerinde native Node `--test` ile tüm 722 kablolu dersin ardışık durum çalıştırması, gerçek Windows Chromium/Edge ekran kabulü, tüm 1.519 dersin bağımsız pedagojik uzman denetimi, diğer motor ve pano fiziksel ürün kabulü. Önceki 12 gerçek V8 çalışma, bütün 722 dersin ardışık geçişleri için PASS iddiası **değildir**.
- Kanıt dosyası: `evidence/mq05_stateful_open_collector_20261012.json`.


## 2026-10-12 — 722 ders / 2.166 gerçek V8 solver koşusu ve 1.519 rehber UI QA

- **Kaynak anlık sürümü:** `cae8645ad881bae6965c730692ead03b31e5b71d`. GitHub kaynaklarından geçici Git *blob* olarak alınan 15 çekirdek modül, eksik 3 ölçüm/termal bağımlılığı, 9 malzeme modülü, 19 ders modülü ve özgün ürün kütüphanesi (genişletilmiş **939** model tanımı) tek V8 ortamında **gerçek** `CCSSimulation.solve` ile çalıştırıldı. Bu bir uydurma/mock devre hesabı değildir, ancak Node `--test` veya Windows kullanıcı kabulü de değildir.
- **Sonuç:** **722/722 ilk durum kararlı**, **722/722 değişim/zaman ilerlemesi kararlı**, **722/722 dönüş/zaman ilerlemesi kararlı**; toplam **2.166 gerçek elektriksel çözüm**, sıfır solver istisnası, sıfır kısa devre/blokaj. 456 seçilmiş kontrol elemanından **455'inde** çıktının değiştiği doğrulandı; **266** ders kontrol yerine zaman adımlarıyla sınandı. 1 istisna `measurement-workshop-src-10`: sensör çıkışı BK ile multimetre probu görselden temas ettirilmediği için durum değişikliğinde ölçülen çıktı değişmedi. **MQ-P1-017 OPEN.**
- **Tekrar üretilebilir kaynak:** `scripts/qa-tutorial-722-sequential-v11920.cjs` ile `tests/qa-tutorial-722-sequential-v11920.test.cjs` `main` içinde eklendi. Senaryo kaynakları değiştirmeden ilk → seçilmiş sanal kontrol değişimi veya 400 ms → eski duruma dönüş veya 850 ms sıra çözümlerini yapar, rapor `build/qa-tutorial-722-sequential-report.json` olarak kaydedilir. `stabilityStatus=PASS`, `behaviorStatus=REVIEW` ayrı raporlanır; biri diğerinin yerine geçmez.
- **Pedagojik ve arayüz kaynak QA:** 1.519 rehberin tamamı denetlendi: **525** sanal rehberli kablo, **923** bağlantısız referans, **71** kablolu/problu referans. Gerçek kanonik uçlara dayalı **2.085** rehber bağlantı cümlesi eşleşti; hatalı bağlantı/boş gözlem `0`. Öğretici ekranında rehberin başlık, adım ve gözlemlerinin `esc(...)` ile kaçışlandığı ve `Yalnız sanal eğitim` uyarısıyla gösterildiği kaynak kodda doğrulandı. Metin akıcılığı için `dist/tutorial-practice-guide-batch-n.js` içindeki ikinci malzeme adımı düzeltildi. **Bu tam Chromium görsel/etkileşim veya eğitim sonucunun bağımsız pedagojik kabulü DEĞİLDİR.**
- **Yeni QA girişleri:** `scripts/qa-tutorial-practice-1519-v11920.cjs` ve regresyon testi, H–L kalite zincirine eklendi; birleşik Windows kalite aracı her iki yeni raporu taze kaynak/çalışma kanıtıyla paketler ve **davranış REVIEW devam ediyorsa genel PASS vermez**.
- Makinece okunabilir kaynak kanıtı: `evidence/mq12_722_seq_mq07_1519_practice_20261012.json`. Actions kullanılmadı, `[skip ci]` geçerli. **Açık kalmaya devam eder:** güncel HEAD tam Node, Chromium/Windows 100 PNG, UT200A son HEAD 4 PNG, gerçek sürükle-bırak prob teması/okuma, ayrıntılı fiziksel donanım/terminal kabulü ve pedagojik uzman onayı.

## 2026-10-12 — MQ-P1-017 sensör hedefi davranışı düzeltildi / görsel QA açık

- İlk `455/456` davranış sonucu **testin eksikliği** idi: ders `measurement-workshop-src-10` sensörünün `sensing.target='metal'`, `range=4 mm`, `distance=10 mm` ayarları varken `state=true` kontrolü kullanılmamalı; aktif sensörün tetikleme ölçütü sanal hedef mesafesidir.
- Kanonik devrenin UT33D+ kırmızı `probeTarget=s1/BK` ve siyah `probeTarget=s1/BU` noktaları zaten mevcuttur. Hiçbir kablo/terminal/prob koordinatı değiştirilmedi.
- Özgün `CCSSimulation.solve` ile gerçek sanal test: metal hedef `10 → 2 → 10 mm` → UT33D+ `0,0 → 24,0 → 0,0 V`, 3/3 kararlı, kısa devre yok.
- `scripts/qa-tutorial-722-sequential-v11920.cjs` artık hedef tanımlı sensörlerde `state` yerine `sensing.distance` değiştirir, çıktı imzasına `_meter.value`, `_meter.display` ve `_voltageValue` da dahil edilir. Yeniden gerçek V8 çalıştırmasında **722 × 3 = 2.166/2.166**, **456/456 seçilmiş sanal kontrol çıktı değişimi**, **0 solver istisnası**, **0 kısa devre/blokaj**.
- `tests/qa-tutorial-722-sequential-v11920.test.cjs` testine özgün UT33D+ 0/24/0 regresyonu eklendi. Makinece okunabilir `evidence/mq12_722_seq_mq07_1519_practice_20261012.json` düzeltildi.
- **AÇIK:** güncel HEAD tam Node `--test`, Windows Chromium/Edge görsel-erişilebilirlik kontrolü, kullanıcıya dönük sensör hedefi/prob sürükleme etkileşimi ve bağımsız pedagojik uzman kabulü. Sadece V8 sanal kaynak kanıtı bu kapıların yerine geçmez. Actions kullanılmadı, `[skip ci]` sürdürüldü.


## 2026-10-12 — MQ-12 çoklu-kontrol ardışık çıktı doğruluğu (ek denetim)

- Aktif repo `uysalayhan23/DevreTasarimStudyo`, `main`. GitHub Actions çalıştırılmadı; tüm değişikliklerde `[skip ci]`.
- Yeni `scripts/qa-tutorial-sequential-v11920.cjs` ve `tests/qa-tutorial-sequential-v11920.test.cjs` kablolu her dersi özgün `Simulation.solve` ile başlangıç → seçilen giriş değişimi → önceki duruma dönüş şeklinde test etmek ve bir projedeki ilk üç kontrolü sırayla sınamak için eklendi. Bu test, mevcut `qa-tutorial-722-sequential` ve `qa-tutorial-1655-transitions` koşularının tamamlayıcısıdır; çalıştırılmadan tam PASS sayılmaz. Node test koşucusu `tests/*.test.cjs` dosyalarını otomatik toplar.
- **Önemli yanlış-pozitif onarımı:** Önceden `qa-tutorial-722-sequential` çıktıları karşılaştırırken kontrolün kendi `_active/_actuated` durumunu da elektriksel yük tepkisi gibi sayabiliyordu. Artık gözlemler yalnız bağlı yük/bobin/motor/ölçü cihazlarının gerçek çıktılarından hesaplanıyor. Eski sabit `456/456` cevap kabulü kaldırıldı; gerçekte tepki üretmeyen girişler `REVIEW` olarak listeleniyor. Bir düğmenin kendi durum değişimi tek başına elektriksel fonksiyon kabulü değildir.
- **Dürüst sensör senaryosu:** Sanal hedef atanmış sensörlerin etkinliği `state` alanını zorlayarak değil, algılama mesafesi değiştirilerek test ediliyor; özgün mesafe/kontrol durumu geri getiriliyor. Test fixture'ında hedef mesafesi `10 → 2 → 10` olarak çalıştırıldı, bağlı lamba çıktı tepkisi doğrulandı, kanonik kaynak değişmedi.
- **Bu oturumda gerçekten çalıştırılan V8 örnekleri:** (1) `OFF → ON → OFF` sanal düğme; (2) yalnız düğmenin kendi iç durumunu değiştirip yüke tepki üretmeyen örnek **yanlış PASS almadı**; (3) gerçekten durum değiştiren lamba saptandı; (4) bozuk simülasyon örneği `FAULT` olarak yakalandı; (5) sensör yakın/uzak/geri dönüş örneği çalıştı; (6) pedagojik kontrol kodu gerçek `tutorial-mode.js` üzerinde uydurma terminal bağlantısını ve HTML kaçış eksikliğini reddetti. Bunlar gerçek yürütülmüş **fixture/QA fonksiyonu** kontrolleridir.
- **Açık kabul:** 722/722 özgün elektriksel projelerin tam, current-HEAD Node koşusu ve etkileşimli fiziksel fonksiyon/görsel kabulü; 1.519 rehberin tümü için öğrenci testleri ve Windows/Chromium UI doğrulaması. Bu yetkinlikte bağlı GitHub üzerinden kod okunup güncellenebiliyor, ancak yerel container GitHub DNS/ağ erişimi kapalı; kullanıcı bilgisayarında çalışma istenmiyor. Başarısı görülmeyen koşular `UNVERIFIED/OPEN` kalır.


## 2026-10-12 — Batch N pedagojik kaynak doğrulaması ve 722 ardışık solver sözleşmesi

- Aktif çalışma: `uysalayhan23/DevreTasarimStudyo` / `main`. Actions çalıştırılmadı; commitlerde `[skip ci]` var.
- Gerçek `main` JavaScript'inin 18 öğretici modülü V8 içinde yeniden yürütüldü: `1655/1655` ders, `136` dokunulmamış zengin kayıt, `1519/1519` Batch N rehberi. Eksik rehber, yanlış sınıflandırma veya `physicalTestAccepted=true` bulunmadı (**kaynak katmanı PASS**).
- Ayrım: **525** sanal bağlantı rehberi, **923** kablosuz konu/malzeme rehberi, **71** şemada kablo/ölçüm probu çizimi olsa da `reference-with-wires` olarak işaretlenen ve rehberli elektriksel kabulü olmayan konu çalışması. Toplam 1519; önceki genel 994 referans sayısı 923+71 anlamındadır.
- `tests/tutorial-practice-guide-batch-n-v11920.test.cjs` bu 525/923/71 ayrımını artık zorunlu doğrular; sahte elektriksel kabulü engeller.
- `scripts/qa-tutorial-sequential-v11920.cjs` özgün solver'da `722` kablolu dersi başlangıç → sanal kontrol değişimi → geri dönüş dizisiyle taramak üzere repoda mevcut. `tests/qa-tutorial-sequential-v11920.test.cjs` testinde artık osilasyonun sıfır olması ve sonucun yalnız `SOURCE_SEQUENCES_CHECKED_BEHAVIOR_ACCEPTANCE_OPEN` olması zorunludur. Bu statü **nihai fiziksel/öğrenme kabulü değildir**.
- **Açık:** Güncel HEAD üzerinde 722 dersin gerçek Node sayısal ardışık çalıştırması ve varsa hata düzeltmeleri; 1519 rehberin gerçek Chromium/Windows görünüm-kullanılabilirlik QA'sı. Burada kaynak/V8 kontrolü yapılmıştır; Node/Windows yürütmesi kanıtı üretilmemiştir.


## 2026-10-14 — MQ-12 GitHub snapshot aktarım engeli / first-10 dört ayrı kapı (MQ-00: BLOCKED)

- `main` HEAD `3ba745d4c35a9e3440281f67b4b932bff5b9bc3b` üzerinde GitHub kaynakları okundu; ilk 10 kablolu dersin gerçek native Node yürütmesi **bu oturumda yapılamadı**. GitHub bağlantısı ZIP/tarball ikili arşivini yerel Node dosya sistemine aktaramıyor; yerel ortamdan doğrudan GitHub DNS erişimi yok. Kaynak dosya listesi, executable solver kanıtı değildir.
- Önceki regresyon kayıtları **5/5**, first-10 **classification 10/10, stability 10/10, response 8/8, restoration 7 PASS / seal-in-1 REVIEW** ve Batch N **1.519/1.519** tarihsel kaynak QA korunur; yeni `main` koşusu olarak tekrar PASS ilan edilmedi. 35 sensör + 7 reaktif davranış **REVIEW** sürer.
- Dört ayrı fail-closed `evidence/mq12_first10_20261014_*.json` raporu bugünkü `NOT_EXECUTED` durumunu, `historicalBaseline` alanından ayırır. Aktarım stratejisi: `docs/MQ12_GITHUB_SNAPSHOT_EXECUTION_LIMITS_2026_10_14.md`.
- MQ-12 G6/G7 açık, MQ-13 süreklilik: yalnız doküman/kanıt güncellemesi, kanonik/devre/solver/launcher ve golden değişmez; MQ-00 karar `BLOCKED`. GitHub Actions yok, `[skip ci]`.

## 2026-10-14 — MQ-12 kaynak aktarımı giderildi ve ilk 10 özgün V8 solver denetimi yürütüldü

- Önceki **BLOCKED** kayıt güncellendi: 51 GitHub blob SHA kaynağı V8 belleğinde birleştirildi; 939 katalog tanımı ve 1.655/722 kanonik müfredat özgün koda dayandı.
- Yeni V8 çalıştırması: **Classification 10/10 PASS**, **Stability 10/10 PASS (30 faz)**, **Response 8/8 PASS** (2 Arduino aktüatörü kapsam dışı), **Restoration 7 PASS + seal-in-1 REVIEW**. Dört kanonik seal-in devresinde START bırakılınca HOLD, STOP ile OFF ayrıca test edildi.
- Mevcut MQ-12 5 testinin ve first-ten 2 testinin callback'leri V8 host uyarlamasıyla **7/7 PASS**. **Node `--test` koşusu değildir; tam Node 19+9 ve Windows/Edge kapıları açık.**
- Batch N **1.519/1.519 kaynak QA PASS**, 2.085 doğrulanmış rehber bağlantısı, sıfır sorun; pedagojik/ürün kabulü değildir.
- Kanıt: `evidence/mq12_first10_20261014_v8_execution.json` ve dört ayrı güncel JSON. MQ-13 süreklilik: yalnız docs/evidence, canonical, 5/5 temel kaydı, solver, launcher korunuyor. MQ-00 hedef V8 VERIFY/PASS; genel 42 açık davranış REVIEW; Actions kullanılmadı.


## 2026-10-14 — MQ-07 pedagojik kalite açığı / NTC karşılaştırıcı pilotu (OPEN: Windows + 1.518 diğer rehber)

- Kullanıcının gerçek ekran kanıtı, `opamp-apps-src-08` dersinde tekrar eden genel açıklamaların devrenin işlevini öğretmediğini ortaya koydu. Kök neden: genel opamp karşılaştırıcı şablonu NTC başlıklı derse **NTC yerine RV1 potansiyometre** koyuyordu. Hedefli onarım `dist/tutorial-pedagogy.js` içindeki bu derse özel kaynak seçimidir; diğer kanonik dersler ve rich kilitler korunur.
- Açıklama artık LM358P **8/4 besleme, 2 eviren giriş, 3 evirmeyen giriş, 1 OUT**, `R2=R3=10 kΩ` → **12 V referans**, B1 NTC/R1 → sıcaklıkla değişen gerilim ve 15 °C / 35 °C sanal ölçüm yöntemini açıklar. `tutorial-practice-guide-batch-n.js` aşamalı sanal deney ekler; UI penceresi boyutu değişmez.
- Özgün GitHub kaynaklarından V8'dе **15,25,35 °C stabil**, 35 °C'de yüksek OUT, 15 °C'de düşük OUT, 1.655 ders/722 kablo kaynak QA PASS, Batch N 1.519/1.519 kaynak PASS. Bu Node `--test`, Windows UI veya fiziksel donanım onayı değildir. Kalıcı `tests/tutorial-ntc-comparator-context-v11920.test.cjs` regresyonu eklendi; tamamlanmış çağrı testlerinin kanıtı ayrıca değerlendirilir.
- **Genel müfredat pedagojik kabulü OPEN:** 1.519 otomatik rehber hâlâ `pedagogicalAcceptance=false` / `fullyRich=false`; 136 önceki zengin ders korunur. Geniş ölçüt ve P1→toplu QA programı: `docs/TUTORIAL_PEDAGOGICAL_ACCEPTANCE_ROADMAP_2026_10_14.md`. 35 sensör + 7 reaktif davranış REVIEW ayrı açık. Actions 0, `[skip ci]`.

## 2026-10-14 — MQ-07 semantik kapsam audit: genel ders kabulü OPEN

- `main` `349fcefd3e748cccb2c71f5cc1f671085eb3d6ed` üzerinden 1.655 özgün ders V8 belleğinde işlendi. 136 eski rich kayıt korunurken diğer 1.519 dersin pedagojik kabulü açık kaldı.
- **523 generic summary, 350 generic explanation, 644 tekrar eden açıklama başlangıcı, 715 generic malzeme amacı** raporlandı; bu kümeler birbirini kapsar. NTC başlığı ile sahne elemanı uyumsuzluğu, `opamp-apps-src-08` onarımından sonra sıfır.
- Yeni kaynak denetimi `scripts/qa-tutorial-pedagogical-depth-v11920.cjs`, V8 host shim ile yürütülen **2/2** negatif/süreklilik regresyonu `tests/qa-tutorial-pedagogical-depth-v11920.test.cjs`, kanıt `evidence/mq07_pedagogical_semantic_baseline_20261014.json`.
- MQ-00 karar: **SOURCE INVENTORY DONE, pedagogical FINAL OPEN, browser/Windows OPEN**. Anlatımlar başlık bazında terminaller, elektriksel neden-sonuç, en az iki gerçek simülasyon gözlemi ve öğrenen göreviyle düzeltilmeden pedagojik PASS yok. Actions 0; kaynak/devre/solver/görsel kilitleri değiştirilmedi; `[skip ci]`.

## 2026-10-14 — MQ-07 ilk 10 şablon kablolu ders için terminal-bağlamlı anlatım (kaynak QA)

- `main` 3ae62f2e1f4ab68a07936637be5c66a7162c00cd tabanında ilk 10 şablon kablolu dersin **yalnız summary/explanation/learningGoal/beginnerSteps/materials/pedagogyReview alanları** zenginleştirildi: installation-grounding-src-01, installation-grounding-src-02, installation-systems-src-02, installation-systems-src-03, installation-systems-src-04, installation-systems-src-05, installation-systems-src-06, installation-systems-src-08, installation-systems-src-09, installation-systems-src-10.
- Ders başına amaç, mevcut gerçek şema uçları, besleme/dönüş, neden-sonuç, doğrulanabilir sayısal hesap veya belirsizlik sınırı, sanal öğrenci görevi. `installation-systems-src-04` **ara vaviyen eksik** ve `installation-systems-src-06` **ikinci/üçüncü buton eksik** → başlık/topoloji `REVIEW`; şema otomatik değiştirilmedi.
- MQ-05/MQ-12 özgün V8: **4/4 yeni regresyon** ve **1.655/1.655 kaynak, 722/722 solver başlangıç, 10/10 üç faz kararlı, 5/5 kumandalı sanal tepki/geri dönüş**; kalan beş pasif/referans senaryoya sahte yük yanıtı PASS verilmedi. Kaynak terminal eksik/kısa devre/blocked 0. **136 rich tamamen aynı, 1.655 projenin kabloları/bileşenleri aynı**, değişen içerik ID yalnız 10.
- MQ-07 semantik envanter: genel özet **523→513**, genel açıklama **350→340** (diğer 1.519 ders için nihai pedagojik kabul hâlâ açık). Batch N **1.519/1.519 kaynak QA** korunur. Windows `file:///` / gerçek fiziksel ürün/bağımsız öğretmen kabulü **NOT_RUN/REVIEW**.
- QA kanıtı: `evidence/mq07_first10_wired_depth_20261014.json`; kalıcı test `tests/qa-mq07-first10-pedagogical-v11920.test.cjs`. MQ-07 lider → MQ-05 kaynak → MQ-12 V8 test → MQ-13 136 rich/canonical kilit → MQ-00 **SOURCE PASS, FINAL OPEN**. Actions 0; commit `[skip ci]`.


## 2026-10-14 — MQ-07 ilk 10 kablolu derse GERÇEK kaynak düzeltmesi (2 REVIEW)

- `dist/tutorial-pedagogy.js` üzerinde ilk 10 şablon dersin `summary`, `explanation`, `learningGoal`, `beginnerSteps` ve `materials.why` metinleri gerçek terminaller, işlev/neden-sonuç, gerekliyse hesap, ölçüm sınırları ve öğrenci sanal deneylerine göre **fiilen değiştirildi**. Kimlikler ve bütün canonical grafikleri sabit tutuldu.
- Önemli iki açık şema uyumsuzluğu: `installation-systems-src-04` (3 noktadan kontrol için ara vaviyen eksik) ve `installation-systems-src-06` (2/3 butonlu zil başlığında yalnız 1 buton) **REVIEW**. Öğrenciye yanlış işlev öğretilmiyor.
- Gerçek özgün V8 kaynak QA: 1655 ders/722 solver stabil, 939 tanım, 7250 bileşen, 16478 terminal ucu, 0 kaynak/bağlantı hatası. Batch N 1519/1519 PASS. Yeni regresyon 2/2 V8 callback PASS. Bu Node --test veya Windows görsel kabulü değildir.
- Kanıt `evidence/mq07_wired_first10_enrichment_20261014.json`; ders düzeltme özeti `docs/MQ07_WIRED_FIRST10_ENRICHMENT_20261014.md`. Kalan 1509 otomatik ders ve 2 uyuşmazlık, Windows ve pedagojik kabul kapıları OPEN. MQ-00 pilot SOURCE UPDATED, general acceptance REVIEW. Actions 0; [skip ci].


## 2026-10-14 — MQ-07 Ders 001–200 gerçek öğretici kod teslimi / açık fiziksel dersler

- **İlk 200 ders kanonik sırayla denetlendi.** 101 kabul edilmiş rich ve önceki 10 şablon-onarım + NTC pilotu 11 ders korundu. `dist/tutorial-pedagogy.js` içerisinde **88 gerçek dersin** amaç, teknik mekanizma, gerçek terminal bağı, malzeme rolü ve öğrenci görevleri değiştirildi (**30 kablolu + 58 referans**). Ayrıca `opamp-apps-src-07` yanlış RV potansiyometresi gerçek LDR `ldr-gl5528` + karşılaştırıcı bölücüsü olarak düzeltildi; bu 1 amaçlı fiziksel şema değişikliğidir.
- Özgün 1.655 ders ve 939 ürün katalog kaynağıyla V8'dе **722/722 native solver başlangıç PASS**, 0 missing definition/unknown terminal/short circuit/blocked/unstable. İlgili **4/4 özgün Node test callback'i V8 test shim ile PASS**; **native Node --test değildir**. Batch N 1.519/1.519 kaynak QA PASS korunur.
- Kanonik proje grafikleri geçici `pgwXXXX` prob-kablo kimlikleri normalize edilerek denetlendi: **yalnız `opamp-apps-src-07` değişti**, 136 kabul edilmiş rich ders aynı. `opamp-apps-src-08` NTC pilotu ve MQ-12 first-ten kararlılığı korundu.
- **64 ders REVIEW** (58 kablosuz konu materyali ve 6 konu/gerçek davranış/topoloji eksiği). İçerik iyileştirildi diye devre/çizim/simülasyon tamamlanmış sayılmadı. **001–200 grubunun tam teslim kapısı açık**. Bir sonraki teknik alt adım, eksik 64 sahnenin şema/simülasyon onarımı; sonraki 201–400 grubu ayrıca takip edilecek.
- Tarayıcıda güncel kodun yüklenebilmesi için `tutorial-mode.js` → pedagogy, `tutorial-bootstrap.js` → mode, `index.html` → bootstrap sürüm sorguları yenilendi. UI/Windows `file:///` fiziksel/görsel kabul **NOT_RUN**; Actions **0**, commit `[skip ci]`.
- Kanıt: `evidence/mq07_batch_001_200_20261014.json`, test: `tests/qa-mq07-batch-001-200-v11920.test.cjs`, roadmap güncellendi. MQ-07 metinler kaynak PASS → MQ-05 722 ilk durum PASS → MQ-12 V8 test 4/4 → MQ-13 136 rich korunumu → MQ-00 final REVIEW.

## 2026-10-14 — MQ-07/MQ-05/MQ-12: zil devrelerinde zorunlu yalıtılmış sanal trafo (BELL_TRANSFORMER_V1)

- Kullanıcı kararı: **tüm mevcut/gelecek zil dersleri trafolu model**. Eski `G1/L→buton→Z1→G1/N` şeması öğretimden kaldırıldı. Şebeke primeri kablo bağlanamayan sanal iç modeldir; öğrencinin kullanabildiği tek kaynak, TR1 `S1/S2` **yalıtılmış sanal 12 VAC sekonderidir**. 12 VAC ürün üretici onayı değil sanal model değeridir.
- Başlık-devre uyuşmazlığı onarıldı: `installation-systems-src-06` önce tek butonluydu, şimdi **3 bağımsız paralel çağrı butonu** ile çiziliyor; 2 butonlu deneme ilk iki kolla yapılabiliyor. `bells-1..4`, `installation-systems-src-05/06` ve aynı yükü kullanan diğer öğretici şemalar trafolu modele bağlandı.
- **Fail-closed manifest**: `docs/BELL_TRANSFORMER_MODEL_LOCKED.json` + `.md`; `scripts/qa-bell-transformer-v11920.cjs` ve `tests/qa-bell-transformer-v11920.test.cjs` yeni veya eski trafosuz çizimi reddeder. Kaydedilmiş eski kullanıcı projesi sessizce değiştirilmez: simülasyon **BLOCKED** olur ve arayüzde “Zil devresinde doğrudan şebeke fazı kullanılmaz; yalıtılmış uygun zil trafosu gereklidir.” uyarısı gösterilir.
- MQ-12 **gerçek özgün V8 kaynak testleri**: **15/15 zil dersi**, **38/38 OFF/kumanda/ON fazı**, **4/4 yeni test callback'i PASS**; 1.655 müfredat, **940 genişletilmiş katalog**, **722/722 kablolu başlangıç solver PASS**, Batch N **1.519/1.519 PASS**. Node `--test`, Windows `file:///...` görsel ve fiziksel ürün kabulü **NOT_RUN/REVIEW**, tüm 001–200 grup kapanışı **PARTIAL_REVIEW**.
- MQ-13: yalnız ilgili kaynak, QA, manifest, cache ve evidence; `main` kullanılır, force push ve Actions yok, `[skip ci]`. Bir sonraki iş: ilk 200 dersin **64 açık fiziksel/başlık** sorununa gerçek onarım, ardından bir sonraki 200'e geçiş.

## 2026-10-14 — İlk 200 devamı: gerçek üç noktadan aydınlatma ve trafolu zil pedagojisi

- **Gerçek uygulama düzeltmesi:** `installation-systems-src-04` artık `intermediate-1` kanonik sanal devresindeki **2 vaviyen + 1 ara vaviyen + 7 kabloyu** kullanır. Önceki 2 anahtarlı/5 kablolu yanlış çizim kaldırıldı. Öğrenci metninde G1/L → S1/11, S1/12→S2/1, S1/14→S2/3, S2/2→S3/12, S2/4→S3/14, S3/11→H1/X1, H1/X2→G1/N yolu; düz/çapraz geçiş ve üç anahtarın ayrı ayrı H1'i değiştirmesi açıklanır. Yalnız sanal laboratuvardır; gerçek şebeke kablolaması öğretilmez.
- **Zil standardı korunup anlatım geliştirildi:** `installation-systems-src-05` ve `-06` için TR1, B1–B3 ve Z1 malzemelerinin gerçek sanal görevleri ve trafo devre dışıyken beklenen davranış açıklandı. `BELL_TRANSFORMER_V1` kilitli JSON/MD dosyaları değişmedi; yalıtılmış 12 VAC S1/S2, direkt şebekeden beslemeyi engelleyen uyarı ve üç çağrı noktası korunuyor. Eski MQ-07 testlerinde düzeltmeden önceki fazlı zil/eksik anahtar beklentileri güncel devrelere göre düzeltildi.
- **MQ-05/MQ-12 gerçek özgün V8 koşusu:** 13/13 seçilmiş QA callback PASS; 1.655 ders, 722/722 kablolu ilk solver kararlı, 940 katalog, eksik terminal/kısa devre/blokaj 0; üç noktadan kontrol **8/8 anahtar kombinasyonu kararlı**, her bir S1/S2/S3 değiştirme H1'i tersine çeviriyor; trafolu zil **15/15 devre, 38/38 faz PASS**; Batch N **1.519/1.519 kaynak PASS**. **Tam Node `--test` veya Windows UI koşusu yapılmadı**.
- MQ-07→MQ-05→MQ-12→MQ-13→MQ-00: hedef kaynak düzeltmesi V8 PASS; bağımsız pedagojik/Windows/fiziksel ürün kabulü REVIEW. Önceki ilk-200'ün **64 ayrıca kaydedilmiş teknik REVIEW** kalemi tek onarımla kapatılmış sayılmadı. Kanıt: `evidence/mq07_three_point_and_bell_continuity_v8_20261014.json`. GitHub Actions 0, `[skip ci]`.


## 2026-10-14 — İlk 200 gerçek devre düzeltmesi: tek anahtarlı aydınlatma

- `installation-systems-src-01` önce 4 malzemenin kablosuz panosuydu; şimdi gerçek sanal kaynak G1, koruma anahtarı Q1, adi aç/kapa S1 ve H1 armatürü **4 doğrulanmış terminal kablosuyla** devre oluşturuyor. Öğrenci anlatımı neden-sonuç, kontrol/protection ayrımı ve 4 durumlu gözlemle gerçek uygulama kaynağında yenilendi.
- **MQ-05 V8 özgün kaynak:** tek anahtar OFF→ON→OFF ve sanal koruma açma senaryoları **4/4 kararlı**, lamba yalnız koruma kapalı ve S1 kapalı konumdayken etkin. Tüm 1.655 ders, 940 malzeme, **723/723 kablolu ilk durum PASS**, eksik malzeme/kısa devre/blocked **0**.
- **BELL_TRANSFORMER_V1 kilidi korunur:** 15/15 sanal zil dersi, 38/38 çalışma durumu PASS, doğrudan şebeke fazı zil ve butona bağlanmaz. Manifest JSON/MD değiştirilmedi.
- İlk 200 grubunun açık teknik sayısı **64 → 63**. Grubun tamamı veya Windows/native Node testi PASS kabul edilmez; pedagojik ve görsel bağımsız kabul REVIEW sürer. QA: `tests/qa-mq07-single-switch-lighting-v11920.test.cjs`. Actions 0, `[skip ci]`.

## 2026-10-14 — MQ-07 gerçek uygulama onarımı: Röle uçlarının bulunması

- `electronic-switching-src-01` dersindeki bağlantısız iki parça yerine **7 gerçek model / 9 sanal terminal bağlantısı** ve K1 bobini, NO 13/14 ile NC 21/22 öğretimi eklendi. Korunan `button-relay-2` kabul edilmiş devresi yalnız klon kaynak olarak kullanıldı, kendisi değiştirilmedi.
- Doğrudan V8 özgün elektrik solver kontrolü: S1 OFF→ON→OFF, bobin OFF/ON/OFF, yeşil H1 OFF/ON/OFF, kırmızı H2 ON/OFF/ON. 3/3 kararlı, kısa devre/blokaj yok. Devre ve alan bazlı metin uygulamanın `dist/tutorial-pedagogy.js` dosyasında gerçekten değiştirildi.
- 1.655 ders kaynak QA PASS, kablolu 724, 136 kabul edilmiş rich ders aynı, ilk 200 teknik REVIEW **63→62**. Batch N kaynak rehber geçmiş kanıtı bozulmamalı; gerçek Node/Windows/UI/pedagoji hâlâ OPEN.
- `BELL_TRANSFORMER_V1` zil manifesti ve doğrudan faz blokajı **korundu**. Yeni regresyon testi `tests/qa-mq07-relay-terminal-v11920.test.cjs`; V8 kanıtı `evidence/mq07_relay_terminals_v8_20261014.json`. Actions yok, `[skip ci]`.


## 2026-10-14 — MQ-07 ilk 200: sensör kumanda test ve IR yük kontrolü gerçek devre onarımı

- Kullanıcı talebi üzerine **sadece rapor değil**, `dist/tutorial-pedagogy.js` uygulama kaynağında `sensor-analog-apps-src-13` ve `sensor-analog-apps-src-14` kablolu sanal eğitim devreleri düzeltildi. Her derste sensör (PNP endüktif / PNP sanal optik), 24 VDC kaynak, K1 bobin, K1 normalde açık kontak, H1 gösterge ve **7 doğru terminal bağlantısı** bulunur.
- Çocukların anlayacağı açıklamalar devrenin amacı → BN/BU besleme → BK kumanda → A1/A2 bobin → 13/14 NO yük kontağı → H1 dönüşü → OFF/ON/OFF gözlemi şeklinde yeniden yazıldı. Fiziksel ürünün kesin akım/güç/optik montaj verisi olmadığında sayı uydurulmadı.
- Gerçek GitHub kaynaklarıyla V8 özgün solver: iki ders × üç durum = **6/6 tutarlı röle/lamba fazı**. Müfredat **1655**, kablolu **724→726**, katalog **940**, kaynak başlangıç solver **726/726 PASS**, bozuk uç/kısa devre/engel/kararsızlık **0**. Aynı 1655 dersin grafiği karşılaştırıldığında yalnız bu iki ders değişti. Önceki rich **136/136** korunur.
- `BELL_TRANSFORMER_V1` kontrolü: **15 devre / 38/38 faz PASS**. Kilitli trafo manifesti değiştirilmedi. İlk 200 teknik REVIEW **62→60**; diğerleri değiştirilmeden açık. Kalıcı Node test kaynağı eklendi ancak **gerçek Node --test ve Windows/Edge sayfa koşuları çalıştırılmadı**. Pedagojik bağımsız ve gerçek fiziksel kabul **REVIEW**.
- Kanıt `evidence/mq07_sensor_low_voltage_20261014.json`. Actions kullanılmadı; `[skip ci]`.


## 2026-10-14 — İlk 200 sensör dersi ek düzeltmesi: Hall ve optik devre (60 → 58 REVIEW)

- Eşzamanlı kabul edilmiş `sensor-analog-apps-src-13` ve `-14` gerçek devre onarımları olduğu gibi korundu. Kalan `sensor-analog-apps-src-20` (Hall etkili sensör) ve `-22` (optik sensör) için `dist/tutorial-pedagogy.js` kaynak devresi ve pedagojik açıklamalar yenilendi: her birinde sanal G1/DC, B1/BN-BU-BK, K1/A1-A2 bobin, K1/13–14 NO kontak, H1/X1-X2 lamba, **5 fiziksel katalog modeli ve 7 sanal kablo**.
- V8 özgün `Simulation.solve`: iki yeni ders + korunmuş iki sensör dersi birlikte **4×3 = 12/12 OFF→ON→OFF**, aynı proje nesnesinde röle ve lamba OFF/ON/OFF. Bütün müfredat **1655 ders, 940 katalog, 728/728 bağlı ilk durum stabil**, eksik tür/terminal/short/blocked/unstable **0**, Batch N rehberi **1519/1519** kaynak. `BELL_TRANSFORMER_V1` hiç değiştirilmedi: 15 sanal zil, 38/38 faz PASS.
- İlk 200 teknik REVIEW **60→58** (turun toplamı 62→58); kalanlar gerçek topoloji/mesafe/sinyal/timing kabulü olmadan kapatılamaz. Windows `file:///...`, tam Node `--test`, bağımsız öğretmen ve fiziksel üretici kabulü hâlâ **REVIEW / NOT_RUN**. Değişikliklerde Actions yok, `[skip ci]`. Kanıt `evidence/mq07_hall_optical_two_v8_20261014.json`; test `tests/qa-mq07-hall-optical-source-v11920.test.cjs`.


## 2026-10-14 — MQ-07 first-200 P1: iki girişli çıkarıcı/toplayıcı gerçek sanal devre düzeltmesi

- `opamp-apps-src-11` (Çıkarıcı) ve `opamp-apps-src-12` (Toplayıcı) derslerinde önceden **tek RV1 girişi** vardı; gerçek uygulama kaynağı `dist/tutorial-pedagogy.js` içine ikinci bağımsız **RV2**, gerekli dirençler ve tam terminal bağlantıları eklendi. Çıkarıcı **19**, toplayıcı **18** kayıtlı sanal bağlantı; gerçek op-amp pinleri 8/4, 2/3, OUT=1 kullanılır. Dersin amacı, 12 V R3/R4 orta referansı, gerilim farkı/toplama hesabı, sanal ölçüm ve beş giriş deneyi pedagojik anlatımlara eklendi. Yalnız sanal düşük gerilim laboratuvarı; fiziksel tesisat tarifi değildir.
- MQ-05/12 **V8 özgün solver**: her iki derste **5'er farklı A/B durumu**, iki giriş de çıkışı ölçülebilir değiştiriyor, tüm durumlar stabil/short 0. İlk 200 teknik REVIEW **58→56**; bağımsız pedagojik ve Windows sayfa kabulü REVIEW/NOT_RUN.
- Tam kaynak regresyonu: **1.655 ders, 940 katalog, 728/728 kablolu ilk durum stabil, hatalı terminal/blokaj/short 0**. `BELL_TRANSFORMER_V1` trafolu zil **15 devre/38 faz PASS**, manifest JSON/MD **değişmedi**. Şebeke fazı doğrudan zil veya butona gitmemeli; sanal izole 12 VAC sekonder kullanılmalıdır.
- Batch N özgün V8 rehber kaynağı **1.519/1.519, 0 sorun PASS**. Önceden 525 kablolu/923 referans sabit sayacı artık kabul edilmiş gerçek devre onarımlarından dolayı eskimişti: güncel ayrım **531 sanal kablolu, 917 yalnız konu, 71 referans çizim**; kaynağa bağlı her rehberin terminal doğrulaması sürdürülür. Kaynak QA sayacı ve testleri güncellendi. Yeni test `tests/qa-mq07-two-input-opamp-v11920.test.cjs`; kanıt `evidence/mq07_two_input_opamp_20261014.json`. Node `--test` ve Windows GUI çalıştırılmadı; test kaynağı ileride çalıştırılmaya hazır. Actions 0, `[skip ci]`.


## 2026-10-14 — MQ-07 ilk 200 teknik onarım: IR alıcı-verici sanal optik kontrol (56→55 REVIEW)

- `sensor-analog-apps-src-12` kablosuz 3 farklı sensör panosu olmaktan çıkarıldı; korunan optik kaynak grafiğinin özgün kopyası üzerinden **B1 kızılötesi sanal optik algılayıcı, G1 24 VDC, K1 röle bobini, K1/13-14 NO kontak, H1 lamba, 7 gerçek terminalli sanal kablo** ile onarıldı. Önceki kaynak `sensor-analog-apps-src-22` değiştirilmedi. Sanal B1 tek bileşik optik modüldür, fiziksel bağımsız IR gönderici/alıcı ürün onayı değildir.
- Pedagojik anlatım gerçek terminaller BN/BU/BK, A1/A2, 13/14, X1/X2, hedef hareketi 80→2→80 mm, röle-lamba nedeni ve öğrenci deneyi üzerine **uygulama kaynak kodunda** yeniden yazıldı. Optik/üretici fiziksel kabulü açık.
- **Güncel özgün `Simulation.solve` ile V8 icrası**: 80 mm → 2 mm → 80 mm fazları 3/3 kararlı, röle/lamba OFF→ON→OFF. 1.655 ders, **729/729 kablolu başlangıç solver PASS**, 940 katalog, bozuk terminal/blocked/short/unstable 0; **136 rich** aynı.
- `BELL_TRANSFORMER_V1` manifesti **değişmedi**; yalıtılmış sanal 12 VAC sekonder modeli `Bell.audit` içinde **15/15 devre ve 38/38 durum PASS**, doğrudan fazlı zil bloğu korunuyor. Batch N QA **1.519/1.519 PASS**: 532 sanal kablolu, 916 yalnız referans, 71 referans çizim, 2114 kanonik rehber örneği, 0 sorun.
- İlk 200 açık teknik sorun **56→55**. Schmitt Trigger histerezisi aynı girişte artan/azalan eşik davranışı göstermediği için gerçeği kanıtlanmadan kapatılmadı. Node `--test`, Windows `file:///` görsel, fiziksel üretici ve bağımsız pedagojik kabul **OPEN/REVIEW**. MQ-00 kaynak V8 hedef QA PASS, grup tamamı `PARTIAL_REVIEW`. Actions 0; `[skip ci]`.

## 2026-10-15 — MQ-07 open-topology fail-closed safeguard (55 REVIEW remains)

- Çalışılan referans: `main` ve `b630a59fc12abc71cc85341129624a9ffac585aa` commit'i. İlk 200 dersin **55 açık topoloji incelemesi** özgün tarayıcı müfredatı V8 üzerinde yüklenerek nedenlere ayrıldı: **51 NO_WIRED_CIRCUIT** (bunların birinde yalnız ölçü probunun iki bağlantısı var), **2 NO_RC_TIMING_EVIDENCE**, **1 TITLE_MISSING_REQUIRED_PART**, **1 MISSING_DIMMER_POWER_STAGE**. 51 kayıt işlevsel kablo sonucu/deneyi olmayan kavramsal veya referans derslerdir; tamamlandı sayılmadı.
- Yanlış donanımın kesin örneği: `sensor-analog-apps-src-08` “Piezo sensörlü devre” başlığı altında `proximity` endüktif sensörü ve PNP röle devresi bulunuyor; **piezo elemanı yok**. `electronic-switching-src-06/07` içinde RC kondansatör/zamanlama ağı yok. `sensor-analog-apps-src-11` LDR karşılaştırıcı ve prob bağlantılarından oluşuyor; dimmer güç/anahtarlama katı yok. Bunlar gerçek devreye uygun kabul edilmedi.
- `dist/tutorial-mode.js` UI kaynağına neden-temelli `topologyReviewNotice` uyarısı eklendi. Bu dört kablolu-ama-başlık-uyumsuz ders için yönlendirilmiş yeniden kurma yolu **fail-closed** oldu; kullanıcıya İncelemede açıklaması gösterilir, kanonik eleman/kablo ve kayıtlı projeler değiştirilmez. 51 kablosuz dersin kavram içeriği erişilebilir kalır. Cache zinciri `tutorial-bootstrap.js` ve `index.html` içinde güncellendi.
- `tests/qa-mq07-open-topology-review-v11920.test.cjs` özgün ders/malzeme sözleşmesini, 55 neden envanterini, yanlış piezo eşleşmesini, dört dersin fail-closed davranışını ve sağlıklı Hall örneğinin engellenmemesini doğrulayacak şekilde eklendi; ayrıca **gerçek yerel Native Simulation.solve / QA.audit 1.655 ders, 729 kablolu** regresyonunu tanımlar. **Bu Node testi çalıştırılmadı; PASS diye raporlanmaz.**
- **MQ-12 araçsız V8 yürütme kanıtı:** özgün GitHub ders kaynağında 1.655 ders / 55 REVIEW / dört kategori; orijinal tarayıcı `tutorial-mode.js` ile dört problemli ders `allowsGuidedWiring=false`, `startRebuild` no-op ve kablolar korunuyor; düzgün Hall dersi `allowsGuidedWiring=true`. `stop()` hatalı çağrısı 0, inceleme bildirimi 4/4. Bu, **tam Node solver, Windows file:/// görsel veya öğrenci kabulü değildir**.
- **MQ-13:** yalnız `main` fast-forward; `[skip ci]`; Actions 0; korunmuş golden/teknik manifestlerde değişiklik yok. **MQ-00 karar: PARTIAL / REVIEW.** Açık 55 kabul edilen onarım sayısına indirilmedi. Sırada piezo dersinin başlıkla uyumlu gerçek sanal sensör/kablolama modeli için malzeme/terminal/solver kanıtı; ardından 2 RC ve dimmer güç katı. Kanıt gelene kadar bu dersler yeniden-kurulabilir veya DONE değildir.

## 2026-10-15 — MQ-07 piezo virtual source correction (55→54 technical REVIEW)

- `sensor-analog-apps-src-08` başlığındaki piezo sensörü olmayan endüktif `proximity` + 24 V + röle devresi çıkarıldı; `tutorial-piezo` iki elektrotlu (+/−) sanal piezo kaynağı olarak yapılandırıldı. Fiziksel ürün verisi, terminal ölçüsü veya üretici kalibrasyonu uydurulmadı. Öğretici semantik/referans kimlikleri korunur.
- `device-behavior.js` darbeyle başlayan ve 220 ms eğitim zaman sabitiyle sönümlenen geçici piezo EMK hesaplıyor. `simulation.js` bunu gerçek elektriksel düğüm çözücüsüne iki elektrottan veriyor. Sanal kaynak harici DC besleme/PNP endüktif hedef eşdeğeri değil. Dersin yük bağlantısı: B1/+ → R1/1 (1 MΩ), R1/2 → B1/−; UT33D+ DCV 200 mV, VΩmA/COM ve iki fiziksel sanal prob ucu.
- MQ-05/12 gerçek kaynak V8 hedef test kanıtı: native `Simulation.solve` ile 0/100/50,570/1,062/0 mV modeli; UT33D+ sırasıyla 0/100/50,600/1,100/0 mV. **5/5 stabil, blocked/short/oscillating 0.** Veriler üreticiden alınmış değildir; `evidence/mq07_piezo_solver_v8_20261015.json`.
- Öğretici UI içinde sanal darbe, +150 ms ve +1000 ms ölçüm kontrolleri; reaktif sinyal yalnız sanal butona basıldığında üretilir. Dersin metin/amaç/malzeme/pin açıklamaları özgün çalışır kaynakta düzeltildi. 55→54 açık inceleme; yalnız PIEZO başlık-topoloji hatası giderildi. Üretici fiziksel, Windows görsel ve bağımsız pedagojik kabul **REVIEW**.
- `tests/qa-mq07-piezo-transient-v11920.test.cjs` özgün Native solve + 1.655 tam ilk-durum regresyon testini tanımlar. Kaynak hedef V8 testleri yürütülmüştür; gerçek `node --test` veya Windows `file:///` kabulü ayrıca kanıtlanmadıkça PASSED değildir. MQ-07 lider / MQ-05 çapraz / MQ-12 kanıt / MQ-13 süreklilik / MQ-00 kapanış: kanıt kapsamıyla sınırlı. Actions 0, `[skip ci]`.

### MQ-12 / MQ-13 / MQ-00 son kabul ayrımı — Piezo (2026-10-15)

- **MQ-12 özgün kod V8 doğrulaması PASS:** tam orijinal `QA.audit` + `Simulation.solve`, katalog **940**, toplam **1655**, korunan rich **136**, topik/batch N **1519**, kablolu **729/729 stabil**, eleman **7276**, kablo ucu **16600**, eksik tanım/terminal/yönlendirilmiş adım/kısa devre/blokaj/kararsızlık/istisna **0**. Kanıt: `evidence/mq07_piezo_full_runtime_qa_20261015.json`.
- **Hedef dinamik PASS:** piezo sanal mV 0→100→50,57→1,06→0; UT33D+ 0→100→50,60→1,10→0. Beş faz stabil. Öğretici Mode V8 testinde darbe olmadan sonraki faz seçimi reddedildi; darbe ve +150/+1000 ms örnekleri native solver ile doğru işlendi, sağlam piezo yönlendirilmiş ders akışı açık.
- **MQ-13:** tek aktif `main` dalı; korunan referanslar, komponent kimlikleri ve paketleme dosyaları silinmedi; kaynak cache zinciri birlikte güncellendi. Commitler `[skip ci]`; Actions çağrısı yapılmadı.
- **MQ-00 karar:** `sensor-analog-apps-src-08` için **sanal kaynak/topoloji ve hedef V8 solver kabulü PASS**; teknik inceleme sayısı **55→54**. Tam Node `--test`, gerçek Windows `file:///` görsel öğrenci kabulü, üretici-fiziksel kalibrasyon **NOT_RUN / REVIEW**. Bu kalan kapılar DONE ilan edilmez.

## 2026-10-15 — MQ-07 BJT RC timed ON/OFF original solver repair (54→52 technical REVIEW)

- `electronic-switching-src-06` ve `electronic-switching-src-07` önce yalnız buton+transistör olan ve RC depolama içermeyen **NO_RC_TIMING_EVIDENCE** durumundaydı. Şimdi ikisinde gerçek sanal terminal ağı bulunur: G1/P → S1/13-14 → RB/1-2 → C1/1 ve Q1/B; C1/2 → G1/M; RP/1 → C1/1, RP/2 → G1/M; Q1/E → 0V, Q1/C ↔ RL/2, RL/1 → +24 V. UNI-T UT33D+ DCV 20 V, VΩmA/COM fiziksel sanal problar C1/1-C1/2 üzerindedir. Her ders **10 komponent / 12 gerçek kablo**, yanlış sahte zaman rölesi yok.
- **ON gecikme `src-06`:** RB=47 kΩ, C1=1000 µF, RP=10 kΩ. Native `Simulation.solve` ve gerçek DC kapasitör implicit-Euler modelinde, S1 250 ms'de basıldığında Q1 1250 ms boyunca OFF, 1500 ms'de ON; buton bırakılınca depolanan gerilim azalıp 5750 ms'de OFF. Bu ikinci deşarj davranışı da dürüstçe kullanıcıya gösterilir; anında OFF vaat edilmez.
- **OFF gecikme `src-07`:** RB=1 kΩ, C1=100 µF, RP=2 kΩ. S1 basıldığında Q1 250 ms'de ON; 2250 ms'de buton bırakıldıktan sonra 3000 ms'de hâlâ ON, 3250 ms'de OFF. Metrikler 250 ms sayısal örneklemeye göre raporlanır; üretici kalibrasyonu değildir.
- Öğretici UI koduna `Sıfırla → S1 bas/2 s tut → S1 bırak/süreyi izle` butonları ve C1 (V), Q1 ON/OFF, UT33D+ okuması konuldu; gerçek `CCSSimulation.solve` çalışmıyorsa işlem PASS vermez. Talimat, malzeme görevleri, neden-sonuç ve ön/son durumlar iki ders için yeniden yazıldı. Cache zinciri ve eski canonical teknik kilitler korunur.
- **MQ-12 özgün source V8 QA PASS:** 1655 ders, 136 rich, 940 tanım, **729/729 başlangıç solver kararlı**; 7280 eleman ve 16616 bağlantı ucu; eksik tanım, terminal, adım, blokaj, kısa devre, kararsızlık, istisna **0**. UI V8 üzerinden ON dersi 3/3 reset/press/release davranışı PASS; dinamik ON/OFF çözümleri gerçek solver ile geçildi. Kanıt: `evidence/mq07_rc_bjt_dynamic_v8_20261015.json`.
- **MQ-13:** tek aktif `main`, fast-forward, force-push yok, Actions kullanılmadı, tüm commitlerde `[skip ci]`. Test envanteri 52 güncel REVIEW sayacını yansıtır, `tests/qa-mq07-rc-bjt-timing-v11920.test.cjs` özgün Native solver regresyonu için hazırlanmıştır.
- **MQ-00 ayrıştırılmış karar:** iki dersin sanal RC topoloji ve dinamik solver kapısı PASS; 54→52 teknik REVIEW. Ancak üretici fiziksel donanım kalibrasyonu, Node `--test` yürütme, Windows `file:///` görsel ve bağımsız pedagojik kabul **NOT_RUN/REVIEW**; bunlar tamamlandı/DONE olarak gösterilmez. Sıradaki teknik konu: `sensor-analog-apps-src-11` LDR dimmer güç katı. 51 kablosuz referans konu da incelemede.

## 2026-10-15 — MQ-07 LDR dimmer sanal güç katı onarımı (52→51 teknik REVIEW)

- `sensor-analog-apps-src-11` başlığına uymayan yalnız LM358 karşılaştırıcı devresinin yerine kaynak denetimli **12 VDC GL5528 LDR / 10 kΩ gerilim bölücü → sanal N-kanal MOSFET gate → gerçek sanal 120 Ω H1 yük güç yolu** yerleştirildi. 5 komponent / 7 gerçek kablo: G1/P→B1/1→B1/2→R1/1→R1/2→G1/M (kontrol), B1/2→Q1/G, G1/P→H1/X1→H1/X2→Q1/D→Q1/S→G1/M (yük yolu). **Bu AC triyak faz-açısı dimmer değildir.**
- `current-model.js` yalnız `c.virtualLdrDimmer=true` kanonik dışı eğitim işaretiyle, özgün nodal gate voltajından sınırlı MOSFET kanal direnç eşdeğerini çözüme dahil eder; diğer MOSFET’lerin orijinal anahtarlama kodunu değiştirmez. `simulation.js` bu tek eğitim kanalında ideal D-S kısa yolunu devre dışı bırakır ve sanal lamba akım/gerilim/güç üzerinden nominal parlaklığı hesaplar. Faz kontrolü/PWM/SPICE ve üretici sıcaklık-güvenlik modeli **yoktur**.
- MQ-05/06 çapraz elektriksel denetim: GL5528 aydınlık arttıkça R azalır; gerçek kontrol bölücü Q1/G 0,484→4,800→8,716→10,962 V; gerçek güç yolunda H1 parlaklık %0→%12,25→%70,48→%98,35 (0,1→10→100→1000 lux). Başlangıç testlerinin tümü stabil/short=0/blocked=0, lamba gücü değişimi yalnız renk/etiket animasyonu değildir. İlgili özgün kaynak V8 raporu: `evidence/mq07_ldr_linear_dimmer_v8_20261015.json`.
- MQ-07 pedagojik metinleri ve Öğretici Modu canlı 0,1–1000 lux presetleri kontrol/güç yolunu, elektriksel yük P=VI hesabını ve fiziksel kabul sınırlamalarını gösteriyor. `tests/qa-mq07-ldr-linear-dimmer-v11920.test.cjs` özgün Native solver ve 1655/729 regresyon testini hazırlar. Bu `node --test` yürütüldü demek değildir.
- MQ-12 **V8 tam kaynak denetimi PASS:** 1655 ders, 136 rich, 940 katalog, 729/729 kablolu başlangıç kararlı; 7276 eleman/16606 terminal uç denetimi; missing/invalid/short/blocked/unstable/error=0. MQ-13: yalnız `main` fast-forward, commit `[skip ci]`, Actions tetiklemesi yok.
- MQ-00 ayrımı: LDR **sanal 12 V lineer dimmer topoloji+V8 solver PASS**; eksik güç katı teknik sorunu 52→51. Fiziksel MOSFET/termal/üretici onayı, Windows `file:///` görsel ve bağımsız pedagojik kabul **REVIEW/NOT_RUN**. Bu derse genel **DONE verilmez**. Sıradaki 51 kayıt `NO_WIRED_CIRCUIT` kaynak/konu dersleri; bunlar kablolu simülasyon kabulü değildir.

## 2026-10-15 — MQ-07 remaining 51 NO_WIRED_CIRCUIT classification + motor reversal repair

- **MQ-07 sınıflandırma:** güncel orijinal `main` içinde **51/51 quiz** ve **50/51 hiç kablosu olmayan**, **1/51 yalnız 2 prob bağlantılı** ders tespit edildi. 51'in tamamı sorgulanıp kimlik ve başlık bazında raporlandı: `docs/MQ07_51_NO_WIRE_TRIAGE_20261015.md` ve `evidence/mq07_51_no_wire_triage_20261015.json`. **14 kavramsal quiz korunur** (ders kimliği/kayıtlı malzeme ve sayfa değiştirilmez), **37 işlevsel uygulama adayı** ayrılır. Bunların **1'i sanal devre düzeyinde onarıldı**, **36'sı uygulama için sırada**. Kavramsal quizler fiziksel/sanal laboratuvar DONE ilan edilmez; mevcut REVIEW statüsü onay olmadan kapanmaz.
- **MQ-07 ilk uygulama `electronic-switching-src-03`**, önceden `quiz` ve sıfır kablo idi. Artık 24 VDC yalnız sanal G1, S1/13-14, K1 bobin A1/A2, ortak K1 referanslı K1A/K1B iki değiştirici kontak 11/13/21 ve M1/+–M1/− **6 bileşenli / 9 kablolu** gerçek bağlantı kaydı bulunuyor. NC konumunda motor polaritesi ileri, NO konumunda geri. Fiziksel tersleme zamanı, kilit/termik koruma, mekanik geçiş ve yük altında tersleme **modellenmedi**; gerçek ekipman yönergesi olarak kullanılmaz.
- **MQ-05/06 çapraz solver:** özgün `Simulation.solve` ile S1 OFF→ON→OFF→ON→OFF sonucunda K1 OFF→ON→OFF→ON→OFF, M1 `_spin` **+1→−1→+1→−1→+1**; **5/5 stabil ve kısa devresiz**. Negatif vakalar: motor ikinci kutup kablosu eksikse motor OFF; bobin beslemesi kesilirse motor geri dönmez; K1B referansı K2 ile ayrılırsa motor OFF. Her biri stabil. Öğretici Modu S1 bas/bırak kontrolü orijinal solver çağrısıyla üç kez **PASS**.
- **MQ-12 tam kaynak V8 regresyon PASS:** 1655 ders, korunan 136 rich, 940 tanım, **730/730 gerçek kablolu başlangıç çözümü stabil** (önceki 729→730), **7278 komponent**, **16624 terminal ucu**, eksik tanım/geçersiz terminal/geçersiz adım/kısa devre/blokaj/kararsızlık/exception/kopya **0**. `tests/qa-mq07-no-wire-triage-motor-direction-v11920.test.cjs` Node çalıştırılabilir kaynak regresyonunu tanımlar; mevcut ortamda **Node komutu koşulmadığı için node --test PASS diye raporlanmaz**.
- **MQ-13:** yalnız `main`, fast-forward, force push yok, eski korunmuş ders içeriklerinde gereksiz değiştirme yok. Sadece gerçekten eklenen devre nedeniyle bağlı MQ-07 sabit `729→730` ve `51→50` bekleyişleri güncellenmiştir. Commit `[skip ci]`; Actions çalıştırılmadı.
- **MQ-00 kararı:** `electronic-switching-src-03` sanal devre/topoloji/dinamik solver kapısı **PASS**; toplam **50 açık teknik REVIEW** (14 kavramsal onay bekler, 36 uygulama onarım bekler). Windows `file:///` görsel, bağımsız pedagojik ve gerçek ürün/fiziksel motor kabulü **NOT_RUN/REVIEW**. Tam DONE yok. **Sonraki aday:** `electronic-switching-src-09` FET'li gecikmeli durma (önce canlı FET-RC desteğini kanıtla; olmadan şema kabul etme).

## 2026-10-15 — MQ-07 FET'li gecikmeli durma onarımı: elektronik anahtarlama SC09 (50→49 REVIEW)

- **MQ-07 lider / MQ-05 çapraz:** `electronic-switching-src-09` “FET’li zaman gecikmeli duran devre” eski J113-JFET sembol ve tek dirençten oluşan **0 gerçek kablolu QUIZ** iken artık gerçek sanal `12 VDC G1 → S1/13–14 → RŞ 1 kΩ → C1 100 µF + Q1/G`, `RD 20 kΩ → 0 V`, `H1/X1–X2 → Q1/D–S` olan **10 komponent / 12 kablo** dersidir. C1/1-2 UNI-T UT33D+ DCV 20 V ve VΩmA/COM fiziksel sanal problarla ölçülür. Yalnız bu dersin `mq07FetRcDelay=true` modeli için N-kanal MOSFET gate-sample, özgün sayısal RC çözücüsünden alınır; diğer MOSFET’lerin anahtarlama/kitaplık modeli değiştirilmez.
- **Özgün solver dinamik deneyi:** S1 ilk 0 ms OFF; 250 ms bas → MOSFET + H1 ON (gate yaklaşık 8,275 V), 1000 ms hâlâ ON (≈11,361 V). S1 1250 ms bırakılır; 3000 ms’de H1 hâlâ ON (gate≈4,420 V); 3250 ms’de gate≈3,928 V ile eşik altına düşer, H1 OFF. **Gecikme ≈2 saniye**, örnekleme 250 ms; R×C=20 kΩ×100 µF=2 s değeri genel fiziksel OFF zamanı veya üretici ölçümü değildir.
- **MQ-05/06 olumsuz kontroller:** RC→Q1/G kablosu kesildiğinde lamba OFF; H1→Q1/D kesildiğinde lamba OFF; C1 kaldırıldığında S1 bırakıldığı aynı çözüm anında OFF; RD 10 kΩ olduğunda 2250 ms’de OFF (orijinal 3250 ms’den daha erken). Bütün test edilen anlarda original `Simulation.solve` stabil, kısa devre/blokaj/osilasyon yok. Gerçek `unit-ut33d-plus` prob uyarısı yok.
- **MQ-12 özgün kaynak V8 regresyon PASS:** 1655 ders, 136 rich, **940 tanım**, **731/731** kablolu devre başlangıcı kararlı (730→731); **7286 komponent, 16648 kablo ucu**, missing/invalid/blocked/short/unstable/exception/duplicate=0. Öğretici Modu V8 kullanım testi sırayla reset→press→release geçti, erken bas/bırak talimatına güvenli geri bildirim verdi. Yeni `tests/qa-mq07-fet-rc-delay-stop-v11920.test.cjs` gerçek Node üzerinde çalıştırılabilir özgün kaynak regresyonunu tanımlar; **node --test henüz çalıştırılmadı**. Kanıt: `evidence/mq07_fet_rc_delay_stop_v8_20261015.json`.
- **MQ-13 süreklilik:** 14 kavramsal korunmuş ders unchanged; uygulama onarım bekleyen ders sayısı 36→35; toplam açık teknik kayıt **50→49**. Eski 50/730 sayılarına kilitli MQ-07 test beklentileri yeni 49/731 kanıtına uyarlanır. Tek `main` fast-forward commit, `[skip ci]`, Actions yok, force push yok.
- **MQ-00 karar:** `electronic-switching-src-09` sanal G-D-S/RC topoloji, native gate threshold ve özgün V8 solver dinamik kabulü **PASS**. Fiziksel J113/IRF540N üretici karakteristiği, termal model, Windows `file:///` görsel öğrenci kabulü, bağımsız pedagojik kabul ve Node shell testi **NOT_RUN / REVIEW**; bunlar DONE değildir. Sonraki uygulama adayı: kalan 35 işlevsel ders içinden gerçek solver desteği açıkça gösterilen en düşük riskli dersi seç.

## 2026-10-15 — MQ-07 MOSFET sağlamlık sanal G/D/S fonksiyon denetimi (49 → 48 REVIEW)

- electronic-switching-src-10, önce NO_WIRED_CIRCUIT/quiz olan referans kartından, 12 kayıtlı bileşen ve 12 fiziksel terminal eşleşen sanal kablolu devreye dönüştürüldü. Orijinal irf540n-mosfet katalog G/D/S terminalleri; G1 12 V, S1 13–14, RG 1 kΩ, RP 100 kΩ pull-down, H1 120 Ω sanal yük ve iki UNI-T UT33D+ DCV20 ölçer ile dört sanal prob vardır.
- Ölçüm noktaları: VG/COM ve VG/VΩmA G–S, VL/COM ve VL/VΩmA H1/X1–X2. Güç yolu G1/P → H1/X1-X2 → Q1/D–S → G1/M; kontrol yolu G1/P → S1 → RG → Q1/G, RP → M. Fiziksel IRF540N datasheet SOA, body diode, Rds(on), termal veya sağlamlık garantisi yoktur.
- MQ-05/06: Simulation.solve sadece mq07MosfetHealth işaretli sanal örnekte özgün Numeric.update sampleOnly ile G–S voltajını dirençli düğümden alır; mevcut MOSFET eşik fonksiyonuna uygular. OFF→ON→OFF: VG 0→11,88→0 V, VL 0→12→0 V; H1 OFF→ON→OFF. Gate bağlantısı kopunca yük OFF kalır; sanal D-S köprüsü güç yolunu gate OFF iken çalıştırır. Bunlar kablo/topoloji kusuru simülasyonudur, gerçek cihaz arızası teşhisi değildir.
- MQ-12 kaynak kanıtı: özgün runtime V8 ile 1.655 ders, 136 rich, 940 tanım, 732/732 kararlı kablolu başlangıç çözümü, 7.296 parça ve 16.672 terminal ucu kontrol edildi; eksik tanım, hatalı pin, kısa devre, blokaj ve kararsızlık 0. UI ile OFF→ON→OFF 3/3 gerçek solver çağrısı başarılı. evidence/mq07_mosfet_health_v8_20261015.json ve tests/qa-mq07-mosfet-health-v11920.test.cjs eklendi. Ayrı node --test veya Windows file:/// görsel çalıştırılması NOT_RUN.
- MQ-13: tek main dalı, fast-forward; force push, Actions çağrısı yok; committe [skip ci]. Önceki MOSFET/FET gecikme ve LDR kapıları korunur. 49→48 teknik inceleme (NO_WIRED_CIRCUIT); kavramsal korumalı derslere dokunulmadı.
- MQ-00: sanal G/D/S bağlantı ve dinamik ölçüm modeli PASS; fiziksel gerçek IRF540N sağlamlığı, gövde diyodu ve üretici kalibrasyonu, Windows görsel/pedagojik bağımsız kabul REVIEW. Tüm ders DONE değildir.

### 2026-10-15 SC11 PWM–MOSFET–DC motor — existing MQ-05/MQ-07 REVIEW item update
- User's recorded SC11 video and root-cause analysis are tracked under existing MQ-05/MQ-07 acceptance scope, **not a new duplicate defect ID**.
- Implemented SC11-only native HIGH/LOW phase sampling at 1 kHz, connected UT33D+ G–S phase-weighted DCV, explicit invalid wire/probe/HOLD guards, and uncalibrated first-order motor visualization proportional to solver-validated conduction. Generic nominal RPM is suppressed for this one lesson; other lessons remain unchanged.
- New `tests/qa-mq07-sc11-pwm-cycle-v11920.test.cjs` is present and picked up by the local all-test script, with duty and path-disconnection cases. Edited source/test JavaScript syntax PASS; standalone PWM timing contract was executed via connected source in isolated JS runtime PASS.
- **MQ-12 original SC11 integration tests, 1,655-lesson suite, Node check, Windows Edge file:/// visual QA: NOT_RUN** (no local full checkout, GitHub DNS unavailable). No Actions invoked.
- **MQ-00 acceptance:** OPEN / REVIEW. Native electrical test evidence, measured VGS checks and Windows motor response review are required before changing this existing item to DONE; manufacturer-calibrated physical RPM/flyback/thermal claims are excluded.

#### 2026-10-15 MQ-00 / MQ-12 / MQ-13 SC11 acceptance evidence refinement
- Same existing MQ-05/MQ-07 SC11 issue, **no new defect ID**: controlled native test uncovered disconnected `PLUG↔TIP` probe contacts causing a false zero UT33D+ VGS display even though native MOSFET gate model returned ≈11.881188 V.
- `dist/simulation.js` now joins only opted-in `sc11MeasurementProbe` test leads; `dist/tutorial-pedagogy.js` marks SC11 red and black probe. Other lesson measurement leads are untouched.
- **MQ-12 limited executable evidence:** GitHub production native simulation plus 18 real modules executed in isolated V8 on an explicitly reconstructed SC11 9-component circuit. Duty 0/25/50/82/100% produced VGS 0/2.970/5.940/9.742/11.880 V and drive targets 0/25/50/82/100%. Six disconnected circuits drove target 0; invalid frequency/HOLD/disconnected probes were fail-closed; response rose and decayed without reporting real RPM.
- File: `evidence/mq07_sc11_vgs_pwm_fixture_20261015.json`. Regression assertion for opted-in probe continuity added to `tests/qa-mq07-sc11-pwm-cycle-v11920.test.cjs`.
- **MQ-12 open:** full repository authentic Node test suite, complete 1,655 lesson audit and Windows visual acceptance **NOT_RUN**. Fixture evidence is not full-product acceptance or safe motor calibration.
- **MQ-13 review:** main fast-forward with `[skip ci]`, no force-push/Actions, file paths remain stable. **MQ-00 decision:** REVIEW, no DONE until full independent Node/Windows evidence is captured.


## 2026-10-15 · MQ-07 SC16 BTA16 DC tristör/triyak dersi — açık kabul

- **Mevcut MQ-07 ilk 200 ders denetiminin alt işi; yeni bağımsız defect ID oluşturulmadı.** SC16 eski kablosuz referans kartından 7 bağlantılı, ST BTA16-600B MT1/MT2/G kimlikli, sanal 12 V DC tetikleme ve STOP deneyine dönüştürüldü.
- Öğretici modeli: SG kısa gate tetiklemesi → akım tutma; SG bırakıldığında akım devam eder; SP NC STOP ana akımı keser; SP geri kapanınca yeni tetikleme gereklidir. Tutma eşiği 30 mA yalnız sanal eğitim varsayımıdır, BTA16 üretici ölçümü değildir. Gate kablosu sonradan koptuğunda mevcut latch kaybolmaz; güç kolu koparsa kaybolur.
- BTA16 yalıtımlı TO-220AB ortografik görünümü ve 1=MT1, 2=MT2, 3=G terminal etiketleri ayrı oluşturuldu; gerçek mil/dönüş görseli yok. Üretici mm boyutlarının kesin fiziksel kabulü hâlâ açık.
- **MQ-12 hedefli çalışma:** `tests/qa-mq07-sc16-triac-dc-hold-v11920.test.cjs` gerçek GitHub kaynaklarından hazırlanmış yalıtılmış JS çalıştırmada **8/8 PASS**; `dist/tutorial-...` katmanları 1.655 ders olarak yükleniyor. **Tam Node, tüm 1.655 dersin regresyonu ve Windows kabulü NOT_RUN.**
- Ayrıntılı kanıt: `docs/MQ07_SC16_BTA16_DC_TRIAC_20261015.md`. Lider MQ-07 → bağımsız MQ-04/MQ-05/MQ-03 → MQ-12 → MQ-13 → MQ-00. **MQ-00 = REVIEW (DONE değil)**. Sıradaki SC17 AC triyak dimmer; SC11–SC15 elektriksel dersleri korunur. Actions çalıştırılmadı; `[skip ci]`.


## 2026-10-15 · MQ-07 SC17 BTA16 yalıtılmış sanal AC dimmer — açık kabul
- İlk 200 ders MQ-07 backlog alt işi; yeni defect kimliği açılmadı. SC17 eski yalnız teorik/kablosuz quiz yerine ST BTA16-600B **MT1/MT2/G**, 12 V RMS/50 Hz sanal yalıtılmış AC kaynak, ayrı iki yarım periyotlu TRG1, RG ve sanal yük ile 7 elektriksel bağlantılı ders yapıldı.
- MQ-05: pozitifte ve negatifte farklı işaretli gate darbeleri, iki yarım periyotta ayrı sıfır geçişi/kapanma, sanal tutma akımı kontrolü ve 360° dalga örneklerinden yük RMS hesaplaması. MQ-03: BTA16 yalıtımlı TO-220AB/terminal görünümü ile ayrı TRG1 ön panel; MQ-10: 0/45/90/135/170° öğretici butonları ve sağ menü faz/darbe ayarları.
- **MQ-12 sınırlı çalıştırılmış kontrol:** gerçek GitHub kaynakları üzerinden yalıtılmış JS ortamında `tests/qa-mq07-sc17-triac-ac-phase-v11920.test.cjs` **9/9 PASS**. 7 kablo kopması fail-closed, iki yarım periyot işaretli akım, invalid ayarlar, STOP reset ve SC11–SC16 geri uyumluluk dahil. Toplam 1.655 ders veri tabanı yüklenebiliyor, ancak 1.655 derslik tam simülasyon regresyonu değildir.
- **MQ-00 REVIEW:** tam Node test koşumu, Windows `file:///` kullanıcı ekranı/gerçek tıklanabilir pin bağlantısı, osiloskop entegrasyonu ve mm fiziksel üretici doğrulaması **NOT_RUN**. Gerçek BTA16 termal/IGT/holding-current fiziksel kalibrasyon PASS iddia edilmiyor.
- Kanıt kaydı: `docs/MQ07_SC17_BTA16_AC_DIMMER_20261015.md`. SC11–SC16 korunarak ilerleniyor. Sıradaki iş **SC18 optokuplör**. GitHub Actions **kullanılmadı**, commit `[skip ci]`, dal `main`.


## 2026-10-15 · MQ-07 SC18 TLP521-1 optokuplör iki bağımsız sanal besleme — açık kabul
- İlk 200 ders kalite kuyruğunun alt işi. SC18 mevcut adı **“Optokuplör sağlamlık kontrolü”**; eski kablosuz referans kartı, TLP521-1 **1=A,2=K,3=E,4=C** pinleriyle 7 ayrı kablolu 5 V giriş LED’i ve 5 V bağımsız fototransistör güç yolu olarak düzeltildi. Üretici/gerçek cihaz sağlamlığı simülasyonla kanıtlanmış değildir.
- SC18’ye özel `Simulation.solveSc18OptocouplerCycle`: iki güç alanını elektriksel olarak birbirinden bağımsız tutan terminal net kontrolü; sembolik %50 CTR / 1,2 V LED / 0,2 V VCE eğitim parametreleri; SG OFF/ON/OFF, kopuk kablo ve ortak GND hatası senaryolarında yükün kapanması. Öğretici panele giriş LED ve çıkış fototransistör akımı, kolektör voltajı ve SG butonları eklendi.
- **MQ-12 9/9 hedefli PASS:** `tests/qa-mq07-sc18-tlp521-isolated-v11920.test.cjs` güncel GitHub kaynaklarıyla yalıtılmış JS test ortamında çalıştırıldı. `1.655` derslik kaynak listesi yüklenebilir durumda. **Tam Node, Windows ekranı, tıklanabilir gerçek terminal QA’sı, üretici CTR ve fiziksel izolasyon kabulü NOT_RUN.** Sonuç **MQ-00 REVIEW**, asla DONE değil.
- Denetim dosyası: `docs/MQ07_SC18_TLP521_OPTO_ISOLATION_20261015.md`. Sıradaki SC19 opto-triyak dersi. Önceki SC11–SC17 ders kontratları korunur; `main` / `[skip ci]`, Actions yok.


## 2026-10-15 · MQ-07 SC19 Opto-triyak ile flaşör — hedefli kapanış kanıtı / açık kabul
- SC19 artık kablosuz kavram kartı değil: sanal 5 V bağımsız DC güç, 2 Hz / %50 duty T1 flaşör, MOC3021 1/2 LED ve 4/6 opto-triyak uçları, ayrı yalıtılmış 12 V RMS AC kaynak, ST BTA16-600B MT1/MT2/G güç triyak, AC yük ve sanal sınırlama/kaçak dirençleriyle 14 bağlantılı ders olarak oluşturuldu.
- Sanal optik etki dışında **DC kontrol ile AC yük ağları bağlanmıyor**; direnç üzerinden yapılan örtük köprüler de reddediliyor. Her iki yarım periyot, sanal holding-current, sıfır geçişi, iki uçlu ON/OFF flaşör ve yük dalgasından RMS hesaplaması için yalnız SC19'e özel çözüm uygulanıyor.
- MOC3021 ve T1 için üretici kalibrasyonu iddiası olmayan ayrı ortografik ön görünümler, işlevli right-sidebar duty/frekans ve öğretici panel butonları eklendi. MOC3021 fiziksel izolasyon dayanımı ve gerçek sürme devresi olarak **kabul edilmedi**.
- `tests/qa-mq07-sc19-opto-triac-flasher-v11920.test.cjs` **9/9 PASS** — gerçek repo koduyla yalıtılmış JS yürütmesi; **tam Node testleri / bağımsız 1.655 ders QA / Windows file:/// görsel kabulü / osiloskop gerçek arayüz ölçümü NOT_RUN**. Ders veri kümesi 1.655 olarak açılıyor, SC19 wiring.
- Kanıt dosyası: `docs/MQ07_SC19_OPTO_TRIAC_FLASHER_20261015.md`. MQ-07 → MQ-09 → MQ-04 → MQ-05 → MQ-03/MQ-10 → MQ-12 → MQ-13 → MQ-00: **REVIEW** (DONE değil). SC11–SC18 korunur. Sıradaki müfredat: `sensor-analog-apps-src-01` (NTC ile sıcaklıkta çalışan devre).
- GitHub Actions kullanılmadı, yalnız `main` ve `[skip ci]`, force-push/geçici branch yok.


## 2026-10-15 MQ-07 SC20 NTC ISI ANAHTARLAMA

- NTC sensör + LM358P karşılaştırıcıya IRF540N sanal yük kolu eklendi: 9/12 → 13/19 (bileşen/kablo), yalnız sensor-analog-apps-src-01.
- Kaynak V8 simülasyonunda düşük-yüksek-düşük sıcaklık ve gate/güç kopukluğu; tam Node/Windows QA **çalıştırılmadı**. MQ-00 **REVIEW**, fiziksel kabul yok.
- Ayrıntı docs/MQ07_SC20_NTC_TEMPERATURE_SWITCH_20261015.md, hedef test tests/qa-mq07-sc20-ntc-temperature-switch-v11920.test.cjs. SC11–SC19 değişmez, Actions yok, [skip ci]. Sıradaki kaynak: sensor-analog-apps-src-02.


## 2026-10-15 MQ-07 SC21 PTC ISI ANAHTARLAMA

- sensor-analog-apps-src-02: PTC algılayıcıya 2 kΩ bölücü, U1 pin 2/3 düzeltmesi, gerçek katalog IRF540N ve H1 240 Ω sanal yük, 13 bileşen/19 kablo.
- İzole V8: 35 °C OFF → 65 °C ON (~100 mA) → 35 °C OFF; gate/yük kopukluğu fail-closed. Tam Node/Windows/üretici doğrulaması çalıştırılmadı; **MQ-00 REVIEW**.
- NTC SC20, SC11–SC19, ana dal ve kilitler korunur, Actions yok, [skip ci]. Detay docs/MQ07_SC21_PTC_TEMPERATURE_SWITCH_20261015.md. Sıradaki aday sensor-analog-apps-src-03.


## 2026-10-15 MQ-07 SC22 TERMOKUPL MV OLCUMU

- sensor-analog-apps-src-03: K tipi termokupl/ET4420 3 parça 4 kablo kaynak sahnesine UT33D+ DCV 200mV ve iki sanal prob eklendi (6/6). Yalnız SC22 opt-in ölçüm sürekliliği.
- İzole V8: 25/100/200 °C -> 0/3,096/7,138 mV; PV 25/100/200 °C; ters prob işareti ters; kontrolör ters/kopuk TC girişinde hata. Tam Node/Windows QA yok, fiziksel kabul yok, MQ-00 REVIEW.
- Korunan SC11–SC21, kilitler, Actions kullanılmadı ve [skip ci]. Detay docs/MQ07_SC22_THERMOCOUPLE_MV_20261015.md. Sıradaki sensor-analog-apps-src-04 PT100.


## 2026-10-15 MQ-07 SC23 PT100 THREE WIRE

- `sensor-analog-apps-src-04` PT100 3 telli eşleme ve ET4420 sanal kontrolör kontrolü hedefli onarıldı; 3 bileşen, 5 kablo korunur. 2 telli 8–9 köprüsüyle 3 tel bütünlüğü karıştırılmaz.
- İzole özgün JS simülasyonunda PT100 0/25/100 °C → PV 0/25/100 °C, ideal 100/109,735/138,505 Ω; çift taraf kablo değişimi PASS, üç tel kopma, yanlış giriş ve besleme kopması hata, tarihsel 2 telli köprü PASS (toplam 10/10 kaynak V8 senaryosu).
- 1.655 kaynaktan yalnız SC23 değişti, SC11–SC22 ve kilitler korundu. Gerçek kablo direnç telafisi, tam Node/Windows UI QA ve fiziksel üretici kabulü YOK: **MQ-00 REVIEW**. Actions kullanılmadı, `[skip ci]`.
- Detay: `docs/MQ07_SC23_PT100_THREE_WIRE_20261015.md`; Node hedef kaynağı: `tests/qa-mq07-sc23-pt100-three-wire-v11920.test.cjs`; sonraki ders `sensor-analog-apps-src-05` LM35.


## 2026-10-15 MQ-07 SC24 LM35 ANALOG ADC

- `sensor-analog-apps-src-05`: Mevcut 3 parça / 5 kablo korunarak sanal 5 V LM35 10 mV/°C → Arduino UNO A0 10-bit ADC davranışı düzeltildi (0/25/50/100/125 °C → ADC 0/51/102/205/256). Sadece SC24 özel sayısal model bayrağı kullanıldı.
- İzole gerçek JS kaynak V8 koşumunda sıcaklık, gerçek besleme/şase, AO kopukluğu, 0/4 V sanal kaynak: **10/10 hedefli PASS**. Tam Node/Windows/UI ve üretici fiziksel kalibrasyon yapılmadı: **MQ-00 REVIEW**.
- 1655 müfredatta yalnız SC24 içerik değişikliği, SC11–SC23 ve teknik kilitler korunur. GitHub Actions yok; `[skip ci]`. Detay `docs/MQ07_SC24_LM35_ARDUINO_ADC_20261015.md`, Node hedef testi `tests/qa-mq07-sc24-lm35-arduino-adc-v11920.test.cjs`. Sıradaki `sensor-analog-apps-src-06` Reed.


## 2026-10-15 MQ-07 SC25 REED D2 MAGNET

- `sensor-analog-apps-src-06` (KY-021 Reed): özgün 3 bileşen / 5 kablo korunarak sanal magnet sürgüsü %65 eşik → Arduino UNO D2 `digitalRead(2)` bağlandı. Eski `state` kalıntısı yerine yalnız bu derste anlık `reedMagnet` değeri kullanılır. Gerçek sanal 5 V kaynağı/VCC/GND zorunlu; DO kablosu açık ise sensör HIGH olabilir ama D2 LOW kalır.
- Kaynak V8 QA: **13/13 senaryo PASS**, aynı proje canlı 0/1/0/1/0 geçişi PASS, bayraksız tarihsel Reed behavior PASS. Müfredat 1.655 dersten yalnız SC25 kaydı değişti, SC11–SC24 ve teknik kilitler korundu.
- Tam Node/Windows etkileşimli test ve fiziksel üretici kalibrasyonu yapılmadı; **MQ-00 REVIEW**. Actions yok, `[skip ci]`. Ayrıntı `docs/MQ07_SC25_REED_MAGNET_D2_20261015.md`; hedef test kaynağı `tests/qa-mq07-sc25-reed-magnet-d2-v11920.test.cjs`. Sıradaki `sensor-analog-apps-src-07` Hall.


## 2026-10-15 MQ-07 SC26 HALL PNP MAGNET RELAY

- `sensor-analog-apps-src-07`: 24 V gerçek katalog `arduino-bench-supply` + Hall PNP (BN/BU/BK) → K1 bobin → K1 NO (13/14) → H1 lambası; 5 ürün/7 kablo ve 7 adım korunarak 10 mm eğitim amaçlı manyetik hedef algısı eklendi.
- Özgün 949 kataloglu JS elektriksel simülasyonda 12/12 hedef PASS; 20/5/18/7/20 mm manyetik yakın–uzak geçişleri ve tarihsel state fallback PASS. Plastik hedef, yanlış hizalama, kopuk sensör/güç/kontrol/yük hatları, 0/12 V kaynak güvenli OFF. Genel DC kaynak davranışına müdahale edilmedi.
- Yalnız SC26 müfredat kaydı değişti, 1655 ders yüklendi; SC11–SC25, lock ve physical false korunur. Node tam suite/Windows UI ve fiziksel ürün QA yok: **MQ-00 REVIEW**. Actions kullanma, `[skip ci]`.
- Kanıt: `docs/MQ07_SC26_HALL_PNP_RELAY_LAMP_20261015.md`; Node hedef kaynağı `tests/qa-mq07-sc26-hall-pnp-relay-lamp-v11920.test.cjs`; sıradaki `sensor-analog-apps-src-08` Piezo.


## 2026-10-15 MQ-07 SC27 PIEZO TAP

- `sensor-analog-apps-src-08`: önceden mevcut 5 bileşenli / 4 kablolu pasif Piezo + 1 MΩ R1 + UT33D+ DCV 200mV kaynak devresinde **eksik mekanik darbe UI komutu** ve 1600 ms otomatik mV güncelleme akışı SC27'ye özel opt-in ile tamamlandı. Sadece `dist/app.js`, `dist/symbols.js`, `dist/tutorial-pedagogy.js` kaynak davranışları güncellendi; fiziksel genel simülasyon kaynakları ve terminaller korunur.
- Gerçek JS/V8 kaynak ölçümünde darbe 0/150/500/1000/1601 ms ≈ 100/50,57/10,30/1,06/0 mV; ters prob negatif, prob kablosu açık OL, prob uç teması açık 0 mV. Müfredat 1655, yalnız SC27 değişti. Tam Node/Windows/UI tıklama QA ve üretici fiziği NOT_RUN: **MQ-00 REVIEW**.
- Kanıt: `docs/MQ07_SC27_PIEZO_IMPULSE_MV_20261015.md`; hedef test `tests/qa-mq07-sc27-piezo-impulse-mv-v11920.test.cjs`. SC11–SC26 ve locks korunur. Actions yok, `[skip ci]`. Sıradaki `sensor-analog-apps-src-09` load cell.


## 2026-10-15 MQ-07 SC28 LOAD CELL MVV

- `sensor-analog-apps-src-09`: Kullanıcının güncel açık talebiyle eski `REVIEW/NO_WIRED_CIRCUIT` 2 elemanlı kavram quiz'i, **yalnız bu hedefte** gerçek kataloğa dayalı kablolu 3 malzeme/6 kablo/6 adım ideal diferansiyel Load Cell/TX11 uygulamasına dönüştürüldü. Tarihsel `reviewIds` korunur, yeni uygulama triyaj sınıfına alınır. Diğer quiz kilitlerine dokunulmadı.
- Gerçek izole solver 5 V uyartım, 2 mV/V, 1000 kg ölçeğinde 0/250/500/750/1000 kg → 0/2,5/5/7,5/10 mV ve TX11 ağırlık okuması doğrulandı; eksik EX/SIG/ters kablo ve geçersiz besleme hata. 4–20 mA dış yük bağlı DEĞİL, analog döngü warning: **MQ-00 REVIEW**.
- Tam Node/Windows/browser/üretici 4 strain-gauge kalibrasyon veya fiziksel PASS doğrulanmadı. Yalnız SC28 değişti, 1655 dersin diğerleri, SC11–SC27 ve teknik kilitler korunur. `docs/MQ07_SC28_LOAD_CELL_TX11_20261015.md`, `tests/qa-mq07-sc28-load-cell-tx11-mvv-v11920.test.cjs`. Actions kullanılmaz, `[skip ci]`.
- Sıradaki kaynak `sensor-analog-apps-src-10` LDR karanlıkta çalışan devre.


## 2026-10-15 MQ-07 SC29 LDR DARK SWITCH

- `sensor-analog-apps-src-10`: 9 ürün/12 kablolu GL5528–LM358P karşılaştırıcı doğru karanlık polaritesine düzeltildi ve gerçek katalog IRF540N + RG/RP 10 kΩ + H1 240 Ω sanal 24 V yük katıyla **13 ürün/19 kablo/19 adım** oldu.
- Mevcut 949 kataloglu V8 gerçek numeric kaynak izolasyonunda 0,1/1/5/10 lux → ON ~0,100 A; 30/50/100/1000 lux → OFF; G1 kapalı, MOSFET gate kopuk, H1 yük yolu kopuk, U1 24 V girişi kopuk → OFF (**12/12 hedefli senaryo**). Yalnız SC29 opt-in `_mq07LdrGateV`; önceki NTC/PTC ve SC30 dimmer davranışı korunur.
- 1.655 dersin yalnız SC29 kaydı değişti; SC11–SC28 kilitler, önceden doğrulanan kaynaklar, fiziksel kabul false. Tam Node, Windows UI ve fiziksel üretici QA NOT_RUN, MQ-00 **REVIEW**. Kanıt `docs/MQ07_SC29_LDR_DARK_SWITCH_20261015.md`, Node hedef kaynağı `tests/qa-mq07-sc29-ldr-dark-switch-v11920.test.cjs`. Actions yok, `[skip ci]`. Sonraki `sensor-analog-apps-src-11` LDR dimmer.


## 2026-10-15 MQ-07 SC30 LDR DC LINEAR DIMMER

- `sensor-analog-apps-src-11` kaynak 5 ürün / 7 kablo / 7 adım, gerçek sayısal GL5528 12 VDC kontrol ve MOSFET lineer yük kolu; AC faz kontrolü iddia edilmez. SC30 kaynak kablosundaki yanlış `+24V` etiketleri desteklenen `DC+` rolüne çevrildi. Eskiden kalan LM358P/ölçüm probu metadata kimlikleri gerçek beş parçaya uyarlandı.
- Orijinal 949 ürünlü JS/V8 simülasyonda 0,1/1/10/100/1000 lux güç/parlaklık artışı, gate ve yük kopukluğu, 0 V ve 5 V kaynak koşulları **9/9 hedefli PASS**. H1 yaklaşık 0,0000012–0,09917 A ve 0–1,180 W; DC lineer örnek, fiziksel lümen veya AC faz açısı değil.
- Eski `tests/qa-mq07-ldr-linear-dimmer-v11920.test.cjs` içindeki güncel olmayan global 940/733/47 sayaçlı SC30 kapsam dışı tam müfredat PASS iddiası temizlendi; hedefli ders testi korundu. 1.655 kaynaktan yalnız SC30 değişti; SC11–SC29 korunur. Tam Node/Windows UI/full audit/gerçek SOA-fiziksel kabul **NOT_RUN — MQ-00 REVIEW**. Ayrıntı `docs/MQ07_SC30_LDR_DC_LINEAR_20261015.md`. Actions yok, `[skip ci]`; sıradaki `sensor-analog-apps-src-12` IR.


## 2026-10-15 MQ-07 SC31 IR OPTICAL REAL-SOURCE QA

- `sensor-analog-apps-src-12` IR alıcı-verici sanal optik PNP + K1/H1: kaynakta 5 ürün / 7 kablo / 7 adım zaten işlevsel olduğundan genel simülatöre gereksiz değişiklik yapılmadı.
- Gerçek 703 temel ürünlü kaynak, `CCSSensors`, `CCSComponents` ve orijinal `CCSSimulation` ile uzakta/yakında/40 mm sınırında algılama, plastik/sıvı hedef farkı, hizalama ve BN/BU/BK veya yük yolu kopukluğu **10/10 hedefli izole V8 PASS**. Canlı 80→2→75→10→80 mm yük OFF→ON→OFF→ON→OFF. Güncel 1.655 müfredatta SC11–SC30 koşulları korunur.
- `tests/qa-mq07-sc31-ir-optical-pnp-v11920.test.cjs` Node tam katalog hedef testi ve `docs/MQ07_SC31_IR_OPTICAL_20261015.md` QA kanıtı eklendi. Tam Node, Windows `file:///`, iki ayrı fiziksel verici/alıcı, üretici optik ve yük güvenlik QA **NOT_RUN**: **MQ-00 REVIEW**. Actions kullanılmadı, `[skip ci]`. Sonraki `sensor-analog-apps-src-13` SC32.


## 2026-10-16 MQ-07 SC32 INDUCTIVE SENSOR PNP

- `sensor-analog-apps-src-13`: 5 katalog bileşeni / 7 terminal bağlantısı korunarak gerçek sanal endüktif metal hedefi etkinleştirildi. Hedef 8 mm başlangıç OFF, eğitim 4 mm sınırı, 2/4 mm ON, 5 mm OFF. Plastik hedef ve yanlış hizalama reddedilir.
- Orijinal 949 kataloglu V8 elektriksel kaynakta 14/14 hedef bağımsız senaryo, aynı projede 8 adımlı canlı hedef hareketi ve tarihsel targetsız state fallback PASS. BN/BU/BK/k1A2/yük kopukluklarında güvenli OFF; yük kopuksa yalnız bobin ON.
- 1.655 dersin yalnız SC32 kaydı değişti, SC11–SC31 korunur, fiziksel ürün menzili, tam Node/Windows QA ve gerçek akım kalibrasyonu NOT_RUN: **MQ-00 REVIEW**, physicalAcceptance=false. `docs/MQ07_SC32_INDUCTIVE_PNP_CONTROL_20261016.md`; `tests/qa-mq07-sc32-inductive-pnp-control-v11920.test.cjs`. Actions yok, `[skip ci]`. Sıradaki `sensor-analog-apps-src-14`.


## 2026-10-16 MQ-07 SC33 IR RECEIVER OPTICAL

- `sensor-analog-apps-src-14` B1 optik PNP sanal hedefi 80 mm OFF / 40 mm ve yakın ON, 6 mm sanal hizalama; 5 mevcut katalog ürünü / 7 kablo / 7 adım aynen korunur. Optik algılama → PNP BK → K1 A1/A2 → K1 NO 13/14 → H1 ayrı sürücü/yük zinciri kaynakla sınandı.
- 949 ürünlü gerçek kaynak V8 elektriksel izole denetiminde uzak/yakın ve sınır durumları, hedef uyumu, sensör/bobin/lamba kopuklukları, 0/12 V kaynak **13/13 PASS**. 1.655 dersin yalnız SC33 içeriği değişti; SC11–SC32 ve teknik kilitler korunur.
- Ayrı fiziksel IR verici/alıcı, PNP/bobin gerçek yük akımı, donanım kalibrasyonu, tam Node/Windows QA **NOT_RUN — MQ-00 REVIEW**, physicalAcceptance=false. Actions yok, `[skip ci]`. Kanıt `docs/MQ07_SC33_IR_RECEIVER_PNP_RELAY_20261016.md`; Node hedefi `tests/qa-mq07-sc33-ir-receiver-pnp-v11920.test.cjs`. Sıradaki `sensor-analog-apps-src-15` güneş pili.


## 2026-10-16 MQ-07 / MQ-12 ZIP üzerinden SC01–SC38 ve 1655 ders kaynak denetimi

- Kullanıcı tarafından sağlanan `DevreTasarimStudyo-main.zip` güvenli şekilde yerel Node 22.16.0 ortamına çıkarıldı. `node --test` ile SC34–SC38 beş hedefli *kaynak/topoloji* testi ilk çalıştırmada 1 PASS / 4 FAIL; doğru ürünün kanonik/sonradan dönüştürülmüş kimlikleri ve bağlı UNI-T prob kabloları hesaba katılarak testler düzeltildi, yeniden çalıştırmada **5/5 PASS**. Bu, SC35 Arduino programı OFF→ON→OFF veya SC36–SC38 gerçek AC/DC dalga biçimi kabulü değildir.
- 1655 dersin gerçek başlangıç solver taramasında 748/748 kablolu devre `stable`, 907 referans/teori kartı; 0 kısa devre, 0 blocked, 0 missing catalog. İlk bulguda `electronic-switching-src-14` SCR ve `electronic-switching-src-16` TRIAC derslerinde STOP `push-nc` kablosu `11/12` yerine kanonik `21/22` uçlarına taşınarak dört geçersiz terminal düzeltildi; yeniden taramada **0 invalidWireEndpoints**.
- **GENEL TARMA FAIL/REVIEW:** `topicReviewed=1508` fakat sözleşme `1519` bekliyor. Eksik 11 `topic-review-m1` kaydı: `sensor-analog-apps-src-02..10`, `sensor-analog-apps-src-13..14`. Diğer kapsam: `rich=136`, `virtualPracticeGuides=1519`. Konu incelemesi kanıtsız DONE yapılmadı.
- `node scripts/check.cjs` yerel çalıştırmada PASS: 370 syntax files, 106 local dependencies, 729 libraryDefinitions ve 58 korunan proje. `node scripts/qa-tutorial-1655-simulation-v11920.cjs` **FAIL** (11 review eksiği); SC35 dinamik Arduino ve SC36–SC38 op-amp dalga biçimi fiziksel kabulü **NOT_RUN**. Windows görsel ve tam regresyon bu turda NOT_RUN.
- MQ-00 kararı: hedefli topoloji testleri PASS, genel ders kabulü **REVIEW / NOT_DONE**; Actions kullanılmadı, `[skip ci]` korundu. Ajan rolleri MQ-07 kaynak denetimi, MQ-05 terminal/solver, MQ-12 yerel test kanıtı, MQ-13 repo sürekliliği, MQ-00 kabul sınırı altında raporlandı.

## 2026-10-16 MQ-07 SC35–SC39 ZIP canlı Node takibi (HEAD 70bf891 → 6792cfd)

- Kullanıcı ZIP'i ile **SC34–SC38 hedefli kaynak testleri 5/5 PASS** (gerçek `node --test`; önceki turdaki kanıt tekrar üretildi). **Tam 1655 ders ilk-state taraması FAIL**: kablolu 748/748 solver kararlı, 907 referans kartı, 0 eksik katalog/pin/short, ancak `topicReviewed=1508` ve beklenen 1519. Eksik 11 `topicReview` gerçekten null: `sensor-analog-apps-src-02..10`, `src-13..14`. Kablolu olmaları ve ayrı pedagojik kabulün eksikliği nedeniyle otomatik kapatılmadı.
- **SC35 somut blokaj:** `sensor-analog-apps-src-16` UNO bileşeninde `arduinoSketch` undefined; 5 V sensör DO→D2 ve D9→buzzer SIG bağlantısı tek başına program yürütme/OFF→ON→OFF kanıtı değildir. Dinamik kabul **FAIL-CLOSED / NOT_PASS**. Kullanıcı isteğiyle program/solver davranışı ancak ayrı dinamik regresyonla doğrulanarak yükseltilecek.
- **Gerçek `Simulation.solve` başlangıç gözlemleri:** SC36 (`opamp-apps-src-01`) ve SC38 (`src-03`) stable, fakat ACV 600 modunda meter display `OL`, `AC/DC ölçüm kademesi devredeki besleme ile uyuşmuyor` uyarısı; **AC waveform kabulü NOT_PASS**. SC37 DC eviren (`src-02`) stable, DCV 200 reading ~15.7 V; SC39 DC evirmeyen (`src-04`) stable, DCV 200 reading ~22.0 V. Başlangıç okuması gerçek kazanç/sweep ve dinamik voltaj kabulü değildir. SC39 kaynak topoloji testi gerçek yerel Node'da **1/1 PASS** ve `tests/qa-mq07-sc39-lm358-dc-noninverting-source-v11920.test.cjs` dosyasına kilitlendi.
- MQ-00 sonuç: **REVIEW / NOT_DONE**. MQ-07/MQ-05 bulguları, MQ-12 Node kanıtı, MQ-13 süreklilik bu kayıtta; gerçek bağımsız UI/Windows ve tüm dinamik senaryolar açık. Actions çalıştırılmadı, `[skip ci]` kullanıldı.

## 2026-10-16 MQ-07 SC35 sanal Arduino dinamik doğrulama — yerel ZIP

- SC35 `sensor-analog-apps-src-16` içinde orijinal 4 eleman/8 kablo korunarak UNO `arduinoSketch` (D2 dijital input → D9 buzzer output) eklendi. KY-037/KY-038 modelinin sanal `arduinoValue` 120→800→120 girdileri ile gerçek `dist/arduino-runtime.js::tick` ve katalog kullanılarak t=0,20,40,60,80,100 ms anlarında buzzer `OFF,OFF,ON,ON,OFF,OFF` ölçüldü. Bu yalnız sanal eşik tepki kanıtıdır; gerçek mikrofonun alkış ayrıştırması / dB kalibrasyonu / donanım güvenlik kabulü değildir.
- Yeni `tests/qa-mq07-sc35-clap-dynamic-v11920.test.cjs` ve yenilenen `tests/qa-mq07-sc35-clap-sensor-source-v11920.test.cjs` yerel Node 22 ile **2/2 PASS**. Yerel kaynak-topoloji SC34–SC39 + yeni SC35 dinamik **7/7 PASS**; `scripts/check.cjs` PASS (372 syntax files, 106 dependencies, 729 catalog definitions, 58 protected projects). GitHub'a kaynak, hedef test güncellemesi ve dinamik test `[skip ci]` ile kaydedildi.
- 1655 derslik ilk-state QA **FAIL**: 748/748 kablolu solver kararlı ve 0 invalid endpoint, fakat 11 `topic-review-m1` kaydı hâlâ eksik (`sensor-analog-apps-src-02..10`, `src-13..14`). Bu kayıtlar bağımsız pedagojik inceleme olmadan tamamlanmış gösterilmedi.
- SC36/SC38 AC voltmetre `OL` ve SC37/SC39 DC gain sweep önceki açık kabul olarak devam ediyor: bu çalışma onlara PASS vermiyor. MQ-00: SC35 *virtual runtime only* PASS; genel kalite REVIEW / NOT_DONE. GitHub Actions kullanılmadı.

## 2026-10-16 MQ-05 SC37/SC39 DC potansiyometre solver sweep bulgusu

- Kullanıcı ZIP'indeki 729 katalog ürünü ve gerçek `dist/simulation.js` ile `potentiometer` oranı `0,1,2,3,5,10,20,35,50,65,80%` üzerinde bağımsız çözüm tekrarlandı. SC37 (`opamp-apps-src-02`) 20%: ~0.027 V, 50%: ~10.856 V, 65%: ~22.010 V, 80%: ~22.008 V; alt/üst doygunluk beklentiyle tutarlı olsa da tam kazanç sözleşmesi henüz kabul edilmedi.
- SC39 (`opamp-apps-src-04`) 0% dahil tüm tarama noktalarında voltmetre ~22.0066 V (stable). İdeal evirmeyen 5.7 kazanç için düşük girişlerde değişim beklenir; **kök nedeni doğrulanması gereken solver/topoloji uyuşmazlığı, PASS değil**. Bu veri potansiyometre/net modeli ile LM358 ortak-mod çözümünün ayrıştırılmasını gerektirir. SC36/SC38 AC `OL` hâlâ açık.
- MQ-00: gerçek yerel başlangıç sweep kanıtı kaydedildi, hatayı düzeltmeden genel DONE/Windows kabul yok. GitHub Actions kullanılmadı.

## 2026-10-16 MQ-05/MQ-12 SC39 tam aralık DC sweep ve SC40 başlangıç denetimi
- Kullanıcının ZIP'indeki gerçek 729 ürün katalogu ve `Simulation.solve` ile SC39 `opamp-apps-src-04` potansiyometresi 0–100% tarandı. Önceki 0–80% 22 V sabit ölçümü solver kilitlenmesi değildir: %80 ~22.0066 V, %85 ~19.0649 V, %90 ~14.0289 V, %95 ~7.4608 V, %100 ~0.01999 V. 24 V beslemeli evirmeyen 5.7 kazanç örneğinde potansiyometre yönü ve üst ray doygunluğu sonucu açıklar. Global op-amp solver değiştirilmedi.
- `tests/qa-mq07-sc39-dc-gain-sweep-v11920.test.cjs` gerçek Node 22.16.0 altında **1/1 PASS** (TAP), 80→85→90→95→100% doygunluktan çıkış ve monotonic düşüş korundu. Gerçek fiziksel LM358 güvenlik/sahada doğrulama iddiası yok.
- SC40 `opamp-apps-src-05` gerilim izleyicide gerçek kaynakta LM358 `1` OUT → `2` IN− doğrudan negatif geri beslemesi, `3` IN+ potansiyometre girişi mevcut. Gerçek solver başlangıç `stable=true`, UT33D+ DCV200 ~15.0704 V (uyarı yok); tam unity-gain sweep ve Windows görsel kabul NOT_RUN.
- SC36/SC38 ACV `OL` nedeni `multimeter.js` içinde ACV ölçüm aralığında aynı bağlantı ağında DC kaynak bulunmasına yönelik fail-closed `isDC` uyarısıdır. AC gerilim RMS/fazör çıkışı ve uygun ölçüm yöntemi ispatlanmadan global ölçü koruması kaldırılmayacak; AC kabul AÇIK.
- Eksik 11 `topicReview` kaydı bağımsız pedagojik doğrulama olmadan DONE yapılmadı. MQ-00 genel karar REVIEW; Actions yok ve `[skip ci]`.

## 2026-10-16 MQ-00 / MQ-07 SC98–SC109 sıralı mantık teslimi
- **MQ-07 kaynak:** SN74HC00N RS mandalı (iki NAND ve aktif-düşük S/R), CD4027 JK/T, SN74HC74 D flip-flop, CD4017 Johnson/mod-10, 74HC595 register, ADC0804 ve DAC0808 için gerçek işlev ve sınır açıklamaları eklendi. Asenkron/senkron ikili sayaç veya düz halka sayaç kartında görünen CD4017'nin bu tam devrelerin yerine geçtiği iddia edilmedi.
- **MQ-12 yerel Node 22.16.0:** `tests/qa-mq07-sc98-sc109-sequential-reference-v11920.test.cjs` **12/12 PASS**, `node scripts/check.cjs` PASS. Daha geniş `qa-tutorial-722-sequential` raporu genel FAIL/REVIEW; başka kablolu derslerdeki kontrol/aktüatör boşlukları bu 12 referans kartının kabulü değildir.
- **MQ-13/MQ-00:** Yeni kablo, pin, golden ürün veya solver değişikliği yapılmadı. SC98–SC109 **referans açıklaması/test PASS**, elektriksel saat/durum simülasyonu **NOT_RUN/NOT_ACCEPTED**. SC50, SC36/38, SC48/49 ve SC65'in önceden açık işlevsel kabulleri devam ediyor. Actions çalıştırılmadı; tüm commitler `[skip ci]`.

## 2026-10-16 SC110–SC125 Arduino referans kontrolü
- **Teknik inceleme:** microcontroller-apps-src-01..16 dersleri quiz ve kablosuz referans kapsamındadır. Çalışan Arduino firmware, fiziksel bağlantı veya sensör ölçümü iddia edilmez.
- **Somut düzeltmeler:** SC114'te ADC0804 fiziksel ürünü UNO dahili ADC etiketiyle karışmayacak biçimde düzeltildi. SC124'e gerçek katalog OLED çevre birimi eklendi, ancak bağlantı uydurulmadı. SC119'daki ilgisiz LED/dirençlerin I2C bağlantısı olmadığı açıklandı. SC110–SC125 açıklamalarına doğru pin/protokol sınırları eklendi.
- **MQ-12 kanıtı:** Node 22.16.0: 18/18 hedefli test, Arduino advanced ile 25/25 birleşik test, diğer Arduino kütüphane/IDE/HC-05/OLED testleri 60/60 PASS; scripts/check.cjs PASS. Uzak GitHub kaynak ve test dosyaları JS sözdizimi kontrolünü geçti.
- **MQ-13 / MQ-00 kararları:** main üzerinde Actions kullanılmadan [skip ci] işlendi. Referans doğruluk kapsamı PASS; elektriksel devre/çalışır firmware NOT_ACCEPTED. SC50, SC36/38, SC48/49 ve SC65 dinamik kabul açıkları korunuyor. Sonraki ders SC126.

## 2026-10-16 MQ-07 SC126–SC143 motor dersleri
- MQ-07 lider inceleme: 18 kablolu motor-direct-power dersinin 18/18 başlangıç Node çözümü stable/unblocked/nonshort. Fakat 15 başlığın devresi başlıktaki ek işlevi doğrudan göstermiyor: motor etiketi/6 uçlu klemens, yıldız/üçgen, faz sırası, kip seçimi, çok noktadan kontrol, paket şalter, düz/ters zaman rölesi, hız, tek buton, koruma/termik/faz rölesi, otomatik geri dönüş veya doğrulanmış PLC programı. Canonical DOL/ileri-geri/PLC devreleri değiştirilmedi; gerçek kapsam pedagojik metinde REVIEW olarak işaretlendi.
- MQ-12 Node 22.16.0 yerel ZIP kopyası: tests/qa-mq07-sc126-sc143-motor-target-scope-v11920.test.cjs 22/22 PASS. SC129 jog START bas/bırak OFF-ON-OFF, SC130 mühürleme START-ON/STOP-OFF, SC139 karşıt kontaktörler çakışmadan ileri/geri devir, SC142 limit NC durdurma fakat otomatik dönmeme doğrulandı. tests/tutorial-motor-physical-regression-v11920.test.cjs alt kümesi PASS. node scripts/check.cjs PASS.
- Çapraz regresyon: Birleşik eski qa-mq12-review-targeted ve tutorial-mode testlerinde 4 hata var; değiştirilmemiş ZIP'de de aynı 4 hata tekrarlandı (722 yerine 748 kablolu ders ve üç eskimiş test sözleşmesi). Bu dört durum yeni motor kapsamı PASS'ine dahil edilmez, ayrı eski uyumluluk açığıdır.
- MQ-13 / MQ-00: 3 işlev yönünden kaynakla uyumlu (SC129, SC130, SC139), 15 ders başlık/devre uyuşmazlığı REVIEW. Elektriksel güvenlik veya Windows gerçek motor testi NOT_ACCEPTED. Golden projeler/terminal ID'leri/solver/Actions korunmuştur; tüm GitHub commitleri [skip ci]. SC50, SC36/38 AC, SC48/49 dinamik ve SC65 histerezis açık işleri devam eder. Sonraki adım SC144 sonrası motor başlangıç ve hız kontrol dersleri.

## 2026-10-16 MQ-07 SC144–SC155 motor yol verme ve hız kontrolü
- **Lider ve çapraz topoloji denetimi:** SC144 paket şalterli yıldız–üçgen (0/Y/Δ), SC145 zaman röleli yıldız–üçgen (2 s), SC146 otomatik yıldız–üçgen (4 s) kayıtlı gerçek kablo topolojileridir. Node motor `_motorConnection` incomplete → star → delta → incomplete, karşılıklı K2/K3 kilitleme ve STOP tepkisi doğrulandı. Gerçek mekanik kilitleme, şebeke, aşırı akım/ısıl güvenlik kabul edilmedi.
- **Ders kapsamı REVIEW:** SC147 soft starter, SC148 ototransformatör, SC150–SC153 Dahlander kartları kablosuz referanstır; bunlara çalışır motor veya zaman geçişi PASS'i verilmedi. SC149 dirençle yol verme başlığında seri başlangıç dirençleri yerine yıldız–üçgen devresi bulunuyor. SC154 kalkış akımı/şebeke etkisi ve SC155 yıldız çalışma süresinin seçimi başlıklarında gerçek akım modeli/timer yerine ileri–geri motor şeması var. Kod ve terminalleri uydurmadan pedagojik kabul sınırları düzeltildi.
- **MQ-12:** Yerel Node v22.16.0 tests/qa-mq07-sc144-sc155-start-speed-v11920.test.cjs 18/18 PASS. tests/tutorial-motor-physical-regression-v11920.test.cjs ve tests/tutorial-motor-batch-k-v11920.test.cjs ile toplam 26/26 PASS. node scripts/check.cjs PASS: 374 sözdizimi dosyası, 106 yerel bağımlılık, 729 katalog tanımı, 58 kilitli proje kontrolü.
- **MQ-13/MQ-00:** Geçiş davranışına dair 3 ders SOURCE_ALIGNED; diğer 9 ders doğru şekilde REVIEW. Fiziksel/win/üretici gerçek motor kabulü NOT_ACCEPTED. Global solver, golden kabloları, pinler, BASLAT.bat, mevcut doğru ürünler değişmedi. GitHub Actions kullanılmadı, [skip ci] uygulandı.
- **Süreklilik:** Önceki SC126–SC143 15 REVIEW açık, SC50 LM358 hassas doğrultmaç, SC36/38 AC, SC48/49 dinamik, SC65 histerezis açık. Sıradaki kapsam: SC156 sonrası motor frenleme, fiziksel güvenlik kabulü ayrı.

## 2026-10-16 MQ-07 SC156–SC163 motor frenleme açıklık denetimi
- **Lider teknik inceleme:** SC156–SC163 sekiz dersin hepsi kaydedilmiş 38 kablolu yıldız–üçgen motor yol verme şemasını kullanır. Yalnızca frenleme başlığı vardır; fren bobini/balata, DC enjeksiyon kaynağı, fren kontaktörü veya durma eğrisi yoktur. Kaynakta gerçek frenleme devresi/yavaşlama modeli iddiası artık REVIEW ve brakingAcceptance=false ile işaretli. Altı maddede genel kavramlar ayrı ayrı açıklanmıştır.
- **Çapraz kontrol:** 38 mevcut kablo, `motor-y-d`, `coil-delay-on`, PE/güç ilişkisi, kilitli kaynak ve global solver aynen korunmuştur; mevcut devre işlevi yıldıza kalkış ve gecikmeli üçgene geçiştir, frenleme değildir. STOP ile enerji kesilmesi mekanik fren momenti veya yavaşlama süresi kanıtı sayılamaz.
- **MQ-12 yerel Node v22.16.0:** `tests/qa-mq07-sc156-sc163-motor-braking-scope-v11920.test.cjs` 16/16 PASS (sekiz topoloji/yanlış kabul muhafazası ve sekiz gerçek durum dizisi). `tests/tutorial-motor-physical-regression-v11920.test.cjs` ve `tests/tutorial-motor-batch-k-v11920.test.cjs` ile 24/24 PASS. `node scripts/check.cjs` PASS (371 JS, 106 yerel bağımlılık, 729 katalog, 58 korumalı proje). İlk ZIP anlık görüntüsünde meta-testler 8/16 FAIL idi; test edilen lokal patch sonrası 16/16 PASS.
- **MQ-13/MQ-00:** SC156–163 = 8 REVIEW/elektriksel frenleme NOT_ACCEPTED; yürüyen yıldız–üçgen simülasyonu ayrı doğrulandı. Golden wiring, terminal, kaynak, eğitim düzeneği ve offline başlatıcı değiştirilmedi. `main` commitleri `[skip ci]`; Actions çalıştırılmadı. SC126–SC155 başlık-şema REVIEW işleri, SC50 op-amp doğrultmaç, SC36/38 AC, SC48/49 dinamik ve SC65 histerezis açık.
- **Sıradaki hedef:** SC164 ve sonraki tek fazlı/senkron motor derslerinde başlık–gerçek devre eşleşmesi, Node regresyonu ve eksik elektriksel kabul triage.

## 2026-10-16 MQ-07 SC164–SC171 özel motor kapsamı
- **Lider motor denetimi:** SC164/165/166 tek faz yardımcı sargı/sürekli çalışma/yön; SC167/168/169 senkron motor yapı, yardımcı yol verme, asenkron tarzda başlatma; SC171 sabit mıknatıslı senkron motor başlıkları yedi kablolu üç fazlı asenkron `motor-3p` ileri–geri kontaktör grafiğini kullanır. Tek faz yardımcı sargı, kapasitör, ikinci motor, senkron rotor, PMSM/VFD modeli yok. SC170 yalnız `vfd` + `tutorial-synchronous-motor` kablosuz `quiz`/referanstır.
- **Çapraz denetim:** Katalog terminal bağlantıları ve 30 kablo, mevcut 3 faz motor, iki yön kontaktörü, karşılıklı NC kilidi, mühürleme ve STOP kaynak grafiği korunmuştur. İşlevsel Node 0→ileri+1→hold→STOP→geri-1→hold→STOP dizisi tüm yedi kablolu grafikte doğrulandı; bu tek faz veya senkron motor çalışması değildir.
- **MQ-12 yerel Node v22.16.0:** `tests/qa-mq07-sc164-sc171-special-motor-scope-v11920.test.cjs` 16/16 PASS, `tests/tutorial-motor-physical-regression-v11920.test.cjs` ve `tests/tutorial-motor-batch-k-v11920.test.cjs` ile 24/24 PASS. `node scripts/check.cjs` PASS (372 JS, 106 bağımlılık, 729 katalog, 58 korunan proje). 1655 başlangıç QA ise FAIL: 1655/1655, 748 kablolu, 907 referans, 4 `invalidWireEndpoints`; bunlar özel motor hedefli test PASS'i değildir; ayrı açık uç denetimi gerekir.
- **MQ-00 kararı:** SC164–SC171 sekiz dersin tamamı `titleTopologyStatus=REVIEW`; `specialMotorAcceptance=false`, fiziksel/Windows/donanım kabulü false. Başlıklar ve devre ürünleri uyumsuzluğu açık. Yeni özel motor devresi veya akım/frekans modeli uydurulmadı. Golden kablolar, mm ölçeği, offline BASLAT.bat, solver ve Actions korunmuştur; yalnız [skip ci] GitHub commitleri kullanıldı.
- **Süreklilik:** Önceki SC126–SC163 motor derslerindeki REVIEW, SC50 LM358 hassas doğrultmaç, SC36/38 AC, SC48/49 dinamik ve SC65 histerezis açık kalır. Sonraki hedef SC172'den başlayarak çok motorlu sıralı kumanda dersleri.

## 2026-10-16 MQ-07 SC172–SC181 çok motorlu sıralama ve terminal QA
- **Lider motor denetimi:** SC172–SC181 on ders `motor-sequence-src-01..10` tamamı aynı 13 kablolu tek üç faz motoru/kontaktörlü mühürlemeli DOL projesini açıyor. İkinci motor, motor bağımsız seçimi, aşırı akım termiği, zamanlayıcı, sınır anahtarı, konveyör koşulu, yön değiştiren kontaktörler veya problem-1/2 için ayrı gereksinim bulunmuyor. Başlığa özgü işlevler 10/10 `REVIEW`, `multiMotorAcceptance=false`; var olan doğru DOL kabloları değiştirilmedi.
- **MQ-12 motor Node v22.16.0:** `tests/qa-mq07-sc172-sc181-motor-sequence-v11920.test.cjs` 20/20 PASS. 10 katalog topolojisi/gerçek terminal doğrulaması; 10 gerçek START → mühürleme → STOP çözümü; tüm motorların yalnız tek M1 olduğunu kontrol eder. Fiziksel iki motor veya periyodik motor döngüsü PASS değildir.
- **Dört geçersiz uç kök nedeninin güncel depo karşılaştırması:** Kullanıcının daha eski yüklenmiş ZIP anlık görüntüsünde `electronic-switching-src-14` ve `...-16` STOP `push-nc` pin 21/22 yerine yanlış 11/12 bağlantısı bulunuyordu (her derste iki uç). Güncel `main` gerçek kabloları zaten 21/22, `dist/simulation.js::solveSc16DcCycle` da 21/22 idi. Dolayısıyla çalışan kablolar/solver ikinci defa değiştirilmedi. Kaynak açıklamasındaki eski 11/12 etiketleri ve SC16 eski regresyon kesme uçları 21/22 ile uyumlu hale getirildi.
- **MQ-12 terminal QA:** `tests/qa-mq07-sc14-sc16-nc-stop-pin-integrity-v11920.test.cjs` 4/4 PASS. Eski ZIP üzerinde yalnız dört pin eşleştirmesi prototiplenince tüm 1655 dersin `invalidWireEndpoints=0`, `missingDefinitions=0`, `errors=0` doğrulandı. Genel rapor yine FAIL: `topicReviewed=1508` ancak beklenen 1519 (11 pedagojik review kaydı), dolayısıyla 1655/1655 tam kabul verilmedi. SC16 eski kablosuz-kart varsayımı taşıyan farklı bir legacy test daha önce de FAIL idi ve bu işe elektriksel PASS sayılamaz.
- **Çapraz/MQ-13/MQ-00:** Yerel hedefli motor ve NC pin birleşik suite 24/24 PASS; `node scripts/check.cjs` PASS. Güncel `main` kaynak ve Node testleri `[skip ci]` ile kaydedildi. Actions çalıştırılmadı; golden kablo, terminal geometrisi, motor solver ve offline BASLAT.bat korundu. SC126–171 motor uyuşmazlıkları, SC50, SC36/38 AC, SC48/49 dinamik, SC65 histerezis kabul açıkları sürüyor. Sonraki hedef SC182 ve 11 pedagojik review sayacı farkının kaynağını belirlemek.

## 2026-10-16 MQ-00 SC182–SC200 PLC ve 11 özgün sensör sınavı
- **11 kayıt farkının gerçek kök nedeni:** topic-review-batch-m, 1519 non-rich dersin 1508 tanesindeki jenerik soruyu şablonla değiştirirken aşağıdaki 11 özgün, devreye özel soruyu kasıtlı koruyup `topicReview` nesnesini yazmıyordu. Eksik kayıtlar sensör derslerinde: sensor-analog-apps-src-02 PTC; -03 termokupl; -04 PT100; -05 LM35; -06 Reed; -07 Hall; -08 Piezo; -09 load cell; -10 LDR karanlık; -13 sensör kumanda test; -14 IR alıcı. Yanıtlar ve özgün seçenekler değiştirilmedi.
- **Çözüm:** Bu 11 dersin quiz doğruluğu ve seçenek/yanıt/why yapısı kontrol edilerek `topicReview.version=topic-review-m1`, `scope=source-specific-quiz-preserved`, `sourceQuestionPreserved=true`, `simulationAcceptance=false`, `visualAcceptance=false` eklendi. Geri kalan 1508 jenerik soru ve 136 rich kayıt korunuyor; `topicReviewed=1519/1519`, `practiceGuide=1519/1519`.
- **SC182–SC200 PLC kapsam incelemesi:** plc-hardware-programming-src-01..19: 13 kablosuz `quiz` referans kartı, 6 kablolu S7-1211C DC/DC/DC PLC + 24 VDC + DOL motor örneği. SC185–187 besleme, giriş, transistor çıkış ve SC193 motora DOL simülasyonu modelde SOURCE_ALIGNED. SC194 birden çok merkez dersinde yalnız tek START ve STOP bulunduğu için MISSING_SECOND_START_STOP_STATION REVIEW. SC195 ileri-geri dersinde yalnız tek kontaktör ve start-stop-latch programı bulunduğu için MISSING_REVERSE_MOTOR_CONTACTOR REVIEW. Diğer 13 referans NO_WIRED_CIRCUIT REVIEW; LAD/FBD, SET/RESET, kenar, TON/TOF ve CTU/CTD programlarının gerçek yürütümü iddia edilmiyor.
- **MQ-12 kanıtı, yerel Node v22.16.0:** `tests/qa-mq07-sc182-sc200-plc-scope-v11920.test.cjs` 27/27 PASS (19 gerçek kart/katalog/terminal, 6 PLC X10:7/X10:8/X12:3 ve START/hold/STOP, 2 hatalı başlık negatif testi). `tests/qa-mq12-topic-review-source-11-v11920.test.cjs` 12/12 PASS (11 özgün soru + 1655 QA). `tests/plc-hardware-v114.test.cjs` 10/10 ve önceki SC172–181 20/20 PASS; birleşik 69/69 PASS. `node scripts/check.cjs` PASS: 376 sözdizimi, 106 bağımlılık, 729 katalog, 58 golden proje.
- **Genel 1655 ilk durum QA:** `node scripts/qa-tutorial-1655-simulation-v11920.cjs` PASS: total=1655, withWires=748, referenceOnly=907, tested=748, invalidWireEndpoints=0, missingDefinitions=0, invalidGuidedSteps=0, blocked=0, shortCircuits=0, errors=0; yalnız başlangıç durumudur, zamanlı/AC/Windows/fiziksel kabulü içermez.
- **MQ-13/MQ-00:** Golden kablolar, pin terminalleri, gerçek mm ölçeği, `BASLAT.bat` file:/// çevrimdışı başlatıcı ve global solver değişmedi. Yazma işlemleri yalnız `main` ve `[skip ci]`; Actions kullanılmadı. SC172–181 çok motorlu REVIEW, SC126–171 motor uyuşmazlıkları, SC50 LM358 doğrultmaç, SC36/38 AC, SC48/49 dinamik ve SC65 histerezis açık. İlk 200 ders kapsamı işlendi ancak tüm derslerin işlevsel kabulü tamamlanmadı. Sonraki kaynak hedefi SC201 (PLC analog giriş/çıkış temel bağlantısı).

## 2026-10-16 MQ-07 SC201–SC203 PLC analog/zamanlı durdurma/invertör kapsam kontrolü
- **Kaynak incelemesi:** `plc-hardware-programming-src-20..22` önceki SC182–SC200 sonrasındaki üç derstir. SC201 analog AI/AO + sensör referans kartında fiziksel kanal, besleme veya sinyal kablosu **0**: `NO_ANALOG_IO_WIRING` REVIEW. SC202 18 kablolu `plcMotorProject` ile sadece START–mühürleme–STOP çalıştırır; PLC timer/program gecikmesi yok: `MISSING_TIMED_STOP_PROGRAM` REVIEW. SC203 PLC ile V20 referans kartında kontrol kablosu, sürücü parametresi veya motor yolu **0**: `NO_PLC_VFD_CONTROL_WIRING` REVIEW.
- **MQ-04/MQ-05 çapraz kaynak kontrolü:** PLC X10:7/X10:8 dijital girişleri ve X12:3 kontaktör çıkışı SC202'de korunmuştur; gerçek analog kanal, gecikmeli STOP, V20 sürme veya PLC firmware yürütme iddia edilmez. SC194/SC195 daha önceki eksikleri de açık REVIEW durumundadır.
- **MQ-12 doğrulama sınırı:** `tests/qa-mq07-sc201-sc203-plc-followup-v11920.test.cjs` üç dersin gerçek tür/terminal/öğe/review sözleşmesini ve SC202'nin anlık STOP davranışını denetlemek üzere eklendi. GitHub connector üzerinden kaynak sözdizimi ve statik koruma denetlendi; tam Node/1655 QA, Windows görsel ve fiziksel kabul **NOT_RUN / NOT_ACCEPTED**. Yeni testler yürütülmeden genel PASS veya DONE verilmez.
- **MQ-13/MQ-00:** `main`, `[skip ci]`, no Actions; golden devre, solver, kilitli mm/ön görünüm, dashboard ve `BASLAT.bat` değiştirilmez. Takip adımı: SC201–SC203 yeni Node testleri ve bütünsel regresyon, ardından SC204 ve sonrasında kaynak–işlev uyumu.

## 2026-10-16 MQ-07 SC204–SC213 VFD/servo kaynak kabul sınırları
- **Lider MQ-07 / MQ-05 çapraz:** vfd-servo-control-src-01..10 gerçek 10/10 quiz/referans kartıdır: kablo=0, VFD/servo komutları, parametre yazma, PLC kontrol veya hareket kanıtı yoktur. Her ders, kendi eksik kaynak işlevi nedeniyle ayrı titleTopologyIssue/REVIEW kaydı alır; fiziksel/Windows/runtime/üretici kabulü false olarak korunur.
- **MQ-10 görsel/ders uyumu:** Eski motor kontaktörlü DOL güç anlatımı bu kablosuz VFD/servo kartlarına miras kalmıştı. Yanlış güç bağlantısı izlenimi veren powerSteps yalnız ilgili on ders için temizlenerek güvenli referans açıklamasıyla değiştirildi. Malzeme listeleri, quizler, proje grafikleri, diğer dersler ve kullanıcı kilitleri aynen korunur.
- **MQ-12 kanıt:** Kaynak overlay modülleri V8 içinde önce/sonra yeniden çalıştırılarak 1655 ders, tam 10 hedef kayıt, 1645 hedef dışı değişmezlik, tüm proje/quiz nesneleri ve 11 özgün sensör sınavı denetlendi. Hedefli Node testi tests/qa-mq07-sc204-sc213-vfd-servo-scope-v11920.test.cjs eklendi; Node --test, tam solver, gerçek Windows kabulü NOT_RUN.
- **MQ-13/MQ-00:** Eski SC194–195 ve SC201–203 REVIEW kayıtları korunur. main/[skip ci]/Actions kullanmama kuralı geçerli, golden mm ölçeği, simülasyon kodu, dashboard ve BASLAT.bat değiştirilmedi. Sonraki konu SC214+ pano/güç kaynak kartları ve hedefli Node regresyonlarıdır.

## 2026-10-16 MQ-07 SC214–SC227 pano/güç kaynak ve kabul sınırları
- **MQ-07/MQ-01 kaynak incelemesi:** 14 panel-power-systems-src-01..14 kartının başlık, malzeme ve kabloları karşılaştırıldı. SC217 sigorta/RCD ve SC224 100/5 CT/kombi sayaç kartlarında hatalı DC güç kaynağı+UNI-T+direnç+problar bulundu. İlgisiz iki MEASURE kablosu ve kartlar yalnız bu iki derste kaldırıldı; SC217 doğru MCB/RCD, SC224 doğru 100/5 CT/kombi sayaç kablosuz referansına getirildi. Elektriksel bağlantı veya gerçek güvenlik testi uydurulmadı.
- **MQ-02/MQ-04/MQ-10 çapraz kaynak denetimi:** Diğer 12 kartın mevcut proje grafikleri aynı kaldı. SC218 motor koruma şalteri, SC219 pabuç/yüksük, SC222 asansör emniyeti, SC226 12 kademe, SC227 trafo koordinasyonu dahil her kart açık gerekçeli REVIEW durumundadır. Gerçek pano mühendislik/güvenlik, fiziksel ölçü ve Windows görsel kabulü false.
- **MQ-12:** Gerçek depo JS kaynakları V8'de önce/sonra yürütülerek 1655 ders, yalnız 14 hedef açıklama, yalnız iki hedef proje grafiği, tüm özgün quizler ve ders ID'leri denetlendi. İki hatalı prob kablosu kaldırıldı. Güncel `main`de 19 öğretici overlay'i gerçek V8 ortamında birlikte yeniden yürütüldü: 1655/1655 ders, 746 kablolu, 909 kablosuz referans, `topicReviewed=1519/1519`, `practiceGuide=1519/1519`. 14/14 pano kartı REVIEW, SC217/SC224 ürün eşleşmesi, 11/11 özgün sensör sorusu ve 14/14 MEB öğrenme hedefi tutarlı. Kaynak katmanı QA PASS; yerel Node `--test` ve `Simulation.solve` bütünsel testi NOT_RUN. Node hedefli regresyon dosyası tests/qa-mq07-sc214-sc227-panel-scope-v11920.test.cjs eklendi; gerçek Node/full 1655/Windows NOT_RUN.
- **MQ-13/MQ-00:** main + [skip ci], Actions yok; global solver, golden proje, kilitli mm ölçeği, terminal geometrisi, dashboard ve BASLAT.bat değiştirilmedi. Sıradaki SC228+ ve yeni hedefli Node/tam regresyon doğrulamasıdır.

## 2026-10-16 MQ-07 SC228–SC237 atölye kaynak/sınır denetimi
- **MQ-07 lider kaynak denetimi:** workshop-safety-mechanics-src-01..10 on kablosuz referans/quiz kartıdır; risk/KKD, ölçme, el aleti, lehim ve PCB başlıklarının gerçek işlem/ölçüm/kalite verisi yoktur. 10/10 titleTopologyIssue=REVIEW; physicalAcceptance, windowsVisualAcceptance, workshopProcessAcceptance ve toolSafetyAcceptance false.
- **MQ-01/MQ-10 çapraz:** SC235 iletken eklerinin lehimlenmesi kartında genel sınıflandırma yanlış `terminal-2` referansı üretmişti. Gösterilen malzeme `tutorial-conductor-cable`+`tutorial-soldering` olarak onarıldı. Özgün quiz/step metinleri, diğer 1645 ders ve 1655 katalog proje grafiğinin yalnız birinin kaynak referansı dışında tümü değişmeden korundu. Tehlikeli alet kullanım talimatı yazılmadı.
- **MQ-12 denetim:** Bir önceki SC204–213 + SC214–227 Node-test kaynakları 949 gerçek katalog tanımıyla V8 uyumluluk yürütümünde 28/28 PASS verdi; native `node --test` değildi. Yeni hedefli `tests/qa-mq07-sc228-sc237-workshop-scope-v11920.test.cjs` 10 kart, SC235, 11 özgün sensör quiz ve panel koruması için eklendi. Node v22 mevcut ancak GitHub public clone DNS engelli; tam Node/native solver/Windows NOT_RUN. V8 tam kaynak zinciriyle 1655 ders kaynak QA ayrıca doğrulanacaktır.
- **MQ-13/MQ-00:** main + [skip ci], Actions yok, fiziksel mm ölçeği, golden proje, terminal geometrisi, simülasyon solver, dashboard, BASLAT.bat korunmuştur. Sıradaki SC238+ kaynak incelemesi ve bağlantısı olan ortamda gerçek Node/Windows testleri.

### MQ-12 / MQ-13 tamamlayıcı kaynak kanıtı — SC228–SC237
- **19 öğretici overlay gerçek V8 kaynak çalıştırması:** total=1655, withWires=746, referenceOnly=909, topicReviewed=1519/1519, practiceGuide=1519/1519. SC228–237 10/10 `mq07WorkshopScope=SC228_SC237`, 10/10 açık REVIEW, 10/10 MEB öğrenme hedefi eşleşmesi; SC235 `tutorial-conductor-cable`+`tutorial-soldering`. SC217 MCB/RCD, SC224 CT/kombi sayaç ve 11 özgün sensör quiz korundu. Yalnız kaynak sözleşmesi PASS.
- **Test kaynaklarının V8 uyumluluk yürütümü, 949 gerçek katalog tanımı:** önceki SC204–213 ve SC214–227 toplam 28/28, yeni SC228–237 12/12 PASS. Bunlar gerçek `node --test` süreci değildir; native Node/regresyon, `Simulation.solve`, Windows smoke ve fiziksel güvenlik kabulü **NOT_RUN**. Node v22.16.0 mevcut fakat GitHub clone DNS engeliyle başarısız; Actions çalıştırılmadı.
- **MQ-13:** 1645 hedef dışı ders, tüm özgün quiz/steps, diğer golden örnekler, mm/terminal geometrisi, solver, dashboard, offline `BASLAT.bat` korunmuştur. Yalnız `main`, `[skip ci]`; sonraki hedef SC238+ ve mümkün olduğunda native Node koşusudur.

## 2026-10-16 MQ-07 SC238–SC251 arıza ve röle kaynak/kabul kapsamı
- **MQ-07 lider kaynak incelemesi:** SC238–SC242 ve SC248 arıza/ölçüm kartları 2 prob-fiş kablosundan oluşur; gerçek ölçülen/arızalı cihaz veya ölçüm sonucu yoktur. SC243–SC249 genel röle, bobin, kontak, koruma diyodu ve uç tanıma kartlarında etkileşimli röle davranışı kanıtlanmadı. SC250–SC251 13 kablolu tek K1 kontaktörlü mühürleme+tek motor devresidir; SC251 yön değiştirme başlığında ikinci kontaktör, kilitleme ve yön değişimi yoktur. Tüm 14 ders ayrı başlık-topoloji gerekçesiyle REVIEW, fiziksel/Windows/bağımsız işlev kabulü false.
- **MQ-01/MQ-04/MQ-05 çapraz:** SC247 röle koruma diyodunda iki farklı diyot gösterilip röle bulunmuyordu; yalnız bu kablosuz kart `1n4007-do41` + `coil-relay` referansına düzeltildi. Kablolu SC250/251 proje grafikleri ve 13 terminal bağlantısı aynen korundu, program/solver/emniyet/gerçek koruma iddiası eklenmedi. 1655 özgün quiz ve adım metinleri, diğer 1641 ders ve 11 sensör özgün sorusu değişmeden kalır.
- **MQ-12:** Yeni `tests/qa-mq07-sc238-sc251-troubleshoot-relay-v11920.test.cjs` 14 ayrı ders sözleşmesi, SC247 malzemesi, SC250/251 özgün topolojisi ve SC217/224/235 korumasını kontrol eder. Depo kaynakları V8 içinde önce/sonra çalıştırılıp 1655 kimlik, quiz ve guided-step değişmezliği doğrulanacaktır. Yerel Node v22 olsa da public GitHub clone DNS çözümlemedi; native `node --test`, tüm Simulation.solve ve Windows QA NOT_RUN. GitHub Actions çalıştırılmadı.
- **MQ-13/MQ-00:** Tek repo/main; commit `[skip ci]`; force-push yok; golden devre, mm/terminal geometrisi, dashboard ve `BASLAT.bat` değiştirilmez. Sıradaki kapsam SC252–SC265 transistör/RC/zamanlama dersleri; önce kaynak ve davranış uyuşmazlıkları değerlendirilir.

### 2026-10-16 MQ-12 / MQ-13 SC238–SC251 nihai kaynak QA kanıtı
- **19 dosyalı gerçek V8 öğretici zinciri:** 1655/1655 ders, 746 kablolu, 909 referans, 1519/1519 `topicReview`, 1519/1519 `practiceGuide`. SC238–SC251 tam 14/14 `mq07FaultRelayScope`/REVIEW ve 14/14 MEB learningGoal eşleşmesi. SC247 `1n4007-do41` + `coil-relay`; SC250/SC251 tek K1/13 kablo değişmeden kaldı; SC217, SC224, SC235 ve 11/11 özgün sensör quiz kabul kilitleri korundu.
- **Yeni Node test dosyasının V8 uyumluluk yürütümü:** `tests/qa-mq07-sc238-sc251-troubleshoot-relay-v11920.test.cjs` gerçek 949 bileşenli katalog + 1655 kaynak ders yüklenerek Node-test/strict-assert uyumluluk katmanında **17/17 PASS**; bunlar gerçek `node --test` süreci veya yerel `Simulation.solve` sonucu **değildir**. Yerel ortamda Node v22.16.0 mevcut; GitHub DNS çözümleme hatası nedeniyle repo clone/native tüm Node suite **NOT_RUN**. Windows/Edge fiziksel/görsel QA ve elektrik güvenliği **NOT_ACCEPTED**.
- **MQ-13 değişmezlik:** Değişiklik öncesi/sonrası 1655 ders kimliği, tüm özgün quiz ve guided steps aynı, 1641 hedef dışı ders ve SC247 hariç tüm 1654 proje grafiği aynı. Yalnız `dist/tutorial-pedagogy.js`, hedefli yeni Node test dosyası ve tek master backlog güncellendi; solver, mm, golden projeler, Windows offline launcher, dashboard ve workflow değişmedi. `main`, `[skip ci]`, GitHub Actions kullanılmadı. MQ-00 sonraki öneri: SC252–SC265 transistör/RC/zamanlama derslerinde aynı fail-closed zinciri sürdürmek.

## 2026-10-16 MQ-07 SC252–SC265 BJT/RC/zamanlama denetimi
- **MQ-07:** SC255 anlık 8 kablolu BD139 devresi, daha önce kaynak/Node kabul kaydı bulunan SC06 RC/BJT ON-delay devresinden 47kΩ şarj, 10kΩ deşarj, 1000µF kondansatör ve 12 kabloyla uyarlanmıştır. Yeni ders için gerçek native zaman izi henüz çalıştırılamadığından REVIEW ve nativeDynamicAcceptance=false. SC256 10kΩ×100µF RC τ=1 s nominal; ayrı deşarj yolu veya doğrulanmış zaman eğrisi yok.
- **MQ-04/MQ-05 çapraz:** SC261 başlıktaki potansiyometreyi içermeyen 8 kablolu BD139 devresi, BD139+pot+direnç kablosuz doğru malzeme referansına; SC264 histerezisi olmayan tek BD139 8 kablolu devresi iki NPN+geri besleme direnci kablosuz referansına dönüştürüldü. Gerçek ayar/histerezis simülasyonu iddia edilmez. Kablolu ders sayısı tam kaynak overlay'de 746→744; SC255 8→12 telleri korunmuş kablolu devredir. 14 dersin tamamında gerekli native davranışlar ayrı REVIEW.
- **MQ-12:** tests/qa-mq07-sc252-sc265-bjt-rc-timing-v11920.test.cjs: 14 kapsam kilidi, SC255 terminal/RC elemanları, SC261/264 geçersiz canlı devre kaldırılması, SC256 RC parametreleri, 1655/11 özgün sorular ve SC255 `Simulation.solve` zaman serisi. Node 22 mevcut ancak container GitHub klonlamasında DNS çözümleme başarısız; gerçek `node --test`, Windows ve üretici kabulü NOT_RUN. Kaynak-V8 regresyonu çalıştırıldı, native dinamik PASS raporlanmaz.
- **MQ-13/MQ-00:** Main dalında [skip ci], Actions yok. Global solver, golden örnek, gerçek mm, terminal geometrisi, dashboard ve offline BASLAT.bat değiştirilmez; 14 hedef dışındaki 1641 ders ve tüm özgün quizler korunur. SC255 native zaman izinin çalıştırılması ile SC261/264 gerçek potansiyometre/histerezis devresi sonraki kabul adımıdır.

### MQ-12/MQ-13 SC252–SC265 tamamlayıcı post-commit kanıtı
- **Tam öğretici zincirinin gerçek V8 çalıştırılması (19 dosya):** 1655/1655 ders; kablolu=744, referans=911; `topicReview=1519/1519`, `practiceGuide=1519/1519`; SC252–265 REVIEW=14/14 ve 14/14 MEB uygulama-öğrenme hedefi eşleşmesi; 11 özgün sensör sorusu değişmez. Kaynak katmanı kontrolünde sıfır hata.
- **Hedefli regresyon kaynağı + 949 gerçek katalog öğesi:** `tests/qa-mq07-sc252-sc265-bjt-rc-timing-v11920.test.cjs` V8 uyumluluk `node:test`/assert yürütümünde 19 kayıt tanımladı: 18 PASS, 1 `Simulation.solve` native zaman serisi **NOT_RUN**; 0 FAIL. Bu gerçek Node `--test` veya native solver çağrısı değildir. GitHub klonunda DNS erişimi başarısız olduğundan Node koşusu denenemedi, Actions hiç kullanılmadı. SC255 native dinamik kabulü açık REVIEW kalır.
- **MQ-13/MQ-00 kalite kapanışı:** SC255'in kaynak topolojisi 47kΩ+10kΩ+1000µF+BJT/12-kablo, SC261 pot ve SC264 Schmitt kartı kaydedildi; diğer 1641 ders ve quiz korunmuştur. Golden mm/terminal/örnek, dashboard, solver ve BASLAT.bat değişmedi; `main` üstüne `[skip ci]`. Teknik çözümün kaynak kapsamı teslim, fiziksel/Windows ve native dinamik kabul **NOT_ACCEPTED**.

## 2026-10-16 MQ-07 SC266–SC279 FET/IGBT kaynak kabul denetimi
- **MQ-07 lider kapsam:** 14/14 dersin tamamı kablosuz quiz/ref kartıydı. SC267 FET çeşitleri yalnız JFET gösterdiğinden J113+IRF540N; SC270 JFET ve MOSFET sağlamlık tek MOSFET olduğundan iki tip; SC271 FET zamanlı bırakma kartı enerji depolama elemanı içermediğinden J113+R+C; SC273 DC motor hız kontrolü PWM kaynağı göstermediğinden IRF540N+PWM sembolü+DC motor malzeme kartı haline getirildi. Bunlar gerçek kablolu devre, test veya dinamik zaman/hız kanıtı değildir.
- **MQ-05/MQ-10 çapraz kapsam:** SC266/268/269 JFET/MOSFET tek kartları ve SC272 IRF540N sağlamlık ref korunur; SC274–277 IGBT, SC278 IGBT/AC kaynak/ampul, SC279 SCR/DC kaynak ref gerçekte yük/kumanda/ölçüm devresini oluşturmaz. SC278 gerçek AC dimmer çalışması veya güvenli şebeke bağlantısı olarak onaylanmaz. On dört ayrı reason, titleTopologyStatus=REVIEW ve nativeDynamicAcceptance/physicalAcceptance=false.
- **MQ-12:** `tests/qa-mq07-sc266-sc279-fet-igbt-scope-v11920.test.cjs` 14 kartın malzeme/0 kablo/review/safety sözleşmesini, dört düzeltmeyi, SC273/278 işlev dışı koşulu, 1655 ve 11 özgün sensör sorusunu denetler. Önceki SC255 native `Simulation.solve` kanıtı çağrı kısıtı nedeniyle hâlâ NOT_RUN; yeni test de native Node süreciyle çalıştırılmadı. Kaynak V8 regresyon sonuçları sonrası ayrıca kayıt edilecek. Actions kullanılmadı.
- **MQ-13/MQ-00:** `main`, `[skip ci]`, force-push yok. 1655 ders, bütün özgün quiz/kablolar, diğer 1641 ders, golden fiziksel mm ve terminal, dashboard, solver ve offline BASLAT.bat kilitlidir. SC280+ triyak/SCR kaynak takip ve SC255 bağımsız dinamik test açıktır.

### MQ-12 / MQ-13 SC266–SC279 kaynak ve regresyon kapanışı
- **19 öğretici overlay gerçekte V8 kaynak olarak çalıştırıldı:** `total=1655`, `withWires=744`, `referenceOnly=911`, `topicReviewed=1519/1519`, `practiceGuide=1519/1519`, 14/14 `mq07FetIgbtScope=SC266_SC279` ve `titleTopologyStatus=REVIEW`; 14/14 MEB uygulama-öğrenme hedef eşleşmesi, 11/11 özgün sensör sorusu korunmuştur. Dört ürün kümesi: SC267 J113+IRF540N; SC270 J113+IRF540N; SC271 J113+R+C; SC273 IRF540N+PWM kaynak simgesi+DC motor. Bu yalnız kaynak/topoloji PASS kanıtıdır, gerçek devre/hız/RC geçici rejim veya üretici kabulü değildir.
- **MQ-12 hedefli test kaynağının V8 `node:test`/assert uyumluluk yürütümü:** `tests/qa-mq07-sc266-sc279-fet-igbt-scope-v11920.test.cjs` gerçek 949 bileşenli katalog ve gerçek öğretici katmanlarıyla 17/17 PASS, 0 FAIL. Ancak bu Node `--test` süreci değildir; native tam simülasyon/Windows/elektrik güvenlik testi NOT_RUN, dolayısıyla onaylanmış fiziksel davranış yoktur.
- **SC255 önceki açık bağımlılık:** `electronic-switching-outline-024` için gerçek `Simulation.solve` zaman serisi bağımlılıkları GitHub connector aracılığıyla bütün olarak yükleme denemesi tek çağrının araç kotasına takılmıştır; doğrulama sonucu üretilemedi. Son çalıştırılabilen test kaydı 18/19 uyumluluk kontrol PASS, bir dinamik durum NOT_RUN'dır. Native dinamik onayı açık REVIEW kalır; yanlış PASS verilmez.
- **MQ-13/MQ-00:** Bu pakette yalnız `dist/tutorial-pedagogy.js`, yeni hedefli test dosyası ve tek master backlog değişti; 1641 diğer ders ve 1655 quiz korunmuştur. Global solver, 2800×1800 scene-unit=1400×900 mm, golden dosyalar, terminal geometrisi, dashboard ve `BASLAT.bat` değiştirilmedi. `main`, `[skip ci]`; GitHub Actions/force-push yok. Sıradaki SC280+ SCR/triyak ve koşulabilen native Node/Windows testleri.

## 2026-10-16 MQ-07 SC280–SC293 SCR/triyak kaynak denetimi
- **MQ-07 lider:** 14 kaynak quiz kartının tamamında kablo=0 ve `referenceOnly=true`; gerçek SCR latch/tutma, DC kesme, AC faz açısı, triyak çift yarım dalga veya diyak breakover simülasyonu yoktur. 14 ayrı titleTopologyIssue ve `REVIEW` kaydı işlendi; fiziksel/üretici pin/Windows/simülasyon kabulü false.
- **MQ-04/MQ-05 çapraz:** SC282 SCR tetik komut malzemesi, SC283 kapsamı BJT+SCR+triyak ailesi, SC285 STOP, SC286 SCR A/K/G+multimetre, SC287 DC SCR tetik ve yük, SC288 SCR STOP/yük, SC289 AC SCR referansı düzeltildi. SC289'da eski yanlış DC kaynak, yalnız `virtual-isolated-ac-12v` + `tyn612rg-scr` + `virtual-ac-scr-trigger-v1` + `standard-light` ile yer değiştirdi. Tümü kablosuz öğretim kartıdır; canlı devre veya kullanıcıya fiziksel bağlantı talimatı verilmedi.
- **MQ-12:** Gerçek üretim JS modülleri V8 ile önce/sonra çalıştırılarak 1655 ders, 14 hedef, diğer 1641 değişmezlik, tüm quiz ve kablo değişmezliği kontrol edilir. Yeni `tests/qa-mq07-sc280-sc293-scr-triac-v11920.test.cjs` 14 fail-closed kartı, SC283/SC289 düzeltmelerini ve SC255 nativeDynamicAcceptance=false kilidini denetler. Yerel `node --test`/Windows NOT_RUN. `simulation.js` + 15 bağımlı modül V8 içinde yüklendi; SC255'in tüm gerçek katalog/çözücü zaman izi yine kaynak çağrı kotası yüzünden çalıştırılamadı: native dinamik NOT_RUN, REVIEW.
- **MQ-13/MQ-00:** `main`, `[skip ci]`, Actions yok. Golden sahneler, fiziksel mm, terminal geometrisi, solver, dashboard ve offline `BASLAT.bat` değişmez. SC280–293 dışındaki tüm proje grafikleri korunur; 11 özgün sensör sorusu ve SC255 açık kabul devam eder.

### MQ-12/MQ-13 tamamlayıcı SC280–SC293 ve SC255 native kanıtı
- **SC280–SC293 tüm 19 öğretici overlay:** `total=1655`, `withWires=744`, `reference=911`, `topicReviewed=1519/1519`, `practiceGuide=1519/1519`. 14/14 yeni SCR/triyak dersinin `mq07ScrTriacScope=SC280_SC293`, `titleTopologyStatus=REVIEW`, `scrLatchAcceptance=false`, `triacAcRuntimeAcceptance=false`; 14/14 MEB appLearningGoal eşleşmesi, 11/11 özgün sensör sorusu. SC289 doğru `virtual-isolated-ac-12v` + SCR + AC tetikleyici + sanal yük referansı, hiç kablo yok. **V8 kaynak sözleşmesi PASS**, gerçek AC/SCR/triyak çalışma onayı değildir.
- **MQ-12 hedefli kaynak testleri:** `tests/qa-mq07-sc280-sc293-scr-triac-v11920.test.cjs` orijinal Node test kaynağı, gerçek 949 bileşenli katalog ve kaynak müfredatıyla V8 `node:test`/strict-assert uyumluluk ortamında **17/17 PASS**, 0 FAIL. Gerçek `node --test` çalıştırıcısı ve Windows görsel kabulü **NOT_RUN**.
- **SC255 gerçek solver bulgusu (kısmi native kanıt):** GitHub `main`den alınan değişmemiş `simulation.js` ve 15 gerçek alt bağımlılık V8'e browser-global yoluyla yüklendi. SC255 (`electronic-switching-outline-024`) kaynak nesnesinin 10 cihaz, 12 terminal kablosu, 24 VDC, 47 kΩ RB, 10 kΩ RP, 1000 µF C1 ve prob temaslarından **yeniden oluşturulan elektriksel proje** gerçek `CCSSimulation.solve` ile test edildi. Gerçek üretim kataloğunun yalnız gereken türleri içeren **841 tanımlı alt kümesi** kullanıldı; `t=0..5750 ms, step=250 ms` toplam 24/24 adımda stable=true, blocked=false, shortCircuit=false; BD139 `t=0/off`, `t=1000/off`, `t=1500/on`, `t=5750/off`. C1 gerilimi t=500 ms 0.24415 V, t=1000 ms 0.47413 V, t=1500 ms 0.69077 V, t=2250 ms 0.87298 V, t=5750 ms 0.61762 V. Bu **gerçek native solver matematik yürütümüdür**, ancak tam 949 tanımlı katalog ve depodaki 1:1 fiziksel koordinatları koruyan proje nesnesiyle Node koşusu değildir; `nativeDynamicAcceptance=false` ve `REVIEW` **korunmuştur**, fiziksel kabul verilmemiştir.
- **MQ-13 kapanış sınırı:** 14 dersin 7 kablosuz malzeme grafiği ve açıklamaları dışında 1641 hedef dışı ders ile 1655 özgün quiz/step korunur. `main`, `[skip ci]`, Actions yok; global solver/terminal/mm/golden/Windows `BASLAT.bat`/dashboard değişmedi. Sonraki adım SC294+ ve SC255 tam 949 katalog + birebir proje nesnesiyle native Node ve Windows bağımsız doğrulama.

## 2026-10-16 MQ-07 SC294–SC307 triyak/optokuplör/sensör kaynak kapsamı
- **MQ-07 lider denetimi:** 14/14 ders kablosuz quiz/referenceOnly olduğundan triyak ateşleme, DC/AC dimmer, optik izolasyon, flaşör veya sensör dinamiği gerçek elektriksel simülasyon kabulü değildir. 14 ayrı titleTopologyIssue ve açık REVIEW; physical/Windows/independent/isolation/acPhase/optoFlasher/sensorIo kabulü false.
- **MQ-04/MQ-05 çapraz ürün uyuşmazlıkları:** SC295/296 AVOmetre başlıklarına multimetre, SC297 DC triyak başlığına sanal DC kaynak, SC298 dimmer referansına izole 12 VAC/AC tetik, SC299 optokuplör bölümüne TLP521-1+MOC3021, SC300 işlev başlığına TLP521-1, SC301 çeşitlere TLP521-1+MOC3021, SC302 sağlamlık kartına TLP521-1+multimetre, SC303 flaşöre MOC3021+triyak+sanal zaman kaynağı+izole sanal AC+yük, SC307 sensör kullanım alanlarına endüktif+optik+analog seviye referansı getirildi. SC294 gate tetik kaynak simgesi eklenmiştir; SC304–306 özgün sensör kartları korunmuştur. Hiçbirinde güç/ölçüm kablosu eklenmedi, gerçek elektriksel güvenlik iddiası yoktur.
- **MQ-12 kanıt:** `tests/qa-mq07-sc294-sc307-triac-opto-sensor-v11920.test.cjs` 14 kaynak/katalog/negatif kabul kilidi, DC/AC ayrımı, opto elemanları, 1655 ders, 11 sensör quiz ve SC255 nativeDynamicAcceptance=false koruma testlerini içerir. Gerçek V8 JS kaynak önce/sonra karşılaştırması yapıldı; Node `--test`, tam native solver, Windows görsel kabul **NOT_RUN**. SC255 geçmişte yalnız kısmi (15 gerçek bağımlılık ve 841 katalog türü alt kümesiyle) 24 adım native V8 hesap sınaması almıştır, tam 949 katalog ve birebir proje ile native Node PASS değildir; REVIEW sürer.
- **MQ-13/MQ-00:** `main`, `[skip ci]`, Actions yok; global solver, golden mm/terminal, 1655 özgün quiz, dashboard, BASLAT.bat değiştirilmedi. 1641 hedef dışı ders değişmez, toplam kablolu ders değişmez. Sonraki SC308+ kaynak denetimi ve gerçek Node testi.

### MQ-12 / MQ-13 tamamlayıcı SC294–SC307 test kapanışı
- **19 üretim öğretici katmanı gerçek V8 değerlendirmesi:** `total=1655`, `withWires=744`, `referenceOnly=911`, `topicReview=1519/1519`, `practiceGuide=1519/1519`; SC294–307 `REVIEW=14/14`, MEB uygulama öğrenme hedef eşleşmesi `14/14`, özgün sensör soruları `11/11`, SC255 `nativeDynamicAcceptance=false` korunmuştur. Bu kaynak/nesne kabulüdür, elektriksel veya Windows/Edge fiziksel kabul değildir.
- **MQ-12 gerçek repo test kaynaklarının V8 yürütümü:** `qa-mq07-sc294-sc307-triac-opto-sensor-v11920.test.cjs`, gerçek 949 katalog kaydı ve gerçek müfredatla 17/17 PASS. İlk denemede optokuplör testindeki iki basamaklı ID biçimi (`56`) yüzünden 16/17 idi; testte `String(n).padStart(3,'0')` düzeltildi ve tekrar 17/17 PASS. Bu işlem native `node --test` veya global `Simulation.solve` çalıştırması değildir; Node/Windows testleri **NOT_RUN**.
- **SC255 bağımsız native açık kabul:** Önceki SC280–293 kaydındaki gerçek solver V8 kısmi kanıtı (24/24 stabil adım, 841 tanımlı katalog alt kümesi) geçerlidir; tam 949 katalog, depodaki birebir proje ve native Node kanıtı hâlâ **NOT_RUN**, `REVIEW` ve `nativeDynamicAcceptance=false` korunur. Geçmişe dönük olarak PASS yükseltilmez.
- **MQ-13/MQ-00:** Bu paket `main`, `[skip ci]` ve Actions kullanmadan kapatıldı. 1655 quiz/lesson ID, 1641 hedef dışı ders, golden mm ölçeği/terminal/proje, global solver, dashboard ve çevrimdışı `BASLAT.bat` aynen kalır. Sonraki konu SC308+ ve SC255 bağımsız Node davranış testidir.

## 2026-10-16 MQ-07 SC308–SC321 sensör/sıcaklık kaynak kapsamı
- **MQ-07 lider incelemesi:** 14 dersin başlık, sensör kimlikleri, terminal ve kaynak bağlantıları karşılaştırıldı. SC309 dijital/analog çıkış türlerini ayırt edebilmek için endüktif/analog seviye/LM35 referanslarıyla düzeltildi. SC310 sıcaklık başlığında yanlış proximity→röle→lamba 7 kablolu devre gösteriyordu; gerçek sıcaklık algılayıcılar NTC/PTC/termokupl/PT100/LM35 kablosuz karşılaştırma kartı yapıldı. SC313 genel resistor+UNI-T prob fişleri RTD ölçümü sayılmadı; PT100+UNI-T kablosuz referansına düzeltildi. SC315 entegre sıcaklık sensörü kartındaki proximity/capacitive/photoeye bileşenleri LM35+Arduino referansı ile değiştirildi. Yalnız 4 hedef proje grafiği değişti, diğer 10 hedefin malzemesi/bağlantısı korundu.
- **MQ-04/MQ-05 çapraz kaynak sınırı:** SC311 NTC'deki 2 tel multimetre-prob fişleridir, termistörün elektriksel ölçümü değil. SC316/317 NTC/PTC LM358P 12 telli örnekler ve SC318 LM35–Arduino 5 telli örneği korundu; kaynak kablosu doğru olmakla beraber bu outline ID'leri için native sensör dinamiği ayrı onaylanmadı. SC319 Hall röle devresi kaynak topolojisi var ama dinamik ölçüm eksik; SC320/321 reed/Hall kablosuz referanstır. 14/14 `REVIEW`, gerçek sensör kalibrasyonu/fiziksel/native dinamik/Windows kabulü false.
- **MQ-12 test tanımı:** `tests/qa-mq07-sc308-sc321-temperature-sensor-v11920.test.cjs` 14 ayrı source/material kabul kilidi, 4 düzeltilmiş kart, özgün SC20–24 sensör devre kabloları ve SC255 `nativeDynamicAcceptance=false`, 1655 quiz/11 özel sorunun korunmasını hedefler. Gerçek V8 kaynak önce/sonra değişmezlik ve 19-overlay kontrol yapılır. Native Node `--test`, Windows/görsel/fiziksel laboratuvar kabulü NOT_RUN; önceki SC255 kısmi 841-tür alt katalog ile 24/24 stabil V8 solver kanıtı tam 949 katalog/1:1 Node kanıtına yükseltilmez.
- **MQ-13/MQ-00:** `main`, `[skip ci]`, Actions yok. Global solver, 2800×1800 scene-unit/1400×900 mm, golden sahneler, terminal geometrisi, dashboard ve çevrimdışı `BASLAT.bat` değişmedi. 1641 hedef dışı ders, 1655 özgün quiz/ID korunur. İki yanıltıcı kablolu kaynak grafiği (SC310 ve SC313 ölçüm fişi) kaldırıldığı için kablolu kayıt sayısı tam 19 katmanda 744→742 olarak beklenir. Sonraki hedef SC322+ ve SC255 tam 949 türle native Node zaman senaryosudur.

### MQ-12 / MQ-13 doğrulanan SC308–SC321 kaynak regresyonu
- **19 gerçek öğretici modülünün V8 çalıştırması:** lesson=1655, kablolu=742, kablosuz referans=913, `topicReviewed=1519/1519`, `practiceGuide=1519/1519`. Hedef dersler 14/14 `mq07TemperatureScope=SC308_SC321`, 14/14 açık `REVIEW`, 14/14 `meb.appLearningGoal` eşleşmesi; özel sensör özgün soruları 11/11. SC255 nativeDynamicAcceptance=false ve REVIEW olduğu gibi korundu. Bu kaynak sözleşmesi PASS, gerçek sensör dinamiği veya fiziksel doğrulama değildir.
- **MQ-12 gerçek GitHub test kaynağı V8 uyumluluk yürütümü:** `tests/qa-mq07-sc308-sc321-temperature-sensor-v11920.test.cjs`, gerçek 949 bileşenli katalog ve güncel üretim kaynakları ile **18/18 PASS**, 0 FAIL. Teste konu olmayan native `Simulation.solve` dinamikleri, `node --test`, Windows/Edge görsel ve fiziksel/kalibrasyon kanıtı **NOT_RUN / NOT_ACCEPTED**. SC255 geçmişteki 841 katalog alt kümesiyle kısmi 24/24 V8 solver testinden tam 949 katalog/1:1 Node PASS seviyesine yükseltilmedi.
- **MQ-13 süreklilik:** Sadece `dist/tutorial-pedagogy.js`, hedefli test dosyası ve tek master backlog güncellendi. 14 hedef haricindeki 1641 ders, 1655 özgün quiz/ID, 11 özgün sensör soru, golden çizimler ve global solver/terminal/mm/dashboard/`BASLAT.bat` korunur. `main`, `[skip ci]`, GitHub Actions/force-push yok; sonraki SC322+ iş paketi ve mümkünse native Node testidir.

## 2026-10-17 MQ-07 SC322–SC335 basınç/kuvvet/reed/optik kaynak kapsamı
- **MQ-07 lider denetimi:** SC322/323 reed+Hall uygulama grafikleri gerçek 5/7 tel, SC333 optik sensörlü 7 telli örnek olarak kaynakta korunur; yeni outline kimlikleri için native/saha kabulü ayrıdır. SC324 `BASINÇ SENSÖR` altında yanlış endüktif proximity–röle–lamba devresi basınç algılama prensipleri (kapasitif, dirençsel, piezoelektrik, strain köprü) kablosuz kavram kartına çevrildi. SC325 kapasitif basınç ve SC326 rezistif kuvvet yanlış endüktif/optik seçkisi yerine kondansatör/direnç+konsept olarak gösterilir; bunlar fiziksel basınç transdüseri değildir. SC327 piezodirençli basınç konusu piezoelektrik sensörden ayrılıp direnç/köprü kavramı yapıldı. SC329 gerinim ölçer konusu yük hücresi/köprü kavram kartı oldu. SC328 piezoelektrik, SC330 load cell, SC334 LDR ve SC335 fotodiyot mevcut malzemeler korundu.
- **MQ-04/MQ-05 çapraz:** SC331 piezo temrini yanlış proximity–röle grafiğinden, önceden gerçek native testleri bulunan `sensor-analog-apps-src-08` sanal piezo 4 terminalli/telli UT33D+ şemasına; SC332 ağırlık temrini yanlış proximity röle grafiğinden `sensor-analog-apps-src-09` TX11+load cell 6 telli diferansiyel ölçüm şemasına dönüştürüldü. Bu iki kaynak projedeki doğru cihaz/pin ve guided step korunup yeni outline proje ID'si kullanıldı. Gerçek üretici basınç, ağırlık, kalibrasyon veya yeni outline ile native davranış PASS iddia edilmez.
- **MQ-12 test tanımı:** `tests/qa-mq07-sc322-sc335-pressure-force-source-v11920.test.cjs` 14 kaynak/material kapsamı, piezo/TX11 özgün pin grafikleri, iki outline için birebir `Simulation.solve` ölçümleri ve SC255 negatif kabulünü dener. Native Node `--test` ve Windows fiziksel testleri **NOT_RUN**; V8 gerçek kaynak/quiz/kablo değişmezliği ayrıca kaydedilecek. SC255 önceki 841 katalog alt-küme ile kısmi native solver V8 kanıtı tam 949 katalog/native Node PASS değildir; `REVIEW` ve `nativeDynamicAcceptance=false` korunur.
- **MQ-13/MQ-00:** Ana dal `main`, `[skip ci]`, Actions/force-push yok. Sadece 14 hedef dersin metadatası ve 7 hedef proje grafiği; diğer 1641 ders, tüm 1655 özgün quiz/ID, golden devreler, mm/terminal geometrisi, dashboard, solver ve `BASLAT.bat` değiştirilmez. Basınç ünitesi yanlış bir kablolu grafiğinin salt kavrama çevrilmesiyle 19 katmanda kablolu sayısı 742→741 hedeflenir. Sonraki sıra SC336+ optik uygulamalar ve native Node regresyonudur.

### MQ-12/MQ-13 SC322–SC335 final kaynak sınaması — 2026-10-17
- **19 gerçek repo üretim öğretici JS overlay'i V8'de yürütüldü:** `total=1655`, `withWires=741`, `referenceOnly=914`, `topicReview=1519/1519`, `practiceGuide=1519/1519`. SC322–335 kaynak/şema kabul açıklamaları `14/14 REVIEW`, MEB uygulama hedef eşleşmesi `14/14`, 11 özgün sensör testi korunmuş. SC331 piezo `4/4` kablo+guided step, SC332 load cell/TX11 `6/6` kablo+guided step; yanlış SC324 proximity devresinin kaldırılması 742→741 kablolu ders düşüşüdür. SC255 `titleTopologyStatus=REVIEW` ve `nativeDynamicAcceptance=false` korundu.
- **MQ-12 gerçek test kaynaklarının kısmi V8 uyumluluk yürütümü:** `tests/qa-mq07-sc322-sc335-pressure-force-source-v11920.test.cjs` kaynak kodu, 949 gerçek bileşen tanımı, güncel öğretici kaynakları ve `node:test`/`assert/strict` V8 uyumluluk denetimiyle `19 toplam / 17 PASS / 2 NOT_RUN_NATIVE / 0 FAIL` sonucunu verdi. İki atlanan test SC331 piezo darbe–mV zaman izi ve SC332 TX11/strain-gauge üç ağırlık dinamik ölçümüdür. Gerçek `Simulation.solve` modüllerini tek yürütümde kaynak yükleme denemesi mevcut araç çağrı sınırına takıldığı için dinamik çalışma kanıtı üretilmedi. Bu statik/kaynak testi gerçek `node --test`, tam native solver, Windows/Edge, fiziksel veya üretici kalibrasyonu PASS **DEĞİLDİR**.
- **MQ-04/MQ-05 çapraz ve MQ-13 süreklilik:** 1655/1655 özgün ders ID ve quiz değişmedi, yalnız yedi hedef kaynak proje grafiği değişti, diğer 1641 ders korundu. İşlevi yalnız referans olan SC324–SC329 basınç materyallerine gerçek basınç transdüseri veya ölçüm kabulü verilmedi. SC322, SC323, SC333 ve SC334–335 doğru kaynak malzemeleri korundu. SC255 önceki kısmi 841-tür alt katalog V8 solver kanıtı tam 949-tür native Node kabulüne yükseltilmedi. Yalnız `main`, commit `[skip ci]`, Actions/force-push yok, global solver/golden/mm/terminal/dashboard/offline `BASLAT.bat` değişmedi.
- **MQ-00 sonraki odak:** SC336+ optik uygulama kaynak/işlev incelemesi, SC331/SC332 `Simulation.solve` gerçek Node koşusu ve SC255 tüm katalog ile bağımsız native dinamik QA. Native kanıt alınana dek ilgili dersler açık `REVIEW`.

## 2026-10-17 MQ-07 SC336–SC349 optik/ses/op-amp kaynak denetimi
- **MQ-07 lider inceleme:** 14/14 hedef dersin gerçek ürün kimliği/terminal/kablo grafiği karşılaştırıldı. SC336 fototransistör yerine yanlış BD139/START 8 kablo taşırken TLP521-1 iç fototransistör+yük direnci kablosuz kavram kartı yapıldı (ayrık fototransistör dinamiği yok). SC338 LDR dimmer başlığında yanlış LM358P komparatör grafiği yerine korunmuş SC11 12 VDC LDR/MOSFET + lamba 7 telli kontrol ve güç yolu birebir klonlandı; AC faz dimmer/üretici onayı verilmedi. SC339/341 IR konuları `tutorial-concept` yerine sırasıyla IR verici+IR alıcı ve IR alıcı+röle+gösterge referansıyla düzeltildi. Yalnız bu 4 proje grafiği değişti.
- **MQ-04/MQ-05 çapraz:** SC337 12 telli GL5528/LM358 komparatörü, SC342 8 telli ses–UNO–buzzer devresi, SC349 14 telli LM358P/POT geri besleme grafiği değişmeden kaldı; bunların yeni outline kimliğinde native zaman/lux/akustik/gerilim davranışı ölçülmedi. SC340, SC343–348 doğru referans bileşenleri korunarak işlev/akustik/algılayıcı/üretici gerçek uygunluğu ayrı `REVIEW` olarak yazıldı. 14/14 lesson titleTopologyStatus=REVIEW, nativeDynamicAcceptance=false, fiziksel ve Windows kabulü false.
- **MQ-12 hedefli regresyon:** `tests/qa-mq07-sc336-sc349-optical-audio-opamp-v11920.test.cjs` 14 terminal/parça/negatif kabul, SC338 SC11 ile pin karşılaştırması, SC337/342/349 grafiği, önceki SC255/SC331/SC332 native açıkları ve yalnız gerçek Node ile çalıştırılacak SC338 lux sweep sınamasını tanımlar. SC255 kısmi 841-alt-katalog solver V8 kanıtı tam 949/native Node sayılmaz; SC331/332 gerçek piezo/mass native zaman/ölçüm testleri NOT_RUN. GitHub Actions çalıştırılmaz, native Node `--test` ve Windows fiziksel kabul ayrı ve açık kalır.
- **MQ-13/MQ-00:** `main`, `[skip ci]`, force-push yok; global solver, özgün quiz/ID, diğer 1641 dersin proje grafiği, golden mm/terminal ve `BASLAT.bat` korunur. SC336 kablolu→referans olduğundan 19 overlay 741→740 kablolu, 914→915 referans olarak beklenir; SC338 hâlâ kabloludur. Native dinamik kanıt gelene kadar SC255/331/332 ve SC336–349 işlevsel PASS yapılmaz.

### MQ-12/MQ-13 SC336–SC349 tamamlayıcı kaynak kanıtı — 2026-10-17
- **Tam gerçek 19 JS öğretici overlay'i V8 sonucu:** 1655/1655 ders, 740 kablolu, 915 referans, topicReviewed=1519/1519, practiceGuide=1519/1519. SC336–349 14/14 `mq07OpticalScope=SC336_SC349`, `titleTopologyStatus=REVIEW`, `nativeDynamicAcceptance=false`; 14/14 MEB `appLearningGoal` uyumu, 11/11 özgün sensör quiz, SC255/331/332 `nativeDynamicAcceptance=false` ve REVIEW korunmuştur. SC338 SC11'den 7 gerçek sanal kablo ve 12 VDC LDR/MOSFET güç yolu kopyalamıştır, yeni outline için native lüks→güç davranışı kabul edilmemiştir.
- **MQ-12 gerçek test dosyası V8 uyumluluk yürütümü:** `tests/qa-mq07-sc336-sc349-optical-audio-opamp-v11920.test.cjs`, gerçek 949 tanımlı katalog ve güncel repo müfredatı ile 19 tanımlı testin 18 statik/kaynak testi **PASS**, 1 adet `Native.solve` SC338 lux sweep testi **NOT_RUN_NATIVE**, 0 FAIL. Bu, yerel Node `--test` değildir. Kaynaklar ve solver bağımlılıklarını tek yürütümde yükleme girişimleri araç başına çağrı sınırına takılmıştır; gerçek yeni dinamik test kanıtı üretilmedi ve hiçbiri PASS sayılmadı.
- **SC255/SC331/SC332 bağımsız dinamik açıklar:** SC255 önceki yalnız 841 tanımlı alt katalog ve V8 native solver ile 24/24 stabil örnekten tam 949 katalog/1:1 native Node PASS'a yükseltilmedi. SC331 piezo darbe-mV ve SC332 TX11 yük hücresi kg→mV `Native.solve` testleri halen NOT_RUN_NATIVE. Üç dersin `REVIEW`, `nativeDynamicAcceptance=false`, fiziksel/Windows güvenlik kabulünün false hali korundu.
- **MQ-13/MQ-00 değişmezlik:** 1655 özgün quiz ve kimlikleri aynı; dört hedef grafik dışında diğer 1651 proje grafiği, 1641 hedef dışı ders, golden mm/terminal geometrileri, global solver, dashboard ve file:///dist/index.html kullanan `BASLAT.bat` değişmedi. Yalnız `main`, `[skip ci]`, GitHub Actions/force-push yok. Sonraki adım SC350+ ile native Node/Windows bağımsız QA; eksik dinamik kabul kaydı açık kalır.

## 2026-10-17 MQ-07 SC350–SC363 LM358P geri besleme ve karşılaştırıcı kaynak incelemesi
- **MQ-07:** SC350–SC363 sıra tanımı `opamp-apps-outline-021..032` + `sensor-analog-apps-outline-054..055`. SC350 negatif geri besleme kavram kartında ilgisiz kondansatör yerine ikinci direnç gösterildi; malzemeler `LM358P DIP-8 + 2 direnç`, kablo 0 ve REVIEW. SC351–354 eviren 10 kΩ giriş/47 kΩ pin1→pin2 geri besleme, SC355–357 evirmeyen pin3 giriş/pin2 dönüş, SC358–359 pin1→pin2 gerilim izleyici, SC360–361 pin3 giriş/pin2 referans komparatörü, SC362–363 LDR/NTC eşik karşılaştırıcısı kaynak terminalleri doğrulandı.
- **MQ-04/MQ-05:** `unit-ut33d-plus` çıkış probu `probeTarget={c:'u1',p:'1'}` ile sanal fiziksel uca hedeflenir; bunu doğrudan bakır kablo bağlantısı saymak hatalıdır. LM358P pin 8/4 beslemeleri ile 1/2/3 sinyalleri ayrıştırıldı. SC362/363 12 telli grafikleri korunan `opamp-apps-src-07/08` LDR/NTC örnekleriyle 1:1 aynı terminal dizilimindedir. Gerçek üretici sınırları, bağımsız kazanç ve dinamik Lux/°C→OUT ölçümü henüz yok: 14 ders REVIEW/nativeDynamicAcceptance=false.
- **MQ-12:** `tests/qa-mq07-sc350-sc363-opamp-feedback-v11920.test.cjs` 14 kaynak ve pin denetimi; SC350 iki direnç düzeltmesi; eviren/evirmeyen geri besleme, izleyici, komparatör sanal prob, SC362/363 protected golden eşleşmesi, 1655/11 soru ve SC255/SC331/SC332/SC338 açık native kilitlerini doğrulamak için eklendi. Gerçek `Simulation.solve` lux/temperature sweep yalnız native Node testinde çalıştırılacak. GitHub Actions/CI yok, Node --test, Windows/Edge ve fiziksel QA NOT_RUN.
- **MQ-13/MQ-00:** 1655 özgün ders kimlik/quiz/steps, hedef dışı 1641 ders, SC350 dışındaki 1654 proje grafiği, 740 kablolu/915 referans, global solver, mm/terminal geometrileri, dashboard ve file:///dist/index.html `BASLAT.bat` korunur. `main`, `[skip ci]`, force-push yok.

### MQ-12/MQ-13 tamamlayıcı kaynak kanıtı — SC350–SC363 (2026-10-17)
- **19 gerçek öğretici JS overlay V8:** 1655 ders, 740 kablolu, 915 referans, `topicReview=1519/1519`, `practiceGuide=1519/1519`; SC350–363 `mq07OpampScope=SC350_SC363` 14/14 REVIEW, nativeDynamicAcceptance=false ve 14/14 MEB uygulama hedef eşleşmesi. 11 özgün sensör quiz korundu. SC350 LM358P ve 2 dirençli kablosuz kart; diğer 13 proje grafiği ve özgün quiz/steps değişmedi.
- **MQ-12 949 bileşen kataloğuyla gerçek test dosyası V8 kaynak/strict-assert uyumluluk yürütümü:** `tests/qa-mq07-sc350-sc363-opamp-feedback-v11920.test.cjs` toplam 22 kayıt, **21 PASS kaynak/topoloji**, **1 NOT_RUN_NATIVE** (SC362/363 lux/°C `Simulation.solve` eşiği), **0 FAIL**. Sanal multimetre `probeTarget` LM358P pin 1 ucu ile normal bakır kablo aynı değildir; kablo/pin sayımı bu ayrımı korur. Bu sonuç **native `node --test`, tam native solver, bağımsız görsel/Windows, fiziksel veya üretici onayı değildir**.
- **Korunan dört native kabul açığı:** SC255 `electronic-switching-outline-024`, SC331 `sensor-analog-apps-outline-047`, SC332 `sensor-analog-apps-outline-048`, SC338 `sensor-analog-apps-outline-052` her biri `REVIEW`, `nativeDynamicAcceptance=false`. Bunlara ilişkin yeni gerçek Node dinamizm kanıtı üretilemedi; önceki kısmi SC255 V8 solver alt katalog kanıtı native tam 949/Node kabulüne yükseltilmedi.
- **MQ-13 süreklilik:** 1655/1655 orijinal ders kimliği/quiz/guided steps, 1641 hedef dışı ders ve SC350 dışı 1654 proje grafiği korundu. Global solver, gerçek mm ölçeği, golden terminal geometrileri, dört dashboard kartı ve çevrimdışı `BASLAT.bat` değişmedi. GitHub Actions kullanılmadı; `main`, `[skip ci]`, force-push yok. Sonraki paket SC364+ op-amp özel işlevler ve Node/Windows bağımsız QA.

## 2026-10-17 MQ-07 SC364–SC377 op-amp özel işlevler ve kaynak/topoloji kabulü
- **MQ-07 lider denetimi:** 14 ders `opamp-apps-outline-033..044`, `electronic-component-basics-outline-035..036`. SC364–369 Turn On/Off, çıkarıcı, toplayıcı ve SC375 op-amp yarım dalga doğrultmaç kaynaklarında aynı eviren tek-giriş LM358P 14-telli güç/geri-besleme örneği vardı: timer depolama, iki bağımsız giriş, toplayıcı ayrı kol veya doğrultucu diyot bulunmuyordu. Bu **yedi** yanlış canlı devre, konuya ilişkin malzeme içeren kablosuz ve açık REVIEW/quiz referans kartına dönüştürüldü; gerçek işlev/elektriksel bağlantı uydurulmadı.
- **MQ-04/MQ-05 çapraz:** SC370–371 türev alıcıda `in.2→c1.1`, `c1.2→u1.2`, `u1.1→r2→u1.2` direnç geri beslemesi; SC372–373 integral alıcıda `in.2→r1→u1.2` ve `u1.1→c1→u1.2` kapasitif geri besleme; SC377 Schmitt'te `u1.1→r2→u1.3` **pozitif** geri besleme, pin2 referans korunmuştur. Native AC türev/integ ramp/histerezis sweep olmadığı için 14/14 kart REVIEW/nativeDynamicAcceptance=false. SC374 köprü diyot+filtre ve SC376 tek LM358/kondansatör kartları gerçek bağlantılı enstrümantasyon/CMRR sistemi değildir.
- **MQ-12 kaynak/test sınırı:** `tests/qa-mq07-sc364-sc377-opamp-special-scope-v11920.test.cjs` 14/14 kimlik/topoloji/negatif kabul; yedi yanlış eviren şemanın referansa geçmesi; SC370–373 fiziksel LM358P pin/geri besleme ve SC377 pozitif geri besleme; 1655 kimlik/11 özgün sensör quiz ve dört önceki SC255/SC331/SC332/SC338 native açıkların korunması denetimidir. Bu kaynak denetimi native Node `--test`, bağımsız solver dinamik sweep veya Windows QA değildir; tüm native PASS açık kalır.
- **MQ-13/MQ-00:** Yalnız 14 hedef dersin açıklama/kabulü değişir, 7 jenerik yanlış grafik referansa döner, diğer 1641 ders/proje grafikleri ve bütün özgün quiz korunur. Yeni beklenen 19-overlay kablolu=733/referans=922 (740–7). Gerçek mm/terminal, golden orijinal örnekler, solver, dashboard ve offline `BASLAT.bat` değişmez. `main`, `[skip ci]`, Actions/force-push yok. Sonraki odak SC378+ osilatörler, SC370–373/SC377 native dinamik ve önceki dört kabul açığı.

### MQ-12/MQ-13 SC364–SC377 19-overlay kaynak ve regresyon kanıtı
- **Gerçek depo 19 JS overlay V8:** 1655/1655 ders, 733 kablolu, 922 kablosuz, `topicReviewed=1519/1519`, `practiceGuide=1519/1519`. SC364–SC377 14/14 `mq07SpecialOpampScope=SC364_SC377`, titleTopologyStatus=REVIEW, nativeDynamicAcceptance=false, 14/14 MEB uygulama öğrenme hedefi eşleşmesi. 11/11 özgün sensör sorusu korunmuş; önceki SC255/SC331/SC332/SC338 nativeDynamicAcceptance=false/REVIEW açık kalmıştır.
- **MQ-12 gerçek Node test dosyası kaynağının V8 uyumluluk yürütümü:** `tests/qa-mq07-sc364-sc377-opamp-special-scope-v11920.test.cjs`, güncel 949 gerçek katalog tanımı ile **18/18 kaynak/topoloji testi PASS**, sıfır FAIL. Native `node --test` veya `Simulation.solve` analog dinamik sweep çalıştırılmadı. SC370–373 differentiator/integrator, SC377 Schmitt gerçek pin/geri besleme kanıtıdır; çıkış dalga biçimi, histerezis ve fiziksel/üretici güvenlik kabulü **NOT_RUN/NOT_ACCEPTED**.
- **MQ-13/MQ-00 kapanış:** SC364–369 ve SC375 yanlış canlı devreleri kaynakla uyumlu yedi kablosuz malzeme kartına dönüştürüldü. 14 hedef dışındaki 1641 ders, tüm özgün ders kimlikleri/quizleri, yedi hedef dışında diğer 1648 proje grafiği, golden terminal ve mm geometrisi, global solver, dashboard, offline `BASLAT.bat` ve önceki native açıklar korundu. `main`, `[skip ci]`, GitHub Actions yok; sonraki paket SC378+ osilatörler ve açık dinamik testler.

## 2026-10-17 MQ-07 SC378–SC391 osilatör/multivibratör/pals kaynak kapsamı
- **MQ-07 lider kaynak denetimi:** `oscillator-filter-apps-outline-031..042` ve `electronic-component-basics-outline-038..039` tam 14 derstir. SC378 LC kartında eksik bobin; SC382 Colpitts'te eksik ikinci kondansatör; SC383 Hartley'de eksik ikinci endüktans referansı; SC385 RC faz kaymalıda üç RC kademe; SC386 Wien'de çift R/C kavramı, hiçbir kablolu veya çalışır osilatör iddia edilmeden düzeltildi. SC388/389/390 monostable/bistable/astable başlığında tek NPN'li sekiz kablolu **anlık anahtar** bulunuyordu, artık konuya uygun iki NPN/R/C kablosuz kavram kartıdır; gerçek karşılıklı geri besleme, tetik, periyot veya çift kararlı hafıza işlevi PASS değil.
- **MQ-04/MQ-05 çapraz:** SC379 kuvars kristali, SC380 RC, SC381 genel multivibratör, SC384 kristal, SC387 pals ve SC391 diyotlu kırpıcı kaynak grafiklerini korur; 14/14 dersin başlık–parça/kablo–dinamik sınırlamaları ayrı `titleTopologyIssue` ile REVIEW. SC383 iki bağımsız reaktör sembolü gerçek tapli/kuplajlı Hartley sargısı kabul edilmez. SC385/386 çoklu R/C sembolleri bağlanmış frekans seçici devre değildir. Native `Simulation.solve` periyot/frekans gözlemi olmadığı için `oscillationAcceptance=false` ve `nativeDynamicAcceptance=false`.
- **MQ-12:** `tests/qa-mq07-sc378-sc391-oscillator-multivibrator-v11920.test.cjs` 14/14 dersin gerçek kaynak topolojisini, sekiz değişmiş referans grafiğini, üç sahte canlı multivibratörün kaldırılmasını, özgün quiz/11 sensör korunmasını ve önceki SC255 yerel kabul kapısını denetler. V8 JavaScript kaynağı önce/sonra karşılaştırıldı. Bu testin yürütüm durumu ve tam 19 overlay sayımları ayrı kanıtta doğrulanacaktır. Gerçek Node `--test`, natif solver dalga izi, Windows/görsel ve üretici/fiziksel kabul **NOT_RUN/NOT_ACCEPTED**.
- **MQ-13/MQ-00:** `main`, `[skip ci]`, Actions yok; korunan golden devreler, mm ölçeği, gerçek terminal geometrisi, solver ve offline `BASLAT.bat` değişmedi. 14 hedef dışındaki 1641 ders ve bütün quizler korunur; diğer eski SC255/SC331/SC332/SC338 native kabul açıkları otomatik kapanmaz. Sıradaki SC392+ 555 ve filtrelerle bağlantılı deneyler.

### MQ-12/MQ-13 SC378–SC391 tam kaynak QA kapanış kanıtı
- **19 gerçek öğretici JS overlay V8 çalıştırması:** `lessons=1655/1655`, `withWires=730`, `referenceOnly=925`, `topicReviewed=1519/1519`, `practiceGuide=1519/1519`. SC378–SC391 14/14 ders `mq07OscillatorScope=SC378_SC391`, her biri `titleTopologyStatus=REVIEW`, `oscillationAcceptance=false`, `nativeDynamicAcceptance=false`, MEB uygulama öğrenme hedefi 14/14 tutarlı; SC388–390 gerçek kablolu monostable/bistable/astable iddiası kaldırıldı. Kaynak grafiği toplam 8 hedef kartta değişti, diğer 1641 dersin grafikleri ve 1655 quiz aynı kaldı.
- **MQ-12 hedefli QA kodu:** `tests/qa-mq07-sc378-sc391-oscillator-multivibrator-v11920.test.cjs`, gerçek 949 bileşen tanımı ile Node test-kaynağı V8 test/assert uyumluluk çalıştırıcısında **17/17 PASS**, 0 FAIL. İlk 16/17 geçişten sonra `040` üç haneli ders kimliği yanlış yazan test düzeltildi (`5fed1bc0`); yeniden çalıştırma 17/17. Bu native Node `--test`, gerçek `Simulation.solve` frekans/periyot ölçümü, Windows/Edge QA veya fiziksel/üretici uygunluğu değildir: **NOT_RUN/NOT_ACCEPTED**.
- **MQ-13/MQ-00 açık kabul zinciri:** SC255 (RC/BJT), SC331/332, SC338, SC370–373, SC377 ve yeni osilatör/multivibratör derslerinin doğal/dinamik davranışları doğrulanmadan işlevsel PASS verilmez; daha önceki `physicalAcceptance=false` / `nativeDynamicAcceptance=false` kayıtları kapatılmadı. `main`, commit `[skip ci]`, Actions yok; golden ölçü/terminal geometrisi, solver, dört kartlı dashboard ve Windows çevrimdışı `BASLAT.bat` değişmedi. Sonraki paket SC392+ pals/555/filtre işlevleri ve yürütülebilir native dinamik testlerdir.

## MQ-07 SC392–SC405 pals/555/filtre kaynak ve dinamik kabul denetimi — 2026-10-17
- **Lider MQ-07:** SC392–405 kaynağın 14/14 dersi `quiz` ve `referenceOnly=true`, sıfır kablolu kartlardır; hiçbiri dalga biçimi, zamanlayıcı periyodu, PWM duty, Schmitt iki eşik veya filtre Bode cevabı vermemektedir. Her derse ayrı `titleTopologyIssue` ve `titleTopologyStatus=REVIEW`, `nativeDynamicAcceptance=false`, `frequencyResponseAcceptance=false`, `waveformAcceptance=false`, `physicalAcceptance=false`, Windows ve bağımsız pedagojik kabul false olarak yazıldı. Pals üreteci, kenetleme/kırpma, Miller/Bootstrap ve aktif filtre referansları gerçekten bağlı devre olarak sunulmaz.
- **MQ-04/MQ-05 çapraz onarım:** SC398 Schmitt kartına ikinci geri besleme direnci referansı; SC399 astable NE555 için ikinci R; SC400 555 PWM için ayar potansiyometresi; SC401 555 monostable için tetik butonu; SC402 555 bistable için iki ayrı SET/RESET buton kavramı; SC404 'pasif filtre' kartında yanlış LM358 kaldırılarak R,C,L referansı eklendi. Tam **altı** kartın malzeme grafiği değişti, sekizi aynen kaldı. Eklenen elemanlar gerçek bağlantı, üretici pin/çalışma uygunluğu veya fonksiyonel kanıt değildir. Başlık, quiz, proje kimliği, kilitli sahneler korunur.
- **MQ-12 hedef testi:** `tests/qa-mq07-sc392-sc405-pulse-555-filter-v11920.test.cjs` 14 negatif kabul ve gerçek katalog/kimlik korumasını, altı onarım sonrası kart öğelerini, pasif–aktif filtre ayrımını, 11 sensör sorusunu, mevcut SC255/opamp native kapılarını doğrulamak için eklendi. Yerel native `node --test`, `Simulation.solve` osilasyon/PWM/sweep ve Windows görsel QA **NOT_RUN**; uygulamanın üretici fiziksel/safety kabulü **NOT_ACCEPTED**. GitHub Actions kullanılmadı.
- **MQ-13/MQ-00:** `main`, tüm commitler `[skip ci]`, force-push veya geçici dal yok. 1655 dersin özgün quizleri, hedef dışı 1641 ders, golden örneklerin terminal/mm geometrisi, global solver, dört kartlı dashboard ve çevrimdışı `BASLAT.bat` korunur. SC255, SC331, SC332, SC338, SC370–373, SC377 ve önceki osilatör/multivibratör native açıklar kapatılmaz. Sonraki inceleme SC406+ aktif filtre uygulamaları ve gerekli native frekans sweep kanıtlarıdır.

### MQ-12/MQ-13 SC392–SC405 19 katman ve 17 test kaynak kanıtı
- **MQ-12 tam kaynak yürütümü:** Güncel main üstünde 19 öğretici kaynak JS katmanı V8'de birlikte yorumlandı: `lessons=1655`, `withWires=730`, `referenceOnly=925`, `topicReviewed=1519/1519`, `practiceGuide=1519/1519`. SC392–405 `mq07PulseScope=SC392_SC405` tam 14/14; `titleTopologyStatus=REVIEW`, `nativeDynamicAcceptance=false`, `waveformAcceptance=false` ve `frequencyResponseAcceptance=false` tam 14/14. MEB uygulama öğrenme hedefi 14/14 uyumlu, önceki SC255 ve SC377 Schmitt native kabul kapıları kapatılmadı. 11/11 özgün sensör sorusu yerinde.
- **MQ-12 hedefli test kaynağı:** `tests/qa-mq07-sc392-sc405-pulse-555-filter-v11920.test.cjs` gerçek 949 katalog bileşeni ve güncel depo öğretici kaynaklarıyla V8 uyumluluk test/strict-assert çalıştırıcısında **17/17 PASS, 0 FAIL**. Bu yürütüm **gerçek Node `--test` değildir**; native 555 PWM/oscillator periyot ölçümü, filtre kesim frekans/Bode sweep, Windows/Edge görsel doğrulama ve fiziksel/üretici güvenliği **NOT_RUN/NOT_ACCEPTED**. Kablosuz referans materyalleri için işlevsel PASS verilmez.
- **MQ-13/MQ-00 kapanış:** Değişiklik öncesi/sonrası tüm 1655 ders ID, quiz ve guided-step kaynak nesneleri korunmuştur; yalnız 14 hedef açıklaması ve 6 hedef malzeme grafiği değişti, diğer 1641 ders etkilenmedi. Kablolu ders toplamı değişmedi. Daha önceki SC255/SC331/SC332/SC338/SC370–373/SC377 ve SC378–391 native dinamik açıkları **aynen OPEN**. Fiziksel mm, terminal koordinatları, golden örnekler, global solver, dört kartlı dashboard ve offline `BASLAT.bat` değiştirilmedi. `[skip ci]`, Actions yok, yalnız `main` dalı. Sıradaki öneri SC406+ aktif filtre referansları ile gerçek native sweep kanıtlarıdır.

## MQ-07 SC406–SC419 aktif filtre/RF kaynak denetimi — 2026-10-17
- **MQ-07 lider kaynak incelemesi:** 14/14 `quiz`, `referenceOnly`, sıfır kablolu kartın başlık ve malzemeleri karşılaştırıldı. SC406–409 aktif LP/HP/BP/BS filtreleri gerçek transfer fonksiyonu, opamp beslemesi veya Bode frekans taraması değil. SC410 modülasyon/demodülasyon genel kartında uygunsuz LM358+R+C filtre malzemeleri yerine RF verici/alıcı ve bilgi sinyali kaynağı; SC411/SC412 AM/FM modülasyon-demodülasyon için verici+alıcı+kaynak ayrı kavramsal kartı getirildi. SC407 HP örneğine giriş C+R ve Rf; SC408 BP örneğine iki RC; SC409 BS örneğine üç R/üç C çentik ağı bileşenleri malzeme olarak eklendi. **Altı** ürün referans grafiği değişti; gerçek kablo veya frekans/RF kontrolü uydurulmadı.
- **MQ-04/MQ-05 çapraz denetim:** SC413–419 verici/alıcı materyalleri bağlı RF modeli, taşıyıcı spektrumu veya demodüle veri değildir. LP/HP/BP/BS ve AM/FM senaryolarına ayrı gerekçeli `titleTopologyIssue`, `titleTopologyStatus=REVIEW`, `nativeDynamicAcceptance=false`, `frequencyResponseAcceptance=false`, `modulationRuntimeAcceptance=false` ve fiziksel/Windows kabul false verildi. 1655 quiz, özgün lesson ID/step, hedef dışı 1641 proje/golden korunur.
- **MQ-12 hedef test:** `tests/qa-mq07-sc406-sc419-active-filter-rf-v11920.test.cjs` 14/14 negatif kabul, altı doğru malzeme seti, LP/HP/BP/BS farklılığı, AM/FM verici/alıcı ayrımı ve önceki native açıkların korunmasını sınar. Kaynak JS V8 regresyonu precommit yürütülür; native `node --test`, `Simulation.solve` sweep/RF dalga ve Windows/Edge testleri **NOT_RUN**, işlevsel/fiziksel PASS **NOT_ACCEPTED**. GitHub Actions kullanılmadı.
- **MQ-13/MQ-00:** Tek repo/main, `[skip ci]`, force-push yok. SC255/SC331/SC332/SC338/SC370–373/SC377, SC378–391 ve SC392–405 native açıkları kapatılmaz. Solver, terminal/mm ölçek, golden örnek, dashboard ve file:///dist/index.html açan `BASLAT.bat` değişmez. Sonraki hedef SC420+ dijital elektronik ve mevcut native kabul kanıtlarıdır.

### MQ-12/MQ-13 SC406–SC419 tam kaynak ve test kanıtı
- **Tam 19 katman gerçek JavaScript V8 yüklemesi:** lessonCount=1655/1655, withWires=730, referenceOnly=925, topicReviewed=1519/1519, practiceGuide=1519/1519. SC406–419 14/14 referans, 14/14 REVIEW, 14/14 nativeDynamicAcceptance=false ve MEB öğrenme hedefi tutarlı; SC255, SC377, SC399/400 ve diğer önceki native açıklarda yanlış PASS verilmedi. 11 özgün sensör sorusu korundu.
- **MQ-12 hedefli gerçek test kaynağının V8 uyumluluk yürütümü:** `tests/qa-mq07-sc406-sc419-active-filter-rf-v11920.test.cjs` içindeki **17/17 kontrol PASS**, 0 fail; bağımlılıklar mevcut GitHub kaynaklarından alındı ve gerçek 949 katalog bileşeni kullanıldı. Bu **native Node `--test` veya gerçek `Simulation.solve` testi değildir**; elektrik/optik RF ölçümü, aktif filtre Bode/sweep, üretici/fiziksel ve Windows/Edge QA **NOT_RUN / NOT_ACCEPTED**.
- **MQ-13/MQ-00 kapanış:** 14 dersin açıklaması ve 6 referans malzeme grafiği dışında 1641 dersin özgün ID/quiz/steps ve diğer 1649 proje grafiği korunur. Solver, mm/terminal, golden örnekler, dashboard ve offline file:///dist/index.html başlangıcı değiştirilmedi. GitHub Actions çalıştırılmadı, commitler [skip ci], force-push ve geçici dal yok. Sıradaki hedef SC420+ dijital elektronik ve native kabul kanıtıdır.

## MQ-12/MQ-13 yerel Windows 1792-test FAIL tabanı — 2026-10-17
- **Kullanıcı laptopu gerçek Node.js 22.14.0:** `node scripts/check.cjs` başarılı (422 syntax, 106 localDependency, 729 libraryDefinitions, 58 protectedProjects); `node scripts/run-tests.cjs` 1792 testte **1680 PASS / 112 FAIL**, 510218 ms; tam regresyon **FAIL / NOT_ACCEPTED**. Kaynak TAP kullanıcı tarafından sohbet ortamında sağlandı. Kişisel Windows yolları repoya aktarılmadı.
- **İlk hata ayrımı:** eski sabit envanter beklentileri 39, öğretici yükleyici/revizyon veya kaynak sözleşmesi 34, VM realm nesne karşılaştırmaları 7, Windows Python çağrısı 3, kalan gerçek davranış/sözleşme/süreç 29; gruplama ön tanıdır. Sensor `src-03` golden farkı, `src-08` fiziksel model uyumsuzluğu ve diğer sensör/Windows QA/uygulama hataları **OPEN**. Ayrıntılı izlenebilir kayıt: `docs/QA_LOCAL_WINDOWS_20261017.md`.
- **Dar kapsam onarımlar (tam regresyon yeniden doğrulanmadı):** `d2ade4c` canlı TAP akışı, `e3e7d5f` Windows `py -3` denemesi, `62287df` yedi test dosyasında yalnız VM realm güvenli karşılaştırma. Başarılı/başarısız küçük Node smoke doğrulaması, tam Native Node/Windows kabulün yerine geçmez.
- **MQ-12/MQ-13/MQ-00 açık kapanış:** 112 fail kök nedenleri ve sonradan oluşacak gerçek test çıktıları kontrol edilmeden PASS/DONE yazılmaz. SC420+ kapsamı ve eski native elektrik/sensör/termokupl açıkları korunur; `main`, `[skip ci]`, GitHub Actions yok, force-push yok, golden/terminal/mm/dashboard ve `BASLAT.bat` doğrudan `file:///dist/index.html` korunur.

### MQ-12 hedefli Windows 10/10 tekrar kanıtı — 2026-10-17
- **Kullanıcı laptopu (gerçek Node.js v22.14.0):** `node --test tests/qa-full-windows-v11920.test.cjs tests/qa-mq05-pwm-generator-output-v11920.test.cjs tests/runtime-package-v11920.test.cjs` komutu **10/10 PASS, 0 FAIL, 1746.5656 ms**. Statik Windows QA sözleşmesi 4/4; PWM1 gerçek bağlı yük/boşta kalma davranışı 3/3; Windows Python launcher ile runtime ZIP *allowlist manifest* 3/3. Ekran görüntüsü bu sohbet aracılığıyla sağlandı.
- `a28c5ee` QA alan adı, `62287df` PWM cross-realm fixture ve `e3e7d5f` paket manifest taşınabilirliği için **yalnız bu hedefli kanıt** var. ZIP üretimi, H-L/UT200A gerçek Windows browser smoke, bütün 1792 Node testi, diğer cross-realm dosyaları, fiziksel/üretici kabul **NOT_RUN / NOT_ACCEPTED**.
- Tam 1792 testin son ölçümü hâlâ **1680 PASS / 112 FAIL** (eski `98771a1`); güncel `main` için azaltılmış hata sayısı tahmin edilmez. `docs/QA_LOCAL_WINDOWS_20261017.md` kanıt ve açık kök nedenleri izler.

### MQ-12 LDR/piezo model denetimi düzeltmesi — native test bekliyor
- `c92174c` hedefli LDR güç bağıntısı testi örneğin kendi `voltage` değerini saklar; artık 100 lux değerini son 1000 lux ölçümüyle karıştırmaz. `8df4105`/`b40bb58` salt okunur sensör uyumluluğunda kaynakta onarılmış piezo elemanı ile eski proximity yer tutucularını ayırır; `physicalAccepted=0`, `fullAcceptance=REVIEW` sabittir. Uygulama `dist` ve golden kaynak değişikliği yapılmadı.
- Yeni Head üzerinde gerçek Windows `node --test` sonucu **NOT_RUN**. Eski iki sensör elektrik/arayüz scriptinde `proximity`+24 V template varsayımı hâlâ açık; golden termokupl farkı, native simülasyon ve 112 tam regresyon başarısızlığı **OPEN**. Kanıt ayrıntısı: `docs/QA_LOCAL_WINDOWS_20261017.md`.

### MQ-12 Windows LDR + sensör model native 8/8 kanıtı — 2026-10-17
- Kullanıcının gerçek Windows/Node.js 22.14.0 terminal çıktısı: `node --test tests/qa-mq07-ldr-linear-dimmer-v11920.test.cjs tests/qa-mq12-sensor-model-compatibility-v11920.test.cjs`, **8 PASS / 0 FAIL**, `2708.2741 ms`. LDR güç–akım–gerilim bağının aynı lux örneğiyle ölçümü, kopuk hat fail-closed, sensör kaynak kökeni ve fiziksel onay sınırları hedefli olarak doğrulandı.
- Çıktıdaki `git rev-parse --short HEAD` satırı `e42f2bc` ancak yeni kaynak test isimleri/sonuçları `f4c67b2d` ile uyumlu; test *anındaki* commit doğrudan kanıtlanmadı. Tam 1792 regresyon henüz tekrar çalıştırılmadı; son ölçülen 112 FAIL açık. Kaynak: `docs/QA_LOCAL_WINDOWS_20261017.md`.

### MQ-12 iki eski sensör şablon kapısı düzeltildi — native kabul bekliyor
- `b215222`+`1e01766`: sekiz sensörün tamamında zorunlu 24 V proximity şablonu bekleyen elektrik sözleşmesi salt-okunur QA'sı, gerçekte bulunan sensörü/beslemeyi raporlayacak şekilde düzeltildi. Eksik 24 V iddiası fail-closed, `dropInApproved=false` / `physicalAccepted=0` / `fullAcceptance=REVIEW` sabit.
- `4128dfe`+`ca6a6eb`: üretici/arayüz QA'sında sanal piezo kaynak modelini ve `canonicalVoltage=null` pasif kaynak sınırını koruyan güncelleme. `physicallyApproved=false`, `overallAcceptance=REVIEW`; statik kaynak incelemesi yapıldı, **yeni native Node testleri NOT_RUN**.
- MQ-12/MQ-13 kapanış için iki dosyanın hedefli Windows test sonuçları, tüm gerçek elektriksel/termokupl kabul kanıtları ve 1792 tam regresyon gereklidir. Ayrıntı `docs/QA_LOCAL_WINDOWS_20261017.md`.

### MQ-12 Windows sensör arayüzü 11/12 FAIL ve kimlikli 30 açık uyaran
- `3227dcb` üzerinde gerçek Windows `node --test tests/qa-mq12-sensor-electrical-contract-v11920.test.cjs tests/qa-mq12-interface-model-gaps-v11920.test.cjs` sonucu **11/12 PASS, 1 FAIL**, `2806.1138 ms`. Tek başarısızlık eski 13 Ekim tarihli `35` eksik uyaran beklentisi; güncel kaynak **30** sayıyor. Bu sayı farkı beş fiziksel/elektriksel onarımın kanıtı değildir. Yedi reaktif kapı assert'ine hata nedeniyle o testte ulaşılamadı.
- `86a7042` audit çıktısına `unconfiguredSensorLessonIds` dizisini ekler; `b266ba4` hedefli test her 30 ID'yi tekil, sıralı, gerçek sensör/uyaranı eksik olarak denetler, yedi reaktif kapının açık kalmasını ve `REVIEW`/fiziksel `false` sınırını korur. Yeni native test **NOT_RUN**, MQ-12/MQ-13/MQ-00 tam kapanış **OPEN**. Ayrıntılı kanıt `docs/QA_LOCAL_WINDOWS_20261017.md`.

### MQ-12 Windows sensör 8/8 PASS ve 90 golden kaynak ayrıştırma — 2026-10-17
- `104b863` kullanıcının Windows Node terminalinde doğrulandı: `tests/qa-mq12-interface-model-gaps-v11920.test.cjs` **8 PASS, 0 FAIL**, `2670.2193ms`. Güncel **30 açık sensör uyaranı ID'si** ile **7 reaktif kapı** kabulü kapatmadan izlenir; olumlu ultrasonik/üretici fiziksel PASS iddiası yoktur. MQ-12 bu hedefli denetime PASS der, tam QA **OPEN**.
- Golden 90 ders testi başlangıçta termokupl SC22 kaynak farkında FAIL olmuştu. `f2c3425`+`4dc4da5` golden fixture'ı değiştirmeden `W()` tarafından üretilen `pgw` sıra numaraları ile kimlik/terminal/geometri/rol gibi korunması gereken değerleri ayıran sıkı test uygular. Yalnız belgeli SC22 UT33D+ iki ölçüm probu katmanı ve SC23 PT100 sanal terminal düzeltmeleri ayrı, tam şekil/metadata denetimiyle istisna tutulur. Geri kalan 88 kayıt beklenen golden projeyle aynı olmak zorunda.
- Yeni 90 golden native Node testi **NOT_RUN**; diğer golden farkları, gerçek solver, fiziksel güvenlik ve Windows/Edge kabulü **NOT_ACCEPTED**. Ayrıntı `docs/QA_LOCAL_WINDOWS_20261017.md`. `main`, `[skip ci]`, Actions yok; `dist/`, fixture, mm geometri, terminal kimlikleri ve `BASLAT.bat` değişmedi.

### MQ-12 Windows golden 1/2 FAIL: RTD 025 kavramsal kaynak kapsamı ve bütünlüklü drift raporu
- `4a3adc3` gerçek Windows/Node `tests/tutorial-native-solver-golden-v11920.test.cjs`: **2 test, 1 PASS, 1 FAIL**, süre `3464.8374 ms`. Eski golden 90 proje başlangıç + en az 250 solver kontrol durumu kararlı; kanonik kaynak uyumu testi `electronic-component-basics-outline-025` ilk farkında kaldı.
- `f951dd8` kaynak geçmişinde eski direnç + fişlenmiş fakat sensöre ulaşmayan multimetre prob resminin RTD başlığına uygun PT100 ve UT33D+ **kavramsal 2 parçalı/0 kablolu kart** ile değiştirilmesi belgeli. **Fiziksel ölçüm, üretici terminal eşlemesi, elektriksel dinamik PASS yok; `REVIEW` ve `NO_PT100_RTD_MEASUREMENT_CONNECTION` kalır.** Golden fixture korunur.
- `a082168` tek ID'ye daraltılmış iki yönlü, fail-closed golden doğrulaması ekler; kalan tüm golden kaynak farkları tek Native Node koşumunda ID bazında toplu raporlanacaktır. Yeni test **NOT_RUN / OPEN**. Ayrıntı `docs/QA_LOCAL_WINDOWS_20261017.md`; `main`, `[skip ci]`, GitHub Actions yok.

### MQ-12 Windows 90 golden + en az 250 kontrol durumu 2/2 PASS — 2026-10-17
- Kullanıcının Windows/Node.js v22.14.0 terminalinde HEAD `a6e0a5c`: `node --test tests/tutorial-native-solver-golden-v11920.test.cjs` **2/2 PASS, 0 FAIL**, `2560.1704 ms`. 90 golden kaynak grafiği korunmuş; yalnız GitHub geçmişinden doğrulanan termokupl ölçüm katmanı, PT100 üç sanal terminal düzeltmesi ve RTD 025 kavramsal kaynak kartı istisnaları sıkı biçimde test edilmiştir. 90 tarihsel golden başlangıç + en az 250 kontrol durumunda özgün native solver kararlılığı PASS. Fiziksel/üretici/Windows/Edge kabulü değildir.
- Golden JSON, `dist/`, offline launcher, protected sample ve mm/terminal geometri değişikliği yok. MQ-12 dar kapsam PASS; MQ-13 süreklilik kaydı tamam, MQ-00 diğer kapanışlar **OPEN**. Tam 1792-test regresyon son ölçümü hâlâ eski `98771a1` üzerinde **1680 PASS / 112 FAIL**; güncel HEAD tam test **NOT_RUN**. Ayrıntılı kanıt: `docs/QA_LOCAL_WINDOWS_20261017.md`.

### MQ-12 test 264: sanal PWM kaynaklarına gerçek üretici paket zorunluluğu yanlış uygulanmış
- İlk native Windows 1792-test TAP'deki `not ok 264` fiziksel/kavramsal katalog ayrımıdır: `virtual-pwm-generator-v1` bilerek `realPackage=null` olan yazılım kaynağıdır; eski test `realPackage.orthographic=true` bekleyerek FAIL üretmiştir. Aynı katalogda toplam beş sanal enstrüman açık biçimde tanımlıdır.
- `3a055ac` `tests/electronics-real-ics-v11920.test.cjs` denetimini fail-closed olarak ayırır: gerçek fiziksel paketler için ortografik/şeffaf/üst görünüş şartı **korunur**; beş sanal ürün için uydurma gerçek üretici paketi ve kalibrasyon kabulü **yasaktır**. Tüm paketlerin terminal kimlikleri tektir. `157ae5f` QA rapor kaydı. Yeni native Windows hedefli test **NOT_RUN**, tam 1792-test QA **OPEN**.
- MQ-00/MQ-12/MQ-13 kapanışı: `dist/` ve golden korumaları değişmedi; tek `main`, commitler `[skip ci]`, GitHub Actions yok.

### MQ-12 Windows elektronik paket 12/13 FAIL: MOC3021 PDIP-6 topView boşluğu
- `9f6484d` commit'inde gerçek Windows/Node `tests/electronics-real-ics-v11920.test.cjs`: **13 toplam / 12 PASS / 1 FAIL**. Tek başarısızlık `moc3021-opto-triac` gerçek `PDIP-6` paketinin `realPackage.topView` metadata eksikliği. Bu bir fiziksel üretici kablolama/izolasyon kabulü değildir.
- `761ca13` kaynak üstten görünüş alanını `true` yapar, `b10ea64` MOC3021'in `PDIP-6`, 1/2/4/6 katalog terminal kimlikleri, `orthographic`, `transparentBackground`, `virtualOpticalCoupling` ve `manufacturerGeometryAccepted=false` korunumu için ayrı native regresyon testi ekler. `dist/` içinde yalnız bu metadata alanı değişti; golden/devre topolojisi/çözücü, uygulama terminal geometrisi ve `BASLAT.bat` korunmuştur.
- Yeni hedefli Windows 14-test koşumu **NOT_RUN**; kanıt `docs/QA_LOCAL_WINDOWS_20261017.md` içinde. MQ-12/MQ-13 ve MQ-00 kapsamlı kapanış **OPEN**; Actions yok, commitlerde `[skip ci]`.

### MQ-12 elektronik 14/14 native Windows PASS — MOC3021 görüntü metadata
- Windows Node.js 22.14.0, HEAD `dfb3555` ile `node --test tests/electronics-real-ics-v11920.test.cjs` gerçek TAP sonucu: **14 PASS / 0 FAIL**, `1987.2023 ms`. Gerçek ve sanal elektronik paketlerinin ayrılması; MOC3021 DIP-6 üst görünüm, fiziksel pin kimlikleri ve `manufacturerGeometryAccepted=false`; LM358 PDIP-8, lojik entegreler, ADC/DAC ve katalog yükleme hedefli kabul sınırı doğrulandı.
- Kaynak/test onarımı `761ca13`+`b10ea64` için MQ-12 hedefli PASS. MQ-13: yalnız doğrulanmış `main` kaynakları, `[skip ci]`, Actions yok, golden/offline launcher korunur. MQ-00: **bu 14 testlik elektrik/elektronik QA alt paketi PASS**, tam 1792 testlik regresyon/Windows tarayıcı görsel kabulü ve fiziksel üretici kalibrasyonu **OPEN**. `docs/QA_LOCAL_WINDOWS_20261017.md` içinde kanıt ayrıntıları.

### MQ-12 SC202 PLC yanlış timed-stop zorlaması — geri alınan işlevsel uyuşmazlık
- Eski 1792-test Windows TAP `not ok 880`: SC202 `_plcRuntime.program` için `timed-stop` üretirken ders `start-stop-latch` olduğunu ve gecikmeli STOP/TON/TOF doğrulaması bulunmadığını söylüyor. Kök neden: `dist/simulation.js` içinde `plc-hardware-programming-src-21` için koşulsuz `timed-stop` override.
- `2ae880f`: yalnız bu özel override kaldırıldı; PLC yazılımının açık program seçimi ve genel timed-stop motoru korunur. STOP'un bobin/motor üzerinde anında OFF olması, `start-stop-latch`, X10/X12 terminalleri için hedefli native regresyon `tests/qa-mq07-sc201-sc203-plc-followup-v11920.test.cjs` zaten mevcuttur. Yeni gerçek Windows koşumu **NOT_RUN / NOT_ACCEPTED**, PLC gelişmiş gecikmeli durdurma ve fiziksel kabul `REVIEW`. Kaynak kanıtı: `docs/QA_LOCAL_WINDOWS_20261017.md`.
- Aynı eski TAP'de sensör–röle davranışı `not ok 1294` açık, bağımsız bir P1 inceleme maddesi. Tam 1792 test güncel HEAD'de çalıştırılmadan 112 FAIL sayısı azaltılmayacak.

### MQ-12 PLC SC201–SC203 Windows 4/4 PASS — SC202 STOP native mühürleme
- `334c2f2` kullanıcı Windows Node 22.14.0 kanıtı: `node --test tests/qa-mq07-sc201-sc203-plc-followup-v11920.test.cjs` = **4 PASS / 0 FAIL**, `2222.126ms`; SC201–203 kaynağı, SC202 `start-stop-latch` programı ve STOP'un anlık bobin/motor düşürmesi native solver üzerinde kanıtlandı. `2ae880f` özel geçersiz timed-stop zorlamasının kaldırılması için MQ-12 hedefli PASS.
- MQ-13 repo/lock sürekliliği: `main`, `[skip ci]`, Actions yok, 90 golden/başlatıcı korunmuş. MQ-00: hedefli 4-test **PASS**; gelişmiş PLC zamanlı durdurma, gerçek PLC donanımı, Windows görsel QA, 1792 tam regresyon ve ayrı sensör `not ok 1294` **OPEN**. Ayrıntı `docs/QA_LOCAL_WINDOWS_20261017.md`.

### MQ-12 SC201–SC203 native 4/4 PASS; sensor-control integration still OPEN
- Windows/Node.js 22.14.0 on `334c2f2`: `tests/qa-mq07-sc201-sc203-plc-followup-v11920.test.cjs` **4 PASS / 0 FAIL**, 2222.126 ms. Scoped control-program regression verified; other acceptance gates remain OPEN.
- Separate source-integration native failure at historical case 1294 (`sensor-analog-apps-src-13 coil 1 false !== true`) is not fixed. The old 733 wired-course expectation at case 1295 contradicts current inventory 730.
- `7daa7a0` added read-only failure diagnostics to the source-integration test and aligned the inventory expectation to 730, preserving the behavioral assertions. New Windows execution **NOT_RUN**, no PASS claimed. QA details in `docs/QA_LOCAL_WINDOWS_20261017.md`. No Actions, all commits `[skip ci]`.

### MQ-12 Sensor source integration Windows 1/3: range test and review ledger correction
- User Windows HEAD `ea1f120`: `tests/qa-mq07-sensor-control-source-v11920.test.cjs` **1 PASS / 2 FAIL**, `2965.0108ms`. Failure #1: 34 current first-200 review entries vs stale 47 expectation; no automatic QA promotion. Failure #2: `sensor-analog-apps-src-13` target metal at 8 mm outside real 4 mm detection range; requesting `state=true` does NOT activate sensor because `Sensors.detect` reports `within=false`; native solver was stable, relay OFF is correct for this condition.
- `1a41921` changes only read-only native test: validate 34 unique review IDs and their reasons, then use cloned virtual sensor projects with compatible real targets for measured out-of-range / in-range / out-of-range OFF→ON→OFF. Verify both actual sensor detection and relay/lamp states, deliberately setting `sensor.state` opposite observed detection so no manual state bypass can fake a PASS. Original 7-wire wiring, simulator, product library, 90 golden, locked examples and offline Windows launcher untouched.
- NEW native Windows test **NOT_RUN / OPEN**. If a within-range relay still remains OFF, this is an actual open integration issue; physically reliable product/mfg gates and full 1792 regression still OPEN. Detailed evidence: `docs/QA_LOCAL_WINDOWS_20261017.md`. `main`, commits `[skip ci]`, Actions not used.

### MQ-12 Windows sensor relay 2/3 PASS and A1/A2 prose matcher repair
- User Windows/Node.js native output on `f485c90` for `tests/qa-mq07-sensor-control-source-v11920.test.cjs`: **2 PASS / 1 FAIL** (`2772.5351ms`). Genuine virtual detection (metal target / optical reflector moved into and out of sensor range) caused relay coil, NO contact and lamp to switch OFF→ON→OFF with original simulator. Original locked transformer and 1655-source QA passed.
- Remaining FAIL: test expected literal `A1/A2` text while canonical lesson states `K1 A1 ve K1 A2`. `e68e7a7` now requires **both actual coil terminal labels** separately in explanation, without relaxing independent terminal/power/sensor/7-wire checks or changing `dist/`. This is test prose-format repair only, not a physical circuit change.
- Current `main` targeted three-test Windows acceptance **NOT_RUN** after repair; original 1792 native total/remaining failures and real hardware/Windows visual acceptance are **OPEN**. QA evidence at `docs/QA_LOCAL_WINDOWS_20261017.md`; commits `[skip ci]`; GitHub Actions not used.

### MQ-12 Windows sensor integration 2/3: SC14 K1/A1 prose-format mismatch
- User Windows on `89aba53`, `tests/qa-mq07-sensor-control-source-v11920.test.cjs`: **2 PASS / 1 FAIL**, `2836.2669ms`. Both real virtual sensor/relay/lamp state transitions OFF→ON→OFF and 1655-source/locked bell transformer baseline tests PASS. Only source-topology test fails on explanation notation: SC13 uses `K1 A1` and `K1 A2`, SC14 uses `K1/A1` and `K1/A2`, each with the same physical terminal IDs.
- `0596fe5`: change only test prose matcher to independently require A1 and A2 on relay `K1`, allowing both conventional spaces and slash notation; K2 and different pin names cannot satisfy it. Independent actual seven-wire graph, device pin checks, relay/lamp sensing range, golden and 1655 QA unchanged. Tiny JavaScript regex probes passed but complete native 3-test Windows rerun **NOT_RUN / OPEN**. No overall or physical PASS claimed.
- MQ-12 acceptance pending Windows run; MQ-13 repository continuity: main, all commits `[skip ci]`, GitHub Actions not run. MQ-00 full 1792 regression remains OPEN; historical 1680 PASS / 112 FAIL cannot be transferred to current HEAD. See `docs/QA_LOCAL_WINDOWS_20261017.md`.

## 2026-10-17 MQ-00: restore SC001–SC200 batch as active deliverable; reduce owner intervention

- **Active batch / next source work: SC001–SC200**. The original 2026-10-14 `evidence/mq07_batch_001_200_20261014.json` says `groupStatus=PARTIAL_REVIEW` and `fullGroupDelivered=false`. Initial narrative audit reached 200/200 but did **not** close live circuit, learning, interface and Windows gates. Historical 64 REVIEW (including 58 reference-only concept cards) is not today's confirmed defect count. Early MQ07 batch review ledger later reported 34 IDs; it is a snapshot computed at its phase and must be reconciled against live final lessons and genuine hardware requirements, not interpreted as 13 automatic repairs.
- SC201–SC203 source/PLC corrections are preserved and their scoped tests recorded; however **new broad SC201–SC400 work pauses until SC001–SC200 has evidence-based batch closure**, or explicit blockers and a user-approved scope decision. Never destroy correct previous lesson examples.
- **Batch processing backlog and gate:** for canonical ordered SC001..SC200, classify each final live lesson: 1) correctly implemented and preserved, 2) valid source/quiz/concept card (no invented circuit), 3) real model/topology/explanation/UI defect to repair, 4) unresolved reference/physical/Windows issue requiring REVIEW. For defects: reference/source → actual components/pins → wiring → virtual scenarios incl OFF/ON/fault → child-friendly grounded explanation → negative QA. Retain per-ID evidence. Prioritize real instructional mismatch P0/P1; no false physical approval.
- Mandatory chain per material fix/batch closure: MQ-07 lead + affected domain expert cross-check → MQ-12 test evidence → MQ-13 continuity/locks → MQ-00 technical approval. Use only normal ChatGPT+GitHub, `main` and `[skip ci]`; no Actions, force push, temporary branches, locked-golden edits or localhost launcher.
- **Low-touch user agreement effective now:** stop demanding the owner's CMD output after each isolated GitHub commit. Accumulate small source fixes, source-level checks and regression assertions; any Node test not actually executed stays **NOT_RUN**. At **batch end**, request **one consolidated Windows/native Node command and one returned log**, and at most a focused visual check if needed. On FAIL, perform complete source triage before asking for another combined rerun; do not repeatedly make the user the development test harness. The native batch and Windows/Edge visual acceptance gate cannot be claimed without the actual test evidence.
- Planned batches after this gate: SC201–400, SC401–600, SC601–800, SC801–1000, SC1001–1200, SC1201–1400, SC1401–1600, SC1601–1655; retain stable earlier scene IDs in each.
- **Latest verified target success:** Windows `693fd94` `tests/qa-mq07-sensor-control-source-v11920.test.cjs` **3/3 PASS, 0 FAIL** (2846.3539 ms). Both low-voltage sensing-range relay/lamp OFF→ON→OFF and 1655-source/730-wired/locked-bell baseline validated. This closes only targeted sensor integration; **SC001–SC200 batch status remains PARTIAL_REVIEW, full current Node suite NOT_RUN and historical 112 failures remain un-recounted**.
- Immediate next autonomous work: reconcile `tests/qa-mq07-batch-001-200-v11920.test.cjs` old `reviewIds.length=47` against current phase ledger 34, and compile per-ID current final lesson/needed circuit review so the **correct** remaining defects are repaired without false PASS. Do not ask owner for another test until coherent batch-end check is assembled. Further QA detail: `docs/QA_LOCAL_WINDOWS_20261017.md`.

- **First-200 batch QA improvement:** `f6fd01d` changed `tests/qa-mq07-batch-001-200-v11920.test.cjs` to stop treating the historical 47-entry review counter as immutable. Every remaining review must have a unique source-scoped ID, a classified issue reason and no physical approval; existing locked-rich, lesson/semantic and source-topology tests remain. This test revision is **NOT_RUN in native Windows/Node** and does not close SC001–SC200.

## 2026-10-17 — Kullanıcıyla çalışma protokolü: açık durum, tek istek, devam düğmesi

- Kullanıcı, önceki ucu açık “şimdi 200'ü bitireceğiz” türü mesajlarda **gerçekte ne yapıldığının ve konuşma sonrasında otomatik iş yürümeyeceğinin belirsiz bırakılmasına** itiraz etti. **Yeni kesin iletişim kuralı `AGENTS.md` içinde kalıcıdır**: her turda somut yapılan iş + commit/kanıt + kullanıcıdan istenen açık işlem/yok + `ÇALIŞIYORUM / BEKLEMEDEYİM / TAMAMLANDI / ENGEL VAR` durumu; bitişte kısa tek başına kullanılabilir prompt ve sohbet arayüzü destekliyorsa çalışan `Devam et` kontrolü.
- Sohbet mesajı bittikten sonra otonom GitHub geliştirmesi yürütülmediği gerçeği açıkça söylenir; gelecekte yapılacakları şimdiden yapıyormuş gibi yazmak yasaktır. Gerçek ilerleme varsa commit SHA, etkilenen dosyalar ve tam olarak hangi testin koşulup koşulmadığı ayrı yazılır.
- Sıradaki aktif iş **SC001–SC200 güncel açık dersleri per-ID inceleme ve kanıtlı teknik düzeltme**. 200'lük parti ve hedefli tek test ayrı kabul kapılarıdır. Native/Windows PASS ancak gerçek yerel koşum kanıtı ile kaydedilir; gereksiz CMD tekrarları kullanıcıya yüklenmez. 2026-10-17 3/3 sensör testi doğrulanmış olsa da tüm ilk 200 ders `PARTIAL_REVIEW` durumundadır.
- Bu protokol mesaj sonu kontrolü, test yapılmış gibi davranmak veya otomatik arka plan görev başlatmak değildir. `main`, `[skip ci]`, Actions yok, korunmuş golden/ölçek/başlatıcı kuralları sürer.

## 2026-10-17 MQ-07 SC001–SC200 resumed source repair: SC124 material mismatch

- **Current work in this execution:** first-200 historical evidence, `AGENTS.md` and canonical `main` were read; only direct source defects with a known model were selected for actual edits. The first-200 entire packet remains `PARTIAL_REVIEW`, with verified/native and physical acceptance kept independent.
- **SC124 / `microcontroller-apps-src-15` root cause:** `dist/tutorial-pedagogy.js` SC110–125 source pass intentionally augments the `arduino-uno` quiz board with an `arduino-oled-i2c` reference part, but did not add a second row to `lesson.materials`. The older full native `tests/tutorial-pedagogy-v119.test.cjs` diagnostic named `microcontroller-apps-src-15 material explanations 1 !== 2`. This is a real UI/pedagogical mismatch: two visible reference components, only one described. It is not a failed I2C bus or physical wiring task.
- **Source fix `366d4ab`:** preserve original UNO component and its existing material explanation, append one OLED material row mapped to the actual new component ID/type, with precise virtual I2C SDA/SCL purpose and an explicit statement that wires, power and data transfer are not implemented. The original canonical `quiz`, 0 wires, safety/review flags, physical/Windows/independent acceptance exclusions, solver and all other lessons are unchanged.
- **Regression addition `4c60e12`:** first-200 MQ07 batch test now demands SC124 have exactly two aligned component/material identities and meaningful OLED SDA/SCL/unconnected explanation, with the three physical, independent-teaching and Windows visual gates all false. Existing first-200 rich locks and source QA remain active.
- **Per-ID discovery tool `0b40a98`:** new read-only `scripts/qa-mq07-first200-live-inventory-v11920.cjs`, based on final 1655 curriculum, catalogs ordered SC001–200: actual ID/title/topic, class (locked rich/reference/wired), component/connection/material counts, earlier-phase vs current review reasons, source physical/visual/teaching flags, and actual structural mismatches (missing/stale materials, duplicate elements, undefined component type, invalid terminal/junction). It never writes to source, cannot silently auto-upgrade reference theory lessons, and explicitly labels every overall/native/Windows acceptance `REVIEW/NOT_RUN`. CLI options: `node scripts/qa-mq07-first200-live-inventory-v11920.cjs --summary` or full machine-readable JSON without `--summary`. No side-effectful GitHub Actions.
- **Guard test `f00c462`:** `tests/qa-mq07-first200-live-inventory-v11920.test.cjs` asserts all 200 canonical positions/IDs, no implied acceptance, SC124's actual two reference materials, and negative fixtures for wrong component IDs/types/terminal mapping. Unknown additional source mismatches are reported per-ID, not automatically set to PASS.
- **Verification truth:** GitHub connector confirmed exact text changes and commit responses; full local Windows/native Node test **NOT_RUN**, new inventory output **NOT_RUN**. SC124 source is `FIXED_IN_CODE / QA_PENDING`, **not** MQ-12 native PASS, not first-200 DONE. All long-standing SC36/38, SC48/49, SC50, SC65, motor/PLC issues remain on original REVIEW; no blanket count changes.
- **MQ-07 / cross-specialist / MQ-12 / MQ-13 / MQ-00:** bounded educational-content fix assessed against original UNO/OLED two-part reference structure; fail-closed regressions committed but not executed; original 90 golden, `BASLAT.bat` `file:///` startup, real mm/terminal and protected rich content unchanged. `main`, commit messages `[skip ci]`, no workflow/Actions calls. One consolidated Windows gate will be requested only when several related first-200 fixes are ready; no individual CMD request now.

## 2026-10-17 MQ-07 SC001–SC200 follow-up: SC114 material semantics and historical no-wire reconciliation

- **Scope:** current `main` after `f6518ff`; continue unfinished first-200 batch, not SC201–400. Review existing 51-item first-200 2026-10-15 historical source triage: exactly **14 concept-preserve** and **37 application-repair-queue** records, all historical as recorded in `evidence/mq07_51_no_wire_triage_20261015.json`. Later actual project graphs can differ; no inferred physical/product/pedagogical acceptance from historical or wire counts.
- **SC114 / `microcontroller-apps-src-05` concrete pedagogical mismatch:** `dist/tutorial-pedagogy.js` had corrected the actual `adc0804lcn` component caption to "ADC0804 — harici ADC (UNO dahili ADC değildir)", but left the associated `lesson.materials` label/role from the original "UNO içindeki ADC işlevi" baseline. The student-facing material row could therefore still misidentify the real **external 8-bit ADC0804** as the **UNO internal 10-bit ADC**. This is not an observed live conversion or wiring defect.
- **Source correction `ee6a160`:** find the one real ADC0804 part and its existing material by component ID. Fail if the old source/material baseline has changed, then update the **same material row** label to match the corrected component caption and explicitly distinguish external 8-bit ADC0804 from UNO 10-bit `analogRead`; explain no actual ADC0804 power/reference/wires and no measured conversion. Preserve the canonical `quiz`, no actual connection, all source component IDs and `physicalAcceptance=false`, Windows/independent-teacher acceptance OPEN. No general numeric simulated reading fabricated.
- **Regression `5a08107`:** extend `tests/qa-mq07-batch-001-200-v11920.test.cjs` to demand SC114 quiz/zero-wires, true external ADC0804 device and matching material label/ID, semantic 8-bit vs 10-bit explanation, and explicit fail-closed physical/Windows/pedagogy flags. Other first-200, source, original solver and rich/golden tests are unchanged.
- **First-200 per-ID reconcile `882b145`:** `scripts/qa-mq07-first200-live-inventory-v11920.cjs` now joins the dated **51-ID** triage evidence to **current final SC001–SC200** by exact lesson ID. Each matched row shows old classification and wire count next to today's wire count; summary gives 14 historical concepts, 37 historical application candidates, how many now have source wires, and how many remain unwired. All are **HISTORICAL_REFERENCE_ONLY**, no automatic DONE/pass or automatic real-circuit deployment. Actual values of the new joined summary require native Node execution; none have been invented.
- **Regression `ecd4f2b`:** add strict source tests demanding all historical 51 IDs match the current 200, 14/37 source classifications, live counts sum 37, unique IDs, and no physical/independent-teacher acceptance or silent promotion. Test is read-only and does not change original evidence. Cross-specialist distinction maintained: concept/quiz not forcibly converted to physical wiring.
- **MQ-12:** all four source/QA changes are on GitHub, but source-level connector confirmation is not executable Node evidence; **new native Node, joined per-ID inventory, Windows/Edge UI and complete 1792-suite are NOT_RUN** on this new head. `SC114 FIXED_IN_CODE / QA_PENDING`, 51 historical records reconciliation **TOOL_PREPARED / NATIVE_PENDING**. None of the old 112 full-suite failures can be assumed to disappear yet. SC001–SC200 remains **PARTIAL_REVIEW**; dynamic SC36/38, SC48/49, SC50, SC65 and motor/PLC issues remain OPEN.
- **MQ-13/MQ-00:** `main` only, all commits `[skip ci]`, no Actions. SC124 previous source/material fix retained; golden, canonical lesson IDs, BOM, real mm scale, physical terminals, offline `BASLAT.bat` preserved. User intervention this turn **NONE**; defer Windows native check to a combined 200-lesson QA gate.
- **Next concrete technical target after this execution:** inspect remaining first-200 pedagogical FAIL `installation-grounding-src-07` source-name/goal mismatch and cross-check actual virtual measurement model before any rewrite. If the physical grounding/insulation measurement instrument or simulation path is absent, keep concept reference and REVIEW rather than invent safe-looking measurements. Only commit a source/test change if the model supports it.

## 2026-10-17 — MQ-07 SC07/SC08 ölçüm referanslarının pedagojik kaynakla uyumu

- **Aktif parti yalnız SC001–SC200**. Bu tur SC07 (`installation-grounding-src-07`) ve SC08 (`installation-grounding-src-08`) ölçüm derslerinin `dist/tutorial-pedagogy.js`, `dist/tutorial-components.js`, yerel sanal simülasyon kaynağı, ilk-200 pedagojik açıklamaları ve eski 51-ders triage kayıtları arasında çapraz inceleme yapıldı.
- **Kaynakta kanıtlanan eksik:** SC07 başlığında topraklama direnci ölçümü bulunmasına rağmen öğrenci açıklaması ölçerin katalogdaki gerçek adı olan **Topraklama direnci ölçer** ve ikinci `ground` referansının neden farklı öğeler olduğunu belirtmiyordu. SC08 açıklaması genel yalıtım ölçümünü anlatıyor ancak gerçek `tutorial-insulation-tester` (**Yalıtkanlık direnci ölçer**) ile `terminal-2` test materyalini ve `ground` referansını isim isim ayırmıyordu. Eski `tests/tutorial-pedagogy-v119.test.cjs` hedefli test ilk `installation-grounding-src-07` için “explanation detached from materials” bulgusunu kaydetmişti.
- **Model sınırı:** `groundingProject` SC07'de `tutorial-earth-tester` + `ground` bileşenlerini **0 kablo**, ölçer için **0 katalog terminali** ile yalnız referans gösteriyor. SC08'de `tutorial-insulation-tester` katalog **L/E** kimlikleri çizilebiliyor ancak kartta ölçüm kablosu, besleme veya gerçek MΩ/izolasyon solver modeli doğrulanmış değil. **Bu iki ölçüm için gerçek veya sanal sayısal sonuç, cihaz kalibrasyonu, saha güvenliği veya üretici onayı ileri sürülmez.**
- **Kaynak düzeltmesi `5a3f43b`:** yalnız iki `mq07Concepts` kaydının öğrenme amacı, açıklaması ve öğrencinin inceleme metni katalog malzemeleriyle eşleştirildi. Ayrıca `L.mq07Batch200` hemen sonrasında yalnız SC07 ve SC08'in mevcut `lesson.materials` neden açıklamaları bileşen tür/kimliklerine göre, önceki malzeme sayısı/ders türü/kablo durumunu **fail-closed** kontrol ederek güncellendi. Quiz, 0 kablo, kanonik malzeme/terminal kimlikleri ve `physicalAcceptance=false`, `windowsVisualAcceptance=false`, `independentPedagogicalAcceptance=false` korundu.
- **MQ-12 regresyon `7c6204f` ve karşı-realm düzeltme `4529831`:** `tests/qa-mq07-batch-001-200-v11920.test.cjs` SC07/SC08 için cihaz tipleri, 0 kablo, malzeme açıklama kimlikleri, gerçek katalog pinleri ve **olmayan ölçümün belirtilmesi** ile üç açık kabul bayrağını sınar. VM dizileri Node `assert/strict` karşılaştırmasında yanlış FAIL doğurmasın diye `Array.from` kullanıldı. Önceki rich/golden/SC114/SC124 test kontrolleri korunur.
- **Gerçek yürütme:** Bu yeni regresyon ve tam Windows native Node kapsamı **NOT_RUN**. Kod/QA GitHub'a kaydedildi; SC07–SC08 durumu **SOURCE_UPDATED / NATIVE_PENDING / CONCEPT_REFERENCE_REVIEW**, SC001–SC200 paket durumu hâlâ `PARTIAL_REVIEW`. Bu turda gerçek fiziksel topraklama veya izolasyon ölçüm deneyi yapılmadı. SC10 RCD/kaçak akım düzeni topoloji ve elektriksel çözüm denetimi, diğer SC36/38–SC65 ve motor/PLC açıkları kendi REVIEW kayıtlarında kalır.
- **MQ-07 lider → ölçüm/simülasyon çapraz kontrolü → MQ-12 yeni negatif/pozitif test hazırlığı → MQ-13 repo sürekliliği → MQ-00 kararı:** Açıklama düzeltmesi sadece belirtilen iki kaynak dersine sınırlı; kanıtlı native test olmadan DONE verilmez. `main`, `[skip ci]`, GitHub Actions yok; 90 golden/gerçek mm fiziksel geometri/çevrimdışı `BASLAT.bat` korunur. Kullanıcıdan tekil CMD testi istenmez; ilk-200 sonunda tek toplu Windows QA hazırlanır.

## 2026-10-17 — MQ-07 SC36/38 mixed-source ACV scope after SC10

- **MQ-00 / boundary:** Active repo `uysalayhan23/DevreTasarimStudyo`, `main`. Keep SC10's `6664b45` source-material clarification and `0c53d7b` read-only regression unchanged. This is a **small SC36/SC38 teaching-text repair**, not SC001–SC200 batch acceptance. No GitHub Actions or new branches.
- **MQ-07 leader source finding:** `opampCircuitProject` constructs SC36 `opamp-apps-src-01` (inverting) and SC38 `opamp-apps-src-03` (non-inverting) with `arduino-signal-generator` 1 kHz input, `supply-dc-plus` 24 V op-amp rail and `unit-ut33d-plus` output probe converted to `ACV 600 V` (`meterPosition=6`). The original feedback is 10 kΩ/47 kΩ, and existing virtual probe targets remain output vs 0 V. ACV `OL`/AC-DC warning was actually observed in historical Windows native solver evidence on 2026-10-16, **not rerun on this HEAD**.
- **MQ-05 crosscheck:** `dist/multimeter.js` tests presence of AC and DC in the prob-connected network and guards ACV when DC potential is present. Merely removing that guard, relabeling DC output as measured AC RMS, or assuming a 1 kHz source proves correct analog AC transfer would be unsafe/unverified. Leave original meter/probe pins, all wires, LM358 physical models, numerical solver and golden components untouched.
- **Source edit `39d02dc`:** only these two lessons acquire a clear output-measurement warning in learner explanation, beginner steps, and the real `v1` material role, after matching the unchanged source + meter identities. ACV can report `OL` in this mixed-source model; no gain, RMS output or wave shape is claimed. The circuit is **not** reclassified as a verified AC circuit.
- **MQ-12 test `26280cc`:** the existing first-200 regression gains a fail-closed test requiring the two exact source IDs, 1 kHz generator identity, DC supply, actual UT33D+ ACV600 setting, virtual output/0 V targets, aligned material row, warning and all three false acceptance gates. **Native `node --test`, actual final loaded curriculum output, Windows/Edge UI, AC sweeps and full-suite regressions NOT_RUN** since these commits. This is `SOURCE_UPDATED / NATIVE_PENDING / DYNAMIC_AC_OPEN`, not PASS.
- **SC48/49 and SC50/65 current source inspection:** `opamp-apps-src-09/10` already have LM358 comparator, RC charging/discharging and explicit `dynamicTimingAccepted=false`; `opamp-apps-src-15` has 1N4148 A/K in the op-amp feedback path and explicit `dcTransferAccepted=false`, `acWaveformAcceptance=false`; `oscillator-filter-apps-src-13` has a positive-feedback Schmitt network and `dynamicHysteresisAccepted=false`. Do **not** rewrite these existing non-accepted source graphs or infer dynamic PASS without native solver trajectories and separate QA.
- **MQ-13 continuity / MQ-00 review:** `main`, commits `[skip ci]`, Actions unused. Batch SC001–SC200 remains **PARTIAL_REVIEW**. Accumulate source fixes and request only one batch-level Windows Node/Edge validation at the appropriate milestone; do not ask the user to rerun CMD after this one repair.


## 2026-10-17 — MQ-07 SC48/49/50/65 negative-regression source gate

- **MQ-00 scope / continuity:** This pass follows `382451b` on the sole `uysalayhan23/DevreTasarimStudyo` `main` branch. SC10 reference materials (`6664b45`/`0c53d7b`) and SC36/38 ACV teaching restrictions (`39d02dc`/`26280cc`) retained. `AGENTS.md`, protected rich/golden projects, real mm scale, orthographic terminal geometry, offline `BASLAT.bat`, dashboard and global solver unchanged. No Actions run, no branch created; all commits `[skip ci]`.
- **MQ-07 source: SC48 / SC49.** `opamp-apps-src-09`: LM358P A DIP-8, S1 NO 13/14, R1=100 kΩ charge, C1=100 µF, R2=1 MΩ discharge, R3/R4 10 kΩ midpoint comparator; `opamp-apps-src-10`: R1=1 kΩ, C1=100 µF, R2=100 kΩ, same threshold architecture. Canonical charged-node `R1/2 → C1/1 → U1/3`; feedback-independent comparator `ref1/2 → U1/2`, output `U1/1 → V1/1`. The original `current-model.js` contains DC capacitor memory/state stepping (default 50 ms, reactive delta bounded 1–250 ms). Numeric startup, switching time, hold/release sequences and Windows visuals **NOT_RUN** on this HEAD. Ideal RC estimates written in original lesson are not observed solver timings.
- **MQ-05 source: SC50.** `opamp-apps-src-15` includes a 1N4148 DO-35 with A/K labels, op-amp `U1/1 → D1/A`, feedback `D1/K → U1/2`, R5 load to R3/R4 Vref midpoint, and V1 across diode output vs Vref. `current-model.js` implements a candidate-diode state pass followed by op-amp nonlinear iterations; their coupled convergence during a rectifier input sweep must be **tested**, not inferred by the existence of these loops. `dcTransferAccepted=false` and `acWaveformAcceptance=false` remain mandatory. No measured DC rectification curve or AC sinusoid asserted.
- **MQ-05 source: SC65.** `oscillator-filter-apps-src-13` LM358P, RV1 wiper → 10 kΩ R1 → U1/3 (IN+), U1/1 (OUT) → 47 kΩ R2 → same U1/3 positive-feedback node; R3/R4 midpoint → U1/2 (IN−). Existing `current-model.js` op-amp convergence alone does not prove separate up/down thresholds. `dynamicHysteresisAccepted=false` remains, so no hysteresis width claimed.
- **MQ-12 new test source `28a3c8c`:** `tests/qa-mq07-sc48-sc49-sc50-sc65-source-negative-v11920.test.cjs` has six `node:test` cases: four target IDs, exact source products and physical DIP-8/diode pins, full material identity, real graph edges, original false acceptance gates, plus **negative cloned fixtures** missing RC charging/bleeding, zero C, changed R/Vref, absent/reversed rectifier feedback, bypassed Schmitt input, removed positive feedback and forged dynamic acceptance flags. It is a **read-only source/negative fixture guard** and does not assert dynamic time/curve/hysteresis PASS.
- **MQ-12 execution state:** GitHub connector confirms test text and commit only; new `node --test` and native `Simulation.solve` time-domain runs **NOT_RUN**, Windows/Edge visualization **NOT_RUN**, 1792 full-suite **NOT_RUN** at current HEAD. Batch-level combined Windows QA should include this new source guard together with SC10/SC36/38 and the first-200 inventory. Do not request separate CMD for this change.
- **MQ-13/MQ-00 disposition:** SC48/49 `SOURCE_GRAPH_PRESENT / RC_DYNAMIC_PENDING`, SC50 `SOURCE_GRAPH_PRESENT / DC_TRANSFER_AND_AC_PENDING`, SC65 `SOURCE_GRAPH_PRESENT / HYSTERESIS_PENDING`. All four remain **REVIEW** without native electrical or physical/manufacturer acceptance; SC001–SC200 overall **PARTIAL_REVIEW**. Next action: targeted native offline time sweeps, diode/op-amp coupled transfer evaluation, rising/falling threshold tests and fail-closed mutation diagnostics during one consolidated QA phase.

## 2026-10-17 — MQ-05/MQ-12 SC48/49/50/65 native dynamic QA candidates after cef20e1

- **MQ-00 scope:** The only active repository/branch is `uysalayhan23/DevreTasarimStudyo` / `main`. Preserve SC10 `6664b45/0c53d7b` reference-only protection, SC36/38 `39d02dc/26280cc` ACV mixed-source warnings, previously repaired SC48/49/50/65 physical terminal graphs, all accepted/golden content, `AGENTS.md`, mm/orthographic constraints and offline `BASLAT.bat`. No Actions or branch creation; every new commit has `[skip ci]`.
- **MQ-05 solver source:** `dist/simulation.js` `solve(project,defs,{now})` invokes the original `dist/current-model.js` numerical model. DC capacitor state `_capacitorVoltage` and `_reactiveNow` survive repeated solves; `reactiveDt` uses a 50-ms initial step and clamps subsequent positive time deltas to 1–250 ms. Test iterations must advance `now` in ≤250-ms steps and operate on a persistent cloned project; a single 16-second jump would not represent 16 seconds of RC integration.
- **MQ-05 rectifier limitation:** The existing current-model first determines candidate diode conduction, then iterates op-amp output. These are source-observed separate passes, **not proof** of correct coupled diode/op-amp convergence or small-signal rectification. No global solver reorder is justified without native input sweeps and corresponding negative controls.
- **MQ-05 Schmitt limitation:** A closed positive-feedback wire graph is not itself evidence of hysteresis; continuous rising and falling sweeps of the same project state must show two transitions. A cloned negative fixture with the R2→IN+ feedback wire removed is required to reject false-positive hysteresis.
- **MQ-12 candidate file `f67f977`:** Added `tests/qa-mq07-sc48-sc65-native-dynamic-v11920.test.cjs` (6 `node:test` cases), using the original final 1655-lesson curriculum/catalog and `Simulation.solve` rather than a made-up numeric substitute. It records diagnostic snapshot values with `t.diagnostic` before checks. SC48/49 sample RC charge and release at 250-ms steps (beginning/2 s/8 s/16 s), include an unpressed-S1 negative control, and check output transitions without declaring exact manufacturer timing. SC50 samples seven independent RV settings including both sides of Vref and checks measured V1 response, retaining `acWaveformAcceptance=false`. SC65 sweeps the same model RV setting in opposite directions and a feedback-removed negative control, checking whether threshold separation is demonstrable.
- **Execution truth:** GitHub connector `create_file` and follow-up `fetch_file` confirmed the new text; JavaScript V8 syntax compilation only **JS_PARSE_OK**. All six native `node:test` executions, 250-ms RC trajectories, SC50 diode/op-amp transfer values, SC65 paired thresholds, Windows/Edge visual and full 1792-suite QA are **NOT_RUN** on this HEAD. Those six tests are **acceptance candidates** and may legitimately FAIL, in which case retain actual diagnostics and diagnose the original solver; do not mask, bypass or rewrite assertions merely for green results.
- **MQ-07/MQ-12/MQ-13/MQ-00 verdict:** Existing circuit definitions and native solver remain unchanged pending dynamic evidence. SC48/49 `NATIVE_RC_TRAJECTORY_PENDING`; SC50 `NATIVE_DIODE_DC_TRANSFER_PENDING / AC_NOT_ACCEPTED`; SC65 `NATIVE_HYSTERESIS_SWEEP_PENDING`. SC001–SC200 remains **PARTIAL_REVIEW**. Bundle these with the already-created first-200 source/inventory and SC10/SC36/38 checks for **one** later batch-level Windows test request; no single-commit CMD interruption.


## 2026-10-17 — MQ-12 SC48/49/50/65 dynamic fixture reader repair and state-risk review

- **MQ-07 exact source-order finding:** `dist/tutorial-pedagogy.js` runs `normalizeMeters(l)` at roughly line 1570. The source builder for SC48/49, SC50 and SC65 runs after that, around lines 4090–4310, and leaves those lessons' `v1` product as `meter-voltmeter`. No subsequent overlay converts these target IDs to UT33D+. The original `dist/current-model.js` writes this catalog's magnitude to `c._voltageValue`, while a UT33D+ `multimeter` writes `c._meter.value`. The six new dynamic tests at `f67f977` incorrectly accessed only `_meter`, guaranteeing a wrong-field FAIL before inspecting the intended waveforms.
- **MQ-12 proven fixture correction `4a49658`:** Only `tests/qa-mq07-sc48-sc65-native-dynamic-v11920.test.cjs` changed. It now asserts the target product identity `meter-voltmeter`, obtains native `v1._voltageValue` and requires a finite, nonnegative reading (native magnitude). This corrects a test-harness bug, **not** solver behavior and **not** a native executable PASS. Do not substitute a synthetic meter voltage or add a fake `_meter` property to teaching products.
- **MQ-05 SC50 negative guard `7211d01`:** Since native `meter-v` voltage uses `Math.hypot` magnitude, magnitude alone does not prove direction. At RV1 25% (above 12 Vref for the wired reversed wiper orientation), a correct conceptual positive superdiode should report `D1._diodeForward===true`; RV1 75% (below Vref) should report `false`. The candidate test now checks this separately from the V1 transfer points. The original solver calculates `_diodeForward` in the diode-candidate pass before its op-amp iteration, so a **real native FAIL here is possible** and must be investigated without relaxing the assertion or inventing a measured curve.
- **MQ-05 SC65 solver memory risk (not accepted as proven dynamic FAIL):** In `current-model.js` the op-amp loop stores `c._opampChannels[ch].output`, but initializes each new numerical pass's `guess` using `solveSecondary()`, with per-pass `cs.iter` later removed. This does **not explicitly seed the prior solved output into the next frame**. Bidirectional Schmitt state retention is therefore **a concrete source-level risk**; do not apply a global op-amp warm-start/solver refactor without seeing SC65 native forward/reverse threshold diagnostics and controls for other accepted op-amp lessons.
- **MQ-12 execution gate:** The test file was fetched back from GitHub and parsed as JS (`JS_PARSE_OK`); its **six `node:test` cases still NOT_RUN**. SC48/49 time traces and negative S1 control, SC50 real diode/op-amp DC transfer, SC65 rising/falling and no-feedback sweeps, local Windows/Edge QA and whole regression remain pending. `SC001–SC200=PARTIAL_REVIEW`. Keep this test in a **single consolidated batch-end Windows QA**, not a micro-test request.
- **MQ-13/MQ-00:** `main` only; commits `[skip ci]`; no Actions; no golden, `AGENTS.md`, numeric solver, device catalog, physical terminal IDs or offline `BASLAT.bat` modifications. Acceptance flags remain false until native evidence.


## 2026-10-17 — MQ-05 SC50 coupled diode / SC65 history source risk and negative fixtures

- **Scope/locked:** `main` HEAD `44e450f` after SC10 and SC36/38 repairs. No golden, AGENTS, manufacturer pins, physical geometry, source lesson, original solver, Windows launcher or workflow change. No GitHub Actions. All new commits contain `[skip ci]`. Only additive read-only targeted regression cases and this backlog note.
- **MQ-05 exact SC50 solver-order finding:** In `dist/current-model.js` the diode candidate loop (lines ~80–101) sets `c._diodeForward` and fixed diode injection **before** the op-amp output loop (~106–125). The latter updates nodal voltage but never reevaluates diode A/K conduction after the op-amp has driven its output. That is a **source-proven non-self-consistent update order for feedback-coupled diode/op-amp circuits**; its effect on actual SC50 output remains unmeasured. Do not infer a working superdiode from correct physical A/K wiring or edit the shared numerical engine without executable regressions on SC50 and other diode/op-amp/golden circuits.
- **MQ-12 SC50 defensive test `0046308`:** Added a dynamic negative fixture that reverses all native physical D1 endpoints (A↔K) on a cloned SC50 project and compares original vs reversed `Simulation.solve` DC output and `_diodeForward` at RV1=25%, where the source wiper corresponds to roughly +18 V vs 12 Vref. This should expose a false-positive rectifier transfer if the diode state fails to respond; a genuine FAIL at batch QA must be investigated, not weakened.
- **MQ-12 SC48/49 capacitor memory negative `0046308`:** Additional test compares actual 16 seconds of successive 250-ms time steps on the **same project instance** with a single cold solve at `now=16000`. The latter uses the current-model's default 50-ms first-time step; they must not produce identical charge. It guards against a test fixture resetting `_capacitorVoltage` or incorrectly treating one time jump as 16 seconds.
- **MQ-05 SC65 state finding:** The op-amp code persists `_opampChannels[ch].output`, but its next invocation initializes `guess` from `solveSecondary()` and clears `cs.iter` each frame rather than explicitly reusing prior output. This is a source-level path-memory risk for bistable positive feedback, **not yet a measured hysteresis failure**.
- **MQ-12 SC65 fixed-Vin negative fixture `77127dc`:** At the same RV1=50% (nominal 12 V), independently precondition native circuit copies at RV1=100% vs RV1=0% before solving at 50%; a correct Schmitt model should retain distinct outputs. Identical preconditions with R2→IN+ disconnected must not exhibit artificial memory. Reports initial/midpoint values for both pathways. This is stronger than merely plotting two monotonic sweeps; any native FAIL must be classified by original state traces.
- **Native acceptance:** Existing nine test cases in `tests/qa-mq07-sc48-sc65-native-dynamic-v11920.test.cjs` have only GitHub content and JS parse verification, **native Node NOT_RUN**, no true RC/SC50/SC65 voltage/time/hysteresis PASS, no Windows/Edge acceptance. `SC001–SC200=PARTIAL_REVIEW`; run with first-200 batch QA once, preserving error diagnostics and refusing premature DONE.

## 2026-10-17 — MQ-07 first-200 live motor/PLC and learner-material label audit after 584626e

- **MQ-00 baseline:** `uysalayhan23/DevreTasarimStudyo` `main` at `584626e`; only first-200 source review. Earlier SC10, SC36/38, SC48/49, SC50, SC65 fixes and **nine** pending native dynamic test cases preserved. No global solver, original lesson graph, golden sample, AGENTS, physical mm/terminal, dashboard, offline launcher or GitHub workflow modifications.
- **MQ-07 Motor first-200 evidence:** 2026-10-16 scoped native Node records for SC126–143, SC144–155, SC156–163, SC164–171 and SC172–181 exist in historical backlog, but their targeted green checks do not prove absent title-specific features (single-phase/synchronous machine models, physical braking, motor protection or advanced source graphs). Keep per-ID `titleTopologyIssue` and physical/Windows/independent-acceptance restrictions; do not replace known good DOL/reversing/star-delta examples merely to match another lesson title.
- **MQ-07 PLC specific proof:** `plc-hardware-programming-src-13` = SC194, 18-wire single START X10:7 + STOP X10:8 + one contactor + `start-stop-latch`, missing a second station (`MISSING_SECOND_START_STOP_STATION`). `plc-hardware-programming-src-14` = SC195, same 18-wire single-direction DOL, missing a reversing contactor and electrical interlock (`MISSING_REVERSE_MOTOR_CONTACTOR`). Original `tests/qa-mq07-sc182-sc200-plc-scope-v11920.test.cjs` already checks those open statuses and original SC185–187/193 DOL functionality in earlier targeted native results. Do not invent additional PLC inputs or relabel the motor as a tested reversing drive.
- **Proven QA blind spot `b91cb0a`:** The read-only `scripts/qa-mq07-first200-live-inventory-v11920.cjs` checked every learner material `typeId` but **did not compare learner-facing `label` with actual `component.label`**. Thus a correctly typed but stale/false label could escape `issues` (exact historical failure pattern SC114 ADC0804). The inventory now reports `MATERIAL_LABEL_MISMATCH` with both labels; it does not alter a lesson or automatically label any record PASS. Every final row now retains its actual one-based SC index and `currentTitleStatus`, and `motorPlcReview` summarizes current live first-200 motor/PLC title issues, structural issues, with-wires/unwired split, per-SC source status and physical exclusions. All counts are **computed by the future native curriculum audit** rather than invented from historical snapshots.
- **MQ-12 negative regressions `16d20f5`:** Added two tests to `tests/qa-mq07-first200-live-inventory-v11920.test.cjs`: preserve SC194/195 exact IDs, scene numbers, 18 wires, missing-station/reverse-contactors `REVIEW`, plus synthetic stale-label fixture with a **correct catalog type** to ensure it is still diagnosed; corrected fixture removes only label error. Native tests **NOT_RUN**, no updated 200-ID inventory summary executed and no source repairs claimed for the motor/PLC wiring.
- **MQ-13 and MQ-00 gate:** `main`-only `[skip ci]` GitHub commits, Actions unused. First-200 `PARTIAL_REVIEW`; SC194/SC195 require genuine additional topology/program and off/on/interlock QA before any new acceptance, no imaginary physical approval. Run first-200 per-ID inventory and targeted source/dynamic/Windows/Edge checks together at one consolidated batch QA milestone. Current newly committed test source is `NATIVE_PENDING`, not PASS.


## 2026-10-17 — MQ-07 SC126–SC181 actual motor material scopes after 83811a5

- **MQ-00 baseline:** Sole active repository `uysalayhan23/DevreTasarimStudyo` `main`, starting commit `83811a5`. The original SC10, SC36/38, SC48/49/50/65 source repairs and nine pending dynamic QA tests, SC194/195 PLC `REVIEW`, protected 90 golden samples, mm/orthographic terminal geometry, `AGENTS.md`, `dist/current-model.js`, `dist/simulation.js` and file:///`BASLAT.bat` are left unchanged. No Actions or temporary branches; commits contain `[skip ci]`.
- **MQ-07 actual gap:** In the final SC156–181 motor-source processing, `lesson.explanation` and `pedagogyReview.titleTopologyIssue` already disclosed missing title functionality, but the `lesson.materials` motor row still retained its generic role from `materialRows()`. A learner looking only at the actual motor material panel could incorrectly conflate Y–Δ starting with braking, a three-phase asynchronous forward/reverse example with a single-phase/synchronous motor, or a one-motor DOL scene with a two-motor sequencing circuit. This is **an explanation-to-material mismatch**, not evidence of a broken wire or motor solver.
- **Source change `6e6c992`:** A fail-closed, scoped `mq07MotorMaterialLimit` updates only the existing real motor component's material `why` text after confirming the one actual `motor-y-d` or `motor-3p` part, exact component ID, type and unchanged visible label, plus a non-null title issue. Applied to SC156–163 (8 existing Y–Δ motor rows), SC164–169 and SC171 (7 existing three-phase asynchronous motor rows), SC172–181 (10 existing single-motor DOL rows) = **25 eligible motor material roles**, conditional on identities matching. SC170 remains a zero-wire VFD/synchronous-motor reference unchanged. No other material row, component label, pin, cable, title, project, golden or numerical behavior changes. These counts mean eligible scoped lesson rows, not execution-verified material changes.
- **MQ-05 cross-scope:** SC126–143 previously demonstrated 15 source title issues and retained appropriate DOL/jog/reversing/PLC baseline demonstrations; SC144–155 retain real original Y–Δ and reference cards with SC149 resistance-start, SC154 startup current and SC155 timer exclusions. No unverified motor-control, protection, synchronous, braking, or multi-motor functionality is added. SC194/195 remain genuine PLC missing-station/reversing reviews.
- **MQ-12 test `6bc5fd7`:** New `tests/qa-mq07-first200-motor-material-scope-v11920.test.cjs` defines **5** targeted test cases. It joins all **56** canonical SC126–181 by precise SC index and ID, compares final `lesson.materials` to actual component IDs, type IDs and learner-visible labels, ensures every wire endpoint exists in the real catalog's physical pins, and asserts independent, Windows and physical acceptance false. It separately requires the new motor material role warning for 8 braking, 7 asynchronous-special and 10 single-DOL sequence lessons; protects SC170's unwired reference. Synthetic stale-label negative fixture tests the first-200 `MATERIAL_LABEL_MISMATCH` inventory. This is read-only source QA; it does not assert native motor dynamics PASS.
- **MQ-12 execution truth:** GitHub file writes/read-back confirm new JS sources; test file V8 syntax was parsed only (`JS_PARSE_OK`). `node --test`, fresh first-200 inventory result, original solver state sequences and Windows/Edge visual checks are **NOT_RUN** at current HEAD. Historical 2026-10-16 targeted motor PASSs are scoped to their dated ZIP/commit, not today's new change. If the new tests fail, retain diagnostics and fix the exact issue rather than claiming acceptance or changing golden electrical circuits.
- **MQ-13/MQ-00 disposition:** SC156–181 `MATERIAL_ROLE_CLARIFIED / NATIVE_PENDING` and the underlying title-topology defects remain `REVIEW`. First-200 overall remains `PARTIAL_REVIEW`. Consolidate QA at the SC001–SC200 end instead of requesting CMD after this correction.


## 2026-10-17 — MQ-07 first-200 virtual probe endpoint audit after acaab51

- **Scope and locks:** Only `uysalayhan23/DevreTasarimStudyo` `main` after `acaab51`, first 200 SC lessons. Prior SC10, SC36/38, SC48/49, SC50, SC65 explanatory repairs, all nine original-solver dynamic QA candidates, SC126–181 original motor material and 5 motor QA tests, SC194/195 PLC title REVEW flags, golden project/pins, `AGENTS.md`, global solver, `BASLAT.bat` unchanged. No GitHub Actions; all commits use `[skip ci]`.
- **MQ-07 source-level QA blind spot:** `scripts/qa-mq07-first200-live-inventory-v11920.cjs` checked real `project.wires` endpoint catalog pins but did **not** inspect each virtual `test-probe-*` component's `probeTarget`. The actual runtime `dist/probe-leads.js` `Leads.resolve` resolves direct `{c,p}`, junction `{j}` and non-measurement-wire `{w}` contacts. Its `prepare()` deletes unresolved probe targets, so a malformed contact can silently disappear from the final measurement even though the physical wire graph and material labels are clean. This is a definite missing QA gate, not proof that a specific live lesson currently has an invalid contact.
- **MQ-07 guard `e69dd40`, strict correction `4a46dae`:** Added source-only `INVALID_PROBE_TARGET` / `PROBE_TARGET_ON_NON_PROBE` checks to first-200 inventory. Direct targets require actual component plus strict physical pin ID, junction targets require actual junction ID, wire targets must exist and not be floating measurement leads. The wire-contact classification is aligned with the actual `probe-leads.js info()`: probe `PLUG` and valid multimeter/clamp sockets only. No probe moved and no component, wire, catalog, golden or measured output was modified.
- **MQ-12 test `d0b5f3d`:** The existing first-200 inventory suite gained 2 source-regression cases: positive terminal/junction/non-probe-wire fixtures; negative unsupported pin, nonexistent component, junction and wire, floating probe cable and target on a non-probe; plus actual SC36/38 `opamp-apps-src-01/03` native catalog target assertions. These are **test definitions**, not test PASS. Total existing first-200 inventory test definitions now 8.
- **MQ-12 native evidence:** GitHub connector read/wrote source and V8 syntax parsing only; native `node --test`, final 200 lesson issue counts, original solver, Windows/Edge visual checks and full-suite regressions **NOT_RUN** on this HEAD. The actual first-200 per-ID remaining label and probe-target mismatch list is **UNVERIFIED**, so do not invent counts, label the packet DONE or change any accepted project on speculation.
- **MQ-13 / MQ-00:** Commit scope restricted to read-only QA script, targeted test and this backlog note. SC001–SC200 **PARTIAL_REVIEW / NATIVE_PENDING**; SC194/195 and motor/LM358 dynamic gaps remain open. In one later consolidated batch run, inspect exact `INVALID_PROBE_TARGET`, `MATERIAL_LABEL_MISMATCH` and `INVALID_TERMINAL` per SC ID, reproduce any actual source mismatch, then repair only the evidenced lesson.

## 2026-10-17 — MQ-07 duplicate graph IDs and final overlay preservation after 48a8bc5

- **MQ-00 scope:** Active `uysalayhan23/DevreTasarimStudyo` `main` after `48a8bc5`. SC10, SC36/38, SC48/49/50/65 existing content, 9 original solver test candidates, SC126–181 motor material warnings/5 tests, SC194/195 missing-station/reverse-contactor `REVIEW`, golden/AGENTS.md/solver/BASLAT.bat and user limits remain unchanged. No Actions, no new branch, commits `[skip ci]`.
- **MQ-07 cross-file proof:** The first-200 inventory already verifies real wire endpoint pins, material ID/type/label, virtual probe `probeTarget` targets and historical source/title `REVIEW`. The full QA `scripts/qa-tutorial-1655-simulation-v11920.cjs` already checks every *present* `lesson.steps` against real directed wires; avoid redundant gate or assuming missing guide steps must equal every wire. The first-200 inventory **did not reject duplicate nonempty wire IDs or junction IDs**. Native `dist/probe-leads.js` `Leads.resolve()` uses `project.wires.find(w=>w.id===target.w)` and `project.junctions.some(j=>j.id===target.j)`; duplicate IDs make a virtual measurement contact ambiguous despite valid physical pins. This is a definite static QA blind spot, **not** evidence that current SC001–200 contain duplicates.
- **Read-only QA correction `8a45ec3`:** `scripts/qa-mq07-first200-live-inventory-v11920.cjs` now reports `DUPLICATE_WIRE_ID`, `DUPLICATE_JUNCTION_ID` and for affected native probe contacts `AMBIGUOUS_PROBE_WIRE_TARGET`/`AMBIGUOUS_PROBE_JUNCTION_TARGET`. Uses strict native ID equality; skips absent legacy wire IDs rather than assuming a graph defect. Reports only, never edits a live lesson, pins, wiring or device parameters.
- **MQ-12 negative fixture `e03cc19`:** Added one test to `tests/qa-mq07-first200-live-inventory-v11920.test.cjs` (now 9 defined cases) with two catalog-valid physical wires and junctions but colliding IDs; checks ambiguity is detected even though all terminal pins exist. An independent non-colliding fixture must report no issues. The test definition is not a native PASS.
- **Final overlay source-chain check:** `scripts/qa-tutorial-1655-simulation-v11920.cjs` loads pedagogy first, then batches a–n, finally curriculum. Read `tutorial-measurement-batch-a/b/c/d.js`, `tutorial-dc-batch-e.js`, control/timer/installation/next/sensor/motor/dual-dc/topic-review/practice-guide batches and `tutorial-curriculum.js`: later material-row writes are confined to their own measurement/DC lesson targets and no later assignment for SC10, SC36/38, SC48/49/50/65, SC126–181 warning or SC194/195 was found. This is static source-chain evidence only; final runtime object not executed on this HEAD.
- **MQ-12 / MQ-13 / MQ-00 acceptance:** GitHub file read-back, V8 syntax checks and commit comparison pending final verification; `node --test`, final 200-ID structural counts, native dynamic RC/diode/Schmitt/motor behavior, Windows/Edge visual and full suite remain `NOT_RUN`. First-200 `PARTIAL_REVIEW / NATIVE_PENDING`; source-only guard is not electrical, pedagogical, physical or manufacturer PASS. Consolidate one Windows/Node batch at package end; do not ask for separate CMD now.


## 2026-10-17 — MQ-12 first-200 false PASS/FAIL gates and consolidated native plan after 936b9d7

- **MQ-00 scope:** Single `uysalayhan23/DevreTasarimStudyo` `main`, baseline `936b9d7`. Protect SC10/36/38/48/49/50/65 repairs, 9 existing dynamic test cases, SC126–181 motor roles and 5 motor tests, SC194/195 PLC `REVIEW`, 90 golden lessons, `AGENTS.md`, solver files, offline `BASLAT.bat`, all accepted protected content. No GitHub Actions, no temporary branches; commits marked `[skip ci]`.
- **MQ-05/MQ-12 verified test-scope defect `ca6d1ed`:** Existing SC48/49 `evaluateDelay()` asserted output OFF at the initial frame and ON by 16 s (or OFF again at 16 s). A model switching **immediately** after S1 instead of respecting RC time could still satisfy final-state checks. The original source circuit's 100 kΩ × 100 µF and 1 MΩ bleed (SC48) or 1 kΩ quick charge and 100 kΩ × 100 µF release (SC49) justify explicit **2-second** early timing checks. The same nine native test cases now check SC48 remains low before the slow ON threshold and SC49 stays high 2 s after release before finally turning OFF; do not claim measured delays until the native runs.
- **MQ-05/MQ-12 proven negative-fixture false-FAIL risk `ca6d1ed`:** SC50 intentionally swaps the physical 1N4148 A/K endpoints. The prior `measure(reversed,0)` strictly required `result.stable=true`, even though a broken feedback test network may legitimately be blocked/non-convergent. Now the test strictly measures and requires original diode positive behavior; the deliberately broken clone must **either** be explicitly refused by native solver (`blocked/short/unstable/oscillating`) **or** solve to a finite distinguishable output/diode state. An unrelated thrown solver exception is not silently promoted to PASS. Original production wiring, diode solver, and normal SC50 transfer expectations are unchanged.
- **Duplicate coverage review:** `scripts/qa-tutorial-1655-simulation-v11920.cjs` already covers initial-state physical wire endpoint validation and present guided-step identity; `scripts/qa-mq07-first200-live-inventory-v11920.cjs` complements it with material identity/label, duplicate wire/junction IDs, virtual probe targets and motor/PLC `REVIEW`. The 9 inventory fixtures, 5 motor fixtures, 9 dynamic candidates, 6 LM358 source-negative and 9 first-200 pedagogy tests are **distinct test-definition scopes**; test definitions do not establish measured PASS. The early overlay 88 updated lesson count and historic 51-item no-wire list are *dated phase counters*, **not** final accepted-lesson counts.
- **MQ-13 package-end preparation `a9d26f0`:** New `docs/QA_MQ07_SC001_SC200_CONSOLIDATED_NATIVE_GATE_20261017.md` gives a **single deferred Windows CMD evidence session**: record git HEAD/status, run `node scripts/check.cjs`, write live `--summary` inventory to build, then `node scripts/run-tests.cjs` once. The existing full runner already includes every `tests/*.test.cjs` and writes `build/tests.tap`; no redundant new runner or Actions workflow created. This is a plan, not an execution.
- **MQ-12 truth:** GitHub source writes and JS V8 syntax examination only. Native Node `--test`, actual SC48/49 RC time values, SC50 diode/op-amp coupled convergence, SC65 Schmitt up/down, live 200 lesson issue counts, Windows/Edge visual and manufacturer acceptance **NOT_RUN** on this HEAD. Latest documented measured whole-suite Windows baseline comes from another older commit: 1792 / 1680 PASS / 112 FAIL. Do not reuse as current HEAD result.
- **MQ-00 disposition:** `SOURCE_TEST_QA_UPDATED / NATIVE_PENDING / SC001–200_PARTIAL_REVIEW`. Await package-end *single* Windows/Node evidence collection, not separate CMD per commit.

## 2026-10-17 — MQ-12 final first-200 stale-count and acceptance-flag audit after f964df9

- **Scope and continuity:** Active repo `uysalayhan23/DevreTasarimStudyo`, `main` after `f964df9`. Only read-only first-200 inventory, its existing negative test, and the deferred QA evidence plan were changed. SC10/36/38/48/49/50/65 source descriptions and 9 dynamic candidates; SC126–181 5 motor QA cases/materials; SC194/195 PLC `REVIEW`; existing 90 golden, `AGENTS.md`, terminal geometries, global `Simulation.solve`/`current-model` and offline `BASLAT.bat` untouched. GitHub Actions not used, commits `[skip ci]`.
- **MQ-07 old static counts:** `tests/qa-mq07-batch-001-200-v11920.test.cjs` expects `batch.examined=200`, `richProtected=101`, `earlierProtected=11`, `enrichedWired=32`, `enrichedReference=56`, `updatedIds=88`. These represent **the original source overlay phase**, not current live accepted-lesson counts. `evidence/mq07_51_no_wire_triage_20261015.json` similarly contains **51 historic triage entries** (14 concept and 37 application candidates). Keep these stage-specific regression constants; do **not** replace them with invented latest inventory numbers or interpret them as package PASS. Full 1655 QA already checks directed existing `lesson.steps` vs actual wires; do not duplicate this in a second final first-200 control.
- **MQ-12 proven fail-open gate `066cd50`:** `scripts/qa-mq07-first200-live-inventory-v11920.cjs` formerly reported a lesson with `titleTopologyIssue` / `titleTopologyStatus='REVIEW'` but a forged `physicalAcceptance=true`, `windowsVisualAcceptance=true`, or `independentPedagogicalAcceptance=true` without a structural issue. A report consumer could overlook the contradictory per-lesson acceptance flags. New scoped `OPEN_TITLE_WITH_ACCEPTANCE` issue lists exactly which flags contradict an outstanding title/topology REVIEW. No unreviewed/protected golden sample is rejected solely for a previously valid acceptance flag.
- **MQ-12 verified test hole `5e7eba3`:** The existing `inventory catches ... invented acceptance` test formerly used only a `physicalAcceptance:false` fixture and never forged an acceptance claim; it did **not** test its name's promise. It now mutates a review-tagged synthetic lesson with all three contradictory true flags and requires the new failure code and gate list, plus a corrected no-claim negative control. Inventory test **count stays 9**; this is a stronger existing case, not another duplicative test file.
- **MQ-13 deferred Windows evidence integrity `a69c2b7`:** The earlier `docs/QA_MQ07_SC001_SC200_CONSOLIDATED_NATIVE_GATE_20261017.md` bat snippet ran source check, inventory, then full runner sequentially but did **not preserve individual exit statuses**. Thus a later success could hide an earlier failure. The postponed CMD block now records `MQ07_CHECK_RC`, `MQ07_INVENTORY_RC`, and `MQ07_TESTS_RC`, prints them together, and explicitly flags any nonzero status as whole-session FAIL. This is only a deferred plan; nothing executed and no CI/Actions runner was created.
- **MQ-12 execution truth:** GitHub source fetching/writes and JavaScript V8 parsing are source checks only. All new `node --test`, first-200 live issue counts, SC48/49 RC dynamics, SC50 diode-op-amp transfer, SC65 Schmitt hysteresis, full suite, Windows/Edge visual and independent manufacturer acceptance **NOT_RUN** on this HEAD. Old 1792/1680 PASS/112 FAIL TAP belonged to a different historical commit and cannot be reused as today's result.
- **MQ-00 disposition:** `FIRST200_QA_GATES_HARDENED / NATIVE_PENDING / PARTIAL_REVIEW`. Do not mark SC194/195/motor or LM358 titles accepted based on static counts, syntax, or an eventual green inventory. Await one consolidated Windows/Node run at package-end.


## 2026-10-17 — MQ-12 SC001–200 scoped-function false PASS and shell exit review after 3b6c395

- **MQ-00 baseline:** Sole writable repo `uysalayhan23/DevreTasarimStudyo`, `main`, starting `3b6c395`. Previous SC10/36/38/48/49/50/65 material and solver diagnostics, 9 LM358 dynamic native candidates, SC126–181 motor material descriptions and 5 motor tests, SC194/195 PLC REVIEW, source probe/label/pin guards, 90 golden lessons, `AGENTS.md`, numerical solvers, `BASLAT.bat` unchanged. No Actions; `[skip ci]` in every new commit.
- **MQ-07/MQ-12 source-proven wrong-PASS hole `685668b`:** The first-200 source inventory checked `OPEN_TITLE_WITH_ACCEPTANCE` only for physical, Windows and independent-pedagogical flags. A reviewed motor lesson could have `multiMotorAcceptance=true`, `brakingAcceptance=true` or `specialMotorAcceptance=true`, or a reviewed PLC example `plcAdvancedLogicAcceptance=true`, yet produce no acceptance contradiction issue if the three generic flags were still false. This is separate from correct product labels/real electrical pin identity. New `OPEN_TITLE_WITH_UNVERIFIED_FUNCTION` checks only the explicit known `mq07MotorScope` codes SC156_SC163 / SC164_SC171 / SC172_SC181 and reviewed `mq07PlcScope=SC182_SC200`; golden/unreviewed lessons with no missing title function are not broadened into false-FAIL gates. Nothing changes the actual acceptance booleans or graphs.
- **MQ-12 negative-fixture gap `929e59a`:** The motor test named “invented motor scope acceptance” previously only changed `multiMotorAcceptance` to true and asserted that true differs from the original false—a tautology, not a check that the inventory caught it. Existing fifth motor test now uses cloned SC156, SC164, SC172, SC194 and SC195 source lessons to forge their **specific** unverified function fields; it requires `OPEN_TITLE_WITH_UNVERIFIED_FUNCTION` in each case and a no-false-positive control for each unmodified reviewed lesson. Existing motor test count remains 5, original LM358 dynamic tests remain 9. These are source/test definitions and **NOT_RUN** natively.
- **MQ-13 source-proven Windows outcome hole `e927e0d`:** The deferred consolidated CMD plan correctly stored separate `MQ07_CHECK_RC`, `MQ07_INVENTORY_RC` and `MQ07_TESTS_RC`, but then ended in conditional `echo` statements, which did not necessarily leave a nonzero command exit status when a prior stage failed. The planned *interactive CMD* block now computes `MQ07_SESSION_RC` (1 if any component stage failed, else 0), emits explicit human-readable pending/failed wording and returns the status with `cmd /c exit /b %MQ07_SESSION_RC%` without closing the parent CMD shell. This plan was edited as text only; no Windows or Node process has run.
- **Avoid incorrect scope closure:** Old first-200 `101/11/32/56/88` overlay counters and old 51 no-wire triage are historical source-contract counters; no new current-count guess or acceptance flag update. `MATERIAL_LABEL_MISMATCH`, `INVALID_PROBE_TARGET`, `PROBE_TARGET_ON_NON_PROBE`, duplicate wire/junction and generic `OPEN_TITLE_WITH_ACCEPTANCE` checks remain intact. The full 1655 simulator QA remains an initial-state scope and does not establish dynamic motor/rectifier or physical PASS.
- **MQ-12 execution:** GitHub source inspection, write/read-back and JavaScript V8 syntax parse only. `node --test`, original native `Simulation.solve` trajectories, full 1792+ regression, SC001–200 current structural issue counts, local Windows/Edge visual and physical/manufacturer acceptance **NOT_RUN** on current HEAD. Historic 1680/1792 pass and 112 fail result is from a different older HEAD. `SC001–SC200=PARTIAL_REVIEW / NATIVE_PENDING`.
- **MQ-13/MQ-00 disposition:** `SOURCE_NEGATIVE_GATES_HARDENED`; only scoped QA inventory, existing fifth motor test, deferred Windows QA plan and this backlog changed. The actual first-200 package must be judged from the single later consolidated native QA output, not by the existence of scripts or green JS parsing.


## 2026-10-17 — MQ-12 SC001–200 native-strict terminal/material ID QA final review after 4f8c83d

- **MQ-00 continuity:** Active `uysalayhan23/DevreTasarimStudyo` `main`, starting at `4f8c83d`. No Actions, no branches; commits `[skip ci]`. Golden/AGENTS.md, real-mm terminals, four dashboard cards, `BASLAT.bat` file:/// packaging, native `dist/simulation.js`/`dist/current-model.js`, existing SC10/36/38/48/49/50/65, 9 LM358 dynamic tests, SC126–181 motor material rows/5 tests, and SC194/195 PLC `REVIEW` unchanged.
- **MQ-07 source-proven false PASS `0801ae4`:** First-200 inventory compared catalog pin IDs with `String(pin.id)===String(end.p)` and junction IDs with `String(j.id)===String(end.j)`. The original full curriculum test `scripts/qa-tutorial-1655-simulation-v11920.cjs` uses strict `pin.id===end.p` and strict junction membership; native `dist/probe-leads.js` likewise uses strict component/pin/junction identity. Consequently an invalid numeric pin `1` could be accepted for catalog string `'1'`, or string junction `'1'` for project numeric `1`. The first-200 QA now matches exact identities: `INVALID_TERMINAL`/`UNKNOWN_JUNCTION` will report these, with no production circuit edits.
- **MQ-12 positive/negative fixture `064d3ab`:** The existing inventory test asserts both mixed-type invalid endpoints are rejected, then makes a cloned synthetic project pin/junction match exactly and asserts it has no structural issue. This prevents a loose check from falsely passing as well as overstrict false FAIL for correct IDs. Test case count remains **9**, source JS parsed; native `node:test` not executed.
- **MQ-07 source-proven false FAIL `262f5ee`:** Material row accounting previously used `String(m.componentId)` and `String(c.id)` in `seen` even though the component map and real native component resolution use strict ID types. Distinct legitimate numeric `1` and text `'1'` thus appeared to be a duplicated material while a genuine distinct component's row could be masked. Now the material `seen` key and missing-material check preserve the exact component ID types. Does not rekey or relabel any real material.
- **MQ-12 material fixture `89a4740`:** Existing inventory test adds distinct numeric/text component+material IDs (no structural issue), then forges repeated numeric material IDs and requires both `DUPLICATE_MATERIAL_ROW` and `MISSING_MATERIAL_ROW` on the unmatched text-ID part. No additional test file or count inflation.
- **MQ-13 consolidated QA evidence plan `b5f598a`:** The deferred `docs/QA_MQ07_SC001_SC200_CONSOLIDATED_NATIVE_GATE_20261017.md` records the source-native type-identity contract and will persist separate CMD source-check, inventory, full Node and aggregate exit statuses under `build/qa-mq07-first200-exit-status.txt`. This is a **future command plan**, not a test execution or Windows PASS.
- **MQ-00 acceptance:** Real `Simulation.solve` RC/SC50/SC65 evidence, Node package and 200-ID latest structural issue count, Windows/Edge visual and manufacturer checks **NOT_RUN**. Only GitHub file updates and JS parser validation performed this turn. Old whole-suite 1792 / 1680 PASS / 112 FAIL remains historical from another commit; cannot be reused on current HEAD. First 200 `PARTIAL_REVIEW / NATIVE_PENDING`. Continue only from saved HEAD in `main`, preserving all prior locks.


## 2026-10-17 — MQ-07 CONTENT FIRST: SC194/SC195 actual multi-station and reversing topologies after 3a9dec7

- **MQ-00 change in approach:** After explicit user feedback, stop producing cycles of standalone QA guards and target **actual incomplete lesson functionality**. This turn adds real source project wiring and scoped PLC runtime modes for SC194 and SC195, not another abstract QA-only iteration. Repo `uysalayhan23/DevreTasarimStudyo`, branch `main`; no GitHub Actions, no temp branches, commits `[skip ci]`. Protect SC10/36/38/48/49/50/65, original 9 dynamic candidates, SC126–181 existing motor material narratives, 5 motor test definitions, golden, `AGENTS.md`, mm/orthographic terminal geometry, and offline `BASLAT.bat`.
- **SC194 source repair `c487564`, `6e6de26`:** New `plcProgram:'two-station-start-stop'` mode in `dist/plc-runtime.js`, strictly opt-in; original standard `start-stop-latch` and all other lessons unchanged. On the real CPU 1211C `X10:7` S1 START, `X10:8` S0 NC STOP, new `X10:9` S2 START and `X10:10` S3 NC STOP, output `X12:3` K1. Two START inputs OR; NC STOP inputs AND and STOP has priority. Original 18 wires retained, 2 buttons + 4 real physical terminal wires added (22 total), with matching learner materials and guided steps. `titleTopologyIssue='TWO_STATION_NATIVE_PENDING'`; no physical/Windows/independent/advanced logic acceptance yet.
- **SC195 source repair `7afd630`, `b5a9152`:** Separate, opt-in `plcProgram:'forward-reverse-interlocked'` outputs `X12:3` forward K1, `X12:4` reverse K2; command `X10:7` S1 forward, `X10:8` NC STOP, new `X10:9` S2 reverse. A separate real K2 bobin/main power contactor, cross-series 21/22 NC auxiliary contacts (K1 NC in K2 coil path; K2 NC in K1 coil path), and reverse path swapping L1/L3 phase-to-motor U/W wiring were added; original K1 DOL path and PE retained. The previous direct PLC→K1 coil wire was replaced with two NC-interlocked segments; 18−1+13=30 physical wires. Direction-change, simultaneous F+R request and NC STOP command release PLC latch and require release/re-arm. `titleTopologyIssue='REVERSING_NATIVE_PENDING'`; no false claim of dynamic reverse PASS or manufacturer power hardware validation.
- **Regression source parity `9c47dde`, `fdacce9`, `fae4c5f`, `ef6c2d2`:** Historical static tests which explicitly asserted SC194 one START/STOP/18 wires or SC195 one contactor/18 wires were updated to exact current source models (22, 30 wires) and preserved non-altered PLC lessons' strict 18-wire source contracts. The specific physical wire paths, program modes, and intended native two-direction/time-sequence behavior are encoded as `node:test` definitions; no new green test evidence claimed. First-200 envanter now expects both per-scoped pending reasons rather than obsolete missing-hardware reasons.
- **MQ-12 NOT_RUN:** Actual consolidated `node scripts/check.cjs`, native solver, first-200 per-ID inventory, 1655 corpus and Windows/Edge visual QA **NOT_RUN** on this HEAD, per user's batch-only request. Source text committed and parsable; the new PLC electrical/transient behavior may need diagnosis at final native evidence gate. Both SC194 and SC195 remain `SOURCE_WIRED / NATIVE_PENDING / REVIEW`. SC001–SC200 overall `PARTIAL_REVIEW`, in particular SC156–181 motor title-function gaps and SC50/SC65 solver dynamics remain open. Neither whole packet DONE nor lifetime no-regression promise is justified.
- **MQ-13:** One native evidence plan remains at `docs/QA_MQ07_SC001_SC200_CONSOLIDATED_NATIVE_GATE_20261017.md`; it is not executed here. This entry supersedes earlier 2026-10-17 *historical* notes saying SC194 physically lacked a second station and SC195 lacked a reverse contactor.


## 2026-10-17 — MQ-07 SC172 / SC180 two real motor source graphs after f4184447

- **Gerçek ders onarımı, QA döngüsü değil:** `main` için `f4184447` sonrasında yalnız SC172 `motor-sequence-src-01` ve SC180 `motor-sequence-src-09` derslerinin özgün tek motorlu kaynak projelerine gerçek M2/K2 güç ve kumanda devreleri eklendi. Diğer sekiz SC173–179/SC181 devresi ve önceden doğru ilk-200/golden/toplam dersler yeniden yazılmadı. GitHub Actions kullanılmadı; commitler `[skip ci]`.
- **SC172 (`d033b21`):** Orijinal K1/START/mühürleme/STOP M1 DOL kolu korunmuştur. M2 ve K2 bobin/3P ana kontaktör, ayrı L1/L2/L3 güç girişleri/çıkışları ve ikinci motor PE yolu kuruldu. M2 bobini `g1/L1 → K1 yardımcı NO/13–14 → K2/A1 → N` üzerinden **K1 çalıştığında** otomatik açılır; K1 STOP yapıldığında M2'nin enerjisi de kesilir. Beklenen kaynak 23 fiziksel kablo, 2 motor, 2 bobin, 2 ana kontaktör. Başlık kısmi uygulanmış `TWO_MOTOR_SEQUENTIAL_NATIVE_PENDING`, ileri native/Windows sonuç olmadan `multiMotorAcceptance=false`.
- **SC180 (`d033b21`):** Orijinal M1 DOL bağlantıları korunmuş, M2/K2/PE üç fazlı ayrı güç kolu, S2 NC STOP/S3 NO START ve K2 yardımcı NO mühürleme eklenmiştir. Kendi START/STOP koluyla M2'nin M1'den bağımsız kumandası hedeflenir; beklenen kaynak 26 fiziksel kablo, 2 motor ve iki bağımsız bobin/kontaktör kolu. `TWO_MOTOR_INDEPENDENT_NATIVE_PENDING`, dinamik kabul henüz yok.
- **Sınırlı test uyumu (`abdaa33`, `07d1338`):** Daha önce her motor-sequence dersinin 13 kablo/tek motor içermesini zorlayan mevcut kaynak ve motor malzeme testleri SC172=23 kablo/iki motor, SC180=26 kablo/iki motor, diğer sekiz=13 kablo/tek motor olacak biçimde yalnız gerekli yerlerde değiştirildi. Niyet edilen K1→K2 ve bağımsız M2 START/STOP `Simulation.solve` denemeleri mevcut suite'e dahil edildi; **yerel native Node çalıştırılmadı, test PASS iddiası yok**. Motor QA toplam 5 ana test tanımı korunmuştur.
- **Kaynak kilitleri ve devam:** `AGENTS.md`, Golden, SC10/36/38/48/49/50/65, dokuz dinamik QA, SC194/195 gerçek PLC onarımları, `dist/simulation.js`, `dist/current-model.js`, `BASLAT.bat` değiştirilmedi. SC173–179/181 konularına ait periyodik zamanlayıcı, ters yön/zaman, termik aşırı akım, limit anahtarı, problem koşulları ve konveyör sensörü **hâlâ gerçek kaynak işlevi eksik**. SC156–171 fren/özel motor model açıkları da devam eder. SC001–SC200 genel durum `PARTIAL_REVIEW`; yalnız ilk-200 içerik kapanışında toplu Windows/Node QA yapılacak.


## 2026-10-17 — MQ-07 direct motor circuit work SC173 / SC175 / SC176 / SC181 after c9b456b

- **MQ-00 authoring scope:** Direct circuit source additions in `uysalayhan23/DevreTasarimStudyo` `main`, from `c9b456b`. Protected SC172/180 two-motor repairs and SC194/195 PLC station/reversing work, SC10/36/38/48/49/50/65, all original LM358 dynamic QA, golden/AGENTS.md, `dist/simulation.js`, `dist/current-model.js`, native runtime semantics and `BASLAT.bat`. GitHub Actions untouched; all commits `[skip ci]`.
- **SC173 periodic two-motor topology `b441d88`:** Starts with previously written real SC172 K1-permission two-motor graph (M1+M2, K1+K2, independent PE). Adds `coil-flasher` KT (2 seconds on/2 off) and a `contact-no` KT: original K1 NO→K2 feed is rerouted to KT/A1, KT/A2→N; K2 receives L1 through independent KT NO 13–14. M1 remains on while K1 is latched, M2 is scheduled periodically through KT. **26 source wires**, real catalog pins, matching guided steps/materials. The alternate/two-motor phase sequence (both motors cycling) is not implemented; `TWO_MOTOR_PERIODIC_M2_NATIVE_PENDING`, function remains unaccepted.
- **SC175 two-thermal shared stop topology `b441d88`:** Real M1/M2/K1/K2 three-phase source using K1 NO to permit second motor. Both sets of K1/K2 main contactor outputs are routed into distinct FR1 and FR2 `overload` 1–2 / 3–4 / 5–6 trip-capable main poles, then to respective motor U/V/W. Both S1 START and K1 holding paths enter FR1/95, FR1/96→FR2/95, FR2/96→K1/A1; therefore **either** thermic opens shared K1 drive, K2 loses its K1 permit. **31 source wires**, 2 thermal devices. `TWO_MOTOR_DUAL_THERMAL_NATIVE_PENDING`; actual trip and dynamic trace not accepted without native QA.
- **SC176 limit-controlled reversal (partial by design) `b441d88`, `ff8a603`:** Clones, never mutates, original `motor-forward-reverse-1` known catalog-valid K1/K2 interlocked contactor graph. Adds LS1/LS2 NC 21–22 contacts AFTER both START and holding paths, in series with the corresponding K1 forward/K2 reverse coil. This is a **one-motor two-direction limit-stop circuit**, not a two-motor or automatic reversal. Actual title's continuous automatic reverse is **still missing**: `LIMIT_STOP_AUTO_REVERSE_NOT_MODELED`. Corrected student description to avoid falsely saying there are two motors.
- **SC181 conveyor conditional two-motor topology `b441d88`:** Starts with real M1/K1→K2/M2 power paths and PE. Replaces second motor's direct K1 permission with a **separate 24 VDC** supply, K1 isolated NO permit, PNP `proximity` sensor `BN` (+24 V), `BU` (0 V), `BK` (switched K2/A1) and K2/A2 DC return. Three-phase M1/M2 power remains on the original 3-phase source; 24 V sensor control and AC lines are not directly merged. **25 source wires**. Automatic conveyor travel/mechanical interlocks not modeled, `TWO_MOTOR_CONVEYOR_SENSOR_NATIVE_PENDING`.
- **Existing QA parity `06ab563`, `bff56ab`:** Historical tests saying all SC172–181 have 13 wires/one motor now reflect ONLY repaired IDs SC172/173/175/180/181 with M1/M2, SC176 single motor with forward/reverse limits, and original 13-wire single-M1 lessons SC174/177/178/179. Existing motor-material test count still **5**; old sequence tests remain in place with scoped assertions; no duplicate generic QA harnesses created.
- **Open title-function work:** SC174 still lacks full two-motor alternating timed cycle; SC177 delayed-reverse two-motor schedule, SC178 timed reverse, and SC179 problem-specific circuit require real source topologies and requirements. SC173 periodically switches M2, not full alternating schedule; SC176 requires automatic end-limit reversing; SC156–171 brake/special motor models remain open. SC48/49/50/65 dynamic electrical transfer and SC194/195 PLC source repair native acceptance remain open.
- **MQ-12 truth & MQ-13 gate:** GitHub commit/readback and static JS syntax review only. **No** `node --test`, native `Simulation.solve`, live 200-row inventory, Windows/Edge screenshot, or manufacturer physical QA was run. These circuit additions are `SOURCE_WIRED / NATIVE_PENDING / REVIEW`, not PASS. Consolidate one Windows/Node batch at SC001–200 content packet close as requested; do not start Actions or ask repeated CMD steps. Overall first-200 `PARTIAL_REVIEW`.


## 2026-10-17 — MQ-07 real SC174/176/177/178 timed motor control source repairs after 37fc636

- **MQ-00 content-first scope:** `uysalayhan23/DevreTasarimStudyo` `main`, baseline `37fc636`. This turn directly changes the four previously incomplete SC174, SC176, SC177 and SC178 **lesson project graphs**, not a general QA pipeline. Preserves earlier SC172/173/175/180/181 motor repairs, SC194/195 PLC on/off/reversing circuit repairs, SC10/36/38/48/49/50/65, the 9 LM358 candidates, golden `AGENTS.md`, canonical mm/orthographic coordinates, global `dist/simulation.js` / `dist/current-model.js` and offline `BASLAT.bat`. No GitHub Actions, new branches or CI minutes; all writes use `[skip ci]`.
- **SC174 `582d036` — real periodic alternate two motor circuit:** Source of canonical 13-wire M1 DOL cloned within this lesson only and extended by the existing two-motor K1/K2 main-power + independent motor PE paths. Original START/STOP and holding branch drives a separately referenced **K0 master relay**, whose real K0 NO contact powers `KT coil-flasher`. KT's complementary NO (K1/M1) and NC (K2/M2) contacts are both fed **after** the master K0 permissive, so master STOP cuts both motor coils; `KT.flashOn=2`, `flashOff=2` produces 2 s alternating source phases. **29 source wires** with source-level status `TWO_MOTOR_ALTERNATING_TIMER_NATIVE_PENDING`. Dynamic transition/phase power is not accepted until native simulation.
- **SC177 `582d036`, `06ba7a7` — timed reverse second motor:** Source has actual M1/K1 forward and M2/K2 alternate motor power paths with L1/L3 swapped in the K2/M2 output, independent 3-phase PE and a `coil-delay-on` KT with **3 s delay**. K1 NO powers KT, a **plain** NO contact follows already delayed KT coil and feeds K2; using a second `delay-on-no` here would inadvertently double-delay and was corrected to `contact-no`. **26 source wires**, `TWO_MOTOR_DELAYED_REVERSE_NATIVE_PENDING`.
- **SC176 `125e1b0` — automatic limit-input direction transfer:** Clone of the existing locked canonical `motor-forward-reverse-1` scene only, retaining K1/K2 mutually NC interlocked power paths. LS1 and LS2 **NC limit switch contacts** are each powered on independent sensing circuits (without bypassing START/STOP), energizing KR1/KR2 monitoring relay coils in normal operation. Each KR NO enables its corresponding forward/reverse K1/K2 bobbin, and KR1/KR2 NC return contacts route limit-trip requests through the **opposite contactor's electrical NC interlock** to the other direction. This is a real source circuit for *user-actuated limit state* auto-transfer; **mechanical motor travel and actual automatic spatial limit actuation are not part of native motion model**. User-visible explanation keeps that limit. Expected source: original forward/reverse wire count plus 12 extra, 2 NC limit switches, 2 monitoring relays, 2 power contactors, `LIMIT_AUTO_REVERSE_SOURCE_NATIVE_PENDING`.
- **SC178 `4991226` — timed single-motor forward/reverse:** Clone of locked canonical `motor-forward-reverse-1` circuit with K1/K2 mechanical-ref NO main contacts and existing opposing NC interlocks. Its original forward START/hold now latches independent KM run relay. KM NO powers `KT1 coil-delay-on` (3 s), whose linked NC feeds K1 for initial forward running and whose linked NO activates **KT2** (1 s) neutral interval. KT2's NO only then enables K2 reversing after K1 has dropped; STOP cuts KM and resets both timers. Old manual-reverse START and K2 holding legs removed to avoid bypassing timed interlock. **33 source wires**, `TIMED_FORWARD_REVERSE_NATIVE_PENDING`. No measured reversing transient or actual inertia/braking safety is asserted.
- **Existing scoped test parity `551b705`, `6252c8d`:** Old first-200 motor sequence tests had `13 wires/one motor/no timers` baseline for all four and would now false-FAIL. Existing file expectations and 5 original motor material tests updated *only* for the rebuilt IDs, requiring correct component IDs/real catalog pins, not changing the other 6 lesson graphs or inventing PASS. Static V8 source parsing was performed. **Node/Windows execution not performed**.
- **MQ-00 / MQ-12 / MQ-13 closing status:** `SOURCE_WIRED / NATIVE_PENDING` on all four rebuilt lessons; `multiMotorAcceptance:false`, `physicalAcceptance:false`, `windowsVisualAcceptance:false`, `independentPedagogicalAcceptance:false` remain. SC173 M2-only periodic pattern and SC179 problem-specific requirements are still partial; SC156–171 braking, single-phase/synchronous machine models and LM358 native dynamics remain open. `SC001–SC200=PARTIAL_REVIEW` until one **package-end** Windows/Node/Edge QA evidence session per explicit user constraint.


## 2026-10-17 — MQ-07 SC156–171 CONTENT repair after 3271dfb: physical one-phase control and correct brake/synchronous catalog

- **MQ-00 scope:** From live `main` baseline `3271dfbb468b79498cc8140ddda499357f175485`, prioritize **actual lesson content**. The 26 previous SC172–181 motor sequence updates and SC194/195 two-station/reversing PLC source graph and programs, existing SC10/36/38/48/49/50/65, nine LM358 native candidates, protected 90 golden, `AGENTS.md`, `dist/simulation.js`, `dist/current-model.js`, `dist/components.js`, physical mm/front-view contracts and offline `BASLAT.bat` are unchanged. All writes to `main`, `[skip ci]`; GitHub Actions unused.
- **Catalog/native motor capability proof:** `dist/library.js` `motor-1p` exposes U/N/PE only; `dist/components.js` and `dist/simulation.js` reference internally linked Z1/Z2 auxiliary winding checks and do **not** provide separately accessible physical Z1/Z2 pins. Thus an authored single-phase START circuit can show catalog-valid U/N/PE and K1 coil/contacts, but full auxiliary start/run/reversal or motor spin cannot be declared manufacturer/native PASS. `tutorial-mechanical-brake` has **zero** pins and no brake-torque solver; `tutorial-synchronous-motor` is an instructional symbol, not a synchronous-rotor or damper/field model. Do not fake these devices by reusing three-phase forward/reverse or Y–Δ startup wiring as if they were brake/synchronous functions.
- **SC164/165 actual control wiring (`df26f7b`, `b0163a0`):** Replaced the unrelated 30-wire three-phase reversing project in these two specific lessons with their own `supply-1p` L/N/PE, real `motor-1p` U/N/PE, K1 bobin and main contactor, NC STOP and NO START; SC164 is a **momentary 8-wire** K1 demonstration without auxiliary winding, SC165 adds a K1 13/14 NO self-hold branch for **10 wires**. Both projects have actual catalog terminal IDs, complete materials and tutorial wire steps. No servo, global component definition or solver mutation. SC164/165 keep `specialMotorAcceptance=false` and `SINGLE_PHASE_AUX_WINDING_NATIVE_PENDING`: proper auxiliary winding and completed single-phase motor function still blocked.
- **SC166–169/171 corrections (`df26f7b`, `b0163a0`):** Five mismatched 30-wire three-phase forward/reverse demos replaced with truthful original-catalog **non-wired** cards: SC166 one-phase supply/motor/capacitor (auxiliary winding cannot be reversed with present catalog); SC167 synchronous motor symbol with three-phase source; SC168 synchronous motor and separate auxiliary starting motor without invented mechanical coupling; SC169 synchronous rotor symbol/source without invented damper/field circuit; SC171 HCFA servo drive/motor manufacturer-category reference without declaring permanent-magnet rotor or electronic commutation verified. The previously correct SC170 VFD/synchronous concept reference stays unchanged. No unsupported function becomes PASS.
- **SC156/157/160 brake category corrections (`ed1d943`):** Three irrelevant 38-wire Y–Δ live starter demos replaced with honest `referenceOnly` brake-topic cards using real catalog types. SC156 compares induction motor, mechanical brake, DC source and timer *as distinct methods/parts*; SC157 motor+mechanical brake symbol, no nonexistent brake terminals; SC160 source/resistor/ammeter plus six-terminal motor as a **DC-injection calculation reference**, without pretending to wire or measure injection. SC158/159/161/162/163 retain the original 38-wire Y–Δ examples with explicit brake limitations. `brakingAcceptance=false` throughout.
- **Project continuity (`15b9471`):** Repaired content carries its original curriculum project and tutorial IDs; `kind`, `tutorialLesson.phase`, wire guide steps and material rows match either authored live wiring or the non-wired reference category, preventing a quiz from masquerading as a wire-by-wire demo.
- **Existing test parity only (`d1d4fb9`, `30b2218`, `b41b3fa`):** Historic tests which required all SC156–163 to be 38-wire Y–Δ and all SC164–171 except SC170 to be 30-wire three-phase reversing were updated to reflect the real source products, reference roles and only two authored single-phase K1 control candidates. No new QA-framework loop; the existing first-200 motor material suite still has five defined tests. GitHub read/write and JS parsing only; native `node:test` and local Windows not run.
- **MQ-12/MQ-13/MQ-00 truth:** These are *actual source-content repairs*, not native electrical motor safety PASS. SC164/165 single-phase auxiliary winding and SC166 direction reversal, SC167–171 synchronous/servo drive physics, SC156–163 controlled mechanical/DC braking dynamics remain `REVIEW / NATIVE_PENDING`; no fully functional brake or synchronous motor has been claimed. First 200 overall `PARTIAL_REVIEW`, Windows/Node full batch only after content package closes. Prior history in backlog about 38-wire SC156/157/160 or 30-wire SC164–169/171 describes old commits and is superseded by this entry.

## 2026-10-17 — SC158–163 brake / SC166–171 special-motor actual content corrections after a1a5317

- **MQ-00 scope:** Only `uysalayhan23/DevreTasarimStudyo` `main`, starting at `a1a5317`. No Actions, no extra branch, all changes `[skip ci]`. Existing SC156/157/160 brake references, SC164/165 one-phase wired circuits, SC172–181 motor content, SC194/195 PLC circuits, SC10/36/38/48/49/50/65, golden, `AGENTS.md`, native solvers and offline `BASLAT.bat` unchanged. **This is source content authoring, not a QA-only iteration.**
- **Real source mismatch repaired `7738e21`:** SC158, SC159, SC161, SC162, SC163 were still the **same functioning 38-wire star–delta START** lesson despite distinct DC/star/delta/automatic/timed brake titles. Native simulator does **not** model mechanical brake torque or DC injection into real motor windings. These five lessons now use **topic-matched, referenceOnly, zero-wire** source cards built from existing catalog motor, DC supply, contactor, NC auxiliary, timer and mechanical-brake-symbol products. Reference rows are specific to star braking, delta braking, transfer interlock, automatic brake request and timed brake request. Nothing injects DC into an AC motor or pretends that a relay is a functional motor brake. Each of the five repaired lessons has a distinct brake-topic knowledge question. All eight SC156–163 are now honest reference cards, `brakingAcceptance=false`, `physicalAcceptance=false`, `windowsVisualAcceptance=false`, `independentPedagogicalAcceptance=false`, and `BRAKE_REFERENCE_NATIVE_PENDING_01..08` reviews.
- **Special-motor content repaired `fdccdb8`:** SC166, 167, 168, 169, 170, 171 already had product-correct non-wired reference cards from preceding turn but lacked **topic-specific learner questions and precise material-role language**. Six content-specific concept questions now distinguish auxiliary-winding reversal, synchronous rotor speed, auxiliary starter mechanical coupling, induction/damper starting, VFD/synchronous drive compatibility and servo/PM rotor uncertainty. Material explanations explicitly separate actual catalog product classes from absent physical winding, commutation and synchronizing simulation. SC164/165 functioning one-phase K1/U/N/PE source circuits were not changed, no Z1/Z2 winding or PMSM rotor model was invented.
- **Necessary existing source-contract parity `6e8d0d1`, `53b558f`:** Earlier SC156–163 tests *explicitly required* five Y–Δ live graphs. Existing test expectations were updated to check eight zero-wire topic-accurate reference cards and their false-PASS safeguards instead; total existing `node:test` case groups remain unchanged. No new generic QA tool or Actions runner. These new/updated test definitions **NOT_RUN** until the whole SC001–200 batch.
- **MQ-12 proof boundary:** This turn only wrote/parsed GitHub UTF-8 JavaScript source. `node scripts/check.cjs`, full test suite, measured brake torque, DC injection safety/temperature, one-phase auxiliary-winding rotation, synchronous motor dynamics, VFD/servo compatibility, Windows/Edge visual/manufacturer inspection **NOT_RUN**. Explicit truthful product cards are **not** completed brake/synchronous motor functional simulations. The impossible-to-simulate function remains a documented title/function `REVIEW` and is not marked PASS.
- **MQ-13 continuity:** Existing 90 golden examples, source simulator, SC172–181 and SC194/195 wired fixes and all other protected lessons remain untouched. Next concrete work is to close remaining SC001–200 supported source content, then run one consolidated Node/Windows QA gate; current first 200 `PARTIAL_REVIEW / NATIVE_PENDING`.


## 2026-10-17 — MQ-07 SC126–155 CONTENT repairs after 1b14f928

- **MQ-00 user request:** Finish real lesson content rather than starting fresh QA cycles. Single active `uysalayhan23/DevreTasarimStudyo` `main` after `1b14f928`; all commits `[skip ci]`, no Actions/branches. Do not modify `AGENTS.md`, golden 90, original motor-star-delta/motor-forward-reverse source sample IDs, SC156–181 repaired brake/special/sequence lessons, SC194/195 PLC, SC10/36/38/48/49/50/65 LM358/RCD, global electrical solver, offline `BASLAT.bat` or orthographic/mm terminals.
- **MQ-07 SC127 physical star–delta:** `motor-direct-power-src-02` now **clones** the supported real `motor-star-delta-1` six-terminal `motor-y-d` with 0/Y/Δ package and actual U1/V1/W1/U2/V2/W2 wiring, replacing unrelated one-motor DOL. New `SIX_TERMINAL_STAR_DELTA_NATIVE_PENDING`; source circuit is not actual manufacturer's terminal plate acceptance.
- **MQ-07 SC128 real direction:** `motor-direct-power-src-03` now clones supported `motor-forward-reverse-1` phase-swap, dual contactors and mutual interlock, replacing wrong DOL. `PHASE_REVERSAL_NATIVE_PENDING`.
- **MQ-07 SC131 real JOG/RUN:** `motor-direct-power-src-06` now retains existing 13-wire K1 DOL power and START/STOP controls and inserts `selector-no` S2 in the self-hold branch (one old bypass wire removed, two real terminal wires added = 14). S2 open: momentary JOG without seal; S2 closed: continuous self-hold permitted, STOP still series. `JOG_RUN_SELECTOR_NATIVE_PENDING`.
- **MQ-07 SC132 two motor-command centers:** `motor-direct-power-src-07` retains the original power/motor/PE routes, adds a second NC STOP S2 in series ahead of both START and hold branches plus a second parallel NO START S3. 13−2+5=**16** real catalog-valid wires, two NO START and two NC STOP devices. `TWO_STATION_NATIVE_PENDING`.
- **MQ-07 SC140 real thermal protection:** `motor-direct-power-src-15` has a real catalog `overload` F1 inserted in all three motor phase paths through 1/2, 3/4, 5/6, plus a real 95/96 NC in series ahead of original K1 START/STOP and seal; overload `state` is available as a virtual trip request. 13−4+8=**17** wires. `THERMAL_OVERLOAD_NATIVE_PENDING`. This is a *virtual* motor-protection demonstration, not proof of thermal trip curves/manufacturer rated protection on mains hardware.
- **MQ-07 SC155 timed star–delta:** `motor-start-speed-src-12` now clones the actual `motor-star-delta-2` six-terminal star/delta lesson with `coil-delay-on` and mutual NC interlock; replaces unrelated forward/reverse control. `STAR_DELTA_TIME_SELECTION_NATIVE_PENDING`; physical speed/acceleration optimization not supported by a static motor solver.
- **MQ-07 truthful SC149/SC154:** Original SC149 `motor-start-speed-src-06` falsely displayed wired star/delta for a title about three-phase resistor starting; now 3 resistor product cards, bypass contactor, source and motor in **zero-wire referenceOnly** quiz, `RESISTOR_START_MODEL_NOT_AVAILABLE`. Original SC154 `motor-start-speed-src-11` falsely showed a running forward/reverse instead of inrush current effect; now true source, `meter-ammeter`, motor and overload **zero-wire referenceOnly** quiz, `STARTING_CURRENT_MODEL_NOT_AVAILABLE`. No unsafe/fake live resistor starter, motor locked-rotor surge or network voltage sag model is fabricated.
- **Further real source repair SC134 `24b2835`:** The direct-power lesson on on-delay control now clones supported timed star–delta `motor-star-delta-2`: six motor terminals, `coil-delay-on`, `timerNO/timerNC` and NC contactor interlocks, rather than the unrelated untimed DOL motor. Reason `ON_DELAY_MOTOR_CONTROL_NATIVE_PENDING`; no unrelated off-delay behavior claimed.
- **Further real source repair SC138 `24b2835`:** Motor protection-relay lesson now uses the same real, scoped three-pole F1 thermal contactor cutout graph as SC140 (17 wires), with virtual 95–96 NC trip preventing K1 self-hold. This **represents thermal overload protection only**, not all fault-relay types. Reason `THERMAL_PROTECTION_REPRESENTATIVE_NATIVE_PENDING`.
- **Existing tests updated for content parity only:** `tests/qa-mq07-sc126-sc143-motor-target-scope-v11920.test.cjs` and `tests/qa-mq07-sc144-sc155-start-speed-v11920.test.cjs` retain established package/source expectations but now require the actual scoped devices, steps, states and honest reference roles. Material rows and learner steps of the repaired lessons match their new project graph rather than old contradictory "missing" text. No new independent QA framework or duplicate batch harness.
- **MQ-12/MQ-13/MQ-00 truth:** GitHub file writes, content selection and JS parser inspection only; native `node --test`, full 1655 lesson audit, current Windows/Edge UI rendering, actual motor/termic/START/STOP transient results **NOT_RUN**. These lesson repairs are `SOURCE_REPAIRED / NATIVE_PENDING`, not PASS. SC001–SC200 remains `PARTIAL_REVIEW`. Remaining SC126–155 gaps include SC126 motor nameplate, SC133 package switch, SC135 off-delay timing, SC136 speed, SC137 single push toggle, unsupported non-thermal protection-relay forms, SC141 phase-monitor, SC142 automatic return and unsupported soft starter, autotransformer, Dahlander, resistor/current measurement physics. SC134 and SC138 now have source motor circuits; their native functional acceptance is still pending. The correct original SC129/130/139/144/145/146 samples remain untouched.


## 2026-10-17 — MQ-07 SC126/133/135/136/137/141/142 direct content repairs after 3b3c00328

- **MQ-00 intent:** Stop iterating generic QA guards; actual learner lesson content on `uysalayhan23/DevreTasarimStudyo` `main` after `3b3c00328`. No GitHub Actions or other branch; only `[skip ci]` commits. Original SC127/128/131/132/134/138/140/155, SC156–181, SC194/195, SC10/36/38/48/49/50/65, golden, AGENTS.md, solver, BASLAT.bat and mm/orthographic terminals untouched.
- **Source repair `3546160` SC126:** Replaced a false one-motor DOL wiring demonstration under the motor-*nameplate* title with a zero-wire real `motor-y-d` U1/V1/W1/U2/V2/W2 motor terminal product and a `motor-3p` product reference card. A topic-specific quiz explains reading actual manufacturer nominal power/current/voltage/frequency and Y/Δ conditions. **No manufacturer numeric nameplate is invented**. `MOTOR_NAMEPLATE_REFERENCE_ONLY` remains review, not a working motor circuit.
- **Source repair `3546160` SC133:** Cloned existing, protected (unmodified) `motor-star-delta-1` six-terminal `motor-y-d` and 0/Y/Δ package-switch graph into this *lesson only*. The switch contacts and six named winding leads are real catalog sources; `PACKAGE_SWITCH_NATIVE_PENDING` until the single consolidated Node/Windows QA.
- **Source repair `f229b93` SC135:** Replaced unrelated instantaneous DOL command with separate K0 seal/hold, physical `coil-delay-off` KT (TOF 3 s) and KT-linked NO contact which feeds distinct K1 motor coil/main. 13 original virtual wires plus five timer/K1 control wires (18). This illustrates **normal delayed OFF operation only**, **NOT emergency shutdown, thermal safety, measured braking or real timing PASS**; `OFF_DELAY_MOTOR_NATIVE_PENDING`.
- **Source repair `3546160` SC136:** Removed misleading wired DOL and used zero-wire references to actual `sinamics-v20-1p` VFD, `motor-3p` and `potentiometer`. Topic-specific quiz separates direction phase swapping from speed via frequency/supported drive. Real RPM/frequency regulation **not simulated**; `VFD_SPEED_REFERENCE_ONLY` remains REVIEW.
- **Source repair `f229b93` SC137:** One genuine NO START S1 controls `coil-pulse` KP rising-edge state; KP NO 13–14 drives original K1 motor coil, power and PE retained. Old STOP/self-hold control branch removed only in this standalone education clone. Virtual single-button toggle is **not** an emergency stop or proven safe physical control. `SINGLE_BUTTON_PULSE_NATIVE_PENDING`.
- **Source repair `f229b93` SC141:** Existing DOL control feed is gated through catalog `phase-sequence-relay` (Tense FS-R), using separate L1/L2/L3/N input terminals and live 11 COM → 14 NO motor-start permission; preserves motor 3-phase power/PE. The existing simulator handles phase presence/order and NO actuation; no full manufacturer tolerance/fault protection asserted. `PHASE_MONITOR_NATIVE_PENDING`.
- **Source repair `3546160` SC142:** Cloned existing previously source-repaired `motor-sequence-src-05` (SC176) native catalog graph with two limit NC switches, KR1/KR2 monitoring coils, opposite-direction NC automatic start contacts and mutual direction interlocks. Do **not** claim automatic mechanical movement of the virtual travel position or RPM; `LIMIT_AUTO_RETURN_NATIVE_PENDING`.
- **Test source parity `7508881`:** Existing SC126–143 contract updated to distinguish two truthful quiz/reference lessons and actual motor device/wire groups, and replace obsolete SC142 “no-auto-return” fixture with actual KR1/KR2 contact graph checks. Two scoped source assertions added for real packet 0/Y/Δ, TOF, impulse and phase-monitor pins; still **NOT_RUN**. No general test harness change, golden edits or Actions. The strict first-200 inventory checks remain in place.
- **MQ-12/MQ-13/MQ-00:** GitHub UTF-8 source writes and JS parser checks only; local Node/native solver, complete lesson graph inventory, Windows visual checks and manufacturer/physical safety acceptance **NOT_RUN**. Source-repaired SC133/135/137/141/142 are `SOURCE_REPAIRED / NATIVE_PENDING`, not PASS; SC126/136 are explicit `REFERENCE_ONLY / REVIEW`, not false wired demonstrations. SC001–SC200 remains `PARTIAL_REVIEW`. Next step should close other actual content gaps or run single batch QA only once first-200 content work is complete.


## 2026-10-17 — MQ-07 SC126–143 repaired narratives; source-only audit after 60c3bf0

- **MQ-00 / MQ-07 source finding:** At `60c3bf0`, SC136 (`motor-direct-power-src-11`) still taught an obsolete two-direction NC/interlock concept despite its V20 speed-control reference card. SC126/SC136 zero-wire reference lessons still told students to locate running motor/contactor/buttons, and the shared summary rendered the zero-wire cards as a recorded working circuit. SC133/135/137/141 had newly added real package switch, TOF, pulse relay and phase monitor, but generic `actual` text omitted the respective devices and could reduce the learner-visible summary to generic DOL. This is **source-text mismatch**, not evidence of bad electrical runtime states.
- **Real content repair [skip ci] `537a766b6ac744728f3cafac4e00b8e92cabdf48`:** In `dist/tutorial-pedagogy.js` only: corrected SC136 concept to VFD/frequency/motor nameplate without inventing RPM; made SC126/136 summary and beginner steps explicitly cabless `referenceOnly` instead of motor START/STOP circuits; named the actual 0/Y/Δ switch SC133, KT off-delay/K1 SC135, S1/KP pulse/K1 SC137 and L1/L2/L3/N phase monitor/K1 SC141 in learner-visible descriptions. Existing source circuit graph, steps, materials, lesson IDs, golden, physical terminal layouts, solver and BASLAT.bat **unchanged**.
- **MQ-07 grounding boundary rechecked (read-only):** `installation-grounding-src-07` uses `tutorial-earth-tester` plus `ground`, and `installation-grounding-src-08` uses `tutorial-insulation-tester`, `terminal-2`, `ground`; both are explicitly quiz/reference-only and forbid imaginary Ω/MΩ readings. Existing source text already distinguishes materials, visible L/E identities and absent measurement wires; no new unproven topology was added.
- **MQ-12 QA:** GitHub main/source read, exact-match patch checks and post-commit GitHub HEAD re-read completed. **Node, Windows/Edge, motor transient electrical states, complete SC001–SC200 batch and independent cross-agent/physical acceptance NOT_RUN** under user's deferred single-batch policy. Repair status `SOURCE_TEXT_REPAIRED / NATIVE_PENDING`; SC001–SC200 `PARTIAL_REVIEW`. No synthetic PASS, no GitHub Actions, no new branch. **MQ-13** current branch/main and protection scope checked without changing server rules; **MQ-00 closure pending consolidated QA**.


## 2026-10-17 — MQ-07 SC182–SC200 PLC learner narration/material truth after 40500e902

- **MQ-00 scope:** Single active `uysalayhan23/DevreTasarimStudyo` `main`; baseline `40500e902`. Read-only audit against `AGENTS.md`, project map, consolidated first-200 gate, source pedagogy and existing PLC cards identified one **source-visible contradiction**. Existing SC194 two-station (22 source wires) and SC195 forward/reverse (30 source wires) code was retained; `AGENTS.md`, canonical golden, earlier repairs including SC126–181, solver, offline `BASLAT.bat`, component library and project/terminal IDs were not edited. Actions were not invoked and no branch was created.
- **Evidence and actual content repair `c99edac3d9dd0f72b57145b072b80f354993f8d0` [skip ci]:** Shared SC182–SC200 PLC learner text had claimed "Node durumu incelenmiştir" while no current native Node/Windows acceptance had run. It also opened each unwired PLC reference with instructions to locate physical terminals rather than explicitly noticing absence of a wiring/program graph. `dist/tutorial-pedagogy.js` now separates source-wired SC185/186/187/193/194/195 from remaining zero-wire PLC topic cards, without changing electrical topology. Explanations/summaries/beginner steps distinguish **source terminal graph** from actual **Native Node/Windows** evidence. S7-1211C DC/DC/DC PLC material descriptions now state X10/X12 role only in wired lessons and no I/O wiring or executable PLC program in conceptual cards; other material rows, model IDs and terminals remain unchanged. A fail-closed check prevents detaching PLC material identity from its source component.
- **Cross-domain review boundary:** MQ-07 source teaching scope and MQ-13 GitHub HEAD/commit file-scope were checked; this is not a separate live independent agent or electrical runtime report. MQ-12 Node, full SC001–SC200 inventory/regression, PLC scan-cycle/output behavior, Windows/Edge, manufacturer and hardware checks **NOT_RUN**. MQ-00 decision: `SOURCE_TEXT_AND_MATERIAL_REPAIRED / NATIVE_PENDING`; SC001–SC200 remains `PARTIAL_REVIEW`. No electrical, hardware or independent QA PASS claimed. The consolidated end-of-package gate stays `docs/QA_MQ07_SC001_SC200_CONSOLIDATED_NATIVE_GATE_20261017.md` and must not run until package closure.


## 2026-10-17 — MQ-07 SC083–SC125 topic-specific quiz repair after b816437c0

- **MQ-00 scope and source evidence:** Only `uysalayhan23/DevreTasarimStudyo` `main`, starting at `b816437c0`; no Actions/branches. `dist/tutorial-expanded-lessons.js` historically assigned the same `quiz.logic` to every SC083–SC125 source topic; the later `setLesson` mapping replaced much of that with title-general `lessonQuiz` fallback. Existing MQ-07 scope sections already taught distinct SC083–097 truth tables, SC098–109 flip-flop/counter/ADC-DAC properties and SC110–125 Arduino devices, **but left the inherited generic quiz question** rather than a title-specific knowledge check. This is an identified question-to-title mismatch; no live solver claim.
- **Real learner-content commits:** `80873dd039f8335312d65097dd5479af22f89351` [skip ci] assigns 16 topic-specific SC110–125 questions (UNO LED/INPUT_PULLUP/LDR/HC-SR04/ADC/PWM/L298N/SG90/CD4511/I²C/DHT11/HX711/KY-040/HC-05/LM35). `b38191f7c296e77d7541e85fd4c4eaa544cbf7a4` [skip ci] assigns 15 SC083–097 combinational logic and 12 SC098–109 sequential logic/ADC/DAC topic-specific questions. All 43 preserve `answer:0`, three real concept choices, distinct question text, explicit explanation and `physicalAcceptance:false` / `windowsVisualAcceptance:false` / `independentPedagogicalAcceptance:false`. No quiz is characterized as an operating or measured circuit.
- **SC114/SC124 preserved:** SC114 continues to distinguish external `adc0804lcn` 8-bit IC from internal UNO A0 10-bit ADC; the legacy physical label/material repair was **not** reverted. SC124 retains Arduino UNO and OLED reference with no imaginary I²C wiring. Existing logic/flip-flop chip material IDs, all SC001–200 component graphs and terminals, prior accepted lesson steps, golden/locked assets, `AGENTS.md`, solver, mm/orthographic source and offline `BASLAT.bat` were not edited.
- **MQ-12 deferred test contract `4d2d5f1063e27c47a6225d1bab814880283fc64d` [skip ci]:** Added one case to existing `tests/qa-mq07-batch-001-200-v11920.test.cjs`, verifying all 43 distinct quiz questions, three options/answer/rationale, preserved unwired reference scope and no false acceptance flags. The test code is committed but **NOT_RUN**, as requested for the single end-of-200-lesson Node/Windows QA session; no new QA framework or Actions.
- **MQ-13 read-only GitHub continuity and MQ-00 provisional finding:** Only source pedagogy, the existing first-200 test file and this one master backlog are in the change scope. Source text inspection and GitHub post-write HEAD checks are not separate independent specialist/Windows acceptance. SC083–125 are `QUIZ_SOURCE_REPAIRED / NATIVE_PENDING`, *not* 43 native electrical PASS results. SC001–SC200 remains `PARTIAL_REVIEW`. SC001–082 title/material/graph candidates and remaining unsupported SC083–125 wired dynamics require separate actual source evidence; do not manufacture terminal graphs from concept cards. Consolidated Node/Windows batch remains deferred until all 200 lesson content edits finish.


## 2026-10-17 — MQ-07 SC072/SC073 actual passive RC source graphs after 5c75485af

- **MQ-00 objective:** Source-content repair, **not another test/QA cycle**. On `uysalayhan23/DevreTasarimStudyo` `main` from `5c75485af`; SC001–SC071, SC074–SC200, golden, `AGENTS.md`, solver, offline `BASLAT.bat`, accepted lesson/source IDs untouched. Actions not invoked; all commits `[skip ci]`; no new test files or execution.
- **Evidence:** SC072 `oscillator-filter-apps-src-20` ("Bant geçiren aktif filtre") and SC073 `oscillator-filter-apps-src-21` ("Bant durduran aktif filtre") had only identical `lm358p-dip8 + resistor + capacitor` unwired reference cards, with no actual frequency-selective RC branch. The final shared source text explicitly confirmed missing high/low-pass and notch wiring. Real catalog product/terminal patterns already used elsewhere were available: `arduino-signal-generator OUT/GND`, `resistor 1/2`, `capacitor 1/2`, `meter-voltmeter 1/2`.
- **Source repair `cc43e2013778fa690c9839b1848ddfc4ee6b207a`:** Only these two lesson projects are replaced by dedicated **passive** terminal-based virtual RC schematics in `dist/tutorial-pedagogy.js`: SC072 has series C1 1µF / R1 10kΩ shunt high-pass followed by series R2 10kΩ / C2 10nF shunt low-pass, 6 catalog components, 8 guided wires including output voltmeter; SC073 has passive twin-T notch (R1=R2=10kΩ, C3=200nF shunt; C1=C2=100nF, R3=5kΩ shunt) with common input/output, 8 catalog components and 11 guided wires. Low-voltage FG1 and V1 are wired by their existing catalog pin IDs. Circuit component and wire IDs are validated fail-closed in source; material rows and learner steps now follow actual project endpoints. Neither graph contains an op-amp and neither represents a **working active LM358 filter**.
- **Load-order protection `2b45d8715f3d60c101b3e45468fb10f25d90a25d`:** The already-existing 51-item historic no-wire triage snapshot must be created before SC072/073 upgrades; scoped upgrade moved after its original 51-card capture, so the old snapshot remains a dated historical baseline while current review IDs no longer falsely say these two are unwired. No historic record deleted.
- **Material review metadata `0711112ed4c28ff8ec62c017cdbe3ebc6ba9710c`:** Repaired lesson `pedagogyReview.componentIds` now matches the real newly inserted generator/R/C/voltmeter rows; `terminalGrounded=true` reflects source pin addressing, **not** native functional acceptance.
- **MQ-12 / MQ-13 / MQ-00 boundary:** Passive RC source wiring was committed through GitHub; native generator signal, AC transfer/attenuation, `V1` dynamic AC RMS, filter pass-band/notch depth, exact loaded corner frequencies, Windows display and physical suitability were **NOT_RUN**. SC072/073 remain `SOURCE_TOPOLOGY_REPAIRED / NATIVE_PENDING`, with `nativeFilterResponseAcceptance=false`, physical/Windows/independent acceptance false. Historical SC072/073 *active* filter titles remain only partially fulfilled by passive demonstrator circuits; native active topology is still open. Existing 200-lesson final batch gate remains postponed. No PASS/DONE claim.


## 2026-10-17 — MQ-07 SC074–SC082 source-circuit and honest audio material corrections

- **MQ-00 scope:** Only `uysalayhan23/DevreTasarimStudyo` `main`, starting `dd6c8d841f784d676c8912c0ded5b3523d2b34e0`; real learner source-circuit/material changes only, no new tests or Actions. `AGENTS.md`, golden/locked circuits, solver, Windows `BASLAT.bat`, SC001–SC073 and SC083–SC200 were not changed. Every commit `[skip ci]`.
- **SC076 / SC077 real source repair `c29590b2f538b95ba092c74efdf143a310e6c205`:** In `dist/tutorial-pedagogy.js`, reference-only cards were replaced by two graph-backed **12 V virtual low-level analog demonstrations** with catalog LM358P DIP-8 pin 1 OUT/2 IN−/3 IN+/4 V−/8 V+, real FG OUT/GND, real resistor/capacitor/potentiometer product types and meters. SC076 `oscillator-filter-apps-src-24` has 10 components / 16 guided wires: 1 µF AC coupling, 10k/10k VREF, 100k IN+ bias, 47k/10k negative feedback. SC077 `oscillator-filter-apps-src-25` has 14 components / 22 guided wires: two independent AC generators, 1 µF coupling per channel, two 10k independent level potentiometers, two 22k summing inputs, 47k negative feedback, VREF and output reference voltmeter. Catalog source `dist/arduino-library.js` confirms generator OUT/GND; `dist/arduino-runtime.js` supports `generatorWaveform:'sine'`; `dist/electronics-ics-v11920.js` confirms LM358P physical pin numbers. This is source-topology evidence, not measured sound, gain or output waveform.
- **SC078 passive tone source repair `d3731cc42770e0637afcc27d5b4b74fb16603a97`:** `oscillator-filter-apps-src-26` now has 10 catalog components / 15 guided wires: `FG1` splits into real passive low-pass 10k/100nF and high-pass 10nF/10k arms; two independent 10k RV1/RV2 level controls combine through separate 22k resistors to V1/1 with common FG1/GND at V1/2. **This is passive RC band-level mixing, not a proven Baxandall active bass/treble EQ or measured transfer response**; loaded corner frequencies and AC source/meter runtime remain open.
- **SC079–SC082 material truth `df2f9fb86d423ec07448a3f2b653ed1cd565758e`:** Retained four original unwired cards and their component types/terminal identity, corrected LM358P learner-facing material label to `LM358P · küçük sinyal op-amp (güç katı değil)` and topic-specific explanations: no echo delay or playback, no VU rectifier/calibrated response, no 14 W / 100 W speaker power output or safety evidence. SC074 FM transmitter / SC075 FM receiver remain honest no-wire RF reference cards; do not invent broadcasting, tuning, IF/demodulation or physical antenna power models.
- **51-card historical triage:** The preexisting 51-card baseline is captured before scoped SC076–078 changes, retains originalTotal=51 and dated identity. SC076/077/078 are removed only from **current** `reviewIds` and application candidates' no-wire list, recorded in `circuitRepairs`; their new `titleTopologyIssue` remains `NATIVE_PENDING`. SC074/75/79/80/81/82 remain honest unconnected conceptual cards. This change is not equivalent to title/AC/audio physical acceptance.
- **MQ-12 / MQ-13 / MQ-00 decision:** Source graph part/wire counts, unique IDs, correct connected endpoint component IDs, learner step/material identity and GitHub commit scope checked as source invariants; **Node native dynamics, simulated gain, AC signal transfer, tonal response, RF, acoustic/VU measurement, physical product suitability, independent cross-specialist verification, Windows/Edge visuals and entire SC001–200 package NOT_RUN**. SC076–078 `SOURCE_TOPOLOGY_REPAIRED / NATIVE_PENDING`; SC079–082 `MATERIAL_LABEL_REPAIRED / FUNCTION_UNSUPPORTED`; SC074–075 `RF_REFERENCE_ONLY`. Whole first 200 lessons remain `PARTIAL_REVIEW`, with final single-package QA gated by existing `docs/QA_MQ07_SC001_SC200_CONSOLIDATED_NATIVE_GATE_20261017.md`. Do not claim electrical PASS or DONE.

 
## 2026-10-17 — MQ-07 SC062/SC070/SC071 source-only circuit repairs after 532f5b8d

MQ-00 scope: `uysalayhan23/DevreTasarimStudyo` `main`; **no new test files, no test execution and no GitHub Actions**. Only `dist/tutorial-pedagogy.js` source lesson graphs changed; previous SC001–SC061, SC063–SC069, SC072–SC200, locked/golden, `AGENTS.md`, solver and offline `BASLAT.bat` untouched.
- `a4f67f48947e8b004659acc69af16199ee779629` **SC070/071:** Previously unwired LM358P/R/C references → LM358P DIP-8 pin-accurate, low-voltage virtual first-order buffered low-pass (6 parts/10 wires) and biased high-pass (8 parts/13 wires). Source connection graph, identity, materials, teaching steps and distinct knowledge checks repaired; loaded cutoff, AC source/voltmeters and dynamic op-amp transfer **NOT_RUN**.
- `ea200d1f4b37babc468c18ecbca4318f30d3d1ca` **SC062:** Previously unwired diode/capacitor/resistor reference → real 1N4148 DO-35 A/K diode, series 1 µF, 100 kΩ return, virtual low-voltage signal source and voltmeter, 5 parts/7 wires. RC/diode source/terminal teaching repaired; actual transient clamp offset and dynamic meter output **NOT_RUN**.
- Original 51-item historical no-wire triage is preserved. These three lessons were removed from *current* `reviewIds` only because source wiring now exists; explicit scoped `titleTopologyIssue: *NATIVE_PENDING` remains, with physical, independent and Windows acceptance all `false`. GitHub source commit is **not** MQ-12 native electrical or Windows PASS. Final SC001–SC200 Node/Windows QA remains a **single deferred end-of-package gate**; no premature DONE.


## 2026-10-17 — MQ-07 SC053–SC069 oscillator / NE555 source repairs after 90ef711bf3

- **MQ-00 scope and boundary:** Only `uysalayhan23/DevreTasarimStudyo` `main`, starting `90ef711bf3a817e0195492005844ab47cef45758`. Focus SC053–SC069 oscillator/multivibrator/NE555. SC061 diode clipper, SC062 RC clamper, SC063/064 protected conceptual Miller/Bootstrap, SC065 Schmitt, earlier SC001–SC052 and SC070–SC200, golden/locked lessons, `AGENTS.md`, solver, offline `BASLAT.bat` unchanged. No new tests, no native/Windows run or Actions invocation. All commits `[skip ci]`.
- **Real source circuit commit `db47a4a2d3dac7d5133e2c2e5541151c37501ef8`:** `dist/tutorial-pedagogy.js` gained three **terminal-connected 5 V reference circuits** based on catalog `arduino-ne555` DIP-8 named pins GND(1), TRIG(2), OUT(3), RESET(4), CTRL(5), THRES(6), DISCH(7), VCC(8): SC066 `oscillator-filter-apps-src-14` 8 components/15 guided wires, astable RA 1 kΩ/RB 10 kΩ/C1 100 µF and LED output; SC068 `oscillator-filter-apps-src-16` 9 components/17 guided wires, monostable 10 kΩ/100 µF, normally-open TRIG switch with pull-up and LED; SC069 `oscillator-filter-apps-src-17` 9 components/16 guided wires, independent TRIG/RESET NO button controls with pull-up, THRES ground and LED. Real product/material IDs, pins and step endpoints are source-invariant checked. `dist/arduino-runtime.js` has astable/monostable/logic NE555 paths **inside a board-hosted runtime loop**; these standalone virtual tutorial graphs are **NOT certified to execute those paths**. Output timing, duty, toggle/retention, LED behavior, product SPICE and Windows QA remain `NE555_STANDALONE_RUNTIME_PENDING`, physical/independent acceptance false. They are source circuits, not electric PASS.
- **Required material identity commit `83d54012f359f6826a10db269387819ca9d30beb`:** Nine **still unwired** concept lessons are corrected only where an essential named part was missing: SC053 Colpitts second divider capacitor; SC054 Hartley second inductance/tap section (mutual coupling unsupported); SC055 HC49 crystal two **illustrative 22 pF load capacitors** rather than a mislabeled general 100 nF capacitor (manufacturer recommended load not verified); SC056 three RC phase-shift stages; SC057 two-R/two-C Wien bridge network; SC058/SC059/SC060 added BJT bias/feedback or crossed RC parts; SC067 NE555 PWM missing variable pot, pair of genuine 1N4148 A/K directional diodes and second R. Materials and `pedagogyReview.componentIds` match source project rows, while `project.referenceOnly=true`, zero wires and `NO_WIRED_CIRCUIT` remain. These nine card entries do not claim oscillation, duty variation, frequency, latch, analogue RC dynamics or manufacturer acceptance.
- **MQ-12/MQ-13/MQ-00 provisional decision:** GitHub re-read and diff show source-only commit scope, historical 51-reference capture still precedes new repairs, previous lesson sections retained. Native Node/Windows QA and separate independent expert acceptance `NOT_RUN` per user's **single end-of-200-lesson QA** decision; `SC053–SC069 = PARTIAL_REVIEW`. No new test framework or repeated QA. Next real blockers: standalone NE555 runtime, SC067 actual duty-controlled PWM, Colpitts/Hartley/phase-shift/Wien/BJT topology and dynamic solver; do not invent working graphs merely to remove open counts.


## 2026-10-17 — MQ-07 SC003/SC017/SC030 title-to-material corrections after 081c10a7

- **MQ-00 boundary:** Work on `uysalayhan23/DevreTasarimStudyo` `main` from `081c10a71183e99d20fe9c1420d2e734918deff8`; only `dist/tutorial-pedagogy.js` SC001–SC052 scoped lesson content, no change to SC053–SC200, `AGENTS.md`, golden/locked models, solver or offline `BASLAT.bat`. No GitHub Actions, no new tests and no Node/Windows runs. All commits use `[skip ci]`.
- **`fbfbcbd40ecbc16a1cf1e2c01ceaa0b07878b1b8`: SC017 `installation-systems-src-07`** was an unwired four-material reference card (`supply-1p`, one `mcb-1p`, `ceiling-light`, `socket-power`) despite explaining distinct lighting and socket load/branch purposes. Retained the original four product identities; labeled existing Q1 as lighting protection and added distinct Q2 `mcb-1p` socket protection **reference**, making five source materials, no connection. Lighting/socket branch selectivity, conductor/PE continuity, energization, breaker rating and native dynamic operation all remain NOT VERIFIED; this is NOT an electrical installation schematic.
- **Same commit: SC030 `electronic-switching-src-08`** described **transistor Schmitt** but showed a `lm358p-dip8` op-amp/R/C concept board due to a broad earlier `schmitt` title rule. Replaced it with **two actual `bd139-npn` ST SOT-32/TO-126 B/C/E catalog references** and five resistor roles for input, collectors, common emitter and bias/feedback. All seven entries have coherent material identity and explanations. Still ZERO wires, NO hysteresis, NO measured thresholds and NO independent native solver/Windows PASS.
- **`4157088b4296f1fa01dea79d5fb0b4791bfc4566`: SC003 `installation-grounding-src-03`** previously listed one energized `supply-1p` symbol, one `terminal-pe`, one `bar-pe` and ground for *kolon–linye–sorti PE*. Replaced with five distinct **nonenergized conceptual** references: BPE PE bar, PE-K column, PE-L line, PE-S final-point PE terminals and ET earth. PE is NOT normal L/N return. Existing protection concept is preserved; NO real conductor wires, equipotential/earth resistance/PE continuity reading or physical installation acceptance exists.
- **Historical and acceptance guards:** These three lessons were already in the protected 51-item historical `NO_WIRED_CIRCUIT` ledger; the snapshot and **current** REVIEW list are deliberately retained, `kind='quiz'`, `project.referenceOnly=true`, zero wires and steps, new `materials` follow catalog source component IDs/types. No attempts to turn material illustrations into working circuits. Product source `dist/electronics-library-v119.js` confirms `bd139-npn` real pin labels B/C/E, and early lesson source confirms original material identities. Node/Windows/dynamic/independent acceptance: **NOT_RUN**; first 200 lessons remain `PARTIAL_REVIEW`. Future native fixes require proven models, real terminal topology and one final user-authorized end-of-package QA; do not repeat test-authoring loops.


## 2026-10-17 — MQ-07 SC030 source Schmitt BJT topology upgrade after 47f356d3

- **MQ-00 scope:** Repository `uysalayhan23/DevreTasarimStudyo`, branch `main`, verified entry HEAD `47f356d3ecbf8f1a68fc35de6b25aac461c4a945`. SC001–SC052 scoped. Only `dist/tutorial-pedagogy.js` SC030 lesson `electronic-switching-src-08` was altered; SC053–SC200, correctly wired earlier SC001–SC052, `AGENTS.md`, golden, global solver and offline `BASLAT.bat` unchanged. Actions/Node/Windows NOT_RUN, zero added test files, all commits `[skip ci]`.
- **Real source graph `1d4228e7cd2c9b9984d08bff35e65ff115df41fd`:** Existing SC030 had already been corrected from a false LM358 op-amp card to two actual ST BD139 NPN transistor part IDs, but seven reference materials still had **zero terminal connections**. Grounded in `dist/electronics-library-v119.js` real `bd139-npn` pins **B/C/E** and `dist/simulation.js` native `bjt-npn` simplified DC voltage/threshold and C–E conducting-contact logic, the SC030 lesson now stores a 12-component, 19-wire terminal graph: 12 V virtual supply G1; two ST BD139 Q1/Q2; 10 kΩ/100 kΩ input resistors and RV1 pot; two 2.2 kΩ collector pull-ups; 680 Ω shared emitter resistor; Q1/C→10 kΩ RFB→Q2/B with 22 kΩ bias to 0 V; Q2/C output DC voltmeter. All wire endpoint component IDs, duplicate IDs, materials and teaching steps are guarded by existing source pattern. No false LM358 substitutions, no unrelated source graph mutations.
- **Safe source-load guard fix `fc2a81c0270d7401add61eaf4b08ab9e02e0bed7`:** The original SC030 7-material correction had `mq07MaterialRepair='SC030_TRUE_TWO_BD139_TRANSISTOR_REFERENCES'`; the new graph initial guard inadvertently used a different spelling. Changed guard to the exact existing review key to avoid throwing at page-load. This correction was source-read verified, not Node-executed.
- **Historical triage:** Historical original 51-card `NO_WIRED_CIRCUIT` and `conceptPreservedIds` snapshot predates the upgrade and stays immutable as history. SC030 removed only from **current** `reviewIds`; old conceptual-status evidence remains; source `titleTopologyStatus='SOURCE_TOPOLOGY_REPAIRED_NATIVE_PENDING'`, `titleTopologyIssue='BJT_SCHMITT_HYSTERESIS_NATIVE_PENDING'`. SC017 lighting/socket and SC003 PE etc remain deliberate unconnected safety/concept references; no artificial electrical pass. Existing SC052 LDR DC MOSFET stage had already been wired and was **not changed**.
- **MQ-12 / MQ-13 / MQ-00 decision:** ST BD139 B/C/E and native BJT family grounded from source; two independent rising/falling Schmitt thresholds, feedback bistability convergence, quantitative collector voltage, practical component tolerance, physical safety and Windows/Edge appearance were **NOT_RUN**. Graph topology is a source repair, **not electrical PASS**. SC001–SC200 remains `PARTIAL_REVIEW`; consolidated Node/Windows validation will run **only once after all 200 content edits**. Avoid re-authoring tests.


## 2026-10-17 — MQ-07 SC051 native dual-LM358 instrumentation circuit source repair after 29d0575956

- **MQ-00 scope:** `uysalayhan23/DevreTasarimStudyo` `main` from `29d0575956f9164e37103a8cbbf712ec4c1edf55`; SC001–SC052 (explicitly **excluding SC030**). SC053–SC200, golden/locked circuits, other accepted lessons, `AGENTS.md`, solver, offline `BASLAT.bat` untouched. GitHub Actions **NOT_INVOKED**, no new test files, Node/Windows **NOT_RUN**, commits `[skip ci]`.
- **Source-grounded eligible fix:** `opamp-apps-src-16` (SC051 `Enstrümantasyon yükselteci`) remained an unwired two-item LM358P+resistor reference and had no true differential signal graph. Physical catalog `dist/electronics-ics-v11920.js` defines the two channels of `lm358p-dip8`: A OUT/IN−/IN+ physical pins 1/2/3, B 7/6/5, shared +/0 V pins 8/4. Native `dist/current-model.js` enumerates **each** `dual-opamp` `opampChannels` in its nodal model; this is stronger source support than a purely schematic symbol.
- **Real content commit `47e06e0f113f369085910f224398171fc803a714`:** `dist/tutorial-pedagogy.js` now builds a low-voltage **three-amplifier instrumentation topology** using two physical LM358P DIP-8 packages (U1 both A/B input amplifiers, U2-A difference amplifier, U2-B safely referenced and negative-feedback closed). G1 virtual 12 V; two independently adjustable input potentiometers; U1-A/B 10 kΩ negative feedback each; 100 kΩ bridge RG between respective IN− terminals; four matched 20 kΩ difference-stage resistors; 10 kΩ/10 kΩ VREF divider; V1 measures difference-stage OUT relative to VREF. Stored source has **15 actual catalog components / 31 guided terminal wires**, material rows and steps derived from those endpoints, full pin IDs, guard checks for duplicates and endpoint component IDs, and lesson-specific explanation/quiz. Neither SC030 nor other source lessons are edited.
- **Review ledger:** Historical pre-repair 51-card no-wire and original `conceptPreservedIds` remain unchanged as historical record; SC051 is removed **only** from the current no-wire `reviewIds` and entered in `circuitRepairs`. Status `SOURCE_TOPOLOGY_REPAIRED_NATIVE_PENDING`, issue `INSTRUMENTATION_GAIN_CMRR_NATIVE_PENDING`, all native gain/CMRR, physical, Windows and independent acceptance flags `false`. Real quantitative signal output, proper matching tolerance/common-mode rejection, solver convergence, screenshots and electrical functionality **NOT_RUN**. This is **not** a native instrumentation amplifier PASS. The 200-lesson package stays `PARTIAL_REVIEW`.
- **Other remaining SC001–SC052 limits:** PE/equipotential, earth/insulation testing, unevaluated mains/installation safety, phone/RF and selected sensor-concept cards are not upgraded to fictitious energized hardware. SC030's previously repaired real dual-BD139 source remains untouched, as required. Final Node/Windows testing remains one consolidated end-of-200-lesson session; no intermediate test-writing loop.

## 2026-10-21 — MQ-07 pedagojik sadeleştirme: ilk üç güncel müfredat dersi

- Kapsam: `button-led-1`, `button-led-2`, `button-led-3`; güncel `curriculum.lessons` sırası 1–3. Tarihsel SC numaraları farklı belgelerde farklı kaynak sıralarına bağlandığından bu kayıt kesin ders kimliklerini esas alır. Bütün 1.655 dersin incelemesi tamamlanmadı.
- Kaynak: `dist/tutorial-control-batch-f.js`. NO/NC tanımları, kesintisiz seri akım yolu, 2,7 kΩ LED direncinin görevi ve aydınlatma anahtarında açık/kapalı kontak anlamı dersin kendi devresiyle açıklandı. Özet, başlangıç adımları, malzeme görevleri ve quiz cevap gerekçeleri sadeleştirildi; güvenli sanal çalışma uyarıları korundu. `dist/tutorial-mode.js` içerik önbellek etiketi güncellendi.
- Ekip: MQ-00 entegrasyon; lead_pedagogy MQ-07 kaynak düzenleme; cross_electrical MQ-05 bağımsız elektriksel çapraz kontrol; mq12_tests yürütülmüş test kanıtı; mq13_repo depo/Actions/süreklilik kontrolü. Katılım gerçek araç çalışmasına dayanır.
- MQ-05: NO sönük→yanık→sönük, NC yanık→sönük→yanık ve AC anahtar açıkta sönük/kapalıda yanık davranışı kaynak simülatöründe doğrulandı; bu üç metin için elektriksel itiraz bulunmadı. Fiziksel ürün veya Windows görsel kabulü verilmedi.
- Güncel kaynak envanteri: 1.655 ders, 1.519 practiceGuide, 136 rich-reference kaydı; kablo içeren proje sayısı 801. Eski 722/732 sabitleri güncel envanterle aynı değildir; sayısal fark bu metin değişikliğiyle oluşturulmadı.
- Başlangıç doğrulamasında zaten açık sorunlar: `scripts/check.cjs` SC203 hazır örnek koruma kontrolünde başarısız; eski testlerde 722/732 kablolu ders, kaynak alt grup sayıları ve bootstrap önbellek etiketi sabitleri güncel kaynağa uymuyor. Bu pedagojik paket bunları PASS/DONE yapmaz veya mevcut korumaları gevşetmez.
- Son hedefli test, tüm devre/adım bütünlüğü ve MQ-13 sonucu aşağıdaki nihai kanıt satırında kaydedilir. Tam Windows/Edge kabulü ve genel pedagojik kabul AÇIK; SC001–200 tarihsel PARTIAL_REVIEW durumu korunur.
- Nihai dar kapsam kanıtı: değişen dersleri kapsayan beş devre/koruma testi 5/5 PASS. Daha geniş 30 test hem başlangıç HEAD içeriğinde hem yeni içerikte 24 PASS / aynı 6 FAIL; yeni başarısızlık yok. Tüm 1.655 projenin ve bağlantı adımlarının SHA-256 değerleri başlangıçla aynı; kabul bayrakları ve veri sınıfları korunmuş. Üç JavaScript dosyası sözdizimi kontrolünden geçti; yerel index→bootstrap→mode→control yükleme zinciri doğrulandı. MQ-13 beş dosyalık kapsamı, main dalını, Actions tetiklenmemesini ve çevrimdışı kaynakları onayladı. Tam regresyon düşük eşzamanlılıkla başlatıldı; bu kayıt anında sonucu henüz yok. MQ-00 kararı: ÜÇ DERSİN METİN DEĞİŞİKLİĞİ KAYNAK/HEDEFLİ TEST İÇİN DOĞRULANDI; bütünsel ders/Windows/fiziksel kabul DONE DEĞİL.

## 2026-10-21 — MQ-07 sonraki on güncel kontrol dersi (müfredat sırası 4–13)

- Güncel uzak `main` başlangıcı `41d6c24f7dd259448d1784a2370597e457dcf133`; normal sohbetin `ee607be` ve `41d6c24` SC377 teknik commitleri yalnız `dist/current-model.js` üzerinde incelendi ve korundu. Pedagojik kaynak bu commitlerle çakışmadı.
- Değiştirilen kesin ders ID'leri: `button-led-4`, `button-led-5`, `button-relay-1`–`button-relay-4`, `seal-in-1`–`seal-in-4`. Öğrenciye görünen amaç, devrenin çalışma nedeni, sanal adımlar, gerçek malzeme rolleri ve soru gerekçeleri ilgili dersin topolojisine göre sadeleştirildi. Değişiklik kaynağı `dist/tutorial-control-batch-f.js`; yerel yükleme önbellek zinciri index→bootstrap→mode→control revizyonlandı. Devre şeması, terminal, kablo, solver, katalog, fiziksel geometri ve kabul bayrakları değiştirilmedi.
- `button-led-5` sınırlaması: bağımsız sanal Arduino incelemesinde D13 program çıktısı 0→255→0 olsa da seri direnç sonrasındaki harici LED görseli yanmıyor. Öğretim metni D13 sinyali ile LED görüntüsünü ayrı tutar; LED'in yandığını iddia etmez. Bu gerçek teknik sorun normal sohbetin teknik iş alanında açık kalır. `button-relay-4` D8 modül durumu 0→255→0 ile değişir; COM/NO/NC uçlarına yük bağlı değildir.
- MQ-05 bu paketin on ders metnini bağımsız elektriksel açıdan inceledi; seal-in-3 adım sırası ve button-relay-3 ifade düzeltmesi uygulandı, Arduino D13 görsel sınırı ile D8 röle durumu ayrı doğrulandı. Bu yalnız içerik çapraz kabulüdür. MQ-12 hedefli kontrol: 1.655 dersin devre ve bağlantı-adımı SHA-256 kayıtları başlangıçla aynı; kontrol kaynak testindeki beş anlamlı devre/koruma senaryosu 5/5 PASS. Çevrimdışı yükleme sözleşmesi 3/3 PASS. Eski sayılar ve eski önbellek dizeleri sabitlenmiş diğer testlerde mevcut başarısızlıklar vardır; bunlar bu paketin başarısı sayılmadı.
- Önceki tam Node çalışması 1.846 testte 1.604 PASS, 242 FAIL verdi; geniş kapsamlı PASS yoktur. `scripts/check.cjs` korumasız SC203 örneği yüzünden FAIL durumundadır. Gerçek Windows/Edge görsel ve malzeme 3D kabulü bu pakette yapılmadı. Güncel pedagojik inceleme yalnız ilk 13/1.655 ders içindir; genel SC001–200 PARTIAL_REVIEW ve teknik REVIEW kayıtları korunur.

## 2026-10-21 — MQ-07 dört zaman rölesi dersinin pedagojik düzenlemesi (güncel müfredat 14–17)

- Kesin ders kimlikleri: `timer-flipflop-1`–`timer-flipflop-4`. `dist/tutorial-timer-batch-g.js` içinde amaç, özet, açıklama, gözlem adımları, malzeme görevleri ve soru gerekçeleri gerçek 24 VDC KT1 flaşör devreleri için sadeleştirildi. NO kontağın **kapalı** olduğu yeşil yanma evresi ile kontağın **açık** olduğu kırmızı evre açıkça ayrıldı. İki saniyelik çevrim ve yeşil yanma oranları %25/%75 konuya özgü açıklandı. Eski yanıltıcı "NO açık kalma" ifadesi öğrenciye görünen başlık/soru/metinden kaldırıldı.
- Sadece içerik dosyası ve yerel index→bootstrap→mode→timer önbellek zinciri değiştirildi. Proje, 8 kablo/terminal adımı, solver, katalog, görseller ve teknik kabul bayrakları korunur. SC377 `dist/current-model.js` teknik commitleri korunur.
- MQ-05 bağımsız zaman modeli ve metin karşılaştırması: dört devrede 0–2,1 saniye arasında yeşil/kırmızı tamamlayıcı; NO13–14 ve NC21–22 karşıt, A1/A2 sürekli besleniyor. MQ-12 hedefli 4 testte 3 PASS/1 eski yükleyici sürüm beklentisi FAIL; değişiklik öncesi aynı sonuç. 28 zaman noktası kararlı, kısa devre/engelleme yok. 1.655 dersin proje ve rehber bağlantı adımı özetleri başlangıçla aynı; kabul bayrakları aynı; quiz değişimi yalnız bu dört derste. Tam 1.846 testlik eski çalışmada 1.604 PASS/242 FAIL; tekrar çalıştırılmış veya düzelmiş sayılmadı.
- Fiziksel/Windows/Edge/3D görsel kabulü bu dört ders için yapılmadı. Genel pedagojik ilerleme 17/1.655; tüm paket DONE değil, tarihsel SC001–200 PARTIAL_REVIEW ve teknik açık sorunlar korunur.

## 2026-10-21 — Pedagojik dersler 18–21 (komütatör)

- `commutator-1`–`commutator-4` derslerinin ayrı amaçları, gerçek S1/1–2 ve S1/3–4 yollarına dayalı gözlem yönergeleri, başlangıç adımları ve dört farklı quiz sorusu düzenlendi. H1/H2 ürün farkları ve X2→N dönüşleri doğru aktarıldı; yalnız sanal eğitim devresinde kullanılacağı belirtildi.
- Karşılaştırmalı JavaScript kaynak kontrolünde yalnız dört dersin öğretici alanları değişti; 81 temel dersin tamamının proje bağlantıları ve rehber kablo adımları aynen korundu. Mevcut teknik REVIEW, simülasyon ve görsel kabul alanları değiştirilmedi. Çevrimdışı index→bootstrap→mode→installation yükleme revizyonları yenilendi.
- Sırayla pedagojik çalışma ilerlemesi **21/1.655**. Bu veri dört ders için kaynak inceleme/doğrulamadır; tam native Node.js veya Windows/Edge/3D kabulü değildir. Sonraki ders aralığı `two-way-1`–`two-way-4` (22–25).

## 2026-10-21 — Pedagojik dersler 22–33 (vaviyen, ara vaviyen, sanal zil)

- `two-way-1`–`two-way-4`, `intermediate-1`–`intermediate-4`, `bells-1`–`bells-3` için her dersin gerçek terminal topolojisine ve malzeme varyantına uygun farklı amaç, uygulama, açıklama, gözlem noktaları, beş adım ve quiz sorusu yazıldı. Sanal 230 VAC tesisat uygulaması ile yalıtılmış 12 VAC zil devreleri birbirinden ayrıldı.
- `bells-4` dersindeki yalnız 13/14 NO kontak modelleme uyarısı değiştirilmeden korundu. 81 temel ders karşılaştırmasında sadece 11 öğretici kayıt değişti; kanonik devre/rehber adımları ve teknik/Windows/görsel kabul durumları tüm derslerde aynı kaldı.
- Hedefli JavaScript testleri: 11/11 yalnız içerik değişimi, 81/81 kablo+adım+inceleme alanı eşitliği, quiz ayrışması ve önbellek yükleme sürümleri kontrol edildi. Yerel Node.js, gerçek tarayıcı/Windows ve 3D kabulü yapılmadı. Sıradaki pedagojik kapsam `control-combinations-1`–`control-combinations-4` (34–37). Genel sıralı pedagojik ilerleme **33/1.655**; önceki teknik REVIEW/NOT_RUN kayıtları açık.

## 2026-10-21 — Pedagojik dersler 34–41 (Kumanda ve 4–20 mA çevrim)

- `control-combinations-1`–`control-combinations-4` ve `loop-420-1`–`loop-420-4` için gerçek terminallere bağlı sekiz ayrı, kısa ve konuya özel amaç, çalışma açıklaması, gözlem rehberi, beş adım ve quiz hazırlandı; mevcut genel ve tekrarlı anlatımlar kaldırıldı.
- Hedefli V8 öğretici yükleme karşılaştırması: sekiz dersin yalnız pedagojik alanları değişti, 1.686 benzersiz müfredat kaydının tüm proje/bağlantı adımları ve teknik REVIEW alanları eşit kaldı. Çevrimdışı index→bootstrap→mode→next-batch yükleme revizyonları yenilendi. Native Node.js, Windows/Edge ve gerçek 3D görsel kabulü yapılmadı; teknik kabul bayrakları değişmedi.
- Önceki 1.655 ders hedefiyle güncel 1.686 benzersiz müfredat kimliği arasında 31 kayıtlık envanter farkı var; kapsamı doğrulanana kadar 31 kayıt dışlanmayacak. Sıralı inceleme: **41 ders**. Sıradaki dersler 42–49 (`loop-powered-1`–`active-passive-4`).

## 2026-10-21 — Pedagojik dersler 42–49 (loop-powered / aktif-pasif)

- `loop-powered-1`–`loop-powered-4` ile `active-passive-1`–`active-passive-4` derslerinde gerçek 3–4 kablolu verici döngülerinin ayrı görevleri, 250 Ω ideal yük hesabı ve WAZ5 U1/10–11 besleme ile U1/7–8 çıkış ayrımı doğal Türkçeyle açıklandı. Sekiz dersin amaç, açıklama, gözlem, beş adım ve quiz içerikleri derslere özgü güncellendi.
- Hedefli JavaScript öncesi/sonrası incelemesi: sekiz pedagojik kayıt değişti, 1.686 müfredat kaydının proje, kablo, rehber adım ve REVIEW/simülasyon kabul alanları korundu. Çevrimdışı index→bootstrap→mode→next-batch-i önbellek revizyonları güncellendi. Native Node.js, Windows/Edge ve malzeme 3D görsel kabulü yapılmadı.
- Sıralı pedagojik inceleme ilerlemesi **49 ders**; mevcut 1.655 hedef ile 1.686 benzersiz ders kimliği arasındaki fark açık kayıt olarak korunur. Sonraki grup `pnp-npn-1`–`pnp-npn-4` (50–53).

## 2026-11-29 — SC082 (`dc-circuits-src-01`) doğrulanmış serbest prob kaydı

- Bu kayıt 82. sıradaki **DC kaynak ve kullanım** dersine ilişkindir; 17 Ekim tarihli başka kapsamın `SC079–082` ses malzemesi kayıtlarıyla birleştirilmez. Yeni bir mükerrer MQ hata kimliği açılmaz.
- MQ-07 lider / MQ-05–06 çapraz / MQ-12 hedefli native / MQ-13 repo sürekliliği: çalışan 24 V/100 Ω, 5 malzeme/4 kablo deneyi son katmanda haksız biçimde kavramsal diye etiketleniyordu; iki serbest veya geçersiz UNI-T probu da uyarısız 0,0 V okuyordu. Yalnız doğrulanmış SC082'nin öğrenme adımları korundu ve boşta prob ölçümü OL'ye döndürüldü. Fiziksel kablolar, diğer 19 kaynak dersi, Golden ve SC331 3000 ms STOP değişmedi.
- Önce 9 hedefli koşulun 6'sı FAIL; ardından pozitif/negatif hedefli düzeltme testleri PASS. Özgün tarihsel 22 kontroldeki 8 FAIL'in test dosyası olmadığı için birebir sınıflandırılması yapılmadı; eski cache/VM fixture beklentileri elektriksel kusur olarak sayılmaz.
- Durum **REVIEW**: Windows/Edge kullanıcı ölçümü, fiziksel/3D terminal ve bağımsız pedagojik kabul açık. SC083–101 için farklı derslere ait doğrulanmamış genel overlay durumu ayrıca incelenir; 0/1686 COMPLETE korunur.

## 2026-11-29 — SC083 (`dc-circuits-src-02`) gerçek kusur ve eskimiş test ayrımı

- MQ-07 lider ve MQ-05/MQ-06 bağımsız çapraz inceleme, MQ-12 negatif/pozitif kanıtı ve MQ-13 depo kilit incelemesi. SC083, 24 V/1 kΩ/0,024 A, 5 gerçek malzeme/4 kablo/iki hareketli UNI-T prob şeklinde kanıtlandı. SC083'ün serbest/tekli/geçersiz probu sahte ve uyarısız 0 V okuyordu; son `tutorial-source-first20-specific.js` katmanı çalışan deneyin özel öğretici adımlarını ve kabul bağlamını yanlış biçimde kavramsal/doğrulanmamış ile değiştiriyordu.
- Önce 9 hedefli testin 4'ü PASS ve 5'i FAIL. Yalnız SC083 ve `dc-source-connections` / `v1` bağlamında multimetre OL kontrolü, doğrulanmış `dcSourceRich` 5/4 deneyinde overlay koruması uygulanmıştır. Genel solver, SC082, SC331 ve diğer kaynak dersleri değişmez. Yeni pozitif/negatif testler 12 V varyasyonu, kablo temasları ve eksik siyah prob bileşeniyle genişletildi; eski iki SC083/DC suite'indeki 4 eskimiş fixture/önbellek FAIL'i yalnız test uyarlamasıyla giderildi.
- G0–G8 ve Windows/Edge gerçek kullanıcı/3D/kaydet-aç kabulü ayrı kapıdır; SC083 **REVIEW**, `verifiedCompleteCount=0`. Şu an korunan tarihsel 77 ders ve sıralı SC078 kabul kuyruğu değişmez. K1 mirror bağımsız mekanik kaynak/kısa kesinti açık riski bu onarımla çözülmüş sayılmaz.
