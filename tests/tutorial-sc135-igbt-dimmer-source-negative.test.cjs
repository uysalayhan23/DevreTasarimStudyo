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
const id='electronic-switching-src-12',clone=x=>JSON.parse(JSON.stringify(x));
const guideCode=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guideCode.match(/const ids=(\[[^\n]+\]);/)[1]);
const comp=(p,key)=>p.components.find(c=>c.id===key);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[['g1','arduino-bench-supply','G1'],['pwm1','virtual-pwm-generator-v1','PWM1'],
 ['rg','resistor','RG'],['rp','resistor','RP'],
 ['q1','fga25n120antd-igbt','Q1'],['h1','standard-light','H1']];
const routes=[
 ['g1/P>pwm1/V+','DC+','#8b5a2b'],['pwm1/GND>g1/M','0V','#111827'],
 ['pwm1/OUT>rg/1','SIGNAL','#8b5cf6'],['rg/2>q1/G','SIGNAL','#8b5cf6'],
 ['rp/1>q1/G','SIGNAL','#8b5cf6'],['rp/2>g1/M','0V','#111827'],
 ['q1/E>g1/M','0V','#111827'],['g1/P>h1/X1','DC+','#8b5a2b'],
 ['h1/X2>q1/C','CONTROL','#808080']
];
function fresh(){const x={byId:{...L.byId}};for(const lessonId of ids)x.byId[lessonId]=clone(L.byId[lessonId]);return x;}
function guide(x){vm.runInNewContext(guideCode,{window:{DTSTutorialLessons:x}});return x.byId[id];}
function solve(p,now){const r=Native.solve(p,defs,{now});
 assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,'native '+now);
 return {on:!!comp(p,'q1')._igbtOn,lamp:!!comp(p,'h1')._active,
  gate:comp(p,'q1')._sc12GateVoltage};
}
function ui(p){const clicks=[];const w={DTSTutorialLessons:L,CCSSimulation:Native,addEventListener(){},
 document:{readyState:'complete',addEventListener(type,fn){if(type==='click')clicks.push(fn)},querySelector(){return null}},
 DTSEditor:{byId:defs,getProject(){return p},render(){}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/tutorial-mode.js'),'utf8'),
  {window:w},{filename:'tutorial-mode.js'});
 assert.equal(clicks.length,1,'real SC135 UI click route installed');
 return {click(duty){const before=comp(p,'pwm1').dutyPercent;
  const btn={dataset:{sc12PwmDuty:duty}};
  clicks[0]({preventDefault(){},target:{closest(selector){return selector==='[data-sc12-pwm-duty]'?btn:null}}});
  return {changed:comp(p,'pwm1').dutyPercent!==before,feedback:p.tutorialLesson.lastFeedback};
 }};
}

test('SC135 authored six catalog devices, nine exact DC+/0V/SIGNAL/switched load wires',()=>{
 const l=L.byId[id],p=l.project;
 assert.equal(l.title,'IGBT ile dimmer');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(x=>x.slice(0,2)));
 assert.deepEqual(clone(defs['fga25n120antd-igbt'].pins.map(p=>p.id)),['G','C','E']);
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');assert.equal(p.colorRoles['#808080'],'CONTROL');
 for(const [key,param,value] of [['g1','dcVoltage',12],['pwm1','frequencyHz',1000],
  ['pwm1','dutyPercent',50],['rg','resistance',1000],['rp','resistance',100000],
  ['h1','resistance',120]])assert.equal(comp(p,key)[param],value);
 assert.equal(comp(p,'q1').mq07DcPwmDimmer,true);
 assert.equal(comp(p,'h1').mq07DcPwmLamp,true);
});

test('SC135 native 1kHz duty 0/25/50/75/100 exact phases and normalized brightness only',()=>{
 const phases=[0,.25,.6,.75];
 for(const [duty,states] of [[0,[false,false,false,false]],[25,[true,false,false,false]],
  [50,[true,true,false,false]],[75,[true,true,true,false]],[100,[true,true,true,true]]]){
  const p=clone(L.byId[id].project);comp(p,'pwm1').dutyPercent=duty;
  for(let i=0;i<phases.length;i++){
   const s=solve(p,phases[i]);assert.equal(s.on,states[i],duty+' GCE '+phases[i]);
   assert.equal(s.lamp,states[i],duty+' H1 '+phases[i]);
  }
  const r=Native.solveSc12DimmerCycle(p,defs,{now:250});
  assert.equal(r.verified,true);assert.equal(r.normalizedBrightnessPct,duty);
  assert.equal(comp(p,'h1')._sc12BrightnessPct,duty);
  assert.equal(comp(p,'h1').measuredLumens,undefined);
  assert.equal(L.byId[id].pedagogyReview.igbtVirtual.realAcDimmer,false);
 }
});

