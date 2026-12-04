'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('LAB visual01: the cutaway identifies motor type, pole count and supply state',()=>{
 const { $,window:w}=createApp({dashboard:true});$('#tutorialLabPanel').scrollIntoView=()=>{};w.DTSTutorialLabs.open('motor');
 const svg=()=> $('[data-motor-cutaway]'),body=()=> $('[data-cutaway-body]');
 assert.ok(svg(),'Visible motor section must exist');
 assert.equal(svg().getAttribute('data-motor-type'),'induction');assert.ok($('[data-rotor-cage]'));assert.equal(body().querySelectorAll('[data-field-pole]').length,4);
 const poles=$('[data-lab-field="poles"]');poles.value='6';poles.emit('input');assert.equal(body().querySelectorAll('[data-field-pole]').length,6);assert.match($('[data-motor-cutaway-caption]').textContent,/1[.]?000/);
 $('[data-lab-preset="motor-sync"]').click();assert.equal(svg().getAttribute('data-motor-type'),'synchronous');assert.ok($('[data-rotor-poles]'));assert.equal($('[data-rotor-cage]'),null);assert.equal($('[data-rotor-poles]').querySelectorAll('[data-rotor-pole]').length,4);assert.equal($('[data-rotor-pole]').querySelector('[data-pole-label]').textContent,'S');assert.equal($('[data-field-pole]').querySelector('[data-pole-label]').textContent,'N');
 $('[data-lab-preset="motor-dc"]').click();assert.equal(svg().getAttribute('data-motor-type'),'dc');assert.ok($('[data-commutator]'));assert.ok($('[data-brushes]'));assert.equal(body().querySelectorAll('[data-ac-winding]').length,0);assert.equal(body().querySelectorAll('[data-field-pole]').length,0);assert.match($('[data-motor-cutaway-caption]').textContent,/sabit/);
 const v=$('[data-lab-field="voltage"]');v.value=0;v.emit('input');assert.equal($('[data-dc-field]').getAttribute('opacity'),'0');assert.match($('[data-motor-cutaway-caption]').textContent,/Besleme yok/);w.DTSTutorialLabs.close();
});
test('LAB visual01: field and shaft use the existing model clock, stop and reverse correctly',()=>{
 const { $,window:w,tick,frames}=createApp({dashboard:true});$('#tutorialLabPanel').scrollIntoView=()=>{};w.DTSTutorialLabs.open('motor');
 const shaft=()=>Number($('[data-motor-rotor]').getAttribute('transform').match(/^rotate\(([-\d.]+)/)[1]);
 const field=()=>Number($('[data-motor-field]').getAttribute('transform').match(/^rotate\(([-\d.]+)/)[1]);
 const toggle=$('[data-lab-sim-toggle]');assert.equal(frames.size,0);toggle.click();tick(16);tick(80);assert.ok(field()>shaft()&&shaft()>0);
 const s=shaft(),f=field();toggle.click();tick(100);assert.equal(shaft(),s);assert.equal(field(),f);assert.equal(frames.size,0);
 $('[data-lab-preset="motor-reverse"]').click();toggle.click();tick(16);tick(10);assert.ok(shaft()<s&&field()<f);
 const v=$('[data-lab-field="voltage"]');v.value=80;v.emit('input');const frozen=shaft(),moving=field();tick(20);assert.equal(shaft(),frozen);assert.notEqual(field(),moving);assert.match($('[data-motor-cutaway-caption]').textContent,/bilinmiyor/);
 v.value=0;v.emit('input');const noField=field();tick(20);assert.equal(field(),noField);assert.equal($('[data-motor-field]').getAttribute('opacity'),'0');
 $('[data-lab-preset="motor-dc"]').click();const dcField=$('[data-dc-field]').getAttribute('transform');tick(50);assert.equal($('[data-dc-field]').getAttribute('transform'),dcField);assert.notEqual(shaft(),0);
 w.DTSTutorialLabs.close();assert.equal(frames.size,0);
});
