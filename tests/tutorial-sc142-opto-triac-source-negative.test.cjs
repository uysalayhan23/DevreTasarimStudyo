'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const Projects=require('../dist/project-store.js');
const Lines=require('../dist/conductors.js');
const L=QA.curriculum(),defs=QA.catalog(),id='electronic-switching-src-19';
const clone=x=>JSON.parse(JSON.stringify(x));
const part=(p,k)=>p.components.find(c=>c.id===k);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[['g1','arduino-bench-supply','G1'],
 ['t1','virtual-opto-flasher-timer-v1','T1'],['rin','resistor','RIN'],
 ['u1','moc3021-opto-triac','U1'],['ac1','virtual-isolated-ac-12v','AC1'],
 ['h1','standard-light','H1'],['q1','bta16-600b-triac','Q1'],
 ['rdrive','resistor','RDR'],['rg','resistor','RG'],['rref','resistor','RREF']];
const routes=[['g1/P>t1/V+','DC+','#8b5a2b'],
 ['t1/GND>g1/M','0V','#111827'],
 ['t1/OUT>rin/1','SIGNAL','#8b5cf6'],['rin/2>u1/1','SIGNAL','#8b5cf6'],
 ['u1/2>g1/M','0V','#111827'],['ac1/AC>h1/X1','L1','#e53935'],
 ['h1/X2>q1/MT2','LOAD','#8b5cf6'],['q1/MT1>ac1/RET','N','#1e88e5'],
 ['q1/MT2>rdrive/1','SIGNAL','#8b5cf6'],
 ['rdrive/2>u1/6','SIGNAL','#8b5cf6'],
 ['u1/4>rg/1','SIGNAL','#8b5cf6'],['rg/2>q1/G','SIGNAL','#8b5cf6'],
 ['q1/G>rref/1','SIGNAL','#8b5cf6'],['rref/2>q1/MT1','N','#1e88e5']];
const originalSteps=[
 'Önce ekrandaki elemanların adlarını okuyun; bilmediğiniz bir elemanı başka bir cihazla karıştırmayın.',
 'Besleme, kumanda, yük/algılama ve dönüş yolunu ayrı ayrı bulun.',
 'Bağlantıları terminal isimlerine bakarak sırayla kurun; her bağlantının nedenini okuyun.',
 'Sonunda “enerji nereden gelir, hangi eleman karar verir, sonuç hangi elemanda görülür?” sorularını kendi cümlenizle cevaplayın.'
];
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const fresh=()=>{const x={byId:{...L.byId}};for(const key of ids)x.byId[key]=clone(L.byId[key]);return x;};
function guide(x){vm.runInNewContext(guidance,{window:{DTSTutorialLessons:x}});return x.byId[id];}
const sample=(p,now=125)=>Native.solveSc19OptoTriacCycle(p,defs,{now});
function short(p,a,b){const [c,ap]=a.split('/'),[d,bp]=b.split('/');
 p.wires.push({id:'sc142-fault-'+p.wires.length,
  from:{c,p:ap},to:{c:d,p:bp},role:'SIGNAL',color:'#8b5cf6',points:[]});}

test('SC142 real authored ten catalog components and fourteen exact terminal-role-color routes',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.title,'Opto-triyak ile flaşör');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(a=>a.slice(0,2)));
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');
 assert.equal(p.colorRoles['#8b5cf6'],'SIGNAL');
 assert.equal(part(p,'g1').dcVoltage,5);
 assert.equal(part(p,'t1').frequencyHz,2);assert.equal(part(p,'t1').dutyPercent,50);
 assert.equal(part(p,'rin').resistance,330);
 assert.equal(part(p,'u1').virtualLedDropV,1.2);
 assert.equal(part(p,'u1').virtualLedThresholdA,.006);
 assert.equal(part(p,'ac1').rmsVoltage,12);assert.equal(part(p,'ac1').frequencyHz,50);
 assert.equal(part(p,'ac1').sourceEnabled,true);
 assert.equal(part(p,'h1').resistance,120);assert.equal(part(p,'h1').mq07Sc19Load,true);
 assert.equal(part(p,'q1').mq07VirtualHoldingCurrentA,.03);
 assert.equal(part(p,'rdrive').resistance,330);
 assert.equal(part(p,'rg').resistance,180);assert.equal(part(p,'rref').resistance,10000);
 assert.deepEqual(clone(defs['moc3021-opto-triac'].pins.map(p=>p.id)),['1','2','4','6']);
 assert.deepEqual(clone(defs['bta16-600b-triac'].pins.map(p=>p.id)),['MT1','MT2','G']);
});

