function k4TerminalGuide(){
  'use strict';
  const validPin=p=>typeof p==='string'&&/^(?:[ABC][12][+-]|[abcn])$/.test(p);
  function trace(wires,pin){
    if(!validPin(pin)||!Array.isArray(wires)||wires.some(w=>!validPin(w.a)||!validPin(w.b)||w.a===w.b))throw Error('Geçersiz terminal verisi');
    const seen=new Set([pin]);let changed=true;
    while(changed){changed=false;for(const w of wires){if(seen.has(w.a)!==seen.has(w.b)){seen.add(w.a);seen.add(w.b);changed=true;}}}
    return {pins:[...seen],edges:wires.map((w,i)=>seen.has(w.a)&&seen.has(w.b)?i:-1).filter(i=>i>=0)};
  }
  const explain={ready:'Topoloji çözücüsü uygun buldu. Bu sonuç gerçek bağlantı izni değildir.', 'output-short':'İki farklı çıkış veya çıkış ile nötr aynı iletken düğümünde. Bağlantıları enerji kesikken incele.', 'winding-short':'Bir yarım sargının iki ucu iletkenlerle aynı düğüme bağlanmış. Sargı uçlarını karşılaştır.',topology:'Üç bağımsız seri kol ve ortak nötr henüz tamamlanmadı. Bağlantısız uçları ve fazla iletkenleri incele.', 'same-limb':'Bir seri kolda aynı nüve kolundaki iki yarım sargı kullanılmış. Nüve kolu harflerini karşılaştır.',polarity:'Sargı yönleri veya fazör büyüklükleri uyumsuz. + ve − işaretleri sabit DC kutbu değildir.',sequence:'Çıkış faz sırası yanlış. Hesaplanan grup ile faz sırasını birbirinden ayır.'};
  function measurement(r,config){return config&&r.energized&&r.ready&&Number.isFinite(r.measuredLine)&&Number.isFinite(r.measuredPhase)?{line:r.measuredLine,phase:r.measuredPhase}:null;}
  function pinAction(button){if(!button||button.disabled)return false;button.click();return true;}
  if(typeof document==='undefined')return {trace,explain,pinAction,measurement};
  const $=id=>document.getElementById(id),svg=$('zig-diagram'),board=$('terminal-board');
  if(!svg||!board||typeof z==='undefined'||$('k4-terminal-guide'))return;
  const panel=document.createElement('section');panel.id='k4-terminal-guide';
  panel.innerHTML='<h3>Bağlantıyı izle</h3><p>Şemadaki terminal işaretine tıklamak, alttaki mevcut terminal düğmesine tıklamakla aynı işlemdir. Enerji açıkken yalnız inceleme yapılabilir. İnceleme listesini kullanarak herhangi bir ucu ve aynı iletken düğümünü görebilirsin.</p><label>İncelenen uç<select id="k4-trace-pin"></select></label><p id="k4-trace-result"></p><p id="k4-trace-state" role="status"></p><p id="k4-trace-meter"></p><p>Vurgulama yalnız doğrudan iletkenlerle birbirine bağlı uçları gösterir; sargı üzerinden süreklilik, fiziksel ölçüm veya güvenli çalışma izni değildir.</p>';
  board.after(panel);
  const select=$('k4-trace-pin'),result=$('k4-trace-result'),state=$('k4-trace-state'),meter=$('k4-trace-meter');
  for(const p of z.terminals){const o=document.createElement('option');o.value=p;o.textContent=p;select.append(o);}select.value='a';
  const style=document.createElement('style');style.textContent='#zig-diagram [data-k4-pin]{cursor:pointer}#zig-diagram circle[data-k4-pin]{stroke-width:3}#zig-diagram circle.k4-trace{fill:#ffe3a6;stroke:#a24e11}#zig-diagram circle.k4-selected{stroke:#155d94;stroke-width:5}#zig-diagram path.k4-trace{stroke:#a24e11;stroke-width:5;opacity:1}#k4-terminal-guide{margin:12px 0;background:#f5f9fc}#k4-terminal-guide p{overflow-wrap:anywhere}';document.head.append(style);
  function refresh(){
    const t=trace(z.wires,select.value),r=z.status(),buttons=[...board.querySelectorAll('button[data-pin]')],circles=[...svg.querySelectorAll('circle')],labels=[...svg.querySelectorAll('text')].filter(n=>validPin(n.textContent)),paths=[...svg.querySelectorAll('path')];
    if(circles.length===z.terminals.length){circles.forEach((n,i)=>{const p=z.terminals[i];n.dataset.k4Pin=p;n.setAttribute('r','9');n.classList.toggle('k4-trace',t.pins.includes(p));n.classList.toggle('k4-selected',buttons.find(b=>b.dataset.pin===p)?.getAttribute('aria-pressed')==='true');});}
    labels.forEach(n=>n.dataset.k4Pin=n.textContent);
    if(paths.length===z.wires.length)paths.forEach((n,i)=>n.classList.toggle('k4-trace',t.edges.includes(i)));
    result.textContent='Aynı iletken düğümü: '+t.pins.join(' · ')+' | '+t.edges.length+' iletken. '+(t.edges.length?'Vurgulanan kablolar bu düğüme ait.':'Bu uçta doğrudan kablo yok.');
    const config=typeof validConfig==='function'&&validConfig();
    const m=measurement(r,config),fmt=x=>x.toLocaleString('tr-TR',{maximumFractionDigits:2});
    meter.textContent=m?'Model ölçümü: faz–nötr '+fmt(m.phase)+' V RMS · hat–hat '+fmt(m.line)+' V RMS. Hat gerilimi iki fazörün farkıdır.':'Sanal voltmetre: — (geçerli ve enerjili model bekleniyor).';
    state.textContent=(r.energized?'Sanal enerji açık — yalnız inceleme. ':'Sanal enerji kesik. ')+(config?(explain[r.reason]||'Topoloji sonucunu mevcut deneyden kontrol et.'):'Gerilim veya oran geçersiz; ölçüm sonucu kullanılamaz.');
  }
  select.addEventListener('change',refresh);
  svg.addEventListener('click',e=>{const p=e.target.closest('[data-k4-pin]')?.dataset.k4Pin;if(!validPin(p))return;select.value=p;pinAction([...board.querySelectorAll('button[data-pin]')].find(b=>b.dataset.pin===p));refresh();});
  const observer=new MutationObserver(refresh);observer.observe(svg,{childList:true});observer.observe(board,{subtree:true,attributes:true,attributeFilter:['aria-pressed','disabled']});observer.observe($('zig-status'),{childList:true});refresh();
}
