'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const L=QA.curriculum(),defs=QA.catalog();
const specs=[["electronic-component-basics-outline-040","CLAMPER_DIODE_CAP_BIAS_NOT_WIRED",null],["electronic-component-basics-outline-041","PULSE_GENERATOR_OSCILLATION_NOT_WIRED",null],["electronic-component-basics-outline-042","CLIPPER_DIODE_SIGNAL_NOT_WIRED",null],["electronic-component-basics-outline-043","CLAMPER_EXERCISE_NO_SHIFTED_WAVE",null],["electronic-component-basics-outline-044","MILLER_CAP_FEEDBACK_NOT_WIRED",null],["electronic-component-basics-outline-045","BOOTSTRAP_CAP_REFERENCE_NOT_WIRED",null],["electronic-component-basics-outline-046","SCHMITT_UPPER_LOWER_THRESHOLDS_UNWIRED",["lm358p-dip8","resistor","resistor","capacitor"]],["oscillator-filter-apps-outline-043","NE555_ASTABLE_FREQUENCY_UNWIRED",["arduino-ne555","resistor","resistor","capacitor"]],["oscillator-filter-apps-outline-044","NE555_PWM_DUTY_ADJUSTMENT_UNWIRED",["arduino-ne555","resistor","potentiometer","capacitor"]],["oscillator-filter-apps-outline-045","NE555_MONOSTABLE_TRIGGER_UNWIRED",["arduino-ne555","resistor","capacitor","push-no"]],["oscillator-filter-apps-outline-046","NE555_BISTABLE_SET_RESET_UNWIRED",["arduino-ne555","push-no","push-no","resistor"]],["oscillator-filter-apps-outline-047","FILTER_TOPOLOGY_RESPONSE_UNWIRED",null],["oscillator-filter-apps-outline-048","PASSIVE_FILTER_MUST_NOT_HAVE_OPAMP",["resistor","capacitor","reactor"]],["oscillator-filter-apps-outline-049","ACTIVE_FILTER_OPAMP_TRANSFER_UNWIRED",null]];
// These seven sources were terminalized after the original conceptual QA.
// A clone must retain the donor graph and the outstanding acceptance state.
const wired={
 'electronic-component-basics-outline-040':['oscillator-filter-apps-src-10',7,'SOURCE_WIRED_CLAMPER_SHIFT_PENDING'],
 'electronic-component-basics-outline-041':['oscillator-filter-apps-src-14',15,'SOURCE_WIRED_555_PULSE_GENERATOR_PENDING'],
 'electronic-component-basics-outline-042':['oscillator-filter-apps-src-09',12,'SOURCE_WIRED_CLIPPER_EXERCISE_PENDING'],
 'electronic-component-basics-outline-043':['oscillator-filter-apps-src-10',7,'SOURCE_WIRED_CLAMPER_EXERCISE_PENDING'],
 'electronic-component-basics-outline-046':['oscillator-filter-apps-src-13',14,'SOURCE_WIRED_OPAMP_SCHMITT_THRESHOLDS_PENDING'],
 'oscillator-filter-apps-outline-043':['oscillator-filter-apps-src-14',15,'SOURCE_WIRED_NE555_ASTABLE_FREQUENCY_PENDING'],
 'oscillator-filter-apps-outline-044':['oscillator-filter-apps-src-15',19,'SOURCE_WIRED_PWM_DUTY_NATIVE_PENDING']
};
const edge=w=>[w.from.c,w.from.p,w.to.c,w.to.p];
for(const [id,issue,parts] of specs)test('SC392–405 '+id+' no-wire source and fail-closed dynamic acceptance',()=>{
 const lesson=L.byId[id],p=lesson?.project;
 assert.ok(lesson,id);
 if(Object.hasOwn(wired,id)){
  const [donor,n,status]=wired[id],source=L.byId[donor],r=lesson.pedagogyReview;
  assert.ok(source,donor);assert.equal(lesson.kind,'wiring');assert.notEqual(p.referenceOnly,true);
  assert.equal(p.wires.length,n);assert.equal(lesson.steps.length,n);assert.equal(p.junctions.length,0);
  assert.equal(r.sourceReusedFrom,donor);assert.equal(r.titleTopologyStatus,status);assert.equal(r.titleTopologyIssue,null);
  assert.equal(r.mq07PulseScope,id==='oscillator-filter-apps-outline-044'?'SC392_SC405':'SC390_SC400');
  assert.deepEqual(Array.from(p.wires,edge),Array.from(source.project.wires,edge));
  assert.deepEqual(Array.from(lesson.steps,edge),Array.from(p.wires,edge));
  assert.deepEqual(Array.from(p.components,c=>[c.id,c.typeId]),Array.from(source.project.components,c=>[c.id,c.typeId]));
  assert.deepEqual(Array.from(lesson.materials,m=>[m.componentId,m.typeId]),Array.from(p.components,c=>[c.id,c.typeId]));
  assert.deepEqual(Array.from(r.componentIds),Array.from(p.components,c=>c.typeId));
  for(const key of ['nativeDynamicAcceptance','physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance'])assert.equal(r[key],false,key);
  if(id!=='oscillator-filter-apps-outline-044')for(const key of ['frequencyResponseAcceptance','waveformAcceptance','manufacturerDeviceAcceptance'])assert.equal(r[key],false,key);
  else {assert.equal(r.mq07Ne555Pwm,'DIODE_SPLIT_RC_NATIVE_MODEL');assert.notEqual(r.waveformAcceptance,true);assert.notEqual(r.frequencyResponseAcceptance,true);}
  for(const w of p.wires)for(const e of [w.from,w.to])assert.ok(defs[p.components.find(c=>c.id===e.c).typeId].pins.some(pin=>pin.id===e.p),e.c+'/'+e.p);
  assert.ok(lesson.quiz&&lesson.quiz.options.length>=2);assert.ok(lesson.beginnerSteps.length>=4);
  return;
 }
 assert.equal(lesson.kind,'quiz');
 assert.equal(p.referenceOnly,true);assert.equal(p.wires.length,0);assert.equal(lesson.steps.length,0);
 assert.equal(lesson.pedagogyReview.mq07PulseScope,'SC392_SC405');
 assert.equal(lesson.pedagogyReview.titleTopologyStatus,'REVIEW');
 assert.equal(lesson.pedagogyReview.titleTopologyIssue,issue);
 for(const key of ['nativeDynamicAcceptance','frequencyResponseAcceptance','waveformAcceptance',
   'physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance'])
  assert.equal(lesson.pedagogyReview[key],false,key);
 for(const c of p.components)assert.ok(defs[c.typeId],c.typeId);
 if(parts){
  assert.deepEqual(Array.from(p.components,c=>c.typeId),parts);
  assert.deepEqual(Array.from(lesson.pedagogyReview.componentIds),parts);
  assert.equal(lesson.materials.length,parts.length);
 }
 assert.ok(lesson.beginnerSteps.some(s=>s.includes('PASS verme')));
 assert.ok(lesson.quiz&&Array.isArray(lesson.quiz.options)&&lesson.quiz.options.length>=2);
});
test('SC399–402 NE555 lesson references differentiate oscillator, PWM, mono and bistable',()=>{
 const get=n=>L.byId['oscillator-filter-apps-outline-'+n].project.components.map(c=>c.typeId);
 assert.deepEqual(Array.from(get('043')),['arduino-bench-supply','arduino-ne555','resistor','arduino-led','capacitor','resistor','resistor','arduino-capacitor-100u']);
 assert.deepEqual(Array.from(get('044')),['arduino-bench-supply','arduino-ne555','resistor','arduino-led','capacitor','resistor','arduino-capacitor-100u','potentiometer','1n4148-do35','resistor','1n4148-do35']);
 assert.deepEqual(Array.from(get('045')),['arduino-ne555','resistor','capacitor','push-no']);
 assert.deepEqual(Array.from(get('046')),['arduino-ne555','push-no','push-no','resistor']);
 for(const [n,count] of [['043',15],['044',19],['045',0],['046',0]])
  assert.equal(L.byId['oscillator-filter-apps-outline-'+n].project.wires.length,count);
});
test('SC404 passive card contains only RLC, SC405 active still depicts LM358',()=>{
 assert.deepEqual(Array.from(L.byId['oscillator-filter-apps-outline-048'].project.components,c=>c.typeId),
  ['resistor','capacitor','reactor']);
 assert.deepEqual(Array.from(L.byId['oscillator-filter-apps-outline-049'].project.components,c=>c.typeId),
  ['lm358p-dip8','resistor','capacitor']);
});
test('original 1655 source quizzes, 11 sensor questions, and native review gates persist',()=>{
 assert.equal(L.lessons.length,1655);
 const pos=L.lessons.findIndex(x=>x.id==='electronic-component-basics-outline-040');
 assert.ok(pos>0);
 assert.deepEqual(Array.from(L.lessons.slice(pos,pos+14),x=>x.id),specs.map(x=>x[0]));
 for(const n of [2,3,4,5,6,7,8,9,10,13,14]){
  const id='sensor-analog-apps-src-'+String(n).padStart(2,'0');
  assert.ok(L.byId[id].quiz);
  assert.equal(L.byId[id].topicReview?.sourceQuestionPreserved,true);
 }
 for(const id of ['electronic-switching-outline-024','opamp-apps-outline-044']){
  const l=L.byId[id];
  assert.equal(l.pedagogyReview.nativeDynamicAcceptance,false,id);
  assert.equal(l.pedagogyReview.physicalAcceptance,false,id);
 }
});
