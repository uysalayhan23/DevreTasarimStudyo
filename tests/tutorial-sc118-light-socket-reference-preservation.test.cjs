'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-07',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
test('SC118: real zero-wire, five-part Q1/Q2 source retains four steps and corrects mismatched G1/H1/X1 refs',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'quiz');assert.equal(before.project.referenceOnly,true);
 assert.equal(before.project.wires.length,0);assert.equal(before.steps.length,0);
 assert.equal(before.beginnerSteps.length,4);
 assert.deepEqual(before.project.components.map(c=>c.ref),['X1','Q1','X3','X4','Q2']);
 apply(L);const after=L.byId[id],expectedProject=clone(before.project);
 expectedProject.components[0].ref='G1';expectedProject.components[2].ref='H1';
 expectedProject.components[3].ref='X1';
 assert.deepEqual(clone(after.project),expectedProject);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.deepEqual(clone(after.quiz),before.quiz);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.match(after.explanation,/HİÇ kablo yoktur/);
 assert.equal(after.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(after.pedagogyReview.titleTopologyIssue,'NO_WIRED_CIRCUIT');
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
 assert.equal(after.pedagogyReview.physicalAcceptance,false);
});
test('SC118: fake conductor, substituted protection, incorrect labels or fabricated acceptance fail closed',()=>{
 for(const mutate of [
  l=>{l.project.wires.push({id:'fake',from:{c:'pg0',p:'L'},to:{c:'pg2',p:'X1'}})},
  l=>{l.steps.push({from:{c:'pg0',p:'L'},to:{c:'pg2',p:'X1'}})},
  l=>{l.project.components[4].typeId='wall-switch'},
  l=>{l.project.components[0].ref='G1'},
  l=>{l.project.referenceOnly=false},
  l=>{l.pedagogyReview.physicalAcceptance=true},
 ]){const L=QA.curriculum();mutate(L.byId[id]);assert.throws(()=>apply(L),/SC118 canonical/);}
});
test('SC118: native solver does not power reference-only lamp or socket or claim PE continuity',()=>{
 const L=QA.curriculum();apply(L);const l=L.byId[id],defs=QA.catalog();
 const p=clone(l.project),solved=Native.solve(p,defs,{now:1200});
 assert.ok(solved.stable&&!solved.blocked&&!solved.shortCircuit&&!solved.oscillating);
 assert.equal(p.wires.length,0);assert.equal(l.steps.length,0);
 for(const id of ['pg2','pg3']){
  const part=p.components.find(c=>c.id===id);
  assert.equal(Boolean(part._active),false);
  assert.equal(Boolean(part._powered),false);
 }
 assert.equal(l.pedagogyReview.electricalFunctionAcceptance,false);
});
