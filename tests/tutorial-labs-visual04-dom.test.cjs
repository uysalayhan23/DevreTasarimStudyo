'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-8,`${x} != ${y}`);
const setup=()=>{const e=createApp({dashboard:true});e.$('#tutorialLabPanel').scrollIntoView=()=>{};e.window.DTSTutorialLabs.open('transformer');return e;};
const set=($,k,v)=>{const el=$('[data-lab-field="'+k+'"]');el.value=v;el.emit('input');};
test('VISUAL04: representative winding bands and common voltage scale follow actual ratio',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-transformer-ratio-'+k+']');a.ok(q('chart'));const s=w.DTSTutorialLabs.state.transformer;
 for(const preset of ['step-down','step-up','isolation']){$('[data-lab-preset="'+preset+'"]').click();const r=s.last,n1=Number($('[data-t-winding-primary]').getAttribute('data-bands')),n2=Number($('[data-t-winding-secondary]').getAttribute('data-bands'));a.ok(n1>=2&&n1<=12&&n2>=2&&n2<=12);a.equal(Math.sign(n2-n1),Math.sign(r.n2-r.n1));const max=Math.max(r.vin,r.v2Ideal,r.v2);near(Number(q('primary').getAttribute('width')),230*r.vin/max);near(Number(q('ideal').getAttribute('width')),230*r.v2Ideal/max);near(Number(q('loaded').getAttribute('width')),230*r.v2/max);a.match(q('formula').textContent,/N₂\/N₁/);}
 w.DTSTutorialLabs.close();
});
test('VISUAL04: quarter-cycle controls pause RAF and match Faraday phase and cursor',()=>{
 const {$,window:w,tick,frames}=setup(),q=k=>$('[data-transformer-phase-'+k+']');a.ok(q('step'));const s=w.DTSTutorialLabs.state.transformer;q('reset').click();$('[data-lab-sim-toggle]').click();tick(100);q('reset').click();a.equal(frames.size,0);near(s.phase,0);for(let i=1;i<=4;i++){q('step').click();near(s.phase,(i*Math.PI/2)%(2*Math.PI));const f=w.DTSTutorialLabs.transformerFrame(s.last,s.phase);near(Number(q('chart').getAttribute('data-flux-mwb')),f.flux*1000);near(Number(q('chart').getAttribute('data-primary-v')),f.v1);near(Number(q('chart').getAttribute('data-secondary-v')),f.v2);near(Number($('[data-wave-cursor]').getAttribute('x1')),24+272*(i%4)/4);a.equal(frames.size,0);}
 w.DTSTutorialLabs.close();
});
test('VISUAL04: ratio experiment adjusts only secondary turns and explains ideal versus loaded voltage',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-transformer-ratio-'+k+']');a.ok(q('double'));const s=w.DTSTutorialLabs.state.transformer;set($,'n1',500);set($,'n2',250);const before={...s.last};q('double').click();near(s.last.n2,500);near(s.last.v2Ideal,2*before.v2Ideal);for(const k of ['n1','vin','freq','loadPct','ratedVA','pf','phiMax'])near(s.last[k],before[k]);q('quiz-same').click();a.match(q('answer').textContent,/Tekrar/);q('quiz-double').click();a.match(q('answer').textContent,/Doğru/);a.equal(q('quiz-double').getAttribute('aria-pressed'),'true');set($,'n2',6000);a.equal(q('double').disabled,true);q('double').click();near(s.last.n2,6000);w.DTSTutorialLabs.close();
});
test('VISUAL04: zero voltage and saturation do not present misleading validated transfer',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-transformer-ratio-'+k+']'),p=k=>$('[data-transformer-phase-'+k+']');a.ok(q('status'));const s=w.DTSTutorialLabs.state.transformer;set($,'vin',0);for(const k of ['primary','ideal','loaded'])near(Number(q(k).getAttribute('width')),0);a.equal(p('step').disabled,true);a.equal(q('quiz-double').disabled,true);const before=s.phase;p('step').click();near(s.phase,before);a.match(q('status').textContent,/Besleme yok/);$('[data-lab-preset="freq-drop"]').click();a.equal(s.last.saturation,true);a.match(q('status').textContent,/Doyum/);a.equal(q('chart').getAttribute('data-linear-valid'),'false');a.equal(q('quiz-double').disabled,true);w.DTSTutorialLabs.close();
});
test('VISUAL04: winding controls use integer turns and exact halving never invents a fractional winding',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-transformer-ratio-'+k+']'),s=w.DTSTutorialLabs.state.transformer;
 a.equal($('[data-lab-field="n1"]').getAttribute('step'),'1');a.equal($('[data-lab-field="n2"]').getAttribute('step'),'1');set($,'n2',105);a.equal(q('half').disabled,true);q('half').click();near(s.last.n2,105);set($,'n2',104);a.equal(q('half').disabled,false);q('half').click();near(s.last.n2,52);w.DTSTutorialLabs.close();
});
