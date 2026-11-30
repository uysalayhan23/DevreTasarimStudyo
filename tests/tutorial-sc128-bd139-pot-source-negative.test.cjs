'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const relay=fs.readFileSync(path.join(__dirname,'../dist/tutorial-switching-relay-source-batch-u.js'),'utf8');
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const id='electronic-switching-src-05';
const clone=x=>JSON.parse(JSON.stringify(x));
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const source=QA.curriculum();
// Clone just the affected fifty lessons, avoiding a 34 MB full curriculum clone
// for every tampered-input case. All other lessons stay read-only fixture data.
const overlayIds=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const fresh=()=>{
 const L={byId:{...source.byId}};
 for(const lessonId of overlayIds)L.byId[lessonId]=clone(source.byId[lessonId]);
 return L;
};
const apply=L=>{
 const context=vm.createContext({window:{DTSTutorialLessons:L}});
 vm.runInContext(relay,context);
 vm.runInContext(guidance,context);
};
const parts=[
 ['g1','arduino-bench-supply','G1'],
 ['rv','potentiometer','RV1'],
 ['rb','resistor','RB'],
 ['q1','bd139-npn','Q1'],
 ['h1','standard-light','H1'],
 ['v1','meter-voltmeter','V1']
];
const routes=[
 ['g1/P>rv/1','DC+','#8b5a2b'],
 ['rv/3>g1/M','0V','#111827'],
 ['rv/2>rb/1','SIGNAL','#43a047'],
 ['rb/2>q1/B','SIGNAL','#43a047'],
 ['q1/E>g1/M','0V','#111827'],
 ['g1/P>h1/X1','DC+','#8b5a2b'],
 ['h1/X2>q1/C','SIGNAL','#43a047'],
 ['v1/1>q1/C','SIGNAL','#43a047'],
 ['v1/2>g1/M','0V','#111827']
];

test('SC128 actual 12 V source: 6 authored symbols, correct DC+ conductor role, 9 exact pin routes and all saved steps',()=>{
 const L=fresh(),before=clone(L.byId[id]);
 assert.equal(before.id,id);
 assert.equal(before.kind,'wiring');
 assert.equal(before.title,'Transistörün potansiyometre ile anahtarlanması');
 assert.equal(before.project.referenceOnly,undefined);
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),parts);
 assert.deepEqual(before.project.wires.map(w=>[pair(w),w.role,w.color]),routes);
 assert.deepEqual(before.steps.map(w=>[pair(w),w.role]),routes.map(x=>x.slice(0,2)));
 assert.equal(before.project.colorRoles['#8b5a2b'],'DC+','12 V rail is not a +24V conductor');
 assert.equal(before.project.colorRoles['#111827'],'0V');
 assert.equal(before.project.colorRoles['#43a047'],'SIGNAL');
 assert.equal(before.project.junctions.length,0);
 assert.equal(before.project.components.find(c=>c.id==='g1').dcVoltage,12);
 assert.equal(before.project.components.find(c=>c.id==='g1').currentLimit,0.5);
 assert.equal(before.project.components.find(c=>c.id==='rv').potMax,10000);
 assert.equal(before.project.components.find(c=>c.id==='rv').potentiometer,50);
 assert.equal(before.project.components.find(c=>c.id==='rb').resistance,4700);
 assert.equal(before.project.components.find(c=>c.id==='h1').resistance,120);
 assert.deepEqual(before.materials.map(m=>[m.componentId,m.typeId]),parts.map(x=>x.slice(0,2)));
 assert.equal(before.materials.length,6);
 assert.equal(before.beginnerSteps.length,5);
 apply(L);
 const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project,'authored topology must be preserved verbatim');
 assert.deepEqual(clone(after.steps),before.steps,'authored pin-by-pin connection steps must persist');
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.summary,before.summary);
 assert.equal(after.explanation,before.explanation);
 assert.equal(after.learningGoal,before.learningGoal);
});

