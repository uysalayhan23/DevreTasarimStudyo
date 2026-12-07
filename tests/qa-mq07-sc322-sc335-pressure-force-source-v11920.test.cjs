'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const L=QA.curriculum(),defs=QA.catalog();
const cases=[["038","REED_ARDUINO_OUTLINE_NATIVE_UNVERIFIED",5,["arduino-bench-supply","arduino-reed","arduino-uno"]],["039","HALL_RELAY_OUTLINE_NATIVE_UNVERIFIED",7,["arduino-bench-supply","sensor-hall","coil-relay","contact-no","lamp-green"]],["040","NO_PRESSURE_TRANSDUCER_WIRING",0,["capacitor","resistor","tutorial-piezo","load-cell"]],["041","NO_CAPACITIVE_PRESSURE_SENSOR_MODEL",0,["capacitor","tutorial-concept"]],["042","NO_RESISTIVE_FORCE_SENSOR_MODEL",0,["resistor","tutorial-concept"]],["043","NO_PIEZORESISTIVE_PRESSURE_BRIDGE",0,["resistor","tutorial-concept"]],["044","NO_PIEZOELECTRIC_PRESSURE_CALIBRATION",0,["tutorial-piezo"]],["045","NO_STRAIN_GAUGE_ELEMENT_CALIBRATION",0,["load-cell","tutorial-concept"]],["046","NO_LOAD_CELL_MVV_WIRING",0,["load-cell","weighing-indicator"]],["047","PIEZO_IMPULSE_OUTLINE_NATIVE_UNVERIFIED",4,["tutorial-piezo","resistor","unit-ut33d-plus","test-probe-red","test-probe-black"]],["048","LOAD_CELL_TX11_OUTLINE_NATIVE_UNVERIFIED",6,["arduino-bench-supply","load-cell","weighing-indicator"]],["049","OPTICAL_RELAY_OUTLINE_NATIVE_UNVERIFIED",7,["arduino-bench-supply","sensor-through-beam","coil-relay","contact-no","lamp-green"]],["050","NO_LDR_VOLTAGE_DIVIDER_WIRING",0,["ldr-gl5528"]],["electronic-component-basics-outline-028","NO_PHOTODIODE_BIAS_READOUT",0,["bpw34-photodiode","photoeye"]]];
// Six later authored repairs: preserve the exact graph, the donor provenance,
// and all outstanding calibration/device/physical acceptance boundaries.
const repaired={
 '038':{status:'VIRTUAL_REED_5V_ARDUINO_D2',scope:'mq07PressureScope',origin:'sourceMagneticEnvironment',donor:'sensor-analog-apps-src-06',edges:'ps/P>s1/VCC ps/M>s1/GND ps/P>u1/5V ps/M>u1/GND s1/DO>u1/D2',types:['arduino-bench-supply','arduino-reed','arduino-uno']},
 '039':{status:'VIRTUAL_HALL_24V_MAGNET_PNP_RELAY',scope:'mq07PressureScope',origin:'sourceMagneticEnvironment',donor:'sensor-analog-apps-src-07',edges:'g1/P>s1/BN g1/M>s1/BU s1/BK>k1/A1 k1/A2>g1/M g1/P>ka1/13 ka1/14>h1/X1 h1/X2>g1/M',types:['arduino-bench-supply','sensor-hall','coil-relay','contact-no','lamp-green']},
 '046':{status:'SOURCE_WIRED_LOAD_CELL_TX11_CALIBRATION_PENDING',scope:'mq07SensorOpticalScope',origin:'sourceReusedFrom',donor:'sensor-analog-apps-src-09',edges:'g1/P>tx/+ g1/M>tx/− tx/EX+>lc/EX+ tx/EX−>lc/EX− lc/SIG+>tx/S+ lc/SIG−>tx/S−',types:['arduino-bench-supply','load-cell','weighing-indicator']},
 '048':{status:'REVIEW',issue:'LOAD_CELL_TX11_OUTLINE_NATIVE_UNVERIFIED',scope:'mq07PressureScope',origin:'sourceTopologyReusedFrom',donor:'sensor-analog-apps-src-09',edges:'g1/P>tx/+ g1/M>tx/− tx/EX+>lc/EX+ tx/EX−>lc/EX− lc/SIG+>tx/S+ lc/SIG−>tx/S− tx/I>rout/1 rout/2>tx/G',types:['arduino-bench-supply','load-cell','weighing-indicator','resistor']},
 '049':{status:'VIRTUAL_OPTICAL_TARGET_PNP_RELAY',scope:'mq07PressureScope',origin:'sourceOpticalEnvironment',donor:'sensor-analog-apps-src-14',edges:'g1/P>s1/BN g1/M>s1/BU s1/BK>k1/A1 k1/A2>g1/M g1/P>ka1/13 ka1/14>h1/X1 h1/X2>g1/M',types:['arduino-bench-supply','sensor-through-beam','coil-relay','contact-no','lamp-green']},
 '050':{status:'SOURCE_WIRED_LDR_DIVIDER_LUX_CALIBRATION_PENDING',scope:'mq07SensorOpticalScope',origin:'sourceReusedFrom',donor:'sensor-analog-apps-src-10',edges:'g1/P>s1/1 s1/2>r1/1 r1/2>g1/M s1/2>u1/2 g1/P>r2/1 r2/2>r3/1 r3/2>g1/M r2/2>u1/3 g1/P>u1/8 g1/M>u1/4 v1/V>v1-red/PLUG v1/COM>v1-black/PLUG u1/1>rg/1 rg/2>rp/1 rg/2>q1/G rp/2>g1/M g1/P>h1/X1 h1/X2>q1/D q1/S>g1/M',types:['arduino-bench-supply','ldr-gl5528','resistor','lm358p-dip8','resistor','resistor','unit-ut33d-plus','test-probe-red','test-probe-black','resistor','resistor','irf540n-mosfet','standard-light']}
};
const edge=w=>`${w.from.c}/${w.from.p}>${w.to.c}/${w.to.p}`;
for(const [suffix,reason,wires,types] of cases)test('SC322–335 '+suffix+' pressure/force source boundary',()=>{
 const id=suffix.startsWith('electronic-')?suffix:'sensor-analog-apps-outline-'+suffix;
 const l=L.byId[id],p=l?.project;assert.ok(l,id);
 const r=repaired[suffix];
 if(r){
  const review=l.pedagogyReview,expected=r.edges.split(' ');
  assert.equal(l.kind,'wiring');assert.notEqual(p.referenceOnly,true);
  assert.deepEqual(Array.from(p.components,c=>c.typeId),r.types);
  assert.deepEqual(Array.from(review.componentIds),r.types);
  assert.deepEqual(Array.from(p.wires,edge),expected);assert.deepEqual(Array.from(l.steps,edge),expected);
  assert.deepEqual(Array.from(l.materials,m=>[m.componentId,m.typeId]),Array.from(p.components,c=>[c.id,c.typeId]));
  assert.equal(new Set(p.wires.map(w=>w.id)).size,expected.length);
  assert.equal(review[r.scope],r.scope==='mq07PressureScope'?'SC322_SC335':'SC322_SC349');
  assert.equal(review[r.origin],r.donor);assert.ok(L.byId[r.donor]);
  assert.equal(review.titleTopologyStatus,r.status);assert.equal(review.titleTopologyIssue,r.issue??null);
  for(const key of ['nativeDynamicAcceptance','physicalAcceptance','independentPedagogicalAcceptance','windowsVisualAcceptance','sensorCalibrationAcceptance'])assert.equal(review[key],false,key);
  if(suffix==='046'||suffix==='050')assert.equal(review.manufacturerDeviceAcceptance,false);
  if(suffix==='048'){assert.equal(review.manufacturerCalibrationVerified,false);assert.equal(p.components.find(c=>c.id==='rout').resistance,250);}
  if(suffix==='049')assert.equal(review.opticalCalibrationAcceptance,false);
  for(const w of p.wires)for(const e of [w.from,w.to])assert.ok(defs[p.components.find(c=>c.id===e.c).typeId].pins.some(pin=>pin.id===e.p),e.c+'/'+e.p);
  assert.ok(l.quiz&&l.quiz.options.length>1);assert.ok(l.beginnerSteps.length>=4);
  return;
 }
 assert.equal(p.wires.length,wires);
 assert.deepEqual(Array.from(p.components,c=>c.typeId),types);
 for(const type of types)assert.ok(defs[type],type+' missing catalogue');
 assert.equal(l.pedagogyReview.mq07PressureScope,'SC322_SC335');
 assert.equal(l.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(l.pedagogyReview.titleTopologyIssue,reason);
 for(const key of ['nativeDynamicAcceptance','physicalAcceptance','independentPedagogicalAcceptance','windowsVisualAcceptance','sensorCalibrationAcceptance'])
  assert.equal(l.pedagogyReview[key],false,key);
 assert.equal(l.kind,wires?'wiring':'quiz');
 if(wires===0)assert.equal(p.referenceOnly,true);
 assert.ok(l.beginnerSteps.some(s=>s.includes('PASS verme')));
 assert.ok(l.quiz&&l.quiz.options.length>1);
});
for(const [id,golden,wires,types] of [
 ['sensor-analog-apps-outline-047','sensor-analog-apps-src-08',4,['tutorial-piezo','resistor','unit-ut33d-plus','test-probe-red','test-probe-black']],
 ['sensor-analog-apps-outline-048','sensor-analog-apps-src-09',8,['arduino-bench-supply','load-cell','weighing-indicator','resistor']]
])test('source-cloned application '+id+' retains real canonical terminals',()=>{
 const a=L.byId[id],g=L.byId[golden];
 assert.equal(a.project.wires.length,wires);assert.equal(a.steps.length,wires);
 assert.deepEqual(Array.from(a.project.components,c=>c.typeId),types);
 assert.equal(a.pedagogyReview.sourceTopologyReusedFrom,golden);
 assert.deepEqual(Array.from(a.project.wires.slice(0,g.project.wires.length),w=>[w.from.c,w.from.p,w.to.c,w.to.p]),
  Array.from(g.project.wires,w=>[w.from.c,w.from.p,w.to.c,w.to.p]));
 if(id.endsWith('048'))assert.deepEqual(Array.from(a.project.wires.slice(6),edge),['tx/I>rout/1','rout/2>tx/G']);
 for(const c of a.project.components)assert.ok(defs[c.typeId],c.typeId);
 for(const w of a.project.wires){
  for(const e of [w.from,w.to]){
   const c=a.project.components.find(c=>c.id===e.c);assert.ok(c,e.c);
   assert.ok(defs[c.typeId].pins.some(p=>p.id===e.p),e.c+'/'+e.p);
  }
 }
});
test('outline piezo native impulse values are stable and same electrical readout',()=>{
 const p=structuredClone(L.byId['sensor-analog-apps-outline-047'].project),pz=p.components.find(c=>c.id==='pz'),meter=p.components.find(c=>c.id==='v1');
 const values=[];
 for(const now of [0,1000,1150,2000,3000]){
  if(now===1000)pz.piezoTapAt=1000;
  const result=Native.solve(p,defs,{now});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  assert.equal(meter._meter?.warning,'');
  values.push(pz._piezoMv);
 }
 assert.equal(values[0],0);assert.ok(Math.abs(values[1]-100)<.001);
 assert.ok(values[2]>50&&values[2]<51);assert.ok(values[3]>0&&values[3]<2);
 assert.equal(values[4],0);
});
test('outline load cell native TX11 differential reading follows 0, 500, 1000 kg',()=>{
 for(const mass of [0,500,1000]){
  const p=structuredClone(L.byId['sensor-analog-apps-outline-048'].project);
  const cell=p.components.find(c=>c.id==='lc'),ind=p.components.find(c=>c.id==='tx');
  cell.loadWeight=mass;
  const r=Native.solve(p,defs,{now:1000});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating);
  assert.equal(ind._instrument.error,'');assert.equal(ind._instrument.on,true);
  assert.ok(Math.abs(ind._instrument.weight-mass)<.000001);
  assert.ok(Math.abs(ind._instrument.input-10*mass/1000)<.000001);
 }
});
test('original 1655 IDs and quiz texts; SC255 native rejection and 11 special sensor quizzes persist',()=>{
 assert.equal(L.lessons.length,1655);
 const i=L.lessons.findIndex(x=>x.id==='sensor-analog-apps-outline-038');
 assert.ok(i>0);
 assert.deepEqual(Array.from(L.lessons.slice(i,i+14),x=>x.id),
  cases.map(([suffix])=>suffix.startsWith('electronic-')?suffix:'sensor-analog-apps-outline-'+suffix));
 for(const n of [2,3,4,5,6,7,8,9,10,13,14])
  assert.equal(L.byId['sensor-analog-apps-src-'+String(n).padStart(2,'0')].topicReview?.sourceQuestionPreserved,true);
 assert.equal(L.byId['electronic-switching-outline-024'].pedagogyReview.nativeDynamicAcceptance,false);
});
