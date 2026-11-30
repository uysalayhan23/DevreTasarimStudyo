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
const id='electronic-switching-src-14',clone=x=>JSON.parse(JSON.stringify(x));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const parts=[['g1','arduino-bench-supply','G1'],['sg','push-no','SG'],
 ['rg','resistor','RG'],['sp','push-nc','SP'],['q1','tyn612rg-scr','Q1'],
 ['h1','standard-light','H1']];
const routes=[['g1/P>sg/13','DC+','#8b5a2b'],
 ['sg/14>rg/1','SIGNAL','#8b5cf6'],['rg/2>q1/G','SIGNAL','#8b5cf6'],
 ['g1/P>sp/21','DC+','#8b5a2b'],['sp/22>h1/X1','CONTROL','#808080'],
 ['h1/X2>q1/A','CONTROL','#808080'],['q1/K>g1/M','0V','#111827']];
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const part=(p,key)=>p.components.find(c=>c.id===key);
const fresh=()=>{const x={byId:{...L.byId}};for(const key of ids)x.byId[key]=clone(L.byId[key]);return x;};
function guide(x){vm.runInNewContext(guidance,{window:{DTSTutorialLessons:x}});return x.byId[id];}
function frame(p,sg,sp,now){part(p,'sg').state=sg;part(p,'sp').state=sp;
 const r=Native.solve(p,defs,{now});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,'native '+now);
 const q=part(p,'q1');return {lamp:!!part(p,'h1')._active,latched:!!q._scrLatched,
  scr:!!q._thyristorOn,gate:Number(q._scrGateVoltage),current:Number(q._scrHoldingCurrentA)};
}

test('SC137 six real TYN612RG/NC21-22 parts and seven exact DC+/SIGNAL/CONTROL/0V leads',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.title,'Tristörün durdurulması');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(a=>a.slice(0,2)));
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');assert.equal(p.colorRoles['#8b5cf6'],'SIGNAL');
 assert.equal(p.colorRoles['#808080'],'CONTROL');assert.equal(p.colorRoles['#111827'],'0V');
 assert.equal(part(p,'g1').dcVoltage,12);assert.equal(part(p,'sg').state,false);
 assert.equal(part(p,'sp').state,false);assert.equal(part(p,'sg').typeId,'push-no');
 assert.equal(part(p,'sp').typeId,'push-nc');assert.equal(part(p,'rg').resistance,1000);
 assert.equal(part(p,'h1').resistance,120);assert.equal(part(p,'q1').mq07ScrHoldLesson,true);
 assert.deepEqual(clone(defs['tyn612rg-scr'].pins.map(p=>p.id)).sort(),['A','G','K']);
});

test('SC137 Native SG gate short pulse, release latch, SP NC21/22 STOP and retrigger',()=>{
 const p=clone(L.byId[id].project);
 const frames=[[false,false,0,false,false],[true,false,100,true,true],
  [false,false,150,true,true],[false,true,250,false,false],
  [false,false,350,false,false],[true,false,450,true,true]];
 for(const [sg,sp,now,lamp,latch] of frames){const s=frame(p,sg,sp,now);
  assert.equal(s.lamp,lamp,'lamp '+now);assert.equal(s.latched,latch,'latch '+now);
  if(now===100)assert.ok(s.gate>=.7&&s.current>=defs['tyn612rg-scr'].holdingCurrent);
  if(now===150)assert.equal(s.gate,0,'gate release is not anode STOP');
  if(now===250)assert.equal(s.current,0,'STOP opens anode current, not only gate');
 }
});

test('SC137 held SG while NC STOP releases can retrigger despite released latch',()=>{
 const p=clone(L.byId[id].project);
 frame(p,true,false,0);const stop=frame(p,true,true,250);
 assert.equal(stop.lamp,false);assert.equal(stop.latched,false);
 const rearm=frame(p,true,false,500);assert.equal(rearm.lamp,true);assert.equal(rearm.latched,true);
 const p2=clone(L.byId[id].project);frame(p2,true,false,0);
 frame(p2,false,true,250);const guarded=frame(p2,false,false,500);
 assert.equal(guarded.lamp,false);assert.equal(guarded.latched,false);
});

