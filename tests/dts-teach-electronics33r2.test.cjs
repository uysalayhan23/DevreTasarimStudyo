'use strict';
const {test}=require('node:test'), a=require('node:assert/strict');
const S=require('../dist/simulation.js'),T=require('../dist/teach-electronics.js'),defs=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs').catalog();
const part=(id,typeId,props={})=>({id,typeId,x:0,y:0,...props});
const wire=(a,p,b,q)=>({from:{c:a,p},to:{c:b,p:q},role:'CONTROL'});
function run(x){const r=S.solve(x,defs,{now:1000});a.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating);const q=x.components.find(c=>c.id==='q');const read=T.read(q,defs[q.typeId],true,true,{project:x,byId:defs,now:q._solveNow});a.equal(read.status,'live');return read.fields.find(f=>f.label==='Kanal model durumu')?.value;}
function highSide(type,control,common,output){return {components:[part('s','arduino-bench-supply',{dcVoltage:12}),part('q',type),part('h','standard-light',{resistance:120})],wires:[wire('s','P','q',common),wire('q',output,'h','X1'),wire('h','X2','s','M'),wire('s','P','q',control)],junctions:[]};}
for(const [type,g,s,d] of [['bd140-pnp','B','E','C'],['mosfet-p','G','S','D']])test(type+' independent high-side off/on/off',()=>{const x=highSide(type,g,s,d);for(const on of [false,true,false]){x.wires[3]=wire('s',on?'M':'P','q',g);a.equal(run(x),on);a.equal(x.components[2]._active,on);}});
test('JFET zero bias and negative cutoff with independent source',()=>{const x={components:[part('s','arduino-bench-supply',{dcVoltage:12}),part('b','arduino-bench-supply',{dcVoltage:5}),part('q','j113-jfet'),part('h','standard-light',{resistance:120})],wires:[wire('s','P','h','X1'),wire('h','X2','q','D'),wire('q','S','s','M'),wire('b','P','s','M'),wire('q','G','s','M')],junctions:[]};for(const on of [true,false,true]){x.wires[4]=wire('q','G',on?'s':'b','M');a.equal(run(x),on);a.equal(x.components[3]._active,on);}});
// A DIAC is intentionally tested with a real series load. No scene identity or
// internal solver flags are injected. The ideal model may lack a stable
// above-breakover operating point; such a result is not a live reading.
test('DIAC below breakover, both polarities: no asserted channel or load',()=>{for(const reverse of [false,true]){const x={components:[part('s','arduino-bench-supply',{dcVoltage:24}),part('q','db3-diac'),part('h','standard-light',{resistance:120})],wires:[wire('s','P','h','X1'),wire('h','X2','q',reverse?'A2':'A1'),wire('q',reverse?'A1':'A2','s','M')],junctions:[]};a.equal(run(x),false);a.equal(x.components[2]._active,false);}});

for(const [kind,phrase] of [['bjt-pnp','emetör-baz'],['mosfet-p','VSG'],['jfet-n','JFET'],['diac','Diyak']])test(kind+' live explanation and unknown gate',()=>{for(const on of [true,false]){const state={kind,status:'live',fields:[{label:'Kanal model durumu',value:on,unit:''}]};a.ok(T.explain(state).includes(phrase));a.ok(T.explain(state).includes('tek başına'));}a.ok(!T.explain({kind,status:'unknown',fields:[]}).includes(phrase));});
