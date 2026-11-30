'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog();
const id='electronic-switching-src-13',clone=x=>JSON.parse(JSON.stringify(x));
const guideCode=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guideCode.match(/const ids=(\[[^\n]+\]);/)[1]);
const parts=[['g1','arduino-bench-supply','G1'],['sw','push-no','S1'],
 ['rg','resistor','RG'],['q1','tyn612rg-scr','Q1'],['h1','standard-light','H1']];
const routes=[['g1/P>sw/13','DC+','#8b5a2b'],['sw/14>rg/1','SIGNAL','#8b5cf6'],
 ['rg/2>q1/G','SIGNAL','#8b5cf6'],['g1/P>h1/X1','DC+','#8b5a2b'],
 ['h1/X2>q1/A','CONTROL','#808080'],['q1/K>g1/M','0V','#111827']];
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const part=(p,key)=>p.components.find(c=>c.id===key);
const fresh=()=>{const x={byId:{...L.byId}};for(const lessonId of ids)x.byId[lessonId]=clone(L.byId[lessonId]);return x;};
function guide(x){vm.runInNewContext(guideCode,{window:{DTSTutorialLessons:x}});return x.byId[id];}
function frame(p,pressed,now){part(p,'sw').state=pressed;const r=Native.solve(p,defs,{now});
 assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,'native '+now);
 const q=part(p,'q1');return {on:!!part(p,'h1')._active,latch:!!q._scrLatched,
  gate:Number(q._scrGateVoltage),current:Number(q._scrHoldingCurrentA)};
}

test('SC136 canonical 5 TYN612RG catalog devices, 6 DC+/SIGNAL/load/0V terminal roles',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.title,'Tristörün DC’de tetiklenmesi');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(a=>a.slice(0,2)));
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');assert.equal(p.colorRoles['#8b5cf6'],'SIGNAL');
 assert.equal(p.colorRoles['#808080'],'CONTROL');assert.equal(p.colorRoles['#111827'],'0V');
 assert.equal(part(p,'g1').dcVoltage,12);assert.equal(part(p,'sw').state,false);
 assert.equal(part(p,'rg').resistance,1000);assert.equal(part(p,'q1').mq07ScrHoldLesson,true);
 assert.equal(part(p,'h1').resistance,120);
 assert.deepEqual(clone(defs['tyn612rg-scr'].pins.map(p=>p.id)).sort(),['A','G','K']);
});

test('SC136 Native short gate pulse latches DC load after release without STOP',()=>{
 const p=clone(L.byId[id].project),off=frame(p,false,0),pulse=frame(p,true,250),release=frame(p,false,500);
 assert.equal(off.on,false);assert.equal(off.latch,false);assert.equal(off.gate,0);
 assert.equal(pulse.on,true);assert.equal(pulse.latch,true);
 assert.ok(pulse.gate>=.7);assert.ok(pulse.current>=defs['tyn612rg-scr'].holdingCurrent);
 assert.equal(release.on,true);assert.equal(release.latch,true);assert.equal(release.gate,0);
 assert.ok(Math.abs(release.current-.1)<1e-6,'virtual ideal 12/120 A, not measured SCR current');
});

test('SC136 Native disconnected gate and load before trigger, interrupted latch and retrigger',()=>{
 for(const route of routes.map(r=>r[0])){
  const p=clone(L.byId[id].project);p.wires=p.wires.filter(w=>pair(w)!==route);
  assert.equal(frame(p,true,250).on,false,route+' cannot energize load from cold');
 }
 for(const route of ['g1/P>h1/X1','h1/X2>q1/A','q1/K>g1/M']){
  const p=clone(L.byId[id].project);frame(p,true,0);frame(p,false,250);
  const saved=p.wires;p.wires=p.wires.filter(w=>pair(w)!==route);
  assert.equal(frame(p,false,500).on,false);assert.equal(part(p,'q1')._scrLatched,false);
  p.wires=saved;assert.equal(frame(p,false,750).on,false,'no STARTless auto-rearm '+route);
  assert.equal(frame(p,true,1000).on,true);
 }
 const p=clone(L.byId[id].project);frame(p,true,250);frame(p,false,500);
 p.wires=p.wires.filter(w=>pair(w)!=='rg/2>q1/G');
 assert.equal(frame(p,false,750).on,true,'gate break alone is not anode STOP');
});

