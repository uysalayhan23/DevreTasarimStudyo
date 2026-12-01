'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js'),Projects=require('../dist/project-store.js');
const Lines=require('../dist/conductors.js');
const L=QA.curriculum(),defs=QA.catalog(),id='sensor-analog-apps-src-02';
const clone=x=>JSON.parse(JSON.stringify(x));
const part=(p,k)=>p.components.find(c=>c.id===k);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const authored=L.byId[id];
const parts=clone(authored.project.components.map(c=>[c.id,c.typeId,c.ref]));
const routes=clone(authored.project.wires.map(w=>[pair(w),w.role,w.color]));
routes[17]=['h1/X2>q1/D','LOAD','#8b5cf6'];
const originals=clone(authored.beginnerSteps);
const guideSource=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guideSource.match(/const ids=(\[[^\n]+\]);/)[1]);
function fresh(){const x={byId:{...L.byId}};for(const k of ids)x.byId[k]=clone(L.byId[k]);return x;}
function guide(x){vm.runInNewContext(guideSource,{window:{DTSTutorialLessons:x}});return x.byId[id];}
function sample(p,temp=65,now=1000){part(p,'s1').temperature=temp;
 const r=Native.solve(p,defs,{now});return {r,p,h:part(p,'h1'),q:part(p,'q1'),u:part(p,'u1'),meter:part(p,'v1')._meter};}
function shunt(p,a,b){const [c,cp]=a.split('/'),[d,dp]=b.split('/');
 p.wires.push({id:'sc144-short-'+p.wires.length,from:{c,p:cp},to:{c:d,p:dp},role:'SIGNAL',color:'#43a047',points:[]});}

test('SC144 authored PTC comparator has 13 parts and exact nineteen roles, polarities, colors and switched LOAD',()=>{
 const l=authored,p=l.project;
 assert.equal(l.title,'PTC ile sıcaklıkta çalışan devre');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.equal(p.components.length,13);assert.equal(p.wires.length,19);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(routes.map(x=>x[0]),['g1/P>s1/1','s1/2>r1/1','r1/2>g1/M','s1/2>u1/2',
  'g1/P>r2/1','r2/2>r3/1','r3/2>g1/M','r2/2>u1/3','g1/P>u1/8','g1/M>u1/4',
  'v1/V>v1-red/PLUG','v1/COM>v1-black/PLUG','u1/1>rg/1','rg/2>rp/1','rg/2>q1/G',
  'rp/2>g1/M','g1/P>h1/X1','h1/X2>q1/D','q1/S>g1/M']);
 assert.equal(part(p,'g1').dcVoltage,24);assert.equal(part(p,'r1').resistance,2000);
 for(const k of ['r2','r3','rg','rp'])assert.equal(part(p,k).resistance,10000);
 assert.equal(part(p,'h1').resistance,240);assert.equal(part(p,'q1').mq07PtcThermalSwitch,true);
 assert.equal(p.colorRoles['#8b5cf6'],'LOAD');
 assert.deepEqual(clone(defs['irf540n-mosfet'].pins.map(x=>x.id)),['G','D','S']);
});

test('SC144 35→65→35 Celsius Native 12V reference, PTC exponential, comparator and 100mA load',()=>{
 const p=clone(authored.project);
 for(const [t,on,ptc,vin] of [[35,false,1284,14.62],[65,true,2718,10.17],[65,true,2718,10.17],[35,false,1284,14.62]]){
  const x=sample(p,t,1000);assert.equal(x.r.stable,true);assert.equal(!!x.h._active,on,t);
  assert.equal(!!x.q._active,on,t);
  const resistance=1000*Math.exp(.025*(t-25)),voltage=24*2000/(resistance+2000);
  assert.ok(Math.abs(resistance-ptc)<2);assert.ok(Math.abs(voltage-vin)<.05);
  assert.ok(on?x.u._opampChannels['1'].output>20:x.u._opampChannels['1'].output<1);
  if(on){assert.ok(x.h._currentValue>.09&&x.h._currentValue<.11);assert.ok(x.q._mq07PtcGateV>8);}
 }
 Native.clear(p);assert.equal(sample(p,65,500).h._active,true);
});

