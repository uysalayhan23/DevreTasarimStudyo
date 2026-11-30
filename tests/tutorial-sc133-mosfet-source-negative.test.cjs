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
const id='electronic-switching-src-10',clone=x=>JSON.parse(JSON.stringify(x));
const code=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(code.match(/const ids=(\[[^\n]+\]);/)[1]);
const comp=(p,key)=>p.components.find(c=>c.id===key);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[['g1','arduino-bench-supply','G1'],['sw','push-no','S1'],
 ['rg','resistor','RG'],['rp','resistor','RP'],['q1','irf540n-mosfet','Q1'],
 ['h1','standard-light','H1'],['vg','unit-ut33d-plus','VG'],
 ['vl','unit-ut33d-plus','VL'],['vg-red','test-probe-red','PRG'],
 ['vg-black','test-probe-black','PBG'],['vl-red','test-probe-red','PRL'],
 ['vl-black','test-probe-black','PBL']];
const routes=[
 ['g1/P>sw/13','DC+','#8b5a2b'],['sw/14>rg/1','CONTROL','#808080'],
 ['rg/2>q1/G','SIGNAL','#43a047'],['rp/1>q1/G','SIGNAL','#43a047'],
 ['rp/2>g1/M','0V','#111827'],['q1/S>g1/M','0V','#111827'],
 ['g1/P>h1/X1','DC+','#8b5a2b'],['h1/X2>q1/D','CONTROL','#808080'],
 ['vg/V>vg-red/PLUG','MEASURE','#e53935'],
 ['vg/COM>vg-black/PLUG','MEASURE','#111827'],
 ['vl/V>vl-red/PLUG','MEASURE','#e53935'],
 ['vl/COM>vl-black/PLUG','MEASURE','#111827']
];
function fresh(){const L={byId:{...source.byId}};for(const lessonId of ids)L.byId[lessonId]=clone(source.byId[lessonId]);return L;}
function guide(L){vm.runInNewContext(code,{window:{DTSTutorialLessons:L}});return L.byId[id];}
function solve(p,on,now=1000){comp(p,'sw').state=on;
 const r=Native.solve(p,defs,{now});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating);
 return {vg:clone(comp(p,'vg')._meter),vl:clone(comp(p,'vl')._meter),
  on:!!comp(p,'q1')._active,lamp:!!comp(p,'h1')._active};
}
function healthUi(p){const w={DTSTutorialLessons:source,CCSSimulation:Native,
 document:{readyState:'loading',addEventListener(){},querySelector(){return null}},
 DTSEditor:{byId:defs,getProject(){return p},render(){}}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/tutorial-mode.js'),'utf8'),
  {window:w},{filename:'tutorial-mode.js'});
 return w.DTSTutorialMode;
}

test('SC133 real authored 12V, 12 devices, 12 wires and distinct DC+/CONTROL roles',()=>{
 const l=source.byId[id],p=l.project;
 assert.equal(l.title,'MOSFET sağlamlık kontrolü');assert.equal(l.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(x=>x.slice(0,2)));
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');assert.equal(p.colorRoles['#808080'],'CONTROL');
 assert.equal(p.junctions.length,0);
 for(const [key,param,value] of [['g1','dcVoltage',12],['rg','resistance',1000],
  ['rp','resistance',100000],['h1','resistance',120],
  ['vg','meterPosition',3],['vl','meterPosition',3]])assert.equal(comp(p,key)[param],value);
 assert.equal(comp(p,'q1').mq07MosfetHealth,true);
 for(const [key,c,pin] of [['vg-red','q1','G'],['vg-black','q1','S'],
  ['vl-red','h1','X1'],['vl-black','h1','X2']])
  assert.deepEqual(clone(comp(p,key).probeTarget),{c,p:pin});
});

