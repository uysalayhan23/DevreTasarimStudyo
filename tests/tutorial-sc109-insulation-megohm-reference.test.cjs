'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const id='installation-grounding-src-08';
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
test('SC109 native source has only insulation tester, terminal and reference ground with no HV test',()=>{
 const {before}=lesson();
 assert.equal(before.kind,'quiz');
 assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);
 assert.equal(before.project.junctions.length,0);
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),[['pg0','tutorial-insulation-tester','X1'],['pg1','terminal-2','X2'],['pg2','ground','X3']]);
 assert.match(before.explanation,/gerçek test gerilimi ve doğrulanmış MΩ ölçüm modeli yoktur/);
 assert.equal(before.pedagogyReview.physicalAcceptance,false);
});
test('SC109 exact original four steps and no-MΩ warning survive the final overlay',()=>{
 const {before,after}=lesson();
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(after.beginnerSteps,before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.deepEqual(after.quiz,before.quiz);
 assert.match(after.beginnerSteps[2],/MΩ sonucu uydurma/);
 assert.match(after.explanation,/bağlantı kabloları, gerçek test gerilimi ve doğrulanmış MΩ ölçüm modeli yoktur/);
 assert.equal(after.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
});
for(const [name,mutate] of [
 ['invent test leads',l=>l.project.wires.push({from:{c:'pg0',p:'L'},to:{c:'pg1',p:'1'},role:'L'})],
 ['swap insulation tester',l=>l.project.components[0].typeId='multimeter'],
 ['swap terminal for neutral',l=>l.project.components[1].typeId='terminal-n'],
 ['swap reference ground',l=>l.project.components[2].typeId='terminal-pe'],
 ['rename tester identity',l=>l.project.components[0].id='fake'],
 ['rename tester ref',l=>l.project.components[0].ref='X9'],
 ['remove reference ground',l=>l.project.components.pop()],
 ['misstate materials',l=>l.materials[0].typeId='multimeter'],
 ['invent guided test voltage',l=>l.steps.push({role:'L'})],
 ['forge physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
 ['forge Windows visual acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
 ['forge independent acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
 ['erase voltage/model limitation',l=>l.explanation='500 V test measured 500 MΩ'],
 ['invent megohm result',l=>l.beginnerSteps[2]='500 MΩ measured'],
 ['erase no-wire warning',l=>l.beginnerSteps[1]='The HV test is wired'],
 ['forge quiz correctness',l=>l.quiz.answer=1],
])test('SC109 negative: '+name+' blocks authored-path preservation',()=>{
 const {after}=lesson(mutate);
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
});
test('SC109 REVIEW source SHA pinned; historical progress and SC331 remain unpromoted',()=>{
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