test('SC135 250ms point alias does not replace two-phase native cycle calculation',()=>{
 const p=clone(L.byId[id].project);comp(p,'pwm1').dutyPercent=50;
 for(const now of [0,250,500,750,1000]){
  const r=Native.solveSc12DimmerCycle(p,defs,{now});
  assert.equal(r.verified,true);assert.equal(r.normalizedBrightnessPct,50);
  assert.equal(r.highDrive,true);assert.equal(r.lowDrive,false);
 }
});

test('SC135 broken PWM/control/load and bypass expose electrical faults, not physical pass',()=>{
 for(const route of ['g1/P>pwm1/V+','pwm1/GND>g1/M','pwm1/OUT>rg/1',
  'rg/2>q1/G','g1/P>h1/X1','h1/X2>q1/C','q1/E>g1/M']){
  const p=clone(L.byId[id].project);p.wires=p.wires.filter(w=>pair(w)!==route);
  comp(p,'pwm1').dutyPercent=100;
  assert.equal(solve(p,.25).lamp,false,route);
  assert.equal(Native.solveSc12DimmerCycle(p,defs,{now:250}).normalizedBrightnessPct,0,route);
 }
 const rp=clone(L.byId[id].project);rp.wires=rp.wires.filter(w=>pair(w)!=='rp/2>g1/M');
 comp(rp,'pwm1').dutyPercent=100;assert.equal(solve(rp,.25).lamp,true);
 const bypass=clone(L.byId[id].project);
 bypass.wires.push({id:'test-ce-bypass',from:{c:'q1',p:'C'},to:{c:'q1',p:'E'},role:'CONTROL',points:[]});
 comp(bypass,'pwm1').dutyPercent=0;assert.equal(solve(bypass,0).lamp,true);
 assert.equal(L.byId[id].pedagogyReview.igbtVirtual.manufacturerCalibrated,false);
});

test('SC135 UI duty action rejects disconnected power/gate/RP, bypass and invalid inputs',()=>{
 const faults=[
  ['PWM supply',p=>p.wires=p.wires.filter(w=>pair(w)!=='g1/P>pwm1/V+')],
  ['PWM reference',p=>p.wires=p.wires.filter(w=>pair(w)!=='pwm1/GND>g1/M')],
  ['PWM OUT',p=>p.wires=p.wires.filter(w=>pair(w)!=='pwm1/OUT>rg/1')],
  ['gate',p=>p.wires=p.wires.filter(w=>pair(w)!=='rg/2>q1/G')],
  ['collector',p=>p.wires=p.wires.filter(w=>pair(w)!=='h1/X2>q1/C')],
  ['emitter',p=>p.wires=p.wires.filter(w=>pair(w)!=='q1/E>g1/M')],
  ['lamp supply',p=>p.wires=p.wires.filter(w=>pair(w)!=='g1/P>h1/X1')],
  ['RP return',p=>p.wires=p.wires.filter(w=>pair(w)!=='rp/2>g1/M')],
  ['collector emitter bypass',p=>p.wires.push({id:'test-ce-bypass',from:{c:'q1',p:'C'},to:{c:'q1',p:'E'},role:'CONTROL',points:[]})]
 ];
 for(const [name,mutate] of faults){const p=clone(L.byId[id].project);mutate(p);
  const a=ui(p).click('100');
  assert.equal(a.changed,false,name+' must not advance duty on unverifiable dimmer');
  assert.match(a.feedback,/uyuşm|beklen|hata|inceleme|doğrulanam|kontrol/i);
 }
 const p=clone(L.byId[id].project),mode=ui(p);
 for(const duty of ['0','25','50','75','100','50','0']){
  mode.click(duty);assert.equal(comp(p,'pwm1').dutyPercent,Number(duty));
  assert.match(p.tutorialLesson.lastFeedback,/PWM|IGBT|duty/i);
 }
 for(const invalid of [null,'',false,' ',undefined,NaN,'101','-1','24.5']){
  const before=comp(p,'pwm1').dutyPercent;mode.click(invalid);
  assert.equal(comp(p,'pwm1').dutyPercent,before,'invalid '+String(invalid));
 }
});

test('SC135 Save As/parse, same-now and STOP preserve scoped DC IGBT model',()=>{
 const original=clone(L.byId[id].project),p=Projects.parse(JSON.stringify(Projects.editableCopy(original)));
 assert.notEqual(p.projectId,original.projectId);assert.equal(p.tutorialLesson.id,id);
 assert.equal(Projects.isProtected(p),false);assert.equal(p.components.length,6);assert.equal(p.wires.length,9);
 const a=solve(p,.25),b=solve(p,.25);assert.deepEqual(a,b);
 const cycle=Native.solveSc12DimmerCycle(p,defs,{now:250});assert.equal(cycle.normalizedBrightnessPct,50);
 Native.clear(p);assert.equal(comp(p,'h1')._sc12BrightnessPct,undefined);
 assert.equal(comp(p,'h1')._sc12DimmerVerified,undefined);
 assert.equal(solve(p,.75).lamp,false);
 assert.equal(comp(p,'q1')._sc132PreviousState,undefined);
});