test('SC144 every one of nineteen opens remains a modeled experiment, not a canonical verified wire',()=>{
 for(const [route] of routes){const p=clone(authored.project);
  p.wires=p.wires.filter(w=>pair(w)!==route);
  const x=sample(p);assert.equal(x.r.stable,true,'native floating input REVIEW not safety PASS: '+route);
  if(['v1/V>v1-red/PLUG','v1/COM>v1-black/PLUG'].includes(route))assert.equal(x.h._active,true);
  const y=fresh();y.byId[id].project.wires=y.byId[id].project.wires.filter(w=>pair(w)!==route);
  assert.throws(()=>guide(y),/SC144|PTC|canonical|review required/i,route);
 }
});

test('SC144 detached virtual probes yield OL; real same-node 0V is not suppressed',()=>{
 const disconnected=[[null,{c:'g1',p:'M'}],[{c:'u1',p:'1'},null],[null,null],
  [{c:'u1',p:'BAD'},{c:'g1',p:'M'}],[{w:'bad-wire'},{c:'g1',p:'M'}]];
 for(const [red,black] of disconnected){const p=clone(authored.project);
  part(p,'v1-red').probeTarget=red;part(p,'v1-black').probeTarget=black;
  const m=sample(p).meter;assert.equal(m.value,null);assert.equal(m.display,'OL');assert.match(m.warning,/prob|temas|açık/i);
 }
 const p=clone(authored.project);part(p,'v1-red').probeTarget={c:'g1',p:'M'};
 const m=sample(p).meter;assert.equal(m.value,0);assert.notEqual(m.display,'OL');
});

test('SC144 all nineteen editor source colors and roles survive plan and synchronize',()=>{
 const p=clone(authored.project),before=clone(p.wires.map(w=>[w.role,w.color]));
 for(const w of p.wires){const x=Lines.plan(p,defs,w.from,w.to,w.color,w.size,w.id);
  assert.equal(x.ok,true,pair(w));assert.equal(x.role,w.role,pair(w));assert.equal(x.color,w.color,pair(w));
 }
 assert.equal(Lines.synchronize(p,defs).length,0);
 assert.deepEqual(clone(p.wires.map(w=>[w.role,w.color])),before);
});

test('SC144 editor rejects all 21 cross-net shunts including sensor, opamp, MOSFET and load bypass',()=>{
 const anchors=['g1/P','g1/M','s1/2','r2/2','u1/1','rg/2','h1/X2'];
 for(let i=0;i<anchors.length;i++)for(let j=i+1;j<anchors.length;j++){
  const p=clone(authored.project),[c,cp]=anchors[i].split('/'),[d,dp]=anchors[j].split('/');
  const check=Lines.check(p,defs,{c,p:cp},{c:d,p:dp});
  assert.equal(check.ok,false,'unsafe shunt '+anchors[i]+'>'+anchors[j]);
 }
});

test('SC144 native bypass remains a diagnostic warning, while the editor refuses that unsafe wiring',()=>{
 const p=clone(authored.project);shunt(p,'g1/P','q1/G');
 assert.equal(sample(p,35).h._active,true,'unmodeled gate bypass can energize the virtual load');
 const a=clone(authored.project);
 assert.equal(Lines.check(a,defs,{c:'g1',p:'P'},{c:'q1',p:'G'}).ok,false);
});

test('SC144 real junction split retains electrical output and is not a false editor conflict',()=>{
 const p=clone(authored.project),w=p.wires.find(w=>pair(w)==='h1/X2>q1/D');
 p.junctions.push({id:'sc144-j',x:1120,y:220});
 p.wires=p.wires.filter(x=>x!==w);
 const one={...w,id:w.id+'a',to:{j:'sc144-j'}},two={...w,id:w.id+'b',from:{j:'sc144-j'}};
 p.wires.push(one,two);
 assert.equal(sample(p,65).h._active,true);
 assert.equal(Lines.plan(p,defs,one.from,one.to,one.color,one.size,one.id).ok,true);
 assert.equal(Lines.plan(p,defs,two.from,two.to,two.color,two.size,two.id).ok,true);
 assert.equal(Lines.synchronize(p,defs).length,0);
});