test('SC142 virtual 2 Hz 50% flasher and AC 50 Hz both halves, 6mA optical trigger and zero crossing',()=>{
 const p=clone(L.byId[id].project);
 for(const [ms,half,positive] of [[5,'positive',true],[15,'negative',false],
   [125,'positive',true],[135,'negative',false]]){
  const r=sample(p,ms);assert.equal(r.verified,true,ms);
  assert.equal(r.isolated,true);assert.equal(r.ledOn,true);
  assert.equal(r.half,half);assert.equal(r.triacConducting,true);
  assert.equal(r.loadV>0,positive);assert.ok(r.rmsV>9);
  assert.ok(Math.abs(r.ledCurrentA-(5-1.2)/330)<1e-10);
 }
 for(const ms of [0,10,20,30,250,500]){
  const r=sample(p,ms);assert.equal(r.verified,true);
  assert.equal(r.zeroCrossing,true,ms);assert.equal(r.loadV,0,ms);
  assert.equal(r.ledOn,ms<250||ms>=500,ms);
 }
 const lowPhase=sample(p,375);assert.equal(lowPhase.verified,true);
 assert.equal(lowPhase.ledOn,false);assert.equal(lowPhase.loadV,0);
 const off=sample(p,300);assert.equal(off.ledOn,false);assert.equal(off.rmsV,0);
 const again=sample(p,625);assert.equal(again.ledOn,true);assert.ok(again.rmsV>9);
 part(p,'t1').dutyPercent=0;assert.equal(sample(p,125).rmsV,0);
 part(p,'t1').dutyPercent=100;assert.ok(sample(p,300).rmsV>9);
});

test('SC142 fourteen open wires and invalid virtual 5V/AC/LED/gate/holding parameters fail closed',()=>{
 for(const [route] of routes){const p=clone(L.byId[id].project);
  p.wires=p.wires.filter(w=>pair(w)!==route);
  const r=sample(p);assert.equal(r.verified,false,route);assert.equal(r.rmsV,0,route);
 }
 const mutations=[p=>part(p,'g1').dcVoltage=230,
  p=>part(p,'t1').frequencyHz=0,p=>part(p,'t1').dutyPercent=-1,
  p=>part(p,'t1').timerEnabled=false,p=>part(p,'rin').resistance=0,
  p=>part(p,'u1').virtualLedDropV=-1,p=>part(p,'u1').virtualLedThresholdA=0,
  p=>part(p,'ac1').rmsVoltage=230,p=>part(p,'ac1').frequencyHz=0,
  p=>part(p,'ac1').sourceEnabled=false,p=>part(p,'h1').resistance=0,
  p=>part(p,'rdrive').resistance=0,p=>part(p,'rg').resistance=0,
  p=>part(p,'rref').resistance=0,p=>part(p,'q1').mq07VirtualHoldingCurrentA=0];
 for(const mutate of mutations){const p=clone(L.byId[id].project);mutate(p);
  const r=sample(p);assert.equal(r.verified,false);assert.equal(r.rmsV,0);
 }
 const weakLed=clone(L.byId[id].project);part(weakLed,'rin').resistance=100000;
 assert.equal(sample(weakLed).rmsV,0);
 const weakGate=clone(L.byId[id].project);part(weakGate,'rdrive').resistance=100000;
 assert.equal(sample(weakGate).rmsV,0);
});

