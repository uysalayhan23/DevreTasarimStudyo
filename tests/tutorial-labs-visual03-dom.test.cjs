'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-7,`${x} != ${y}`);
const setup=()=>{const e=createApp({dashboard:true});e.$('#tutorialLabPanel').scrollIntoView=()=>{};e.window.DTSTutorialLabs.open('motor');return e;};
const set=($,k,v)=>{const el=$('[data-lab-field="'+k+'"]');el.value=v;el.emit('input');};
const angle=el=>Number(el.getAttribute('transform').match(/^rotate\(([-\d.]+)/)[1]);
test('VISUAL03: common-scale speed bars, numerical lag and torque follow the actual operating point',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-load-lab-'+k+']');a.ok(q('chart'));const s=w.DTSTutorialLabs.state.motor;
 let prev=null;for(const load of [0,50,100,150]){q('preset-'+load).click();const r=s.last;a.equal(r.loadPct,load);a.equal(Number($('[data-lab-field="loadPct"]').value),load);near(Number(q('field-bar').getAttribute('width')),264);near(Number(q('shaft-bar').getAttribute('width')),264*r.speed/r.synchronousSpeed);near(Number(q('lag-arc').getAttribute('data-degrees')),360*r.slipPct/100);near(Number(q('torque-bar').getAttribute('width')),264*r.torque/(1.5*r.ratedTorque));a.match(q('gap').textContent,/dev\/dk/);a.match(q('slip').textContent,/%/);if(prev){a.equal(r.synchronousSpeed,prev.synchronousSpeed);a.ok(r.speed<prev.speed&&r.torque>prev.torque&&r.slipPct>prev.slipPct);}prev=r;}
 a.match(q('status').textContent,/Aşırı yük/);w.DTSTutorialLabs.close();
});
test('VISUAL03: one full mechanical field revolution pauses the clock and advances the shaft by its model ratio',()=>{
 const {$,window:w,tick,frames}=setup(),q=k=>$('[data-load-lab-'+k+']');a.ok(q('turn'));const s=w.DTSTutorialLabs.state.motor;
 for(const poles of [2,4,8]){set($,'poles',poles);$('[data-phase-reset]').click();q('preset-100').click();$('[data-lab-sim-toggle]').click();tick(16);a.ok(frames.size);const r=s.last;const rotor=s.angle,field=s.fieldAngle;q('turn').click();a.equal(frames.size,0);near(angle($('[data-motor-field]')),(field+360)%360);near(angle($('[data-motor-rotor]')),(rotor+360*r.speed/r.synchronousSpeed)%360);}
 $('[data-lab-preset="motor-reverse"]').click();$('[data-phase-reset]').click();q('turn').click();near(s.angle,-360*s.last.speed/s.last.synchronousSpeed%360);w.DTSTutorialLabs.close();
});
test('VISUAL03: unpowered and outside-model states show no invented speed, gap or torque and block mechanical stepping',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-load-lab-'+k+']');a.ok(q('turn'));const s=w.DTSTutorialLabs.state.motor;
 for(const v of [80,0]){set($,'voltage',v);a.equal(q('chart').getAttribute('data-valid'),'false');for(const k of ['field-bar','shaft-bar','torque-bar'])near(Number(q(k).getAttribute('width')),0);a.equal(q('lag-arc').getAttribute('visibility'),'hidden');a.equal(q('field-degrees').textContent,'Alan: —');a.equal(q('turn').disabled,true);a.match(q('status').textContent,v===0?/Besleme yok/:/model dışında/);const before=[s.fieldAngle,s.angle];q('turn').click();a.deepEqual([s.fieldAngle,s.angle],before);}
 $('[data-lab-preset="motor-sync"]').click();a.equal(q('section').hidden,true);$('[data-lab-preset="motor-dc"]').click();a.equal(q('section').hidden,true);w.DTSTutorialLabs.close();
});
test('VISUAL03: compare and predict learning controls do not silently change other motor parameters',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-load-lab-'+k+']');a.ok(q('answer'));const s=w.DTSTutorialLabs.state.motor,before={...s.last};q('preset-100').click();for(const k of ['voltage','freq','poles','ratedKW','direction','ratedSlipPct'])a.equal(s.last[k],before[k]);const snapshot=JSON.stringify(s.last);q('quiz-faster').click();a.match(q('answer').textContent,/Tekrar/);q('quiz-slower').click();a.match(q('answer').textContent,/Doğru/);a.equal(JSON.stringify(s.last),snapshot);a.equal(q('quiz-faster').getAttribute('aria-pressed'),'false');a.equal(q('quiz-slower').getAttribute('aria-pressed'),'true');set($,'voltage',0);a.equal(q('quiz-slower').disabled,true);a.equal(q('quiz-slower').getAttribute('aria-pressed'),'false');w.DTSTutorialLabs.close();
});
