'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('LAB02 DOM: real lab event handlers update core and plot, pause and stop animation',()=>{
 const a=createApp({dashboard:true}),{$,window:w,tick}=a,p=$('#tutorialLabPanel');p.scrollIntoView=()=>{};
 w.DTSTutorialLabs.open('transformer');assert.notEqual($('[data-wave-v1]').getAttribute('points'),$('[data-wave-v2]').getAttribute('points'));
 assert.match($('[data-flux-description]').textContent,/Duraklatılmış/);$('[data-lab-sim-toggle]').click();tick(100);tick(100);let x=$('[data-wave-cursor]').getAttribute('x1');tick(100);assert.notEqual($('[data-wave-cursor]').getAttribute('x1'),x);
 $('[data-lab-sim-toggle]').click();x=$('[data-wave-cursor]').getAttribute('x1');tick(100);assert.equal($('[data-wave-cursor]').getAttribute('x1'),x);
 const v=$('[data-lab-field="vin"]');v.value=0;v.emit('input');assert.equal($('[data-live-v1]').textContent,'0 V');assert.equal($('[data-flux-positive]').getAttribute('opacity'),'0');assert.equal($('[data-flux-negative]').getAttribute('opacity'),'0');
 w.DTSTutorialLabs.close();assert.equal(p.hidden,true);w.DTSTutorialLabs.open('motor');assert.match($('[data-field-legend]').textContent,/kaymadır/);w.DTSTutorialLabs.close();
});
