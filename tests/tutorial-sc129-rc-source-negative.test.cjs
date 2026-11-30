'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const source=QA.curriculum(),defs=QA.catalog();
const id='electronic-switching-src-06',clone=x=>JSON.parse(JSON.stringify(x));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const relay=fs.readFileSync(path.join(__dirname,'../dist/tutorial-switching-relay-source-batch-u.js'),'utf8');
const overlayIds=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[
 ['g1','arduino-bench-supply','G1'],['s1','push-no','S1'],
 ['rb','resistor','RB'],['c1','capacitor','C1'],
 ['rp','resistor','RP'],['q1','bd139-npn','Q1'],
 ['rl','resistor','RL'],['v1','unit-ut33d-plus','V1'],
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
function scenario(mutator){const p=clone(source.byId[id].project),get=id=>p.components.find(c=>c.id===id);
 if(mutator)mutator(p,get);
 const steps=[];
 for(let t=0;t<=6000;t+=250){get('s1').state=t>=250&&t<2250;
  const r=Native.solve(p,defs,{now:t});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,'Native stable at '+t);
  if([0,250,500,1000,1250,1500,1750,2000,2250,3000,5750].includes(t))
   steps.push({t,on:Boolean(get('q1')._active),vc:get('c1')._capacitorVoltage,
    meter:clone(get('v1')._meter||{})});
 }
 return {p,steps,at:t=>steps.find(x=>x.t===t)};}

test('SC129 true source: ten real RC/BD139/UT33 components, twelve exact terminals, all materials and source teaching retained',()=>{
 const L=fresh(),before=clone(L.byId[id]),p=before.project;
 assert.equal(before.id,id);assert.equal(before.title,'Zaman gecikmeli çalışan transistör devresi');
 assert.equal(before.kind,'wiring');assert.notEqual(p.referenceOnly,true);
 assert.deepEqual(p.components.map(c=>[c.id,c.typeId,c.ref]),parts);
 assert.deepEqual(p.wires.map(w=>[pair(w),w.role,w.color]),routes);
 assert.deepEqual(before.steps.map(w=>[pair(w),w.role]),routes.map(r=>r.slice(0,2)));
 assert.equal(p.junctions.length,0);assert.equal(before.steps.length,12);
 assert.deepEqual(before.materials.map(m=>[m.componentId,m.typeId]),parts.map(r=>r.slice(0,2)));
 assert.equal(before.beginnerSteps.length,8);
 for(const [id,value,key] of [['g1',24,'dcVoltage'],['rb',47000,'resistance'],
  ['c1',.001,'capacitance'],['rp',10000,'resistance'],['rl',1000,'resistance'],
  ['v1',3,'meterPosition']])assert.equal(p.components.find(c=>c.id===id)[key],value,id);
 assert.deepEqual(p.components.find(c=>c.id==='v1-red').probeTarget,{c:'c1',p:'1'});
 assert.deepEqual(p.components.find(c=>c.id==='v1-black').probeTarget,{c:'c1',p:'2'});
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),p,'final pedagogy must not rewrite canonical RC circuit');
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.equal(after.explanation,before.explanation);assert.equal(after.summary,before.summary);
});

test('SC129 specific pedagogy: original eight RC source steps plus timed observation, ON/OFF and legitimate physical caveat',()=>{
 const L=fresh(),before=clone(L.byId[id]);apply(L);const l=L.byId[id];
 assert.ok(l.beginnerSteps.length>=10,'extend eight source steps with measured RC negative comparisons');
 assert.deepEqual(clone(l.beginnerSteps.slice(0,8)),before.beginnerSteps);
 const teaching=l.beginnerSteps.join(' ');
 for(const marker of ['S1','RB','C1','RP','Q1/B','Q1/C','V1','250','1500'])
  assert.ok(teaching.includes(marker),'missing timing or terminal '+marker);
 assert.match(l.quiz.question,/RC|C1|kondansatör|gecikme/i);
 assert.match(l.quiz.question,/Q1|BD139|S1/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.match(l.quiz.why,/C1|kondansatör/);assert.match(l.quiz.why,/1500|1[,.]5/);
 assert.match(l.quiz.why,/RP|deşarj/);
 assert.match(l.safety,/24\s*V/i);assert.match(l.safety,/sanal/i);
 assert.match(l.safety,/gerçek|fiziksel|üretici/i);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]),
  'authored review must list C1 and RP, not stale eight-part SC127 switching kit');
 const rev=l.pedagogyReview;
 assert.equal(rev.noSubstitute,true);assert.equal(rev.titleTopologyIssue,null);
 assert.equal(rev.mq07RcTiming?.mode,'on');assert.equal(rev.mq07RcTiming?.stepMs,250);
 for(const key of ['simulationAcceptance','visualAcceptance','physicalAcceptance',
  'windowsVisualAcceptance','independentPedagogicalAcceptance','manufacturerCalibrationVerified'])
  assert.equal(rev[key],false,`native-only RC does not certify ${key}`);
 assert.equal(l.learningSupport.nativeAcceptanceRequired,true);
});

