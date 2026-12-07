'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum:L,make}=openingGate();
const ids=[...['008','009','010','011'].map(n=>'electronic-component-basics-outline-'+n),...Array.from({length:11},(_,i)=>'opamp-apps-outline-'+String(i+33).padStart(3,'0')),'electronic-component-basics-outline-036'];
const error=/Özgün röle\/özel LM358 kaynak devresi veya kabul sınırı değişmiş/;
function reject(id,mutate){const l=structuredClone(L.byId[id]);mutate(l);assert.throws(()=>make(l),error);}
test('16 protected authored relay and op-amp lessons open without source changes or physical acceptance',()=>{
 for(const id of ids){const l=L.byId[id];assert.ok(l,id);const before=JSON.stringify(l),p=make(l);assert.ok(p.wires.length>=8,id);assert.equal(p.wires.length,l.project.wires.length,id);assert.equal(l.pedagogyReview.physicalAcceptance,false,id);assert.equal(JSON.stringify(l),before,id);}
});
for(const id of ids)test(id+' rejects missing or altered source topology and false acceptance',()=>{
 for(const w of L.byId[id].project.wires)reject(id,l=>{l.project.wires=l.project.wires.filter(x=>x.id!==w.id);});
 for(const c of L.byId[id].project.components)reject(id,l=>{l.project.components.find(x=>x.id===c.id).ref='UNKNOWN';});
 reject(id,l=>{l.pedagogyReview.physicalAcceptance=true;});
 reject(id,l=>{l.pedagogyReview.windowsVisualAcceptance=true;});
 reject(id,l=>{l.steps[0].to.p='INVALID';});
 reject(id,l=>{l.materials[0].typeId='INVALID';});
 reject(id,l=>{l.project.wires[0].id=l.project.wires[1].id;});
});
test('SC247 static diode polarity is protected without promoting transient acceptance',()=>{
 const id=ids[1],l=L.byId[id];assert.equal(l.pedagogyReview.flybackTransientAcceptance,false);reject(id,x=>{x.project.wires.find(w=>w.from.c==='d'&&w.from.p==='K').from.p='A';});
 reject(id,x=>{x.pedagogyReview.flybackTransientAcceptance=true;});
});
test('special op-amp electrical values and measurement probes cannot silently change',()=>{
 let valueCases=0,probeCases=0;
 for(const id of ids.slice(4)){const l=L.byId[id];for(const c of l.project.components){if(typeof c.resistance==='number'){valueCases++;reject(id,x=>{x.project.components.find(y=>y.id===c.id).resistance*=2;});}if(c.probeTarget){probeCases++;reject(id,x=>{x.project.components.find(y=>y.id===c.id).probeTarget.p='INVALID';});}}}
 assert.ok(valueCases>10);assert.ok(probeCases>0);
});