test('SC133 native OFF ON OFF: VG gate and VL load are independently measured',()=>{
 const p=clone(source.byId[id].project),off=solve(p,false,0),on=solve(p,true,250),again=solve(p,false,1250);
 assert.ok(!off.on&&!off.lamp&&Math.abs(off.vg.value)<.01&&Math.abs(off.vl.value)<.01);
 assert.ok(on.on&&on.lamp&&on.vg.value>11.8&&on.vg.value<12&&on.vl.value>11.9);
 assert.ok(!again.on&&!again.lamp&&Math.abs(again.vg.value)<.01&&Math.abs(again.vl.value)<.01);
 assert.equal(comp(p,'sw')._sc132PreviousState,undefined,'SC132 sampled RC state must not leak into SC133');
});

test('SC133 detached and invalid VG/VL TIP probes must show OL, not a false 0.00 V',()=>{
 for(const [key,target,meter] of [['vg-red',null,'vg'],['vg-black',null,'vg'],
  ['vl-red',null,'vl'],['vl-black',null,'vl'],
  ['vg-red',{c:'q1',p:'BAD'},'vg'],['vl-black',{c:'ghost',p:'X2'},'vl']]){
  const p=clone(source.byId[id].project);comp(p,key).probeTarget=target;
  const value=solve(p,true)[meter];assert.equal(value.display,'OL',key+' '+JSON.stringify(target));
  assert.match(value.warning,/prob|temas|uç/i);
 }
 const p=clone(source.byId[id].project);
 comp(p,'vg-red').probeTarget={c:'q1',p:'S'};
 const same=solve(p,true);assert.match(same.vg.display,/^0[.,]0+/);
 assert.equal(same.vg.warning,'');assert.ok(same.vl.value>11.9);
});

test('SC133 free TIP guard must preserve already-validated open PLUG and reversed signed readings',()=>{
 const p=clone(source.byId[id].project);
 p.wires=p.wires.filter(w=>pair(w)!=='vg/COM>vg-black/PLUG');
 const open=solve(p,true);assert.equal(open.vg.display,'OL');assert.match(open.vg.warning,/prob|yuva/i);
 assert.ok(open.vl.value>11.9);
 const reversed=clone(source.byId[id].project),r=comp(reversed,'vg-red').probeTarget;
 comp(reversed,'vg-red').probeTarget=comp(reversed,'vg-black').probeTarget;
 comp(reversed,'vg-black').probeTarget=r;
 const signed=solve(reversed,true);assert.ok(signed.vg.value< -11.8&&signed.vg.value> -12);
});

test('SC133 native bad gate and bypass are circuit faults, not physical MOSFET health diagnosis',()=>{
 const gate=clone(source.byId[id].project);
 gate.wires=gate.wires.filter(w=>pair(w)!=='rg/2>q1/G');
 const disconnected=solve(gate,true);
 assert.ok(!disconnected.on&&!disconnected.lamp&&Math.abs(disconnected.vl.value)<.01);
 const bypass=clone(source.byId[id].project);
 bypass.wires.push({id:'test-bypass',from:{c:'q1',p:'D'},to:{c:'q1',p:'S'},role:'CONTROL',points:[]});
 const bridged=solve(bypass,false);
 assert.equal(bridged.on,false);assert.equal(bridged.lamp,true);assert.ok(bridged.vl.value>11.9);
});

test('SC133 RP return loss and open drain load expose ideal-model limits, not a safe device verdict',()=>{
 const missingPullDown=clone(source.byId[id].project);
 missingPullDown.wires=missingPullDown.wires.filter(w=>pair(w)!=='rp/2>g1/M');
 const on=solve(missingPullDown,true,250),released=solve(missingPullDown,false,500);
 assert.ok(on.vg.value>11.8&&on.lamp);
 assert.ok(Number.isFinite(released.vg.value),'numeric result exists, but floating gate physics is unmodeled');
 const brokenDrain=clone(source.byId[id].project);
 brokenDrain.wires=brokenDrain.wires.filter(w=>pair(w)!=='h1/X2>q1/D');
 const measured=solve(brokenDrain,true);
 assert.ok(measured.vg.value>11.8&&!measured.lamp&&Math.abs(measured.vl.value)<.01);
 assert.equal(source.byId[id].pedagogyReview.mosfetHealthVirtual.realManufacturerDiagnosis,false);
 assert.equal(source.byId[id].pedagogyReview.physicalAcceptance,false);
});

