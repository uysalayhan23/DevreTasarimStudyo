'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const relay=fs.readFileSync(path.join(__dirname,'../dist/tutorial-switching-relay-source-batch-u.js'),'utf8');
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const id='electronic-switching-src-04',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>{const context=vm.createContext({window:{DTSTutorialLessons:L}});vm.runInContext(relay,context);vm.runInContext(guidance,context)};
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[['g1','arduino-bench-supply','G1'],['s1','push-no','S1'],['rb','resistor','RB'],
 ['q1','bd139-npn','Q1'],['rl','resistor','RL'],['v1','unit-ut33d-plus','V1'],
 ['v1-red','test-probe-red','PRV1'],['v1-black','test-probe-black','PBV1']];
const routes=[['g1/P>rl/1','+24V'],['rl/2>q1/C','SIGNAL'],['q1/E>g1/M','0V'],
 ['g1/P>s1/13','+24V'],['s1/14>rb/1','SIGNAL'],['rb/2>q1/B','SIGNAL'],
 ['v1/V>v1-red/PLUG','MEASURE'],['v1/COM>v1-black/PLUG','MEASURE']];

test('SC127: eight actual BD139, resistor, button and UT33D probe symbols keep source while specific teaching replaces generic quiz',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'wiring');assert.equal(before.title,'Transistörün anahtar olarak kullanımı');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),parts);
 assert.deepEqual(before.project.wires.map(w=>[pair(w),w.role]),routes);
 assert.deepEqual(before.steps.map(w=>[pair(w),w.role]),routes);
 assert.equal(before.project.components.find(c=>c.id==='g1').dcVoltage,24);
 assert.equal(before.project.components.find(c=>c.id==='g1').currentLimit,1);
 assert.equal(before.project.components.find(c=>c.id==='rb').resistance,4700);
 assert.equal(before.project.components.find(c=>c.id==='rl').resistance,1000);
 assert.equal(before.project.components.find(c=>c.id==='v1').meterPosition,4);
 assert.deepEqual(before.project.components.find(c=>c.id==='v1-red').probeTarget,{c:'q1',p:'C'});
 assert.deepEqual(before.project.components.find(c=>c.id==='v1-black').probeTarget,{c:'g1',p:'M'});
 assert.equal(before.project.junctions.length,0);
 assert.equal(before.materials.length,8);
 assert.equal(before.beginnerSteps.length,7);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project,'authored source must not be rewritten');
 assert.deepEqual(clone(after.steps),before.steps,'the real eight terminal routes must persist');
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.summary,before.summary);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.ok(after.beginnerSteps.length>=9,'SC127 needs explicit B/E/C and meter lessons');
 assert.deepEqual(clone(after.beginnerSteps.slice(0,5)),before.beginnerSteps.slice(0,5),
  'preserve the five authored wiring introduction steps');
 const teaching=after.beginnerSteps.join(' ');
 for(const term of ['RB/2','Q1/B','Q1/C','Q1/E','V1','S1'])assert.ok(teaching.includes(term),'missing teaching '+term);
 assert.match(after.quiz.question,/S1.*(?:Q1|kolektör)|Q1.*(?:S1|kolektör)/i);
 assert.equal(after.quiz.answer,0);assert.equal(after.quiz.options.length,3);
 assert.match(after.quiz.why,/24/);assert.match(after.quiz.why,/0/);
 assert.match(after.quiz.why,/B|baz/i);assert.match(after.quiz.why,/C|kolektör/i);
 assert.match(after.safety,/24\s*V/i);assert.match(after.safety,/sanal/i);
 assert.match(after.safety,/gerçek|fiziksel|üretici/i);
 assert.deepEqual(clone(after.pedagogyReview.componentIds),parts.map(x=>x[1]));
 for(const key of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'simulationAcceptance','visualAcceptance','manufacturerCalibrationVerified'])
  assert.equal(after.pedagogyReview[key],false,key);
});

test('SC127: wrong BD139 B/C/E, RB/RL, 8 real wires, prob jacks and forged acceptance reject before pedagogy',()=>{
 const corruptions=[
  l=>{l.project.components[0].ref='G2'},
  l=>{l.project.components[1].typeId='push-nc'},
  l=>{l.project.components[1].ref='S2'},
  l=>{l.project.components[2].typeId='capacitor'},
  l=>{l.project.components[2].ref='RL'},
  l=>{l.project.components[3].typeId='bd140-pnp'},
  l=>{l.project.components[3].ref='Q2'},
  l=>{l.project.components[4].typeId='motor-dc'},
  l=>{l.project.components[5].typeId='unit-ut33d'},
  l=>{l.project.components[6].typeId='test-probe-black'},
  l=>{l.project.components[7].typeId='test-probe-red'},
  l=>{l.project.components[0].dcVoltage=230},
  l=>{l.project.components[0].currentLimit=10},
  l=>{l.project.components[2].resistance=47},
  l=>{l.project.components[4].resistance=4700},
  l=>{l.project.components[5].meterPosition=2},
  l=>{l.project.components[6].probeTarget={c:'rb',p:'1'}},
  l=>{l.project.components[7].probeTarget={c:'g1',p:'P'}},
  l=>{l.project.wires[0].to.p='2'},
  l=>{l.project.wires[1].to.p='B'},
  l=>{l.project.wires[2].from.p='C'},
  l=>{l.project.wires[3].to.p='14'},
  l=>{l.project.wires[4].to.p='2'},
  l=>{l.project.wires[5].to.p='E'},
  l=>{l.project.wires[6].from.p='COM'},
  l=>{l.project.wires[7].to.p='V'},
  l=>{l.project.wires[0].role='PE'},
  l=>{l.project.wires[4].role='CONTROL'},
  l=>{l.project.wires[6].role='SIGNAL'},
  l=>{l.project.wires.pop()},
  l=>{l.project.wires.push(clone(l.project.wires[0]))},
  l=>{l.project.junctions.push({id:'phantom',x:1,y:1})},
  l=>{l.steps[5].to.p='C'},
  l=>{l.steps[6].role='PE'},
  l=>{l.materials.pop()},
  l=>{l.materials[3].typeId='bd140-pnp'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.beginnerSteps[6]='Gerçek BD139 ürün güvenliği artık doğrulanmıştır.'},
  l=>{l.quiz.question='S1 ve BD139 dersinde röle NC her zaman kapalı mı?'},
  l=>{l.safety='Gerçek 24 V transistor devresi tamamen güvenli ve onaylıdır.'},
  l=>{l.pedagogyReview.noSubstitute=false},
  l=>{l.pedagogyReview.titleTopologyStatus='PHYSICAL_BJT_VERIFIED'},
  l=>{l.pedagogyReview.physicalAcceptance=true},
  l=>{l.pedagogyReview.windowsVisualAcceptance=true},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
  l=>{l.pedagogyReview.simulationAcceptance=true},
  l=>{l.pedagogyReview.visualAcceptance=true},
  l=>{l.pedagogyReview.manufacturerCalibrationVerified=true}
 ];
 for(let n=0;n<corruptions.length;n++){
  const L=QA.curriculum();corruptions[n](L.byId[id]);
  assert.throws(()=>apply(L),/SC127 canonical/,`negative ${n}`);
 }
});

