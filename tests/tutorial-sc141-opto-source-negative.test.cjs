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
const L=QA.curriculum(),defs=QA.catalog(),id='electronic-switching-src-18';
const clone=x=>JSON.parse(JSON.stringify(x));
const part=(p,key)=>p.components.find(c=>c.id===key);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const originalSteps=[
 'Önce ekrandaki elemanların adlarını okuyun; bilmediğiniz bir elemanı başka bir cihazla karıştırmayın.',
 'Besleme, kumanda, yük/algılama ve dönüş yolunu ayrı ayrı bulun.',
 'Bağlantıları terminal isimlerine bakarak sırayla kurun; her bağlantının nedenini okuyun.',
 'Sonunda “enerji nereden gelir, hangi eleman karar verir, sonuç hangi elemanda görülür?” sorularını kendi cümlenizle cevaplayın.'
];
const parts=[['g1','arduino-bench-supply','G1'],['sg','push-no','SG'],
 ['rin','resistor','RIN'],['u1','arduino-tlp521-1','U1'],
 ['g2','arduino-bench-supply','G2'],['rout','resistor','ROUT']];
const routes=[['g1/P>sg/13','DC+','#8b5a2b'],
 ['sg/14>rin/1','SIGNAL','#8b5cf6'],['rin/2>u1/1','SIGNAL','#8b5cf6'],
 ['u1/2>g1/M','0V','#111827'],['g2/P>rout/1','DC+','#8b5a2b'],
 ['rout/2>u1/4','SIGNAL','#8b5cf6'],['u1/3>g2/M','0V','#111827']];
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const fresh=()=>{const x={byId:{...L.byId}};for(const key of ids)x.byId[key]=clone(L.byId[key]);return x};
const guide=x=>{vm.runInNewContext(guidance,{window:{DTSTutorialLessons:x}});return x.byId[id]};
const sample=(p,on,now=1000)=>{part(p,'sg').state=on;
 return Native.solveSc18OptocouplerCycle(p,defs,{now})};
function short(p,a,b){const [c,ap]=a.split('/'),[d,bp]=b.split('/');
 p.wires.push({id:'sc141-fault-'+p.wires.length,from:{c,p:ap},to:{c:d,p:bp},
  role:'SIGNAL',color:'#8b5cf6',points:[]});}

test('SC141 real authored TLP521-1 six components, seven 5V terminal/role/color routes',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.kind,'wiring');assert.equal(l.title,'Optokuplör sağlamlık kontrolü');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(x=>x.slice(0,2)));
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');
 assert.equal(part(p,'g1').dcVoltage,5);assert.equal(part(p,'g2').dcVoltage,5);
 assert.equal(part(p,'rin').resistance,1000);assert.equal(part(p,'rout').resistance,4700);
 for(const [key,value] of Object.entries({mq07VirtualCtr:.5,mq07VirtualLedDropV:1.2,mq07VirtualVceSatV:.2}))
  assert.equal(part(p,'u1')[key],value);
 assert.equal(part(p,'u1').mq07OptoVirtual,true);
 assert.deepEqual(clone(defs['arduino-tlp521-1'].pins.map(x=>x.id)),['1','2','4','3']);
});

test('SC141 editor planning and synchronization keep 5V DC+/SIGNAL colors and distinct source domains',()=>{
 const p=clone(L.byId[id].project),before=clone(p.wires.map(w=>[w.role,w.color]));
 for(const w of p.wires){const planned=Lines.plan(p,defs,w.from,w.to,w.color,w.size,w.id);
  assert.equal(planned.ok,true,pair(w)+' must remain editable');
  assert.equal(planned.role,w.role,pair(w)+' planned role');
  assert.equal(planned.color,w.color,pair(w)+' planned color');
 }
 const between=Lines.check(p,defs,{c:'g1',p:'M'},{c:'g2',p:'M'});
 assert.equal(between.ok,false,'independent G1/G2 return domains cannot be joined in editor');
 const warnings=Lines.synchronize(p,defs);
 assert.equal(warnings.length,0,'canonical source has no net conflicts');
 assert.deepEqual(clone(p.wires.map(w=>[w.role,w.color])),before,
  'editor sync cannot silently recolor 5V positive or opto signal legs');
 assert.equal(sample(p,true).verified,true,'editor synchronization keeps virtual opto circuit');
});

test('SC141 rejected positive-rail recolor explains the actually locked brown 5V DC+ color',()=>{
 for(const index of [0,4]){const p=clone(L.byId[id].project),w=p.wires[index];
  const r=Lines.recolor(p,defs,w.id,'#e53935');
  assert.equal(r.ok,false,'5V source polarity must not be recolored red');
  assert.match(r.reason,/kahverengi/i,'do not incorrectly tell the student to use black');
  assert.equal(w.color,'#8b5a2b');assert.equal(w.role,'DC+');
 }
});