test('SC142 Native rejects 21 within-domain DC and AC power/gate/drive shunts',()=>{
 const domains=[['g1/P','t1/OUT','rin/2','g1/M'],
  ['ac1/AC','ac1/RET','h1/X2','rdrive/2','u1/4','rg/2']];
 for(const pins of domains)for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){
  const p=clone(L.byId[id].project);short(p,pins[i],pins[j]);const r=sample(p);
  assert.equal(r.verified,false,pins[i]+'>'+pins[j]+' forged virtual opto-TRIAC');
  assert.equal(r.rmsV,0,'no fabricated AC RMS for '+pins[i]+'>'+pins[j]);
  assert.equal(part(p,'h1')._active,false,'no fabricated H1 ON');
 }
});

test('SC142 any DC LED to AC triac conductive bridge invalidates virtual isolation',()=>{
 const dc=['g1/P','t1/GND','t1/OUT','rin/1','rin/2','u1/1','u1/2','g1/M'];
 const ac=['ac1/AC','ac1/RET','h1/X2','q1/G','rdrive/2','u1/4','u1/6'];
 for(const a of dc)for(const b of ac){const p=clone(L.byId[id].project);
  short(p,a,b);const r=sample(p);
  assert.equal(r.verified,false,a+'>'+b);
  assert.equal(r.isolated,false,a+'>'+b+' must not claim insulation');
  assert.equal(r.rmsV,0,a+'>'+b);
 }
});

test('SC142 14-wire junction equivalence and repeated same-now preserve virtual waveform',()=>{
 const p=clone(L.byId[id].project),wire=p.wires.shift();
 p.junctions.push({id:'sc142-j',x:250,y:240});
 p.wires.unshift({...wire,id:'sc142-j1',from:wire.from,to:{j:'sc142-j'}},
  {...wire,id:'sc142-j2',from:{j:'sc142-j'},to:wire.to});
 const a=sample(p),b=sample(p);
 assert.equal(p.wires.length,15);assert.equal(a.verified,true);
 assert.equal(a.isolated,true);assert.equal(a.rmsV,b.rmsV);
 assert.equal(a.ledOn,b.ledOn);assert.equal(a.loadV,b.loadV);
});

test('SC142 editor plans 5V DC+ and all fourteen authored roles without silently altering source',()=>{
 const p=clone(L.byId[id].project),before=clone(p.wires.map(w=>[w.role,w.color]));
 for(const w of p.wires){const planned=Lines.plan(p,defs,w.from,w.to,w.color,w.size,w.id);
  assert.equal(planned.ok,true,pair(w)+' editor plan');
  assert.equal(planned.role,w.role,pair(w)+' role');
  assert.equal(planned.color,w.color,pair(w)+' color');
 }
 assert.equal(Lines.check(p,defs,{c:'g1',p:'M'},{c:'ac1',p:'RET'}).ok,false);
 assert.equal(Lines.synchronize(p,defs).length,0);
 assert.deepEqual(clone(p.wires.map(w=>[w.role,w.color])),before,
  'editor may not relabel the AC opto drive or 5V DC rail');
 assert.equal(sample(p).verified,true);
});

test('SC142 editor refuses same-role DC/AC optical bridges and intra-side supply/gate shorts',()=>{
 const candidates=[['t1/OUT','u1/6'],['rin/2','rg/2'],
  ['rin/1','rdrive/2'],['t1/OUT','q1/G'],
  ['g1/P','t1/OUT'],['ac1/AC','q1/G'],['q1/MT2','ac1/RET']];
 for(const [a,b] of candidates){const p=clone(L.byId[id].project);
  const [c,ap]=a.split('/'),[d,bp]=b.split('/');
  assert.equal(Lines.check(p,defs,{c,p:ap},{c:d,p:bp}).ok,false,
   a+'>'+b+' must not be authorized by the visual wire editor');
 }
});

