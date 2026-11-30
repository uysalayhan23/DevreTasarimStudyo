'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog(),id='electronic-switching-src-15';
const clone=x=>JSON.parse(JSON.stringify(x));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const parts=[['ac1','virtual-isolated-ac-12v','AC1'],
 ['trg1','virtual-ac-scr-trigger-v1','TRG1'],['rg','resistor','RG'],
 ['q1','tyn612rg-scr','Q1'],['h1','standard-light','H1']];
const routes=[['ac1/AC>h1/X1','L1','#e53935'],
 ['h1/X2>q1/A','LOAD','#8b5cf6'],['q1/K>ac1/RET','N','#1e88e5'],
 ['ac1/AC>trg1/AC','L1','#e53935'],['ac1/RET>trg1/RET','N','#1e88e5'],
 ['trg1/OUT>rg/1','SIGNAL','#8b5cf6'],['rg/2>q1/G','SIGNAL','#8b5cf6']];
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const part=(p,key)=>p.components.find(c=>c.id===key);
const fresh=()=>{const x={byId:{...L.byId}};for(const key of ids)x.byId[key]=clone(L.byId[key]);return x;};
function guide(x){vm.runInNewContext(guidance,{window:{DTSTutorialLessons:x}});return x.byId[id];}
function sample(p,deg){const hz=part(p,'ac1').frequencyHz;
 return Native.solveSc15AcCycle(p,defs,{now:deg/(hz*.36)});
}

test('SC138 source is 5 real isolated AC/TYN612RG components and seven exact terminal-role-color wires',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.title,'Tristörün AC’de çalışması');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(s=>[pair(s),s.role,s.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(a=>a.slice(0,2)));
 assert.equal(part(p,'ac1').rmsVoltage,12);assert.equal(part(p,'ac1').frequencyHz,50);
 assert.equal(part(p,'ac1').sourceEnabled,true);assert.equal(part(p,'trg1').triggerAngleDeg,90);
 assert.equal(part(p,'trg1').pulseWidthDeg,25);assert.equal(part(p,'trg1').triggerEnabled,true);
 assert.equal(part(p,'rg').resistance,1000);assert.equal(part(p,'h1').resistance,120);
 assert.deepEqual(clone(defs['tyn612rg-scr'].pins.map(p=>p.id)).sort(),['A','G','K']);
 assert.deepEqual(clone(defs['virtual-ac-scr-trigger-v1'].pins.map(p=>p.id)),['AC','RET','OUT']);
});

test('SC138 Native SCR fires only positive half after 90 degrees and clears at AC zero crossing',()=>{
 const p=clone(L.byId[id].project);
 for(const deg of [0,45,89]){const r=sample(p,deg);
  assert.equal(r.verified,true);assert.equal(r.loadV,0,'before gate '+deg);}
 const fired=sample(p,90);assert.equal(fired.gateV,5);assert.ok(fired.currentA>0&&fired.loadV>0);
 const held=sample(p,120);assert.equal(held.gateV,0);assert.ok(held.loadV>0);
 for(const deg of [180,225,270,359]){const r=sample(p,deg);
  assert.equal(r.loadV,0,'negative half '+deg);assert.equal(r.currentA,0);
  assert.equal(part(p,'q1')._thyristorOn,false);}
 assert.equal(sample(p,180).zeroCrossing,true);
 assert.ok(sample(p,450).loadV>0,'next positive half needs synchronized new gate');
});

test('SC138 phase angles 0/45/90/135/170 alter calculated virtual RMS, not mains measurement',()=>{
 const p=clone(L.byId[id].project),rms=[];
 for(const alpha of [0,45,90,135,170]){part(p,'trg1').triggerAngleDeg=alpha;
  const r=sample(p,120);assert.equal(r.verified,true);rms.push(r.rmsV);}
 assert.ok(rms[0]>rms[1]&&rms[1]>rms[2]&&rms[2]>rms[3]&&rms[3]>=rms[4]);
 assert.ok(rms[0]<12&&rms[0]>0);assert.equal(rms[4],0);
});

test('SC138 all seven cold opens and invalid virtual AC/trigger parameters fail closed',()=>{
 for(const [route] of routes){const p=clone(L.byId[id].project);
  p.wires=p.wires.filter(w=>pair(w)!==route);
  const r=sample(p,120);assert.equal(r.verified,false,route);assert.equal(r.rmsV,0,route);}
 const invalid=[p=>part(p,'ac1').rmsVoltage=230,p=>part(p,'ac1').frequencyHz=0,
  p=>part(p,'ac1').sourceEnabled=false,p=>part(p,'trg1').triggerAngleDeg=190,
  p=>part(p,'trg1').triggerEnabled=false,p=>part(p,'trg1').pulseWidthDeg=0,
  p=>part(p,'rg').resistance=0,p=>part(p,'h1').resistance=0];
 for(const mutate of invalid){const p=clone(L.byId[id].project);mutate(p);
  const r=sample(p,120);assert.equal(r.verified,false);assert.equal(r.rmsV,0);}
});

