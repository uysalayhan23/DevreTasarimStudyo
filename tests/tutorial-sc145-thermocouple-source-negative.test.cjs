'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js'),Thermal=require('../dist/thermal.js');
const Lines=require('../dist/conductors.js'),Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog(),id='sensor-analog-apps-src-03';
const clone=x=>JSON.parse(JSON.stringify(x));
const part=(p,k)=>p.components.find(c=>c.id===k);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const authored=L.byId[id];
const parts=[['tc','thermocouple','TC1'],['ctl','temperature-controller','TIC1'],
 ['g1','supply-1p','G1'],['v1','unit-ut33d-plus','V1'],
 ['v1-red','test-probe-red','PRV1'],['v1-black','test-probe-black','PBV1']];
const routes=[['tc/+>ctl/9','SIGNAL','#43a047'],['tc/−>ctl/10','SIGNAL','#43a047'],
 ['g1/L>ctl/11','L1','#e53935'],['g1/N>ctl/12','N','#1e88e5'],
 ['v1/V>v1-red/PLUG','MEASURE','#e53935'],['v1/COM>v1-black/PLUG','MEASURE','#111827']];
const original=clone(authored.beginnerSteps);
const source=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(source.match(/const ids=(\[[^\n]+\]);/)[1]);
function fresh(){const l={byId:{...L.byId}};for(const k of ids)l.byId[k]=clone(L.byId[k]);return l;}
function guide(l){vm.runInNewContext(source,{window:{DTSTutorialLessons:l}});return l.byId[id];}
function run(p,t=100,now=1000){part(p,'tc').temperature=t;
 const result=Native.solve(p,defs,{now});
 return {result,ctl:part(p,'ctl')._controller,meter:part(p,'v1')._meter};}
function short(p,a,b){const [c,cp]=a.split('/'),[d,dp]=b.split('/');
 p.wires.push({id:'sc145-shunt-'+p.wires.length,from:{c,p:cp},to:{c:d,p:dp},role:'SIGNAL',color:'#43a047',points:[]});}

