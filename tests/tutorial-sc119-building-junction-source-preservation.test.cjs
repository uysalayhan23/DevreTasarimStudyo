'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-08',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const endpoints=p=>p.wires.map(w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p);
test('SC119: G1/B1-L/B1-N/H1 four-wire source retains five real steps and a splice-specific quiz',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'wiring');assert.equal(before.project.components.length,4);
 assert.deepEqual(endpoints(before.project),['g1/L>j1/1','j1/2>h1/X1','g1/N>j2/3','j2/4>h1/X2']);
 assert.equal(before.steps.length,4);assert.equal(before.beginnerSteps.length,5);
 assert.match(before.explanation,/anahtarı bulunmadığından gerçek bina tesisatının/);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.quiz.question,'Buat içindeki B1-L ve B1-N eklerini neden ayrı tutmalıyız?');
 assert.match(after.quiz.why,/kısa devre/);
 assert.equal(after.quiz.answer,0);assert.equal(after.quiz.options.length,3);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.independentPedagogicalAcceptance,false);
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
 assert.equal(after.pedagogyReview.windowsVisualAcceptance,false);
});
test('SC119: wrong junction, misplaced phase/neutral terminal, changed guided step or fabricated acceptance fails closed',()=>{
 for(const mutate of [
  l=>{l.project.components[2].typeId='wire-junction'},
  l=>{l.project.components[1].ref='B1-N'},
  l=>{l.project.wires[2].to.c='j1'},
  l=>{l.project.wires[3].from.p='2'},
  l=>{l.steps[1].to.p='X2'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC119 canonical/);}
});
test('SC119: native lamp needs separate phase and neutral splices; combined splice short circuits',()=>{
 const L=QA.curriculum();apply(L);const p=L.byId[id].project,defs=QA.catalog();
 for(const [caseName,change,lit,shorted] of [
  ['intact',p=>{},true,false],
  ['open phase',p=>p.wires.splice(0,1),false,false],
  ['open neutral',p=>p.wires.splice(2,1),false,false],
  ['phase-neutral splice short',p=>{p.wires[2].to.c='j1';p.wires[3].from.c='j1';},false,true],
 ]){
  const copy=clone(p);change(copy);
  const result=Native.solve(copy,defs,{now:1000});
  assert.equal(result.blocked,false,caseName);
  assert.equal(result.stable,true,caseName);
  assert.equal(result.shortCircuit,shorted,caseName);
  const lamp=copy.components.find(c=>c.id==='h1');
  assert.equal(Boolean(lamp._active),lit,caseName);
  assert.equal(Boolean(lamp._powered),lit,caseName);
 }
});