test('SC141 Native SG OFF→ON→OFF, short/repeated same-now and CTR affect separate collector',()=>{
 const p=clone(L.byId[id].project);
 let r=sample(p,false);assert.equal(r.verified,true);assert.equal(r.isolated,true);
 assert.equal(r.ledCurrentA,0);assert.equal(r.collectorVoltageV,5);
 r=sample(p,true);assert.equal(r.verified,true);
 assert.ok(Math.abs(r.ledCurrentA-.0038)<1e-10);
 assert.ok(Math.abs(r.collectorCurrentA-(5-.2)/4700)<1e-10);
 assert.ok(Math.abs(r.collectorVoltageV-.2)<1e-9);
 const again=sample(p,true);assert.equal(again.ledCurrentA,r.ledCurrentA);
 assert.equal(again.collectorVoltageV,r.collectorVoltageV);
 part(p,'u1').mq07VirtualCtr=.1;
 r=sample(p,true);assert.ok(Math.abs(r.collectorVoltageV-3.214)<1e-8);
 assert.equal(r.transistorOn,true,'some conduction is not the same as saturation');
 r=sample(p,false);assert.equal(r.collectorVoltageV,5);
});

test('SC141 seven independently opened wires and source/CTR/droop invalidity fail closed',()=>{
 for(const [route] of routes){const p=clone(L.byId[id].project);
  p.wires=p.wires.filter(w=>pair(w)!==route);const r=sample(p,true);
  assert.equal(r.verified,false,route);assert.equal(r.collectorCurrentA,0,route);
 }
 const invalid=[p=>part(p,'g1').dcVoltage=230,p=>part(p,'g2').dcVoltage=0,
  p=>part(p,'rin').resistance=0,p=>part(p,'rout').resistance=0,
  p=>part(p,'u1').mq07VirtualCtr=-1,p=>part(p,'u1').mq07VirtualLedDropV=9,
  p=>part(p,'u1').mq07VirtualVceSatV=-1];
 for(const mutate of invalid){const p=clone(L.byId[id].project);mutate(p);
  const r=sample(p,true);assert.equal(r.verified,false);assert.equal(r.collectorCurrentA,0);
 }
});

test('SC141 Native rejects SG, RIN and ROUT bypasses without fabricating isolated currents',()=>{
 for(const [a,b] of [['g1/P','sg/14'],['sg/13','sg/14'],
  ['rin/1','rin/2'],['g1/P','u1/1'],['g2/P','rout/2'],
  ['rout/1','rout/2'],['g2/P','u1/4']]){
  for(const on of [false,true]){const p=clone(L.byId[id].project);short(p,a,b);
   const r=sample(p,on);assert.equal(r.verified,false,a+'>'+b+' on='+on);
   assert.equal(r.ledCurrentA,0,'no fabricated LED current');assert.equal(r.collectorCurrentA,0);
  }
 }
});

test('SC141 Native rejects every direct input-to-output bridge, including indirect resistive paths',()=>{
 const input=['g1/P','sg/13','sg/14','rin/1','rin/2','u1/1','u1/2','g1/M'];
 const output=['g2/P','rout/1','rout/2','u1/4','u1/3','g2/M'];
 for(const a of input)for(const b of output){const p=clone(L.byId[id].project);short(p,a,b);
  const r=sample(p,true);assert.equal(r.verified,false,a+'>'+b);
  assert.equal(r.isolated,false,a+'>'+b+' bridge must not be optical isolation');
  assert.equal(r.collectorCurrentA,0,a+'>'+b+' forged transfer');
 }
});

test('SC141 junction-equivalent lead preserves valid optocoupler isolation and current',()=>{
 const p=clone(L.byId[id].project),wire=p.wires.shift();p.junctions.push({id:'sc141-j',x:230,y:280});
 p.wires.unshift({...wire,id:'split-a',from:wire.from,to:{j:'sc141-j'}},
  {...wire,id:'split-b',from:{j:'sc141-j'},to:wire.to});
 const r=sample(p,true);assert.equal(p.wires.length,8);assert.equal(r.verified,true);
 assert.equal(r.isolated,true);assert.ok(Math.abs(r.ledCurrentA-.0038)<1e-10);
});

test('SC141 SaveAs/parse, Native STOP and same-now keep domain separation',()=>{
 const src=L.byId[id].project,p=Projects.parse(JSON.stringify(Projects.editableCopy(src)));
 assert.notEqual(p.projectId,src.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.tutorialLesson.id,id);assert.equal(p.wires.length,7);
 const a=sample(p,true,1250),b=sample(p,true,1250);
 assert.equal(a.verified,true);assert.equal(a.ledCurrentA,b.ledCurrentA);
 assert.equal(a.collectorVoltageV,b.collectorVoltageV);
 Native.clear(p);assert.equal(part(p,'u1')._sc18LedCurrentA,undefined);
 assert.equal(part(p,'u1')._sc18Isolated,undefined);
 const c=sample(p,false,1250);assert.equal(c.collectorVoltageV,5);
});

