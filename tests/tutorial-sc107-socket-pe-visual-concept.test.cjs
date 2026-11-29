'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const id='installation-grounding-src-06';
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
test('SC107 native source has a socket, PE terminal and ground as NO-WIRE references',()=>{
 const {before}=lesson();
 assert.equal(before.kind,'quiz');
 assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);
 assert.equal(before.project.junctions.length,0);
 assert.deepEqual(before.project.components.map(x=>[x.id,x.typeId,x.ref]),[['pg0','socket-power','X1'],['pg1','terminal-pe','X2'],['pg2','ground','X3']]);
 assert.equal(before.pedagogyReview.physicalAcceptance,false);
});
test('SC107 preserves four authored L/N/PE steps, visual-only limitations and quiz',()=>{
 const {before,after}=lesson();
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(after.beginnerSteps,before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.deepEqual(after.quiz,before.quiz);
 assert.match(after.explanation,/Sadece renk veya görünüşten süreklilik, kutuplama ve koruma başarısı doğrulanamaz/);
 assert.match(after.beginnerSteps[2],/ölçüm kanıtının eksik olduğunu/);
 assert.equal(after.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
});
for(const [name,mutate] of [
 ['add fake PE wire',l=>l.project.wires.push({from:{c:'pg0',p:'PE'},to:{c:'pg1',p:'1'},role:'PE'})],
 ['replace socket',l=>l.project.components[0].typeId='lamp'],
 ['replace PE terminal with neutral',l=>l.project.components[1].typeId='terminal-n'],
 ['rename ground reference',l=>l.project.components[2].ref='X9'],
 ['remove ground reference',l=>l.project.components.pop()],
 ['swap component identity',l=>l.project.components[0].id='wrong'],
 ['swap material type',l=>l.materials[1].typeId='terminal-n'],
 ['claim guided wiring',l=>l.steps.push({role:'PE'})],
 ['forge physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
 ['forge Windows acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
 ['forge pedagogy acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
 ['erase appearance limitation',l=>l.explanation='Socket appearance guarantees protection'],
 ['erase measurement missing',l=>l.beginnerSteps[2]='Continuity measured'],
 ['erase no-wire warning',l=>l.beginnerSteps[1]='Socket is wired'],
 ['forge quiz correctness',l=>l.quiz.answer=1],
])test('SC107 negative: '+name+' must reject authored-path preservation',()=>{
 const {after}=lesson(mutate);
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
});
test('SC107 REVIEW ledger pins the exact shared source blob and SC331 stays REVIEW',()=>{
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
