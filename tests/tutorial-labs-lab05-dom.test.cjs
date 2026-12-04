'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('LAB05 DOM: phase reversal exchanges curves; no supply zeros vector and DC hides phase experiment',()=>{
 const { $,window:w}=createApp({dashboard:true});$('#tutorialLabPanel').scrollIntoView=()=>{};w.DTSTutorialLabs.open('motor');
 const q=k=>$('[data-phase-'+k+']');const u=q('u').getAttribute('points'),v=q('v').getAttribute('points'),z=q('w').getAttribute('points');
 assert.match(q('sequence').textContent,/U-V-W/);$('[data-lab-preset="motor-reverse"]').click();assert.match(q('sequence').textContent,/U-W-V/);assert.equal(q('u').getAttribute('points'),u);assert.equal(q('v').getAttribute('points'),z);assert.equal(q('w').getAttribute('points'),v);
 const voltage=$('[data-lab-field="voltage"]');voltage.value=0;voltage.emit('input');assert.equal(Number(q('vector').getAttribute('x2')),80);assert.equal(Number(q('vector').getAttribute('y2')),70);assert.equal(q('vector-tip').style.display,'none');assert.match(q('description').textContent,/Besleme yok/);
 $('[data-lab-preset="motor-dc"]').click();assert.equal(q('visual').hidden,true);w.DTSTutorialLabs.close();
});
