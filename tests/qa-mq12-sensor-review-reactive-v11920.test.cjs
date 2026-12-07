'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Sim=require('../dist/simulation.js');
const L=QA.curriculum(),defs=QA.catalog();
const Sensors=require('../dist/sensors.js');
const targetTypes=['proximity','autonics-pr12-npn'];
const inventory=()=>L.lessons.filter(l=>l.project?.wires?.length).flatMap(l=>l.project.components.filter(c=>targetTypes.includes(c.typeId)).map(c=>({lesson:l,control:c,configured:Sensors.detect(c,defs[c.typeId]).enabled})));
const modelReplacements={'sensor-analog-apps-src-08':'tutorial-piezo','sensor-analog-apps-outline-047':'tutorial-piezo','sensor-analog-apps-outline-048':'load-cell','sensor-analog-apps-outline-085':'sensor-ntc','sensor-analog-apps-outline-089':'ultrasonic-switch'};
const conflictingIds=['sensor-analog-apps-src-08','sensor-analog-apps-outline-047','sensor-analog-apps-outline-048','sensor-analog-apps-outline-085','sensor-analog-apps-outline-089','sensor-analog-apps-outline-105','sensor-analog-apps-outline-121','sensor-analog-apps-outline-138'];
const capacitorIds=['electronic-component-basics-outline-012','electronic-component-basics-outline-106','electronic-component-basics-outline-126','electronic-component-basics-outline-130'];
const inductorIds=['workshop-safety-mechanics-outline-049','workshop-safety-mechanics-outline-127','workshop-safety-mechanics-outline-130'];
test('all 35 sensor-lessons remain without defined physical sensing targets',()=>{
 // Historical name retained; current wired source includes 30 devices, 3 configured virtual targets.
 const all=inventory(),rows=all.filter(x=>!x.configured);
 assert.equal(all.length,30);assert.equal(rows.length,27);
 assert.deepEqual(all.filter(x=>x.configured).map(x=>x.lesson.id).sort(),['measurement-workshop-src-10','sensor-analog-apps-outline-081','sensor-analog-apps-src-13']);
 assert.ok(rows.some(x=>x.lesson.id==='dual-dc-2'));
 assert.ok(rows.some(x=>x.lesson.id==='open-collector-1'));
 assert.ok(rows.some(x=>x.lesson.id==='motor-sequence-src-10'&&x.control.id==='convSensor'));
});
test('eight inductive sensor placeholders for other physical topics require specialist approval',()=>{
 const actual=conflictingIds.map(id=>L.lessons.find(l=>l.id===id));assert.ok(actual.every(Boolean));
 for(const l of actual){
  if(Object.hasOwn(modelReplacements,l.id)){assert.ok(l.project.components.some(x=>x.typeId===modelReplacements[l.id]),l.id+' replacement identity');assert.ok(!l.project.components.some(x=>x.typeId==='proximity'),l.id+' old placeholder remains');}
  else{const c=l.project.components.find(x=>x.typeId==='proximity');assert.ok(c,l.id+' open placed inductive template');assert.equal(defs[c.typeId].sensorPrinciple,'inductive');}
 }
 assert.deepEqual(actual.filter(l=>!Object.hasOwn(modelReplacements,l.id)).map(l=>l.id).sort(),['sensor-analog-apps-outline-105','sensor-analog-apps-outline-121','sensor-analog-apps-outline-138']);
 assert.equal(actual.length,8);
 // All eight still need independent physical evidence; model replacement is not acceptance.
});
test('seven canonical RC/RL lessons: 707 stable phases and no fabricated restoration',()=>{
 let count=0;
 for(const id of [...capacitorIds,...inductorIds]){
  const l=L.lessons.find(x=>x.id===id);assert.ok(l,id);
  const snapshot=JSON.stringify(l.project),p=structuredClone(l.project);
  const sw=p.components.find(c=>['push-no','selector-no'].includes(c.typeId));
  const meter=p.components.find(c=>defs[c.typeId]?.kind==='multimeter'&&c.meterPosition===4);
  const r=p.components.find(c=>defs[c.typeId]?.kind==='resistor');
  const reactive=p.components.find(c=>['capacitor','reactor'].includes(defs[c.typeId]?.kind));
  assert.ok(sw&&meter&&r&&reactive,id);
  let released=null,firstOff=null;
  for(let t=0;t<=10000;t+=100){
   sw.state=t>0&&t<=400;const result=Sim.solve(p,defs,{now:t});
   assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating,id+' '+t);
   assert.ok(Number.isFinite(meter._meter?.value)&&!meter._meter?.warning,id+' valid voltage');
   if(t===400)released=meter._meter.value;if(t===500)firstOff=meter._meter.value;
   count++;
  }
  const v=Number(meter._meter?.value);
  if(capacitorIds.includes(id)){
   assert.equal(r.resistance*reactive.capacitance,1,id+' RC seconds');
   assert.ok(released>7&&v<released,id+' charge and subsequent decay');
   if(id==='electronic-component-basics-outline-012'){
    const rd=p.components.find(c=>c.id==='rd');assert.equal(sw.typeId,'selector-no');assert.equal(rd.resistance,100000);
    for(const pin of ['1','2'])assert.ok(p.wires.some(w=>w.from?.c===rd.id&&w.from.p===pin&&w.to?.c===reactive.id&&w.to.p===pin||w.to?.c===rd.id&&w.to.p===pin&&w.from?.c===reactive.id&&w.from.p===pin));
    const tau=reactive.capacitance/(1/rd.resistance+1/1e7),expected=released*Math.pow(1+.1/tau,-96);
    assert.ok(Math.abs(v-expected)<.01,id+' explicit R2 and meter backward-Euler decay');
   }else assert.ok(v>7,id+' meter-only retained capacitor voltage');
  }else{
   assert.equal(reactive.inductance/r.resistance,.02,id+' L/R seconds');
   assert.ok(firstOff<0,id+' reverse voltage transient');
   assert.ok(Math.abs(v)<.1,id+' inductor settled');
  }
  assert.equal(JSON.stringify(l.project),snapshot,id+' canonical changed');
 }
 assert.equal(count,707);
});

test('35 native sensor circuits: virtual state does not prove a real target',()=>{
 const Sensor=require('../dist/sensors.js');
 let missingTargets=0,stablePhases=0;
 for(const {lesson,control:original} of inventory().filter(x=>!x.configured)){
  missingTargets++;
  const source=JSON.stringify(lesson.project),project=structuredClone(lesson.project);
  const control=project.components.find(c=>c.id===original.id);
  for(const [now,state] of [[0,false],[400,true],[850,false]]){
   control.state=state;
   assert.equal(Sensor.detect(control,defs[control.typeId]).enabled,false,
    lesson.id+' has no physically configured target');
   const r=Sim.solve(project,defs,{now});stablePhases++;
   assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,
    lesson.id+' '+now+' must be solver-stable without physical acceptance');
  }
  assert.equal(JSON.stringify(lesson.project),source,lesson.id+' canonical graph mutated');
 }
 assert.equal(missingTargets,27);
 assert.equal(stablePhases,81);
 // This regression verifies that synthetic state toggles do NOT close sensor QA.
});
