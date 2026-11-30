'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const Projects=require('../dist/project-store.js');
const source=QA.curriculum(),defs=QA.catalog();
const id='electronic-switching-src-11',clone=x=>JSON.parse(JSON.stringify(x));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const comp=(p,key)=>p.components.find(c=>c.id===key);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[['g1','arduino-bench-supply','G1'],['pwm1','virtual-pwm-generator-v1','PWM1'],
 ['rg','resistor','RG'],['rp','resistor','RP'],['q1','irf540n-mosfet','Q1'],
 ['m1','motor-dc','M1'],['vg','unit-ut33d-plus','VG'],
 ['vgr','test-probe-red','PR'],['vgb','test-probe-black','PB']];
const routes=[
 ['g1/P>pwm1/V+','DC+','#b57b40'],['pwm1/GND>g1/M','0V','#111827'],
 ['pwm1/OUT>rg/1','SIGNAL','#8b5cf6'],['rg/2>q1/G','SIGNAL','#8b5cf6'],
 ['rp/1>q1/G','SIGNAL','#8b5cf6'],['rp/2>g1/M','0V','#111827'],
 ['q1/S>g1/M','0V','#111827'],['g1/P>m1/+','DC+','#b57b40'],
 ['m1/−>q1/D','CONTROL','#808080'],
 ['vg/V>vgr/PLUG','MEASURE','#e53935'],
 ['vg/COM>vgb/PLUG','MEASURE','#111827']
];
function fresh(){const L={byId:{...source.byId}};for(const lessonId of ids)L.byId[lessonId]=clone(source.byId[lessonId]);return L;}
function guide(L){vm.runInNewContext(guidance,{window:{DTSTutorialLessons:L}});return L.byId[id];}
function solve(p,now){const r=Native.solve(p,defs,{now});
 assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,'native stable at '+now);
 return {fet:!!comp(p,'q1')._mosfetOn,motor:!!comp(p,'m1')._active,
  vg:clone(comp(p,'vg')._meter),spin:Number(comp(p,'m1')._spin)||0};
}
function pwmUi(p){const w={DTSTutorialLessons:source,CCSSimulation:Native,
 document:{readyState:'loading',addEventListener(){},querySelector(){return null}},
 DTSEditor:{byId:defs,getProject(){return p},render(){}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/tutorial-mode.js'),'utf8'),
  {window:w},{filename:'tutorial-mode.js'});
 return w.DTSTutorialMode;
}

test('SC134 authored 9 devices, 11 terminal wires and separated motor return, measurement roles',()=>{
 const l=source.byId[id],p=l.project;
 assert.equal(l.kind,'wiring');assert.equal(l.title,'MOSFET ile DC motor hız kontrolü');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(x=>x.slice(0,2)));
 assert.equal(p.colorRoles['#808080'],'CONTROL');
 for(const [key,param,value] of [['g1','dcVoltage',12],['pwm1','frequencyHz',1000],
  ['pwm1','dutyPercent',50],['rg','resistance',1000],['rp','resistance',100000],
  ['vg','meterPosition',3]])assert.equal(comp(p,key)[param],value);
 for(const [key,pin] of [['vgr','G'],['vgb','S']])
  assert.deepEqual(clone(comp(p,key).probeTarget),{c:'q1',p:pin});
});

test('SC134 native 1 kHz duty 0/50/100 and .0/.25/.75 ms phases never assert physical RPM',()=>{
 for(const [duty,sequence] of [[0,[false,false,false]],
  [50,[true,true,false]],[100,[true,true,true]]]){
  const p=clone(source.byId[id].project);comp(p,'pwm1').dutyPercent=duty;
  for(let j=0;j<3;j++){
   const s=solve(p,[0,.25,.75][j]);assert.equal(s.fet,sequence[j],duty+' FET '+j);
   assert.equal(s.motor,sequence[j],duty+' motor '+j);
   assert.equal(s.vg.warning,'');
   if(sequence[j])assert.ok(s.vg.value>11.8&&s.vg.value<12);
   else assert.ok(Math.abs(s.vg.value)<.01);
  }
  assert.equal(comp(p,'m1').realRpm,undefined,'actual RPM is not solved');
 }
});

test('SC134 probe TIP loss and invalid contacts show OL, same-node genuine 0 V remains valid',()=>{
 for(const [key,target] of [['vgr',null],['vgb',null],
  ['vgr',{c:'q1',p:'BAD'}],['vgb',{c:'ghost',p:'S'}]]){
  const p=clone(source.byId[id].project);comp(p,key).probeTarget=target;
  const s=solve(p,.25);assert.equal(s.vg.display,'OL',key);
  assert.equal(s.vg.value,null);assert.match(s.vg.warning,/prob|temas|uç/i);
  assert.ok(s.motor,'measurement contact may not interrupt drive');
 }
 const p=clone(source.byId[id].project);comp(p,'vgr').probeTarget={c:'q1',p:'S'};
 const s=solve(p,.25);assert.ok(Math.abs(s.vg.value)<.01);
 assert.equal(s.vg.warning,'');assert.equal(s.motor,true);
});