test('SC136 S1 bypass and SCR A–K bypass can energize H1 without S1 command',()=>{
 const bridgedSwitch=clone(L.byId[id].project);
 bridgedSwitch.wires.push({id:'fault-sw-bypass',from:{c:'sw',p:'13'},to:{c:'sw',p:'14'},
  role:'SIGNAL',color:'#8b5cf6',points:[]});
 const forced=frame(bridgedSwitch,false,0);
 assert.equal(forced.on,true);assert.equal(forced.latch,true,'switch bypass can trigger SCR');
 const bridgedScr=clone(L.byId[id].project);
 bridgedScr.wires.push({id:'fault-scr-bypass',from:{c:'q1',p:'A'},to:{c:'q1',p:'K'},
  role:'CONTROL',color:'#808080',points:[]});
 const bypass=frame(bridgedScr,false,0);
 assert.equal(bypass.on,true);assert.equal(bypass.latch,false,'load can energize without SCR gate/latch');
 const observed=clone(L.byId[id].project);frame(observed,false,0);
 frame(observed,true,100);assert.equal(frame(observed,false,150).on,true,'observed short pulse latches');
 const missed=clone(L.byId[id].project);frame(missed,false,0);
 assert.equal(frame(missed,false,150).on,false,'unobserved short pulse cannot be reconstructed');
});

test('SC136 virtual holding threshold does not imply manufacturer calibrated latching',()=>{
 const p=clone(L.byId[id].project),q=defs['tyn612rg-scr'];
 assert.ok(q.holdingCurrent>0&&q.gateTriggerVoltage>0);
 part(p,'h1').resistance=1000;
 assert.equal(frame(p,true,0).on,true);assert.equal(frame(p,false,250).on,false);
 assert.equal(L.byId[id].pedagogyReview.dynamicLatchingAccepted,false);
 assert.equal(L.byId[id].pedagogyReview.manufacturerGeometryAccepted,false);
 assert.equal(L.byId[id].pedagogyReview.scrVirtual.manufacturerCalibrated,false);
});

test('SC136 SaveAs/parse, same-now solve, STOP reset and adjoining SC137 anode STOP',()=>{
 const original=L.byId[id].project,p=Projects.parse(JSON.stringify(Projects.editableCopy(original)));
 assert.notEqual(p.projectId,original.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.tutorialLesson.id,id);assert.equal(p.components.length,5);assert.equal(p.wires.length,6);
 const a=frame(p,true,250),b=frame(p,true,250);assert.deepEqual(a,b);
 frame(p,false,500);Native.clear(p);assert.equal(part(p,'q1')._scrLatched,undefined);
 assert.equal(frame(p,false,750).on,false);
 const stop=clone(L.byId['electronic-switching-src-14'].project);
 assert.equal(stop.wires.length,7);assert.ok(stop.components.some(c=>c.id==='sp'&&c.typeId==='push-nc'));
});

test('SC136 final lesson teaches all six routes, SCR latch versus anode interruption, not relay quiz',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=11);
 for(const marker of ['S1','RG','Q1/G','Q1/A','Q1/K','H1','bırak','kes','yeniden','STOP'])
  assert.ok(l.beginnerSteps.join(' ').includes(marker),marker);
 for(const [route] of routes)
  assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(a=>a[1]));
 assert.match(l.quiz.question,/SCR|tristör|gate|anot|tutma/i);
 assert.match(l.quiz.why,/gate|akım|katot|tutma/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 for(const flag of ['physicalAcceptance','manufacturerCalibrationVerified','windowsVisualAcceptance',
  'independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance','nativeDynamicAcceptance'])
  assert.equal(l.pedagogyReview[flag],false,flag);
 assert.equal(l.pedagogyReview.dynamicLatchingAccepted,false);
 assert.equal(l.pedagogyReview.manufacturerGeometryAccepted,false);
});

