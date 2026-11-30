'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=QA.curriculum(),defs=QA.catalog();
const id='electronic-switching-src-07',clone=x=>JSON.parse(JSON.stringify(x));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const relay=fs.readFileSync(path.join(__dirname,'../dist/tutorial-switching-relay-source-batch-u.js'),'utf8');
const overlayIds=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[
 ['g1','arduino-bench-supply','G1'],['s1','push-no','S1'],
 ['rb','resistor','RB'],['c1','capacitor','C1'],['rp','resistor','RP'],
 ['q1','bd139-npn','Q1'],['rl','resistor','RL'],
 ['v1','unit-ut33d-plus','V1'],
 ['v1-red','test-probe-red','PRV1'],['v1-black','test-probe-black','PBV1']
];
const routes=[
 ['g1/P>s1/13','+24V','#8b5a2b'],
 ['s1/14>rb/1','CONTROL','#8b5a2b'],
 ['rb/2>c1/1','SIGNAL','#43a047'],
 ['rb/2>q1/B','SIGNAL','#43a047'],
 ['rp/1>c1/1','CONTROL','#8b5a2b'],
 ['rp/2>g1/M','0V','#111827'],
 ['c1/2>g1/M','0V','#111827'],
 ['q1/E>g1/M','0V','#111827'],
 ['g1/P>rl/1','+24V','#8b5a2b'],
 ['rl/2>q1/C','CONTROL','#8b5a2b'],
 ['v1/V>v1-red/PLUG','MEASURE','#e53935'],
 ['v1/COM>v1-black/PLUG','MEASURE','#111827']
];
function fresh(){const L={byId:{...source.byId}};
 for(const lessonId of overlayIds)L.byId[lessonId]=clone(source.byId[lessonId]);
 return L;}
function apply(L){const ctx=vm.createContext({window:{DTSTutorialLessons:L}});
 vm.runInContext(relay,ctx);vm.runInContext(guidance,ctx);}
function scenario(mutator,stop=6000){const p=clone(source.byId[id].project),
 get=id=>p.components.find(c=>c.id===id);
 if(mutator)mutator(p,get);
 const values=new Map();
 for(let t=0;t<=stop;t+=250){
  get('s1').state=t>=250&&t<2250;
  const r=Native.solve(p,defs,{now:t});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,'stable RC t='+t);
  values.set(t,{on:Boolean(get('q1')._active),vc:get('c1')._capacitorVoltage,
   meter:clone(get('v1')._meter||{})});
 }
 return {p,at:t=>values.get(t)};
}

test('SC130 real OFF-delay source: exact 24V, 1k/2k/100uF, BD139, UNI-T ten devices and twelve live routes',()=>{
 const L=fresh(),before=clone(L.byId[id]),p=before.project;
 assert.equal(before.title,'Zaman gecikmeli duran transistör devresi');
 assert.equal(before.kind,'wiring');assert.notEqual(p.referenceOnly,true);
 assert.equal(p.projectId,'tutorial-session-source-electronic-switching-src-07');
 assert.deepEqual(p.components.map(c=>[c.id,c.typeId,c.ref]),parts);
 assert.deepEqual(p.wires.map(w=>[pair(w),w.role,w.color]),routes);
 assert.deepEqual(before.steps.map(w=>[pair(w),w.role,w.color]),routes);
 assert.deepEqual(before.materials.map(m=>[m.componentId,m.typeId]),parts.map(x=>x.slice(0,2)));
 assert.equal(p.junctions.length,0);assert.equal(before.beginnerSteps.length,8);
 for(const [componentId,key,value] of [['g1','dcVoltage',24],['rb','resistance',1000],
  ['c1','capacitance',.0001],['rp','resistance',2000],
  ['rl','resistance',1000],['v1','meterPosition',3]])
  assert.equal(p.components.find(c=>c.id===componentId)[key],value,componentId);
 assert.deepEqual(p.components.find(c=>c.id==='v1-red').probeTarget,{c:'c1',p:'1'});
 assert.deepEqual(p.components.find(c=>c.id==='v1-black').probeTarget,{c:'c1',p:'2'});
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),p,'guidance must preserve physical topology');
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.summary,before.summary);
 assert.equal(after.explanation,before.explanation);
});

