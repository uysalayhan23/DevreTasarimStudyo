'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog(),id='electronic-switching-src-16';
const clone=x=>JSON.parse(JSON.stringify(x));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const parts=[['g1','arduino-bench-supply','G1'],['sg','push-no','SG'],
 ['rg','resistor','RG'],['sp','push-nc','SP'],['q1','bta16-600b-triac','Q1'],
 ['h1','standard-light','H1']];
const routes=[['g1/P>sg/13','DC+','#8b5a2b'],
 ['sg/14>rg/1','SIGNAL','#8b5cf6'],['rg/2>q1/G','SIGNAL','#8b5cf6'],
 ['g1/P>sp/21','DC+','#8b5a2b'],['sp/22>h1/X1','CONTROL','#808080'],
 ['h1/X2>q1/MT2','LOAD','#8b5cf6'],['q1/MT1>g1/M','0V','#111827']];
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const part=(p,key)=>p.components.find(c=>c.id===key);
const fresh=()=>{const x={byId:{...L.byId}};for(const key of ids)x.byId[key]=clone(L.byId[key]);return x;};
function guide(x){vm.runInNewContext(guidance,{window:{DTSTutorialLessons:x}});return x.byId[id];}
function solve(p,sg=false,sp=false,now=250){part(p,'sg').state=sg;part(p,'sp').state=sp;
 return Native.solveSc16DcCycle(p,defs,{now});}
function short(p,a,b){const [c,pin]=a.split('/'),[d,dpin]=b.split('/');
 p.wires.push({id:'injected-'+p.wires.length,from:{c,p:pin},to:{c:d,p:dpin},role:'CONTROL',color:'#808080',points:[]});}

test('SC139 real authored 6-part 7-lead low-voltage DC TRIAC has exact roles and pins',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.title,'Triyakın DC’de çalışması');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');assert.equal(p.colorRoles['#8b5cf6'],'SIGNAL');
 assert.equal(p.colorRoles['#808080'],'CONTROL');assert.equal(p.colorRoles['#111827'],'0V');
 assert.equal(part(p,'g1').dcVoltage,12);assert.equal(part(p,'rg').resistance,1000);
 assert.equal(part(p,'h1').resistance,120);assert.equal(part(p,'sg').state,false);
 assert.equal(part(p,'sp').state,false);assert.equal(part(p,'q1').mq07DcTriacLesson,true);
 assert.equal(part(p,'q1').mq07VirtualHoldingCurrentA,.03);
 assert.deepEqual(clone(defs['bta16-600b-triac'].pins.map(x=>x.id)),['MT1','MT2','G']);
});

test('SC139 Native DC latch: SG pulse, release, NC STOP release without START',()=>{
 const p=clone(L.byId[id].project),trace=[[false,false,false],[true,false,true],
  [false,false,true],[false,true,false],[false,false,false],[true,false,true]];
 for(let i=0;i<trace.length;i++){const [sg,sp,expected]=trace[i],r=solve(p,sg,sp,250*i);
  assert.equal(r.verified,true,'canonical '+i);assert.equal(r.latched,expected,'latch '+i);
  assert.equal(r.currentA,expected?.1:0,'current '+i);
  assert.equal(!!part(p,'h1')._active,expected,'lamp '+i);
 }
 assert.equal(solve(p,false,false,1250).gateV,0,'released SG has no gate voltage');
});

test('SC139 held SG retriggers when SP NC STOP released; no event invented at same now',()=>{
 const p=clone(L.byId[id].project);
 assert.equal(solve(p,true,false,0).latched,true);
 assert.equal(solve(p,true,true,0).latched,false);
 assert.equal(solve(p,true,false,0).latched,true,'held gate is a new command after STOP');
 assert.equal(solve(p,false,false,0).latched,true);
 const q=clone(L.byId[id].project);assert.equal(solve(q,false,false,0).latched,false);
 assert.equal(solve(q,false,false,0).latched,false);
});

