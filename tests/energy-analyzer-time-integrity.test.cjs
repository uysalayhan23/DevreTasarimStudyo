'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const EA=require('../dist/energy-analyzer.js');
const H=3600000;
function setup(){
 const analyzer={id:'ea',typeId:'ea'},ct={id:'ct',typeId:'ct',_primaryCurrent:1},load={id:'load',typeId:'load',_energyLoad:{activePowerW:184,reactivePowerVar:138,powerFactor:.8,frequencyHz:50}};
 const project={components:[analyzer,ct,load],wires:[['L','g','L'],['N','g','N'],['S1','ct','S1'],['S2','ct','S2']].map(([p,c,q])=>({from:{c,p:q},to:{c:'ea',p}}))};
 const byId={ea:{kind:'energy-analyzer'},ct:{kind:'current-transformer'},load:{kind:'energy-training-load'}};
 const voltages=new Map([['ea:L',[230,0]],['ea:N',[0,0]]]);
 const sample=now=>EA.measure(analyzer,byId.ea,{project,byId,voltages,pin:(c,p)=>c.id+':'+p,now});
 return {analyzer,ct,load,project,voltages,sample};
}
test('zero epoch is a valid previous sample: 184 W for one hour = 184 Wh',()=>{const x=setup();assert.equal(x.sample(0).energyWh,0);assert.equal(x.sample(H).energyWh,184)});
test('reconnection cannot backfill the disconnected interval',()=>{const x=setup();x.sample(1);assert.equal(x.sample(H+1).energyWh,184);const wire=x.project.wires.pop();assert.equal(x.sample(2*H+1).energyWh,184);x.project.wires.push(wire);assert.equal(x.sample(3*H+1).energyWh,184);assert.equal(x.sample(4*H+1).energyWh,368)});
test('clock rollback cannot cause the same interval to be billed twice',()=>{const x=setup();x.sample(1);assert.equal(x.sample(H+1).energyWh,184);assert.equal(x.sample(1).energyWh,184);assert.equal(x.sample(H+1).energyWh,184);assert.equal(x.sample(2*H+1).energyWh,368)});
for(const invalid of [NaN,Infinity,-1])test('invalid time '+String(invalid)+' cannot corrupt Wh or bridge an unobserved interval',()=>{const x=setup();x.sample(1);assert.equal(x.sample(H+1).energyWh,184);assert.equal(x.sample(invalid).energyWh,184);assert.equal(x.sample(2*H+1).energyWh,184);assert.equal(x.sample(3*H+1).energyWh,368)});
test('same time is idempotent and fractional hour is exact',()=>{const x=setup();x.sample(1);assert.equal(x.sample(H/2+1).energyWh,92);assert.equal(x.sample(H/2+1).energyWh,92);assert.equal(x.sample(H+1).energyWh,184)});
test('existing one-hour elapsed-time cap is preserved',()=>{const x=setup();x.sample(1);assert.equal(x.sample(5*H+1).energyWh,184)});
test('missing solved voltage cannot accumulate a stale load value',()=>{const x=setup();x.sample(1);x.voltages.delete('ea:L');const r=x.sample(H+1);assert.equal(r.energyWh,0);assert.match(r.warning,/gerilim/i);x.voltages.set('ea:L',[230,0]);assert.equal(x.sample(2*H+1).energyWh,0);assert.equal(x.sample(3*H+1).energyWh,184)});
test('nonfinite phasor cannot accumulate energy',()=>{const x=setup();x.sample(1);x.voltages.set('ea:L',[NaN,0]);const r=x.sample(H+1);assert.equal(r.energyWh,0);assert.match(r.warning,/gerilim/i)});
test('zero supply cannot accumulate stale active power or backfill after restoration',()=>{const x=setup();x.sample(1);x.voltages.set('ea:L',[0,0]);const r=x.sample(H+1);assert.equal(r.energyWh,0);assert.equal(r.activePowerW,0);assert.equal(r.reactivePowerVar,0);x.voltages.set('ea:L',[230,0]);assert.equal(x.sample(2*H+1).energyWh,0);assert.equal(x.sample(3*H+1).energyWh,184)});
test('reactive-only load contributes zero active energy',()=>{const x=setup();x.load._energyLoad.activePowerW=0;x.load._energyLoad.reactivePowerVar=-230;x.load._energyLoad.powerFactor=0;x.sample(1);const r=x.sample(H+1);assert.equal(r.energyWh,0);assert.equal(r.reactivePowerVar,-230)});
