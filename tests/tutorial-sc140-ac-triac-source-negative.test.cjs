'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog(),id='electronic-switching-src-17';
const clone=x=>JSON.parse(JSON.stringify(x));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const parts=[['ac1','virtual-isolated-ac-12v','AC1'],
 ['trg1','virtual-ac-triac-trigger-v1','TRG1'],['rg','resistor','RG'],
 ['q1','bta16-600b-triac','Q1'],['h1','standard-light','H1']];
const routes=[['ac1/AC>h1/X1','L1','#e53935'],
 ['h1/X2>q1/MT2','LOAD','#8b5cf6'],['q1/MT1>ac1/RET','N','#1e88e5'],
 ['ac1/AC>trg1/AC','L1','#e53935'],['ac1/RET>trg1/RET','N','#1e88e5'],
 ['trg1/OUT>rg/1','SIGNAL','#8b5cf6'],['rg/2>q1/G','SIGNAL','#8b5cf6']];
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const part=(p,key)=>p.components.find(c=>c.id===key);
const fresh=()=>{const x={byId:{...L.byId}};for(const key of ids)x.byId[key]=clone(L.byId[key]);return x;};
function guide(x){vm.runInNewContext(guidance,{window:{DTSTutorialLessons:x}});return x.byId[id];}
function sample(p,deg){const hz=part(p,'ac1').frequencyHz;
 return Native.solveSc17TriacDimmerCycle(p,defs,{now:deg/(hz*.36)});
}
function short(p,a,b){const [c,ap]=a.split('/'),[d,bp]=b.split('/');
 p.wires.push({id:'fault-'+p.wires.length,from:{c,p:ap},to:{c:d,p:bp},role:'SIGNAL',color:'#8b5cf6',points:[]});}

test('SC140 real authored 5-part/7-wire isolated AC BTA16 dual-half TRIAC source is canonical',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.title,'Triyaklı dimmer');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(a=>a.slice(0,2)));
 assert.equal(part(p,'ac1').rmsVoltage,12);assert.equal(part(p,'ac1').frequencyHz,50);
 assert.equal(part(p,'ac1').sourceEnabled,true);assert.equal(part(p,'trg1').triggerAngleDeg,90);
 assert.equal(part(p,'trg1').pulseWidthDeg,25);assert.equal(part(p,'trg1').triggerEnabled,true);
 assert.equal(part(p,'rg').resistance,1000);assert.equal(part(p,'h1').resistance,120);
 assert.equal(part(p,'h1').mq07Sc17AcLoad,true);
 assert.equal(part(p,'q1').mq07VirtualHoldingCurrentA,.03);
 assert.deepEqual(clone(defs['bta16-600b-triac'].pins.map(x=>x.id)),['MT1','MT2','G']);
 assert.deepEqual(clone(defs['virtual-ac-triac-trigger-v1'].pins.map(x=>x.id)),['AC','RET','OUT']);
});

test('SC140 Native fires both positive and negative halves then extinguishes at both zero crossings',()=>{
 const p=clone(L.byId[id].project);
 for(const deg of [0,45,89,180,225,269,360]){const r=sample(p,deg);
  assert.equal(r.verified,true,'canonical '+deg);assert.equal(r.loadV,0,'off '+deg);
 }
 const pos=sample(p,90);assert.equal(pos.gateV,5);assert.ok(pos.loadV>15&&pos.currentA>0);
 const holdPos=sample(p,120);assert.equal(holdPos.gateV,0);assert.ok(holdPos.loadV>0);
 const neg=sample(p,270);assert.equal(neg.gateV,-5);assert.ok(neg.loadV< -15&&neg.currentA<0);
 const holdNeg=sample(p,315);assert.equal(holdNeg.gateV,0);assert.ok(holdNeg.loadV<0);
 for(const deg of [180,360]){const r=sample(p,deg);
  assert.equal(r.zeroCrossing,true);assert.equal(r.conducting,false);
 }
 assert.ok(Math.abs(pos.loadV+neg.loadV)<1e-6,'virtual bipolar symmetry');
});

test('SC140 0/45/90/135/170 degree 360° sampled RMS is monotonic and not physical photometry',()=>{
 const p=clone(L.byId[id].project),rms=[];
 for(const angle of [0,45,90,135,170]){part(p,'trg1').triggerAngleDeg=angle;
  const r=sample(p,120);assert.equal(r.verified,true);rms.push(r.rmsV);
 }
 for(let i=0;i<4;i++)assert.ok(rms[i]>rms[i+1],JSON.stringify(rms));
 assert.ok(rms[0]<12&&rms[0]>11);assert.equal(rms[4],0);
 const q=sample(p,270);assert.equal(q.loadV,0,'170 degree pulse does not meet virtual hold window');
});