test('SC139 seven cold opens, gate versus load interruption and virtual 30mA threshold',()=>{
 for(const [route] of routes){const p=clone(L.byId[id].project);
  p.wires=p.wires.filter(w=>pair(w)!==route);
  assert.equal(solve(p,true,false).latched,false,'open '+route);
 }
 const gate=clone(L.byId[id].project);solve(gate,true,false,0);
 gate.wires=gate.wires.filter(w=>pair(w)!=='rg/2>q1/G');
 assert.equal(solve(gate,false,false,250).latched,true,'gate open after latch is not STOP');
 const power=clone(L.byId[id].project);solve(power,true,false,0);
 power.wires=power.wires.filter(w=>pair(w)!=='sp/22>h1/X1');
 assert.equal(solve(power,false,false,250).latched,false);
 for(const [ohms,expected] of [[399,true],[400,true],[401,false],[1000,false]]){
  const p=clone(L.byId[id].project);part(p,'h1').resistance=ohms;
  assert.equal(solve(p,true,false).latched,expected,'30mA threshold '+ohms);
 }
});

test('SC139 Native fail-closed rejects STOP, gate, RG, MT and supply bypasses',()=>{
 for(const [a,b] of [['sp/21','sp/22'],['sg/13','sg/14'],['rg/1','rg/2'],
  ['q1/G','q1/MT1'],['g1/P','h1/X1'],['g1/P','rg/1'],
  ['q1/MT1','q1/MT2'],['h1/X1','h1/X2'],['q1/G','q1/MT2']]){
  const p=clone(L.byId[id].project);short(p,a,b);const r=solve(p,true,false);
  assert.equal(r.verified,false,a+'>'+b+' must not be a verified NC/NO-protected circuit');
  assert.equal(r.latched,false,a+'>'+b+' must not be accepted as a live modeled load');
 }
});

test('SC139 STOP/clear and SaveAs/parse never persist a live latch',()=>{
 const p=clone(L.byId[id].project);solve(p,true,false,0);
 assert.equal(part(p,'q1')._triacLatched,true);
 const saved=Projects.parse(JSON.stringify(Projects.editableCopy(p)));
 assert.notEqual(saved.projectId,p.projectId);
 assert.equal(saved.tutorialLesson.id,id);assert.equal(saved.wires.length,7);
 assert.notEqual(part(saved,'q1')._triacLatched,true);
 assert.equal(solve(saved,false,false,250).latched,false);
 Native.clear(p);assert.equal(part(p,'q1')._triacLatched,undefined);
 assert.equal(solve(p,false,false,250).latched,false);
});

test('SC139 rich beginner/practice seven leads and DC-versus-AC TRIAC exam',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=12);
 for(const word of ['SG','SP','NC','21/22','MT1','MT2','BTA16','30 mA','STOP','AC'])
  assert.ok(l.beginnerSteps.join(' ').includes(word),'beginner '+word);
 for(const [route] of routes)
  assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.match(l.quiz.question,/triyak|BTA16|DC|STOP/i);
 assert.match(l.quiz.why,/SG|SP|tutma|MT1|DC/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 for(const flag of ['physicalAcceptance','manufacturerCalibrationVerified','windowsVisualAcceptance',
  'independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance','nativeDynamicAcceptance',
  'physicalSafetyAccepted','manufacturerGeometryAccepted'])
  assert.equal(l.pedagogyReview[flag],false,flag);
 assert.equal(l.pedagogyReview.virtualDcBehavior.acBidirectionalVerified,false);
 assert.equal(l.pedagogyReview.virtualDcBehavior.manufacturerCalibrated,false);
});

