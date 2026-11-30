'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const relay=fs.readFileSync(path.join(__dirname,'../dist/tutorial-switching-relay-source-batch-u.js'),'utf8');
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const id='electronic-switching-src-03',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>{const context=vm.createContext({window:{DTSTutorialLessons:L}});vm.runInContext(relay,context);vm.runInContext(guidance,context)};
const parts=[['g1','arduino-bench-supply','G1'],['sw','push-no','S1'],['k1','coil-relay','K1'],
 ['ka','contact-both','K1'],['kb','contact-both','K1'],['m1','motor-dc','M1']];
const routes=[['g1/P>sw/13','+24V'],['sw/14>k1/A1','CONTROL'],['k1/A2>g1/M','0V'],
 ['g1/P>ka/21','+24V'],['g1/P>kb/13','+24V'],['g1/M>ka/13','0V'],
 ['g1/M>kb/21','0V'],['ka/11>m1/+','CONTROL'],['kb/11>m1/−','CONTROL']];
const pair=w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p;

test('SC126: authored six-device dual-changeover source and six pedagogical steps survive overlays',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'wiring');assert.equal(before.title,'Röle ile motor yönü değiştirme');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),parts);
 assert.deepEqual(before.project.wires.map(w=>[pair(w),w.role]),routes);
 assert.deepEqual(before.steps.map(w=>[pair(w),w.role]),routes);
 assert.equal(before.project.components[0].dcVoltage,24);
 assert.equal(before.project.components[1].state,false);
 assert.equal(before.project.junctions.length,0);
 assert.equal(before.beginnerSteps.length,6);
 assert.match(before.explanation,/S1/);
 assert.match(before.explanation,/K1/);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.summary,before.summary);
 assert.equal(after.explanation,before.explanation);
 assert.deepEqual(clone(after.pedagogyReview.componentIds),parts.map(p=>p[1]));
 assert.match(after.quiz.question,/S1.*(?:M1|motor)|K1.*(?:M1|motor)/i);
 assert.equal(after.quiz.answer,0);
 assert.equal(after.quiz.options.length,3);
 assert.match(after.quiz.why,/11.21/);
 assert.match(after.quiz.why,/11.13/);
 assert.match(after.quiz.why,/S1/);
 assert.match(after.quiz.why,/STOP|durma/i);
 assert.match(after.safety,/24\s*VDC/i);
 assert.match(after.safety,/STOP|durma/i);
 assert.match(after.safety,/fiziksel|gerçek/i);
 for(const key of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'simulationAcceptance','visualAcceptance','manufacturerCalibrationVerified']){
  assert.equal(after.pedagogyReview[key],false,key);
 }
 assert.equal(after.pedagogyReview.relayReversalVirtual.physicalInterlockVerified,false);
 assert.equal(after.pedagogyReview.relayReversalVirtual.mechanicalTransientVerified,false);
});

test('SC126: wrong K1 references, NO/NC polarity, motor pins, wire roles and false safety acceptance fail closed',()=>{
 const corruptions=[
  l=>{l.project.components[0].ref='G2'},
  l=>{l.project.components[1].typeId='push-nc'},
  l=>{l.project.components[1].ref='S2'},
  l=>{l.project.components[2].ref='K2'},
  l=>{l.project.components[3].ref='K2'},
  l=>{l.project.components[4].ref='K2'},
  l=>{l.project.components[3].typeId='contact-no'},
  l=>{l.project.components[5].typeId='lamp-green'},
  l=>{l.project.components[0].dcVoltage=230},
  l=>{l.project.wires[0].to.p='14'},
  l=>{l.project.wires[1].to.p='A2'},
  l=>{l.project.wires[2].to.p='P'},
  l=>{l.project.wires[3].to.p='13'},
  l=>{l.project.wires[4].to.p='21'},
  l=>{l.project.wires[5].to.p='21'},
  l=>{l.project.wires[6].to.p='13'},
  l=>{l.project.wires[7].from.p='13'},
  l=>{l.project.wires[8].to.p='+'},
  l=>{l.project.wires[6].role='PE'},
  l=>{l.project.wires.pop()},
  l=>{l.project.wires.push(clone(l.project.wires[0]))},
  l=>{l.project.junctions.push({id:'phantom',x:1,y:1})},
  l=>{l.steps[7].to.p='−'},
  l=>{l.project.wires[7].to.p='−';l.steps[7].to.p='−'},
  l=>{l.materials.pop()},
  l=>{l.materials[3].typeId='contact-no'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.beginnerSteps[5]='S1 bırakılırsa motor durur.'},
  l=>{l.pedagogyReview.noSubstitute=false},
  l=>{l.pedagogyReview.titleTopologyStatus='PHYSICALLY_VERIFIED'},
  l=>{l.pedagogyReview.relayReversalVirtual.coilRef='K2'},
  l=>{l.pedagogyReview.relayReversalVirtual.contactIds=['ka']},
  l=>{l.pedagogyReview.relayReversalVirtual.sourceV=230},
  l=>{l.pedagogyReview.relayReversalVirtual.forwardSpin=0},
  l=>{l.pedagogyReview.relayReversalVirtual.reverseSpin=1},
  l=>{l.pedagogyReview.physicalAcceptance=true},
  l=>{l.pedagogyReview.windowsVisualAcceptance=true},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
  l=>{l.pedagogyReview.simulationAcceptance=true},
  l=>{l.pedagogyReview.visualAcceptance=true},
  l=>{l.pedagogyReview.manufacturerCalibrationVerified=true},
  l=>{l.pedagogyReview.relayReversalVirtual.physicalInterlockVerified=true},
  l=>{l.pedagogyReview.relayReversalVirtual.mechanicalTransientVerified=true},
 ];
 for(let n=0;n<corruptions.length;n++){
  const L=QA.curriculum();corruptions[n](L.byId[id]);
  assert.throws(()=>apply(L),/SC126 canonical/,`negative ${n}`);
 }
});

test('SC126: Native M1 runs forward when S1 is released, reverse when pressed, forward on release; no STOP claim',()=>{
 const L=QA.curriculum();apply(L);
 const source=L.byId[id].project,defs=QA.catalog();let tick=0;
 for(const [pressed,spin] of [[false,1],[true,-1],[false,1]]){
  const project=clone(source),button=project.components.find(c=>c.id==='sw');button.state=pressed;
  const result=Native.solve(project,defs,{now:tick+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating,`press=${pressed}`);
  const motor=project.components.find(c=>c.id==='m1'),coil=project.components.find(c=>c.id==='k1');
  assert.equal(Boolean(motor._powered),true,`motor remains energized: press=${pressed}`);
  assert.equal(motor._spin,spin,`motor direction: press=${pressed}`);
  assert.equal(Boolean(coil._powered),pressed,`K1: press=${pressed}`);
 }
 for(const idToOpen of ['pgw44869','pgw44875','pgw44876']){
  const project=clone(source);
  project.wires=project.wires.filter(w=>w.id!==idToOpen);
  const button=project.components.find(c=>c.id==='sw');button.state=true;
  const result=Native.solve(project,defs,{now:tick+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit,`open ${idToOpen}`);
  const motor=project.components.find(c=>c.id==='m1');
  if(idToOpen==='pgw44869')assert.equal(motor._spin,1,'open coil signal leaves forward motor energized');
  else assert.equal(Boolean(motor._powered),false,`open motor terminal ${idToOpen}`);
 }
 assert.equal(L.byId[id].pedagogyReview.relayReversalVirtual.physicalInterlockVerified,false);
 assert.equal(L.byId[id].pedagogyReview.relayReversalVirtual.mechanicalTransientVerified,false);
});
