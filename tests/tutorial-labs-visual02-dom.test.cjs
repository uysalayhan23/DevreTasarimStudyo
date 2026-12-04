'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
const near=(x,y)=>a.ok(Math.abs(x-y)<1e-7,`${x} != ${y}`);
function setup(){const env=createApp({dashboard:true});env.$('#tutorialLabPanel').scrollIntoView=()=>{};env.window.DTSTutorialLabs.open('motor');return env;}
const angle=el=>Number(el.getAttribute('transform').match(/^rotate\(([-\d.]+)/)[1]);
test('VISUAL02: individual signed winding vectors sum to the displayed resultant, at each of six electrical steps',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-phase-'+k+']');a.ok(q('step'));a.ok(q('reset'));q('reset').click();
 for(let i=0;i<6;i++){
  const f=w.DTSTutorialLabs.motorPhaseFrame(w.DTSTutorialLabs.state.motor.last,w.DTSTutorialLabs.state.motor.fieldAngle);
  const vectors=['u','v','w'].map(k=>q('component-'+k));for(const v of vectors)a.ok(v);
  near(vectors.reduce((s,v)=>s+Number(v.getAttribute('x2'))-80,0),Number(q('vector').getAttribute('x2'))-80);
  near(vectors.reduce((s,v)=>s+Number(v.getAttribute('y2'))-70,0),Number(q('vector').getAttribute('y2'))-70);
  near(f.theta*180/Math.PI,i*60);near(Math.hypot(f.x,f.y),1);a.match(q('angles').textContent,/Elektriksel/);q('step').click();
 }near(angle($('[data-motor-field]')),180);w.DTSTutorialLabs.close();
});
test('VISUAL02: stepping pauses the clock, respects pole pairs and reverses physical rotation',()=>{
 const {$,window:w,tick,frames}=setup(),q=k=>$('[data-phase-'+k+']');a.ok(q('step'));const set=(k,v)=>{const el=$('[data-lab-field="'+k+'"]');el.value=v;el.emit('input');};
 $('[data-lab-sim-toggle]').click();tick(16);tick(80);a.ok(frames.size);q('reset').click();a.equal(frames.size,0);near(angle($('[data-motor-field]')),0);
 set('poles',4);q('step').click();near(angle($('[data-motor-field]')),30);const r=w.DTSTutorialLabs.state.motor.last;near(angle($('[data-motor-rotor]')),30*r.speed/r.synchronousSpeed);
 set('poles',8);q('reset').click();q('step').click();near(angle($('[data-motor-field]')),15);
 $('[data-lab-preset="motor-reverse"]').click();q('reset').click();q('step').click();near(angle($('[data-motor-field]')),-15);a.match(q('sequence').textContent,/U-W-V/);a.equal(frames.size,0);w.DTSTutorialLabs.close();
});
test('VISUAL02: no supply and DC cannot advance the field, invalid rotor estimate remains frozen',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-phase-'+k+']');a.ok(q('step'));const set=(k,v)=>{const el=$('[data-lab-field="'+k+'"]');el.value=v;el.emit('input');};q('reset').click();set('voltage',80);q('step').click();near(angle($('[data-motor-rotor]')),0);a.notEqual(angle($('[data-motor-field]')),0);
 set('voltage',0);const before=angle($('[data-motor-field]'));q('step').click();near(angle($('[data-motor-field]')),before);for(const k of ['u','v','w']){near(Number(q('component-'+k).getAttribute('x2')),80);near(Number(q('component-'+k).getAttribute('y2')),70);}a.equal(q('step').disabled,true);
 $('[data-lab-preset="motor-dc"]').click();a.equal(q('visual').hidden,true);const dcBefore=angle($('[data-motor-rotor]'));q('step').click();near(angle($('[data-motor-rotor]')),dcBefore);w.DTSTutorialLabs.close();
});
test('VISUAL02: prediction feedback explains pole doubling without altering the experiment',()=>{
 const {$,window:w}=setup(),q=k=>$('[data-phase-'+k+']');a.ok(q('answer'));const s=w.DTSTutorialLabs.state.motor,before=JSON.stringify(s.last);
 $('[data-phase-quiz="same"]').click();a.match(q('answer').textContent,/Tekrar düşün/);a.equal($('[data-phase-quiz="same"]').getAttribute('aria-pressed'),'true');
 $('[data-phase-quiz="half"]').click();a.match(q('answer').textContent,/Doğru.*yarıya/);a.equal($('[data-phase-quiz="same"]').getAttribute('aria-pressed'),'false');a.equal($('[data-phase-quiz="half"]').getAttribute('aria-pressed'),'true');
 a.equal(JSON.stringify(s.last),before);a.equal(s.fieldAngle,0);w.DTSTutorialLabs.close();
});
