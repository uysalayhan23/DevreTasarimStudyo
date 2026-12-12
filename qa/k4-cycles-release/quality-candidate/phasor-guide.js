function k4PhasorGuide(){
  'use strict';
  const eps=1e-9, finite=Number.isFinite, rad=Math.PI/180;
  function vector(m,a){
    if(!finite(m)||m<0)return null;
    if(m<=eps)return {m,a:null,x:0,y:0};
    if(!finite(a)||Math.abs(a)>180)return null;
    return {m,a,x:m*Math.cos(a*rad),y:m*Math.sin(a*rad)};
  }
  function parallel(v){
    if(!v)return null;
    const a=vector(v.currentA,v.angleA),b=vector(v.currentB,v.angleB),l=vector(v.current,v.angleLoad);
    if(!a||!b||!l||!finite(v.bus)||v.bus<=eps)return null;
    const scale=Math.max(a.m,b.m,l.m,eps),error=Math.hypot(a.x+b.x-l.x,a.y+b.y-l.y);
    return {a,b,l,scale,error,balanced:error<=1e-7*Math.max(1,scale)};
  }
  function read(s){return typeof s==='string'&&s.trim()&&finite(Number(s))?Number(s):null;}
  if(typeof document==='undefined')return {vector,parallel,read};
  const $=id=>document.getElementById(id),host=$('v15c'),probe=$('v15c-probe'),value=$('v15c-probe-value'),metrics=$('v15c-metrics');
  if(!host||!probe||!value||!metrics||$('k4-phasor-guide'))return;
  const motor=host.dataset.kind==='motor';if(!motor&&host.dataset.kind!=='transformer')return;
  const panel=document.createElement('section');panel.id='k4-phasor-guide';panel.style.cssText='margin:18px 0;padding:18px;border:1px solid #9eb9c8;border-radius:12px;background:#f5f9fc;color:#173748';
  panel.innerHTML='<h3>Fazör ile ölçümü anlamak</h3><p id="kp-reference"></p><svg id="kp-plot" viewBox="0 0 320 240" role="img" aria-label="Sanal ölçüm fazörleri" style="display:block;width:100%;max-width:520px;background:white;border:1px solid #cbdbe3;border-radius:8px"></svg><p id="kp-values" style="white-space:pre-line;line-height:1.6"></p><p id="kp-note" role="status"></p><p>Bu çizim RMS eşdeğer devre sonucudur; fiziksel osiloskop izi, gerçek terminal ölçümü veya çalışma izni değildir.</p>';
  value.parentNode.insertBefore(panel,value.nextSibling);const plot=$('kp-plot'),ref=$('kp-reference'),values=$('kp-values'),note=$('kp-note');
  const fmt=x=>finite(x)?x.toLocaleString('tr-TR',{maximumFractionDigits:3}):'—';
  function svg(tag,attrs,label){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(label)n.textContent=label;plot.append(n);return n;}
  function line(x1,y1,x2,y2,color,width,dash){svg('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dash||'none'});}
  function axes(){plot.replaceChildren();svg('circle',{cx:160,cy:120,r:90,fill:'none',stroke:'#ccdbe3'});line(35,120,285,120,'#647b89',1);line(160,20,160,220,'#647b89',1);svg('text',{x:268,y:112,'font-size':12,fill:'#173748'},'0°');svg('text',{x:166,y:26,'font-size':12,fill:'#173748'},'+90°');svg('text',{x:166,y:232,'font-size':12,fill:'#173748'},'−90°');}
  function arrow(v,scale,color,selected){if(!v||v.a===null)return;const x=160+90*v.x/scale,y=120-90*v.y/scale,d=Math.atan2(y-120,x-160),w=selected?4:2.5;line(160,120,x,y,color,w);for(const a of [d+.55,d-.55])line(x,y,x-9*Math.cos(a),y-9*Math.sin(a),color,w);}
  function describe(name,v,unit){return name+': '+fmt(v.m)+' '+unit+' RMS · '+(v.a===null?'açı tanımsız':fmt(v.a)+'°');}
  function refresh(){axes();values.textContent='';note.textContent='';ref.textContent=motor?'0°: besleme faz geriliminin yönü. Gerilim ve akım aynı ölçeğe konmaz.':'0°: ortak bara faz geriliminin yönü. Üç akım aynı amper ölçeğindedir.';
    if(host.dataset.live!=='true'){note.textContent='Önce ayarları al ve hesapla. Geçerli bir deney yok.';return;}
    if(motor){const v=vector(read(value.dataset.value),read(value.dataset.angle)),unit=probe.value.endsWith('I')?'A':'V';if(!v){note.textContent='Seçilen noktada geçerli fazör yok; rotor dalı açık olabilir.';return;}values.textContent=describe(probe.selectedOptions[0]?.textContent||'Seçili nokta',v,unit);if(v.a===null){note.textContent='Sıfır büyüklükte faz açısı tanımlanamaz.';return;}arrow(v,v.m,'#236a9c',true);note.textContent='Dış çember: '+fmt(v.m)+' '+unit+' RMS. Seçilen fazör, referansa göre '+(v.a>eps?'ileride':v.a< -eps?'geride':'aynı yönde')+'. Yön bir faz ilişkisini, uzunluk büyüklüğü gösterir.';return;}
    const raw=Object.create(null);for(const n of metrics.querySelectorAll('[data-metric]')){const k=n.dataset.metric;if(Object.hasOwn(raw,k)){note.textContent='Ölçüm verisi tutarsız.';return;}raw[k]=read(n.dataset.trial);}
    const r=parallel(raw);if(!r){note.textContent='Geçerli bara ve akım fazörleri bekleniyor.';return;}
    const entries=[['currentA','A kolu',r.a,'#236a9c'],['currentB','B kolu',r.b,'#a24e11'],['current','Yük',r.l,'#16816a']];
    for(const [k,name,v,color] of entries)arrow(v,r.scale,color,probe.value===k);
    values.textContent=entries.map(([k,n,v])=>describe(n+(probe.value===k?' (seçili)':''),v,'A')).join('\n');
    note.textContent='Mavi A, turuncu B, yeşil yük. Dış çember: '+fmt(r.scale)+' A RMS. I_A + I_B = I_yük; vektörel artık '+r.error.toExponential(2)+' A ('+(r.balanced?'denge sağlandı':'denge tolerans dışında')+'). '+(probe.value==='bus'?'Bara: '+fmt(raw.bus)+' V hat RMS; faz RMS '+fmt(raw.bus/Math.sqrt(3))+' V.':probe.value==='loss'?'Seri kayıp watt cinsindedir; akım fazörü değildir.':'Akım büyüklüklerini doğrudan toplama; açılarını da dikkate al.');
  }
  const observer=new MutationObserver(refresh);observer.observe(metrics,{childList:true,subtree:true});observer.observe(value,{childList:true,attributes:true,attributeFilter:['data-value','data-angle']});observer.observe(host,{attributes:true,attributeFilter:['data-live']});probe.addEventListener('change',refresh);refresh();
}
