'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const id='installation-grounding-src-09';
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
test('SC110 source is only cable/terminal references, no rod, down-conductor wiring or measured LPS',()=>{
 const {before}=lesson();
 assert.equal(before.kind,'quiz');
 assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);
 assert.equal(before.project.junctions.length,0);
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),[['pg0','tutorial-conductor-cable','X1'],['pg1','terminal-2','X2']]);
 assert.equal(before.pedagogyReview.physicalAcceptance,false);
});
test('SC110 preserves four original steps, PE/lightning protection system boundary, and quiz',()=>{
 const {before,after}=lesson();
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(after.beginnerSteps,before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.deepEqual(after.quiz,before.quiz);
 assert.match(after.beginnerSteps[2],/yakalama ucu, iniş iletkeni ve topraklayıcıyı kavramsal sırayla/);
 assert.match(after.explanation,/bina PE ağından bağımsız bir oyuncak devre değildir/);
 assert.match(after.explanation,/Kesit ve iniş güzergâhı standarda göre tasarlanır/);
 assert.equal(after.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
});
for(const [name,mutate] of [
 ['invent lightning path',l=>l.project.wires.push({from:{c:'pg0',p:'1'},to:{c:'pg1',p:'1'},role:'PE'})],
 ['invent air terminal',l=>l.project.components.push({id:'rod',typeId:'lightning-rod',ref:'LPS'})],
 ['swap cable product',l=>l.project.components[0].typeId='terminal-pe'],
 ['swap terminal product',l=>l.project.components[1].typeId='ground'],
 ['rename a component',l=>l.project.components[0].id='fake'],
 ['rename terminal reference',l=>l.project.components[1].ref='X9'],
 ['remove terminal',l=>l.project.components.pop()],
 ['misstate material',l=>l.materials[1].typeId='ground'],
 ['forge guided connection',l=>l.steps.push({role:'PE'})],
 ['forge physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
 ['forge Windows acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
 ['forge independent acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
 ['erase PE/LPS distinction',l=>l.explanation='A random cable guarantees lightning protection'],
 ['erase conceptual warning',l=>l.beginnerSteps[2]='Real lightning current was measured'],
 ['erase no-wire warning',l=>l.beginnerSteps[1]='Actual LPS is wired'],
 ['forge quiz answer',l=>l.quiz.answer=1],
])test('SC110 negative: '+name+' must invalidate authored-path protection',()=>{
 const {after}=lesson(mutate);
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
});
test('SC110 REVIEW ledger pins exact source SHA and keeps SC331 REVIEW',()=>{
 const p=JSON.parse(fs.readFileSync(path.join(__dirname,'../LESSON_PROGRESS.json'),'utf8'));
 const entry=p.records.find(x=>x.lessonId===id);
 assert.ok(entry);
 assert.equal(entry.status,'REVIEW');
 const source=Buffer.from(read('tutorial-grounding-first10-specific.js'));
 assert.equal(entry.sourceBlobSha,crypto.createHash('sha1').update(`blob ${source.length}\0`).update(source).digest('hex'));
 assert.equal(p.verifiedCompleteCount,0);
 assert.equal(p.historicalReportedSequentialCompleted,77);
 assert.equal(p.records.find(x=>x.sequence===331).status,'REVIEW');
});