test('SC137 all seven leads fail cold open, gate open after latch differs from anode interruption',()=>{
 for(const route of routes.map(r=>r[0])){
  const p=clone(L.byId[id].project);p.wires=p.wires.filter(w=>pair(w)!==route);
  assert.equal(frame(p,true,false,250).lamp,false,'cold open '+route);
 }
 for(const route of ['g1/P>sp/21','sp/22>h1/X1','h1/X2>q1/A','q1/K>g1/M']){
  const p=clone(L.byId[id].project);frame(p,true,false,0);frame(p,false,false,250);
  const wires=p.wires;p.wires=p.wires.filter(w=>pair(w)!==route);
  const off=frame(p,false,false,500);assert.equal(off.lamp,false);assert.equal(off.latched,false);
  p.wires=wires;assert.equal(frame(p,false,false,750).lamp,false,'no spontaneous START after '+route);
  assert.equal(frame(p,true,false,1000).lamp,true,'new gate event '+route);
 }
 const gate=clone(L.byId[id].project);frame(gate,true,false,0);frame(gate,false,false,250);
 gate.wires=gate.wires.filter(w=>pair(w)!=='rg/2>q1/G');
 assert.equal(frame(gate,false,false,500).lamp,true,'latched SCR does not switch OFF on gate disconnection');
});

test('SC137 NC STOP and SG bypass plus A-K bypass reveal unsafe energization',()=>{
 const stopBypassed=clone(L.byId[id].project);frame(stopBypassed,true,false,0);
 stopBypassed.wires.push({id:'short-sp',from:{c:'sp',p:'21'},to:{c:'sp',p:'22'},role:'CONTROL',color:'#808080',points:[]});
 assert.equal(frame(stopBypassed,false,true,250).lamp,true,'NC STOP bypass defeats interruption');
 const gateBypassed=clone(L.byId[id].project);
 gateBypassed.wires.push({id:'short-sg',from:{c:'sg',p:'13'},to:{c:'sg',p:'14'},role:'SIGNAL',color:'#8b5cf6',points:[]});
 assert.equal(frame(gateBypassed,false,false,0).lamp,true,'gate bypass starts without SG');
 const scrBypassed=clone(L.byId[id].project);
 scrBypassed.wires.push({id:'short-ak',from:{c:'q1',p:'A'},to:{c:'q1',p:'K'},role:'CONTROL',color:'#808080',points:[]});
 const s=frame(scrBypassed,false,false,0);assert.equal(s.lamp,true);assert.equal(s.latched,false);
 const missed=clone(L.byId[id].project);frame(missed,false,false,0);
 assert.equal(frame(missed,false,false,250).lamp,false,'unobserved short gate pulse cannot be inferred');
});

test('SC137 30mA educational holding threshold, STOP clear, SaveAs/parse and same-now',()=>{
 const p=clone(L.byId[id].project);part(p,'h1').resistance=1000;
 assert.equal(frame(p,true,false,0).lamp,true);
 assert.equal(frame(p,false,false,250).lamp,false,'virtual 12mA is insufficient for hold');
 const original=L.byId[id].project,copy=Projects.parse(JSON.stringify(Projects.editableCopy(original)));
 assert.notEqual(copy.projectId,original.projectId);assert.equal(Projects.isProtected(copy),false);
 assert.equal(copy.tutorialLesson.id,id);assert.equal(copy.components.length,6);assert.equal(copy.wires.length,7);
 const a=frame(copy,true,false,250),b=frame(copy,true,false,250);assert.deepEqual(a,b);
 frame(copy,false,false,500);Native.clear(copy);assert.equal(part(copy,'q1')._scrLatched,undefined);
 assert.equal(frame(copy,false,false,750).lamp,false);
 assert.equal(L.byId[id].pedagogyReview.manufacturerGeometryAccepted,false);
 assert.equal(L.byId[id].pedagogyReview.dynamicLatchingAccepted,false);
});

test('SC137 final pedagogy gives all seven routes and SG versus NC SP STOP, not relay quiz',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=12);
 for(const marker of ['SG','SP','21/22','RG','Q1/G','Q1/A','Q1/K','H1','bırak','yeniden','STOP'])
  assert.ok(l.beginnerSteps.join(' ').includes(marker),marker);
 for(const [route] of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(a=>a[1]));
 assert.match(l.quiz.question,/SCR|tristör|gate|anot|STOP|21\/22/i);
 assert.match(l.quiz.why,/SG|SP|akım|tutma|gate/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 for(const flag of ['physicalAcceptance','manufacturerCalibrationVerified','windowsVisualAcceptance',
  'independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance','nativeDynamicAcceptance'])
  assert.equal(l.pedagogyReview[flag],false,flag);
 assert.equal(l.pedagogyReview.dynamicLatchingAccepted,false);
 assert.equal(l.pedagogyReview.manufacturerGeometryAccepted,false);
});

