'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const Projects=require('../dist/project-store.js');
const source=QA.curriculum(),defs=QA.catalog();
const id='electronic-switching-src-09',clone=x=>JSON.parse(JSON.stringify(x));
const code=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(code.match(/const ids=(\[[^\n]+\]);/)[1]);
const comp=(p,key)=>p.components.find(c=>c.id===key);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[['g1','arduino-bench-supply','G1'],['sw','push-no','S1'],
 ['rc','resistor','RŞ'],['c1','capacitor','C1'],['rd','resistor','RD'],
 ['q1','mosfet-n','Q1'],['h1','standard-light','H1'],
 ['v1','unit-ut33d-plus','V1'],['v1-red','test-probe-red','PRV1'],
 ['v1-black','test-probe-black','PBV1']];
const routes=[
 ['g1/P>sw/13','DC+','#8b5a2b'],['sw/14>rc/1','CONTROL','#8b5a2b'],
 ['rc/2>c1/1','SIGNAL','#43a047'],['rc/2>q1/G','SIGNAL','#43a047'],
 ['c1/2>g1/M','0V','#111827'],['rd/1>c1/1','CONTROL','#8b5a2b'],
 ['rd/2>g1/M','0V','#111827'],['q1/S>g1/M','0V','#111827'],
 ['g1/P>h1/X1','DC+','#8b5a2b'],['h1/X2>q1/D','CONTROL','#8b5a2b'],
 ['v1/V>v1-red/PLUG','MEASURE','#e53935'],
 ['v1/COM>v1-black/PLUG','MEASURE','#111827']
];
function fresh(){const L={byId:{...source.byId}};for(const lessonId of ids)L.byId[lessonId]=clone(source.byId[lessonId]);return L;}
function guide(L){vm.runInNewContext(code,{window:{DTSTutorialLessons:L}});return L.byId[id];}
function solveSeries(times,mutate){const p=clone(source.byId[id].project);mutate?.(p);
 const rows=new Map(),sw=comp(p,'sw');
 for(const now of times){sw.state=now>=250&&now<1250;
  const result=Native.solve(p,defs,{now});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating,'Native unstable at '+now);
  rows.set(now,{cap:comp(p,'c1')?._capacitorVoltage,gate:comp(p,'q1')._mq07GateSampleV,
   on:!!comp(p,'q1')._mosfetOn,lamp:!!comp(p,'h1')._active,meter:clone(comp(p,'v1')._meter||{})});
 }
 return {p,at:now=>rows.get(now)};
}

test('SC132 real authored 12V source: ten exact devices, 12 terminals and DC+/0V/signal color roles',()=>{
 const l=source.byId[id],p=l.project;
 assert.equal(l.title,'FET’li zaman gecikmeli duran devre');
 assert.equal(l.kind,'wiring');assert.notEqual(p.referenceOnly,true);
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(p=>p.slice(0,2)));
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');assert.equal(p.junctions.length,0);
 for(const [key,param,value] of [['g1','dcVoltage',12],['rc','resistance',1000],
  ['c1','capacitance',.0001],['rd','resistance',20000],
  ['h1','resistance',120],['v1','meterPosition',3]])assert.equal(comp(p,key)[param],value);
 assert.equal(comp(p,'q1').mq07FetRcDelay,true);
 assert.deepEqual(clone(comp(p,'v1-red').probeTarget),{c:'c1',p:'1'});
 assert.deepEqual(clone(comp(p,'v1-black').probeTarget),{c:'c1',p:'2'});
});

test('SC132 native C1 must not artificially charge or discharge on identical now',()=>{
 const p=clone(source.byId[id].project),sw=comp(p,'sw');
 Native.solve(p,defs,{now:0});sw.state=true;Native.solve(p,defs,{now:250});
 const before=comp(p,'c1')._capacitorVoltage;
 Native.solve(p,defs,{now:250});Native.solve(p,defs,{now:250});
 assert.ok(Math.abs(comp(p,'c1')._capacitorVoltage-before)<1e-9,'same-now C1 drift');
 sw.state=false;Native.solve(p,defs,{now:500});const released=comp(p,'c1')._capacitorVoltage;
 Native.solve(p,defs,{now:500});assert.ok(Math.abs(comp(p,'c1')._capacitorVoltage-released)<1e-9);
});