test('SC138 Native rejects gate/load/phase bypasses instead of falsely verified AC RMS',()=>{
 const shorts=[['trg1/OUT','ac1/AC'],['trg1/OUT','ac1/RET'],
  ['rg/1','rg/2'],['trg1/OUT','q1/G'],['q1/G','q1/A'],['q1/G','q1/K'],
  ['h1/X1','h1/X2'],['q1/G','ac1/RET'],['rg/1','ac1/RET'],
  ['rg/2','ac1/AC'],['q1/A','ac1/AC'],['h1/X1','q1/A'],
  ['trg1/OUT','trg1/AC'],['trg1/OUT','trg1/RET'],['rg/1','q1/G'],
  ['rg/2','trg1/OUT'],['q1/G','h1/X2'],['q1/A','q1/K'],
  ['ac1/AC','ac1/RET'],['trg1/AC','trg1/RET']];
 for(const [a,b] of shorts){const p=clone(L.byId[id].project);
  const [ac,ap]=a.split('/'),[bc,bp]=b.split('/');
  p.wires.push({id:'fault-'+shorts.indexOf(shorts.find(s=>s[0]===a&&s[1]===b)),
   from:{c:ac,p:ap},to:{c:bc,p:bp},role:'SIGNAL',color:'#8b5cf6',points:[]});
  const r=sample(p,120);assert.equal(r.verified,false,a+' → '+b);
  assert.equal(r.rmsV,0,'no fabricated RMS '+a+' → '+b);
  assert.equal(part(p,'h1')._active,false,'no fabricated active load '+a+' → '+b);
 }
});

test('SC138 Native still accepts electrically equivalent junction-routed source wiring',()=>{
 const p=clone(L.byId[id].project),w=p.wires.shift();
 p.junctions.push({id:'sc138-j',x:200,y:250});
 p.wires.unshift({...w,id:'sc138-jb',from:{j:'sc138-j'},to:w.to},
  {...w,id:'sc138-ja',from:w.from,to:{j:'sc138-j'}});
 const r=sample(p,120);
 assert.equal(p.wires.length,8);assert.equal(r.verified,true);
 assert.ok(r.rmsV>5&&r.rmsV<6,'junction is same valid AC network, not a bypass');
});

test('SC138 same-now, SaveAs/parse and Native STOP clear preserve virtual phase truth',()=>{
 const original=L.byId[id].project,p=Projects.parse(JSON.stringify(Projects.editableCopy(original)));
 assert.notEqual(p.projectId,original.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.tutorialLesson.id,id);assert.equal(p.wires.length,7);
 const a=sample(p,120),b=sample(p,120);
 assert.equal(a.verified,true);assert.equal(a.rmsV,b.rmsV);
 assert.equal(a.loadV,b.loadV);assert.ok(part(p,'trg1')._sc15Wave.length);
 Native.clear(p);assert.equal(part(p,'trg1')._sc15Wave,undefined);
 assert.equal(part(p,'h1')._sc15OutputRmsV,undefined);
 const c=sample(p,180);assert.equal(c.loadV,0);
});

test('SC138 seven source terminal explanations name distinct real electrical roles',()=>{
 const p=L.byId[id].project;
 for(const [route] of routes){const w=p.wires.find(w=>pair(w)===route);
  assert.ok(w&&w.tutorialWhy.length>30,route);
  const a=route.split('>')[0],b=route.split('>')[1];
  const why=w.tutorialWhy.toLowerCase();
  assert.ok(why.includes(a.toLowerCase())||why.includes(b.toLowerCase()),route+' generic source reason');
 }
 assert.equal(new Set(p.wires.map(w=>w.tutorialWhy)).size,7,'seven generic identical source explanations');
});