test('SC137 authored final guard rejects source, NC STOP pin, bad pedagogy and fake physical acceptance',()=>{
 const bad=[['12V to 24V',l=>part(l.project,'g1').dcVoltage=24],
  ['source disabled',l=>part(l.project,'g1').sourceEnabled=false],
  ['SG NO to NC',l=>part(l.project,'sg').typeId='push-nc'],
  ['SG initially pressed',l=>part(l.project,'sg').state=true],
  ['RG short',l=>part(l.project,'rg').resistance=0],
  ['SP NC to NO',l=>part(l.project,'sp').typeId='push-no'],
  ['SP initially pressed',l=>part(l.project,'sp').state=true],
  ['SCR model replaced',l=>part(l.project,'q1').typeId='mq07-scr-virtual'],
  ['SCR source marker missing',l=>part(l.project,'q1').mq07ScrHoldLesson=false],
  ['H1 short',l=>part(l.project,'h1').resistance=0],
  ['project ID forged',l=>l.project.projectId='forged'],
  ['all markers spoofed',l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FORGED';part(l.project,'q1').typeId='resistor';}],
  ['workspace altered',l=>l.project.workspaceMode='wiring'],
  ['SP21/22 bypass',l=>l.project.wires.push({from:{c:'sp',p:'21'},to:{c:'sp',p:'22'},role:'CONTROL',color:'#808080'})],
  ['SCR A-K bypass',l=>l.project.wires.push({from:{c:'q1',p:'A'},to:{c:'q1',p:'K'},role:'CONTROL',color:'#808080'})],
  ['remove last wire',l=>l.project.wires.pop()],
  ['remove material',l=>l.materials.pop()],
  ['fake material',l=>l.materials[4].typeId='resistor'],
  ['guide wrong',l=>l.steps[4].to.p='13'],
  ['beginner altered',l=>l.beginnerSteps.pop()],
  ['quiz altered',l=>l.quiz.answer=2],
  ['relay quiz why',l=>l.quiz.why='Röle bobini'],
  ['unsafe E-STOP acceptance',l=>l.safety='Gerçek fiziksel E-STOP PASS'],
  ['physical forged',l=>l.pedagogyReview.physicalAcceptance=true],
  ['Windows forged',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['manufacturer geometry forged',l=>l.pedagogyReview.manufacturerGeometryAccepted=true],
  ['dynamic manufacturer forged',l=>l.pedagogyReview.dynamicLatchingAccepted=true],
  ['manufacturer calibration forged',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['pedagogy accepted forged',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['native accepted forged',l=>l.pedagogyReview.simulationAcceptance=true],
  ['anode STOP absent',l=>l.pedagogyReview.scrStopVirtual.anodeInterruption=false],
  ['retrigger awareness absent',l=>l.pedagogyReview.scrStopVirtual.retriggerAfterStop=false],
  ...parts.flatMap(([key])=>[['ref '+key,l=>part(l.project,key).ref='FAKE'],
   ['type '+key,l=>part(l.project,key).typeId=part(l.project,key).typeId==='resistor'?'push-no':'resistor']]),
  ...routes.flatMap((_,i)=>[['pin '+i,l=>l.project.wires[i].to.p='BAD'],
   ['role '+i,l=>l.project.wires[i].role='L1'],
   ['color '+i,l=>l.project.wires[i].color='#abcdef']])
 ];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of bad){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC137 canonical|review required/,name+' falsely accepted');
 }
 const outline=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(outline),'same-ID old concept 3/3 remains separate');
});

test('SC137 preserves SC136 DC SCR, SC138 isolated AC SCR and two donor outlines',()=>{
 const old=require('../dist/tutorial-source-outline.js').byId[id];
 assert.equal(old.kind,'quiz');assert.equal(old.project.components.length,3);
 assert.equal(old.project.wires.length,3);assert.equal(old.project.components[0].typeId,'supply-1p');
 for(const donor of ['electronic-switching-outline-042','electronic-switching-outline-045']){
  assert.equal(L.byId[donor].project.wires.length,7,donor);
 }
 assert.equal(L.byId['electronic-switching-src-13'].project.wires.length,6);
 assert.equal(L.byId['electronic-switching-src-15'].project.wires.length,7);
 const p=clone(L.byId['electronic-switching-src-13'].project);
 part(p,'sw').state=true;assert.equal(Native.solve(p,defs,{now:250}).stable,true);
 assert.equal(part(p,'h1')._active,true);
});
