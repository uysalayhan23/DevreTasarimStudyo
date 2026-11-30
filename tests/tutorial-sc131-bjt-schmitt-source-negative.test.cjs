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
const lessonId='electronic-switching-src-08';
const copy=value=>JSON.parse(JSON.stringify(value));
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const lessonIds=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
const link=w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p;
const parts=[
 ['g1','arduino-bench-supply','G1'],['rv1','potentiometer','RV1'],
 ['rin','resistor','RIN'],['rpd','resistor','RPD'],
 ['q1','bd139-npn','Q1'],['q2','bd139-npn','Q2'],
 ['rc1','resistor','RC1'],['rc2','resistor','RC2'],
 ['re','resistor','RE'],['rfb','resistor','RFB'],
 ['rb2','resistor','RB2'],['v1','meter-voltmeter','V1']
];
const routes=[
 ['g1/P>rv1/1','DC+','#8b5a2b'],['rv1/3>g1/M','0V','#111827'],
 ['rv1/2>rin/1','SIGNAL','#43a047'],['rin/2>q1/B','SIGNAL','#43a047'],
 ['rin/2>rpd/1','SIGNAL','#43a047'],['rpd/2>g1/M','0V','#111827'],
 ['g1/P>rc1/1','DC+','#8b5a2b'],['rc1/2>q1/C','SIGNAL','#43a047'],
 ['rc1/2>rfb/1','SIGNAL','#43a047'],['rfb/2>q2/B','SIGNAL','#43a047'],
 ['rfb/2>rb2/1','SIGNAL','#43a047'],['rb2/2>g1/M','0V','#111827'],
 ['g1/P>rc2/1','DC+','#8b5a2b'],['rc2/2>q2/C','SIGNAL','#43a047'],
 ['q1/E>re/1','SIGNAL','#43a047'],['q2/E>re/1','SIGNAL','#43a047'],
 ['re/2>g1/M','0V','#111827'],['rc2/2>v1/1','SIGNAL','#43a047'],
 ['v1/2>g1/M','0V','#111827']
];
function fresh(){
 const L={byId:{...source.byId}};
 for(const id of lessonIds)L.byId[id]=copy(source.byId[id]);
 return L;
}
function apply(L){vm.runInNewContext(guidance,{window:{DTSTutorialLessons:L}});}