test('SC145 canonical K thermocouple has six real parts, pins, roles and terminal wires',()=>{
 const p=authored.project;
 assert.equal(authored.title,'Termokupl uygulaması');assert.equal(authored.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(authored.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.equal(part(p,'tc').thermocoupleType,'K');assert.equal(part(p,'tc').coldJunction,25);
 assert.deepEqual(clone(part(p,'ctl').instrumentSettings),
  {input:'K',supply:'UV',displayOnly:'on',set:150,filter:1});
 assert.equal(part(p,'v1').meterPosition,1);
 assert.deepEqual(clone(defs.thermocouple.pins.map(x=>x.id)),['+','−','+2','−2']);
});

test('SC145 Native virtual 25/100/200 Celsius: K-type millivolts differ from ET4420 PV',()=>{
 for(const t of [25,100,200]){const p=clone(authored.project),x=run(p,t);
  assert.equal(x.result.stable,true);assert.equal(x.ctl.error,'');
  assert.ok(Math.abs(x.ctl.pv-t)<.01);assert.equal(x.ctl.displayOnly,true);
  assert.equal(x.ctl.main,false);assert.equal(x.ctl.ssr,false);
  assert.equal(x.meter.mode,'DCV');assert.equal(x.meter.range,.2);
  assert.ok(Math.abs(x.meter.value*1000-Thermal.mv(t,25,'K'))<.0001);
 }
});

test('SC145 all six opens preserve truthful passive EMF, controller error or meter OL',()=>{
 for(const [route] of routes){const p=clone(authored.project);
  p.wires=p.wires.filter(w=>pair(w)!==route);
  const x=run(p);assert.equal(x.result.stable,true,route);
  if(route.startsWith('tc/'))assert.match(x.ctl.error,/termokupl|bağlantı/i,route);
  else if(route.startsWith('g1/'))assert.match(x.ctl.error,/besleme/i,route);
  else {assert.equal(x.ctl.error,'',route);assert.equal(x.meter.display,'OL',route);}
  const l=fresh();l.byId[id].project.wires=l.byId[id].project.wires.filter(w=>pair(w)!==route);
  assert.throws(()=>guide(l),/SC145|termokupl|canonical|review required/i,route);
 }
});

test('SC145 free-probe detached or invalid TIP is OL, but actual zero-mV junction is valid',()=>{
 for(const [red,black] of [[null,{c:'tc',p:'−'}],[{c:'tc',p:'+'},null],
  [null,null],[{c:'tc',p:'BAD'},{c:'tc',p:'−'}],
  [{w:'missing'},{c:'tc',p:'−'}]]){
  const p=clone(authored.project);part(p,'v1-red').probeTarget=red;
  part(p,'v1-black').probeTarget=black;
  const m=run(p).meter;assert.equal(m.value,null);assert.equal(m.display,'OL');
  assert.match(m.warning,/prob|temas|açık/i);
 }
 const p=clone(authored.project);let m=run(p,25).meter;
 assert.equal(m.value,0);assert.notEqual(m.display,'OL');
 part(p,'v1-red').probeTarget={c:'tc',p:'−'};
 m=run(p,100).meter;assert.equal(m.value,0);assert.notEqual(m.display,'OL');
});

test('SC145 temperature display follows same-now hot-junction edits without stale 25C PV',()=>{
 const p=clone(authored.project);
 for(const t of [25,100,200,25]){const x=run(p,t,1000);
  assert.equal(x.result.stable,true);assert.equal(x.ctl.error,'');
  assert.ok(Math.abs(x.ctl.pv-t)<.01,`PV stale at ${t}: ${x.ctl.pv}`);
  assert.ok(Math.abs(x.meter.value*1000-Thermal.mv(t,25,'K'))<.0001);
 }
});

test('SC145 editor keeps all six authored source lines and rejects TC-mains and TC-short shunts',()=>{
 const p=clone(authored.project),before=clone(p.wires.map(w=>[w.role,w.color]));
 for(const w of p.wires){const x=Lines.plan(p,defs,w.from,w.to,w.color,w.size,w.id);
  assert.equal(x.ok,true,pair(w));assert.equal(x.role,w.role,pair(w));
  assert.equal(x.color,w.color,pair(w));}
 assert.equal(Lines.synchronize(p,defs).length,0);
 assert.deepEqual(clone(p.wires.map(w=>[w.role,w.color])),before);
 const anchors=['tc/+','tc/−','g1/L','g1/N'];
 for(let i=0;i<anchors.length;i++)for(let j=i+1;j<anchors.length;j++){
  const [c,cp]=anchors[i].split('/'),[d,dp]=anchors[j].split('/');
  assert.equal(Lines.check(p,defs,{c,p:cp},{c:d,p:dp}).ok,false,
   'unsafe millivolt or mains bridge '+anchors[i]+'>'+anchors[j]);
 }
});

test('SC145 Native never reports good PV when thermocouple + and minus are shorted',()=>{
 const p=clone(authored.project);short(p,'tc/+','tc/−');const x=run(p);
 assert.equal(x.result.shortCircuit,true);
 assert.ok(x.ctl.error,'shorted thermocouple should have controller error');
 assert.equal(x.ctl.main,false);assert.equal(x.ctl.ssr,false);
});

test('SC145 Native rejects TC 9/10 bridged into the AC supply as a valid temperature',()=>{
 for(const [sensor,mains] of [['tc/+','g1/L'],['tc/−','g1/N'],
  ['ctl/9','ctl/11'],['ctl/10','ctl/12']]){
  const p=clone(authored.project);short(p,sensor,mains);
  const x=run(p);
  assert.ok(x.ctl.error,'TC–AC bridge must not leave a good 100°C PV: '+sensor+'>'+mains);
  assert.equal(x.ctl.main,false);assert.equal(x.ctl.ssr,false);
 }
});

test('SC145 reverse meter sign, reverse TC controller fault and STOP/clear are virtual-only',()=>{
 const p=clone(authored.project);const r=part(p,'v1-red'),b=part(p,'v1-black');
 r.probeTarget.p='−';b.probeTarget.p='+';
 assert.ok(run(p).meter.value<0);
 const rev=clone(authored.project);for(const w of rev.wires.filter(x=>x.from.c==='tc'))
  w.to.p=w.to.p==='9'?'10':'9';
 const x=run(rev);assert.ok(x.ctl.error);assert.equal(x.ctl.main,false);
 Native.clear(p);assert.equal(run(p,100,1000).meter.value<0,true);
});

test('SC145 source-exact pedagogy protects eight original steps and all six lab connections',()=>{
 const l=fresh(),before=clone(l.byId[id]),newLesson=guide(l);
 assert.deepEqual(clone(newLesson.project),before.project);
 assert.deepEqual(clone(newLesson.steps),before.steps);
 assert.deepEqual(clone(newLesson.materials),before.materials);
 assert.deepEqual(clone(newLesson.beginnerSteps.slice(0,8)),original);
 assert.ok(newLesson.beginnerSteps.length>=16);
 for(const [route] of routes)assert.ok(newLesson.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(newLesson.practiceGuide.fullyRich,true);
 assert.match(newLesson.quiz.question,/termokupl|K tipi|TC|ET4420/i);
 assert.match(newLesson.quiz.why,/mV|soğuk|°C|kompanzasyon/i);
 for(const k of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','nativeDynamicAcceptance'])
  assert.notEqual(newLesson.pedagogyReview[k],true,k);
});

test('SC145 forged materials, sources, routes, quiz and acceptance cannot inherit verified guidance',()=>{
 const mutations=[
  l=>part(l.project,'tc').thermocoupleType='J',
  l=>part(l.project,'tc').coldJunction=0,
  l=>part(l.project,'ctl').instrumentSettings.input='PT100',
  l=>part(l.project,'ctl').instrumentSettings.displayOnly='off',
  l=>part(l.project,'v1').meterPosition=5,
  ...parts.flatMap(([k])=>[l=>part(l.project,k).typeId='forged',l=>part(l.project,k).ref='BAD']),
  ...routes.flatMap((_,j)=>[l=>l.project.wires[j].from.p='BAD',
   l=>l.project.wires[j].to.p='BAD',l=>l.project.wires[j].role='FAKE',
   l=>l.project.wires[j].color='#123456']),
  l=>l.steps.pop(),l=>l.materials.pop(),l=>l.beginnerSteps[0]='forged',
  l=>l.quiz.question='Unrelated relay question',l=>l.safety='physical safety PASS',
  ...['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
   'manufacturerCalibrationVerified','simulationAcceptance','nativeDynamicAcceptance',
   'manufacturerGeometryAccepted','physicalSafetyAccepted'].map(k=>l=>l.pedagogyReview[k]=true)
 ];
 for(let i=0;i<mutations.length;i++){
  const l=fresh();mutations[i](l.byId[id]);
  assert.throws(()=>guide(l),/SC145|termokupl|canonical|review required/i,'forgery '+i);
 }
});

test('SC145 editable SaveAs/parse and same-ID outline donor remain separate, SC144 intact',()=>{
 const p=Projects.parse(JSON.stringify(Projects.editableCopy(authored.project)));
 assert.notEqual(p.projectId,authored.project.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.wires.length,6);assert.equal(run(p,100).ctl.error,'');
 assert.equal(Lines.check(p,defs,{c:'tc',p:'+'},{c:'g1',p:'L'}).ok,false,
  'SC145 SaveAs must retain the original TC versus mains short-circuit refusal');
 const donor=L.byId['sensor-analog-apps-outline-029'];assert.ok(donor);
 assert.notEqual(donor.project.projectId,authored.project.projectId);
 assert.equal(donor.pedagogyReview.sourceReusedFrom,id);
 assert.equal(L.byId['sensor-analog-apps-src-02'].project.wires.length,19);
});
