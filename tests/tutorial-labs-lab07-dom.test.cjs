'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {createApp}=require('./helpers/offline-dom.cjs');
test('LAB07 DOM: independent virtual meter updates and zero-input parameter suppression',()=>{
 const {$,window:w}=createApp({dashboard:true});$('#tutorialLabPanel').scrollIntoView=()=>{};w.DTSTutorialLabs.open('transformer');
 const q=k=>$('[data-t-test-'+k+']'),set=(k,v)=>{const el=$('[data-lab-field="'+k+'"]');el.value=v;el.emit('input');};
 a.equal(q('voltage').textContent,'230');a.equal(q('watts').textContent,'10');const original=w.DTSTutorialLabs.state.transformer.last.vin;
 set('testMode','short');a.equal(q('voltage').textContent,'18,4');a.equal(q('watts').textContent,'30');a.match(q('secondary').textContent,/U₂=0 V/);a.equal(w.DTSTutorialLabs.state.transformer.last.vin,original);
 set('testLevel',50);a.equal(q('watts').textContent,'7,5');set('testLevel',0);a.match(q('params').textContent,/Rₖ = — Ω/);a.match(q('explain').textContent,/empedans hesaplanamaz/);w.DTSTutorialLabs.close();
});