test('SC139 final authored guard rejects forged source, topology, pedagogy and acceptance',()=>{
 const bad=[
  ['12 V altered',l=>part(l.project,'g1').dcVoltage=24],
  ['SG type',l=>part(l.project,'sg').typeId='push-nc'],
  ['SG pressed',l=>part(l.project,'sg').state=true],
  ['SP type',l=>part(l.project,'sp').typeId='push-no'],
  ['SP pressed',l=>part(l.project,'sp').state=true],
  ['RG ohms',l=>part(l.project,'rg').resistance=0],
  ['H1 ohms',l=>part(l.project,'h1').resistance=100],
  ['holding forged',l=>part(l.project,'q1').mq07VirtualHoldingCurrentA=.01],
  ['marker forged',l=>part(l.project,'q1').mq07DcTriacLesson=false],
  ['project ID',l=>l.project.projectId='forged'],
  ['lesson ID',l=>l.project.tutorialLesson.id='forged'],
  ['workspace',l=>l.project.workspaceMode='other'],
  ['wire removed',l=>l.project.wires.pop()],
  ['STOP bypass',l=>short(l.project,'sp/21','sp/22')],
  ['SG bypass',l=>short(l.project,'sg/13','sg/14')],
  ['MT bypass',l=>short(l.project,'q1/MT1','q1/MT2')],
  ['material removed',l=>l.materials.pop()],
  ['step endpoint',l=>l.steps[4].to.p='BAD'],
  ['beginner changed',l=>l.beginnerSteps.pop()],
  ['quiz answer',l=>l.quiz.answer=2],
  ['safety forged',l=>l.safety='Fiziksel güvenlik kabul edildi'],
  ['review forged',l=>l.pedagogyReview.titleTopologyStatus='PASS'],
  ['manufacturer',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['windows',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['independent',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['simulation',l=>l.pedagogyReview.simulationAcceptance=true],
  ['physical',l=>l.pedagogyReview.physicalAcceptance=true],
  ['ac forged',l=>l.pedagogyReview.virtualDcBehavior.acBidirectionalVerified=true],
  ['holding claim',l=>l.pedagogyReview.virtualDcBehavior.manufacturerCalibrated=true],
  ['all markers spoofed',l=>{l.project.projectId='forged';part(l.project,'q1').typeId='resistor';l.pedagogyReview.titleTopologyStatus='ACCEPTED';}],
  ...parts.flatMap(([key])=>[
   ['part ref '+key,l=>part(l.project,key).ref='FAKE'],
   ['part type '+key,l=>part(l.project,key).typeId=part(l.project,key).typeId==='resistor'?'push-no':'resistor']]),
  ...routes.flatMap((_,j)=>[
   ['pin '+j,l=>l.project.wires[j].to.p='BAD'],
   ['role '+j,l=>l.project.wires[j].role='L1'],
   ['color '+j,l=>l.project.wires[j].color='#abcdef']])
 ];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [label,mutate] of bad){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC139 canonical|review required/,label+' incorrectly passed');
 }
 const old=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(old),'same-ID original conceptual outline must remain separate');
});

test('SC139 distinct SC137 SCR, SC138 isolated AC SCR, SC140 isolated bipolar AC TRIAC and SC331',()=>{
 const concept=require('../dist/tutorial-source-outline.js').byId[id];
 assert.equal(concept.kind,'quiz');assert.equal(concept.project.components.length,3);
 assert.equal(concept.project.wires.length,3);
 const sc137=L.byId['electronic-switching-src-14'],sc138=L.byId['electronic-switching-src-15'],
  sc140=L.byId['electronic-switching-src-17'];
 assert.equal(sc137.project.components.length,6);assert.equal(sc137.project.wires.length,7);
 assert.equal(sc138.project.components.length,5);assert.equal(sc138.project.wires.length,7);
 assert.equal(sc140.project.components.length,5);assert.equal(sc140.project.wires.length,7);
 assert.equal(part(sc140.project,'q1').mq07DcTriacLesson,undefined);
 assert.equal(part(sc140.project,'ac1').rmsVoltage,12);
 assert.equal(L.byId['electronic-switching-outline-054'].project.wires.length,7);
 assert.equal(L.byId['plc-hardware-programming-src-21'].project.wires.length,23);
});
