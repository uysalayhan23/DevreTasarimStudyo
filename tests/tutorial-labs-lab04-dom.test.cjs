'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('LAB04 DOM: load graph follows controls and refuses out-of-model prediction',()=>{
 const a=createApp({dashboard:true}),{$,window:w}=a,p=$('#tutorialLabPanel');p.scrollIntoView=()=>{};w.DTSTutorialLabs.open('motor');
 const load=$('[data-lab-field="loadPct"]'),v=$('[data-lab-field="voltage"]');
 load.value=50;load.emit('input');const r=w.DTSTutorialLabs.state.motor.last;assert.equal(r.loadPct,50);assert.match($('[data-load-explanation]').textContent,/Yük %50/);assert.ok($('[data-load-speed-path]').getAttribute('d').startsWith('M'));assert.ok($('[data-load-torque-path]').getAttribute('d').startsWith('M'));assert.equal(Number($('[data-load-cursor]').getAttribute('x1')),116);
 v.value=80;v.emit('input');assert.equal(w.DTSTutorialLabs.state.motor.last.speed,null);assert.equal($('[data-motor-rpm]').textContent,'—');assert.equal($('[data-load-speed-dot]').style.display,'none');assert.match($('[data-motor-warning]').textContent,/Eğitim modeli dışında/);assert.match($('[data-load-explanation]').textContent,/motorun durduğunun kanıtı değildir/);
 v.value=0;v.emit('input');assert.equal($('[data-motor-rpm]').textContent,'0');assert.match($('[data-load-explanation]').textContent,/Besleme yok/);
 $('[data-lab-preset="motor-dc"]').click();assert.equal($('[data-motor-load-visual]').hidden,true);w.DTSTutorialLabs.close();
});
