'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-06',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const wire=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
test('SC117: canonical three parallel bell branches, six steps, and all-button pedagogy survive final overlay',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.beginnerSteps.length,6);
 assert.deepEqual(before.project.wires.map(wire),[
  'tr/S1>b0/13','b0/14>z/1','tr/S1>b1/13','b1/14>z/1',
  'tr/S1>b2/13','b2/14>z/1','z/2>tr/S2']);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.safety,before.safety);
 assert.match(after.learningGoal,/Üç çağrı butonunun/);
 assert.match(after.explanation,/B2 ve B3.*paralel/s);
 assert.equal(after.quiz.question,'Üç paralel butondan herhangi birine basınca ne olur?');
 assert.deepEqual(Array.from(after.quiz.options),[
  'Ortak zil için bir çağrı yolu kapanır','Bütün butonlar seri bağlanır','Trafo çıkışı iki katına çıkar']);
 assert.equal(after.quiz.answer,0);
 assert.deepEqual(Array.from(after.pedagogyReview.componentIds),[
  'bell-transformer','bell-push','bell-push','bell-push','bell-electronic']);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
});
test('SC117: switched mains, missing parallel branch, wrong contact, ref or misleading safety is rejected',()=>{
 for(const mutate of [
  l=>{l.project.components[0].typeId='supply-1p'},
  l=>{l.project.components[3].ref='B2'},
  l=>{l.project.wires[4].from.p='S2'},
  l=>{l.project.wires.pop()},
  l=>{l.steps[5].from.p='13'},
  l=>{l.safety='230 VAC şebekeye bağla'},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC117 canonical/);}
});
test('SC117: 16 native transformer-enabled/button masks yield independent OR of three secondary pushes',()=>{
 const L=QA.curriculum();apply(L);const defs=QA.catalog(),l=L.byId[id];
 for(const enabled of [true,false])for(let mask=0;mask<8;mask++){
  const p=clone(l.project);p.components.find(c=>c.id==='tr').transformerEnabled=enabled;
  for(let i=0;i<3;i++)p.components.find(c=>c.id==='b'+i).state=Boolean(mask&(1<<i));
  const result=Native.solve(p,defs,{now:1200});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  assert.equal(Boolean(p.components.find(c=>c.id==='z')._active),enabled&&mask!==0,
   'transformer '+enabled+', buttons '+mask.toString(2).padStart(3,'0'));
 }
});