test('SC127: real Native S1 OFF→ON→OFF drives BD139 collector 24V→0V→24V and opens disable transistor',()=>{
 const L=QA.curriculum();apply(L);
 const source=L.byId[id].project,defs=QA.catalog();let tick=0;
 for(const [pressed,on] of [[false,false],[true,true],[false,false]]){
  const p=clone(source);p.components.find(c=>c.id==='s1').state=pressed;
  const result=Native.solve(p,defs,{now:tick+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating);
  const q=p.components.find(c=>c.id==='q1'),rl=p.components.find(c=>c.id==='rl');
  const meter=p.components.find(c=>c.id==='v1')._meter;
  assert.equal(Boolean(q._bjtOn),on,`S1=${pressed} drives BD139`);
  assert.equal(meter.display,on?'0.0':'24.0');
  assert.ok(Math.abs(meter.value-(on?0:24))<0.05);
  assert.ok(on?Math.abs(rl._currentValue-0.024)<0.001:rl._currentValue<0.0001);
 }
 for(const wireId of ['pgw42074','pgw42075','pgw42076','pgw42077']){
  const p=clone(source);p.components.find(c=>c.id==='s1').state=true;
  p.wires=p.wires.filter(w=>w.id!==wireId);
  const result=Native.solve(p,defs,{now:tick+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit,'open '+wireId);
  assert.equal(Boolean(p.components.find(c=>c.id==='q1')._bjtOn),false,'open base/emitter '+wireId);
 }
 for(const wireId of ['pgw43703','pgw43704']){
  const p=clone(source);p.wires=p.wires.filter(w=>w.id!==wireId);
  Native.solve(p,defs,{now:tick+=100});
  assert.equal(p.components.find(c=>c.id==='v1')._meter.display,'OL','open meter lead '+wireId);
 }
});

test('SC127: disconnected, invalid probes or floating collector never invent measured 0 V',()=>{
 const source=QA.curriculum().byId[id].project,defs=QA.catalog();let tick=500;
 const cases=[
  ['red floating',p=>{p.components.find(c=>c.id==='v1-red').probeTarget=null}],
  ['black floating',p=>{p.components.find(c=>c.id==='v1-black').probeTarget=null}],
  ['red nonexistent component',p=>{p.components.find(c=>c.id==='v1-red').probeTarget={c:'missing',p:'C'}}],
  ['black nonexistent terminal',p=>{p.components.find(c=>c.id==='v1-black').probeTarget={c:'g1',p:'NOPE'}}],
  ['red nonexistent transistor terminal',p=>{p.components.find(c=>c.id==='v1-red').probeTarget={c:'q1',p:'K'}}],
  ['collector source open',p=>{p.wires=p.wires.filter(w=>w.id!=='pgw42072')}],
  ['collector load connection open',p=>{p.wires=p.wires.filter(w=>w.id!=='pgw42073')}]
 ];
 for(const [name,mutate] of cases){
  const p=clone(source);p.components.find(c=>c.id==='s1').state=true;mutate(p);
  const result=Native.solve(p,defs,{now:tick+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit,`stable ${name}`);
  const meter=p.components.find(c=>c.id==='v1')._meter;
  assert.equal(meter.display,'OL',`${name} must not display false 0V: ${JSON.stringify(meter)}`);
  assert.ok(meter.warning?.length>0,`${name} must explain unverified/invalid contact`);
 }
 // The contact guard must preserve genuinely movable probes. A learner may
 // read the intact source even while the separate collector load is open.
 const moved=clone(source);moved.components.find(c=>c.id==='s1').state=true;
 moved.wires=moved.wires.filter(w=>w.id!=='pgw42072');
 moved.components.find(c=>c.id==='v1-red').probeTarget={c:'g1',p:'P'};
 const result=Native.solve(moved,defs,{now:tick+=100});
 assert.ok(result.stable&&!result.blocked&&!result.shortCircuit);
 const meter=moved.components.find(c=>c.id==='v1')._meter;
 assert.equal(meter.display,'24.0','valid free probe at G1/P still measures the virtual 24 V source');
 assert.equal(meter.warning,'');
});