test('SC140 seven cold wire opens and invalid AC/gate/holding parameters cannot certify output RMS',()=>{
 for(const [route] of routes){const p=clone(L.byId[id].project);
  p.wires=p.wires.filter(w=>pair(w)!==route);const r=sample(p,90);
  assert.equal(r.verified,false,route);assert.equal(r.rmsV,0,route);
 }
 const invalid=[p=>part(p,'ac1').rmsVoltage=230,
  p=>part(p,'ac1').frequencyHz=0,p=>part(p,'ac1').sourceEnabled=false,
  p=>part(p,'trg1').triggerAngleDeg=190,p=>part(p,'trg1').pulseWidthDeg=0,
  p=>part(p,'trg1').triggerEnabled=false,p=>part(p,'rg').resistance=0,
  p=>part(p,'h1').resistance=0,p=>part(p,'q1').mq07VirtualHoldingCurrentA=0];
 for(const mutate of invalid){const p=clone(L.byId[id].project);mutate(p);
  const r=sample(p,90);assert.equal(r.verified,false);assert.equal(r.rmsV,0);
 }
});

test('SC140 Native rejects AC/RET/load/gate/OUT/RG shunts instead of inventing bidirectional RMS',()=>{
 const bypass=[['ac1/AC','ac1/RET'],['q1/MT1','q1/MT2'],
  ['trg1/OUT','ac1/AC'],['trg1/OUT','ac1/RET'],
  ['ac1/AC','h1/X2'],['ac1/AC','q1/G'],
  ['h1/X2','trg1/OUT'],['h1/X2','q1/G'],
  ['ac1/RET','q1/G'],['trg1/OUT','q1/G'],
  ['rg/1','rg/2'],['q1/G','q1/MT2'],
  ['q1/G','q1/MT1'],['trg1/OUT','q1/MT2'],
  ['h1/X1','h1/X2'],['q1/MT2','ac1/AC'],
  ['q1/MT2','ac1/RET'],['rg/1','ac1/RET'],
  ['rg/2','ac1/AC'],['rg/2','ac1/RET']];
 for(const [a,b] of bypass){const p=clone(L.byId[id].project);short(p,a,b);
  const r=sample(p,90);assert.equal(r.verified,false,a+'>'+b+' false AC acceptance');
  assert.equal(r.rmsV,0,a+'>'+b+' fabricated RMS');
  assert.equal(part(p,'h1')._active,false,a+'>'+b+' fabricated lamp ON');
 }
});

test('SC140 electrically equivalent junction-separated source wire remains valid',()=>{
 const p=clone(L.byId[id].project),w=p.wires.shift();p.junctions.push({id:'sc140-j',x:230,y:250});
 p.wires.unshift({...w,id:'sc140-jb',from:{j:'sc140-j'},to:w.to},
  {...w,id:'sc140-ja',from:w.from,to:{j:'sc140-j'}});
 const r=sample(p,90);assert.equal(p.wires.length,8);assert.equal(r.verified,true);
 assert.ok(r.rmsV>7&&r.rmsV<9);
});

test('SC140 Native STOP/clear, repeated same-now and SaveAs/parse do not persist wave artefacts',()=>{
 const original=L.byId[id].project,p=Projects.parse(JSON.stringify(Projects.editableCopy(original)));
 assert.notEqual(p.projectId,original.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.tutorialLesson.id,id);assert.equal(p.wires.length,7);
 const a=sample(p,90),b=sample(p,90);assert.equal(a.verified,true);
 assert.equal(a.rmsV,b.rmsV);assert.equal(a.loadV,b.loadV);
 assert.ok(part(p,'trg1')._sc17Wave.length>10);
 Native.clear(p);assert.equal(part(p,'trg1')._sc17Wave,undefined);
 assert.equal(part(p,'h1')._sc17RmsV,undefined);
 const c=sample(p,180);assert.equal(c.loadV,0);
});

test('SC140 guidance preserves original four steps and teaches seven leads, both halves and RMS',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=12);
 for(const marker of ['AC1','TRG1','RG','BTA16','MT1','MT2','Q1/G','45°','90°','135°','sıfır','negatif','RMS'])
  assert.ok(l.beginnerSteps.join(' ').toLowerCase().includes(marker.toLowerCase()),marker);
 for(const [route] of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.match(l.quiz.question,/triyak|BTA16|AC|faz|RMS/i);
 assert.match(l.quiz.why,/sıfır|gate|yarım|faz|RMS/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 for(const flag of ['physicalAcceptance','manufacturerCalibrationVerified',
  'windowsVisualAcceptance','independentPedagogicalAcceptance','simulationAcceptance',
  'visualAcceptance','nativeDynamicAcceptance','manufacturerGeometryAccepted'])
  assert.equal(l.pedagogyReview[flag],false,flag);
 assert.equal(l.pedagogyReview.acTriacVirtual.calibratedManufacturerQuadrants,false);
});

