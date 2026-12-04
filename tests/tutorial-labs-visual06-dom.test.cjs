'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-8*Math.max(1,Math.abs(y)),`${x} != ${y}`);
function setup(){const e=createApp({dashboard:true});e.$('#tutorialLabPanel').scrollIntoView=()=>{};const L=e.window.DTSTutorialLabs;L.open('transformer');return {...e,L,s:L.state.transformer,q:k=>e.$('[data-loss-exp-'+k+']')};}
const set=($,k,v)=>{const e=$('[data-lab-field="'+k+'"]');e.value=v;e.emit('input');};
test('VISUAL06: five active-watt rows use one absolute scale and preserve the model power balance',()=>{
 const {q,L,s}=setup();a.ok(q('chart'));const keys=['current','0','50','100','150'];const rows=[s.last,...[0,50,100,150].map(loadPct=>L.calcTransformer({...s,loadPct}))];const scale=Number(q('chart').getAttribute('data-scale-w'));near(scale,Math.max(1,...rows.map(r=>r.pinW)));
 for(const [i,k] of keys.entries()){const r=rows[i];let x=12;for(const [key,v] of [['output',r.poutW],['core',r.coreLoss],['copper',r.copperLoss]]){const el=q(k+'-'+key);near(Number(el.getAttribute('data-w')),v);near(Number(el.getAttribute('x')),x);near(Number(el.getAttribute('width')),208*v/scale);x+=208*v/scale;}near(x-12,208*r.pinW/scale);near(Number(q(k+'-total').getAttribute('data-w')),r.pinW);for(const [m,v] of [['i2',r.i2],['v2',r.v2],['copper',r.copperLoss],['eta',r.actualEfficiency]])near(Number(q('table-'+k+'-'+m).getAttribute('data-value')),v);}
 L.close();
});
test('VISUAL06: actual secondary RMS current, not percent VA, controls the copper-loss parabola',()=>{
 const {q,s,L}=setup();a.ok(q('curve'));q('load-50').click();const rated=L.calcTransformer({...s,loadPct:100});const r=s.last,ratio=r.i2/rated.i2;near(Number(q('curve-point').getAttribute('data-i-rel')),ratio);near(Number(q('curve-point').getAttribute('data-w')),r.copperLoss);near(r.copperLoss,rated.copperLoss*ratio**2);a.notEqual(ratio,.5);a.match(q('square').textContent,/I²/);a.ok(q('square').textContent.includes(ratio.toLocaleString('tr-TR',{maximumFractionDigits:4}))); q('load-100').click();near(Number(q('curve-point').getAttribute('data-i-rel')),1);L.close();
});
test('VISUAL06: load controls, RMS currents, voltage drop and efficiency are live and preserve other inputs',()=>{
 const {q,s,L,$}=setup();a.ok(q('load-0'));const prior={...s};for(const v of [0,50,100,150]){q('load-'+v).click();const r=s.last;near(s.loadPct,v);for(const k of ['n1','n2','vin','freq','pf','ratedVA','coreLossW','efficiency','regulationPct','coreAreaCm2','bMax','magnetizingPct'])near(s[k],prior[k]);for(const [k,val] of [['i1',r.i1],['i2',r.i2],['drop',r.v2Ideal-r.v2],['eta',r.actualEfficiency]])near(Number(q('live-'+k).getAttribute('data-value')),val);a.equal(q('load-'+v).getAttribute('aria-pressed'),'true');near(Number($('[data-lab-field="loadPct"]').value),v);}
 a.match(q('status').textContent,/Aşırı yük/);q('load-0').click();a.match(q('status').textContent,/Boşta/);near(s.last.i2,0);a.ok(s.last.i1>0);L.close();
});
test('VISUAL06: changing power factor shows W versus VA without changing secondary RMS current or copper loss',()=>{
 const {q,s,L}=setup();a.ok(q('pf-80'));q('load-100').click();q('pf-100').click();const r=s.last;q('pf-80').click();near(s.pf,.8);near(s.last.soutVA,r.soutVA);near(s.last.i2,r.i2);near(s.last.copperLoss,r.copperLoss);near(s.last.poutW,.8*r.poutW);a.ok(s.last.actualEfficiency<r.actualEfficiency);a.match(q('pf-note').textContent,/VA.*W/);L.close();
});
test('VISUAL06: unpowered or inconsistent loss budget cannot show a meaningful I²R curve or stale efficiency',()=>{
 const {q,$,s,L}=setup();a.ok(q('curve'));set($,'vin',0);a.match(q('status').textContent,/Besleme yok/);for(const k of ['current','0','50','100','150'])for(const p of ['output','core','copper'])near(Number(q(k+'-'+p).getAttribute('width')),0);a.equal(q('live-eta').getAttribute('data-value'),'');a.equal(q('curve-point').getAttribute('visibility'),'hidden');a.equal(q('load-100').disabled,true);const before=s.loadPct;q('load-100').click();near(s.loadPct,before);set($,'vin',230);set($,'efficiency',100);a.match(q('status').textContent,/bütçe.*uyumsuz/i);a.equal(q('curve-point').getAttribute('visibility'),'hidden');a.equal(q('quiz-four').disabled,true);set($,'coreLossW',0);a.equal(q('quiz-four').disabled,true);set($,'efficiency',92);a.equal(q('quiz-four').disabled,false);L.close();
});
test('VISUAL06: prediction feedback resets on parameter changes and saturation is not called physical validation',()=>{
 const {q,$,s,L}=setup();a.ok(q('quiz-four'));q('quiz-two').click();a.match(q('answer').textContent,/Tekrar/);q('quiz-four').click();a.match(q('answer').textContent,/Doğru/);set($,'pf',.7);a.equal(q('answer').textContent,'');a.equal(q('quiz-four').getAttribute('aria-pressed'),'false');set($,'freq',10);a.equal(s.last.saturation,true);a.match(q('status').textContent,/Doyum.*matematiksel/);L.close();
});