test('SC142 editor keeps the legitimate shared MT2 LOAD/SIGNAL branches through split junctions',()=>{
 for(const index of [6,8]){const p=clone(L.byId[id].project),wire=p.wires.splice(index,1)[0];
  const j='sc142-mt-j'+index;p.junctions.push({id:j,x:800+index,y:350});
  p.wires.splice(index,0,{...wire,id:'sc142-half-a-'+index,to:{j}},
   {...wire,id:'sc142-half-b-'+index,from:{j}});
  const r=sample(p);assert.equal(r.verified,true,'electrically equivalent MT2 junction '+index);
  for(const fragment of p.wires.slice(index,index+2)){
   const style=Lines.plan(p,defs,fragment.from,fragment.to,
    fragment.color,fragment.size,fragment.id);
   assert.equal(style.ok,true,'split SC142 MT2 segment should remain editable '+index);
   assert.equal(style.role,fragment.role);assert.equal(style.color,fragment.color);
  }
  const warnings=Lines.synchronize(p,defs);
  assert.equal(warnings.length,0,'legitimate SC142 mixed-role MT2 junction '+index);
  assert.equal(p.wires.some(w=>w._lineConflict),false,
   'a real junction may not be flagged as an optical-drive wiring error');
 }
});

test('SC142 Native SaveAs/parse and STOP clear transient AC/LED state',()=>{
 const original=L.byId[id].project,p=Projects.parse(JSON.stringify(Projects.editableCopy(original)));
 assert.notEqual(p.projectId,original.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.tutorialLesson.id,id);assert.equal(p.wires.length,14);
 const a=sample(p),b=sample(p);assert.equal(a.verified,true);
 assert.equal(a.rmsV,b.rmsV);assert.equal(a.loadV,b.loadV);
 assert.ok(part(p,'h1')._sc19Wave.length>0);
 Native.clear(p);
 assert.equal(part(p,'h1')._sc19RmsV,undefined);
 assert.equal(part(p,'u1')._sc19Isolated,undefined);
 assert.equal(part(p,'t1')._sc19TimerHigh,undefined);
 assert.equal(sample(p,300).rmsV,0);
});

test('SC142 four original beginner steps plus complete 14/14 opto-AC practical and isolation quiz',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);
 assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),originalSteps);
 assert.ok(l.beginnerSteps.length>=18);
 for(const marker of ['MOC3021','BTA16','G1','T1','RIN','AC1','H1','RDR','RG','RREF',
   '330','180','10 k','2 Hz','50 Hz','yarım','sıfır','LED','yalıt','kaydet'])
  assert.ok(l.beginnerSteps.join(' ').toLowerCase().includes(marker.toLowerCase()),marker);
 for(const [route] of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.match(l.quiz.question,/MOC3021|opto|triyak|flaşör|AC/i);
 assert.match(l.quiz.why,/yalıt|sıfır|yarım|LED|gate|AC/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 for(const flag of ['physicalAcceptance','manufacturerCalibrationVerified',
  'windowsVisualAcceptance','independentPedagogicalAcceptance','simulationAcceptance',
  'visualAcceptance','nativeDynamicAcceptance','manufacturerGeometryAccepted'])
  assert.equal(l.pedagogyReview[flag],false,flag);
 assert.equal(l.pedagogyReview.virtualOptoTriac.softwareIsolationOnly,true);
 assert.equal(l.pedagogyReview.virtualOptoTriac.manufacturerIsolationTested,false);
});

