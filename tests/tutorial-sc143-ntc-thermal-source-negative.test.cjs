'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js'),Projects=require('../dist/project-store.js');
const Lines=require('../dist/conductors.js');
const L=QA.curriculum(),defs=QA.catalog(),id='sensor-analog-apps-src-01';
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
function sample(p,temp=35,now=1000){part(p,'s1').temperature=temp;
 const r=Native.solve(p,defs,{now});return {r,p,h:part(p,'h1'),q:part(p,'q1'),u:part(p,'u1'),meter:part(p,'v1')._meter};}
const probe=(p,k,target)=>{part(p,k).probeTarget=target;};
function shunt(p,a,b){const [c,cp]=a.split('/'),[d,dp]=b.split('/');
 p.wires.push({id:'sc143-short-'+p.wires.length,from:{c,p:cp},to:{c:d,p:dp},role:'SIGNAL',color:'#43a047',points:[]});}

test('SC143 real thirteen-part nineteen-wire source, switched drain is LOAD not a permanent supply rail',()=>{
 const l=authored,p=l.project;
 assert.equal(l.title,'NTC ile sıcaklıkta çalışan devre');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.equal(p.components.length,13);assert.equal(p.wires.length,19);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.equal(part(p,'g1').dcVoltage,24);assert.equal(part(p,'r1').resistance,10000);
 for(const name of ['r2','r3','rg','rp'])assert.equal(part(p,name).resistance,10000);
 assert.equal(part(p,'h1').resistance,240);
 assert.equal(part(p,'q1').mq07NtcThermalSwitch,true);
 assert.deepEqual(clone(defs['lm358p-dip8'].pins.map(x=>x.id)).filter(x=>['1','2','3','4','8'].includes(x)).sort(),['1','2','3','4','8']);
 assert.deepEqual(clone(defs['irf540n-mosfet'].pins.map(x=>x.id)),['G','D','S']);
 assert.equal(p.colorRoles['#8b5cf6'],'LOAD');
});

test('SC143 15/25/35/15 Celsius Native comparator, gate and 100mA load transition is stable at same now',()=>{
 const p=clone(authored.project);
 for(const [t,on] of [[15,false],[25,false],[35,true],[35,true],[15,false]]){
  const x=sample(p,t,1000);assert.equal(x.r.stable,true);assert.equal(!!x.h._active,on,t);
  assert.equal(!!x.q._active,on,t);
  assert.ok(on?x.u._opampChannels['1'].output>20:x.u._opampChannels['1'].output<1);
  if(on){assert.ok(x.h._currentValue>.09&&x.h._currentValue<.11);assert.ok(x.q._mq07NtcGateV>8&&x.q._mq07NtcGateV<15);}
 }
 Native.clear(p);assert.equal(sample(p,35,500).h._active,true);
});

test('SC143 19 individual opens retain correct external outcomes while canonical teaching acceptance rejects missing wires',()=>{
 const controls=['s1/2>r1/1','r1/2>g1/M','g1/P>r2/1','r2/2>u1/2',
  'rg/2>rp/1','rp/2>g1/M'];
 for(const [route] of routes){const p=clone(authored.project);
  p.wires=p.wires.filter(w=>pair(w)!==route);
  const x=sample(p);
  if(['v1/V>v1-red/PLUG','v1/COM>v1-black/PLUG'].includes(route))
   assert.equal(x.h._active,true,'unplugging a meter may not disconnect the power circuit');
  else if(controls.includes(route))
   assert.equal(x.r.stable,true,'floating comparator/gate is an explicitly REVIEW virtual limitation: '+route);
  else assert.equal(x.h._active,false,'mandatory power/control lead '+route);
 }
});

test('SC143 free virtual probes show OL for detached/invalid contacts while genuine 0V is measurable',()=>{
 const good=clone(authored.project),x=sample(good);assert.ok(x.meter?.value>20);
 for(const [red,black] of [[null,{c:'g1',p:'M'}],[{c:'u1',p:'1'},null],[null,null],
   [{c:'u1',p:'NOT_A_PIN'},{c:'g1',p:'M'}],[{w:'no-such-wire'},{c:'g1',p:'M'}]]){
  const p=clone(authored.project);probe(p,'v1-red',red);probe(p,'v1-black',black);
  const m=sample(p).meter;assert.equal(m.value,null,JSON.stringify([red,black]));
  assert.equal(m.display,'OL');assert.match(m.warning,/prob|temas|açık/i);
 }
 const zero=clone(authored.project);probe(zero,'v1-red',{c:'g1',p:'M'});
 const z=sample(zero).meter;assert.equal(z.value,0);assert.notEqual(z.display,'OL');
 const wire=clone(authored.project);probe(wire,'v1-red',{w:wire.wires.find(w=>pair(w)==='u1/1>rg/1').id});
 assert.ok(sample(wire).meter.value>20);
});