test('SC144 exact-source pedagogy keeps 8 authored steps and teaches all 19 terminals and PTC quiz',()=>{
 const x=fresh(),old=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),old.project);assert.deepEqual(clone(l.steps),old.steps);
 assert.deepEqual(clone(l.materials),old.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,8)),originals);
 assert.ok(l.beginnerSteps.length>=20);
 for(const term of ['PTC','LM358','IRF540N','35','65','12 V','IN−','IN+','RG','RP','H1','100 mA','OL','kaydet'])
  assert.ok(l.beginnerSteps.join(' ').toLowerCase().includes(term.toLowerCase()),term);
 for(const [route] of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.match(l.quiz.question,/PTC|LM358|MOSFET|sıcaklık/i);
 assert.match(l.quiz.why,/PTC|bölücü|12 V|gate|karşılaştır/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 for(const flag of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance','nativeDynamicAcceptance'])
  assert.equal(l.pedagogyReview[flag],false,flag);
});

test('SC144 every part and every route mutation, false acceptance, unsafe quiz must fail closed',()=>{
 const mutations=[
  l=>part(l.project,'s1').typeId='sensor-ntc',
  l=>part(l.project,'s1').r25=10000,
  l=>part(l.project,'s1').betaPerC=.05,
  l=>l.pedagogyReview.ptcThermalSwitch.ptcR25Ohm=10000,
  l=>l.pedagogyReview.ptcThermalSwitch.betaPerC=.05,
  l=>l.pedagogyReview.ptcThermalSwitch.r1Ohm=10000,
  l=>l.pedagogyReview.ptcThermalSwitch.gateDividerOhm[0]=0,
  l=>l.pedagogyReview.ptcThermalSwitch.loadOhm=120,
  l=>l.pedagogyReview.ptcThermalSwitch.nominalThresholdC=25,
  l=>part(l.project,'g1').dcVoltage=230,
  l=>part(l.project,'r1').resistance=1000,
  ...['r2','r3','rg','rp'].map(k=>l=>part(l.project,k).resistance=0),
  l=>part(l.project,'h1').resistance=24,
  l=>part(l.project,'q1').mq07PtcThermalSwitch=false,
  l=>l.project.projectId='fake-project',
  l=>l.project.workspaceMode='panel',
  l=>l.project.junctions.push({id:'fake',x:5,y:5}),
  ...parts.flatMap(([k])=>[l=>part(l.project,k).typeId='forged-part',l=>part(l.project,k).ref='FAKE']),
  ...routes.flatMap((_,j)=>[l=>l.project.wires[j].from.p='FAKE',
   l=>l.project.wires[j].to.p='FAKE',l=>l.project.wires[j].role='WRONG',
   l=>l.project.wires[j].color='#123456']),
  l=>l.steps.pop(),l=>l.materials.pop(),l=>l.beginnerSteps[0]='forged',
  l=>l.quiz.question='Genel röle sorusu',l=>l.safety='Fiziksel güvenlik kesin.',
  l=>l.pedagogyReview.componentIds=[],
  ...['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
   'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance',
   'nativeDynamicAcceptance','manufacturerGeometryAccepted','physicalSafetyAccepted'].map(k=>l=>l.pedagogyReview[k]=true)
 ];
 for(let n=0;n<mutations.length;n++){
  const x=fresh();mutations[n](x.byId[id]);
  assert.throws(()=>guide(x),/SC144|PTC|canonical|review required/i,'mutant '+n+' was incorrectly accepted');
 }
});

test('SC144 SaveAs parse, same-now clear, neighboring NTC and separate PTC outline are preserved',()=>{
 const p=Projects.parse(JSON.stringify(Projects.editableCopy(authored.project)));
 assert.notEqual(p.projectId,authored.project.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.wires.length,19);assert.equal(sample(p,65).h._active,true);
 assert.equal(sample(p,35).h._active,false);Native.clear(p);assert.equal(sample(p,65,500).h._active,true);
 assert.equal(L.byId['sensor-analog-apps-src-01'].project.components.length,13);
 const donor=L.byId['sensor-analog-apps-outline-032'];assert.ok(donor);
 assert.notEqual(donor.project.projectId,authored.project.projectId);
 assert.notDeepEqual(clone(donor.project.components.map(c=>c.id)),clone(authored.project.components.map(c=>c.id)));
});