test('SC130 pedagogy: eight source steps intact, timed OFF-delay, 16V divider, invalid probes and no physical PASS',()=>{
 const L=fresh(),before=clone(L.byId[id]);apply(L);const l=L.byId[id];
 assert.deepEqual(clone(l.beginnerSteps.slice(0,8)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=11,'add 250ms native observations and negative experiments');
 const lesson=l.beginnerSteps.join(' ');
 for(const marker of ['S1','RB','C1','RP','Q1/B','V1','250','3000','3250'])
  assert.ok(lesson.includes(marker),'SC130 missing physical lesson marker '+marker);
 assert.match(l.quiz.question,/C1|RC|kondansatör|deşarj/i);
 assert.match(l.quiz.question,/Q1|BD139|S1/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.match(l.quiz.why,/RP|deşarj/);assert.match(l.quiz.why,/3250|3[,.]25/);
 assert.match(l.safety,/24\s*V/i);assert.match(l.safety,/sanal/i);
 assert.match(l.safety,/gerçek|fiziksel|üretici/i);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.equal(l.pedagogyReview.mq07RcTiming?.mode,'off');
 assert.equal(l.pedagogyReview.mq07RcTiming?.stepMs,250);
 for(const k of ['simulationAcceptance','visualAcceptance','physicalAcceptance',
  'windowsVisualAcceptance','independentPedagogicalAcceptance','manufacturerCalibrationVerified'])
  assert.equal(l.pedagogyReview[k],false,'virtual simulation cannot certify '+k);
 assert.equal(l.learningSupport.nativeAcceptanceRequired,true);
});

test('SC130 canonical final overlay rejects 80+ independent source, terminal, role, probe and forged-acceptance mutations',()=>{
 const corruptions=[
  ['G1 type',l=>l.project.components[0].typeId='supply-ac'],
  ['G1 ref',l=>l.project.components[0].ref='G2'],
  ['S1 type',l=>l.project.components[1].typeId='push-nc'],
  ['RB wrong type',l=>l.project.components[2].typeId='capacitor'],
  ['C1 wrong type',l=>l.project.components[3].typeId='resistor'],
  ['RP wrong type',l=>l.project.components[4].typeId='1n4007-do41'],
  ['Q1 PNP',l=>l.project.components[5].typeId='bd140-pnp'],
  ['RL wrong type',l=>l.project.components[6].typeId='motor-dc'],
  ['V1 wrong type',l=>l.project.components[7].typeId='meter-voltmeter'],
  ['red probe wrong type',l=>l.project.components[8].typeId='test-probe-black'],
  ['black probe wrong type',l=>l.project.components[9].typeId='test-probe-red'],
  ...[0,1,2,3,4,5,6,7,8,9].map(j=>['component ref '+j,l=>l.project.components[j].ref='FAKE']),
  ['G1 voltage changed',l=>l.project.components[0].dcVoltage=12],
  ['RB 47k changed',l=>l.project.components[2].resistance=47000],
  ['C1 1000uF changed',l=>l.project.components[3].capacitance=.001],
  ['RP 10k changed',l=>l.project.components[4].resistance=10000],
  ['RL 100ohm changed',l=>l.project.components[6].resistance=100],
  ['V1 wrong range',l=>l.project.components[7].meterPosition=0],
  ['red probe wrong target',l=>l.project.components[8].probeTarget={c:'q1',p:'B'}],
  ['black probe wrong target',l=>l.project.components[9].probeTarget={c:'g1',p:'P'}],
  ['projectId spoof',l=>l.project.projectId='fake'],
  ['project workspace spoof',l=>l.project.workspaceMode='breadboard'],
  ['lesson workspace spoof',l=>l.workspaceMode='breadboard'],
  ...routes.map((route,j)=>['wire terminal '+j,l=>{l.project.wires[j].to.p='INVALID'}]),
  ...routes.map((route,j)=>['wire role '+j,l=>{l.project.wires[j].role='PE'}]),
  ...routes.map((route,j)=>['wire color '+j,l=>{l.project.wires[j].color='#ffffff'}]),
  ['remove wire',l=>l.project.wires.pop()],
  ['phantom wire',l=>l.project.wires.push(clone(l.project.wires[0]))],
  ['phantom junction',l=>l.project.junctions.push({id:'ghost',x:1,y:2})],
  ['guide terminal',l=>l.steps[3].to.p='C'],
  ['guide role',l=>l.steps[8].role='0V'],
  ['guide missing',l=>l.steps.pop()],
  ['wrong material C1',l=>l.materials[3].typeId='resistor'],
  ['wrong material RP',l=>l.materials[4].componentId='fake'],
  ['missing material',l=>l.materials.pop()],
  ['source lesson step missing',l=>l.beginnerSteps.pop()],
  ['source lesson mutated',l=>l.beginnerSteps[2]='230V röleye bağla'],
  ['summary erased',l=>l.summary='Bir devre'],
  ['explanation erased',l=>l.explanation='Gecikmeli kapanış otomatik PASS'],
  ['goal erased',l=>l.learningGoal='Motor otomatik emniyettedir'],
  ['generic quiz forged',l=>l.quiz.question='NO ve NC nasıl değişir?'],
  ['unsafe safety',l=>l.safety='Gerçek güvenli ürün onaylandı'],
  ['noSubstitute stripped',l=>l.pedagogyReview.noSubstitute=false],
  ['source marker stripped',l=>delete l.pedagogyReview.mq07Batch],
  ['wrong topology status',l=>l.pedagogyReview.titleTopologyStatus='PHYSICAL_VERIFIED'],
  ['fake topology issue',l=>l.pedagogyReview.titleTopologyIssue='PASS'],
  ['wrong RC mode',l=>l.pedagogyReview.mq07RcTiming.mode='on'],
  ['wrong RC step',l=>l.pedagogyReview.mq07RcTiming.stepMs=1000],
  ['fake RC factory calibration',l=>l.pedagogyReview.mq07RcTiming.manufacturerTimeAcceptance=true],
  ['fake physical acceptance',l=>l.pedagogyReview.physicalAcceptance=true],
  ['fake Windows acceptance',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['fake independent acceptance',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['fake simulation acceptance',l=>l.pedagogyReview.simulationAcceptance=true],
  ['fake visual acceptance',l=>l.pedagogyReview.visualAcceptance=true],
  ['fake manufacturer acceptance',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['wrong kind',l=>l.kind='quiz'],
  ['fake referenceOnly',l=>l.project.referenceOnly=true],
  ['title replaced',l=>l.title='Şebeke zamanlayıcı'],
  ['all markers scrubbed and C1 changed',l=>{
   l.pedagogyReview.noSubstitute=false;
   delete l.pedagogyReview.mq07Batch;delete l.pedagogyReview.mq07RcTiming;
   l.project.components[3].id='hijacked';}]
 ];
 assert.ok(corruptions.length>=80,'meaningful negative source manipulations');
 for(let n=0;n<corruptions.length;n++){
  const L=fresh();corruptions[n][1](L.byId[id]);
  assert.throws(()=>apply(L),/SC130 (?:canonical|lesson identity mismatch)/,
   'mutant '+n+' '+corruptions[n][0]);
 }
});

test('SC130 older NE555 concept outline remains intact and is not passed as the authored RC circuit',()=>{
 const L=fresh(),old=clone(require('../dist/tutorial-source-outline.js').byId[id]);
 assert.ok(old.project.components.some(c=>c.typeId==='arduino-ne555'));
 L.byId[id]=clone(old);apply(L);
 assert.deepEqual(clone(L.byId[id].project),old.project);
 assert.deepEqual(clone(L.byId[id].quiz),old.quiz);
 assert.deepEqual(clone(L.byId[id].steps),old.steps);
});

test('SC130 Native: Q1 remains ON after S1 release and turns OFF only after RP discharges C1',()=>{
 const intact=scenario();assert.equal(intact.at(0).on,false);
 assert.equal(intact.at(250).on,true);assert.equal(intact.at(2000).on,true);
 assert.equal(intact.at(2250).on,true);
 assert.equal(intact.at(3000).on,true);assert.equal(intact.at(3250).on,false);
 assert.ok(intact.at(2000).vc>15&&intact.at(2000).vc<16.5,
  '24V source does not imply C1 equals24V across RB/RP divider');
 assert.ok(intact.at(3000).vc>.62&&intact.at(3250).vc<.62);
 assert.ok(Math.abs(intact.at(3000).meter.value-intact.at(3000).vc)<.1);
 const noBase=scenario((p,get)=>{p.wires=p.wires.filter(w=>pair(w)!=='rb/2>q1/B')});
 assert.equal(noBase.at(500).on,false,'C1 may charge, isolated Q1/B must remain OFF');
 assert.ok(noBase.at(500).vc>10);
 const noBleed=scenario((p,get)=>{p.wires=p.wires.filter(w=>pair(w)!=='rp/2>g1/M')});
 assert.equal(noBleed.at(5000).on,true,'missing RP return may retain energization');
 const smaller=scenario((p,get)=>{get('c1').capacitance=.00001});
 assert.equal(smaller.at(2250).on,true,'implicit Euler first 250ms discharge still above Q1 threshold');
 assert.equal(smaller.at(2500).on,false,'10uF discharges one 250ms sample earlier than canonical 100uF');
 assert.equal(intact.at(2500).on,true,'100uF source stays energized at 2500ms');
});

test('SC130 Native detached V1 probes: OL and explanation, never invented measured 0.00 V',()=>{
 for(const [label,mutate] of [
  ['red detached',(p,get)=>{get('v1-red').probeTarget=null}],
  ['black detached',(p,get)=>{get('v1-black').probeTarget=null}],
  ['red wrong pin',(p,get)=>{get('v1-red').probeTarget={c:'c1',p:'WRONG'}}],
  ['red missing device',(p,get)=>{get('v1-red').probeTarget={c:'missing',p:'1'}}]
 ]){
  const r=scenario(mutate);
  assert.equal(r.at(3000).on,true,'missing measuring probe must not change Q1');
  assert.ok(r.at(3000).vc>.62,label+' real virtual capacitor remains charged');
  assert.equal(r.at(3000).meter.display,'OL',label+' must be OL not 0V');
  assert.ok(r.at(3000).meter.warning?.length>0,label+' needs contact warning');
 }
});

test('SC130 Native RC same timestamp solves must not continue discharging C1',()=>{
 const p=clone(source.byId[id].project),get=id=>p.components.find(c=>c.id===id);
 for(let t=0;t<=2250;t+=250){
  get('s1').state=t>=250&&t<2250;
  const r=Native.solve(p,defs,{now:t});assert.ok(r.stable&&!r.blocked);
 }
 const previous={vc:get('c1')._capacitorVoltage,on:Boolean(get('q1')._active)};
 assert.ok(previous.vc>1&&previous.on);
 for(let n=0;n<10;n++){
  const r=Native.solve(p,defs,{now:2250});assert.ok(r.stable&&!r.blocked);
  assert.ok(Math.abs(get('c1')._capacitorVoltage-previous.vc)<1e-12,
   'same t=2250 cannot discharge C1 '+n);
  assert.equal(Boolean(get('q1')._active),previous.on);
 }
});

test('SC130 Native 250/500/1000ms solver cadence uses the same elapsed RC time, not UI invocation count',()=>{
 const timelines=new Map();
 for(const cadence of [250,500,1000]){
  const p=clone(source.byId[id].project),get=id=>p.components.find(c=>c.id===id),snap=new Map();
  for(let t=0;t<=6000;t+=cadence){
   get('s1').state=t<3000;
   const r=Native.solve(p,defs,{now:t});
   assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);
   if([1000,2000,3000,4000,5000,6000].includes(t))
    snap.set(t,{vc:get('c1')._capacitorVoltage,on:Boolean(get('q1')._active)});
  }
  timelines.set(cadence,snap);
 }
 for(const cadence of [500,1000])for(const t of [1000,2000,3000,4000,5000,6000]){
  const expected=timelines.get(250).get(t),actual=timelines.get(cadence).get(t);
  assert.ok(Number.isFinite(actual.vc));
  assert.ok(Math.abs(actual.vc-expected.vc)<.12,
   cadence+'ms C1 time lost at t='+t+' ('+actual.vc+' vs '+expected.vc+')');
  assert.equal(actual.on,expected.on,cadence+'ms Q1 mode differs at '+t);
 }
});

test('SC129 predecessor 250ms canonical ON-delay regression survives SC130 negative suite',()=>{
 const p=clone(source.byId['electronic-switching-src-06'].project),get=id=>p.components.find(c=>c.id===id);
 for(let t=0;t<=6000;t+=250){
  get('s1').state=t>=250&&t<2250;
  const r=Native.solve(p,defs,{now:t});assert.ok(r.stable&&!r.blocked);
  if(t===1250)assert.equal(Boolean(get('q1')._active),false);
  if(t===1500)assert.equal(Boolean(get('q1')._active),true);
  if(t===5750)assert.equal(Boolean(get('q1')._active),false);
 }
});
