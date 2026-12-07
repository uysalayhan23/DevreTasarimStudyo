'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Simulation=require('../dist/simulation.js');
const L=QA.curriculum(),defs=QA.catalog();
const lesson=id=>{const l=L.lessons.find(x=>x.id===id);assert.ok(l,id);return l};
test('dual-dc-2 now has native NPN output and keeps synthetic-target acceptance pending',()=>{
 const original=lesson('dual-dc-2'),before=JSON.stringify(original.project),out={};
 for(const mode of ['PNP','NPN']){
  const p=structuredClone(original.project),s=p.components.find(c=>c.id==='s'),lamp=p.components.find(c=>c.id==='h');
  if(mode==='PNP')s.sensorOutput='PNP';
  s.sensing={target:'metal',distance:20,range:8,offset:0};out[mode]=[];
  for(const [now,distance] of [[0,20],[400,3],[850,20]]){
   s.sensing.distance=distance;
   const r=Simulation.solve(p,defs,{now});
   assert.ok(r.stable&&!r.shortCircuit&&!r.blocked&&!r.oscillating,mode);
   out[mode].push(!!lamp._active);
  }
 }
 assert.deepEqual(out.PNP,[false,false,false]);
 assert.deepEqual(out.NPN,[false,true,false]);
 assert.equal(original.project.components.find(c=>c.id==='s').typeId,'autonics-pr12-npn');
 assert.ok(!original.project.components.find(c=>c.id==='s').sensing?.target);
 assert.equal(JSON.stringify(original.project),before,'canonical lesson unchanged');
});
test('seven real reactive lessons remain stable, four capacitors retain charge without discharge path',()=>{
 const capacitors=['electronic-component-basics-outline-012','electronic-component-basics-outline-106','electronic-component-basics-outline-126','electronic-component-basics-outline-130'];
 const inductors=['workshop-safety-mechanics-outline-049','workshop-safety-mechanics-outline-127','workshop-safety-mechanics-outline-130'];
 for(const id of [...capacitors,...inductors]){
  const l=lesson(id),original=JSON.stringify(l.project),p=structuredClone(l.project),sw=p.components.find(c=>['push-no','selector-no'].includes(c.typeId)),meter=p.components.find(c=>defs[c.typeId]?.kind==='multimeter'&&c.meterPosition===4);
  assert.ok(sw&&meter,id);
  let released=null,firstOff=null;
  for(let t=0;t<=10000;t+=100){
   sw.state=t>0&&t<=400;
   const r=Simulation.solve(p,defs,{now:t});
   assert.ok(r.stable&&!r.shortCircuit&&!r.oscillating&&!r.blocked,id+' '+t);
   assert.ok(Number.isFinite(meter._meter?.value)&&!meter._meter?.warning,id+' valid voltage');
   if(t===400)released=meter._meter.value;if(t===500)firstOff=meter._meter.value;
  }
  const value=Number(meter._meter?.value);
  if(capacitors.includes(id)){
   assert.ok(released>7&&value<released,id+' charge and subsequent decay');
   if(id==='electronic-component-basics-outline-012'){
    // Historical test name retained; current source has a real R2 discharge path.
    const rd=p.components.find(c=>c.id==='rd');assert.equal(sw.typeId,'selector-no');assert.equal(rd.resistance,100000);
    for(const pin of ['1','2'])assert.ok(p.wires.some(w=>w.from?.c===rd.id&&w.from.p===pin&&w.to?.c==='c1'&&w.to.p===pin||w.to?.c===rd.id&&w.to.p===pin&&w.from?.c==='c1'&&w.from.p===pin));
    assert.ok(value>2.5&&value<3.2,id+' explicit discharge path');
   }else assert.ok(value>7,id+' meter-only retained capacitor voltage');
  }else{assert.ok(firstOff<0,id+' reverse voltage transient');assert.ok(Math.abs(value)<.1,id+' inductor settled '+value);}
  assert.equal(JSON.stringify(l.project),original,id+' original unchanged');
 }
});