test('SC136 final authored guard fails closed for source and forged acceptance mutations',()=>{
 const mutations=[
  ['12V to 24V',l=>part(l.project,'g1').dcVoltage=24],
  ['disabled source',l=>part(l.project,'g1').sourceEnabled=false],
  ['S1 NC',l=>part(l.project,'sw').typeId='push-nc'],
  ['S1 initially closed',l=>part(l.project,'sw').state=true],
  ['RG short',l=>part(l.project,'rg').resistance=0],
  ['SCR other kind',l=>part(l.project,'q1').typeId='irf540n-mosfet'],
  ['SCR marker lost',l=>part(l.project,'q1').mq07ScrHoldLesson=false],
  ['load short',l=>part(l.project,'h1').resistance=0],
  ['project ID',l=>l.project.projectId='forged'],
  ['all markers forged',l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FORGED';part(l.project,'q1').typeId='resistor';}],
  ['workspace',l=>l.project.workspaceMode='wiring'],
  ['added SCR bypass',l=>l.project.wires.push({from:{c:'q1',p:'A'},to:{c:'q1',p:'K'},role:'CONTROL',color:'#808080'})],
  ['deleted wire',l=>l.project.wires.pop()],
  ['material missing',l=>l.materials.pop()],
  ['bad material',l=>l.materials[3].typeId='resistor'],
  ['wrong lesson step',l=>l.steps[2].to.p='A'],
  ['short beginner',l=>l.beginnerSteps.pop()],
  ['quiz forged',l=>l.quiz.answer=2],
  ['bad quiz rationale',l=>l.quiz.why='Röle bobini'],
  ['unsafe physical text',l=>l.safety='Gerçek 230 V AC SCR güvenlik PASS'],
  ['physical PASS forged',l=>l.pedagogyReview.physicalAcceptance=true],
  ['Windows PASS forged',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['geometry PASS forged',l=>l.pedagogyReview.manufacturerGeometryAccepted=true],
  ['manufacturer PASS forged',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['real dynamic PASS forged',l=>l.pedagogyReview.dynamicLatchingAccepted=true],
  ['independent PASS forged',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['native PASS forged',l=>l.pedagogyReview.simulationAcceptance=true],
  ['invented SCR threshold acceptance',l=>l.pedagogyReview.scrVirtual.manufacturerCalibrated=true],
  ...parts.flatMap(([key])=>[['ref '+key,l=>part(l.project,key).ref='FAKE'],
   ['type '+key,l=>part(l.project,key).typeId=part(l.project,key).typeId==='resistor'?'push-no':'resistor']]),
  ...routes.flatMap((_,i)=>[['wire terminal '+i,l=>l.project.wires[i].to.p='BAD'],
   ['wire role '+i,l=>l.project.wires[i].role='L1'],
   ['wire color '+i,l=>l.project.wires[i].color='#abcdef']])
 ];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of mutations){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC136 canonical|review required/,name+' falsely accepted');
 }
 const outline=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(outline),'older three-device same ID concept remains unchanged');
});

test('SC136 old conceptual outline remains separate from real authored SCR and donor reuse',()=>{
 const old=require('../dist/tutorial-source-outline.js').byId[id];
 assert.equal(old.kind,'quiz');assert.equal(old.project.wires.length,3);
 assert.equal(old.project.components.length,3);assert.equal(old.project.components[0].typeId,'supply-1p');
 assert.equal(L.byId[id].project.components.length,5);
 assert.equal(L.byId['electronic-switching-outline-044'].project.wires.length,6);
});
