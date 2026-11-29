'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Simulation=require('../dist/simulation.js');
const overlay=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-01';
const copy=x=>JSON.parse(JSON.stringify(x));
const run=L=>vm.runInNewContext(overlay,{window:{DTSTutorialLessons:L}});
test('SC112: last installation overlay retains canonical five-step switch/MCB exploration and quiz',()=>{
 const L=QA.curriculum(),before=copy(L.byId[id]);
 assert.equal(before.project.wires.length,4);
 assert.equal(before.beginnerSteps.length,5);
 run(L);const after=L.byId[id];
 assert.deepEqual(copy(after.project),before.project);
 assert.deepEqual(copy(after.steps),before.steps);
 assert.deepEqual(copy(after.beginnerSteps),before.beginnerSteps);
 assert.deepEqual(copy(after.quiz),before.quiz);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.match(after.explanation,/G1\/L.*Q1\/1.*S1\/13.*H1\/X1/s);
 assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.equal(after.pedagogyReview.visualAcceptance,false);
});
test('SC112: substituted devices or changed wire ends are rejected, not accepted as preserved source',()=>{
 for(const mutate of [
  l=>{l.project.components[2].typeId='wall-vavien'},
  l=>{l.project.wires[2].to.p='X2'},
  l=>{l.project.wires[0].from.c='pg2'},
 ]){
  const L=QA.curriculum();mutate(L.byId[id]);
  assert.throws(()=>run(L),/SC112 canonical/);
 }
});
test('SC112: native lamp remains OFF/ON/OFF under open switch, closed switch, and open MCB',()=>{
 const L=QA.curriculum();run(L);
 const defs=QA.catalog(),l=L.byId[id],seen=[];
 for(const [protectionOpen,switchClosed] of [[false,false],[false,true],[true,true]]){
  const p=copy(l.project);
  p.components.find(c=>c.id==='pg1').state=protectionOpen;
  p.components.find(c=>c.id==='pg2').state=switchClosed;
  const result=Simulation.solve(p,defs,{now:1200});
  assert.equal(result.stable,true);assert.equal(result.blocked,false);
  assert.equal(result.shortCircuit,false);
  seen.push(Boolean(p.components.find(c=>c.id==='pg3')._active));
 }
 assert.deepEqual(seen,[false,true,false]);
});