test('SC135 final pedagogy covers all nine authored routes, PWM vs AC and normalized light quiz',()=>{
 const x=fresh(),before=clone(x.byId[id]),l=guide(x);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,4)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=11);
 for(const marker of ['PWM1','RG','RP','Q1/G','Q1/C','Q1/E','H1','0,25','0,75','STOP'])
  assert.ok(l.beginnerSteps.join(' ').includes(marker),marker);
 for(const route of routes)
  assert.ok(l.practiceGuide.steps.some(s=>s.includes(route[0].replace('>',' → '))),route[0]);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 assert.match(l.quiz.question,/IGBT|PWM|duty|H1/i);
 assert.match(l.quiz.why,/PWM|gate|collector|emitter|duty|lümen/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 assert.equal(l.pedagogyReview.igbtVirtual.realAcDimmer,false);
 assert.equal(l.pedagogyReview.igbtVirtual.manufacturerCalibrated,false);
 for(const flag of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance'])
  assert.equal(l.pedagogyReview[flag],false,flag);
});

test('SC135 final guard rejects forged devices/routes/source, quiz and fake physical acceptance',()=>{
 const bad=[
  ['12V forged 24V',l=>comp(l.project,'g1').dcVoltage=24],
  ['source disabled',l=>comp(l.project,'g1').sourceEnabled=false],
  ['PWM 100Hz',l=>comp(l.project,'pwm1').frequencyHz=100],
  ['PWM initial 100%',l=>comp(l.project,'pwm1').dutyPercent=100],
  ['RG 0',l=>comp(l.project,'rg').resistance=0],
  ['RP 1k',l=>comp(l.project,'rp').resistance=1000],
  ['wrong IGBT',l=>comp(l.project,'q1').typeId='irf540n-mosfet'],
  ['IGBT marker lost',l=>comp(l.project,'q1').mq07DcPwmDimmer=false],
  ['lamp 10 ohms',l=>comp(l.project,'h1').resistance=10],
  ['lamp model marker lost',l=>comp(l.project,'h1').mq07DcPwmLamp=false],
  ['project id forged',l=>l.project.projectId='forged'],
  ['all markers spoofed',l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FORGED';comp(l.project,'pwm1').typeId='resistor';}],
  ['wrong workspace',l=>l.project.workspaceMode='wiring'],
  ['removed wire',l=>l.project.wires.pop()],
  ['removed material',l=>l.materials.pop()],
  ['bad material',l=>l.materials[4].typeId='resistor'],
  ['wrong step',l=>l.steps[5].to.p='BAD'],
  ['missing initial step',l=>l.beginnerSteps.pop()],
  ['generic quiz answer',l=>l.quiz.answer=2],
  ['relay quiz why',l=>l.quiz.why='Röle bobini'],
  ['unsafe AC 230 V',l=>l.safety='230 V AC gerçek dimmer fiziksel PASS'],
  ['physical forged',l=>l.pedagogyReview.physicalAcceptance=true],
  ['Windows forged',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['manufacturer forged',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['independent forged',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['simulation forged',l=>l.pedagogyReview.simulationAcceptance=true],
  ['fake real AC',l=>l.pedagogyReview.igbtVirtual.realAcDimmer=true],
  ['fake calibration',l=>l.pedagogyReview.igbtVirtual.manufacturerCalibrated=true],
  ['fake lumens',l=>l.pedagogyReview.igbtVirtual.normalizedBrightnessOnly=false],
  ...parts.flatMap(([key])=>[['ref '+key,l=>comp(l.project,key).ref='FAKE'],
   ['type '+key,l=>{const c=comp(l.project,key);c.typeId=c.typeId==='resistor'?'push-no':'resistor'}]]),
  ...routes.flatMap((_,i)=>[['pin '+i,l=>l.project.wires[i].to.p='BAD'],
   ['role '+i,l=>l.project.wires[i].role='L1'],
   ['color '+i,l=>l.project.wires[i].color='#abcdef']])
 ];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of bad){const x=fresh();mutate(x.byId[id]);
  assert.throws(()=>guide(x),/SC135 canonical|review required/,name+' wrongly accepted');
 }
 const outline=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(outline),'same ID three-device quiz outline remains separate');
});

test('SC135 preserves adjacent SC134 PWM motor duty and SC133 MOSFET OFF/ON/OFF',()=>{
 const motor=clone(L.byId['electronic-switching-src-11'].project);
 for(const duty of [0,50,100]){
  comp(motor,'pwm1').dutyPercent=duty;
  const r=Native.solveSc11Cycle(motor,defs,{now:250});
  assert.equal(r.valid,true);assert.equal(r.driveTargetPercent,duty);
 }
 const mosfet=clone(L.byId['electronic-switching-src-10'].project);
 for(const [on,now] of [[false,0],[true,250],[false,500]]){
  comp(mosfet,'sw').state=on;assert.equal(Native.solve(mosfet,defs,{now}).stable,true);
  assert.equal(!!comp(mosfet,'h1')._active,on);
 }
});
