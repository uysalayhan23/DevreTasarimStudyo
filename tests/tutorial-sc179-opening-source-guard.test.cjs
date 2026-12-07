'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum,make}=openingGate(),l=curriculum.byId['opamp-apps-src-15'];
const fresh=()=>structuredClone(l);
test('SC179 canonical 16-wire LM358/1N4148 source opens without false AC or physical acceptance',()=>{
 const p=make(l);assert.equal(p.components.length,8);assert.equal(p.wires.length,16);assert.equal(p.tutorialLesson.id,l.id);assert.equal(l.pedagogyReview.acWaveformAcceptance,false);assert.equal(l.pedagogyReview.physicalAcceptance,false);
});
test('SC179 opening gate rejects a missing power lead, reversed diode, unverified substitute and forged review',()=>{
 const mutations=[x=>x.project.wires.splice(6,1),x=>{x.project.wires[8].to.p='K'},x=>{x.project.components[5].typeId='resistor'},x=>{x.project.wires[15].to.p='2'},x=>{x.steps[0].to.p='2'},x=>{x.materials[5].typeId='resistor'},x=>{x.pedagogyReview.acWaveformAcceptance=true},x=>{x.pedagogyReview.physicalAcceptance=true}];
 for(const mutate of mutations){const x=fresh();mutate(x);assert.throws(()=>make(x),/SC179.*LM358\/1N4148/);}
});
