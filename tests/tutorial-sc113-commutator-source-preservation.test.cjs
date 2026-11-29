'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-02',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const wire=w=>w.from?.c+'/'+w.from?.p+'>'+w.to?.c+'/'+w.to?.p;
test('SC113: six canonical connections and five commutator steps survive final overlay',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.beginnerSteps.length,5);
 assert.deepEqual(before.project.wires.map(wire),[
  'g1/L>s/1','g1/L>s/3','s/2>h1/X1','s/4>h2/X1','h1/X2>g1/N','h2/X2>g1/N']);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.match(after.explanation,/S1\/1.*S1\/3.*H1\/X1.*H2\/X1/s);
 assert.equal(after.quiz.question,'Komütatörün iki kolu hangi işi yapar?');
 assert.deepEqual(Array.from(after.quiz.options),['H1 ve H2’yi ayrı ayrı anahtarlar','Nötr ile PE’yi birleştirir','Kaynağın frekansını değiştirir']);
 assert.equal(after.quiz.answer,0);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
});
test('SC113: tampered device, terminal endpoint or guided source step fails closed',()=>{
 for(const mutate of [
  l=>{l.project.components[1].typeId='wall-switch'},
  l=>{l.project.wires[3].to.p='X2'},
  l=>{l.project.wires[0].from.c='s'},
  l=>{l.steps[2].to.p='X2'},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC113 canonical/);}
});
test('SC113: final overlay retains native lamp response, with no invented measurements',()=>{
 const L=QA.curriculum();apply(L);const defs=QA.catalog(),l=L.byId[id];
 for(const [a,b] of [[false,false],[true,false],[false,true],[true,true]]){
  const p=clone(l.project);p.components.find(c=>c.id==='s').switchStates={a,b};
  const result=Native.solve(p,defs,{now:1200});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  const lit=p.components.filter(c=>['h1','h2'].includes(c.id)).map(c=>Boolean(c._active));
  assert.deepEqual(lit,[a,b]);
 }
});
