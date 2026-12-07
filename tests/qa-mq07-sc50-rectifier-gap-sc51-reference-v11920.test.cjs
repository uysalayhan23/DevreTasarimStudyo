'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Simulation=require('../dist/simulation.js');
test('SC50 existing precision half-wave rectifier solver deficit is reproduced, not accepted',()=>{
 const lesson=QA.curriculum().byId['opamp-apps-src-15'],defs=QA.catalog();
 assert.equal(lesson.kind,'wiring');
 assert.ok(lesson.project.components.some(x=>x.typeId==='lm358p-dip8'));
 assert.ok(lesson.project.components.some(x=>x.typeId==='1n4148-do35'));
 // Historical test identity retained; the earlier all-zero defect is no longer the expected result.
 const rows=[];
 for(const pct of [0,25,50,75,100]){
  const p=structuredClone(lesson.project);
  p.components.find(x=>x.id==='rv1').potentiometer=pct;
  const result=Simulation.solve(p,defs,{now:0});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit);
  rows.push({v:p.components.find(x=>x.id==='v1')._voltageValue,forward:p.components.find(x=>x.id==='d1')._diodeForward});
 }
 assert.ok(rows[0].v>rows[1].v+1&&rows[1].v>1);
 assert.deepEqual(rows.map(x=>x.forward),[true,true,false,false,false]);
 assert.ok(rows.slice(2).every(x=>Math.abs(x.v)<0.1));
 const negative=structuredClone(lesson.project);negative.components.find(x=>x.id==='rv1').potentiometer=25;
 let n=0;for(const w of negative.wires)for(const end of [w.from,w.to])if(end.c==='d1'){assert.ok(['A','K'].includes(end.p));end.p=end.p==='A'?'K':'A';n++;}assert.ok(n>=3);
 const result=Simulation.solve(negative,defs,{now:0});
 assert.ok(!result.stable||result.blocked||result.shortCircuit||result.oscillating||Math.abs(negative.components.find(x=>x.id==='v1')._voltageValue-rows[1].v)>1||negative.components.find(x=>x.id==='d1')._diodeForward!==true);
 assert.equal(lesson.pedagogyReview.physicalAcceptance,false);
 assert.equal(lesson.pedagogyReview.dcTransferAccepted,false);
 assert.equal(lesson.pedagogyReview.acWaveformAcceptance,false);
});
test('SC51 instrumentation amplifier stays reference-only without inventing complete topology',()=>{
 const lesson=QA.curriculum().byId['opamp-apps-src-16'];
 assert.equal(lesson.kind,'quiz');
 assert.equal(lesson.project.wires.length,0);
 assert.ok(lesson.project.components.some(x=>x.typeId==='lm358p-dip8'));
});
