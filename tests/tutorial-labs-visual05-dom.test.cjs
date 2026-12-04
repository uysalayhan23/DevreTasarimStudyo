'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-8*Math.max(1,Math.abs(y)),`${x} != ${y}`);
function setup(){const e=createApp({dashboard:true});e.$('#tutorialLabPanel').scrollIntoView=()=>{};e.window.DTSTutorialLabs.open('transformer');const q=k=>e.$('[data-density-'+k+']');return {...e,q,s:e.window.DTSTutorialLabs.state.transformer,L:e.window.DTSTutorialLabs};}
const set=($,k,v)=>{const e=$('[data-lab-field="'+k+'"]');e.value=v;e.emit('input');};
test('VISUAL05: common Tesla scale and Bmax line are bound to the actual calculation',()=>{
 const {q,s,L}=setup();a.ok(q('chart'));q('example').click();const r=s.last;
 near(r.fluxDensity,230/(4.44*50*500*.002));const expect=[r.fluxDensity,2*r.fluxDensity,r.fluxDensity/2,r.fluxDensity];const scale=Number(q('chart').getAttribute('data-scale-t'));near(scale,Math.max(r.bMax,...expect));
 for(const [i,k] of ['current','frequency','area','vf'].entries()){near(Number(q(k).getAttribute('data-b-t')),expect[i]);near(Number(q(k).getAttribute('width')),220*expect[i]/scale);}
 near(Number(q('limit').getAttribute('x1')),12+220*r.bMax/scale);a.equal(q('frequency').getAttribute('data-risk'),'true');a.equal(q('vf').getAttribute('data-risk'),'false');a.match(q('formula').textContent,/4,44/);L.close();
});
test('VISUAL05: controlled changes affect only intended primary parameters; fixed V/f preserves B',()=>{
 const {q,s,L}=setup();a.ok(q('apply-frequency'));q('example').click();const initial={...s};const base=s.last.fluxDensity;q('apply-frequency').click();near(s.freq,25);near(s.vin,230);near(s.last.fluxDensity,2*base);a.equal(s.last.saturation,true);a.match(q('status').textContent,/doğrusal.*gerçek/i);
 q('example').click();q('apply-area').click();near(s.coreAreaCm2,40);near(s.last.fluxDensity,base/2);q('example').click();q('apply-vf').click();near(s.freq,25);near(s.vin,115);near(s.last.fluxDensity,base);for(const k of ['n2','ratedVA','loadPct','pf','efficiency','regulationPct','coreLossW','magnetizingPct'])near(s[k],initial[k]);L.close();
});
test('VISUAL05: signed instantaneous B follows phase, not a material saturation curve',()=>{
 const {q,$,s,L,tick,frames}=setup();a.ok(q('instant'));q('example').click();$('[data-transformer-phase-reset]').click();for(let i=0;i<4;i++){const expected=L.transformerFrame(s.last,s.phase).flux/(s.last.coreAreaCm2*1e-4);near(Number(q('instant').getAttribute('data-b-t')),expected);$('[data-transformer-phase-step]').click();}a.equal(frames.size,0);$('[data-lab-sim-toggle]').click();tick(100);tick(100);near(Number(q('instant').getAttribute('data-b-t')),L.transformerFrame(s.last,s.phase).flux/(s.last.coreAreaCm2*1e-4));L.close();a.equal(frames.size,0);
});
test('VISUAL05: no supply and nonrepresentable half/double controls fail closed',()=>{
 const {q,$,s,L}=setup();a.ok(q('apply-area'));q('example').click();set($,'freq',19);set($,'coreAreaCm2',300);set($,'vin',231);for(const k of ['frequency','area','vf']){a.equal(q('apply-'+k).disabled,true);q('apply-'+k).click();a.equal(q(k).getAttribute('width'),'0');}near(s.freq,19);near(s.coreAreaCm2,300);near(s.vin,231);set($,'vin',0);a.match(q('status').textContent,/Besleme yok/);near(Number(q('current').getAttribute('width')),0);near(Number(q('instant').getAttribute('data-b-t')),0);a.equal(q('quiz-double').disabled,true);L.close();
});
test('VISUAL05: learner feedback and threshold are recalculated, with no stale answer',()=>{
 const {q,$,s,L}=setup();a.ok(q('quiz-double'));q('example').click();q('quiz-same').click();a.match(q('answer').textContent,/Tekrar/);q('quiz-double').click();a.match(q('answer').textContent,/Doğru/);set($,'bMax',.5);a.equal(s.last.saturation,true);a.equal(q('current').getAttribute('data-risk'),'true');a.match(q('status').textContent,/Doyum/);a.equal(q('answer').textContent,'');a.equal(q('quiz-double').getAttribute('aria-pressed'),'false');L.close();
});
