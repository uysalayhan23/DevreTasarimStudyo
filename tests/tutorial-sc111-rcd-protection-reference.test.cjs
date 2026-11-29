'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const id='installation-grounding-src-10';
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
test('SC111 native RCD source has four unconnected real catalog symbols and no trip measurement',()=>{
 const {before}=lesson();
 assert.equal(before.kind,'quiz');
 assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);
 assert.equal(before.project.junctions.length,0);
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),[['pg0','supply-1p','G1'],['pg1','rcd-2p','F1'],['pg2','socket-power','X1'],['pg3','ground','PE']]);
 assert.match(before.explanation,/Gerçek açma süresi ve kaçak akım sonucu ölçülmedikçe doğrulanmış sayılmaz/);
 assert.equal(before.pedagogyReview.physicalAcceptance,false);
});
test('SC111 original quiz incorrectly lists an ammeter and resistive load absent from project',()=>{
 const {before}=lesson();
 const types=before.project.components.map(c=>c.typeId);
 assert.ok(types.includes('rcd-2p'));
 assert.ok(!types.includes('ammeter'));
 assert.match(before.quiz.why,/Ampermetre, Dirençli yük/);
});
test('SC111 final overlay preserves four authored steps and replaces false-material quiz with RCD-accurate quiz',()=>{
 const {before,after}=lesson();
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(after.beginnerSteps,before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.match(after.quiz.question,/kaçak akım koruma/i);
 assert.equal(after.quiz.answer,0);
 assert.match(after.quiz.why,/faz ve nötr/i);
 assert.match(after.quiz.why,/RCD|kaçak akım/i);
 assert.doesNotMatch(after.quiz.why,/Ampermetre|Dirençli yük/);
 assert.match(after.beginnerSteps[2],/akım farkı ve aşırı akım arızası kavramlarını ayır/);
 assert.match(after.explanation,/aşırı akım korumasıyla aynı görevde değildir/);
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
 assert.equal(after.pedagogyReview.titleTopologyStatus,'REVIEW');
});
for(const [name,mutate] of [
 ['invent live RCD wiring',l=>l.project.wires.push({from:{c:'pg0',p:'L'},to:{c:'pg1',p:'L'},role:'L'})],
 ['substitute RCD with MCB',l=>l.project.components[1].typeId='mcb-1p'],
 ['substitute source',l=>l.project.components[0].typeId='supply-dc'],
 ['substitute socket',l=>l.project.components[2].typeId='lamp-red'],
 ['swap earth symbol',l=>l.project.components[3].typeId='terminal-n'],
 ['rename RCD identity',l=>l.project.components[1].id='wrong'],
 ['rename RCD ref',l=>l.project.components[1].ref='F9'],
 ['remove ground',l=>l.project.components.pop()],
 ['forge material',l=>l.materials[1].typeId='mcb-1p'],
 ['forge RCD wiring instruction',l=>l.steps.push({role:'L'})],
 ['forge physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
 ['forge Windows acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
 ['forge independent acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
 ['erase measured-trip warning',l=>l.explanation='RCD trip tested safe'],
 ['erase no-wire warning',l=>l.beginnerSteps[1]='RCD is wired'],
 ['forge difference lesson',l=>l.beginnerSteps[2]='RCD replaces overcurrent and PE'],
 ['change source quiz selection',l=>l.quiz.answer=1],
])test('SC111 negative: '+name+' cannot inherit guarded RCD pedagogy',()=>{
 const {after}=lesson(mutate);
 assert.equal(after.beginnerSteps.length,3);
 assert.equal(after.pedagogyReview.sourceOutlineConceptual,true);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
});
test('SC111 ledger pins shared source SHA and keeps SC331 K1 physical risk REVIEW',()=>{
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
