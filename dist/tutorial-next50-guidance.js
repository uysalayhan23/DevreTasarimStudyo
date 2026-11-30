/* SC122–171: non-destructive individual lesson guidance; no topology edits. */
(function(root){'use strict';const L=root.DTSTutorialLessons;if(!L||L._next50Guidance)return;
const ids=["installation-systems-src-11","installation-systems-src-12","electronic-switching-src-01","electronic-switching-src-02","electronic-switching-src-03","electronic-switching-src-04","electronic-switching-src-05","electronic-switching-src-06","electronic-switching-src-07","electronic-switching-src-08","electronic-switching-src-09","electronic-switching-src-10","electronic-switching-src-11","electronic-switching-src-12","electronic-switching-src-13","electronic-switching-src-14","electronic-switching-src-15","electronic-switching-src-16","electronic-switching-src-17","electronic-switching-src-18","electronic-switching-src-19","sensor-analog-apps-src-01","sensor-analog-apps-src-02","sensor-analog-apps-src-03","sensor-analog-apps-src-04","sensor-analog-apps-src-05","sensor-analog-apps-src-06","sensor-analog-apps-src-07","sensor-analog-apps-src-08","sensor-analog-apps-src-09","sensor-analog-apps-src-10","sensor-analog-apps-src-11","sensor-analog-apps-src-12","sensor-analog-apps-src-13","sensor-analog-apps-src-14","sensor-analog-apps-src-15","sensor-analog-apps-src-16","sensor-analog-apps-src-17","sensor-analog-apps-src-18","sensor-analog-apps-src-19","sensor-analog-apps-src-20","sensor-analog-apps-src-21","sensor-analog-apps-src-22","opamp-apps-src-01","opamp-apps-src-02","opamp-apps-src-03","opamp-apps-src-04","opamp-apps-src-05","opamp-apps-src-06","opamp-apps-src-07"];
const titles=["Anten tesisatı temel bağlantısı","Akıllı ev aydınlatma ve güneşlik kontrolü","Röle uçlarının bulunması","Röle ile mühürleme","Röle ile motor yönü değiştirme","Transistörün anahtar olarak kullanımı","Transistörün potansiyometre ile anahtarlanması","Zaman gecikmeli çalışan transistör devresi","Zaman gecikmeli duran transistör devresi","Transistörlü Schmitt Trigger","FET’li zaman gecikmeli duran devre","MOSFET sağlamlık kontrolü","MOSFET ile DC motor hız kontrolü","IGBT ile dimmer","Tristörün DC’de tetiklenmesi","Tristörün durdurulması","Tristörün AC’de çalışması","Triyakın DC’de çalışması","Triyaklı dimmer","Optokuplör sağlamlık kontrolü","Opto-triyak ile flaşör","NTC ile sıcaklıkta çalışan devre","PTC ile sıcaklıkta çalışan devre","Termokupl uygulaması","PT100 uygulaması","LM35 sıcaklık uygulaması","Reed röle uygulaması","Hall sensörü uygulaması","Piezo sensörlü devre","Ağırlık sensörü / load cell","LDR ile karanlıkta çalışan devre","LDR kontrollü dimmer","IR alıcı-verici","Sensör kumanda test devresi","IR alıcıyla yük kontrolü","Güneş pili uygulaması","Alkışla çalışan devre","Sensörlerde enerji dönüşümü","Otomobillerde kullanılan sensörler","Sıcaklık ölçümünde sensör seçimi","Hall etkili sensör yapımı","Güneş pilli bahçe aydınlatma ve şarj sensörü","Optik sensör yapımı","Eviren yükselteç AC giriş","Eviren yükselteç DC giriş","Evirmeyen yükselteç AC giriş","Evirmeyen yükselteç DC giriş","Gerilim izleyici","İşlemsel yükselteçli karşılaştırıcı","LDR’li karşılaştırıcı"];
for(let i=0;i<50;i++){
 const id=ids[i],l=L.byId[id];if(!l||l.title!==titles[i])throw Error('SC'+(122+i)+' lesson identity mismatch '+id);
 const category=i<2?'Tesisat':i<21?'Elektronik anahtarlama':i<43?'Sensör':'İşlemsel yükselteç';
 const review=l.pedagogyReview||{};
 const unresolvedTopology=typeof review.titleTopologyIssue==='string'&&review.titleTopologyIssue.length>0;
 const unverifiedHysteresis=review.nativeHysteresisAcceptance===false&&/Schmitt/i.test(l.title);
 const nativePending=unresolvedTopology||unverifiedHysteresis;
 const visualAccepted=review.visualAcceptance===true;
 const nativeAccepted=review.simulationAcceptance===true&&!nativePending;
 // The guidance accompanies accepted content; do not replace protected project, quiz, lessons or existing PASS status.
 l.learningSupport={...l.learningSupport,
  version:'20261023-next50-guidance1',
  theme:category,
  focus:l.title,
  questions:['Bu düzenek hangi işlevi yerine getirir?','Katalog terminali, besleme ve ölçüm referansı uygun mu?','Normal ve hatalı bağlantı durumunda hangi sonuç beklenir?'],
  reflection:'Örnekte '+l.title.toLocaleLowerCase('tr-TR')+' konusunu ele alıyoruz. Önce elemanın görevini anlat, sonra doğru referansı ve beklenen sonucu kontrol et.',
  visualAcceptanceRequired:!visualAccepted,
  nativeAcceptanceRequired:!nativeAccepted,
  sourceCircuitPreserved:true,
  nonWorkingDiagramWarning:!!l.project?.referenceOnly||l.kind==='quiz'||nativePending,
  nativeReviewReason:nativePending?(review.titleTopologyIssue||'NATIVE_HYSTERESIS_UNVERIFIED'):null
 };
 // SC122: only the fully authored lesson may be changed; keep bare outline
 // fixtures and the other 49 lessons' protection/quiz contracts untouched.
 if(i===0&&review.noSubstitute===true){
  const parts=[['d1','satellite-dish','ANT1'],['a1','antenna-distributor','AD1'],
   ['tv','tv-socket','TV1']];
  const endpoints=['d1/OUT>a1/IN','a1/OUT>tv/IN'];
  const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
  const p=l.project;
  if(l.kind!=='wiring'||p?.referenceOnly===true||
     p?.components?.length!==parts.length||p?.wires?.length!==endpoints.length||
     p?.junctions?.length!==0||l.steps?.length!==endpoints.length||
     l.beginnerSteps?.length!==5||l.materials?.length!==parts.length||
     p.components.some((c,j)=>c.id!==parts[j][0]||c.typeId!==parts[j][1]||c.ref!==parts[j][2])||
     p.wires.some((w,j)=>pair(w)!==endpoints[j]||w.role!=='SIGNAL')||
     l.steps.some((w,j)=>pair(w)!==endpoints[j]||w.role!=='SIGNAL')||
     l.materials.some((m,j)=>m.componentId!==parts[j][0]||m.typeId!==parts[j][1])||
     !l.beginnerSteps[1]?.includes('ANT1/OUT → AD1/IN')||
     !l.beginnerSteps[2]?.includes('AD1/OUT → TV1/IN')||
     !l.beginnerSteps[3]?.includes('RF kaynak/uygun test cihazı yoksa')||
     !l.explanation?.includes('merkez iletken sinyali taşır')||
     !l.explanation?.includes('Kayıtlı şemadan izlenecek bağlantılar:')||
     l.quiz?.question!=='“Anten tesisatı temel bağlantısı” konusunda hangi temel teknik ilke doğrudur?'||
     l.safety!==''||review.titleTopologyStatus!=='SOURCE_ALIGNED'||
     review.physicalAcceptance!==false||review.windowsVisualAcceptance!==false||
     review.independentPedagogicalAcceptance!==false)
   throw Error('SC122 canonical antenna signal route changed; review required');
  l.quiz={question:'ANT1’den TV1’e anten sinyali hangi terminal sırasını izler?',
   options:['ANT1/OUT → AD1/IN → AD1/OUT → TV1/IN',
    'ANT1/IN → AD1/OUT → TV1/OUT','ANT1/OUT → TV1/IN, dağıtıcı gereksizdir'],
   answer:0,why:'Sanal ANT1/OUT çıkışı AD1/IN girişine, AD1/OUT çıkışı TV1/IN terminaline gider. Bu iki SIGNAL çizgisi RF ölçümü, koaksiyel kalkan sürekliliği veya gerçek yayın alımı kanıtı değildir.'};
  l.safety='Bu sanal RF anten şeması yalnız ANT1–AD1–TV1 sinyal güzergâhını gösterir. Koaksiyel merkez iletken ve kalkan/ekran ayrı terminal/hatlarla modellenmez; RF sinyal seviyesi, kalkan sürekliliği, LNB beslemesi ve gerçek TV alımı ölçülmez veya fiziksel güvenlik kabulü yapılmaz.';
  l.pedagogyReview={...review,version:'20261130-sc122-antenna-preserved1',
   codeImplemented:true,visualAcceptance:false,simulationAcceptance:false,
   physicalAcceptance:false,preserveSourceCircuit:true,sourceOutlineConceptual:true};
  l.learningSupport={...l.learningSupport,nonWorkingDiagramWarning:true,
   nativeAcceptanceRequired:true,nativeReviewReason:'RF_SOURCE_AND_SHIELD_MODEL_UNVERIFIED'};
 }
 // SC123: preserve the authored KNX/lighting wiring without promising an
 // unmodeled shutter motor, KNX telegrams or a powered mains circuit.
 if(i===1&&review.noSubstitute===true){
  const parts=[['ps','knx-power','PS1'],['lg','knx-logic','A1'],
   ['ac','knx-actuator','A2'],['h1','ceiling-light','H1']];
  const routes=[['ps/BUS+>lg/BUS+','SIGNAL'],['ps/BUS−>lg/BUS−','SIGNAL'],
   ['lg/1>ac/BUS+','SIGNAL'],['lg/2>ac/BUS−','SIGNAL'],
   ['ac/1>h1/X1','L1'],['ac/2>h1/X2','N']];
  const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
  const p=l.project;
  if(l.kind!=='wiring'||p?.referenceOnly===true||
     p?.components?.length!==parts.length||p?.wires?.length!==routes.length||
     p?.junctions?.length!==0||l.steps?.length!==routes.length||
     l.materials?.length!==parts.length||l.beginnerSteps?.length!==7||
     p.components.some((c,j)=>c.id!==parts[j][0]||c.typeId!==parts[j][1]||c.ref!==parts[j][2])||
     l.materials.some((m,j)=>m.componentId!==parts[j][0]||m.typeId!==parts[j][1])||
     p.wires.some((w,j)=>pair(w)!==routes[j][0]||w.role!==routes[j][1])||
     l.steps.some((w,j)=>pair(w)!==routes[j][0]||w.role!==routes[j][1])||
     !l.beginnerSteps[0]?.includes('KNX kontrolü ile aydınlatma/güneşlik yükünü ayırmak')||
     !l.beginnerSteps[1]?.includes('PS1/BUS+ → A1/BUS+')||
     !l.beginnerSteps[2]?.includes('PS1/BUS− → A1/BUS−')||
     !l.beginnerSteps[3]?.includes('A1/1 → A2/BUS+')||
     !l.beginnerSteps[4]?.includes('A1/2 → A2/BUS−')||
     !l.beginnerSteps[5]?.includes('haberleşme telegramı doğrulanmıyorsa')||
     !l.beginnerSteps[6]?.includes('gerçek solver çıktısı olmadan')||
     !l.explanation?.includes('Kontrol haberleşme yolu ve yük besleme bağlantıları aynı elektriksel hat değildir')||
     !l.explanation?.includes('A2/1 → H1/X1; A2/2 → H1/X2')||
     !l.learningGoal?.includes('KNX kontrolü ile aydınlatma/güneşlik yükünü ayırmak')||
     l.quiz?.question!=='“Akıllı ev aydınlatma ve güneşlik kontrolü” konusunda hangi temel teknik ilke doğrudur?'||
     l.safety!=='230 VAC tesisat bağlantıları yalnız yetkili ve güvenli çalışma koşullarında yapılmalıdır.'||
     review.titleTopologyStatus!=='SOURCE_ALIGNED'||review.titleTopologyIssue!==null||
     review.physicalAcceptance!==false||review.windowsVisualAcceptance!==false||
     review.independentPedagogicalAcceptance!==false)
   throw Error('SC123 canonical KNX and lighting route changed; review required');
  l.beginnerSteps[0]='Özgün KNX şemasında PS1–A1–A2 haberleşme yollarını ve yalnız H1 aydınlatma yükünü ayır. Başlıkta güneşlik yazsa da bu şemada güneşlik motoru veya yön kontrolü modellenmez.';
  l.learningGoal='KNX BUS hattı ile H1 aydınlatma yükünün bağlantı rollerini ayırmak; güneşlik motorunun, gerçek KNX telegramının ve şebeke beslemesinin bu kaynakta modellenmediğini bilmek.';
  l.quiz={question:'KNX PS1–A1–A2 bus hattı ile H1 aydınlatma yükü bağlantısı nasıl ayrılır?',
   options:['PS1/BUS+ ve BUS− A1 üzerinden A2 bus hattına gider; A2/1–2 yalnız H1/X1–X2 yük uçlarına bağlanır.',
    'KNX BUS+ hattı doğrudan H1/X1 şebeke fazıdır.',
    'Şemadaki A2 güneşlik motorunun ileri/geri yönünü ve sınır anahtarlarını doğrular.'],
   answer:0,why:'PS1 BUS+ / BUS− sinyal hatları A1 üzerinden A2 girişlerine yönelir; A2/1 → H1/X1 ve A2/2 → H1/X2 yük uçlarıdır. KNX telegramı, gerçek şebeke akımı veya güneşlik hareketi bu çizimle kanıtlanmaz.'};
  l.safety='230 VAC tesisat bağlantıları yalnız yetkili ve güvenli çalışma koşullarında yapılmalıdır. Bu KNX eğitim çiziminde şebeke L/N beslemesi tamamlanmamıştır, KNX telegram/protokolü ve BUS gerilimi ölçülmez veya doğrulanmaz. Başlıkta güneşlik kontrolü geçse de güneşlik motoru, limit anahtarı ve yön kilidi modellenmez; H1 aydınlatmasının gerçek enerjilenmesi ya da fiziksel güvenliği kabul edilmiş değildir.';
  l.pedagogyReview={...review,version:'20261130-sc123-knx-preserved1',
   titleTopologyStatus:'PARTIALLY_MODELED',titleTopologyIssue:'KNX_BLIND_MOTOR_MAINS_AND_TELEGRAM_UNVERIFIED',
   codeImplemented:true,visualAcceptance:false,simulationAcceptance:false,
   physicalAcceptance:false,windowsVisualAcceptance:false,
   independentPedagogicalAcceptance:false,preserveSourceCircuit:true,sourceOutlineConceptual:true};
  l.learningSupport={...l.learningSupport,nonWorkingDiagramWarning:true,
   nativeAcceptanceRequired:true,nativeReviewReason:'KNX_BLIND_MOTOR_MAINS_AND_TELEGRAM_UNVERIFIED'};
 }
 // SC126: preserve the real authored virtual motor lesson; generic outline
 // fixtures remain unmodified. Fail closed if a caller strips noSubstitute
 // or changes the lesson kind while its authored MQ07 marker remains.
 if(i===4&&(l.kind==='wiring'||review.noSubstitute===true||review.mq07Batch==='001_200')){
  const parts=[['g1','arduino-bench-supply','G1'],['sw','push-no','S1'],
   ['k1','coil-relay','K1'],['ka','contact-both','K1'],
   ['kb','contact-both','K1'],['m1','motor-dc','M1']];
  const routes=[['g1/P>sw/13','+24V'],['sw/14>k1/A1','CONTROL'],
   ['k1/A2>g1/M','0V'],['g1/P>ka/21','+24V'],
   ['g1/P>kb/13','+24V'],['g1/M>ka/13','0V'],
   ['g1/M>kb/21','0V'],['ka/11>m1/+','CONTROL'],
   ['kb/11>m1/−','CONTROL']];
  const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
  const p=l.project,r=review.relayReversalVirtual;
  const teaching=[
   'Yalnız sanal 24 V G1 ve M1 motor modelini bul',
   'K1 bobini ile K1A ve K1B kontaklarının aynı K1 referansını',
   'S1 bırakılmışken K1A/11–21 ve K1B/11–21',
   'M1/+ = +24 V ve M1/− = 0 V',
   'iki ortak kontağın 11–13 tarafına',
   'S1’i bırakıp ileri dönüşün geri geldiğini'];
  if(l.kind!=='wiring'||p?.referenceOnly===true||
     p?.components?.length!==parts.length||p?.wires?.length!==routes.length||
     p?.junctions?.length!==0||l.steps?.length!==routes.length||
     l.materials?.length!==parts.length||l.beginnerSteps?.length!==teaching.length||
     p.components.some((c,j)=>c.id!==parts[j][0]||c.typeId!==parts[j][1]||c.ref!==parts[j][2])||
     p.components[0].dcVoltage!==24||p.components[1].state!==false||
     p.wires.some((w,j)=>pair(w)!==routes[j][0]||w.role!==routes[j][1])||
     l.steps.some((w,j)=>pair(w)!==routes[j][0]||w.role!==routes[j][1])||
     l.materials.some((m,j)=>m.componentId!==parts[j][0]||m.typeId!==parts[j][1])||
     l.beginnerSteps.some((s,j)=>!s.includes(teaching[j]))||
     !l.beginnerSteps[5].includes('Fiziksel yük altında ani yön terslemenin')||
     !l.summary?.includes('S1 bırakılmışken M1 kutbu')||
     !l.explanation?.includes('K1A/11-21 ve K1B/11-21')||
     !l.explanation?.includes('K1A/11-13 ve K1B/11-13')||
     !l.learningGoal?.includes('+1→−1→+1')||
     l.quiz?.question!=='“Röle ile motor yönü değiştirme” konusunda hangi temel teknik ilke doğrudur?'||
     l.safety!=='Yalnız sanal 24 VDC motor yönü eğitim modeli. Gerçek motorda aniden yön değiştirme, kilitleme, kontaktör seçimi ve fiziksel güvenlik bu dersin simülasyonunda doğrulanmamıştır.'||
     review.noSubstitute!==true||
     review.titleTopologyStatus!=='VIRTUAL_DUAL_CHANGEOVER_MOTOR_REVERSAL_ALIGNED'||
     review.titleTopologyIssue!==null||review.physicalAcceptance!==false||
     review.windowsVisualAcceptance!==false||
     review.independentPedagogicalAcceptance!==false||
     review.manufacturerCalibrationVerified!==false||
     review.simulationAcceptance===true||review.visualAcceptance===true||
     r?.coilRef!=='K1'||r?.motorId!=='m1'||
     r?.contactIds?.length!==2||r.contactIds[0]!=='ka'||r.contactIds[1]!=='kb'||
     r.sourceV!==24||r.forwardSpin!==1||r.reverseSpin!==-1||
     r.physicalInterlockVerified!==false||r.mechanicalTransientVerified!==false)
   throw Error('SC126 canonical dual-changeover motor reversal changed; review required');
  l.quiz={question:'S1 bırakılmış → basılı → yeniden bırakılmışken K1 kontakları ve M1 motor yönü nasıl değişir?',
   options:['K1A/K1B önce NC 11–21, sonra NO 11–13, sonra NC 11–21; M1 ileri → geri → ileri döner.',
    'S1 bırakılınca M1 durur; basılınca her iki kontak da açık kalır.',
    'K1A 11–13 ve K1B 11–21 eşzamanlı seçim yapar; motor yönü değişmez.'],
   answer:0,why:'S1 OFF iken K1 enerjisizdir; K1A/K1B 11–21 NC uçları M1 üzerine +24 V / 0 V uygular ve ileri (+1) döner. S1 ON iken bobin iki 11–13 NO kontağını seçer, polarite terslenir ve M1 geri (−1) döner. S1 bırakıldığında yeniden ileri (+1) döner; S1 bir STOP/durma düğmesi değildir. Bu yalnız sanal motordur; fiziksel mekanik geçiş ve güvenlik doğrulanmamıştır.'};
  l.safety+=' S1 bırakıldığında M1 ileri dönmeye devam eder; S1 bir STOP/durma veya acil durdurma kumandası değildir. Gerçek rölenin mekanik geçişi, yük altında yön değiştirme ve motor güvenliği doğrulanmamıştır.';
  l.pedagogyReview={...review,version:'20261130-sc126-motor-reversal-preserved1',
   componentIds:parts.map(x=>x[1]),codeImplemented:true,
   simulationAcceptance:false,visualAcceptance:false,
   physicalAcceptance:false,windowsVisualAcceptance:false,
   independentPedagogicalAcceptance:false,manufacturerCalibrationVerified:false};
  l.learningSupport={...l.learningSupport,
   nativeAcceptanceRequired:true,
   nativeReviewReason:'VIRTUAL_MOTOR_REVERSAL_ONLY_PHYSICAL_INTERLOCK_UNVERIFIED'};
 }
 // SC127: preserve the eight actual 24 V BD139 switch and UT33D+ probe routes.
 // The generic 50-lesson outline stays untouched; authored MQ07 sources fail closed.
 if(i===5&&(review.noSubstitute===true||review.mq07Batch==='001_200'||
     l.project?.components?.some(c=>c.id==='v1'))){
  const parts=[['g1','arduino-bench-supply','G1'],['s1','push-no','S1'],
   ['rb','resistor','RB'],['q1','bd139-npn','Q1'],
   ['rl','resistor','RL'],['v1','unit-ut33d-plus','V1'],
   ['v1-red','test-probe-red','PRV1'],['v1-black','test-probe-black','PBV1']];
  const routes=[['g1/P>rl/1','+24V'],['rl/2>q1/C','SIGNAL'],
   ['q1/E>g1/M','0V'],['g1/P>s1/13','+24V'],
   ['s1/14>rb/1','SIGNAL'],['rb/2>q1/B','SIGNAL'],
   ['v1/V>v1-red/PLUG','MEASURE'],['v1/COM>v1-black/PLUG','MEASURE']];
  const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
  const p=l.project,items=p?.components;
  const teaching=[
   'Önce devrenin amacı: BJT transistörün küçük kumanda sinyaliyle',
   'Sanal şemadaki G1/P → RL/1',
   'Sanal şemadaki RL/2 → Q1/C',
   'Sanal şemadaki Q1/E → G1/M',
   'Sanal şemadaki G1/P → S1/13',
   'Giriş ve çıkış kaynaklarını ayır; baz akımının',
   'Simülasyonda farklı kontrol durumlarını karşılaştır; gerçek solver'];
  if(l.kind!=='wiring'||p?.referenceOnly===true||
     items?.length!==parts.length||p?.wires?.length!==routes.length||
     p?.junctions?.length!==0||l.steps?.length!==routes.length||
     l.materials?.length!==parts.length||l.beginnerSteps?.length!==teaching.length||
     items.some((c,j)=>c.id!==parts[j][0]||c.typeId!==parts[j][1]||c.ref!==parts[j][2])||
     items[0].dcVoltage!==24||items[0].currentLimit!==1||items[1].state!==false||
     items[2].resistance!==4700||items[4].resistance!==1000||
     items[5].meterPosition!==4||
     items[6].probeTarget?.c!=='q1'||items[6].probeTarget?.p!=='C'||
     items[7].probeTarget?.c!=='g1'||items[7].probeTarget?.p!=='M'||
     p.wires.some((w,j)=>pair(w)!==routes[j][0]||w.role!==routes[j][1])||
     l.steps.some((w,j)=>pair(w)!==routes[j][0]||w.role!==routes[j][1])||
     l.materials.some((m,j)=>m.componentId!==parts[j][0]||m.typeId!==parts[j][1])||
     l.beginnerSteps.some((s,j)=>!s.includes(teaching[j]))||
     !l.summary?.includes('8 gerçek kayıtlı eleman ve 8 terminal')||
     !l.explanation?.includes('RB/2 → Q1/B')||
     !l.learningGoal?.includes('gerçek sanal simülasyon gözlemi')||
     l.quiz?.question!=='“Transistörün anahtar olarak kullanımı” konusunda hangi temel teknik ilke doğrudur?'||
     l.safety!==''||review.noSubstitute!==true||
     review.titleTopologyStatus!=='SOURCE_ALIGNED'||review.titleTopologyIssue!==null||
     review.physicalAcceptance!==false||review.windowsVisualAcceptance!==false||
     review.independentPedagogicalAcceptance!==false||
     review.simulationAcceptance===true||review.visualAcceptance===true||
     review.manufacturerCalibrationVerified===true)
   throw Error('SC127 canonical BD139 source, probes or acceptance changed; review required');
  // Preserve the original five terminal introductions and add the missing
  // base-drive, probe-contact and measured OFF/ON/OFF teaching sequence.
  l.beginnerSteps=[...l.beginnerSteps.slice(0,5),
   'Bu devrede tek G1 24 V sanal besleme vardır. S1/14 → RB/1 → RB/2 → Q1/B beyz kumandası, RL/2 → Q1/C → Q1/E yük akımından farklı yoldur.',
   'S1 butonuna basıldığında (NO 13–14 kapandığında) RB 4,7 kΩ beyz akımını sınırlar; Q1/B ile Q1/E arasındaki sanal eşik modeli Q1/C–Q1/E yük yolunu anahtarlar. Gerçek BD139 akım kazancı veya doyum hesabı yapılmaz.',
   'V1 UNI-T DCV ölçümünde kırmızı prob kablosunu V1/V → PRV1/PLUG, siyah probu V1/COM → PBV1/PLUG yolundan takip et.',
   'Kırmızı PRV1 probunun Q1/C, siyah PBV1 probunun G1/M noktasına gerçekten temas ettiğini kontrol et; temas yoksa OL, ölçülmüş sıfır değildir.',
   'S1 bırakılmış → basılı → bırakılmışken sanal Q1 kesim → iletim → kesim olur; V1 kolektör gerilimi yaklaşık 24 V → 0 V → 24 V gösterir. Gerçek yükte termal veya güvenlik kabulü çıkarma.'];
  l.quiz={question:'S1 bırakılıp basıldığında BD139 Q1 kolektörü (Q1/C) ve V1 DC voltmetresi nasıl değişir?',
   options:['S1 OFF: Q1 kesimde, V1 Q1/C–G1/M yaklaşık 24 V; S1 ON: Q1 iletimde, V1 yaklaşık 0 V gösterir.',
    'S1 OFF iken beyz B yük akımını doğrudan besler ve Q1/C her zaman 0 V kalır.',
    'S1 ON iken UNI-T probu kopsa da ekrandaki 0 V gerçek ölçüm olarak kabul edilir.'],
   answer:0,why:'Tek sanal G1 24 V kaynağında S1 OFF iken Q1/B beyz sürmesi yoktur, RL üzerinden Q1/C kolektörü yaklaşık 24 V görülür. S1 ON iken S1/14→RB→Q1/B yolu NPN Q1/C–Q1/E yük yolunu anahtarlar; V1 kırmızı Q1/C, siyah G1/M probu yaklaşık 0 V okur. Bu ideal Native modelidir; gerçek BD139 doyumu, güç ve prob güvenliği kanıtı değildir.'};
  l.safety='Yalnız sanal 24 VDC / 1 A kaynak, 4,7 kΩ RB, 1 kΩ RL ve ideal BD139 NPN anahtarlama eğitim modelidir. S1 OFF/ON ölçümleri yalnız gerçek sanal UNI-T prob temasıyla yorumlanır; boşta prob 0 V değil OL göstermelidir. Gerçek BD139 beyz akımı/kazancı, doyum gerilimi, ısınma, RL direnç güç dayanımı, üretici ve fiziksel elektriksel güvenlik doğrulanmamıştır.';
  l.pedagogyReview={...review,version:'20261130-sc127-bd139-switch-preserved1',
   codeImplemented:true,simulationAcceptance:false,visualAcceptance:false,
   physicalAcceptance:false,windowsVisualAcceptance:false,
   independentPedagogicalAcceptance:false,manufacturerCalibrationVerified:false};
  l.learningSupport={...l.learningSupport,nativeAcceptanceRequired:true,
   nativeReviewReason:'IDEAL_BD139_SWITCH_AND_REAL_PROBE_CONTACTS_ONLY_PHYSICAL_UNVERIFIED'};
 }
 // SC131: native DC sweep produced oscillatory/unstable states. Expose the
 // actual open evidence on the lesson, without changing canonical topology.
 if(id==='electronic-switching-src-08'&&unverifiedHysteresis){
   const caution='Native RV1 giriş taramasında bazı yükselen ve düşen adımlarda çözücü kararsız kaldı. İki farklı güvenilir geçiş eşiği ve gerçek histerezis henüz doğrulanmadı; bu devre REVIEW durumundadır.';
   if(!l.explanation.includes(caution))l.explanation+=' '+caution;
   l.learningSupport.schmittNativeReviewCaution=caution;
 }
}
L._next50Guidance=true;
})(typeof window==='undefined'?globalThis:window);