test('SC138 final pedagogy keeps four original steps, teaches 7/7 AC SCR/RMS/zero crossing',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=12);
 for(const marker of ['AC1','TRG1','RG','Q1/G','Q1/A','Q1/K','H1','45°','90°','135°','sıfır','negatif'])
  assert.ok(l.beginnerSteps.join(' ').toLowerCase().includes(marker.toLowerCase()),marker);
 for(const [route] of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(a=>a[1]));
 assert.match(l.quiz.question,/SCR|tristör|AC|faz|RMS/i);
 assert.match(l.quiz.why,/sıfır|gate|yarım|faz|RMS/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 for(const flag of ['physicalAcceptance','manufacturerCalibrationVerified',
  'windowsVisualAcceptance','independentPedagogicalAcceptance','simulationAcceptance',
  'visualAcceptance','nativeDynamicAcceptance','manufacturerGeometryAccepted'])
  assert.equal(l.pedagogyReview[flag],false,flag);
});

test('SC138 fail-closed final guard rejects canonical source, bypass, lesson and fake acceptance mutants',()=>{
 const bad=[['230V',l=>part(l.project,'ac1').rmsVoltage=230],
  ['50Hz to 60Hz',l=>part(l.project,'ac1').frequencyHz=60],
  ['source disabled',l=>part(l.project,'ac1').sourceEnabled=false],
  ['phase trigger 45',l=>part(l.project,'trg1').triggerAngleDeg=45],
  ['phase trigger invalid',l=>part(l.project,'trg1').triggerAngleDeg=190],
  ['phase pulse changed',l=>part(l.project,'trg1').pulseWidthDeg=40],
  ['trigger disabled',l=>part(l.project,'trg1').triggerEnabled=false],
  ['RG short',l=>part(l.project,'rg').resistance=0],
  ['H1 open',l=>part(l.project,'h1').resistance=10000],
  ['wrong Q1 model',l=>part(l.project,'q1').typeId='mq07-scr-virtual'],
  ['project ID spoof',l=>l.project.projectId='forged'],
  ['all marker spoof',l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FAKE';part(l.project,'q1').typeId='resistor';}],
  ['workspace',l=>l.project.workspaceMode='wiring'],
  ['delete source step',l=>l.steps.pop()],
  ['remove material',l=>l.materials.pop()],
  ['material replaced',l=>l.materials[3].typeId='resistor'],
  ['alter beginner',l=>l.beginnerSteps.pop()],
  ['relay quiz',l=>l.quiz.question='Röle bobini gerçek kabul PASS'],
  ['wrong quiz answer',l=>l.quiz.answer=2],
  ['unsafe safety',l=>l.safety='Gerçek 230 V şebeke ve TYN612RG fiziksel PASS'],
  ['practice erased',l=>l.practiceGuide.steps=[]],
  ['physical forged',l=>l.pedagogyReview.physicalAcceptance=true],
  ['Windows forged',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['native forged',l=>l.pedagogyReview.simulationAcceptance=true],
  ['manufacturer forged',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['geometry forged',l=>l.pedagogyReview.manufacturerGeometryAccepted=true],
  ['zero crossing absent',l=>l.pedagogyReview.acSc15Virtual.zeroCrossing=false],
  ['AC isolation absent',l=>l.pedagogyReview.acSc15Virtual.isolatedLowVoltage=false],
  ['waveform absent',l=>l.pedagogyReview.acSc15Virtual.waveform=false],
  ['substitution allowed',l=>l.pedagogyReview.noSubstitute=false],
  ...parts.flatMap(([key])=>[['ref '+key,l=>part(l.project,key).ref='FAKE'],
   ['type '+key,l=>part(l.project,key).typeId=part(l.project,key).typeId==='resistor'?'push-no':'resistor']]),
  ...routes.flatMap((_,i)=>[['pin '+i,l=>l.project.wires[i].to.p='BAD'],
   ['role '+i,l=>l.project.wires[i].role='CONTROL'],
   ['color '+i,l=>l.project.wires[i].color='#abcdef']]),
  ['remove wire',l=>l.project.wires.pop()],
  ['AC-RET short',l=>l.project.wires.push({from:{c:'ac1',p:'AC'},to:{c:'ac1',p:'RET'},role:'L1',color:'#e53935'})]
 ];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of bad){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC138 canonical|review required/,name+' falsely accepted');}
 const outline=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(outline),'same-ID old conceptual quiz must stay separate');
});

test('SC138 old same-ID outline, separate AC donor and SC137/SC139 remain untouched',()=>{
 const old=require('../dist/tutorial-source-outline.js').byId[id];
 assert.equal(old.kind,'quiz');assert.equal(old.project.components.length,3);
 assert.equal(old.project.wires.length,3);
 assert.equal(old.project.components[0].typeId,'supply-1p');
 assert.equal(L.byId['electronic-switching-outline-046'].project.wires.length,7);
 assert.equal(L.byId['electronic-switching-src-14'].project.wires.length,7);
 assert.equal(L.byId['electronic-switching-src-16'].project.wires.length,7);
});
