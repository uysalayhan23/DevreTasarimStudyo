'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-03',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const wire=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
test('SC114: five canonical traveler wires, original five steps and on-topic quiz survive final overlay',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.beginnerSteps.length,5);
 assert.deepEqual(before.project.wires.map(wire),[
  'g1/L>s1/11','s1/12>s2/12','s1/14>s2/14','s2/11>h/X1','h/X2>g1/N']);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.match(after.explanation,/S1\/12.*S2\/12.*S1\/14.*S2\/14/s);
 assert.equal(after.quiz.question,'İki vaviyenin arasında bulunan iki hat ne işe yarar?');
 assert.deepEqual(Array.from(after.quiz.options),[
  'Anahtarların seçtiği güzergâhı taşır','İki ayrı nötr sağlar','PE üzerinden lamba besler']);
 assert.equal(after.quiz.answer,0);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
});
test('SC114: swapped vavien, traveler terminal, ref or step is rejected',()=>{
 for(const mutate of [
  l=>{l.project.components[2].typeId='wall-intermediate'},
  l=>{l.project.components[1].ref='S2'},
  l=>{l.project.wires[2].to.p='12'},
  l=>{l.steps[1].to.p='14'},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC114 canonical/);}
});
test('SC114: native lamp changes when either two-way switch toggles; all four states stable',()=>{
 const L=QA.curriculum();apply(L);const defs=QA.catalog(),l=L.byId[id],out=[];
 for(const [first,second] of [[false,false],[true,false],[false,true],[true,true]]){
  const p=clone(l.project);
  p.components.find(c=>c.id==='s1').state=first;
  p.components.find(c=>c.id==='s2').state=second;
  const result=Native.solve(p,defs,{now:1200});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  out.push(Boolean(p.components.find(c=>c.id==='h')._active));
 }
 assert.deepEqual(out,[true,false,false,true]);
});
