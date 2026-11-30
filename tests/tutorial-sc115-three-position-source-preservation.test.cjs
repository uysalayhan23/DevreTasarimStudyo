'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-04',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const wire=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
test('SC115: seven canonical three-position wires, seven original steps and cross-switch quiz survive final overlay',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.beginnerSteps.length,7);
 assert.deepEqual(before.project.wires.map(wire),[
  'g1/L>s1/11','s1/12>sx/1','s1/14>sx/3','sx/2>s2/12',
  'sx/4>s2/14','s2/11>h/X1','h/X2>g1/N']);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.match(after.explanation,/S1\/11.*S2\/1.*S2\/3.*S3\/11/s);
 assert.equal(after.quiz.question,'Ara vaviyen hangi bağlantıyı değiştirir?');
 assert.deepEqual(Array.from(after.quiz.options),[
  'İki gezgin yolun düz ya da çapraz geçişini','Nötr frekansını','Lamba anma gerilimini']);
 assert.equal(after.quiz.answer,0);
 assert.deepEqual(Array.from(after.pedagogyReview.componentIds),[
  'supply-1p','wall-vavien','wall-intermediate','wall-vavien','ceiling-light']);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
});
test('SC115: substituted intermediate, wrong ref, crossed terminal or guided source step is rejected',()=>{
 for(const mutate of [
  l=>{l.project.components[2].typeId='wall-vavien'},
  l=>{l.project.components[2].ref='S3'},
  l=>{l.project.wires[4].to.p='12'},
  l=>{l.steps[3].to.p='14'},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC115 canonical/);}
});
test('SC115: native intermediate and both end switches each toggle lamp across all eight states',()=>{
 const L=QA.curriculum();apply(L);const defs=QA.catalog(),l=L.byId[id],outputs=[];
 for(const a of [false,true])for(const x of [false,true])for(const b of [false,true]){
  const p=clone(l.project);
  p.components.find(c=>c.id==='s1').state=a;
  p.components.find(c=>c.id==='sx').state=x;
  p.components.find(c=>c.id==='s2').state=b;
  const result=Native.solve(p,defs,{now:1200});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  outputs.push(Boolean(p.components.find(c=>c.id==='h')._active));
 }
 assert.deepEqual(outputs,[true,false,false,true,false,true,true,false]);
});
