function k4EnergyFlow(){
  'use strict';
  const motorStages=[['P','Elektriksel giriş','supply'],['statorCopper','Stator bakır kaybı','R1'],['coreLoss','Nüve kaybı','coreI'],['airGap','Hava aralığından aktarılan güç','rotorI'],['rotorCopper','Rotor bakır kaybı','rotorI'],['conversion','Mekanik dönüşüm','rotorI'],['loadPower','Yüke aktarılan güç',null],['frictionPower','Sürtünme kaybı',null],['accelerationPower','Kinetik enerji değişim hızı',null]];
  const trafoStages=[['sourceP','Kaynakların aktif gücü',null],['lossA','A kolu seri R kaybı','currentA'],['lossB','B kolu seri R kaybı','currentB'],['loss','Toplam seri R kaybı','loss'],['P','Yük aktif gücü','current']];
  function calculate(kind,values){
    if(!['motor','trafo'].includes(kind))throw Error('Bilinmeyen deney');
    const motor=kind==='motor',stages=motor?motorStages:trafoStages;
    if(!values||stages.some(([k])=>typeof values[k]!=='number'||!Number.isFinite(values[k])))return null;
    const v=values, input=v[motor?'P':'sourceP'];
    const checks=motor?[['Stator',v.P-v.statorCopper-v.coreLoss-v.airGap],['Rotor',v.airGap-v.rotorCopper-v.conversion],['Mekanik',v.conversion-v.loadPower-v.frictionPower-v.accelerationPower]]:[['Seri kayıp',v.loss-v.lossA-v.lossB],['Aktif güç',v.sourceP-v.loss-v.P]];
    const scale=Math.max(1,...stages.map(([k])=>Math.abs(v[k]))), tolerance=1e-7*scale;
    return {input,scale,checks,tolerance,balanced:checks.every(([,r])=>Math.abs(r)<=tolerance),stages:stages.map(([key,label,probe])=>({key,label,probe,value:v[key],percent:Math.abs(v[key])/scale*100}))};
  }
  function readMetrics(nodes){const v=Object.create(null);for(const n of nodes){const k=n.dataset.metric,s=n.dataset.trial;if(!k||typeof s!=='string'||Object.hasOwn(v,k))return null;if(!s.trim())continue;const x=Number(s);if(!Number.isFinite(x))return null;v[k]=x;}return v;}
  if(typeof document==='undefined')return {calculate,readMetrics};
  const source=document.getElementById('v15c'), metrics=document.getElementById('v15c-metrics'), probe=document.getElementById('v15c-probe'), probeValue=document.getElementById('v15c-probe-value');
  if(!source||!metrics||!probe||!probeValue||document.getElementById('k4-energy-flow'))return;
  const kind=source.dataset.kind==='motor'?'motor':source.dataset.kind==='transformer'?'trafo':null;if(!kind)return;
  const panel=document.createElement('section');panel.id='k4-energy-flow';
  const style=document.createElement('style');style.textContent=`#k4-energy-flow{margin:18px 0;padding:18px;border:1px solid #9eb9c8;border-radius:12px;background:#f5f9fc;color:#173748}#k4-energy-flow .ke-row{display:grid;grid-template-columns:minmax(150px,1fr) minmax(100px,1.2fr) minmax(90px,auto);gap:12px;align-items:center;margin:9px 0}#k4-energy-flow .ke-bar{height:15px;background:#dce8ef;border-radius:4px;overflow:hidden}#k4-energy-flow .ke-fill{display:block;height:100%;background:#286e91}#k4-energy-flow .ke-negative{background:#a64e1f}#k4-energy-flow button{min-height:44px;text-align:left;font-size:16px;padding:6px 10px;border:1px solid #6c91a8;border-radius:6px;background:white;color:#173748}#k4-energy-flow button:focus-visible{outline:3px solid #a64e1f}#k4-energy-flow button[aria-pressed=true]{background:#d9eaf6;border:2px solid #286e91}#k4-energy-flow p{line-height:1.55}#k4-energy-flow output{font-variant-numeric:tabular-nums;font-weight:600;text-align:right}@media(max-width:560px){#k4-energy-flow .ke-row{grid-template-columns:1fr auto}#k4-energy-flow .ke-bar{grid-row:2;grid-column:1/-1}}`;document.head.append(style);
  panel.innerHTML='<h3>Enerji nereye gidiyor?</h3><p>Deneme kolunun mevcut hesap sonuçlarıyla eşzamanlı aktif güç haritası. Çubuklar aynı mutlak watt ölçeğindedir; turuncu negatif değeri belirtir. Ara aşamalar tekrar toplanmaz. Bu bir eşdeğer devre incelemesidir, gerçek cihaz terminali veya fiziksel ölçüm değildir.</p><p id="ke-hint"></p><div id="ke-rows"></div><p id="ke-balance" role="status"></p><p id="ke-probe" aria-live="off"></p>';
  source.append(panel);const rows=panel.querySelector('#ke-rows'),hint=panel.querySelector('#ke-hint'),balance=panel.querySelector('#ke-balance'),measure=panel.querySelector('#ke-probe');
  const fmt=(x,d=2)=>x.toLocaleString('tr-TR',{maximumFractionDigits:d});
  const rowMap=new Map();
  for(const [key,label,p] of (kind==='motor'?motorStages:trafoStages)){
    const row=document.createElement('div');row.className='ke-row';const name=document.createElement(p?'button':'span');name.textContent=label;if(p){name.type='button';name.setAttribute('aria-pressed','false');name.title='Mevcut sanal ölçüm noktasını seç';name.onclick=()=>{if(![...probe.options].some(o=>o.value===p))return;probe.value=p;probe.dispatchEvent(new Event('change',{bubbles:true}));refresh();};}
    const bar=document.createElement('div');bar.className='ke-bar';bar.setAttribute('aria-hidden','true');const fill=document.createElement('i');fill.className='ke-fill';bar.append(fill);const out=document.createElement('output');out.textContent='—';row.append(name,bar,out);rows.append(row);rowMap.set(key,{name,fill,out,p});
  }
  function refresh(){
    const v=source.dataset.live==='true'?readMetrics(metrics.querySelectorAll('[data-metric]')):null, result=calculate(kind,v);
    hint.textContent=result?(kind==='motor'?'Giriş → stator kayıpları ve hava aralığı → rotor kaybı ve mekanik dönüşüm → yük, sürtünme ve kinetik enerji değişimi. Negatif kinetik enerji değişimi yavaşlamayı gösterir.':'Kaynaklar A/B → seri direnç kayıpları → ortak bara ve yük. Buradaki seri model nüve kaybını içermez.'):'Önce yukarıdaki “Ayarları al ve hesapla” düğmesiyle geçerli bir karşılaştırma oluştur.';
    for(const [k,item] of rowMap){const stage=result?.stages.find(s=>s.key===k);item.out.textContent=stage?fmt(stage.value)+' W':'—';item.fill.style.width=(stage?.percent||0)+'%';item.fill.classList.toggle('ke-negative',!!stage&&stage.value<0);if(item.p){item.name.disabled=!result;item.name.setAttribute('aria-pressed',String(!!result&&item.p===probe.value));}}
    balance.textContent=result?(result.balanced?'Model aktif güç dengesi sağlanıyor. ':'Model aktif güç dengesi tolerans dışında. ')+result.checks.map(([n,r])=>n+': '+fmt(r,8)+' W').join(' · '):'Güç dengesi bekleniyor.';
    measure.textContent=result?'Seçili sanal ölçüm: '+(probe.selectedOptions[0]?.textContent||'—')+' · '+probeValue.textContent:'Ölçüm sonucu yok.';
  }
  const observer=new MutationObserver(refresh);observer.observe(metrics,{childList:true,subtree:true});observer.observe(source,{attributes:true,attributeFilter:['data-live']});observer.observe(probeValue,{childList:true,characterData:true,subtree:true});refresh();
}
