'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Audit=require('../scripts/qa-mq12-sensor-polarity-v11920.cjs');
const Sensors=require('../dist/sensors.js');
const defs=QA.catalog(),L=QA.curriculum();
const types=['proximity','autonics-pr12-npn'];
const expectedMissing=['bero-1','bero-3','control-combinations-3','dual-dc-2','dual-dc-4','inductive-capacitive-1','motor-sequence-src-10','open-collector-1','open-collector-2','open-collector-3','open-collector-4','pnp-npn-1','pnp-npn-2','pnp-npn-3','pnp-npn-4','sensor-analog-apps-outline-086','sensor-analog-apps-outline-103','sensor-analog-apps-outline-104','sensor-analog-apps-outline-105','sensor-analog-apps-outline-118','sensor-analog-apps-outline-121','sensor-analog-apps-outline-124','sensor-analog-apps-outline-138','source-sink-1','source-sink-2','source-sink-3','source-sink-4'].sort();
const configured=['measurement-workshop-src-10','sensor-analog-apps-outline-081','sensor-analog-apps-src-13'].sort();
const fixtures=()=>({lessons:[{id:'mixed',title:'Temperature sıcaklık',project:{components:[{id:'start',typeId:'push-no'},{id:'s1',typeId:'proximity'},{id:'s2',typeId:'autonics-pr12-npn',sensing:{target:'none'}},{id:'s3',typeId:'proximity',sensing:{target:'bogus'}},{id:'s4',typeId:'proximity',sensing:{target:'metal'}}],wires:[{from:{c:'start',p:'13'},to:{c:'s1',p:'BK'}}]}}]});
test('inventory includes a conveyor sensor behind START and all 27 missing targets without editing canonicals',()=>{
 const before=JSON.stringify(L.lessons),r=Audit.run({L,defs});
 assert.deepEqual(r.rows.map(x=>x.id).sort(),expectedMissing);
 assert.equal(r.rows.find(x=>x.id==='motor-sequence-src-10').sensorId,'convSensor');
 assert.equal(r.missingTargetRows,27);assert.equal(r.totalSensorRows,30);assert.equal(r.configuredSensorRows,3);
 assert.deepEqual(r.allRows.filter(x=>!x.missingTarget).map(x=>x.id).sort(),configured);
 assert.ok(r.allRows.every(x=>!x.accepted));assert.equal(r.fullAcceptance,'REVIEW');assert.equal(JSON.stringify(L.lessons),before);
});
test('mixed control circuit audits each proximity sensor, none and invalid target do not earn configured credit',()=>{
 const f=fixtures(),before=JSON.stringify(f),r=Audit.run({L:f,defs});
 assert.deepEqual(r.rows.map(x=>x.sensorId),['s1','s2','s3']);
 assert.equal(r.totalSensorRows,4);assert.equal(r.configuredSensorRows,1);assert.equal(r.allRows[3].missingTarget,false);
 assert.ok(r.allRows.every(x=>!x.accepted));assert.equal(r.fullAcceptance,'REVIEW');assert.equal(JSON.stringify(f),before);
});
test('configured target cannot hide a genuine topic mismatch or certify physical response',()=>{
 const f=fixtures(),r=Audit.run({L:f,defs});assert.equal(r.topicMismatch.length,4);
 assert.ok(r.topicMismatch.some(x=>x.sensorId==='s4'&&!x.missingTarget));assert.ok(r.topicMismatch.every(x=>!x.accepted));
});
test('missing catalog definition remains explicit REVIEW instead of crashing or inventing configured target',()=>{
 const f=fixtures(),d={...defs};delete d.proximity;const r=Audit.run({L:f,defs:d});
 assert.equal(r.totalSensorRows,4);assert.ok(r.allRows.filter(x=>x.sensorType==='proximity').every(x=>x.definitionMissing&&x.missingTarget&&!x.accepted));
});
test('independent source inventory agrees with native sensing settings, preserving all 30 device identities',()=>{
 const source=L.lessons.filter(l=>l.project?.wires?.length).flatMap(l=>l.project.components.filter(c=>types.includes(c.typeId)).map(c=>[l.id,c.id,!Sensors.detect(c,defs[c.typeId]).enabled]));
 const r=Audit.run({L,defs});assert.equal(source.length,30);assert.deepEqual(r.allRows.map(x=>[x.id,x.sensorId,x.missingTarget]),source);
});
