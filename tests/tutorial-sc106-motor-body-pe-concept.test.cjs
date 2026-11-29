'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const id='installation-grounding-src-05';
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
test('SC106 source is only two symbolic references: no motor, wires or PE continuity proof',()=>{
 const {before}=lesson();
 assert.equal(before.kind,'quiz');
 assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);
 assert.equal(before.project.junctions.length,0);
 assert.deepEqual(before.project.components.map(x=>[x.id,x.typeId,x.ref]),[['pg0','tutorial-conductor-cable','X1'],['pg1','terminal-2','X2']]);
 assert.equal(before.pedagogyReview.physicalAcceptance,false);
});
test('SC106 original four steps, motor PE limitations and quiz survive verified exact source',()=>{
 const {before,after}=lesson();
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(after.beginnerSteps,before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.deepEqual(after.quiz,before.quiz);
 assert.match(after.beginnerSteps[2],/gerçek PE sürekliliği bu sahnede ölçülmüyor/);
 assert.match(after.explanation,/Koruma iletkeninin varlığı tek başına izolasyon testinin/);
 assert.equal(after.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
});
for(const [name,mutate] of [
 ['invent motor',l=>l.project.components.push({id:'m1',typeId:'motor-3p'})],
 ['invent PE wiring',l=>l.project.wires.push({from:{c:'pg0',p:'1'},to:{c:'pg1',p:'1'},role:'PE'})],
 ['swap cable product',l=>l.project.components[0].typeId='terminal-pe'],
 ['swap component identity',l=>l.project.components[1].id='wrong'],
 ['swap source ref',l=>l.project.components[1].ref='X9'],
 ['remove terminal',l=>l.project.components.pop()],
 ['change matching material',l=>l.materials[0].typeId='terminal-pe'],
 ['forge step',l=>l.steps.push({role:'PE'})],
 ['claim physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
 ['claim visual acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
 ['claim pedagogical acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
 ['erase measurement limitation',l=>l.beginnerSteps[2]='PE continuity measured'],
 ['erase isolation warning',l=>l.explanation='Safe motor'],
 ['alter quiz safety answer',l=>l.quiz.answer=1],
])test('SC106 negative: '+name+' refuses preserved authored source',()=>{
 const {after}=lesson(mutate);
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
});
test('SC106 ledger remains REVIEW and its shared source SHA is pinned',()=>{
 const progress=JSON.parse(fs.readFileSync(path.join(__dirname,'../LESSON_PROGRESS.json'),'utf8'));
 const entry=progress.records.find(x=>x.lessonId===id);
 assert.ok(entry);
 assert.equal(entry.status,'REVIEW');
 const source=Buffer.from(read('tutorial-grounding-first10-specific.js'));
 assert.equal(entry.sourceBlobSha,crypto.createHash('sha1').update(`blob ${source.length}\0`).update(source).digest('hex'));
 assert.equal(progress.verifiedCompleteCount,0);
 assert.equal(progress.historicalReportedSequentialCompleted,77);
 assert.equal(progress.records.find(x=>x.sequence===331).status,'REVIEW');
});