test('SC141 four original steps plus all seven pin-specific practices and optical isolation quiz',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);
 assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),originalSteps);
 assert.ok(l.beginnerSteps.length>=14);
 for(const marker of ['TLP521','1=A','2=K','3=E','4=C','G1','G2','SG','RIN','ROUT',
  '3,8 mA','0,2 V','CTR','yalıt','kaydet'])
  assert.ok(l.beginnerSteps.join(' ').toLowerCase().includes(marker.toLowerCase()),marker);
 for(const [route] of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.match(l.quiz.question,/TLP521|optokupl|LED|izolas|yalıt/i);
 assert.match(l.quiz.why,/G1|G2|CTR|ışık|LED|izolas|yalıt/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 for(const flag of ['physicalAcceptance','manufacturerCalibrationVerified','windowsVisualAcceptance',
  'independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance',
  'nativeDynamicAcceptance','manufacturerGeometryAccepted'])
  assert.equal(l.pedagogyReview[flag],false,flag);
 assert.equal(l.pedagogyReview.virtualOpto.physicalIsolationTested,false);
});

test('SC141 final authored guard rejects source, material, pins, roles, quiz and forged acceptance',()=>{
 const bad=[['G1 24V',l=>part(l.project,'g1').dcVoltage=24],
  ['G2 changed',l=>part(l.project,'g2').dcVoltage=6],
  ['RIN',l=>part(l.project,'rin').resistance=4700],
  ['ROUT',l=>part(l.project,'rout').resistance=1000],
  ['CTR',l=>part(l.project,'u1').mq07VirtualCtr=.1],
  ['LED drop',l=>part(l.project,'u1').mq07VirtualLedDropV=2],
  ['VCE sat',l=>part(l.project,'u1').mq07VirtualVceSatV=.4],
  ['opto marker',l=>part(l.project,'u1').mq07OptoVirtual=false],
  ['lesson project ID',l=>l.project.projectId='fake'],
  ['lesson ID',l=>l.project.tutorialLesson.id='fake'],
  ['workspace',l=>l.project.workspaceMode='power'],
  ['wire pop',l=>l.project.wires.pop()],
  ['wire shunt',l=>short(l.project,'g1/M','g2/M')],
  ['steps pop',l=>l.steps.pop()],
  ['materials pop',l=>l.materials.pop()],
  ['beginner step',l=>l.beginnerSteps.pop()],
  ['quiz',l=>l.quiz.question='Röle bobini sağlamdır'],
  ['quiz answer',l=>l.quiz.answer=2],
  ['safety forged',l=>l.safety='Gerçek 230V izolasyon PASS'],
  ['practice forged',l=>l.practiceGuide.steps=[]],
  ['manufacturer',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['windows',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['independent',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['native',l=>l.pedagogyReview.simulationAcceptance=true],
  ['physical',l=>l.pedagogyReview.physicalAcceptance=true],
  ['isolation forged',l=>l.pedagogyReview.virtualOpto.physicalIsolationTested=true],
  ['CTR calibrated',l=>l.pedagogyReview.virtualOpto.manufacturerCtrCalibrated=true],
  ...parts.flatMap(([key])=>[['ref '+key,l=>part(l.project,key).ref='FAKE'],
   ['type '+key,l=>part(l.project,key).typeId='standard-light']]),
  ...routes.flatMap((_,j)=>[['pin '+j,l=>l.project.wires[j].to.p='BAD'],
   ['role '+j,l=>l.project.wires[j].role='CONTROL'],
   ['color '+j,l=>l.project.wires[j].color='#abcdef']])];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of bad){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC141 canonical|review required/,name+' silently accepted');
 }
 assert.doesNotThrow(()=>guide(clone(require('../dist/tutorial-source-outline.js'))),
  'same-ID conceptual outline must remain independent');
});

test('SC141 retains SC140 dual-half AC TRIAC, SC139 DC stop, and SC331 protected contactor',()=>{
 const old=require('../dist/tutorial-source-outline.js').byId[id];
 assert.equal(old.kind,'quiz');assert.equal(old.project.components.length,3);
 for(const donor of ['electronic-switching-outline-057','electronic-switching-outline-061'])
  assert.ok(L.byId[donor].project.components.length>=3);
 assert.equal(part(L.byId['electronic-switching-src-17'].project,'q1').typeId,'bta16-600b-triac');
 assert.equal(part(L.byId['electronic-switching-src-16'].project,'q1').mq07DcTriacLesson,true);
 assert.equal(L.byId['plc-hardware-programming-src-21'].project.wires.length,23);
});