test('SC128 source-linked pedagogy: pot sweep, distinct base/load circuits, V1 readings and bounded physical acceptance',()=>{
 const L=fresh(),before=clone(L.byId[id]);apply(L);
 const after=L.byId[id];
 assert.ok(after.beginnerSteps.length>=8,'preserve 5 authored steps and add at least three measured teaching steps');
 assert.deepEqual(clone(after.beginnerSteps.slice(0,5)),before.beginnerSteps,
  'retain original 1/2/3 slider, B/C/E and X1/X2 terminal introductions');
 const teaching=after.beginnerSteps.join(' ');
 for(const marker of ['RV1/1','RV1/2','RV1/3','RB','Q1/B','Q1/C','Q1/E','H1','V1'])
  assert.ok(teaching.includes(marker),'missing learning route '+marker);
 assert.match(teaching,/0\s*%|%\s*0/);
 assert.match(teaching,/100\s*%|%\s*100/);
 assert.match(teaching,/12\s*V/i);
 assert.match(teaching,/0\s*V/i);
 assert.match(after.quiz.question,/RV1|potansiyometre/i);
 assert.match(after.quiz.question,/Q1|BD139|H1|V1/i);
 assert.equal(after.quiz.answer,0);
 assert.equal(after.quiz.options.length,3);
 assert.match(after.quiz.why,/0\s*V/i);
 assert.match(after.quiz.why,/12\s*V/i);
 assert.match(after.safety,/12\s*V/i);
 assert.match(after.safety,/sanal/i);
 assert.match(after.safety,/gerçek|fiziksel|üretici/i);
 assert.deepEqual(clone(after.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.equal(after.pedagogyReview.noSubstitute,true);
 assert.equal(after.pedagogyReview.titleTopologyIssue,null);
 for(const key of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'simulationAcceptance','visualAcceptance','manufacturerCalibrationVerified'])
  assert.equal(after.pedagogyReview[key],false,`${key} cannot be claimed by Native-only QA`);
 assert.equal(after.learningSupport.nativeAcceptanceRequired,true);
 assert.equal(after.learningSupport.visualAcceptanceRequired,true);
});

test('SC128 canonical fail-closed guard rejects all corrupt terminal topology, material, numeric, teaching and safety inputs',()=>{
 const corruptions=[
  ['G1 type',l=>{l.project.components[0].typeId='power-supply'}],
  ['G1 id',l=>{l.project.components[0].id='supply'}],
  ['G1 ref',l=>{l.project.components[0].ref='G2'}],
  ['RV1 type',l=>{l.project.components[1].typeId='resistor'}],
  ['RV1 id',l=>{l.project.components[1].id='rv2'}],
  ['RV1 ref',l=>{l.project.components[1].ref='RV2'}],
  ['RB type',l=>{l.project.components[2].typeId='capacitor'}],
  ['RB id',l=>{l.project.components[2].id='rl'}],
  ['RB ref',l=>{l.project.components[2].ref='R1'}],
  ['Q1 swapped PNP',l=>{l.project.components[3].typeId='bd140-pnp'}],
  ['Q1 id',l=>{l.project.components[3].id='q2'}],
  ['Q1 ref',l=>{l.project.components[3].ref='Q2'}],
  ['H1 type',l=>{l.project.components[4].typeId='motor-dc'}],
  ['H1 id',l=>{l.project.components[4].id='h2'}],
  ['H1 ref',l=>{l.project.components[4].ref='H2'}],
  ['V1 type',l=>{l.project.components[5].typeId='ammeter'}],
  ['V1 id',l=>{l.project.components[5].id='v2'}],
  ['V1 ref',l=>{l.project.components[5].ref='V2'}],
  ['G1 voltage 24V',l=>{l.project.components[0].dcVoltage=24}],
  ['G1 current-limit 2A',l=>{l.project.components[0].currentLimit=2}],
  ['RV1 max 1k',l=>{l.project.components[1].potMax=1000}],
  ['RV1 default 100',l=>{l.project.components[1].potentiometer=100}],
  ['RB 47ohm',l=>{l.project.components[2].resistance=47}],
  ['H1 1k',l=>{l.project.components[4].resistance=1000}],
  ['24V role introduced',l=>{l.project.wires[0].role='+24V'}],
  ['24V role at lamp',l=>{l.project.wires[5].role='+24V'}],
  ['24V color definition',l=>{l.project.colorRoles['#8b5a2b']='+24V'}],
  ['rail color PE',l=>{l.project.wires[0].color='#16a34a'}],
  ['lamp rail color PE',l=>{l.project.wires[5].color='#16a34a'}],
  ['control color PE',l=>{l.project.wires[2].color='#16a34a'}],
  ['RV1 ground gets PE role',l=>{l.project.wires[1].role='PE'}],
  ['base signal gets CONTROL role',l=>{l.project.wires[3].role='CONTROL'}],
  ['Q1 E ground gets PE',l=>{l.project.wires[4].role='PE'}],
  ['lamp collector role POWER',l=>{l.project.wires[6].role='POWER'}],
  ['meter signal changed',l=>{l.project.wires[7].role='0V'}],
  ['meter ground changed',l=>{l.project.wires[8].role='SIGNAL'}],
  ['G1/P to RV1/2 instead of RV1/1',l=>{l.project.wires[0].to.p='2'}],
  ['RV1/3 to G1/P',l=>{l.project.wires[1].to.p='P'}],
  ['RV1/3 becomes RV1/1',l=>{l.project.wires[1].from.p='1'}],
  ['RV1 slider becomes RV1/1',l=>{l.project.wires[2].from.p='1'}],
  ['RV1 slider bypasses resistor',l=>{l.project.wires[2].to.c='q1';l.project.wires[2].to.p='B'}],
  ['RB/2 drives collector not base',l=>{l.project.wires[3].to.p='C'}],
  ['RB/2 drives emitter not base',l=>{l.project.wires[3].to.p='E'}],
  ['Q1 emitter becomes collector',l=>{l.project.wires[4].from.p='C'}],
  ['lamp supply incorrectly grounded',l=>{l.project.wires[5].from.p='M'}],
  ['H1/X2 collector falsely becomes base',l=>{l.project.wires[6].to.p='B'}],
  ['H1/X1 collector instead of X2',l=>{l.project.wires[6].from.p='X1'}],
  ['V1/1 swapped with V1/2',l=>{l.project.wires[7].from.p='2'}],
  ['V1/1 connected to emitter',l=>{l.project.wires[7].to.p='E'}],
  ['V1/2 connected to positive',l=>{l.project.wires[8].to.p='P'}],
  ['V1/2 connected to H1',l=>{l.project.wires[8].to.c='h1'}],
  ['source wire missing',l=>{l.project.wires.pop()}],
  ['duplicate wire instead of one route',l=>{l.project.wires[7]=clone(l.project.wires[6])}],
  ['phantom wire',l=>{l.project.wires.push(clone(l.project.wires[0]))}],
  ['unexpected junction',l=>{l.project.junctions.push({id:'phantom',x:1,y:1})}],
  ['wrong step for RV1 slider',l=>{l.steps[2].from.p='3'}],
  ['wrong step for Q1 base',l=>{l.steps[3].to.p='C'}],
  ['wrong step for V1 positive',l=>{l.steps[7].to.p='E'}],
  ['missing wiring step',l=>{l.steps.pop()}],
  ['wrong wiring step role',l=>{l.steps[0].role='+24V'}],
  ['missing material',l=>{l.materials.pop()}],
  ['substituted pot material',l=>{l.materials[1].typeId='resistor'}],
  ['substituted Q1 material',l=>{l.materials[3].typeId='bd140-pnp'}],
  ['wrong lamp material reference',l=>{l.materials[4].componentId='h2'}],
  ['missing authored beginner step',l=>{l.beginnerSteps.pop()}],
  ['rewritten original B/C/E step',l=>{l.beginnerSteps[2]='Kollektör yerine beyz pininden yükü sür.'}],
  ['removed source summary',l=>{l.summary='Sadece bir pot devresi.'}],
  ['removed measured physics caveat',l=>{l.explanation='Pot 100 yüzde de sıfır beyz akımı alır.'}],
  ['wrong original goal',l=>{l.learningGoal='Sadece direnç renkleri.'}],
  ['wrong authored quiz',l=>{l.quiz.question='Şebekeden potansiyometreye 230 V verilir mi?'}],
  ['unsafe physical acceptance',l=>{l.safety='Gerçek 230 V devre kesin güvenli ve test edildi.'}],
  ['forged noSubstitute',l=>{l.pedagogyReview.noSubstitute=false}],
  ['forged topology status',l=>{l.pedagogyReview.titleTopologyStatus='PHYSICAL_PRODUCT_VERIFIED'}],
  ['forged physical PASS',l=>{l.pedagogyReview.physicalAcceptance=true}],
  ['forged Windows PASS',l=>{l.pedagogyReview.windowsVisualAcceptance=true}],
  ['forged independent pedagogy PASS',l=>{l.pedagogyReview.independentPedagogicalAcceptance=true}],
  ['forged Native switch PASS',l=>{l.pedagogyReview.nativeSwitchAcceptance=true}],
  ['forged simulation PASS',l=>{l.pedagogyReview.simulationAcceptance=true}],
  ['forged visual PASS',l=>{l.pedagogyReview.visualAcceptance=true}],
  ['forged manufacturer PASS',l=>{l.pedagogyReview.manufacturerCalibrationVerified=true}],
  ['source title mismatch',l=>{l.title='Potansiyometre ile şebeke güç anahtarı'}],
  ['source kind forged quiz',l=>{l.kind='quiz'}],
  ['source referenceOnly forged true',l=>{l.project.referenceOnly=true}],
  ['authored markers stripped together',l=>{
    l.pedagogyReview.noSubstitute=false;
    delete l.pedagogyReview.mq07Batch;
    l.project.components[1].typeId='relay-contact';
  }],
  ['authored markers stripped and potentiometer id changed',l=>{
    l.pedagogyReview.noSubstitute=false;
    delete l.pedagogyReview.mq07Batch;
    l.project.components[1].id='hijacked';
  }]
 ];
 assert.ok(corruptions.length>=75,'enforce broad negative acceptance coverage');
 for(let n=0;n<corruptions.length;n++){
  const L=fresh();corruptions[n][1](L.byId[id]);
  const expected=corruptions[n][0]==='source title mismatch'
   ?/SC128 (?:canonical|lesson identity mismatch)/:/SC128 canonical/;
  assert.throws(()=>apply(L),expected,`negative ${n}: ${corruptions[n][0]}`);
 }
});

test('SC128 bare outline remains separate: real source guard must not convert reference-only lesson to 12V hardware',()=>{
 const L=fresh();
 L.byId[id]={id,title:'Transistörün potansiyometre ile anahtarlanması',kind:'quiz',
  pedagogyReview:{},project:{referenceOnly:true,components:[],wires:[],junctions:[]},
  steps:[],materials:[],beginnerSteps:[],quiz:{question:'Conceptual',options:['A','B'],answer:0}};
 const original=clone(L.byId[id]);apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),original.project);
 assert.deepEqual(clone(after.quiz),original.quiz);
 assert.deepEqual(clone(after.beginnerSteps),original.beginnerSteps);
});