test('SC133 teaching ON/OFF action must not mark broken gate or bypass as a successful screen',()=>{
 for(const [name,mutate,action] of [
  ['open gate',p=>p.wires=p.wires.filter(w=>pair(w)!=='rg/2>q1/G'),'on'],
  ['floating RP return',p=>p.wires=p.wires.filter(w=>pair(w)!=='rp/2>g1/M'),'off'],
  ['drain-source bypass',p=>p.wires.push({id:'test-bypass',from:{c:'q1',p:'D'},to:{c:'q1',p:'S'},role:'CONTROL',points:[]}), 'off']]){
  const p=clone(source.byId[id].project);mutate(p);
  const result=healthUi(p).setMosfetHealthPhase(p,action);
  assert.equal(result,false,name+' must not return a verified successful screen');
  assert.match(p.tutorialLesson.lastFeedback,/uyuşm|beklen|hata|inceleme|doğrulanamaz/i);
 }
 const canonical=clone(source.byId[id].project),ui=healthUi(canonical);
 for(const action of ['off','on','off'])assert.equal(ui.setMosfetHealthPhase(canonical,action),true);
});

test('SC133 Save As/parse and STOP preserve fresh combinational switching, not SC132 RC history',()=>{
 const original=clone(source.byId[id].project),saved=Projects.editableCopy(original),p=Projects.parse(JSON.stringify(saved));
 assert.notEqual(p.projectId,original.projectId);assert.equal(p.tutorialLesson.id,id);
 assert.equal(Projects.isProtected(p),false);assert.equal(p.components.length,12);assert.equal(p.wires.length,12);
 for(const [now,on] of [[0,false],[250,true],[1250,false],[3500,false],[3500,false]]){
  const s=solve(p,on,now);assert.equal(s.lamp,on);assert.equal(comp(p,'sw')._sc132PreviousState,undefined);
 }
 Native.clear(p);const after=solve(p,false,3500);assert.ok(!after.lamp&&!after.on);
});

test('SC133 and SC132 STOP remove stale native gate-voltage observations',()=>{
 const sc133=clone(source.byId[id].project);
 solve(sc133,true,1000);assert.ok(comp(sc133,'q1')._mq07HealthGateV>11);
 Native.clear(sc133);
 assert.equal(comp(sc133,'q1')._mq07HealthGateV,undefined,'STOP must discard old VG gate sample');
 const sc132=clone(source.byId['electronic-switching-src-09'].project);
 comp(sc132,'sw').state=true;
 Native.solve(sc132,defs,{now:0});Native.solve(sc132,defs,{now:250});
 assert.ok(Number.isFinite(comp(sc132,'q1')._mq07GateSampleV));
 Native.clear(sc132);
 assert.equal(comp(sc132,'q1')._mq07GateSampleV,undefined,'SC132 RC sample must not survive STOP');
});

test('SC133 final teaching preserves nine original steps and gives twelve-wire MOSFET health practice',()=>{
 const L=fresh(),before=clone(L.byId[id]),l=guide(L);
 assert.deepEqual(clone(l.project),before.project);assert.deepEqual(clone(l.steps),before.steps);
 assert.deepEqual(clone(l.materials),before.materials);
 assert.deepEqual(clone(l.beginnerSteps.slice(0,9)),before.beginnerSteps);
 assert.ok(l.beginnerSteps.length>=12);
 for(const marker of ['S1','RG','RP','Q1/G','VG','VL','H1'])
  assert.ok(l.beginnerSteps.join(' ').includes(marker),marker);
 assert.deepEqual(clone(l.pedagogyReview.componentIds),parts.map(x=>x[1]));
 for(const route of routes)assert.ok(l.practiceGuide.steps.some(step=>step.includes(route[0].replace('>',' → '))),route[0]);
 assert.match(l.quiz.question,/MOSFET|IRF540N|gate|VG/i);
 assert.match(l.quiz.why,/gate|pull.down|RG|RP|deşarj/i);
 assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);
 assert.ok(!l.quiz.options.join(' ').includes('Röle bobini'));
 assert.ok(!l.beginnerSteps.join(' ').includes('fiziksel sanal'));
 assert.ok(!l.explanation.includes('fiziksel sanal'));
 for(const key of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','visualAcceptance'])
  assert.equal(l.pedagogyReview[key],false,key);
});