test('SC132 250ms dense and sparse solver cadence preserve observed RC OFF-delay',()=>{
 const dense=solveSeries(Array.from({length:18},(_,i)=>i*250));
 const sparse=solveSeries([0,250,500,750,1000,1250,3250,4250]);
 assert.ok(dense.at(1250).lamp,'after release still ON');
 assert.equal(dense.at(3250).lamp,false,'dense late OFF');
 assert.equal(sparse.at(3250).lamp,false,'sparse must not fabricate a longer ON');
 for(const t of [1250,3250,4250])assert.ok(Math.abs(dense.at(t).cap-sparse.at(t).cap)<.05,
  'elapsed RC time lost at '+t+' dense='+dense.at(t).cap+' sparse='+sparse.at(t).cap);
});

test('SC132 detached/invalid physical-looking virtual probes display OL, not false 0 V',()=>{
 for(const [key,target] of [['v1-red',null],['v1-black',null],
  ['v1-red',{c:'c1',p:'9'}],['v1-red',{c:'missing',p:'1'}]]){
  const {at}=solveSeries([0,250],p=>comp(p,key).probeTarget=target);
  const meter=at(250).meter;
  assert.equal(meter.display,'OL',key+' '+JSON.stringify(target));
  assert.match(meter.warning,/prob|temas|uç/i);
 }
 const zero=solveSeries([0,250],p=>comp(p,'v1-black').probeTarget={c:'c1',p:'1'}).at(250).meter;
 assert.match(zero.display,/^0[.,]0+/,'two valid tips on one real node must measure zero');
 assert.equal(zero.warning,'');
});

test('SC132 short and long press have distinct virtual RC hold times, not a fixed safety timer',()=>{
 const turnOff=release=>{const p=clone(source.byId[id].project),sw=comp(p,'sw');let off=null;
  for(let t=0;t<=4000;t+=250){sw.state=t>=250&&t<release;
   const r=Native.solve(p,defs,{now:t});assert.ok(r.stable&&!r.oscillating);
   if(t>=release&&!comp(p,'h1')._active&&off===null)off=t;
  }return off;};
 const short=turnOff(500),long=turnOff(1250);
 assert.ok(short>=500&&short<long,'longer press must not have the same forced off timer');
 assert.ok(long<=3500,'virtual 1-second hold should eventually switch off');
});

test('SC132 broken RD return can hold lamp ON; broken gate or drain load cannot invent power',()=>{
 const times=Array.from({length:21},(_,i)=>i*250);
 const bad=solveSeries(times,p=>p.wires=p.wires.filter(w=>pair(w)!=='rd/2>g1/M'));
 assert.equal(bad.at(5000).lamp,true,'without RD discharge lamp can stay ON');
 for(const route of ['rc/2>q1/G','h1/X2>q1/D']){
  const p=solveSeries(times,p=>p.wires=p.wires.filter(w=>pair(w)!==route));
  assert.equal(p.at(1000).lamp,false,route+' cannot drive the lamp');
 }
});

test('SC132 Save As/parse retains scoped sparse RC behavior and STOP clears sampled switch memory',()=>{
 const original=clone(source.byId[id].project),saved=Projects.editableCopy(original);
 assert.notEqual(saved.projectId,original.projectId);
 const p=Projects.parse(JSON.stringify(saved));
 assert.equal(p.tutorialLesson.id,id);assert.equal(p.components.length,10);assert.equal(p.wires.length,12);
 for(const now of [0,250,500,750,1000,1250,3250]){
  comp(p,'sw').state=now>=250&&now<1250;
  const r=Native.solve(p,defs,{now});assert.ok(r.stable&&!r.oscillating);
 }
 assert.equal(!!comp(p,'h1')._active,false);
 assert.ok(comp(p,'c1')._capacitorVoltage<4);
 assert.equal(comp(p,'sw')._sc132PreviousState,false);
 Native.clear(p);
 assert.equal(comp(p,'sw')._sc132PreviousState,undefined);
 assert.equal(Projects.isProtected(p),false);
});