test('SC134 open meter PLUG shows OL, reversed tips retain negative voltage',()=>{
 const p=clone(source.byId[id].project);
 p.wires=p.wires.filter(w=>pair(w)!=='vg/COM>vgb/PLUG');
 const open=solve(p,.25);assert.equal(open.vg.display,'OL');
 assert.match(open.vg.warning,/prob|yuva|temas/i);
 const swapped=clone(source.byId[id].project),t=comp(swapped,'vgr').probeTarget;
 comp(swapped,'vgr').probeTarget=comp(swapped,'vgb').probeTarget;
 comp(swapped,'vgb').probeTarget=t;
 const reverse=solve(swapped,.25);assert.ok(reverse.vg.value< -11.8);
});

test('SC134 open gate/motor and RP return distinguish ideal states from physical OFF reliability',()=>{
 for(const route of ['rg/2>q1/G','g1/P>m1/+','m1/−>q1/D']){
  const p=clone(source.byId[id].project);p.wires=p.wires.filter(w=>pair(w)!==route);
  const s=solve(p,.25);assert.equal(s.motor,false,route);
 }
 const rp=clone(source.byId[id].project);rp.wires=rp.wires.filter(w=>pair(w)!=='rp/2>g1/M');
 assert.equal(solve(rp,.25).motor,true);
 assert.equal(source.byId[id].pedagogyReview.mq05PwmVirtual.realRpmModel,false);
 assert.equal(source.byId[id].pedagogyReview.mq05PwmVirtual.motorSpeedVerified,false);
 const bypass=clone(source.byId[id].project);
 bypass.wires.push({id:'test-bypass',from:{c:'q1',p:'D'},to:{c:'q1',p:'S'},role:'CONTROL',points:[]});
 comp(bypass,'pwm1').dutyPercent=0;
 assert.equal(solve(bypass,0).motor,true,'D-S bypass is a hazard despite duty 0');
});

test('SC134 PWM teaching action must reject open gate/motor, floating RP, bypass and disconnected tips',()=>{
 const faults=[
  ['gate',p=>p.wires=p.wires.filter(w=>pair(w)!=='rg/2>q1/G')],
  ['motor+',p=>p.wires=p.wires.filter(w=>pair(w)!=='g1/P>m1/+')],
  ['motor-',p=>p.wires=p.wires.filter(w=>pair(w)!=='m1/−>q1/D')],
  ['floating RP',p=>p.wires=p.wires.filter(w=>pair(w)!=='rp/2>g1/M')],
  ['D-S bypass',p=>p.wires.push({id:'test-bypass',from:{c:'q1',p:'D'},to:{c:'q1',p:'S'},role:'CONTROL',points:[]})],
  ['red tip',p=>comp(p,'vgr').probeTarget=null],
  ['black tip',p=>comp(p,'vgb').probeTarget={c:'q1',p:'BAD'}],
  ['red plug',p=>p.wires=p.wires.filter(w=>pair(w)!=='vg/V>vgr/PLUG')]
 ];
 for(const [name,mutate] of faults){const p=clone(source.byId[id].project);mutate(p);
  const result=pwmUi(p).setSc11PwmDuty(p,100);
  assert.equal(result,false,name+' cannot be successful PWM lesson');
  assert.match(p.tutorialLesson.lastFeedback,/uyuşm|beklen|hata|inceleme|doğrulanam|kontrol|temas/i);
 }
 const canonical=clone(source.byId[id].project),ui=pwmUi(canonical);
 for(const duty of [0,50,100,0])assert.equal(ui.setSc11PwmDuty(canonical,duty),true);
 for(const invalid of [null,'',false,' ',undefined,NaN,101,-1])
  assert.equal(ui.setSc11PwmDuty(canonical,invalid),false,'invalid duty '+String(invalid));
});

test('SC134 Save As/parse, same-now idempotence and STOP clear PWM without SC132 timing contamination',()=>{
 const original=clone(source.byId[id].project),p=Projects.parse(JSON.stringify(Projects.editableCopy(original)));
 assert.notEqual(p.projectId,original.projectId);assert.equal(p.tutorialLesson.id,id);
 assert.equal(Projects.isProtected(p),false);assert.equal(p.components.length,9);assert.equal(p.wires.length,11);
 comp(p,'pwm1').dutyPercent=50;
 const a=solve(p,.25),b=solve(p,.25);assert.deepEqual(b,a);
 assert.equal(solve(p,.75).motor,false);assert.equal(solve(p,1.25).motor,true);
 assert.equal(comp(p,'q1')._sc132PreviousState,undefined);
 Native.clear(p);assert.equal(comp(p,'m1')._active,false);
 assert.equal(comp(p,'m1')._sc11SpeedPercent,undefined);
 assert.equal(solve(p,.75).motor,false);
});

