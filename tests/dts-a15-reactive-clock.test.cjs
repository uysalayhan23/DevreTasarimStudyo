'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),Sim=require('../dist/simulation.js');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),ctx);const by=Object.fromEntries(ctx.window.COMPONENT_LIBRARY.map(d=>[d.id,d]));
const wire=(a,p,b,q)=>({from:{c:a,p},to:{c:b,p:q}}),near=(a,b,t=1e-8)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=t,`${a} != ${b}`);
function fixture(kind){const c=kind==='C'?{id:'x',typeId:'capacitor',capacitance:100e-6}:{id:'x',typeId:'reactor',inductance:10};return {components:[{id:'s',typeId:'supply-dc-plus'},{id:'r',typeId:'resistor',resistance:1000},c],wires:[wire('s','P','r','1'),wire('r','2','x','1'),wire('x','2','s','M')],junctions:[]};}
function solve(p,now){const s=Sim.solve(p,by,{now});assert.ok(s.stable&&!s.shortCircuit&&!s.blocked&&!s.oscillating);return p.components[2];}
for(const kind of ['C','L']){
 const key=kind==='C'?'_capacitorVoltage':'_inductorCurrent';
 test(`${kind}: repeated refresh at the same timestamp cannot advance stored energy`,()=>{const p=fixture(kind),x=solve(p,100),v=x[key];assert.ok(v>0);for(let i=0;i<30;i++)solve(p,100);near(x[key],v);assert.equal(x._reactiveNow,100);if(kind==='C')near(x._voltageValue,v,1e-3);else near(x._currentValue,v,1e-5);});
 test(`${kind}: out-of-order timestamp cannot rewind stored energy or reactive clock`,()=>{const p=fixture(kind),x=solve(p,100);solve(p,150);const v=x[key];solve(p,125);near(x[key],v);assert.equal(x._reactiveNow,150);});
 test(`${kind}: advancing after repeated and stale refresh matches an uninterrupted clock`,()=>{const a=fixture(kind),b=fixture(kind);solve(a,100);solve(b,100);for(const t of [100,100,70,90,100])solve(a,t);const x=solve(a,150),y=solve(b,150);near(x[key],y[key]);near(x._currentValue,y._currentValue);near(x._voltageValue,y._voltageValue);assert.equal(x._reactiveNow,150);});
}
test('very large capacitance keeps Norton history consistent with clamped branch resistance',()=>{const p=fixture('C');p.components[2].capacitance=10;const x=solve(p,100),v=x._capacitorVoltage;assert.ok(v>0);solve(p,100);near(x._capacitorVoltage,v);near(x._voltageValue,v,1e-6);assert.equal(x._reactiveNow,100);});
test('explicit simulation clear resets reactive memory and starts a fresh clock',()=>{for(const kind of ['C','L']){const p=fixture(kind),x=solve(p,100);solve(p,150);Sim.clear(p);assert.equal(x._reactiveNow,undefined);assert.equal(x[kind==='C'?'_capacitorVoltage':'_inductorCurrent'],undefined);const expected=solve(fixture(kind),0);const actual=solve(p,0);near(actual._voltageValue,expected._voltageValue);near(actual._currentValue,expected._currentValue);assert.equal(actual._reactiveNow,0);}});
