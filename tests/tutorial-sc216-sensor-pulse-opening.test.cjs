'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum:L,make}=openingGate();
const specs=[['panel-power-systems-src-03',6],...[[38,5],[39,7],[46,6],[48,8],[49,7],[50,19]].map(([n,w])=>['sensor-analog-apps-outline-'+String(n).padStart(3,'0'),w]),...[[40,7],[41,15],[42,12],[43,7],[46,14]].map(([n,w])=>['electronic-component-basics-outline-'+String(n).padStart(3,'0'),w]),['oscillator-filter-apps-outline-043',15],['oscillator-filter-apps-outline-044',19]];
const err=/Özgün pano\/sensör\/darbe kaynak devresi veya kabul sınırı değişmiş/;
const rejects=(id,mutate)=>{const l=structuredClone(L.byId[id]);mutate(l);assert.throws(()=>make(l),err,id);};
test('14 authored panel sensor and pulse lessons keep their original wiring and review',()=>{
 for(const [id,n] of specs){const l=L.byId[id];assert.ok(l,id);const before=JSON.stringify(l);assert.equal(l.project.wires.length,n,id);assert.equal(l.steps.length,n,id);assert.equal(l.pedagogyReview.physicalAcceptance,false,id);assert.equal(l.pedagogyReview.windowsVisualAcceptance,false,id);assert.equal(make(l).wires.length,n,id);assert.equal(JSON.stringify(l),before,id);}
});
for(const [id,n] of specs)test(id+' rejects all missing leads, terminal mutations and false acceptance',()=>{
 for(let i=0;i<n;i++){rejects(id,l=>l.project.wires.splice(i,1));rejects(id,l=>l.project.wires[i].to.p='UNKNOWN');rejects(id,l=>l.steps[i].to.p='UNKNOWN');}
 for(let i=0;i<L.byId[id].project.components.length;i++){rejects(id,l=>l.project.components[i].ref='UNKNOWN');rejects(id,l=>l.materials[i].typeId='UNKNOWN');}
 rejects(id,l=>l.project.wires[0].id=l.project.wires[1].id);
 rejects(id,l=>l.pedagogyReview.physicalAcceptance=true);
 rejects(id,l=>l.pedagogyReview.windowsVisualAcceptance=true);
 rejects(id,l=>l.pedagogyReview.independentPedagogicalAcceptance=true);
 rejects(id,l=>l.pedagogyReview.electricalSafetyAcceptance=true);
});
test('555 reset/trigger and current loop resistance cannot be substituted',()=>{
 rejects('oscillator-filter-apps-outline-043',l=>l.project.wires.find(w=>w.to.p==='RESET').from.p='M');
 rejects('oscillator-filter-apps-outline-044',l=>l.project.wires.find(w=>w.to.p==='TRIG').from.p='3');
 rejects('sensor-analog-apps-outline-048',l=>l.project.components.find(c=>c.id==='rout').resistance=100);
 rejects('sensor-analog-apps-outline-046',l=>l.pedagogyReview.sensorCalibrationAcceptance=true);
});

test('SC216 native editable button/lamp working copy: truth table and independent six lead faults',()=>{
 const Sim=require('../dist/simulation.js'),defs=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs').catalog();
 const l=L.byId['panel-power-systems-src-03'],original=JSON.stringify(l),p=make(l);
 const part=(q,id)=>q.components.find(c=>c.id===id);
 function solve(q,no,nc,green,red,now){
  part(q,'no').state=no;part(q,'nc').state=nc;
  const result=Sim.solve(q,defs,{now});assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  assert.equal(part(q,'green')._active,green);assert.equal(part(q,'red')._active,red);
 }
 for(const [i,[no,nc]] of [[false,false],[true,false],[true,true],[false,true],[false,false]].entries())solve(p,no,nc,no,!nc,i*100);
 for(let i=0;i<6;i++){
  const copy=make(l);copy.wires.splice(i,1);solve(copy,true,false,i>=3,i<3,0);
 }
 assert.equal(JSON.stringify(l),original,'authored source must stay unchanged');
 assert.notEqual(l.pedagogyReview.electricalSafetyAcceptance,true);
 assert.equal(l.pedagogyReview.panelEngineeringAcceptance,false);
});