test('SC143 editor preserves all nineteen source terminal roles/colors and never silently turns brown 24V into red',()=>{
 const p=clone(authored.project),before=clone(p.wires.map(w=>[w.role,w.color]));
 for(const w of p.wires){const plan=Lines.plan(p,defs,w.from,w.to,w.color,w.size,w.id);
  assert.equal(plan.ok,true,pair(w));assert.equal(plan.role,w.role,pair(w));
  assert.equal(plan.color,w.color,pair(w));
 }
 assert.equal(Lines.synchronize(p,defs).length,0);
 assert.deepEqual(clone(p.wires.map(w=>[w.role,w.color])),before);
});

test('SC143 editor rejects 21 distinct wire-only NTC, opamp, MOSFET and return shunts',()=>{
 const anchors=['g1/P','g1/M','s1/2','r2/2','u1/1','rg/2','h1/X2'];
 for(let i=0;i<anchors.length;i++)for(let j=i+1;j<anchors.length;j++){
  const p=clone(authored.project),[c,cp]=anchors[i].split('/'),[d,dp]=anchors[j].split('/');
  const checked=Lines.check(p,defs,{c,p:cp},{c:d,p:dp});
  assert.equal(checked.ok,false,'unsafe short '+anchors[i]+'>'+anchors[j]);
 }
});

test('SC143 pedagogical guard preserves eight original beginner steps and gives all nineteen physical pins practice',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);
 assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,8)),originals);
 assert.ok(l.beginnerSteps.length>=20);
 for(const marker of ['NTC','LM358','IRF540N','15','25','35','12 V','RG','RP','H1','100 mA','0 V','OL','kaydet'])
  assert.ok(l.beginnerSteps.join(' ').toLowerCase().includes(marker.toLowerCase()),marker);
 for(const [route] of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.match(l.quiz.question,/NTC|LM358|MOSFET|sıcaklık/i);
 assert.match(l.quiz.why,/NTC|bölücü|12 V|gate|karşılaştır/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 for(const flag of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance','nativeDynamicAcceptance'])
  assert.equal(l.pedagogyReview[flag],false,flag);
});

test('SC143 final layer rejects source, pin, role, quiz, component, safety and forged physical acceptance mutants',()=>{
 const mutations=[
  l=>part(l.project,'g1').dcVoltage=230,
  l=>part(l.project,'s1').typeId='sensor-ptc',
  l=>part(l.project,'r1').resistance=100,
  l=>part(l.project,'rg').resistance=0,
  l=>part(l.project,'rp').resistance=0,
  l=>part(l.project,'h1').resistance=24,
  l=>part(l.project,'q1').mq07NtcThermalSwitch=false,
  l=>l.project.projectId='forged-id',
  l=>l.project.wires.pop(),
  l=>l.project.wires[0].role='L1',
  l=>l.project.wires[0].color='#e53935',
  l=>l.project.wires[3].to.p='2',
  l=>l.steps.pop(),
  l=>l.materials.pop(),
  l=>l.beginnerSteps[0]='replaced',
  l=>l.quiz.question='Genel röle sorusu',
  l=>l.safety='Doğrudan gerçek devrede güvenli.',
  l=>l.pedagogyReview.componentIds=[],
  ...['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
   'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance',
   'nativeDynamicAcceptance','manufacturerGeometryAccepted'].map(k=>l=>l.pedagogyReview[k]=true)
 ];
 for(let n=0;n<mutations.length;n++){
  const x=fresh();mutations[n](x.byId[id]);
  assert.throws(()=>guide(x),/SC143|NTC|canonical|review required/i,'mutation '+n+' must fail closed');
 }
});

test('SC143 SaveAs/parse, lesson identity, old conceptual outline and two 13/19 donors stay separate',()=>{
 const p=Projects.parse(JSON.stringify(Projects.editableCopy(authored.project)));
 assert.notEqual(p.projectId,authored.project.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.wires.length,19);assert.equal(sample(p,35).h._active,true);
 assert.match(fs.readFileSync(path.join(__dirname,'../dist/tutorial-source-outline.js'),'utf8'),/'sensor-analog-apps'/);
 for(const donor of ['sensor-analog-apps-outline-031','sensor-analog-apps-outline-085']){
  const l=L.byId[donor];assert.equal(l.project.components.length,13);assert.equal(l.project.wires.length,19);
  assert.equal(l.pedagogyReview.sourceReusedFrom,id);
 }
});
