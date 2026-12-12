function k4Principles(){
  'use strict';
  const tau=2*Math.PI, deg=x=>x*180/Math.PI;
  const number=(x,lo,hi)=>typeof x==='number'&&Number.isFinite(x)&&x>=lo&&x<=hi;
  function motor(c,t){
    if(!number(t,0,1e8)||!number(c.f,25,60)||![2,4,6,8].includes(c.p)||!number(c.s,0,1))throw Error('Geçersiz motor gösterim ayarı');
    const n=120*c.f/c.p, a=tau*t/(c.p/2);
    return {n,rotor:n*(1-c.s),slipHz:c.f*c.s,fieldAngle:a,rotorAngle:a*(1-c.s)};
  }
  function trafo(c,t){
    if(!number(t,0,1e8)||!number(c.f,25,60)||!number(c.v,1,690)||!Number.isInteger(c.n1)||!number(c.n1,1,10000)||!Number.isInteger(c.n2)||!number(c.n2,1,10000))throw Error('Geçersiz trafo gösterim ayarı');
    const peak=Math.SQRT2*c.v/(tau*c.f*c.n1), u=Math.SQRT2*c.v*Math.sin(tau*t);
    return {peak,phi:-peak*Math.cos(tau*t),u,e:-u,u2:u*c.n2/c.n1,rms2:c.v*c.n2/c.n1};
  }
  // Node-only numerical test hook; the application runs the same functions.
  if(typeof document==='undefined')return {motor,trafo};
  const motorHost=document.getElementById('motor-chart'), trafoHost=document.getElementById('study-trafo-fields');
  if(!motorHost&&!trafoHost)return;
  const isMotor=!!motorHost, anchor=(isMotor?motorHost:trafoHost).closest('section');
  if(!anchor||document.getElementById('k4-principles'))return;
  const host=document.createElement('section');host.id='k4-principles';host.className='k4-principles';
  const css=document.createElement('style');css.textContent=`#k4-principles{margin:20px 0;padding:18px;border:1px solid #a9c0d0;border-radius:12px;background:#f7fafc;color:#183448}#k4-principles .kp-controls{display:flex;flex-wrap:wrap;gap:12px;align-items:end}#k4-principles label{display:grid;gap:4px;min-width:100px;font-size:16px}#k4-principles input,#k4-principles select,#k4-principles button{min-height:44px;font-size:16px}#k4-principles svg{display:block;width:100%;max-width:680px;height:auto;margin:14px auto;background:#fff;border:1px solid #b9ceda;border-radius:8px}#k4-principles .kp-readout{font-size:18px;line-height:1.65;font-variant-numeric:tabular-nums}#k4-principles .kp-note{line-height:1.55}#k4-principles button:focus-visible{outline:3px solid #d68b2c}`;document.head.append(css);
  const field=(id,label,value,min,max,step=1)=>`<label>${label}<input id="kp-${id}" type="number" value="${value}" min="${min}" max="${max}" step="${step}"></label>`;
  host.innerHTML=`<h2>${isMotor?'Döner alan, rotor ve kayma':'Gerilim, manyetik akı ve indüksiyon'}</h2><p class="kp-note">${isMotor?'Dengeli üç fazın temel döner alanını ve aynı yöndeki sabit hızlı rotor hareketini karşılaştır. Kayma arttıkça rotor alanın gerisinde daha hızlı kalır.':'Sinüzoidal primer geriliminin nüve akısını nasıl değiştirdiğini ve ideal sekonder gerilimin nasıl oluştuğunu izle. Akı, uygulanan gerilimin 90° gerisindedir.'} Bu bağımsız prensip gösterimi mevcut deneyin ayarlarını, kablolarını veya sanal enerjisini değiştirmez. CGI değil, ideal fiziksel ilişki şemasıdır.</p><div class="kp-controls">${field('f','Frekans (Hz)',50,25,60)}${isMotor?'<label>Kutup sayısı<select id="kp-p"><option>2</option><option selected>4</option><option>6</option><option>8</option></select></label>'+field('s','Kayma (%)',5,0,100,.1):field('v','Primer faz RMS (V)',230,1,690)+field('n1','Primer sarım',1000,1,10000)+field('n2','Sekonder sarım',200,1,10000)}<button type="button" id="kp-play" aria-pressed="false">Oynat</button><button type="button" id="kp-step">1/8 periyot ilerlet</button><button type="button" id="kp-reset">Başa dön</button></div><p class="kp-note">${isMotor?'Mavi ve açık mavi: N ve S kutup eksenleri; turuncu: rotor üzerindeki referans çizgisi. Diğer kutuplar aynı aralıklarla tekrarlanır.':'Mavi: primer terminal gerilimi; turuncu: nüve akısı. Eğriler kendi tepe değerlerine göre normalize edilmiştir; aynı dikey ölçek fiziksel birim eşitliği değildir.'} Bir elektriksel periyot ekranda 4 saniye sürer (yavaşlatılmıştır). </p><svg id="kp-svg" viewBox="0 0 640 320" role="img" aria-label="${isMotor?'Döner alan ve rotor yönü şeması':'Primer gerilimi ve nüve akısı dalga şekilleri'}"></svg><div id="kp-readout" class="kp-readout"></div><p id="kp-status" role="status"></p>`;
  anchor.after(host);
  const $=id=>host.querySelector('#kp-'+id), svg=$('svg'), read=$('readout'), status=$('status');
  const fmt=(x,n=2)=>x.toLocaleString('tr-TR',{maximumFractionDigits:n});
  const point=(x,y)=>`${x.toFixed(2)},${y.toFixed(2)}`;
  const config=()=>isMotor?{f:$('f').valueAsNumber,p:Number($('p').value),s:$('s').valueAsNumber/100}:{f:$('f').valueAsNumber,v:$('v').valueAsNumber,n1:$('n1').valueAsNumber,n2:$('n2').valueAsNumber};
  let t=0,frame=null,last=null;
  function draw(){
    const c=config();
    if(isMotor){
      const r=motor(c,t);let poles='';
      for(let i=0;i<c.p;i++){const a=r.fieldAngle+i*tau/c.p, x=320+116*Math.cos(a),y=160-116*Math.sin(a);poles+=`<circle cx="${x}" cy="${y}" r="19" fill="${i%2?'#e8f0f5':'#235d88'}" stroke="#235d88"/><text x="${x}" y="${y+6}" fill="${i%2?'#235d88':'white'}" text-anchor="middle" font-size="17">${i%2?'S':'N'}</text>`;}
      const x=320+72*Math.cos(r.rotorAngle),y=160-72*Math.sin(r.rotorAngle);
      svg.innerHTML=`<circle cx="320" cy="160" r="141" fill="#eaf1f6" stroke="#62839b" stroke-width="2"/><circle cx="320" cy="160" r="91" fill="#fff" stroke="#62839b"/><circle cx="320" cy="160" r="78" fill="#f9eddc" stroke="#a36b2b" stroke-width="2"/>${poles}<line x1="320" y1="160" x2="${x}" y2="${y}" stroke="#b35f13" stroke-width="8" stroke-linecap="round"/><circle cx="320" cy="160" r="6" fill="#253e50"/><text x="12" y="28" font-size="16" fill="#183448">Stator alanı</text><text x="12" y="300" font-size="16" fill="#a34c10">Rotor referansı</text>`;
      read.textContent=`Senkron hız: ${fmt(r.n)} dev/dk • Rotor hızı: ${fmt(r.rotor)} dev/dk • Rotor elektriksel frekansı: ${fmt(r.slipHz)} Hz • Alanın rotora göre açısal ilerlemesi: ${fmt(deg(r.fieldAngle-r.rotorAngle),1)}° (birikimli mekanik açı). ${c.s===0?'İdeal senkron hızda rotor indüksiyon frekansı sıfırdır.':c.s===1?'Rotor duruyor; rotor elektriksel frekansı besleme frekansına eşittir.':'Rotor, senkron alandan daha yavaş dönüyor.'}`;
    }else{
      const r=trafo(c,t), x=q=>48+544*q,y=q=>150-96*q;
      const curve=fn=>Array.from({length:129},(_,i)=>point(x(i/128),y(fn(tau*i/128)))).join(' ');
      const p=t%1, u=Math.sin(tau*p), phi=-Math.cos(tau*p);
      svg.innerHTML=`<path d="M48 150H592 M48 38V262" stroke="#8198a9" fill="none"/><polyline points="${curve(Math.sin)}" stroke="#235d88" stroke-width="3" fill="none"/><polyline points="${curve(q=>-Math.cos(q))}" stroke="#b35f13" stroke-width="3" fill="none"/><line x1="${x(p)}" x2="${x(p)}" y1="38" y2="262" stroke="#526b7d" stroke-dasharray="5 4"/><circle cx="${x(p)}" cy="${y(u)}" r="6" fill="#235d88"/><circle cx="${x(p)}" cy="${y(phi)}" r="6" fill="#b35f13"/><g fill="#183448" font-size="16"><text x="48" y="26">Normalize dalgalar</text><text x="48" y="294">0°</text><text x="308" y="294">180°</text><text x="558" y="294">360°</text></g>`;
      read.textContent=`Anlık primer terminal gerilimi: ${fmt(r.u)} V • Primerde karşı EMK: ${fmt(r.e)} V • Akı: ${fmt(r.phi*1000,4)} mWb • Tepe akı: ${fmt(r.peak*1000,4)} mWb • Anlık sekonder terminal gerilimi: ${fmt(r.u2)} V • İdeal boşta sekonder RMS: ${fmt(r.rms2)} V. Aynı sarım polaritesi varsayılmıştır; doyum, kayıp ve yük hesaba katılmaz.`;
    }
    status.textContent='';return true;
  }
  function pause(){if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;$('play').textContent='Oynat';$('play').setAttribute('aria-pressed','false');}
  function safeDraw(){try{return draw();}catch(e){pause();svg.replaceChildren();read.textContent='';status.textContent=e.message;return false;}}
  function tick(now){if(frame===null)return;if(last!==null)t+=Math.min((now-last)/4000,.1);last=now;if(safeDraw())frame=requestAnimationFrame(tick);}
  $('play').onclick=()=>{if(frame!==null){pause();return;}if(!safeDraw())return;$('play').textContent='Duraklat';$('play').setAttribute('aria-pressed','true');frame=requestAnimationFrame(tick);};
  $('step').onclick=()=>{pause();t+=.125;safeDraw();};$('reset').onclick=()=>{pause();t=0;safeDraw();};
  host.addEventListener('input',()=>{pause();t=0;safeDraw();});
  window.addEventListener('message',e=>{if(window.parent!==window&&e.source===window.parent&&e.data==='DTS-LAB-SUSPEND')pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',pause);safeDraw();
}
