'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const S=require('../dist/simulation.js'),T=require('../dist/teach-electronics.js'),defs=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs').catalog();
const f=require('./fixtures/energy33r2-electronics.json');
for(const [k,seq] of Object.entries({'e33-r2-pnp':[false,true,false],'e33-r2-pmos':[false,true,false],'e33-r2-jfet':[true,false,true],'e33-r2-diac':[false,false,false]})) test(k+' exact UI fixture: real pins, solver and load',()=>{
 const x=structuredClone(f[k]),q=x.components.find(c=>c.id==='q'),h=x.components.find(c=>c.id==='h'),sw=x.components.find(c=>c.id==='sw');
 a.equal(x.workspaceMode,'control');a.equal(x.tutorialLesson,undefined);
 for(const w of x.wires)for(const e of [w.from,w.to]){const c=x.components.find(c=>c.id===e.c);a.ok(c&&defs[c.typeId]?.pins.some(p=>p.id===e.p),JSON.stringify(e));}
 for(const [i,on] of seq.entries()){if(sw){sw.state=sw.typeId==='selector-no'?i===1:true;if(sw.typeId==='selector-3')sw.position=i+1;}
 const r=S.solve(x,defs,{now:1000+i});a.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating);a.equal(q._active,on);a.equal(h._active,on);const read=T.read(q,defs[q.typeId],true,true,{project:x,byId:defs,now:q._solveNow});a.equal(read.status,'live');a.equal(read.fields.find(f=>f.label==='Kanal model durumu').value,on);}
});
test('DIAC series-load observed limitation: supply voltage is not terminal voltage evidence',()=>{const x=structuredClone(f['e33-r2-diac']);for(const v of [29,30,31,36,48]){x.components[0].dcVoltage=v;const r=S.solve(x,defs,{now:1000+v});a.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating);a.equal(x.components.find(c=>c.id==='q')._active,false);a.equal(x.components.find(c=>c.id==='h')._active,false);}});
