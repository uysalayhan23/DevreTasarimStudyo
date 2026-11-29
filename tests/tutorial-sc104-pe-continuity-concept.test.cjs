'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const vm=require('node:vm');
const path=require('node:path');
const clone=x=>JSON.parse(JSON.stringify(x));
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Simulation=require('../dist/simulation.js');
const id='installation-grounding-src-03';

function curriculum(mutate){
 const L=clone(require('../dist/tutorial-source-outline.js')),ctx={window:{DTSTutorialLessons:L}};
 for(const f of ['tutorial-pedagogy.js','tutorial-installation-pe-batch-q.js','tutorial-curriculum.js'])
  vm.runInNewContext(read(f),ctx,{filename:f});
 const original=clone(L.byId[id]);
 if(mutate)mutate(L.byId[id]);
 vm.runInNewContext(read('tutorial-grounding-first10-specific.js'),ctx,{filename:'tutorial-grounding-first10-specific.js'});
 return {original,after:L.byId[id]};
}

test('SC104 preserves its four-step no-wire PE teaching and specific safety quiz',()=>{
 const {original,after}=curriculum();
 assert.equal(original.kind,'quiz');
 assert.equal(original.beginnerSteps.length,4);
 assert.deepEqual(clone(after.project),original.project);
 assert.deepEqual(clone(after.steps),original.steps);
 assert.deepEqual(clone(after.beginnerSteps),original.beginnerSteps);
 assert.deepEqual(clone(after.materials),original.materials);
 assert.deepEqual(clone(after.quiz),original.quiz);
 assert.equal(after.explanation,original.explanation);
 assert.equal(after.learningGoal,original.learningGoal);
 assert.match(after.explanation,/kayıtlı terminal bağlantısı YOKTUR/);
 assert.match(after.quiz.why,/gerçek PE hattı tamamlandı denemez/);
});

test('SC104 remains five genuine unconnected catalog references, never a wired experiment',()=>{
 const {after}=curriculum(),p=after.project,catalog=QA.catalog();
 assert.equal(after.kind,'quiz');
 assert.equal(p.referenceOnly,true);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),[
  ['pg0','bar-pe','BPE'],['pg1','terminal-pe','PE-K'],['pg2','terminal-pe','PE-L'],
  ['pg3','terminal-pe','PE-S'],['pg4','ground','ET']]);
 assert.equal(p.wires.length,0);
 assert.equal(p.junctions.length,0);
 assert.equal(after.steps.length,0);
 for(const c of p.components)assert.ok(catalog[c.typeId]?.pins?.length,`missing catalog ${c.typeId}`);
 assert.equal(after.pedagogyReview.titleTopologyIssue,'NO_WIRED_PE_CONTINUITY');
 assert.equal(after.pedagogyReview.peContinuityAcceptance,false);
 assert.equal(after.pedagogyReview.earthResistanceAcceptance,false);
});

test('SC104 native empty graph is stable, not proof of PE continuity or earth resistance',()=>{
 const {after}=curriculum(),p=clone(after.project),result=Simulation.solve(p,QA.catalog(),{now:1000});
 assert.equal(result.blocked,false);
 assert.equal(result.stable,true);
 assert.equal(result.shortCircuit,false);
 assert.equal(after.kind,'quiz');
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
 assert.equal(after.pedagogyReview.windowsVisualAcceptance,false);
 assert.match(after.explanation,/sanal süreklilik.*verilmez/i);
});

test('SC102–SC104 REVIEW ledger tracks the current guarded source without certified COMPLETE',()=>{
 const progress=JSON.parse(fs.readFileSync(path.join(__dirname,'../LESSON_PROGRESS.json'),'utf8'));
 const source=fs.readFileSync(path.join(__dirname,'../dist/tutorial-grounding-first10-specific.js'));
 const sha=crypto.createHash('sha1').update(`blob ${source.length}\0`).update(source).digest('hex');
 assert.equal(progress.verifiedCompleteCount,0);
 assert.equal(progress.historicalReportedSequentialCompleted,77);
 for(const [id,seq] of [['installation-grounding-src-01',102],
  ['installation-grounding-src-02',103],['installation-grounding-src-03',104]]){
  const rec=progress.records.find(x=>x.lessonId===id);
  assert.ok(rec,`missing ${id}`);
  assert.equal(rec.sequence,seq);
  assert.equal(rec.status,'REVIEW');
  assert.equal(rec.sourceBlobSha,sha);
 }
 assert.equal(progress.records.find(x=>x.sequence===331)?.status,'REVIEW');
});

const faults={
 'invented terminal wire':l=>{l.project.wires.push({id:'fake-pe',from:{c:'pg0',p:'1'},to:{c:'pg1',p:'1'},role:'PE'});},
 'substituted PE device':l=>{l.project.components[1].typeId='lamp';},
 'missing column reference':l=>{l.project.components.splice(1,1);},
 'false energized experiment':l=>{l.project.referenceOnly=false;},
 'forged continuity acceptance':l=>{l.pedagogyReview.peContinuityAcceptance=true;},
 'missing topology warning':l=>{l.explanation='Kablolar tamamen bağlıdır.';},
 'mismatched teaching materials':l=>{l.materials[2].typeId='lamp';},
 'unsafe quiz assurance':l=>{l.quiz.why='Topraklama sürekliliği ölçüldü ve kesin güvenlidir.';}
};
for(const [fault,mutate] of Object.entries(faults))
 test(`SC104 ${fault} cannot inherit verified no-wire pedagogy`,()=>{
  const {after}=curriculum(mutate);
  assert.equal(after.kind,'quiz');
  assert.equal(after.beginnerSteps.length,3);
  assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
  assert.equal(after.pedagogyReview.simulationAcceptance,false);
 });
