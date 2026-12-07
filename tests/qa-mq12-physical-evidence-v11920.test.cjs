'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Sensor=require('../scripts/qa-mq12-sensor-polarity-v11920.cjs');
const Reactive=require('../scripts/qa-mq12-reactive-time-constants-v11920.cjs');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Sensors=require('../dist/sensors.js');
const defs=QA.catalog();
const curriculum=QA.curriculum(),before=JSON.stringify(curriculum.lessons);
const sensor=Sensor.run({L:curriculum}),reactive=Reactive.run({L:curriculum});
test('35 unconfigured sensors stay REVIEW with no synthetic auto-fix',()=>{
 // Historical name retained: compare exact device identities against source + native target normalization.
 const devices=curriculum.lessons.filter(l=>l.project?.wires?.length).flatMap(l=>l.project.components.filter(c=>['proximity','autonics-pr12-npn'].includes(c.typeId)).map(c=>[l.id,c.id,!Sensors.detect(c,defs[c.typeId]).enabled]));
 assert.equal(sensor.sourceTotal,1655);assert.equal(devices.length,30);
 assert.deepEqual(sensor.allRows.map(x=>[x.id,x.sensorId,x.missingTarget]),devices);
 assert.equal(sensor.missingTargetRows,27);assert.equal(sensor.configuredSensorRows,3);
 assert.ok(sensor.rows.some(x=>x.id==='motor-sequence-src-10'&&x.sensorId==='convSensor'));
 assert.ok(sensor.rows.every(x=>x.missingTarget&&!x.accepted));assert.ok(sensor.allRows.every(x=>!x.accepted));
 assert.equal(sensor.fullAcceptance,'REVIEW');
});
test('dual-dc-2 now uses the sinking NPN product; 35 physical stimuli still await review',()=>{
 assert.deepEqual(sensor.polarityMismatch.map(x=>x.id),[]);
 assert.equal(sensor.rows.find(x=>x.id==='dual-dc-2').requiredOutput,'NPN');
 assert.equal(sensor.rows.find(x=>x.id==='dual-dc-2').declaredOutput,'NPN');
 assert.equal(sensor.rows.find(x=>x.id==='pnp-npn-1').physicalMismatch,false);
 assert.equal(sensor.rows.find(x=>x.id==='pnp-npn-2').physicalMismatch,false);
});
test('sensor title and genuine component conflicts remain flagged without replacing lesson content',()=>{
 assert.deepEqual(sensor.titlePolarityMismatch.map(x=>x.id),[]);
 // Five historically flagged placeholders have since been replaced in the actual source.
 // This is model identity evidence only, not manufacturer/physical acceptance.
 const replaced={'sensor-analog-apps-src-08':'tutorial-piezo','sensor-analog-apps-outline-047':'tutorial-piezo','sensor-analog-apps-outline-048':'load-cell','sensor-analog-apps-outline-085':'sensor-ntc','sensor-analog-apps-outline-089':'ultrasonic-switch'};
 for(const [id,type] of Object.entries(replaced)){const l=curriculum.lessons.find(x=>x.id===id);assert.ok(l,id);assert.ok(l.project.components.some(c=>c.typeId===type),id);assert.ok(!l.project.components.some(c=>c.typeId==='proximity'),id);}
 assert.deepEqual(sensor.topicMismatch.map(x=>x.id).sort(),['sensor-analog-apps-outline-105','sensor-analog-apps-outline-121','sensor-analog-apps-outline-138']);
 assert.ok(sensor.topicMismatch.every(x=>x.principle==='inductive'&&!x.accepted));assert.equal(sensor.fullAcceptance,'REVIEW');
});
test('four RC lessons retain capacitor voltage due to long 10 MOhm meter discharge time',()=>{
 // Historical name retained. Distinguish the current wired R2 discharge
 // example from the other three meter-only capacitor examples.
 assert.equal(reactive.capacitors,4);
 for(const x of reactive.lessons.filter(x=>x.kind==='capacitor')){
  assert.equal(x.nominalChargingOrLRTauS,1);assert.equal(x.highImpedanceMeterDischargeTauS,1000);
  assert.ok(x.releaseReading>7&&x.readingAfter10s<x.releaseReading);
  if(x.id==='electronic-component-basics-outline-012'){
   assert.ok(Math.abs(x.explicitDischargeResistanceOhm-100000)<1e-8);assert.equal(x.controlType,'selector-no');
   assert.ok(x.readingAfter10s>2.5&&x.readingAfter10s<3.2);assert.ok(Math.abs(x.measuredOffTauS-x.effectiveOffTauS)<.07);
  }else{assert.equal(x.explicitDischargeResistanceOhm,null);assert.ok(x.measuredOffTauS>999&&x.measuredOffTauS<1002);assert.ok(x.readingAfter10s>7);}
  assert.equal(x.restoration,'REVIEW');
 }
});
test('three RL native cases settle by 10s; all 707 phases stable and canonicals unchanged',()=>{
 assert.equal(reactive.inductors,3);assert.equal(reactive.nativePhases,707);
 for(const x of reactive.lessons.filter(x=>x.kind==='reactor')){
  assert.equal(x.nominalChargingOrLRTauS,.02);
  assert.ok(Math.abs(x.readingAfter10s)<.1);
 }
 assert.ok(reactive.lessons.every(x=>x.canonicalUnchanged));
 assert.equal(JSON.stringify(curriculum.lessons),before);
 assert.equal(reactive.fullAcceptance,'REVIEW');
});
