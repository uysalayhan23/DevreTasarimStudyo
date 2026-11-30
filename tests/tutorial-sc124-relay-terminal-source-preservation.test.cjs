'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const path=require('node:path');
const relay=fs.readFileSync(path.join(__dirname,'../dist/tutorial-switching-relay-source-batch-u.js'),'utf8');
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const id='electronic-switching-src-01',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>{const context=vm.createContext({window:{DTSTutorialLessons:L}});vm.runInContext(relay,context);vm.runInContext(guidance,context)};
const parts=[['g1','arduino-bench-supply','G1'],['b','push-no','S1'],['k','coil-relay','K1'],
 ['h','lamp-green','H1'],['q','contact-no','K1'],['nc','contact-nc','K1'],['h2','lamp-red','H2']];
const routes=[['g1/P>b/13','CONTROL'],['b/14>k/A1','CONTROL'],['k/A2>g1/M','0V'],
 ['g1/P>q/13','CONTROL'],['q/14>h/X1','CONTROL'],['h/X2>g1/M','0V'],
 ['g1/P>nc/21','+24V'],['nc/22>h2/X1','SIGNAL'],['h2/X2>g1/M','0V']];
const pair=w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p;

test('SC124: fully authored 24 V K1 coil/NO/NC source survives relay and 50-lesson overlays',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'wiring');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),parts);
 assert.deepEqual(before.project.wires.map(w=>[pair(w),w.role]),routes);
 assert.deepEqual(before.steps.map(w=>[pair(w),w.role]),routes);
 assert.equal(before.beginnerSteps.length,5);
 assert.equal(before.project.components.find(c=>c.id==='g1').dcVoltage,24);
 assert.match(before.explanation,/K1\/21–22 normalde kapalı \(NC\)/);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.summary,before.summary);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.explanation,before.explanation);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.deepEqual(clone(after.pedagogyReview.componentIds),parts.map(p=>p[1]));
 assert.match(after.quiz.question,/K1.*A1.*A2|K1.*terminal çifti/i);
 assert.equal(after.quiz.answer,0);
 assert.match(after.quiz.why,/13–14/);
 assert.match(after.quiz.why,/21–22/);
 assert.match(after.safety,/24\s*VDC/i);
 assert.match(after.safety,/(gerçek|sanal|fiziksel)/i);
 for(const key of ['physicalAcceptance','windowsVisualAcceptance',
  'independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance']){
  assert.equal(after.pedagogyReview[key],false,key);
 }
});

test('SC124: forged K1 pins, contact identities, return roles and acceptance fail closed',()=>{
 const corruptions=[
  l=>{l.project.components[0].ref='G2'},
  l=>{l.project.components[2].ref='K2'},
  l=>{l.project.components[4].ref='K2'},
  l=>{l.project.components[5].typeId='contact-no'},
  l=>{l.project.components[0].dcVoltage=230},
  l=>{l.materials.pop()},
  l=>{l.materials[4].typeId='contact-nc'},
  l=>{l.project.junctions.push({id:'phantom',x:100,y:100})},
  l=>{l.project.wires[0].from.p='M'},
  l=>{l.project.wires[1].to.p='A2'},
  l=>{l.project.wires[1].to.p='A2';l.steps[1].to.p='A2'},
  l=>{l.project.wires[4].from.p='13'},
  l=>{l.project.wires[7].from.p='21'},
  l=>{l.project.wires[8].to.p='P'},
  l=>{l.project.wires[6].role='SIGNAL'},
  l=>{l.project.wires.push(clone(l.project.wires[0]))},
  l=>{l.steps[7].to.p='X2'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.pedagogyReview.physicalAcceptance=true},
  l=>{l.pedagogyReview.windowsVisualAcceptance=true},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
  l=>{l.pedagogyReview.simulationAcceptance=true},
  l=>{l.pedagogyReview.visualAcceptance=true},
 ];
 for(let n=0;n<corruptions.length;n++){
  const L=QA.curriculum();corruptions[n](L.byId[id]);
  assert.throws(()=>apply(L),/SC124 canonical/,`negative ${n}`);
 }
});

test('SC124: Native OFF/ON/OFF, broken coil, NO and NC contact paths enforce observed relay lamps',()=>{
 const L=QA.curriculum();apply(L);const project=L.byId[id].project,defs=QA.catalog();
 const cases=[
  ['S1 idle',false,null,false,true,false],
  ['S1 held',true,null,true,false,true],
  ['S1 released',false,null,false,true,false],
  ['coil A1 open',true,'tw2',false,true,false],
  ['NO 14 to H1 open',true,'tw5',false,false,true],
  ['NC 22 to H2 open',false,'pgw44522',false,false,false]
 ];
 for(const [name,press,open,h1,h2,k1] of cases){
  const p=clone(project);p.components.find(c=>c.id==='b').state=press;
  if(open)p.wires=p.wires.filter(w=>w.id!==open);
  const result=Native.solve(p,defs,{now:1200});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating,name);
  for(const [ref,active] of [['h',h1],['h2',h2],['k',k1]]){
   assert.equal(Boolean(p.components.find(c=>c.id===ref)._active),active,name+' '+ref);
  }
 }
});