test('SC134 final teaching tracks all 11 wires, native PWM experiment, gate and motor constraints',()=>{
 const L=fresh(),before=clone(L.byId[id]),l=guide(L);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.ok(l.beginnerSteps.length>=11);
 for(const marker of ['PWM1','RG','RP','Q1/G','M1','VG','0,25','0,75','STOP'])
  assert.ok(l.beginnerSteps.join(' ').includes(marker),marker);
 assert.ok(!/kablolu bir laboratuvar ağı olmadığını|simülasyonu yoksa/.test(l.beginnerSteps.join(' ')));
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 for(const route of routes)assert.ok(l.practiceGuide.steps.some(s=>s.includes(route[0].replace('>',' → '))),route[0]);
 assert.equal(l.practiceGuide.fullyRich,true);
 assert.match(l.quiz.question,/PWM|duty|MOSFET|motor/i);
 assert.match(l.quiz.why,/gate|duty|periyot|motor|PWM/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 for(const key of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance'])
  assert.equal(l.pedagogyReview[key],false,key);
 assert.equal(l.pedagogyReview.mq05PwmVirtual.realRpmModel,false);
 assert.equal(l.pedagogyReview.mq05PwmVirtual.motorSpeedVerified,false);
});

test('SC134 final guard rejects forged source topology, contacts, pedagogy or physical acceptance',()=>{
 const corruptions=[
  ['source 24V',l=>comp(l.project,'g1').dcVoltage=24],
  ['source disabled',l=>comp(l.project,'g1').sourceEnabled=false],
  ['frequency 500',l=>comp(l.project,'pwm1').frequencyHz=500],
  ['duty 100',l=>comp(l.project,'pwm1').dutyPercent=100],
  ['RG 0Ω',l=>comp(l.project,'rg').resistance=0],
  ['RP 0Ω',l=>comp(l.project,'rp').resistance=0],
  ['MOSFET replaced',l=>comp(l.project,'q1').typeId='j113-jfet'],
  ['marker lost',l=>comp(l.project,'q1').mq07MosfetHealth=false],
  ['VG OFF',l=>comp(l.project,'vg').meterPosition=0],
  ['red detached',l=>comp(l.project,'vgr').probeTarget=null],
  ['black invalid',l=>comp(l.project,'vgb').probeTarget={c:'q1',p:'D'}],
  ['project ID forged',l=>l.project.projectId='forged'],
  ['marker spoofed',l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FORGED';comp(l.project,'pwm1').typeId='resistor';}],
  ['mode mismatch',l=>l.project.workspaceMode='wiring'],
  ['wire removed',l=>l.project.wires.pop()],
  ['materials removed',l=>l.materials.pop()],
  ['wrong material',l=>l.materials[2].typeId='push-no'],
  ['wrong teaching step',l=>l.steps[3].to.p='BAD'],
  ['wrong quiz',l=>l.quiz.answer=2],
  ['generic relay quiz',l=>l.quiz.why='Röle bobini'],
  ['unsafe statement',l=>l.safety='Gerçek motor hız ve fiziksel PASS'],
  ['physical forged',l=>l.pedagogyReview.physicalAcceptance=true],
  ['windows forged',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['manufacturer forged',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['independent forged',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ['simulation forged',l=>l.pedagogyReview.simulationAcceptance=true],
  ['real RPM forged',l=>l.pedagogyReview.mq05PwmVirtual.realRpmModel=true],
  ['motor speed forged',l=>l.pedagogyReview.mq05PwmVirtual.motorSpeedVerified=true],
  ...parts.flatMap(([key])=>[
   ['ref '+key,l=>comp(l.project,key).ref='FAKE'],
   ['type '+key,l=>{const c=comp(l.project,key);c.typeId=c.typeId==='resistor'?'push-no':'resistor';}]]),
  ...routes.flatMap((_,j)=>[
   ['terminal '+j,l=>l.project.wires[j].to.p='BAD'],
   ['role '+j,l=>l.project.wires[j].role='L1'],
   ['color '+j,l=>l.project.wires[j].color='#abcdef']])
 ];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of corruptions){const L=fresh();mutate(L.byId[id]);
  assert.throws(()=>guide(L),/SC134 canonical|review required/,name+' falsely accepted');
 }
 const outline=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(outline),'same-ID conceptual Arduino/BJT outline remains separate');
});

test('SC134 neighboring SC133/SC132 functions remain scoped, never infer RPM or SC331 physical safety',()=>{
 const s=clone(source.byId['electronic-switching-src-10'].project),sw=comp(s,'sw');
 for(const [on,at] of [[false,0],[true,250],[false,500]]){
  sw.state=on;const r=Native.solve(s,defs,{now:at});assert.ok(r.stable);
  assert.equal(!!comp(s,'h1')._active,on);
 }
 const p=clone(source.byId[id].project);solve(p,.25);
 assert.equal(comp(p,'q1')._sc132PreviousState,undefined);
 assert.equal(source.byId[id].pedagogyReview.physicalAcceptance,false);
});
