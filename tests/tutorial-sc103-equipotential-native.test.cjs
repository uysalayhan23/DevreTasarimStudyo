'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const vm=require('node:vm');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const clone=x=>JSON.parse(JSON.stringify(x));
const Simulation=require('../dist/simulation.js');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const id='installation-grounding-src-02';

function curriculum(mutate){
 const L=clone(require('../dist/tutorial-source-outline.js')),ctx={window:{DTSTutorialLessons:L}};
 for(const f of ['tutorial-pedagogy.js','tutorial-installation-pe-batch-q.js','tutorial-curriculum.js'])
  vm.runInNewContext(read(f),ctx,{filename:f});
 const original=clone(L.byId[id]);
 if(mutate)mutate(L.byId[id]);
 vm.runInNewContext(read('tutorial-grounding-first10-specific.js'),ctx,{filename:'tutorial-grounding-first10-specific.js'});
 return {original,after:L.byId[id]};
}

test('SC103 authored five-step equipotential PE lesson survives the final overlay',()=>{
 const {original,after}=curriculum();
 assert.equal(original.kind,'wiring');
 assert.equal(original.beginnerSteps.length,5);
 assert.equal(after.kind,'wiring');
 assert.deepEqual(clone(after.project),original.project);
 assert.deepEqual(clone(after.steps),original.steps);
 assert.deepEqual(clone(after.beginnerSteps),original.beginnerSteps);
 assert.deepEqual(clone(after.materials),original.materials);
 assert.equal(after.explanation,original.explanation);
 assert.equal(after.learningGoal,original.learningGoal);
 assert.match(after.explanation,/BPE\/4.*XPE1\/1/);
 assert.match(after.explanation,/sayısal bir gerilim ölçülmüş sayılmaz/);
 assert.equal(after.pedagogyReview.noSubstitute,true);
 assert.equal(after.pedagogyReview.independentPedagogicalAcceptance,false);
 assert.equal(after.pedagogyReview.windowsVisualAcceptance,false);
 assert.notEqual(after.pedagogyReview.simulationAcceptance,true);
 assert.equal(after.quiz.answer,0);
});

test('SC103 five catalog devices and four guided PE wires use exact native terminals',()=>{
 const {after}=curriculum(),p=after.project,catalog=QA.catalog();
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId])),[
  ['g1','supply-1p'],['b1','bar-pe'],['x1','terminal-pe'],['s1','socket-power'],['e1','ground']]);
 assert.deepEqual(clone(p.wires.map(w=>[w.from.c,w.from.p,w.to.c,w.to.p,w.role])),[
  ['g1','PE','b1','1','PE'],['b1','4','x1','1','PE'],
  ['x1','2','s1','PE','PE'],['b1','5','e1','PE','PE']]);
 assert.equal(p.wires.some(w=>w.role!=='PE'||['L','N'].includes(w.from.p)||['L','N'].includes(w.to.p)),false);
 const parts=new Map(p.components.map(c=>[c.id,c]));
 for(const w of p.wires)for(const end of [w.from,w.to]){
  const typeId=parts.get(end.c)?.typeId;
  assert.ok(typeId,`missing component ${end.c}`);
  assert.ok(catalog[typeId]?.pins?.some(pin=>pin.id===end.p),`invalid ${end.c}/${end.p}`);
 }
 assert.deepEqual(clone(after.steps.map(s=>[s.from.c,s.from.p,s.to.c,s.to.p])),
  clone(p.wires.map(w=>[w.from.c,w.from.p,w.to.c,w.to.p])));
});

test('SC103 unpowered PE graph is native-stable, not proof of protective performance',()=>{
 const {after}=curriculum(),p=clone(after.project),result=Simulation.solve(p,QA.catalog(),{now:1000});
 assert.equal(result.blocked,false);
 assert.equal(result.stable,true);
 assert.equal(result.shortCircuit,false);
 assert.equal(after.pedagogyReview.independentPedagogicalAcceptance,false);
 assert.equal(after.pedagogyReview.windowsVisualAcceptance,false);
 assert.match(after.explanation,/gerçek direnç ve dokunma gerilimi parametreleri yoktur/i);
});

test('SC102 and SC103 REVIEW evidence points to the live native source blob',()=>{
 const progress=JSON.parse(fs.readFileSync(path.join(__dirname,'../LESSON_PROGRESS.json'),'utf8'));
 const data=fs.readFileSync(path.join(__dirname,'../dist/tutorial-grounding-first10-specific.js'));
 const sha=crypto.createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');
 assert.equal(progress.verifiedCompleteCount,0);
 assert.equal(progress.historicalReportedSequentialCompleted,77);
 for(const [id,sequence] of [['installation-grounding-src-01',102],[
  'installation-grounding-src-02',103]]){
  const rec=progress.records.find(x=>x.lessonId===id);
  assert.ok(rec,`missing REVIEW record ${id}`);
  assert.equal(rec.sequence,sequence);
  assert.equal(rec.status,'REVIEW');
  assert.equal(rec.sourceBlobSha,sha);
 }
 assert.equal(progress.records.find(x=>x.sequence===331)?.status,'REVIEW');
});

const faults={
 'substituted PE bar':l=>{l.project.components[1].typeId='lamp';},
 'changed PE terminal':l=>{l.project.wires[1].to.p='2';},
 'missing earth branch':l=>{l.project.wires.pop();},
 'mislabeled live conductor':l=>{l.project.wires[0].role='L';},
 'extra unverified wire':l=>{l.project.wires.push({...clone(l.project.wires[0]),id:'unverified'});},
 'stale guided step':l=>{l.steps[0].to.p='5';},
 'incorrect guided wire role':l=>{l.steps[0].role='L';},
 'mismatched material list':l=>{l.materials[1].typeId='lamp';}
};
for(const [fault,mutate] of Object.entries(faults))
 test(`SC103 ${fault} cannot inherit verified authored teaching`,()=>{
  const {after}=curriculum(mutate);
  assert.equal(after.beginnerSteps.length,3);
  assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
  assert.equal(after.pedagogyReview.simulationAcceptance,false);
 });
