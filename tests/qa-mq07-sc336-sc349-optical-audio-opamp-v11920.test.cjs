'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const L=QA.curriculum(),defs=QA.catalog();
// Explicit source contracts: earlier source repairs made these seven cards wired.
const cases=[["electronic-switching-outline-061",null,7,["arduino-bench-supply","push-no","resistor","arduino-tlp521-1","arduino-bench-supply","resistor"]],["sensor-analog-apps-outline-051",null,19,["arduino-bench-supply","ldr-gl5528","resistor","lm358p-dip8","resistor","resistor","unit-ut33d-plus","test-probe-red","test-probe-black","resistor","resistor","irf540n-mosfet","standard-light"]],["sensor-analog-apps-outline-052","LDR_DC_DIMMER_OUTLINE_NATIVE_UNVERIFIED",7,["arduino-bench-supply","ldr-gl5528","resistor","mosfet-n","standard-light"]],["electronic-component-basics-outline-029","OPTICAL_DISTANCE_CARRIER_AND_WINDOWS_3D_PENDING",12,["arduino-bench-supply","arduino-uno","push-no","arduino-resistor-220","arduino-ir-tx-38khz","arduino-ir-rx-38khz","arduino-resistor-220","arduino-led"]],["digital-logic-apps-outline-016","WINDOWS_3D_PHYSICAL_ACCEPTANCE_PENDING",9,["arduino-bench-supply","push-no","push-nc","coil-relay","lamp-green","contact-no","contact-no"]],["electronic-component-basics-outline-030","OPTICAL_DISTANCE_CARRIER_AND_WINDOWS_3D_PENDING",15,["arduino-bench-supply","arduino-uno","push-no","arduino-resistor-220","arduino-ir-tx-38khz","arduino-ir-rx-38khz","arduino-relay-1ch","lamp-green"]],["sensor-analog-apps-outline-053",null,8,["arduino-bench-supply","arduino-sound-sensor","arduino-uno","arduino-buzzer"]],["electronic-component-basics-outline-031","NO_MIC_PREAMP_GAIN_WIRING",0,["electret-9767-mic","lm358p-dip8"]],["electronic-component-basics-outline-032","NO_SPEAKER_AMPLIFIER_OUTPUT_WIRING",0,["speaker-8ohm-1w","lm358p-dip8"]],["electronic-component-basics-outline-033","ACOUSTIC_CALIBRATION_AND_WINDOWS_3D_PENDING",11,["arduino-bench-supply","arduino-uno","arduino-sound-sensor","arduino-relay-1ch","lamp-green"]],["opamp-apps-outline-018","NO_OPAMP_INPUT_OUTPUT_CHARACTERIZATION",0,["lm358p-dip8","resistor","capacitor"]],["electronic-component-basics-outline-034","NO_GENERAL_AMPLIFIER_GAIN_VERIFICATION",0,["lm358p-dip8","resistor","capacitor"]],["opamp-apps-outline-019","NO_LM358_INTERNAL_STRUCTURE_TEST",0,["lm358p-dip8","resistor","capacitor"]],["opamp-apps-outline-020","OPAMP_GAIN_OUTLINE_NATIVE_UNVERIFIED",14,["arduino-bench-supply","lm358p-dip8","potentiometer","resistor","resistor","unit-ut33d-plus","resistor","resistor","test-probe-red","test-probe-black"]]];
for(const [id,issue,wires,types] of cases)test(id+' optical/audio/opamp source acceptance',()=>{
 const l=L.byId[id],p=l?.project;
 assert.ok(l,id);assert.equal(p.wires.length,wires);
 assert.deepEqual(Array.from(p.components,c=>c.typeId),types);
 for(const type of types)assert.ok(defs[type],type);
 assert.equal(l.kind,wires?'wiring':'quiz');
 if(!wires)assert.equal(p.referenceOnly,true);
 const statuses={'electronic-switching-outline-061':'SOURCE_WIRED_OPTO_PHOTOTRANSISTOR_DYNAMIC_PENDING','sensor-analog-apps-outline-051':'SOURCE_WIRED_LDR_DARK_SWITCH_WITH_LOAD','sensor-analog-apps-outline-053':'VIRTUAL_SOUND_D2_D9_BUZZER'};
 if(id==='electronic-switching-outline-061'){
  assert.equal(l.pedagogyReview.mq07SensorOpticalScope,'SC322_SC349');
  assert.equal(l.pedagogyReview.sensorCalibrationAcceptance,false);
  assert.equal(l.pedagogyReview.manufacturerDeviceAcceptance,false);
 }else{
  assert.equal(l.pedagogyReview.mq07OpticalScope,'SC336_SC349');
  for(const field of ['opticalCalibrationAcceptance','acPhaseAcceptance'])assert.equal(l.pedagogyReview[field],false,field);
 }
 assert.equal(l.pedagogyReview.titleTopologyStatus,statuses[id]||'REVIEW');
 assert.equal(l.pedagogyReview.titleTopologyIssue,issue);
 const previouslyNative=['electronic-component-basics-outline-029','digital-logic-apps-outline-016','electronic-component-basics-outline-030','electronic-component-basics-outline-033'].includes(id);
 // Preserve prior native evidence only; never promote physical or optical acceptance.
 assert.equal(l.pedagogyReview.nativeDynamicAcceptance,previouslyNative);
 for(const field of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance'])assert.equal(l.pedagogyReview[field],false,field);
 assert.equal(l.steps.length,wires,id);
 const finalGate={'sensor-analog-apps-outline-051':/enerjisiz gerçek donanım deneyi yapma/,'sensor-analog-apps-outline-052':/REVIEW\/PASS kilidini koru/,'sensor-analog-apps-outline-053':/gerçek ses\/desibel kalibrasyonu iddia etme/};
 assert.ok(l.beginnerSteps.some(t=>(finalGate[id]||/PASS verme/).test(t)),id);
});
test('SC336 phototransistor reference and IR source cards are not fake BD139 or generic concept',()=>{
 const opto=L.byId['electronic-switching-outline-061'];
 assert.deepEqual(Array.from(opto.project.components,c=>c.typeId),['arduino-bench-supply','push-no','resistor','arduino-tlp521-1','arduino-bench-supply','resistor']);
 assert.equal(opto.steps.length,7);assert.equal(opto.pedagogyReview.sourceReusedFrom,'electronic-switching-src-18');
 const edge=w=>[w.from.c,w.from.p,w.to.c,w.to.p].join('.');
 assert.deepEqual(Array.from(opto.project.wires,edge),Array.from(L.byId['electronic-switching-src-18'].project.wires,edge));
 for(const [id,output,n] of [['electronic-component-basics-outline-029','led',12],['electronic-component-basics-outline-030','relay',15]]){
  const l=L.byId[id],p=l.project;assert.equal(p.wires.length,n);assert.equal(p.virtualOpticalAcousticModel,'IDEALIZED_38KHZ_IR');
  assert.equal(p.components.find(c=>c.id==='tx').typeId,'arduino-ir-tx-38khz');assert.equal(p.components.find(c=>c.id==='rx').typeId,'arduino-ir-rx-38khz');
  assert.ok(p.wires.some(w=>edge(w)==='rx.OUT.board.D2'));assert.ok(p.wires.some(w=>edge(w)===(output==='led'?'board.D9.ledres.1':'board.D9.relay.SIG')));
  assert.equal(l.pedagogyReview.opticalCalibrationAcceptance,false);
 }
});
test('SC338 copies protected 7-wire DC-only LDR MOSFET dimmer including exact pin paths',()=>{
 const a=L.byId['sensor-analog-apps-outline-052'],g=L.byId['sensor-analog-apps-src-11'];
 assert.equal(a.kind,'wiring');assert.equal(a.steps.length,7);
 assert.equal(a.project.components.find(c=>c.id==='g1').dcVoltage,12);
 assert.equal(a.project.components.find(c=>c.id==='q1').typeId,'mosfet-n');
 assert.equal(a.pedagogyReview.sourceTopologyReusedFrom,'sensor-analog-apps-src-11');
 assert.deepEqual(Array.from(a.project.wires,w=>[w.from.c,w.from.p,w.to.c,w.to.p]),
  Array.from(g.project.wires,w=>[w.from.c,w.from.p,w.to.c,w.to.p]));
 assert.equal(a.pedagogyReview.acPhaseAcceptance,false);
});
test('SC337 comparator, SC342 sound link and SC349 opamp terminals remain unchanged',()=>{
 const a=L.byId['sensor-analog-apps-outline-051'],b=L.byId['sensor-analog-apps-outline-053'],c=L.byId['opamp-apps-outline-020'];
 assert.equal(a.project.wires.length,19);assert.equal(b.project.wires.length,8);
 const edge=w=>[w.from.c,w.from.p,w.to.c,w.to.p].join('.');
 assert.deepEqual(Array.from(a.project.wires,edge),Array.from(L.byId['sensor-analog-apps-src-10'].project.wires,edge));
 assert.ok(b.project.wires.some(w=>edge(w)==='s1.DO.u1.D2'));assert.ok(b.project.wires.some(w=>edge(w)==='u1.D9.bz.SIG'));
 assert.equal(c.project.wires.length,14);
 assert.ok(a.project.components.some(c=>c.typeId==='lm358p-dip8'));
 assert.ok(b.project.components.some(c=>c.typeId==='arduino-sound-sensor'));
 assert.ok(c.project.components.some(c=>c.typeId==='lm358p-dip8'));
});
test('native SC338 LDR lux sweep has measured, stable, monotonic dimming',()=>{
 const p=structuredClone(L.byId['sensor-analog-apps-outline-052'].project);
 const sensor=p.components.find(c=>c.id==='s1'),lamp=p.components.find(c=>c.id==='h1');
 const result=[];
 for(const lux of [.1,1,10,100,1000]){
  sensor.illuminationLux=lux;
  const r=Native.solve(p,defs,{now:1000});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,'native LDR at '+lux);
  result.push({lux,brightness:lamp._dimmerBrightnessPct,power:lamp._dimmerPowerW});
 }
 for(let i=1;i<result.length;i++)
  assert.ok(result[i].brightness>=result[i-1].brightness,'lux brightness monotonic');
 assert.ok(result[0].brightness<.01);
 assert.ok(result[2].brightness>10&&result[2].brightness<15);
 assert.ok(result[4].brightness>95&&result[4].brightness<100);
 assert.ok(result[2].power<result[3].power&&result[3].power<result[4].power);
});
test('all 1655 original quiz IDs and SC255/SC331/SC332 native gaps are preserved',()=>{
 assert.equal(L.lessons.length,1655);
 const start=L.lessons.findIndex(l=>l.id==='electronic-switching-outline-061');
 assert.ok(start>0);
 assert.deepEqual(Array.from(L.lessons.slice(start,start+14),l=>l.id),cases.map(x=>x[0]));
 for(const id of ['electronic-switching-outline-024','sensor-analog-apps-outline-047','sensor-analog-apps-outline-048']){
  assert.equal(L.byId[id].pedagogyReview.nativeDynamicAcceptance,false,id);
  assert.equal(L.byId[id].pedagogyReview.titleTopologyStatus,'REVIEW',id);
 }
 for(const n of [2,3,4,5,6,7,8,9,10,13,14])
  assert.equal(L.byId['sensor-analog-apps-src-'+String(n).padStart(2,'0')].topicReview?.sourceQuestionPreserved,true);
});
