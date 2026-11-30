'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-installation-first10-specific.js'),'utf8');
const id='installation-systems-src-09',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>vm.runInNewContext(source,{window:{DTSTutorialLessons:L}});
const endpoints=p=>p.wires.map(w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p);

test('SC120: real G1-BT1-F1-R1 four-wire busbar source retains five steps and theory-only electrical values',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.title,'Busbar çıkış kutusu ve yük bağlantısı');
 assert.equal(before.kind,'wiring');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),[
  ['g1','supply-1p','G1'],['bt','one-line-bus-tap','BT1'],
  ['f1','mcb-1p','F1'],['r1','resistor','R1']]);
 assert.deepEqual(endpoints(before.project),[
  'g1/L>bt/1','bt/2>f1/1','f1/2>r1/1','r1/2>g1/N']);
 assert.equal(before.project.components.find(c=>c.id==='r1').resistance,1000);
 assert.equal(before.steps.length,4);assert.equal(before.beginnerSteps.length,5);
 assert.match(before.explanation,/0,23 A/);assert.match(before.explanation,/52,9 W/);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.quiz.question,'BT1 bara çıkışından R1 yüküne faz hangi sırayla ulaşır?');
 assert.equal(after.quiz.options.length,3);assert.equal(after.quiz.answer,0);
 assert.match(after.quiz.why,/BT1\/2.*F1\/1.*R1\/1/);
 assert.match(after.safety,/230 V/);
 assert.match(after.safety,/sanal/i);
 assert.match(after.safety,/0,23 A/);
 assert.match(after.safety,/52,9 W/);
 assert.match(after.safety,/(gerçek|fiziksel)/i);
 for(const key of ['visualAcceptance','simulationAcceptance','physicalAcceptance',
  'windowsVisualAcceptance','independentPedagogicalAcceptance']){
  assert.equal(after.pedagogyReview[key],false,key);
 }
});
test('SC120: fake MCB/busbar, altered conductor endpoint, edited guided step or claimed physical PASS fails closed',()=>{
 for(const mutate of [
  l=>{l.project.components[2].typeId='rcd-1p'},
  l=>{l.project.components[1].ref='BT2'},
  l=>{l.project.components[3].resistance=2000},
  l=>{l.project.wires[1].to.p='2'},
  l=>{l.project.wires[3].to.p='L'},
  l=>{l.steps[2].from.p='1'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
  l=>{l.pedagogyReview.physicalAcceptance=true},
 ]){
  const L=QA.curriculum();mutate(L.byId[id]);
  assert.throws(()=>apply(L),/SC120 canonical/);
 }
});
test('SC120: native F1 virtual closure powers 1kΩ load, cuts/OPEN isolate, direct phase-neutral bypass faults',()=>{
 const L=QA.curriculum();apply(L);const project=L.byId[id].project,defs=QA.catalog();
 for(const [name,change,active,shorted] of [
  ['intact/MCB closed',p=>{},true,false],
  ['MCB OPEN',p=>{p.components.find(c=>c.id==='f1').state=true;},false,false],
  ['tap input cut',p=>p.wires.splice(0,1),false,false],
  ['tap output cut',p=>p.wires.splice(1,1),false,false],
  ['MCB load leg cut',p=>p.wires.splice(2,1),false,false],
  ['neutral return cut',p=>p.wires.splice(3,1),false,false],
  ['direct source-to-return bypass',p=>{p.wires.push({from:{c:'f1',p:'2'},to:{c:'g1',p:'N'},color:'#e53935',role:'L1',points:[]});},false,true],
 ]){
  const p=clone(project);change(p);
  const solved=Native.solve(p,defs,{now:1200}),r=p.components.find(c=>c.id==='r1');
  assert.ok(solved.stable&&!solved.blocked&&!solved.oscillating,name);
  assert.equal(solved.shortCircuit,shorted,name);
  assert.equal(Boolean(r._active),active,name);
  assert.equal(Boolean(r._powered),active,name);
  assert.equal(r._currentValue,active?0.23:0,name);
  assert.equal(r._voltageValue,active?230:0,name);
 }
});
