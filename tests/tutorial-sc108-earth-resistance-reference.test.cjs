'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const id='installation-grounding-src-07';
const clone=x=>JSON.parse(JSON.stringify(x));
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
function lesson(mutate){
 const L=clone(require('../dist/tutorial-source-outline.js'));
 const c={window:{DTSTutorialLessons:L}};
 for(const f of ['tutorial-pedagogy.js','tutorial-installation-pe-batch-q.js','tutorial-curriculum.js'])vm.runInNewContext(read(f),c);
 const before=clone(L.byId[id]);
 if(mutate)mutate(L.byId[id]);
 vm.runInNewContext(read('tutorial-grounding-first10-specific.js'),c);
 return {before,after:clone(L.byId[id])};
}
test('SC108 original is only earth-meter reference and ground, with no terminals or measured Ω',()=>{
 const {before}=lesson();
 assert.equal(before.kind,'quiz');
 assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);
 assert.equal(before.project.junctions.length,0);
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),[['pg0','tutorial-earth-tester','X1'],['pg1','ground','X2']]);
 assert.match(before.explanation,/bağlantı terminalleri ve çalışır toprak direnci ölçüm çözümü yoktur/);
 assert.equal(before.pedagogyReview.physicalAcceptance,false);
});
test('SC108 preserves exact four source steps, Ω impossibility, explanatory text and original quiz',()=>{
 const {before,after}=lesson();
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(after.beginnerSteps,before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.deepEqual(after.quiz,before.quiz);
 assert.match(after.beginnerSteps[2],/Ω değeri üretme/);
 assert.match(after.explanation,/bu kartta gerçek bir Ω değeri ölçülmez/);
 assert.equal(after.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
});
for(const [name,mutate] of [
 ['invent meter leads',l=>l.project.wires.push({from:{c:'pg0',p:'E'},to:{c:'pg1',p:'PE'},role:'PE'})],
 ['replace conceptual tester',l=>l.project.components[0].typeId='multimeter'],
 ['replace ground with neutral',l=>l.project.components[1].typeId='terminal-n'],
 ['swap tester identity',l=>l.project.components[0].id='fake'],
 ['mislabel tester reference',l=>l.project.components[0].ref='X9'],
 ['remove ground',l=>l.project.components.pop()],
 ['change materials',l=>l.materials[0].typeId='multimeter'],
 ['fake guided wire',l=>l.steps.push({role:'PE'})],
 ['forge physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
 ['forge visual acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
 ['forge independent acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
 ['erase terminal limitation',l=>l.explanation='Earth resistance is precisely 1 ohm'],
 ['invent Ω value in guided step',l=>l.beginnerSteps[2]='Ölçüm: 0.1 Ω'],
 ['erase no-wire warning',l=>l.beginnerSteps[1]='Meter is now wired'],
 ['forge quiz answer',l=>l.quiz.answer=1],
])test('SC108 negative: '+name+' must reject authored-path preservation',()=>{
 const {after}=lesson(mutate);
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
});
test('SC108 REVIEW ledger pins shared blob and SC331 K1 REVIEW is untouched',()=>{
 const p=JSON.parse(fs.readFileSync(path.join(__dirname,'../LESSON_PROGRESS.json'),'utf8'));
 const entry=p.records.find(x=>x.lessonId===id);
 assert.ok(entry);
 assert.equal(entry.status,'REVIEW');
 const source=Buffer.from(read('tutorial-grounding-first10-specific.js'));
 const sha=crypto.createHash('sha1').update(`blob ${source.length}\0`).update(source).digest('hex');
 assert.equal(entry.sourceBlobSha,sha);
 assert.equal(p.verifiedCompleteCount,0);
 assert.equal(p.historicalReportedSequentialCompleted,77);
 assert.equal(p.records.find(x=>x.sequence===331).status,'REVIEW');
});