test('SC142 final authored guard rejects canonical 10/14 material, wire and forged acceptance',()=>{
 const mutations=[['5V->24V',l=>part(l.project,'g1').dcVoltage=24],
  ['T1 frequency',l=>part(l.project,'t1').frequencyHz=1],
  ['T1 duty',l=>part(l.project,'t1').dutyPercent=100],
  ['RIN',l=>part(l.project,'rin').resistance=1000],
  ['U1 drop',l=>part(l.project,'u1').virtualLedDropV=2],
  ['U1 optical threshold',l=>part(l.project,'u1').virtualLedThresholdA=.02],
  ['AC RMS',l=>part(l.project,'ac1').rmsVoltage=230],
  ['AC Hz',l=>part(l.project,'ac1').frequencyHz=60],
  ['AC off',l=>part(l.project,'ac1').sourceEnabled=false],
  ['load',l=>part(l.project,'h1').resistance=1000],
  ['load marker',l=>part(l.project,'h1').mq07Sc19Load=false],
  ['holding',l=>part(l.project,'q1').mq07VirtualHoldingCurrentA=.01],
  ['RDR',l=>part(l.project,'rdrive').resistance=10],
  ['RG',l=>part(l.project,'rg').resistance=10],
  ['RREF',l=>part(l.project,'rref').resistance=100],
  ['project id',l=>l.project.projectId='forged'],
  ['lesson id',l=>l.project.tutorialLesson.id='forged'],
  ['workspace',l=>l.project.workspaceMode='power'],
  ['wire removed',l=>l.project.wires.pop()],
  ['DC/AC short',l=>short(l.project,'g1/M','ac1/RET')],
  ['14 source steps changed',l=>l.steps.pop()],
  ['material removed',l=>l.materials.pop()],
  ['beginner step changed',l=>l.beginnerSteps.pop()],
  ['relay quiz forged',l=>l.quiz.question='Röle bobini PASS'],
  ['quiz answer',l=>l.quiz.answer=2],
  ['safety forged',l=>l.safety='230 V gerçek izolasyon PASS'],
  ['practice altered',l=>l.practiceGuide.steps=[]],
  ['manufacturer',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['Windows',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['independent',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['Native',l=>l.pedagogyReview.simulationAcceptance=true],
  ['physical',l=>l.pedagogyReview.physicalAcceptance=true],
  ['isolation physical',l=>l.pedagogyReview.virtualOptoTriac.manufacturerIsolationTested=true],
  ...parts.flatMap(([k])=>[['ref '+k,l=>part(l.project,k).ref='FAKE'],
    ['type '+k,l=>{const c=part(l.project,k);c.typeId=c.typeId==='resistor'?'push-no':'resistor';}]]),
  ...routes.flatMap((_,j)=>[['pin '+j,l=>l.project.wires[j].to.p='BAD'],
    ['role '+j,l=>l.project.wires[j].role='CONTROL'],
    ['color '+j,l=>l.project.wires[j].color='#abcdef']])];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of mutations){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC142 canonical|review required/,name+' silently accepted');
 }
 assert.doesNotThrow(()=>guide(clone(require('../dist/tutorial-source-outline.js'))),
  'same-ID old conceptual outline is independent of authored SC142');
});

test('SC142 leaves SC141 separate 5V supplies, SC139 DC, SC140 AC and SC331 STARTless risks unchanged',()=>{
 const old=require('../dist/tutorial-source-outline.js').byId[id];
 assert.equal(old.kind,'wiring');assert.equal(old.project.components.length,5);
 assert.equal(old.project.wires.length,10,
  'historical same-ID five-part outline is independent of ten-part authored source');
 for(const donor of ['electronic-switching-outline-060'])
  assert.ok(L.byId[donor].project.wires.length>0);
 const sc141=L.byId['electronic-switching-src-18'];
 assert.equal(sc141.project.wires.length,7);
 assert.equal(part(sc141.project,'g1').dcVoltage,5);
 assert.equal(part(sc141.project,'g2').dcVoltage,5);
 assert.equal(part(L.byId['electronic-switching-src-16'].project,'q1').mq07DcTriacLesson,true);
 assert.equal(part(L.byId['electronic-switching-src-17'].project,'q1').typeId,'bta16-600b-triac');
 assert.equal(L.byId['plc-hardware-programming-src-21'].project.wires.length,23);
});
