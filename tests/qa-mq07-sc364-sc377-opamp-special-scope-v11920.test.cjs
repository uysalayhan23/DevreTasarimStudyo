'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const L=QA.curriculum(),defs=QA.catalog();
const rows=[["033","NO_OPAMP_ON_DELAY_STORAGE",14],["034","NO_OPAMP_OFF_DELAY_STORAGE",14],["035","NO_SUBTRACTOR_TWO_INDEPENDENT_INPUTS",14],["036","NO_SUBTRACTOR_PRACTICE_TWO_INPUTS",14],["037","NO_SUMMER_INDEPENDENT_INPUT_BRANCHES",14],["038","NO_SUMMER_PRACTICE_INPUT_BRANCHES",14],["039","DIFFERENTIATOR_NATIVE_AC_RESPONSE_PENDING",14],["040","DIFFERENTIATOR_PRACTICE_NATIVE_PENDING",14],["041","INTEGRATOR_NATIVE_RAMP_PENDING",14],["042","INTEGRATOR_PRACTICE_NATIVE_PENDING",14],["component-035","RECTIFIER_BRIDGE_REFERENCE_ONLY",0],["043","NO_PRECISION_HALF_WAVE_DIODE_PATH",14],["component-036","NO_INSTRUMENTATION_AMPLIFIER_TOPOLOGY",0],["044","SCHMITT_HYSTERESIS_SWEEP_NATIVE_PENDING",16]];