test('SC140 final authored guard rejects canonical source, quiz, topology and forged acceptance',()=>{
 const bad=[['230V',l=>part(l.project,'ac1').rmsVoltage=230],
  ['60Hz',l=>part(l.project,'ac1').frequencyHz=60],
  ['AC disabled',l=>part(l.project,'ac1').sourceEnabled=false],
  ['angle 45',l=>part(l.project,'trg1').triggerAngleDeg=45],
  ['angle 190',l=>part(l.project,'trg1').triggerAngleDeg=190],
  ['width 0',l=>part(l.project,'trg1').pulseWidthDeg=0],
  ['trigger OFF',l=>part(l.project,'trg1').triggerEnabled=false],
  ['RG zero',l=>part(l.project,'rg').resistance=0],
  ['H1 changed',l=>part(l.project,'h1').resistance=1000],
  ['H1 marker lost',l=>part(l.project,'h1').mq07Sc17AcLoad=false],
  ['virtual holding changed',l=>part(l.project,'q1').mq07VirtualHoldingCurrentA=.01],
  ['wrong Q1',l=>part(l.project,'q1').typeId='tyn612rg-scr'],
  ['project ID',l=>l.project.projectId='forged'],
  ['lesson ID',l=>l.project.tutorialLesson.id='forged'],
  ['all markers forged',l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='PASS';part(l.project,'q1').typeId='resistor';}],
  ['workspace',l=>l.project.workspaceMode='wiring'],
  ['wire removed',l=>l.project.wires.pop()],
  ['AC/RET short',l=>short(l.project,'ac1/AC','ac1/RET')],
  ['source step removed',l=>l.steps.pop()],
  ['material removed',l=>l.materials.pop()],
  ['beginner altered',l=>l.beginnerSteps.pop()],
  ['relay quiz forged',l=>l.quiz.question='Röle bobini PASS'],
  ['quiz answer forged',l=>l.quiz.answer=2],
  ['safety forged',l=>l.safety='Gerçek şebeke ve fiziksel BTA16 PASS'],
  ['practice deleted',l=>l.practiceGuide.steps=[]],
  ['manufacturer',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['windows',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['independent',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['native',l=>l.pedagogyReview.simulationAcceptance=true],
  ['physical',l=>l.pedagogyReview.physicalAcceptance=true],
  ['quadrants forged',l=>l.pedagogyReview.acTriacVirtual.calibratedManufacturerQuadrants=true],
  ['wave forged',l=>l.pedagogyReview.acTriacVirtual.bidirectionalWaveform=false],
  ['zero-cross forged',l=>l.pedagogyReview.acTriacVirtual.zeroCrossing=false],
  ...parts.flatMap(([key])=>[['ref '+key,l=>part(l.project,key).ref='FAKE'],
   ['type '+key,l=>part(l.project,key).typeId=part(l.project,key).typeId==='resistor'?'push-no':'resistor']]),
  ...routes.flatMap((_,j)=>[['pin '+j,l=>l.project.wires[j].to.p='BAD'],
   ['role '+j,l=>l.project.wires[j].role='CONTROL'],
   ['color '+j,l=>l.project.wires[j].color='#abcdef']])];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of bad){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC140 canonical|review required/,name+' silently accepted');
 }
 const old=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(old),'same-ID old 3/3 conceptual quiz must remain separate');
});

test('SC140 preserves SC138 SCR positive-only, SC139 DC NC STOP and separate outline donors',()=>{
 const concept=require('../dist/tutorial-source-outline.js').byId[id];
 assert.equal(concept.kind,'quiz');assert.equal(concept.project.components.length,3);
 assert.equal(concept.project.wires.length,3);
 for(const donor of ['electronic-switching-outline-047','electronic-switching-outline-050',
  'electronic-switching-outline-051','electronic-switching-outline-055'])
  assert.equal(L.byId[donor].project.wires.length,7,donor);
 const sc138=L.byId['electronic-switching-src-15'],sc139=L.byId['electronic-switching-src-16'];
 assert.equal(sc138.project.wires.length,7);assert.equal(sc139.project.wires.length,7);
 assert.equal(part(sc138.project,'q1').typeId,'tyn612rg-scr');
 assert.equal(part(sc139.project,'q1').mq07DcTriacLesson,true);
 assert.equal(L.byId['plc-hardware-programming-src-21'].project.wires.length,23);
});
