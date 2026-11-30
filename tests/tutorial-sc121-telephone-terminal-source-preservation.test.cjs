'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-10',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const endpoints=p=>p.wires.map(w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p);

test('SC121: KTK-DTK-T1 four-wire telephone a/b source preserves five steps and replaces false bell safety',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.title,'Telefon terminal kutusu bağlantısı');
 assert.equal(before.kind,'wiring');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),[
  ['f1','phone-floor-box','KTK'],['a1','phone-apartment-box','DTK'],
  ['t1','telephone','T1']]);
 assert.deepEqual(endpoints(before.project),[
  'f1/a>a1/a','f1/b>a1/b','a1/a>t1/a','a1/b>t1/b']);
 assert.equal(before.steps.length,4);assert.equal(before.beginnerSteps.length,5);
 assert.match(before.explanation,/santral/i);
 assert.match(before.safety,/12 VAC/); // source defect; do not preserve
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.quiz.question,'KTK → DTK → T1 arasında telefonun a ve b damarları nasıl bağlanır?');
 assert.equal(after.quiz.answer,0);
 assert.equal(after.quiz.options.length,3);
 assert.match(after.quiz.why,/KTK\/a.*DTK\/a.*T1\/a/);
 assert.match(after.quiz.why,/KTK\/b.*DTK\/b.*T1\/b/);
 assert.match(after.safety,/telefon/i);
 assert.match(after.safety,/santral/i);
 assert.match(after.safety,/gerilim/i);
 assert.doesNotMatch(after.safety,/12 VAC|zil trafosu|yalıtılmış trafosu/i);
 for(const key of ['visualAcceptance','simulationAcceptance','physicalAcceptance',
  'windowsVisualAcceptance','independentPedagogicalAcceptance']){
  assert.equal(after.pedagogyReview[key],false,key);
 }
});
test('SC121: crossed a/b, substituted telephone hardware, phantom source and fabricated acceptance fail closed',()=>{
 for(const mutate of [
  l=>{l.project.components[1].typeId='bell-transformer'},
  l=>{l.project.components[2].ref='T2'},
  l=>{l.project.wires[1].to.p='a'},
  l=>{l.project.wires[3].to.p='a'},
  l=>{l.project.wires.push({from:{c:'f1',p:'a'},to:{c:'t1',p:'b'},role:'SIGNAL'})},
  l=>{l.project.components.push({id:'phantom',typeId:'supply-1p',ref:'G1'})},
  l=>{l.steps[2].to.p='b'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
  l=>{l.pedagogyReview.physicalAcceptance=true},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC121 canonical/);}
});
test('SC121: native passive a/b telephone path has no invented call, ringer, supply or measured voltage',()=>{
 const L=QA.curriculum();apply(L);const p=L.byId[id].project,defs=QA.catalog();
 for(const [name,change] of [
  ['authored four-wire a/b path',p=>{}],
  ['open a conductor',p=>{p.wires.splice(0,1)}],
  ['cross one a/b conductor',p=>{p.wires[1].to.p='a'}],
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
 assert.match(QA.curriculum().byId[id].explanation,/zil sinyali veya konuşma devresi modeli görünmüyor/);
});
