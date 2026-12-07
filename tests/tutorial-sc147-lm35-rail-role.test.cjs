'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Lines=require('../dist/conductors.js');
const Sim=require('../dist/simulation.js'),Arduino=require('../dist/arduino-runtime.js');
const L=QA.curriculum(),defs=QA.catalog(),id='sensor-analog-apps-src-05';
const lesson=L.byId[id],fresh=()=>structuredClone(lesson.project);
const part=(p,id)=>p.components.find(c=>c.id===id);
const positive=w=>w.from.c==='ps'&&w.from.p==='P';
const route=w=>`${w.from.c}/${w.from.p}>${w.to.c}/${w.to.p}`;
test('SC147 authored 5V supply must use truthful DC+ wire role, not +24V, in all original routes and guide',()=>{
 const p=fresh();assert.equal(part(p,'ps').dcVoltage,5);
 assert.deepEqual(p.wires.map(route),['ps/P>s1/VCC','ps/M>s1/GND','ps/P>u1/5V','ps/M>u1/GND','s1/AO>u1/A0']);
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');
 assert.deepEqual(p.wires.map(w=>[w.role,w.color]),[['DC+','#8b5a2b'],['0V','#111827'],['DC+','#8b5a2b'],['0V','#111827'],['SIGNAL','#43a047']]);
 assert.deepEqual(structuredClone(lesson.steps).map(w=>[route(w),w.role,w.color]),p.wires.map(w=>[route(w),w.role,w.color]));
});
test('SC147 real conductor editor plan and synchronize preserve the DC+ rail and isolate 0V',()=>{
 const p=fresh();for(const w of p.wires.filter(positive)){
  const r=Lines.plan(p,defs,w.from,w.to,w.color,w.size,w.id);assert.equal(r.ok,true);assert.equal(r.role,'DC+');assert.equal(r.color,'#8b5a2b');
 }
 assert.equal(Lines.plan(p,defs,{c:'ps',p:'P'},{c:'ps',p:'M'},'#8b5a2b',1.5).ok,false);
 assert.deepEqual(Lines.synchronize(p,defs),[]);
 for(const w of p.wires.filter(positive)){assert.equal(w.role,'DC+');assert.equal(w.color,'#8b5a2b');}
 assert.equal(part(p,'s1')._terminalLines.VCC.role,'DC+');assert.equal(part(p,'u1')._terminalLines['5V'].role,'DC+');
});
test('SC147 legacy saved +24V color-role map migrates with the two actual 5V wires',()=>{
 const p=fresh();for(const w of p.wires.filter(positive))w.role='+24V';
 p.colorRoles['#8b5a2b']='+24V';p.colorLocks={'#8b5a2b':'+24V'};
 p.lineColors={'+24V':'#8b5a2b'};
 assert.deepEqual(Lines.synchronize(p,defs),[]);
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');
 assert.equal(p.colorLocks['#8b5a2b'],'DC+');
 assert.equal(p.lineColors['DC+'],'#8b5a2b');assert.equal(p.lineColors['+24V'],undefined);
 for(const w of p.wires.filter(positive))assert.equal(w.role,'DC+');
});
test('SC147 rail correction keeps real 25C ADC and unrelated outline/generic source behavior',()=>{
 const p=fresh();const result=Sim.solve(p,defs,{now:1000});assert.ok(result.stable&&!result.blocked&&!result.shortCircuit);
 for(let i=0;i<15;i++)Arduino.tick(p,defs,{now:5*i});
 assert.equal(part(p,'u1')._arduinoRuntime.vars.adc,51);
 const donor=structuredClone(L.byId['sensor-analog-apps-outline-030'].project);assert.equal(donor.wires.find(positive).role,'+24V');
 const generic=fresh();generic.tutorialLesson={id:'unrelated'};part(generic,'ps').dcVoltage=24;
 const w=generic.wires.find(positive);w.role='+24V';for(const x of generic.wires.filter(positive))x.role='+24V';
 const r=Lines.plan(generic,defs,w.from,w.to,w.color,w.size,w.id);assert.equal(r.ok,true);assert.equal(r.role,'+24V');assert.equal(r.color,'#e53935');
});
