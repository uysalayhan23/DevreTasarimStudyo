'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const clone=x=>JSON.parse(JSON.stringify(x));
const Simulation=require('../dist/simulation.js');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
function curriculum(mutate){
 const L=clone(require('../dist/tutorial-source-outline.js')),ctx={window:{DTSTutorialLessons:L}};
 for(const f of ['tutorial-pedagogy.js','tutorial-installation-pe-batch-q.js','tutorial-curriculum.js'])vm.runInNewContext(read(f),ctx,{filename:f});
 const original=clone(L.byId['installation-grounding-src-01']);
 if(mutate)mutate(L.byId['installation-grounding-src-01']);
 vm.runInNewContext(read('tutorial-grounding-first10-specific.js'),ctx,{filename:'tutorial-grounding-first10-specific.js'});
 return {original,after:L.byId['installation-grounding-src-01']};
}
test('SC102 authored five-step PE tracing lesson survives the final conceptual overlay',()=>{
 const {original,after}=curriculum();
 assert.equal(after.kind,'wiring');
 assert.deepEqual(clone(after.project),original.project);
 assert.deepEqual(clone(after.steps),original.steps);
 assert.deepEqual(clone(after.beginnerSteps),original.beginnerSteps);
 assert.equal(after.explanation,original.explanation);
 assert.equal(after.beginnerSteps.length,5);
 assert.equal(after.pedagogyReview.noSubstitute,true);
 assert.notEqual(after.pedagogyReview.simulationAcceptance,true);
 assert.equal(after.quiz.answer,0);
});
test('SC102 two PE wires connect actual source, terminal and ground pins only',()=>{
 const {after}=curriculum(),p=after.project;
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId])),[['g1','supply-1p'],['x1','terminal-pe'],['e1','ground']]);
 assert.deepEqual(clone(p.wires.map(w=>[w.from.c,w.from.p,w.to.c,w.to.p,w.role])),[
  ['g1','PE','x1','1','PE'],['x1','2','e1','PE','PE']]);
 assert.equal(p.wires.some(w=>['L','N'].includes(w.from.p)||['L','N'].includes(w.to.p)),false);
 assert.match(after.explanation,/elektrot direnci|açma süresi/i);
});
test('SC102 native solver keeps the unpowered PE example stable without a false short circuit',()=>{
 const p=clone(curriculum().after.project),result=Simulation.solve(p,QA.catalog(),{now:1000});
 assert.equal(result.blocked,false);
 assert.equal(result.stable,true);
 assert.equal(result.shortCircuit,false);
 assert.equal(p.wires.every(w=>w.role==='PE'),true);
});
for(const fault of ['substituted device','reversed terminal','missing connection'])test(`SC102 ${fault} cannot inherit verified lesson acceptance`,()=>{
 const {after}=curriculum(l=>{
  if(fault==='substituted device')l.project.components[1].typeId='lamp';
  if(fault==='reversed terminal')l.project.wires[0].to.p='2';
  if(fault==='missing connection')l.project.wires.pop();
 });
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
});
