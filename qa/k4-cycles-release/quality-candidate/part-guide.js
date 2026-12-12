function k4PartGuide(){
  'use strict';
  // Coordinates are normalized to the exact accepted 3840 x 2496 render,
  // manually inspected on 1100 x 715 thumbnails; not physical dimensions.
  const guides = [
    ['Kafes rotor, stator olukları ve her iki yandaki bakır uç sargıları',[
      [29,39,'Kafes çubukları','Statorun döner alanı rotor çubuklarında gerilim ve akım indükler. Bu akımlar tork oluşumuna katkı sağlar.'],
      [40,48,'Kısa devre halkası','Çubukların uçlarını birleştirir; rotor akımı için kapalı yollar oluşturur.'],
      [53,43,'Stator sac paketi','Manyetik akı için yol sağlar. İnce yalıtılmış saclar girdap akımı kayıplarını azaltır.'],
      [70,36,'Uç sargıları','Oluklardaki iletkenleri birbirine bağlayan bobin bölümleridir; hava aralığı dışında kalırlar.'],
      [77,59,'Mil','Rotorun mekanik torkunu yük tarafına iletir.']]],
    ['Montaj kesiti: gövde, rotor, stator ve yataklar',[
      [49,45,'Rotor','Stator içinde döner; burada sargı kafesi dış yüzeyden ayrıntılı görünmüyor.'],
      [49,23,'Stator','Sabit manyetik sac paketidir. Sargıları, döner alanın oluşmasını sağlar.'],
      [44,63,'Hava aralığı','Rotor ile stator arasındaki dar boşluk; bu kesitte temsili olarak gösterilir. Sürtünmeden dönmeyi ve manyetik bağlaşımı mümkün kılar.'],
      [65,55,'Rulman','Mili destekler ve düşük sürtünmeyle dönmesini sağlar.'],
      [71,35,'Gövde kesiti','Motorun sabit parçalarını taşır ve korur. Kesilmiş bölge gerçek çalışma açıklığı değildir.']]],
    ['ABB çizimindeki dış ölçülere göre yeniden oluşturulmuş motor referans modeli',[
      [46,14,'Klemens kutusu','Besleme ve sargı uçlarının bulunduğu bölümün kapağıdır. Bu modelde iç terminaller gösterilmiyor.'],
      [62,36,'Soğutma kanatları','Gövdenin hava ile temas yüzeyini artırarak ısı aktarımına yardımcı olur.'],
      [28,63,'Çıkış mili','Mekanik gücü kaplin veya uygun aktarım elemanıyla yüke verir.'],
      [50,87,'Montaj ayağı','Motorun mekanik temele sabitlenmesini sağlar. Delik ölçüsü bu modelde doğrulanmamıştır.'],
      [80,43,'Arka muhafaza','Fanlı motorlarda fanı koruyan bölgedir; iç fan bu dış görünümde görünmez.']]],
    ['Üç kollu transformatör, orta kolun kesitinde iç ve dış sargı katmanları',[
      [49,50,'İç sargı','Alternatif manyetik akıyla bağlaşan sargılardan biridir. Yalnız konumuna bakarak primer veya sekonder olduğu söylenemez.'],
      [28,46,'Dış sargı','İç sargıyla aynı nüve kolundaki akıyı paylaşır; elektriksel olarak ayrı olabilir.'],
      [44,51,'Yalıtım bariyeri','Sargılar arasındaki elektriksel ayrımı destekler; gerçek yalıtım sınıfı ve mesafe bu modelde doğrulanmamıştır.'],
      [49,27,'Nüve kolu','Sargıların içinden geçen manyetik akı yolunun görünür bölümüdür.'],
      [61,18,'Üst sıkıştırma profili','Nüve ve montaj yapısını mekanik olarak destekleyen temsili parçadır.']]],
    ['Sargı yakın planı: iletken, yalıtım ve kanal',[
      [49,43,'Nüve','Alternatif manyetik akıyı taşıyan sac paketinin kesitidir.'],
      [57,43,'İç iletken katmanı','Bir sargının kesitte görünen iletkenleridir. Buradaki sarım sayısı gerçek cihaz değeri değildir.'],
      [65,43,'Dış iletken katmanı','Diğer sargı katmanının kesitte görünen iletkenleridir.'],
      [59,66,'Yalıtım bariyeri','İletken katmanları arasında elektriksel ayrım oluşturan malzemeyi temsil eder.'],
      [62,51,'Ara mesafe bölgesi','Katmanların fiziksel ayrımını gösterir; gerçek soğutma kanalı ölçüsü olarak kullanılmaz.']]],
    ['Üç nüve kolunda altı etiketli yarım sargı ve Yzn11 örnek bağlantı kabloları',[
      [30,40,'A1 yarım sargısı','Üst sol sargı, örnek a seri kolunun bir parçasıdır.'],
      [57,63,'B2 yarım sargısı','Alt orta sargı, A1 ile birlikte örnek a seri kolunu oluşturur.'],
      [77,44,'C1 yarım sargısı','Üst sağ sargı, örnek c seri kolunun bir parçasıdır.'],
      [70,79,'Ortak nötr bölgesi','Gri iletkenlerin örnekte birleştiği n çıkışıdır. Kablo kesişimleri bağlantı noktası sayılmaz.'],
      [32,56,'Farklı nüve kolları arasındaki bağlantı','Zigzagda iki ayrı koldaki yarım sargı gerilimleri vektörel olarak birleşir. Sabit CGI, canlı terminal atölyesinin durumunu göstermez.']]]
  ];
  const css=document.createElement('style');
  css.textContent=`.k4-guide-stage{position:relative;min-width:0}.k4-guide-stage>img{display:block;width:100%;height:auto}.k4-guide-marker{position:absolute;transform:translate(-50%,-50%);width:32px;height:32px;min-height:0!important;padding:0!important;border:2px solid white!important;border-radius:50%!important;background:#163d55!important;color:white!important;font:700 15px system-ui!important;box-shadow:0 1px 5px #0009;z-index:2}.k4-guide-marker[aria-pressed=true]{background:#a34310!important;outline:3px solid #ffdc79;z-index:3}.k4-guide-marker:focus-visible,.k4-guide-list button:focus-visible{outline:3px solid #ffb32a}.k4-guide-controls{margin-top:12px;padding:12px;background:#e4eef5;border:1px solid #b5cbd9;border-radius:8px}.k4-guide-list{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.k4-guide-list button{min-height:44px;font-size:15px!important}.k4-guide-list button[aria-pressed=true]{background:#173d55;color:white}.k4-guide-text{min-height:4em;line-height:1.5;color:#183447}.k4-guide-controls [hidden],.k4-guide-marker[hidden]{display:none!important}`;
  document.head.append(css);
  const figures=[...document.querySelectorAll('figure.k4-cgi')];
  for(const figure of figures){
    const img=figure.querySelector('img'),caption=figure.querySelector('figcaption');
    const entry=guides.find(g=>g[0]===img?.alt);
    if(!entry||!caption||figure.querySelector('.k4-guide-stage'))continue;
    const points=entry[1],stage=document.createElement('div');stage.className='k4-guide-stage';img.before(stage);stage.append(img);
    const panel=document.createElement('div');panel.className='k4-guide-controls';caption.append(panel);
    const toggle=document.createElement('button');toggle.type='button';toggle.textContent='Parçaları tanı';toggle.setAttribute('aria-expanded','false');panel.append(toggle);
    const content=document.createElement('div');content.hidden=true;panel.append(content);
    const note=document.createElement('p');note.textContent='Numaraya veya parça adına dokun. İşaretler bu sabit eğitim görseline aittir; ölçüm veya canlı bağlantı değildir.';content.append(note);
    const list=document.createElement('div');list.className='k4-guide-list';content.append(list);
    const info=document.createElement('p');info.className='k4-guide-text';info.setAttribute('aria-live','polite');content.append(info);
    const markers=[],choices=[];let selected=-1;
    function select(i){selected=i;for(let j=0;j<points.length;j++){markers[j].setAttribute('aria-pressed',String(j===i));choices[j].setAttribute('aria-pressed',String(j===i));}info.textContent=`${i+1}. ${points[i][2]} — ${points[i][3]}`;}
    for(const [i,[x,y,name]] of points.entries()){
      const marker=document.createElement('button');marker.type='button';marker.className='k4-guide-marker';marker.style.left=x+'%';marker.style.top=y+'%';marker.textContent=String(i+1);marker.hidden=true;marker.setAttribute('aria-label',`${i+1}. ${name}`);marker.setAttribute('aria-pressed','false');stage.append(marker);markers.push(marker);
      const choice=document.createElement('button');choice.type='button';choice.textContent=`${i+1}. ${name}`;choice.setAttribute('aria-pressed','false');list.append(choice);choices.push(choice);
      marker.onclick=choice.onclick=()=>select(i);
    }
    toggle.onclick=()=>{const open=content.hidden;content.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Parça işaretlerini gizle':'Parçaları tanı';for(const marker of markers)marker.hidden=!open;if(open)select(selected<0?0:selected);};
  }
}
