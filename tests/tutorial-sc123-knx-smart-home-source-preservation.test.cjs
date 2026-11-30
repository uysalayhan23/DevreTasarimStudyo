'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const id='installation-systems-src-12',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const endpoint=w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p;
const authored=[['ps','knx-power','PS1'],['lg','knx-logic','A1'],
 ['ac','knx-actuator','A2'],['h1','ceiling-light','H1']];
const routes=['ps/BUS+>lg/BUS+','ps/BUS−>lg/BUS−','lg/1>ac/BUS+',
 'lg/2>ac/BUS−','ac/1>h1/X1','ac/2>h1/X2'];

test('SC123: actual four-part KNX/lighting source is preserved; absent blind and telegram model are disclosed',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'wiring');
 assert.equal(before.title,'Akıllı ev aydınlatma ve güneşlik kontrolü');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),authored);
 assert.deepEqual(before.project.wires.map(endpoint),routes);
 assert.deepEqual(before.project.wires.map(w=>w.role),['SIGNAL','SIGNAL','SIGNAL','SIGNAL','L1','N']);
 assert.deepEqual(before.steps.map(endpoint),routes);
 assert.equal(before.materials.length,4);
 assert.equal(before.beginnerSteps.length,7);
 assert.match(before.explanation,/Kontrol haberleşme yolu ve yük besleme bağlantıları aynı elektriksel hat değildir/);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.deepEqual(clone(after.beginnerSteps.slice(1)),before.beginnerSteps.slice(1));
 assert.equal(after.explanation,before.explanation);
 assert.match(after.quiz.question,/(KNX|PS1.*A1.*A2)/i);
 assert.equal(after.quiz.answer,0);assert.equal(after.quiz.options.length,3);
 assert.match(after.quiz.why,/(BUS\+|BUS−)/);
 assert.match(after.quiz.why,/H1/);
 assert.match(after.learningGoal,/güneşlik/i);
 assert.match(after.learningGoal,/(modellen|bulunm|yer alm|gösteril)/i);
 assert.match(after.beginnerSteps[0],/güneşlik/i);
 assert.match(after.beginnerSteps[0],/(modellen|bulunm|yer alm|gösteril)/i);
 assert.match(after.safety,/KNX/i);
 assert.match(after.safety,/güneşlik/i);
 assert.match(after.safety,/230\s*V|şebeke/i);
 assert.match(after.safety,/(telegram|protokol)/i);
 assert.match(after.safety,/(ölç|doğrulan|modellen)/i);
 assert.equal(after.learningSupport.nonWorkingDiagramWarning,true);
 assert.equal(after.learningSupport.nativeAcceptanceRequired,true);
 assert.match(after.learningSupport.nativeReviewReason,/KNX|BLIND|TELEGRAM/i);
 for(const key of ['physicalAcceptance','windowsVisualAcceptance',
  'independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance']){
  assert.equal(after.pedagogyReview[key],false,key);
 }
});

test('SC123: altered KNX pins, load, signal roles and forged acceptance fail closed',()=>{
 const corruptions=[
  l=>{l.project.components[0].typeId='ac-source'},
  l=>{l.project.components[1].ref='A3'},
  l=>{l.project.components.pop()},
  l=>{l.project.wires[1].to.p='BUS+'},
  l=>{l.project.wires[2].from.p='2'},
  l=>{l.project.wires[4].from.p='2'},
  l=>{l.project.wires[5].to.p='X1'},
  l=>{l.project.wires[4].role='SIGNAL'},
  l=>{l.project.wires.push({from:{c:'ps',p:'L'},to:{c:'h1',p:'X1'},role:'L1'})},
  l=>{l.project.wires.pop()},
  l=>{l.steps[3].from.p='1'},
  l=>{l.beginnerSteps.splice(2,1)},
  l=>{l.pedagogyReview.physicalAcceptance=true},
  l=>{l.pedagogyReview.windowsVisualAcceptance=true},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
 ];
 for(let n=0;n<corruptions.length;n++){
  const L=QA.curriculum();corruptions[n](L.byId[id]);
  assert.throws(()=>apply(L),/SC123 canonical/,`negative ${n}`);
 }
});

test('SC123: native KNX symbols cannot certify telegram or energize an unsupplied 230 V luminaire',()=>{
 const L=QA.curriculum();apply(L);const project=L.byId[id].project,defs=QA.catalog();
 for(const [name,mutate] of [
  ['authored source',()=>{}],
  ['open KNX BUS+',p=>{p.wires.splice(0,1)}],
  ['crossed KNX BUS− terminal',p=>{p.wires[1].to.p='BUS+'}],
  ['open actuator to lamp',p=>{p.wires.splice(4,1)}],
 ]){
  const copy=clone(project);mutate(copy);
  const result=Native.solve(copy,defs,{now:1200});
  assert.equal(result.stable,true,name);
  assert.equal(result.blocked,false,name);
  assert.equal(result.shortCircuit,false,name);
  for(const part of copy.components){
   assert.equal(Boolean(part._active),false,name+' '+part.id);
   assert.equal(Boolean(part._powered),false,name+' '+part.id);
   assert.equal(Boolean(part._voltageValue),false,name+' '+part.id);
   assert.equal(Boolean(part._currentValue),false,name+' '+part.id);
  }
 }
});
