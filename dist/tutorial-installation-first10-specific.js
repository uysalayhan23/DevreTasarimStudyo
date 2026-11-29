/* SC112–121: installation-system conceptual lessons; retain canonical project and safety locks. */
(function(root){'use strict';const L=root.DTSTutorialLessons;if(!L||L._installationFirst10Specific)return;
const rows=[["Bir evin elektrik tesisatını düşün: beslemenin panodan aydınlatma ve priz linyelerine uygun koruma elemanlarıyla dağıtılması gerekir.","Bir tesisat projesinde ilk ne belirlenir?",["Besleme, yükler ve koruma düzeni","Kablo rengini rastgele seçmek","Tüm hatları doğrudan birleştirmek"]],["Kolon hattı, sayaç ve dağıtım panosuna giden ana besleme yoludur; uygun iletken ve koruma seçimi projeyle yapılır.","Kolon hattı ne taşır?",["Ana besleme yolunu","Yalnız zil sinyalini","Yalnız topraklama ölçümünü"]],["Linye, panodan çıkan ve uygun korumayla beslenen devre koludur; sorti ise kullanım noktasına ayrılan bağlantıdır.","Linye ile sorti arasındaki temel fark nedir?",["Linye ana devre kolu, sorti kullanım noktasına ayrılan bağlantıdır","İkisi de yalnız PE'dir","İkisi de gerilim ölçer"]],["Bir odaya ait aydınlatma anahtarını düşün. Anahtarın yükün beslemesini uygun şekilde kesmesi gerekir; canlı uç bağlantıları gerçek projeye göre yapılır.","Aydınlatma anahtarı hangi görevi yapar?",["Yükü açıp kapatmak","PE hattını açmak","Sigortanın yerine geçmek"]],["Priz tesisatında uygun faz, nötr ve koruma iletkeni düzeni esastır; bir prizin görünümü gerçek güvenliği tek başına kanıtlamaz.","Priz tesisatında hangi kontrol önemlidir?",["Besleme ve koruma iletkeninin uygunluğu","Yalnız kapak rengi","Priz sayısının rastgele artırılması"]],["Bir anahtar iki farklı noktadan aynı lambayı kontrol ettiriyorsa buna vavien kumanda örneği denir; bağlantı yetkin kişi tarafından yapılmalıdır.","Vavien düzeninin amacı nedir?",["Bir lambayı iki noktadan kontrol etmek","İki fazı doğrudan birleştirmek","Topraklamayı iptal etmek"]],["Merdiven otomatiği belirli bir süre sonunda aydınlatmayı söndürür; süre ve kumanda devresi uygun ürünün verisine göre belirlenir.","Merdiven otomatiği ne sağlar?",["Süreli aydınlatma kontrolü","Sınırsız kısa devre akımı","Korumasız sürekli besleme"]],["Bir dağıtım panosundaki sigorta, koruduğu hatla ve beklenen arıza koşullarıyla uyumlu seçilmelidir; tek başına kaçak akım korumasının yerine geçmez.","Aşırı akım koruma elemanının görevi nedir?",["Uygun arızalarda akımı kesmeye yardımcı olmak","Tüm ölçüleri gereksiz kılmak","PE'yi faz yapmak"]],["Kaçak akım koruma cihazı, uygun tesisatta ek hata akımı korumasına katkı sağlar; devre tasarımındaki diğer korumalar da gerekir.","Kaçak akım koruması tek başına yeterli mi?",["Hayır, diğer koruma koşulları da sağlanmalı","Evet, PE kaldırılabilir","Her hat doğrudan köprülenebilir"]],["Bir tesisatı teslim etmeden önce etiketleme, koruma sürekliliği ve gerekli doğrulama ölçümlerinin yapılması gerekir; sonuçlar yetkin kişi tarafından değerlendirilir.","Tesisat tesliminde hangisi gereklidir?",["Uygun kontrol ve ölçüm kayıtları","Yalnız düğmeyi denemek","Kabloları rastgele değiştirmek"]]];
for(let i=0;i<rows.length;i++){
 const id='installation-systems-src-'+String(i+1).padStart(2,'0'),l=L.byId[id];
 if(!l||l.topicId!=='installation-systems')throw Error('Installation source lesson missing '+id);
 if(i===0){
  // SC112 is a validated four-wire virtual circuit, not an unwired general-installation card.
  // Guard every source device and terminal pair before preserving its five-step teaching layer.
  const types=['supply-1p','mcb-1p','wall-switch','ceiling-light'];
  const endpoints=['pg0/L>pg1/1','pg1/2>pg2/13','pg2/14>pg3/X1','pg3/X2>pg0/N'];
  const p=l.project;
  if(l.kind!=='wiring'||p?.components?.length!==4||p?.wires?.length!==4||
     p.components.some((c,j)=>c.id!=='pg'+j||c.typeId!==types[j])||
     p.wires.some((w,j)=>w.from?.c+'/'+w.from?.p+'>'+w.to?.c+'/'+w.to?.p!==endpoints[j])||
     l.steps?.length!==4||l.beginnerSteps?.length!==5||
     !l.explanation?.includes('Kayıtlı şemadan izlenecek bağlantılar:'))
   throw Error('SC112 canonical switch lighting source changed; review required');
  l.pedagogyReview={...l.pedagogyReview,version:'20261129-sc112-source-preserved1',
   codeImplemented:true,visualAcceptance:false,simulationAcceptance:false,
   preserveSourceCircuit:true,sourceOutlineConceptual:false};
  continue;
 }
 const [story,question,options]=rows[i];
 l.learningGoal=question;
 l.explanation=story+' Bu konuya ait genel şema gerçek sahada doğrulanmış bir kablolu uygulama değildir. Enerjili tesisat çalışmaları yalnız yetkin kişilerin işidir.';
 l.beginnerSteps=['Günlük örneği oku: '+story,question,'Doğru yanıtı kendi sözlerinle gerekçelendir.'];
 l.quiz={question,options:[...options],answer:0,why:story};
 l.pedagogyReview={...l.pedagogyReview,version:'20261023-installation-first10-specific1',codeImplemented:true,visualAcceptance:false,simulationAcceptance:false,preserveSourceCircuit:true,sourceOutlineConceptual:true};
}
L._installationFirst10Specific=true;
})(typeof window==='undefined'?globalThis:window);
