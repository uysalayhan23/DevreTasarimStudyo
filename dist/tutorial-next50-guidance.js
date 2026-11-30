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