test('SC131 authored source has real 12V, two BD139s and 19 exact DC+/0V/signal routes',()=>{
 const l=source.byId[lessonId],p=l.project;
 assert.equal(l.kind,'wiring');
 assert.notEqual(p.referenceOnly,true);
 assert.equal(p.projectId,'tutorial-session-source-'+lessonId);
 assert.deepEqual(copy(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(copy(p.wires.map(w=>[link(w),w.role,w.color])),routes);
 assert.deepEqual(copy(l.steps.map(w=>[link(w),w.role,w.color])),routes);
 assert.deepEqual(copy(l.materials.map(m=>[m.componentId,m.typeId])),parts.map(x=>x.slice(0,2)));
 assert.equal(p.colorRoles['#8b5a2b'],'DC+');
 assert.equal(p.colorRoles['#111827'],'0V');
 assert.equal(p.junctions.length,0);
 for(const [id,key,value] of [
  ['g1','dcVoltage',12],['rv1','potMax',10000],
  ['rin','resistance',10000],['rpd','resistance',100000],
  ['rc1','resistance',2200],['rc2','resistance',2200],
  ['re','resistance',680],['rfb','resistance',10000],['rb2','resistance',22000]
 ])assert.equal(p.components.find(c=>c.id===id)[key],value,id);
});

test('SC131 native voltmeter must not read ~24V from a specified 12V source',()=>{
 const p=copy(source.byId[lessonId].project);
 p.components.find(c=>c.id==='rv1').potentiometer=0;
 const result=Native.solve(p,defs,{now:0});
 assert.equal(result.stable,true);
 assert.equal(result.shortCircuit,false);
 const volts=p.components.find(c=>c.id==='v1')._voltageValue;
 assert.ok(Number.isFinite(volts)&&volts>=0&&volts<=12.01,
  '12V source gives impossible output voltage '+volts);
});

test('SC131 native 12V history sweep resolves two distinct virtual switching directions',()=>{
 const p=copy(source.byId[lessonId].project),pot=p.components.find(c=>c.id==='rv1');
 const q1=p.components.find(c=>c.id==='q1'),q2=p.components.find(c=>c.id==='q2');
 const values=[],up=Array.from({length:21},(_,i)=>i*5);
 const sweep=[...up,...up.slice(0,-1).reverse()];
 for(const [i,pct] of sweep.entries()){
  pot.potentiometer=pct;
  const r=Native.solve(p,defs,{now:i*100});
  assert.ok(r.stable&&!r.blocked&&!r.shortCircuit&&!r.oscillating,
   'SC131 must not invent state on unresolved '+(i<=20?'rising ':'falling ')+pct+'%');
  const voltage=p.components.find(c=>c.id==='v1')._voltageValue;
  assert.ok(voltage>=0&&voltage<=12.01,'meter must remain within 12V source');
  values.push({i,pct,q1:!!q1._bjtOn,q2:!!q2._bjtOn,voltage});
 }
 const rise=values.slice(0,21).find(x=>x.q2),fall=values.slice(21).find(x=>!x.q2);
 assert.ok(rise&&fall,'missing two directional virtual transitions');
 assert.ok(rise.pct>fall.pct,'separate rising/falling percentages are required');
 assert.ok(values.some(x=>x.voltage<4)&&values.some(x=>x.voltage>11),
  'both output branches must be measured');
});

test('SC131 cold threshold and disconnected feedback cannot claim a recovered history',()=>{
 const cold=copy(source.byId[lessonId].project);
 cold.components.find(c=>c.id==='rv1').potentiometer=67.5;
 const first=Native.solve(cold,defs,{now:0});
 assert.ok(first.oscillating||!first.stable,'cold ambiguous state must remain unresolved');
 assert.notEqual(first.sc131VirtualSeededRecovery,true);
 const broken=copy(source.byId[lessonId].project);
 const pot=broken.components.find(c=>c.id==='rv1');
 pot.potentiometer=0;
 Native.solve(broken,defs,{now:0});
 broken.wires=broken.wires.filter(w=>link(w)!=='rfb/2>q2/B');
 pot.potentiometer=70;
 const bad=Native.solve(broken,defs,{now:100});
 assert.notEqual(bad.sc131VirtualSeededRecovery,true,
  'disconnected feedback must not qualify for Schmitt history recovery');
});

test('SC131 STOP/clear erases numerical history before a cold ambiguous restart',()=>{
 const p=copy(source.byId[lessonId].project),pot=p.components.find(c=>c.id==='rv1');
 pot.potentiometer=0;
 const start=Native.solve(p,defs,{now:100});assert.equal(start.stable,true);
 Native.clear(p);
 pot.potentiometer=70;
 const restart=Native.solve(p,defs,{now:200});
 assert.ok(restart.oscillating||!restart.stable,
  'STOP must not carry a former stable BJT state into a fresh ambiguous start');
 assert.notEqual(restart.sc131VirtualSeededRecovery,true);
});

test('SC131 editable Save As and native parse retain physical graph and allow fresh history sweep',()=>{
 const authored=copy(source.byId[lessonId].project);
 const saved=Projects.editableCopy(authored);
 assert.notEqual(saved.projectId,authored.projectId);
 const reopened=Projects.parse(JSON.stringify(saved));
 assert.equal(reopened.components.length,12);
 assert.equal(reopened.wires.length,19);
 assert.equal(reopened.tutorialLesson.id,lessonId);
 const pot=reopened.components.find(c=>c.id==='rv1');
 for(let pct=0;pct<=100;pct+=5){
  pot.potentiometer=pct;
  const r=Native.solve(reopened,defs,{now:pct*100});
  assert.ok(r.stable&&!r.oscillating&&!r.blocked,
   'editable source must retain native behavior at '+pct+'%');
 }
 assert.equal(Projects.isProtected(reopened),false);
});

test('SC131 both converged output histories report explicit boolean transistor states at one input',()=>{
 const outcomes=[];
 for(const start of [0,100]){
  const p=copy(source.byId[lessonId].project),pot=p.components.find(c=>c.id==='rv1');
  pot.potentiometer=start;assert.equal(Native.solve(p,defs,{now:0}).stable,true);
  pot.potentiometer=68;
  const result=Native.solve(p,defs,{now:100});
  assert.ok(result.stable&&!result.oscillating,'native history must converge');
  const q1=p.components.find(c=>c.id==='q1')._bjtOn;
  const q2=p.components.find(c=>c.id==='q2')._bjtOn;
  assert.equal(typeof q1,'boolean','Q1 state must be explicit');
  assert.equal(typeof q2,'boolean','Q2 state must be explicit');
  assert.notEqual(q1,q2);
  outcomes.push(q2);
 }
 assert.notEqual(outcomes[0],outcomes[1],
  'same Vin must retain history-dependent output with fully defined states');
});

test('SC131 mechanically disabled measurement and feedback wires cannot trigger history recovery',()=>{
 for(const index of [8,9,10,11,14,15,16,17,18]){
  const p=copy(source.byId[lessonId].project),pot=p.components.find(c=>c.id==='rv1');
  pot.potentiometer=0;Native.solve(p,defs,{now:0});
  p.wires[index].mechanical=true;
  pot.potentiometer=70;
  const r=Native.solve(p,defs,{now:100});
  assert.notEqual(r.sc131VirtualSeededRecovery,true,
   'mechanical/disabled wire '+index+' was falsely accepted');
 }
});

test('SC131 calls without a finite timestamp cannot seed future numerical history',()=>{
 const p=copy(source.byId[lessonId].project),pot=p.components.find(c=>c.id==='rv1');
 pot.potentiometer=0;
 assert.equal(Native.solve(p,defs,{}).stable,true);
 pot.potentiometer=70;
 const next=Native.solve(p,defs,{now:100});
 assert.ok(next.oscillating||!next.stable,
  'a previous missing clock must not become a valid hysteresis history');
 assert.notEqual(next.sc131VirtualSeededRecovery,true);
});

test('SC131 teaches both sweep directions without claiming unverified hysteresis PASS',()=>{
 const L=fresh();apply(L);const l=L.byId[lessonId];
 const words=l.beginnerSteps.join(' ')+' '+(l.practiceGuide?.steps||[]).join(' ');
 assert.match(words,/RV1/);
 assert.match(words,/artır|yüksel|%0\s*→/i);
 assert.match(words,/azalt|düşür|%100\s*→/i);
 assert.match(l.quiz.question,/histerezis|yüksel|düş|eşik/i);
 assert.match(l.quiz.why,/geri besleme|önceki durum|geçmiş/i);
 assert.equal(l.pedagogyReview.nativeHysteresisAcceptance,false);
 assert.equal(l.pedagogyReview.physicalAcceptance,false);
 assert.equal(l.learningSupport.nonWorkingDiagramWarning,true);
 assert.match(l.explanation,/gerçek histerezis henüz doğrulanmadı/);
});

test('SC131 final authored overlay fails closed on corrupted source and forged acceptance',()=>{
 const base=fresh(),mutations=[
  ['part removed',l=>l.project.components.pop()],
  ['fake project id',l=>l.project.projectId='forged'],
  ['fake workspace',l=>l.project.workspaceMode='arduino'],
  ['source voltage',l=>l.project.components[0].dcVoltage=24],
  ['source type',l=>l.project.components[0].typeId='supply-dc-plus'],
  ['pot value',l=>l.project.components[1].potMax=5000],
  ['RFB short',l=>l.project.components.find(c=>c.id==='rfb').resistance=1],
  ['Q2 PNP',l=>l.project.components.find(c=>c.id==='q2').typeId='bd140-pnp'],
  ['forged native',l=>l.pedagogyReview.nativeHysteresisAcceptance=true],
  ['forged physical',l=>l.pedagogyReview.physicalAcceptance=true],
  ['forged visual',l=>l.pedagogyReview.windowsVisualAcceptance=true],
  ['forged simulation',l=>l.pedagogyReview.simulationAcceptance=true],
  ['forged string simulation',l=>l.pedagogyReview.simulationAcceptance='yes'],
  ['forged visual',l=>l.pedagogyReview.visualAcceptance='yes'],
  ['forged maker calibration',l=>l.pedagogyReview.manufacturerCalibrationVerified=true],
  ['forged manufacturer thresholds',l=>l.pedagogyReview.manufacturerThresholdsAccepted=true],
  ['forged native dynamic',l=>l.pedagogyReview.nativeDynamicAcceptance=true],
  ['forged safety text',l=>l.safety='Gerçek fiziksel devrede güvenli olduğu kanıtlandı'],
  ['forged explanation',l=>l.explanation='Gerçek SPICE histerezis ve fiziksel kabul PASS'],
  ['forged teaching step',l=>l.beginnerSteps[0]='230 V uygula ve sonucu fiziksel olarak doğrula'],
  ['forged learning goal',l=>l.learningGoal='Gerçek fiziksel güvenlik onaylandı'],
  ['forged quiz reason',l=>l.quiz.why='Üretici eşikleri PASS'],
  ['forged lesson workspace',l=>l.workspaceMode='arduino'],
  ['source disabled',l=>l.project.components[0].sourceEnabled=false],
  ['missing step',l=>l.steps.pop()],
  ['missing material',l=>l.materials.pop()],
  ['wrong quiz',l=>l.quiz.answer=9],
  ...parts.map(([id],i)=>['component identity '+id,l=>l.project.components[i].ref='BAD']),
  ...routes.map((_,i)=>['wire end '+i,l=>l.project.wires[i].to.p='FAKE']),
  ...routes.map((_,i)=>['wire role '+i,l=>l.project.wires[i].role='FAKE']),
  ...routes.map((_,i)=>['guide step '+i,l=>l.steps[i].from.p='FAKE'])
 ];
 apply(base);
 assert.equal(base.byId[lessonId].pedagogyReview.nativeHysteresisAcceptance,false);
 for(const [name,mutate] of mutations){
  const L=fresh();mutate(L.byId[lessonId]);
  assert.throws(()=>apply(L),/SC131|Schmitt|canonical/i,
   'SC131 falsely accepted '+name);
 }
});