test('SC128 Native real solver: RV1 0%, 50%, 100% switch BD139 and H1 while V1 reads collector against 0V',()=>{
 const project=source.byId[id].project,defs=QA.catalog();let now=1100;
 for(const [pct,on] of [[0,true],[50,true],[100,false],[50,true],[100,false]]){
  const p=clone(project);p.components.find(c=>c.id==='rv').potentiometer=pct;
  const result=Native.solve(p,defs,{now:now+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating,`RV1=${pct}`);
  const q=p.components.find(c=>c.id==='q1'),lamp=p.components.find(c=>c.id==='h1');
  const meter=p.components.find(c=>c.id==='v1');
  assert.equal(Boolean(q._bjtOn),on,`RV1=${pct} BD139 must be ${on?'ON':'OFF'}`);
  assert.equal(lamp._active,on,`RV1=${pct} H1 must be ${on?'on':'off'}`);
  assert.ok(Math.abs(lamp._currentValue-(on?0.1:0))<0.00001,`RV1=${pct} lamp current`);
  assert.ok(Math.abs(meter._voltageValue-(on?0:12))<0.05,`RV1=${pct} V1 collector voltage`);
 }
});

test('SC128 Native open base/emitter/supply/load/meter returns: no false lit lamp and no fake 0V open meter reading',()=>{
 const project=source.byId[id].project,defs=QA.catalog();let now=3000;
 const openBase=['pgw45269','pgw45271','pgw45272','pgw45273'];
 for(const idToRemove of openBase){
  const p=clone(project);p.components.find(c=>c.id==='rv').potentiometer=50;
  p.wires=p.wires.filter(w=>w.id!==idToRemove);
  const r=Native.solve(p,defs,{now:now+=100});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit,`open ${idToRemove}`);
  assert.equal(Boolean(p.components.find(c=>c.id==='q1')._bjtOn),false,
   `open base/supply/emitter ${idToRemove} must disable BD139`);
  assert.equal(p.components.find(c=>c.id==='h1')._active,false);
 }
 for(const idToRemove of ['pgw45274','pgw45275']){
  const p=clone(project);p.wires=p.wires.filter(w=>w.id!==idToRemove);
  const r=Native.solve(p,defs,{now:now+=100});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);
  assert.equal(p.components.find(c=>c.id==='h1')._active,false,
   `open load route ${idToRemove} must disable lamp`);
 }
 for(const idToRemove of ['pgw45276','pgw45277']){
  const p=clone(project);p.wires=p.wires.filter(w=>w.id!==idToRemove);
  const r=Native.solve(p,defs,{now:now+=100});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);
  assert.equal(p.components.find(c=>c.id==='v1')._voltageValue,undefined,
   `open meter lead ${idToRemove} must not generate a fabricated 0 V measurement`);
 }
});