const wired={
 '033':[17,'SOURCE_WIRED_OPAMP_ON_DELAY_NATIVE_PENDING','09'],
 '034':[17,'SOURCE_WIRED_OPAMP_OFF_DELAY_NATIVE_PENDING','10'],
 '035':[21,'SOURCE_WIRED_DIFFERENCE_AMPLIFIER_GAIN_PENDING','11'],
 '036':[21,'SOURCE_WIRED_DIFFERENCE_EXERCISE_NATIVE_PENDING','11'],
 '037':[20,'SOURCE_WIRED_SUMMING_AMPLIFIER_GAIN_PENDING','12'],
 '038':[20,'SOURCE_WIRED_SUMMER_EXERCISE_NATIVE_PENDING','12'],
 '043':[14,'SOURCE_WIRED_PRECISION_RECTIFIER_DYNAMIC_PENDING','15'],
 'component-036':[31,'SOURCE_WIRED_INSTRUMENTATION_GAIN_CMRR_PENDING','16']
};
const edge=w=>`${w.from.c}:${w.from.p}>${w.to.c}:${w.to.p}`;
function requireEdges(p,edges){const actual=new Set(Array.from(p.wires,edge));for(const e of edges.split(' '))assert.ok(actual.has(e),e);}
for(const [suffix,issue,wires] of rows)test('SC364–377 '+suffix+' topology and fail-closed acceptance',()=>{
 const id=suffix.startsWith('component-')?'electronic-component-basics-outline-'+suffix.slice(10):'opamp-apps-outline-'+suffix;
 const lesson=L.byId[id],p=lesson?.project;assert.ok(lesson,id);
 const replacement=wired[suffix];
 if(replacement){
  const [count,status,donor]=replacement,r=lesson.pedagogyReview;
  assert.equal(p.wires.length,count);assert.equal(lesson.kind,'wiring');assert.notEqual(p.referenceOnly,true);
  assert.equal(r.mq07OpampScope,'SC350_SC377');assert.equal(r.sourceReusedFrom,'opamp-apps-src-'+donor);
  assert.equal(r.titleTopologyStatus,status);assert.equal(r.titleTopologyIssue,null);
  for(const flag of ['nativeDynamicAcceptance','feedbackGainAcceptance','manufacturerDeviceAcceptance','physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance'])assert.equal(r[flag],false,flag);
  for(const c of p.components)assert.ok(defs[c.typeId],c.typeId);
  assert.deepEqual(Array.from(p.components,c=>c.typeId),Array.from(r.componentIds));
  const edges=new Set(Array.from(p.wires,edge));assert.equal(edges.size,count);assert.ok(lesson.steps.length>0);
  for(const step of lesson.steps)assert.ok(edges.has(edge(step)),edge(step));
  requireEdges(p,'g1:P>u1:8 g1:M>u1:4');
  if(['033','034'].includes(suffix))requireEdges(p,'s1:14>rch:1 rch:2>c1:1 c1:2>g1:M rch:2>u1:3 ref1:2>u1:2 u1:5>g1:M u1:7>u1:6');
  if(['035','036'].includes(suffix))requireEdges(p,'in:2>r1:1 r1:2>u1:2 in2:2>r5:1 r5:2>u1:3 ref1:2>r6:1 r6:2>u1:3 u1:1>r2:1 r2:2>u1:2 u1:5>g1:M u1:7>u1:6');
  if(['037','038'].includes(suffix))requireEdges(p,'in:2>r1:1 r1:2>u1:2 in2:2>r5:1 r5:2>u1:2 ref1:2>u1:3 u1:1>r2:1 r2:2>u1:2 u1:5>g1:M u1:7>u1:6');
  if(suffix==='043')requireEdges(p,'rv1:2>u1:3 u1:1>d1:A d1:K>u1:2 d1:K>r5:1 r5:2>r3:2 d1:K>v1:1');
  if(suffix==='component-036')requireEdges(p,'g1:P>u2:8 g1:M>u2:4 rv1:2>u1:3 rv2:2>u1:5 u1:2>rg:1 rg:2>u1:6 u1:1>r3:1 u1:7>r5:1 r3:2>u2:2 r5:2>u2:3 u2:1>r4:1 r4:2>u2:2');
  return;
 }
 const expected=['039','040','041','042'].includes(suffix)?16:wires;
 assert.equal(p.wires.length,expected);
 assert.equal(lesson.kind,expected?'wiring':'quiz');
 assert.equal(lesson.pedagogyReview.mq07SpecialOpampScope,'SC364_SC377');
 assert.equal(lesson.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(lesson.pedagogyReview.titleTopologyIssue,issue);
 for(const flag of ['nativeDynamicAcceptance','physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance'])
  assert.equal(lesson.pedagogyReview[flag],false);
 for(const c of p.components)assert.ok(defs[c.typeId],c.typeId);
 assert.ok(lesson.beginnerSteps.some(t=>t.includes('PASS verme')));
});
test('seven generic inverting circuits no longer claim unrelated delay/sum/subtract/rectifier function',()=>{
 for(const i of ['033','034','035','036','037','038','043']){
  const l=L.byId['opamp-apps-outline-'+i],p=l.project;
  assert.equal(p.wires.length,wired[i][0]);assert.equal(l.pedagogyReview.nativeDynamicAcceptance,false);
  assert.equal(l.pedagogyReview.feedbackGainAcceptance,false);
  if(['033','034'].includes(i))assert.ok(p.components.some(c=>c.typeId==='capacitor'));
  if(['035','036','037','038'].includes(i))assert.equal(p.components.filter(c=>c.typeId==='potentiometer').length,2);
 }
 const p=L.byId['opamp-apps-outline-043'].project;assert.ok(p.components.some(c=>c.typeId==='1n4148-do35'));requireEdges(p,'u1:1>d1:A d1:K>u1:2');
});
test('SC370–373 preserve actual differentiated/integrating LM358P feedback pins',()=>{
 for(const i of ['039','040']){
  const l=L.byId['opamp-apps-outline-'+i],p=l.project;
  assert.equal(p.wires.length,16);requireEdges(p,'u1:5>g1:M u1:7>u1:6');
  assert.ok(p.wires.some(w=>w.from.c==='in'&&w.from.p==='2'&&w.to.c==='c1'&&w.to.p==='1'));
  assert.ok(p.wires.some(w=>w.from.c==='c1'&&w.from.p==='2'&&w.to.c==='u1'&&w.to.p==='2'));
  assert.ok(p.wires.some(w=>w.from.c==='u1'&&w.from.p==='1'&&w.to.c==='r2'&&w.to.p==='1'));
 }
 for(const i of ['041','042']){
  const l=L.byId['opamp-apps-outline-'+i],p=l.project;
  assert.equal(p.wires.length,16);requireEdges(p,'u1:5>g1:M u1:7>u1:6');
  assert.ok(p.wires.some(w=>w.from.c==='u1'&&w.from.p==='1'&&w.to.c==='c1'&&w.to.p==='1'));
  assert.ok(p.wires.some(w=>w.from.c==='c1'&&w.from.p==='2'&&w.to.c==='u1'&&w.to.p==='2'));
 }
});
test('SC377 Schmitt positive feedback is LM358 pin 1 to pin 3, not negative pin 2',()=>{
 const l=L.byId['opamp-apps-outline-044'],p=l.project;
 assert.equal(p.wires.length,16);assert.equal(l.steps.length,16);
 assert.ok(p.wires.some(w=>w.from.c==='u1'&&w.from.p==='5'&&w.to.c==='g1'&&w.to.p==='M'));
 assert.ok(p.wires.some(w=>w.from.c==='u1'&&w.from.p==='7'&&w.to.c==='u1'&&w.to.p==='6'));
 assert.equal(l.pedagogyReview.realDip8IdealDcSchmittTargetedPass,true);
 assert.equal(l.pedagogyReview.fullAcWaveformAcceptance,false);
 assert.ok(p.wires.some(w=>w.from.c==='u1'&&w.from.p==='1'&&w.to.c==='r2'&&w.to.p==='1'));
 assert.ok(p.wires.some(w=>w.from.c==='r2'&&w.from.p==='2'&&w.to.c==='u1'&&w.to.p==='3'));
 assert.ok(p.wires.some(w=>w.from.c==='ref1'&&w.to.c==='u1'&&w.to.p==='2'));
});
test('1655 original lessons, 11 protected sensor quizzes and SC255/331/332/338 native gates remain',()=>{
 assert.equal(L.lessons.length,1655);
 const ids=rows.map(r=>r[0].startsWith('component-')?'electronic-component-basics-outline-'+r[0].slice(10):'opamp-apps-outline-'+r[0]);
 const start=L.lessons.findIndex(x=>x.id===ids[0]);assert.ok(start>=0);
 assert.deepEqual(Array.from(L.lessons.slice(start,start+14),x=>x.id),ids);
 for(const n of [2,3,4,5,6,7,8,9,10,13,14]){
  const l=L.byId['sensor-analog-apps-src-'+String(n).padStart(2,'0')];
  assert.ok(l.quiz);assert.equal(l.topicReview?.sourceQuestionPreserved,true);
 }
 for(const id of ['electronic-switching-outline-024','sensor-analog-apps-outline-047','sensor-analog-apps-outline-048','sensor-analog-apps-outline-052']){
  const l=L.byId[id];assert.equal(l.pedagogyReview.titleTopologyStatus,'REVIEW');
  assert.equal(l.pedagogyReview.nativeDynamicAcceptance,false);
 }
});
