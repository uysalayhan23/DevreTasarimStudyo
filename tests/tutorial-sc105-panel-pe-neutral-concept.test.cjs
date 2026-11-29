'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const id='installation-grounding-src-04';
const clone=x=>JSON.parse(JSON.stringify(x));
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
function lesson(mutate){
 const L=clone(require('../dist/tutorial-source-outline.js'));
 const ctx={window:{DTSTutorialLessons:L}};
 for(const f of ['tutorial-pedagogy.js','tutorial-installation-pe-batch-q.js','tutorial-curriculum.js'])vm.runInNewContext(read(f),ctx,{filename:f});
 const before=clone(L.byId[id]);
 if(mutate)mutate(L.byId[id]);
 vm.runInNewContext(read('tutorial-grounding-first10-specific.js'),ctx);
 return {before,after:clone(L.byId[id])};
}
test('SC105 source is a four-symbol no-wire reference, never a proven PE/N panel',()=>{
 const {before}=lesson();
 assert.equal(before.kind,'quiz');
 assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);
 assert.equal(before.steps.length,0);
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId]),[['pg0','supply-3p'],['pg1','mcb-3p'],['pg2','bar-pe'],['pg3','ground']]);
 assert.equal(before.pedagogyReview.physicalAcceptance,false);
 assert.equal(before.pedagogyReview.windowsVisualAcceptance,false);
 assert.equal(before.pedagogyReview.independentPedagogicalAcceptance,false);
});
test('SC105 preserves authored four steps, PE/N distinction, quiz and REVIEW gates',()=>{
 const {before,after}=lesson();
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(after.beginnerSteps,before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.deepEqual(after.quiz,before.quiz);
 assert.match(after.explanation,/PE barasının nötr barasıyla aynı görevde olduğu varsayılmaz/);
 assert.match(after.beginnerSteps[1],/kablolu bir laboratuvar ağı olmadığını/);
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
 assert.equal(after.pedagogyReview.titleTopologyIssue,'NO_WIRED_CIRCUIT');
});
for(const [name,mutate] of [
 ['invent a wire',l=>l.project.wires.push({from:{c:'pg0',p:'PE'},to:{c:'pg2',p:'1'},role:'PE'})],
 ['swap PE bar for neutral bar',l=>l.project.components[2].typeId='bar-n'],
 ['replace a device identity',l=>l.project.components[0].id='fake'],
 ['remove the earth reference',l=>l.project.components.pop()],
 ['mislabel material type',l=>l.materials[2].typeId='bar-n'],
 ['insert a guided wiring step',l=>l.steps.push({role:'PE'})],
 ['claim physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
 ['claim Windows visual acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
 ['claim independent acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
 ['erase PE/N explanation',l=>l.explanation='PE and N same'],
 ['erase no-wiring warning',l=>l.beginnerSteps[1]='Already wired'],
 ['misstate reference quiz',l=>l.quiz.answer=1],
 ])test('SC105 negative: '+name+' invalidates protected authored path',()=>{
 const {after}=lesson(mutate);
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
});
test('SC105 REVIEW ledger pins exact JS blob without promoting completion',()=>{
 const progress=JSON.parse(fs.readFileSync(path.join(__dirname,'../LESSON_PROGRESS.json'),'utf8'));
 const entries=JSON.stringify(progress);
 assert.match(entries,/installation-grounding-src-04/);
 assert.match(entries,/"verifiedCompleteCount"\s*:\s*0/);
 const source=Buffer.from(read('tutorial-grounding-first10-specific.js'));
 const sha=crypto.createHash('sha1').update(`blob ${source.length}\0`).update(source).digest('hex');
 const entry=progress.records?.find(x=>x.lessonId===id);
 assert.ok(entry,'SC105 progress entry');
 assert.equal(entry.status,'REVIEW');
 assert.equal(entry.sourceBlobSha,sha);
});