test('SC128 floating collector OFF: meter internal 10 MΩ cannot manufacture a measured 0 V after load supply or collector break',()=>{
 const project=source.byId[id].project,defs=QA.catalog();let now=4300;
 for(const route of ['g1/P>h1/X1','h1/X2>q1/C']){
  const p=clone(project);p.components.find(c=>c.id==='rv').potentiometer=100;
  p.wires=p.wires.filter(w=>pair(w)!==route);
  const result=Native.solve(p,defs,{now:now+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit,route);
  assert.equal(Boolean(p.components.find(c=>c.id==='q1')._bjtOn),false,route);
  assert.equal(p.components.find(c=>c.id==='h1')._active,false,route);
  assert.equal(p.components.find(c=>c.id==='v1')._voltageValue,undefined,
   `floating collector ${route} must not be falsely measured as 0 V`);
 }
 // The collector really is grounded through a conducting Q1 when RV1=0%; a
 // zero-volt reading then remains meaningful even with the lamp source open.
 const p=clone(project);p.components.find(c=>c.id==='rv').potentiometer=0;
 p.wires=p.wires.filter(w=>pair(w)!=='g1/P>h1/X1');
 const result=Native.solve(p,defs,{now:now+100});
 assert.ok(result.stable&&!result.blocked&&!result.shortCircuit);
 assert.equal(Boolean(p.components.find(c=>c.id==='q1')._bjtOn),true);
 assert.equal(p.components.find(c=>c.id==='h1')._active,false);
 assert.ok(Math.abs(p.components.find(c=>c.id==='v1')._voltageValue)<0.05,
  'genuine 0 V through an ON transistor must not be discarded');
});

test('SC128 negative safety: a C–E bypass can still energize H1 with RV1 fully OFF; virtual OFF is not a physical interlock',()=>{
 const p=clone(source.byId[id].project),defs=QA.catalog();
 p.components.find(c=>c.id==='rv').potentiometer=100;
 p.wires.push({id:'sc128-negative-ce-bypass',from:{c:'q1',p:'C'},
  to:{c:'q1',p:'E'},role:'SIGNAL',color:'#43a047',size:'1.5',points:[]});
 const result=Native.solve(p,defs,{now:5500});
 assert.ok(result.stable&&!result.blocked&&!result.shortCircuit);
 assert.equal(Boolean(p.components.find(c=>c.id==='q1')._bjtOn),false);
 assert.equal(p.components.find(c=>c.id==='h1')._active,true,
  'shorted collector/emitter bypass still powers lamp although transistor is commanded OFF');
 assert.ok(Math.abs(p.components.find(c=>c.id==='h1')._currentValue-0.1)<0.001);
});

test('SC128 saved editable ref-label changes must not make a floating V1 display a fabricated 0 V',()=>{
 const defs=QA.catalog(),project=source.byId[id].project;let now=6300;
 for(const [componentId,newRef] of [['q1','QX'],['h1','HX'],['rv','RVX']]){
  const p=clone(project);
  p.components.find(c=>c.id==='rv').potentiometer=100;
  p.components.find(c=>c.id===componentId).ref=newRef;
  p.wires=p.wires.filter(w=>pair(w)!=='g1/P>h1/X1');
  const result=Native.solve(p,defs,{now:now+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit);
  assert.equal(p.components.find(c=>c.id==='v1')._voltageValue,undefined,
   `${componentId} ref relabel must not change the electrical measurement`);
 }
});