test('SC132 source steps and teaching distinguish MOSFET G/D/S RC OFF-delay from relay quiz',()=>{
 const L=fresh(),before=clone(L.byId[id]);const l=guide(L);
 assert.deepEqual(clone(l.project),before.project,'final teaching must not rewrite canonical circuit');
 assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,8)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=11);
 for(const marker of ['S1','C1','RD','Q1/G','V1','250','3250'])
  assert.ok(l.beginnerSteps.join(' ').includes(marker),'missing teaching marker '+marker);
 assert.match(l.quiz.question,/C1|RD|FET|MOSFET/i);
 assert.match(l.quiz.why,/deşarj|boşal|RD/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(p=>p[1]));
 assert.ok(l.practiceGuide.steps.length>=8);
 assert.ok(!l.beginnerSteps.join(' ').includes('fiziksel sanal'));
 for(const key of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance'])
  assert.equal(l.pedagogyReview[key],false,key);
});

test('SC132 final overlay fails closed on 12-wire topology, parameters, probes and forged acceptance',()=>{
 const corruptions=[
  ['G1 source voltage',l=>comp(l.project,'g1').dcVoltage=24],
  ['G1 source type',l=>comp(l.project,'g1').typeId='supply-ac'],
  ['C1 F wrong',l=>comp(l.project,'c1').capacitance=.001],
  ['RC wrong',l=>comp(l.project,'rc').resistance=2000],
  ['RD wrong',l=>comp(l.project,'rd').resistance=0],
  ['H1 power',l=>comp(l.project,'h1').resistance=1],
  ['MOSFET wrong',l=>comp(l.project,'q1').typeId='jfet-n'],
  ['MOSFET virtual marker',l=>comp(l.project,'q1').mq07FetRcDelay=false],
  ['probe tip',l=>comp(l.project,'v1-red').probeTarget={c:'q1',p:'D'}],
  ['meter range',l=>comp(l.project,'v1').meterPosition=0],
  ['project id',l=>l.project.projectId='forged'],
  ['all authored recognition markers spoofed',l=>{
   l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FORGED';
   comp(l.project,'q1').mq07FetRcDelay=false;
  }],
  ['workspace',l=>l.project.workspaceMode='wiring'],
  ['quiz',l=>l.quiz.answer=2],
  ['quiz reason',l=>l.quiz.why='Röle bobini'],
  ['unsafe pedagogy',l=>l.safety='230 V fiziksel deney PASS'],
  ['materials missing',l=>l.materials.pop()],
  ['material type',l=>l.materials[5].typeId='jfet-n'],
  ['step altered',l=>l.steps[1].to.p='WRONG'],
  ['physical forged',l=>l.pedagogyReview.physicalAcceptance=true],
  ['windows forged',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['manufacturer forged',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['simulation forged',l=>l.pedagogyReview.simulationAcceptance=true],
  ...parts.map(([key])=>['component ref '+key,l=>comp(l.project,key).ref='FAKE']),
  ...routes.flatMap((_,i)=>[
   ['endpoint '+i,l=>l.project.wires[i].to.p='WRONG'],
   ['role '+i,l=>l.project.wires[i].role='L1'],
   ['color '+i,l=>l.project.wires[i].color='#abcdef']])
 ];
 const baseline=fresh();assert.doesNotThrow(()=>guide(baseline));
 for(const [name,mutate] of corruptions){const L=fresh();mutate(L.byId[id]);
  assert.throws(()=>guide(L),/SC132 canonical|review required/,name+' was falsely accepted');
 }
});
