'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {curriculum:L,make}=require('./helpers/tutorial-opening-gate.cjs').openingGate();
const Arduino=require('../dist/arduino-runtime.js'),defs=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs').catalog();
const ids=['electronic-component-basics-outline-029','electronic-component-basics-outline-030'];
const part=(p,id)=>p.components.find(c=>c.id===id);
const edge=w=>`${w.from.c}.${w.from.p}>${w.to.c}.${w.to.p}`;
function cut(p,name){const i=p.wires.findIndex(w=>edge(w)===name);assert.ok(i>=0,name);return p.wires.splice(i,1)[0];}
function sample(p,now,pressed){part(p,'trigger').state=pressed;const result=Arduino.tick(p,defs,{now});return {on:!!part(p,part(p,'led')?'led':'relay')._active,d9:Number(part(p,'board')._arduinoPins?.D9||0),errors:result.errors};}
for(const id of ids){
 test(id+' native idealized IR OFF ON OFF',()=>{const p=make(L.byId[id]);const traces=[sample(p,0,false),sample(p,20,true),sample(p,40,false)];assert.deepEqual(traces.map(x=>x.on),[false,true,false]);assert.ok(traces.every(x=>x.errors.length===0));assert.equal(L.byId[id].pedagogyReview.opticalCalibrationAcceptance,false);});
 test(id+' disconnected receiver D2 cannot activate and immediate disconnect clears stale D9',()=>{
  const cold=make(L.byId[id]);cut(cold,'rx.OUT>board.D2');for(const now of [0,20,40]){const x=sample(cold,now,true);assert.equal(x.on,false);assert.equal(x.d9,0);assert.ok(x.errors.some(s=>s.includes('IR')));}
  const p=make(L.byId[id]);assert.equal(sample(p,0,true).on,true);const lead=cut(p,'rx.OUT>board.D2');const invalid=sample(p,0,true);assert.equal(invalid.on,false);assert.equal(invalid.d9,0);assert.ok(invalid.errors.some(s=>s.includes('IR')));p.wires.push(lead);assert.equal(sample(p,20,true).on,true);assert.equal(sample(p,40,false).on,false);
 });
 test(id+' IR input rails, receiver power and wrong voltage fail closed',()=>{
  for(const mutate of [p=>cut(p,'ps.P>rx.VCC'),p=>cut(p,'ps.M>rx.GND'),p=>cut(p,'ps.P>board.5V'),p=>cut(p,'ps.M>board.GND'),p=>{part(p,'ps').dcVoltage=12},...['P','M'].map(pin=>p=>p.wires.push({...p.wires[0],id:'ir-invalid-shunt',from:{c:'ps',p:pin},to:{c:'board',p:'D2'}}))]){
   const p=make(L.byId[id]);assert.equal(sample(p,0,true).on,true);mutate(p);const x=sample(p,0,true);assert.equal(x.on,false);assert.equal(x.d9,0);assert.ok(x.errors.some(s=>s.includes('IR')));
  }
 });
}
