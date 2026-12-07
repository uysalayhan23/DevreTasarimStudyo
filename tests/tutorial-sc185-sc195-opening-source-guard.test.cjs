'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum:L,make}=openingGate();
const numbers=[4,5,6,12,13,14];
const lesson=n=>L.byId['plc-hardware-programming-src-'+String(n).padStart(2,'0')];
const part=(p,id)=>p.components.find(c=>c.id===id);
test('SC185–195 six canonical PLC authored sources remain openable with no implicit Ladder',()=>{
 for(const n of numbers){const l=lesson(n),p=make(l);assert.equal(p.wires.length,n===13?22:n===14?30:18);assert.equal(part(p,'plc').ladderProgram,undefined);assert.equal(part(p,'plc').plcProgram,part(l.project,'plc').plcProgram);assert.equal(l.pedagogyReview.physicalAcceptance,false);assert.equal(l.pedagogyReview.plcAdvancedLogicAcceptance,false);}
});
test('SC185–195 authored opening rejects corrupted PLC topology and false program or acceptance',()=>{
 for(const n of numbers){const l=lesson(n);const mutations=[x=>x.project.wires.splice(0,1),x=>{x.project.wires[6].to.p='X10:7'},x=>{part(x.project,'plc').plcProgram='dts-ladder-v1';part(x.project,'plc').ladderProgram={version:1,rungs:[]}},x=>{part(x.project,'ps').dcVoltage=-24},x=>{part(x.project,'start').state=true},x=>{x.pedagogyReview.plcAdvancedLogicAcceptance=true},x=>{x.pedagogyReview.physicalAcceptance=true},x=>{x.steps[0].to.p='X10:2'},x=>{x.materials[1].typeId='resistor'}];
 if(n===14)mutations.push(x=>{x.project.wires.at(-1).to.p='W'},x=>{part(x.project,'ncR').ref='K1'});
 for(const mutate of mutations){const x=structuredClone(l);mutate(x);assert.throws(()=>make(x),/SC185–195.*PLC/,l.id);}
 }
});
