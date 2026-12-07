'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum:L,make}=openingGate();
const ids=['motor-direct-power-outline-019','motor-direct-power-outline-020','opamp-apps-outline-026','opamp-apps-outline-028','opamp-apps-outline-044'];
const part=(l,id)=>l.project.components.find(c=>c.id===id);
const reject=(id,mutate)=>{const l=structuredClone(L.byId[id]);mutate(l);assert.throws(()=>make(l),/Özgün röle\/LM358 kaynak/);};
test('SC250/251 and SC355/357/377 actual final authored graphs open intact',()=>{
 for(const [i,id] of ids.entries()){const l=L.byId[id],before=JSON.stringify(l),p=make(l);assert.equal(p.wires.length,[9,20,14,14,16][i]);assert.equal(JSON.stringify(l),before);assert.equal(l.pedagogyReview.physicalAcceptance,false);}
});
for(const id of ids)test(id+' protected opening rejects missing leads, reference mismatch and false acceptance',()=>{
 for(const w of L.byId[id].project.wires)reject(id,l=>{l.project.wires=l.project.wires.filter(x=>x.id!==w.id);});
 for(const c of L.byId[id].project.components)reject(id,l=>{part(l,c.id).ref='UNKNOWN';});
 reject(id,l=>{l.pedagogyReview.physicalAcceptance=true;});
 reject(id,l=>{l.pedagogyReview.windowsVisualAcceptance=true;});
 reject(id,l=>{l.steps[0].to.p='INVALID';});
 reject(id,l=>{l.materials[0].typeId='resistor';});
});
test('SC251 cross-interlock and SC355/357/377 spare channel, meter and feedback guards fail closed',()=>{
 reject(ids[1],l=>{part(l,'selector').position=2;});
 reject(ids[1],l=>{l.project.wires.find(w=>w.to.c==='lockF').from.p='15';});
 reject(ids[1],l=>{l.pedagogyReview.independentElectricalInterlockAcceptance=true;});
 for(const id of ids.slice(2)){reject(id,l=>{part(l,'g1').dcVoltage=12;});reject(id,l=>{part(l,'r2').resistance=10000;});reject(id,l=>{part(l,'v1-red').probeTarget.p='7';});reject(id,l=>{part(l,'v1').meterPosition=5;});reject(id,l=>{l.project.wires.find(w=>w.from.c==='u1'&&w.from.p==='7').to.p='3';});}
});