test('SC129 canonical final overlay rejects source substitutions, all twelve pin routes, parameter edits and forged safety/acceptance',()=>{
 const corruptions=[
  ['G1 substituted',l=>l.project.components[0].typeId='supply-ac'],
  ['G1 id',l=>l.project.components[0].id='ps'],
  ['G1 ref',l=>l.project.components[0].ref='G2'],
  ['S1 type',l=>l.project.components[1].typeId='push-nc'],
  ['S1 ref',l=>l.project.components[1].ref='S2'],
  ['RB type',l=>l.project.components[2].typeId='capacitor'],
  ['RB ref',l=>l.project.components[2].ref='R1'],
  ['C1 swapped to resistor',l=>l.project.components[3].typeId='resistor'],
  ['C1 ref',l=>l.project.components[3].ref='C2'],
  ['RP swapped to diode',l=>l.project.components[4].typeId='1n4007-do41'],
  ['RP ref',l=>l.project.components[4].ref='R2'],
  ['Q1 swapped PNP',l=>l.project.components[5].typeId='bd140-pnp'],
  ['Q1 id',l=>l.project.components[5].id='q2'],
  ['RL swapped',l=>l.project.components[6].typeId='motor-dc'],
  ['RL ref',l=>l.project.components[6].ref='R2'],
  ['V1 type',l=>l.project.components[7].typeId='meter-voltmeter'],
  ['V1 ref',l=>l.project.components[7].ref='M2'],
  ['red probe swapped',l=>l.project.components[8].typeId='test-probe-black'],
  ['black probe swapped',l=>l.project.components[9].typeId='test-probe-red'],
  ['G1 voltage changes',l=>l.project.components[0].dcVoltage=230],
  ['RB drops to 470ohm',l=>l.project.components[2].resistance=470],
  ['C1 capacitance 100uF',l=>l.project.components[3].capacitance=.0001],
  ['RP disappears 1M',l=>l.project.components[4].resistance=1000000],
  ['RL 100ohm',l=>l.project.components[6].resistance=100],
  ['wrong voltmeter setting',l=>l.project.components[7].meterPosition=0],
  ['probe red wrong target',l=>l.project.components[8].probeTarget={c:'q1',p:'B'}],
  ['probe black wrong target',l=>l.project.components[9].probeTarget={c:'g1',p:'P'}],
  ['projectId impersonated',l=>l.project.projectId='tutorial-session-source-electronic-switching-src-07'],
  ['project workspaceMode impersonated',l=>l.project.workspaceMode='breadboard'],
  ['lesson workspaceMode impersonated',l=>l.workspaceMode='breadboard'],
  ['red meter jack missing',l=>{l.project.wires=l.project.wires.filter(w=>pair(w)!=='v1/V>v1-red/PLUG')}],
  ['black meter jack missing',l=>{l.project.wires=l.project.wires.filter(w=>pair(w)!=='v1/COM>v1-black/PLUG')}],
  ['red meter wrong jack',l=>{l.project.wires[10].from.p='COM'}],
  ['black meter wrong jack',l=>{l.project.wires[11].from.p='V'}],
  ...routes.map((route,j)=>['wrong endpoint '+j,l=>{l.project.wires[j].to.p='WRONG'}]),
  ...routes.map((route,j)=>['wrong wire role '+j,l=>{l.project.wires[j].role='PE'}]),
  ['wrong G1 rail role',l=>l.project.wires[0].role='CONTROL'],
  ['wrong RL rail role',l=>l.project.wires[8].role='CONTROL'],
  ['wrong wire color',l=>l.project.wires[3].color='#e53935'],
  ['missing wire',l=>l.project.wires.pop()],
  ['extra wire',l=>l.project.wires.push(clone(l.project.wires[0]))],
  ['phantom junction',l=>l.project.junctions.push({id:'fake',x:1,y:1})],
  ['wrong guided connection',l=>l.steps[3].to.p='C'],
  ['wrong guided role',l=>l.steps[8].role='0V'],
  ['missing guided step',l=>l.steps.pop()],
  ['missing material',l=>l.materials.pop()],
  ['wrong C1 material',l=>l.materials[3].typeId='resistor'],
  ['wrong RP material',l=>l.materials[4].componentId='fake'],
  ['original steps shortened',l=>l.beginnerSteps.pop()],
  ['source RC step rewritten',l=>l.beginnerSteps[2]='Gerçek 230V direkt sür.'],
  ['source summary erased',l=>l.summary='Bir devre.'],
  ['source explanation erased',l=>l.explanation='Röle bobini gecikmeli çalışır.'],
  ['source goal altered',l=>l.learningGoal='Şebeke ile deney yap.'],
  ['forged irrelevant quiz',l=>l.quiz.question='NO ve NC her zaman aynı mıdır?'],
  ['unsafe physical safety',l=>l.safety='Gerçek ürün güvenli olarak onaylandı.'],
  ['forged noSubstitute',l=>l.pedagogyReview.noSubstitute=false],
  ['forged topology status',l=>l.pedagogyReview.titleTopologyStatus='PHYSICAL_VERIFIED'],
  ['forged title topology issue',l=>l.pedagogyReview.titleTopologyIssue='VERIFIED_ELSEWHERE'],
  ['forged native timing mode',l=>l.pedagogyReview.mq07RcTiming.mode='off'],
  ['forged timing step',l=>l.pedagogyReview.mq07RcTiming.stepMs=50],
  ['forged manufacturer RC time',l=>l.pedagogyReview.mq07RcTiming.manufacturerTimeAcceptance=true],
  ['forged physical',l=>l.pedagogyReview.physicalAcceptance=true],
  ['forged Windows',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['forged independent pedagogy',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['forged simulation',l=>l.pedagogyReview.simulationAcceptance=true],
  ['forged visual',l=>l.pedagogyReview.visualAcceptance=true],
  ['forged manufacturer',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['kind forged quiz',l=>l.kind='quiz'],
  ['referenceOnly forged',l=>l.project.referenceOnly=true],
  ['title forged',l=>l.title='Röle ile şebekede gecikme'],
  ['all source markers stripped and C1 id renamed',l=>{
   l.pedagogyReview.noSubstitute=false;delete l.pedagogyReview.mq07Batch;
   l.project.components[3].id='hijacked';
  }]
 ];
 assert.ok(corruptions.length>=75);
 for(let n=0;n<corruptions.length;n++){
  const L=fresh();corruptions[n][1](L.byId[id]);
  assert.throws(()=>apply(L),/SC129 (?:canonical|lesson identity mismatch)/,
   'negative '+n+' '+corruptions[n][0]);
 }
});

test('SC129 old NE555 outline remains untouched by authored RC source guard',()=>{
 const L=fresh(),old=require('../dist/tutorial-source-outline.js').byId[id];
 L.byId[id]=clone(old);const before=clone(old);apply(L);
 assert.deepEqual(clone(L.byId[id].project),before.project);
 assert.deepEqual(clone(L.byId[id].quiz),before.quiz);
 assert.deepEqual(clone(L.byId[id].steps),before.steps);
});

test('SC129 Native RC: source 1000uF delays ON, tenfold smaller C1 or missing cap bypasses delay, open base prevents ON',()=>{
 const intact=scenario();
 assert.equal(intact.at(0).on,false);assert.equal(intact.at(1250).on,false);
 assert.equal(intact.at(1500).on,true);assert.equal(intact.at(5750).on,false);
 assert.ok(intact.at(1500).vc>0.62&&intact.at(1500).vc<0.72);
 assert.ok(Math.abs(intact.at(1500).meter.value-intact.at(1500).vc)<0.1);
 const smaller=scenario((p,get)=>{get('c1').capacitance=.0001});
 assert.equal(smaller.at(250).on,true,'tenfold smaller C1 hastens virtual threshold');
 const noCap=scenario((p,get)=>{p.wires=p.wires.filter(w=>pair(w)!=='rb/2>c1/1')});
 assert.equal(noCap.at(250).on,true,'removing RC storage removes true on-delay');
 const openBase=scenario((p,get)=>{p.wires=p.wires.filter(w=>pair(w)!=='rb/2>q1/B')});
 assert.equal(openBase.at(1500).on,false);
 assert.ok(openBase.at(1500).vc>.62,'storage can charge while transistor base remains isolated');
 const openBleed=scenario((p,get)=>{p.wires=p.wires.filter(w=>pair(w)!=='rp/2>g1/M')});
 assert.equal(openBleed.at(5750).on,true,'open bleed path is a persistent energization risk');
 const brief=clone(source.byId[id].project),get=id=>brief.components.find(c=>c.id===id);
 for(let t=0;t<=5000;t+=250){
  get('s1').state=t>=250&&t<750;
  const r=Native.solve(brief,defs,{now:t});assert.ok(r.stable&&!r.blocked);
  assert.equal(Boolean(get('q1')._active),false,'500ms S1 press must remain below source virtual turn-on threshold at '+t);
 }
 assert.ok(get('c1')._capacitorVoltage<.25,'C1 must also discharge after short S1 release');
});

test('SC129 Native UNI-T: detached or invalid real probe contact must be OL, not fabricated 0.00 V during charged C1',()=>{
 for(const [label,mutate] of [
  ['red detached',(p,get)=>{get('v1-red').probeTarget=null}],
  ['black detached',(p,get)=>{get('v1-black').probeTarget=null}],
  ['red invalid terminal',(p,get)=>{get('v1-red').probeTarget={c:'c1',p:'WRONG'}}],
  ['red missing component',(p,get)=>{get('v1-red').probeTarget={c:'missing',p:'1'}}]
 ]){
  const r=scenario(mutate);
  assert.ok(r.at(1500).vc>.62,label+' actual capacitor was charged');
  assert.equal(r.at(1500).on,true,label+' meter must not alter Q1 switching');
  assert.equal(r.at(1500).meter.display,'OL',label+' detached tip must not read measured zero');
  assert.ok(r.at(1500).meter.warning?.length>0,label+' must explain no valid contact');
 }
});

test('SC129 Native RC: repeated solve with the same timestamp is idempotent for charged C1 and Q1 state',()=>{
 const p=clone(source.byId[id].project),get=id=>p.components.find(c=>c.id===id);
 get('s1').state=true;
 for(let t=0;t<=1500;t+=250){
  const r=Native.solve(p,defs,{now:t});assert.ok(r.stable&&!r.blocked);
 }
 const before={cap:get('c1')._capacitorVoltage,on:Boolean(get('q1')._active)};
 assert.ok(before.cap>.6&&before.on,'use a genuinely charged, conducting RC state');
 for(let duplicate=0;duplicate<10;duplicate++){
  const r=Native.solve(p,defs,{now:1500});assert.ok(r.stable&&!r.blocked);
  assert.ok(Math.abs(get('c1')._capacitorVoltage-before.cap)<1e-12,
   'same now repeated '+duplicate+' must not silently charge C1');
  assert.equal(Boolean(get('q1')._active),before.on,'Q1 cannot switch without elapsed virtual time');
 }
});

test('SC129 Native RC: 250/500/1000 ms solver cadence preserves the same 3s S1 pulse and release state',()=>{
 const traces=new Map();
 for(const cadence of [250,500,1000]){
  const p=clone(source.byId[id].project),get=id=>p.components.find(c=>c.id===id),values=new Map();
  for(let t=0;t<=7000;t+=cadence){
   get('s1').state=t<3000;
   const r=Native.solve(p,defs,{now:t});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);
   if([1000,2000,3000,4000,5000,6000,7000].includes(t))
    values.set(t,{cap:get('c1')._capacitorVoltage,on:Boolean(get('q1')._active)});
  }
  traces.set(cadence,values);
 }
 const reference=traces.get(250);
 for(const cadence of [500,1000])for(const t of [1000,2000,3000,4000,5000,6000,7000]){
  const expected=reference.get(t),actual=traces.get(cadence).get(t);
  assert.ok(Number.isFinite(actual.cap),cadence+'ms C1 must be finite at t='+t);
  assert.ok(Math.abs(actual.cap-expected.cap)<.08,
   cadence+'ms integrator lost source RC physics at t='+t+' ('+actual.cap+' vs '+expected.cap+' V)');
  assert.equal(actual.on,expected.on,cadence+'ms Q1 ON/OFF diverged at t='+t);
 }
});
