'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-05',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const wire=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
test('SC116: isolated 12VAC bell source keeps three wires, five steps and a secondary-contact quiz',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.beginnerSteps.length,5);
 assert.deepEqual(before.project.wires.map(wire),['tr/S1>b0/13','b0/14>z/1','z/2>tr/S2']);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.safety,before.safety);
 assert.match(after.explanation,/TR1\/S1.*B1\/13.*B1\/14.*Z1\/1.*TR1\/S2/s);
 assert.equal(after.quiz.question,'Tek butona basınca hangi yol kapanır?');
 assert.deepEqual(Array.from(after.quiz.options),[
  'Yalıtılmış 12 V zil çevrimi','230 V şebeke tarafı','PE koruma iletkeni']);
 assert.match(after.quiz.why,/sanal|simülasyon/i);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
});
test('SC116: substituted mains source, shifted secondary endpoint or altered guided step is rejected',()=>{
 for(const mutate of [
  l=>{l.project.components[0].typeId='supply-1p'},
  l=>{l.project.components[0].ref='G1'},
  l=>{l.project.wires[0].from.p='L'},
  l=>{l.project.wires[2].to.p='S1'},
  l=>{l.steps[1].to.p='2'},
  l=>{l.safety='Doğrudan şebekeye bağlanabilir'},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC116 canonical/);}
});
test('SC116: native button and transformerEnabled isolate four possible bell conditions',()=>{
 const L=QA.curriculum();apply(L);const defs=QA.catalog(),l=L.byId[id];
 for(const enabled of [true,false])for(const pressed of [false,true]){
  const p=clone(l.project),button=p.components.find(c=>c.id==='b0');button.state=pressed;
  p.components.find(c=>c.id==='tr').transformerEnabled=enabled;
  const result=Native.solve(p,defs,{now:1200});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  assert.equal(Boolean(p.components.find(c=>c.id==='z')._active),enabled&&pressed);
 }
});
