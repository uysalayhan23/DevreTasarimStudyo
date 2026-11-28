'use strict';
// Product-specific terminal contract. This does NOT certify physical safety.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const Components=require('../dist/components.js'),Projects=require('../dist/project-store.js');
const Materials=require('../dist/materials.js');
const Native=require('../dist/simulation.js');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const extension=path.resolve(__dirname,'../dist/siemens-mirror-library.js');
const type='siemens-3rh2911-1ha01-nc';
function library(){
 const scope={window:{}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),scope);
 const before=scope.window.COMPONENT_LIBRARY.length;
 vm.runInNewContext(fs.readFileSync(extension,'utf8'),scope);
 return {before,definitions:scope.window.COMPONENT_LIBRARY};
}
test('3RH2911-1HA01 extension leaves 703 core IDs and retired legacy NC intact',()=>{
 const {before,definitions}=library(),by=Object.fromEntries(definitions.map(d=>[d.id,d]));
 assert.equal(before,703);
 assert.equal(definitions.length,before+1);
 assert.equal(new Set(definitions.map(d=>d.id)).size,definitions.length);
 assert.equal(by['contact-nc'].retiredFromLibrary,true);
 assert.deepEqual(Array.from(by['contact-nc'].pins,p=>p.id),['21','22']);
 const d=by[type];assert.ok(d);
 assert.equal(d.part,'3RH2911-1HA01');
 assert.equal(d.brand,'Siemens');
 assert.equal(d.kind,'contact-nc');
 assert.equal(d.fixedContactMode,'NC');
 assert.equal(d.simulationMirrorMechanicsVerified,false);
 assert.equal(d.visualInfo.match,'representative');
 assert.ok(d.productSource.includes('siemens.com'));
 assert.deepEqual(Array.from(d.pins,p=>p.id),['21','22']);
 assert.ok(!d.retiredFromLibrary);
});
test('product-specific NC cannot turn into NO by GUI, variant swap, or saved contactModes',()=>{
 const d=library().definitions.find(d=>d.id===type),by={[type]:d};
 const c={id:'mirror',typeId:type,ref:'K1',contactModes:{main:'NO'}};
 const group=Components.contactGroups(d)[0];
 assert.equal(Components.contactMode(c,d,group),'NC');
 assert.equal(Components.pinLabel(c,d,d.pins[0]),'21');
 assert.equal(Components.pinLabel(c,d,d.pins[1]),'22');
 assert.deepEqual(Components.contactStates(c,d,false),{main:true});
 assert.deepEqual(Components.contactStates(c,d,true),{main:false});
 assert.equal(Components.setContactMode({},c,'NO',by),false);
 assert.equal(Components.contactVariants(d,by).length,0);
 assert.equal(Components.changeContactType({wires:[]},c,'contact-no',{
  ...by,'contact-no':{id:'contact-no',kind:'contact-no',pins:[{id:'13'},{id:'14'}]}}),false);
 const project=Projects.parse(JSON.stringify({version:7,name:'K1 Eğitim',workspaceMode:'control',
  components:[c],wires:[],junctions:[]}));
 assert.equal(Components.contactMode(project.components[0],d,group),'NC');
 assert.equal(project.components[0].typeId,type);
 const reloaded=Projects.parse(JSON.stringify(Projects.clean(project)));
 assert.equal(reloaded.components[0].ref,'K1');
 assert.equal(Components.contactMode(reloaded.components[0],d,group),'NC');
 assert.equal(Materials.info(d).match,'representative',
  'existing 3RH2911-1FA22 photo must not be advertised as exact HA01');
});
test('old saved generic NC remains readable and retains its legacy modes',()=>{
 const old=Projects.parse(JSON.stringify({version:5,name:'Eski Devre',
  components:[{id:'old',typeId:'contact-nc',ref:'K2',contactModes:{main:'NO'}}],wires:[]}));
 const d=library().definitions.find(x=>x.id==='contact-nc');
 assert.equal(old.components[0].typeId,'contact-nc');
 assert.equal(Components.contactMode(old.components[0],d,Components.contactGroups(d)[0]),'NO');
 assert.equal(Components.setContactMode(old,old.components[0],'NC',{'contact-nc':d}),true,
  'legacy user-editable variants must keep working');
 assert.equal(old.version,7);
});
test('only exact HA01 stored wire endpoints reject forged 13/14 without tightening legacy imports',()=>{
 const project={version:7,name:'K1 pinleri',components:[
  {id:'mirror',typeId:type,ref:'K1'},
  {id:'src',typeId:'supply-1p',ref:'G1'}],wires:[
  {id:'feed',from:{c:'src',p:'L'},to:{c:'mirror',p:'21'}}],junctions:[]};
 const loaded=Projects.parse(JSON.stringify(project));
 assert.equal(loaded.wires[0].to.p,'21');
 assert.equal(Projects.parse(JSON.stringify(Projects.clean(loaded))).wires[0].id,'feed');
 for(const wrong of ['13','14','UNKNOWN']){
  const poisoned=structuredClone(project);poisoned.wires[0].to.p=wrong;
  assert.throws(()=>Projects.parse(JSON.stringify(poisoned)),/21.*22|3RH2911.*terminal/i,
   'do not reinterpret a forged manufacturer pin '+wrong+' on open');
 }
 const generic=structuredClone(project);generic.components[0].typeId='contact-nc';
 generic.wires[0].to.p='13';
 assert.equal(Projects.parse(JSON.stringify(generic)).wires[0].to.p,'13',
  'legacy parser must not silently adopt a global strict pin-migration policy');
});
test('new exact 21-22 contact follows K1 in native solver without pretending to detect weld',()=>{
 const defs=QA.catalog(),d=defs[type];assert.ok(d,'QA production catalog must load new extension');
 const target=QA.curriculum().byId['plc-hardware-programming-src-21'];
 const p=structuredClone(target.project);
 p.components.push({id:'mirror',typeId:type,ref:'K1',x:1100,y:600});
 p.wires.push({id:'mirror-feed',from:{c:'ps',p:'P'},to:{c:'mirror',p:'21'},color:'#e53935',size:1.5,role:'CONTROL'});
 p.wires.push({id:'mirror-return',from:{c:'mirror',p:'22'},to:{c:'plc',p:'X10:11'},color:'#e53935',size:1.5,role:'CONTROL'});
 const solve=now=>{const r=Native.solve(p,defs,{now});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);return p.components.find(c=>c.id==='plc')._plcRuntime.inputs['X10:11'];};
 assert.equal(solve(1000),true,'resting mechanically-linked NC closes');
 p.components.find(c=>c.id==='start').state=true;
 assert.equal(solve(1100),false,'energized K1 opens mechanically-linked NC');
 assert.notEqual(target.pedagogyReview?.physicalAcceptance,true);
});
test('external motor power bridges do not become a fabricated internal welded-mirror test',()=>{
 const defs=QA.catalog(),p=structuredClone(QA.curriculum().byId['plc-hardware-programming-src-21'].project);
 p.components.push({id:'mirror',typeId:type,ref:'K1',x:1100,y:600});
 p.wires.push({id:'mirror-feed',from:{c:'ps',p:'P'},to:{c:'mirror',p:'21'},color:'#e53935',size:1.5,role:'CONTROL'});
 p.wires.push({id:'mirror-return',from:{c:'mirror',p:'22'},to:{c:'plc',p:'X10:11'},color:'#e53935',size:1.5,role:'CONTROL'});
 // These are external bypass wires, NOT independently modeled internal welds.
 for(const [a,b] of [['1','2'],['3','4'],['5','6']])p.wires.push({
  id:'external-bypass-'+a,from:{c:'main',p:a},to:{c:'main',p:b},color:'#222222',size:1.5,role:'POWER'});
 const r=Native.solve(p,defs,{now:1000});
 assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);
 const plc=p.components.find(c=>c.id==='plc');
 assert.equal(plc._plcRuntime.outputs['X12:3'],false);
 assert.equal(plc._plcRuntime.inputs['X10:11'],true,
  'the generic NC still follows its released coil, regardless of external bypass');
 assert.equal(p.components.find(c=>c.id==='motor')._active,true,
  'motor can be powered by an external shunt even when the contactor is released');
 assert.equal(defs[type].simulationMirrorMechanicsVerified,false);
});