test('SC133 final overlay rejects forged twelve-wire, two-meter and physical acceptance source',()=>{
 const corruptions=[
  ['12 V to 24 V',l=>comp(l.project,'g1').dcVoltage=24],
  ['wrong source kind',l=>comp(l.project,'g1').typeId='supply-ac'],
  ['wrong RG',l=>comp(l.project,'rg').resistance=2000],
  ['wrong RP',l=>comp(l.project,'rp').resistance=10000],
  ['wrong H1',l=>comp(l.project,'h1').resistance=10],
  ['wrong MOSFET',l=>comp(l.project,'q1').typeId='j113-jfet'],
  ['lost virtual marker',l=>comp(l.project,'q1').mq07MosfetHealth=false],
  ['wrong VG meter position',l=>comp(l.project,'vg').meterPosition=0],
  ['wrong VL range',l=>comp(l.project,'vl').meterPosition=2],
  ['wrong VG TIP',l=>comp(l.project,'vg-red').probeTarget={c:'q1',p:'D'}],
  ['wrong VL TIP',l=>comp(l.project,'vl-black').probeTarget=null],
  ['forged project ID',l=>l.project.projectId='forged'],
  ['all authored recognition markers spoofed',l=>{
   l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FORGED';
   comp(l.project,'q1').mq07MosfetHealth=false;
  }],
  ['workspace mode',l=>l.project.workspaceMode='wiring'],
  ['wrong quiz',l=>l.quiz.answer=2],
  ['old relay quiz',l=>l.quiz.why='Röle bobini'],
  ['unsafe statement',l=>l.safety='Gerçek IRF540N sağlamlık PASS'],
  ['deleted material',l=>l.materials.pop()],
  ['wrong material',l=>l.materials[4].typeId='j113-jfet'],
  ['wrong guided step',l=>l.steps[2].to.p='BAD'],
  ['physical forged',l=>l.pedagogyReview.physicalAcceptance=true],
  ['windows forged',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['manufacturer forged',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['manufacturer health forged',l=>l.pedagogyReview.mosfetHealthVirtual.realManufacturerDiagnosis=true],
  ['simulation forged',l=>l.pedagogyReview.simulationAcceptance=true],
  ['pedagogy forged',l=>l.pedagogyReview.independentPedagogicalAcceptance=true],
  ...parts.flatMap(([key])=>[
   ['ref '+key,l=>comp(l.project,key).ref='FAKE'],
   ['type '+key,l=>{const c=comp(l.project,key);c.typeId=c.typeId==='resistor'?'push-no':'resistor';}]]),
  ...routes.flatMap((_,i)=>[
   ['terminal '+i,l=>l.project.wires[i].to.p='BAD'],
   ['role '+i,l=>l.project.wires[i].role='L1'],
   ['color '+i,l=>l.project.wires[i].color='#abcdef']])
 ];
 assert.doesNotThrow(()=>guide(fresh()));
 for(const [name,mutate] of corruptions){const L=fresh();mutate(L.byId[id]);
  assert.throws(()=>guide(L),/SC133 canonical|review required/,name+' was falsely accepted');
 }
 const outline=clone(require('../dist/tutorial-source-outline.js'));
 assert.doesNotThrow(()=>guide(outline),'older same-ID conceptual outline must stay valid');
});
