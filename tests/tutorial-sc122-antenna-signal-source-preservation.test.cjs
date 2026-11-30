'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const id='installation-systems-src-11',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const endpoints=p=>p.wires.map(w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p);

test('SC122: ANT1-AD1-TV1 passive antenna topology, five source steps and truthful RF-specific quiz persist',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'wiring');
 assert.equal(before.title,'Anten tesisatı temel bağlantısı');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),[
  ['d1','satellite-dish','ANT1'],['a1','antenna-distributor','AD1'],['tv','tv-socket','TV1']]);
 assert.deepEqual(endpoints(before.project),['d1/OUT>a1/IN','a1/OUT>tv/IN']);
 assert.deepEqual(before.project.wires.map(w=>w.role),['SIGNAL','SIGNAL']);
 assert.equal(before.steps.length,2);assert.equal(before.beginnerSteps.length,5);
 assert.match(before.explanation,/merkez iletken sinyali taşır/);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.quiz.question,'ANT1’den TV1’e anten sinyali hangi terminal sırasını izler?');
 assert.equal(after.quiz.answer,0);assert.equal(after.quiz.options.length,3);
 assert.match(after.quiz.why,/ANT1\/OUT.*AD1\/IN.*AD1\/OUT.*TV1\/IN/);
 assert.match(after.safety,/RF/);
 assert.match(after.safety,/kalkan/i);
 assert.match(after.safety,/ölç/i);
 assert.match(after.safety,/(fiziksel|gerçek)/i);
 assert.equal(after.learningSupport.nonWorkingDiagramWarning,true);
 for(const key of ['physicalAcceptance','windowsVisualAcceptance',
  'independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance']){
  assert.equal(after.pedagogyReview[key],false,key);
 }
});
test('SC122: antenna substitution, forged coax endpoint, phantom conductor and acceptance fail closed',()=>{
 for(const mutate of [
  l=>{l.project.components[0].typeId='bell-transformer'},
  l=>{l.project.components[1].ref='AD2'},
  l=>{l.project.wires[0].from.p='IN'},
  l=>{l.project.wires[0].to.p='OUT'},
  l=>{l.project.wires[1].to.p='OUT'},
  l=>{l.project.wires.push({from:{c:'d1',p:'OUT'},to:{c:'tv',p:'IN'},role:'SIGNAL'})},
  l=>{l.steps[1].from.p='IN'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
  l=>{l.pedagogyReview.physicalAcceptance=true},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC122 canonical/);}
});
test('SC122: native diagram-only antenna path cannot certify RF level, coax shield or reception',()=>{
 const L=QA.curriculum();apply(L);const p=L.byId[id].project,defs=QA.catalog();
 for(const [name,change] of [
  ['authored antenna to distributor to socket',p=>{}],
  ['open ANT1 feed',p=>{p.wires.splice(0,1)}],
  ['wrong AD1 output to TV1 OUT',p=>{p.wires[1].to.p='OUT'}],
 ]){
  const copy=clone(p);change(copy);
  const result=Native.solve(copy,defs,{now:1200});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating,name);
  for(const part of copy.components){
   assert.equal(Boolean(part._active),false,name+' '+part.id);
   assert.equal(Boolean(part._powered),false,name+' '+part.id);
   assert.equal(Boolean(part._voltageValue),false,name+' '+part.id);
   assert.equal(Boolean(part._currentValue),false,name+' '+part.id);
  }
 }
 assert.match(L.byId[id].explanation,/RF kaynak\/uygun test cihazı yoksa|Kayıtlı şemadan izlenecek bağlantılar:/);
});
