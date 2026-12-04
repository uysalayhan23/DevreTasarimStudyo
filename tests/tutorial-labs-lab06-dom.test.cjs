'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('LAB06 DOM: star gating, softstarter voltage, torque threshold, VFD no invented data and DC hides',()=>{
 const {$,window:w}=createApp({dashboard:true});$('#tutorialLabPanel').scrollIntoView=()=>{};w.DTSTutorialLabs.open('motor');
 const q=k=>$('[data-starter-'+k+']'),set=(k,v)=>{const el=$('[data-lab-field="'+k+'"]');el.value=v;el.emit('input');};
 a.equal(q('star-i-text').textContent,'—');set('starterDeltaEligible','yes');a.equal(Number(q('star-i').getAttribute('width')),70);set('starterVoltagePct',50);a.equal(Number(q('soft-i').getAttribute('width')),105);a.equal(Number(q('soft-t').getAttribute('width')),52.5);set('starterLoadPct',100);a.match(q('summary').textContent,/Yıldız: ilk hareket için tork yetersiz/);a.equal(q('vfd-i-text').textContent,'—');$('[data-lab-preset="motor-dc"]').click();a.equal(q('visual').hidden,true);w.DTSTutorialLabs.close();
});
