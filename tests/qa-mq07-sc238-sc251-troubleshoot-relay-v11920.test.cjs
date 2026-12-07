'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const L=QA.curriculum(),defs=QA.catalog();
const rows=[["electronic-component-basics-outline-001","NO_FAULT_METHOD_MEASUREMENT",2,["unit-ut33d-plus","tutorial-troubleshooting","test-probe-red","test-probe-black"]],["electronic-component-basics-outline-002","NO_FAULT_DETECTION_SCENARIO",2,["unit-ut33d-plus","tutorial-troubleshooting","test-probe-red","test-probe-black"]],["electronic-component-basics-outline-003","NO_PREINSPECTION_TEST_EVIDENCE",2,["unit-ut33d-plus","tutorial-troubleshooting","test-probe-red","test-probe-black"]],["electronic-component-basics-outline-004","NO_COMPONENT_TEST_SCENARIO",2,["unit-ut33d-plus","tutorial-troubleshooting","test-probe-red","test-probe-black"]],["electronic-component-basics-outline-005","NO_FAULT_REPAIR_CONFIRMATION",2,["unit-ut33d-plus","tutorial-troubleshooting","test-probe-red","test-probe-black"]],["electronic-switching-outline-020","NO_RELAY_SWITCHING_CIRCUIT",0,["coil-relay","contact-both","arduino-diode-1n4007"]],["electronic-component-basics-outline-006","NO_RELAY_MECHANICAL_VERIFICATION",0,["coil-relay","contact-both"]],["electronic-component-basics-outline-007","NO_RELAY_NAMEPLATE_RATING_EVIDENCE",0,["coil-relay","contact-both"]],["electronic-component-basics-outline-008","NO_RELAY_OPERATION_RUNTIME",0,["coil-relay","contact-both"]],["electronic-component-basics-outline-009","NO_RELAY_FLYBACK_PROTECTION_CIRCUIT",0,["1n4007-do41","coil-relay"]],["electronic-component-basics-outline-010","NO_RELAY_FAULT_DIAGNOSIS",2,["unit-ut33d-plus","tutorial-troubleshooting","test-probe-red","test-probe-black"]],["electronic-component-basics-outline-011","NO_RELAY_PIN_IDENTIFICATION_MEASUREMENT",0,["coil-relay","contact-both"]],["motor-direct-power-outline-019","CONTACTOR_SEAL_IN_NOT_STANDALONE_RELAY",13,["supply-3p","push-nc","push-no","coil-contactor","main-contact","motor-3p","contact-no"]],["motor-direct-power-outline-020","INDEPENDENT_NC_MECHANICAL_INTERLOCK_PENDING",18,["supply-3p","selector-3","coil-contactor","coil-contactor","main-contact","main-contact","motor-3p"]]];
// Authored wired replacements: explicit expected graph and review scope.
const relayRows={
 '008':{status:'SOURCE_REPAIRED_NATIVE_SPDT',issue:null,wires:8,types:['supply-dc-plus','selector-no','coil-relay','contact-both','lamp-green','lamp-red'],edges:'g:P>s:13 s:14>k:A1 k:A2>g:M g:P>q:11 q:13>hno:X1 q:21>hnc:X1 hno:X2>g:M hnc:X2>g:M',dynamic:true},
 '009':{status:'SOURCE_REPAIRED_STATIC_DIODE',issue:'COIL_FLYBACK_TRANSIENT_NOT_MODELLED',wires:10,types:['supply-dc-plus','selector-no','coil-relay','diode','contact-no','lamp-green','meter-voltmeter'],edges:'g:P>s:13 s:14>k:A1 k:A2>g:M d:K>k:A1 d:A>k:A2 g:P>q:13 q:14>lamp:X1 lamp:X2>g:M vm:1>d:K vm:2>d:A',dynamic:true},
 '010':{status:'SOURCE_REPAIRED_NATIVE_FAULT_BRANCHES',issue:null,wires:12,types:['supply-dc-plus','selector-no','selector-no','coil-relay','contact-no','selector-no','lamp-green','meter-voltmeter','meter-voltmeter'],edges:'g:P>s:13 s:14>fcoil:13 fcoil:14>k:A1 k:A2>g:M g:P>q:13 q:14>fload:13 fload:14>h:X1 h:X2>g:M vcoil:1>k:A1 vcoil:2>k:A2 vlamp:1>h:X1 vlamp:2>h:X2',dynamic:false},
 '011':{status:'SOURCE_REPAIRED_NATIVE_TERMINAL_IDENTIFICATION',issue:null,wires:12,types:['supply-dc-plus','selector-no','coil-relay','contact-both','lamp-green','lamp-red','meter-voltmeter','meter-voltmeter'],edges:'g:P>s:13 s:14>k:A1 k:A2>g:M g:P>q:11 q:13>hno:X1 q:21>hnc:X1 hno:X2>g:M hnc:X2>g:M vcoil:1>k:A1 vcoil:2>k:A2 vno:1>q:13 vno:2>g:M',dynamic:false}
};
const edge=w=>`${w.from.c}:${w.from.p}>${w.to.c}:${w.to.p}`;
for(const [id,reason,wires,types] of rows)test('SC238–251 '+id+' source-topology and fail-closed review',()=>{
 const l=L.byId[id],p=l?.project;
 assert.ok(l);
 const replacement=id.startsWith('electronic-component-basics-outline-')&&relayRows[id.slice(-3)];
 if(replacement){
  const r=l.pedagogyReview;
  assert.equal(l.kind,'wiring');assert.notEqual(p.referenceOnly,true);
  assert.equal(p.wires.length,replacement.wires);assert.equal(l.steps.length,replacement.wires);
  assert.deepEqual(Array.from(p.wires,edge).sort(),replacement.edges.split(' ').sort());
  assert.deepEqual(Array.from(l.steps,edge).sort(),replacement.edges.split(' ').sort());
  assert.deepEqual(Array.from(p.components,x=>x.typeId),replacement.types);
  assert.deepEqual(Array.from(r.componentIds),replacement.types);
  for(const type of replacement.types)assert.ok(defs[type]);
  assert.equal(r.mq07FaultRelayScope,'SC238_SC251');assert.equal(r.titleTopologyStatus,replacement.status);assert.equal(r.titleTopologyIssue,replacement.issue);
  assert.equal(r.relayDynamicsAcceptance,replacement.dynamic);
  for(const flag of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance'])assert.equal(r[flag],false);
  if(id.endsWith('009'))assert.equal(r.flybackTransientAcceptance,false);
  if(id.endsWith('010')||id.endsWith('011'))assert.equal(r.nativeDynamicAcceptance,false);
  if(id.endsWith('010'))assert.equal(r.faultDiagnosisAcceptance,false);
  assert.ok(l.quiz&&Array.isArray(l.quiz.options));return;
 }
 assert.equal(p.wires.length,wires);
 assert.equal(l.kind,wires>=13?'wiring':'quiz');
 assert.deepEqual(Array.from(p.components,x=>x.typeId),types);
 for(const type of types)assert.ok(defs[type],type+' not in catalog');
 if(wires<13)assert.equal(p.referenceOnly,true);
 assert.equal(l.pedagogyReview.mq07FaultRelayScope,'SC238_SC251');
 assert.equal(l.pedagogyReview.titleTopologyStatus,wires===18?'SOURCE_REPAIRED_NATIVE_SELECTOR':'REVIEW');
 assert.equal(l.pedagogyReview.titleTopologyIssue,reason);
 if(wires===18){
  assert.equal(l.pedagogyReview.motorReversalAcceptance,true);
  for(const field of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance','independentElectricalInterlockAcceptance'])assert.equal(l.pedagogyReview[field],false,field);
  assert.match(l.explanation,/mekanik kontaktör kilitlemesi.*fiziksel güvenlik kabulü değildir/);
 }else{
  for(const field of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance','faultDiagnosisAcceptance','relayDynamicsAcceptance','motorReversalAcceptance'])assert.equal(l.pedagogyReview[field],false,field);
  assert.ok(l.beginnerSteps.some(s=>s.includes('PASS verme')));
 }
 assert.ok(l.quiz&&Array.isArray(l.quiz.options));
});
test('SC247 protection diode reference shows diode and coil instead of two diodes',()=>{
 const l=L.byId['electronic-component-basics-outline-009'];
 assert.deepEqual(Array.from(l.project.components,x=>x.typeId),relayRows['009'].types);
 assert.equal(l.project.wires.length,10);
 assert.deepEqual(Array.from(l.pedagogyReview.componentIds),relayRows['009'].types);
 assert.equal(l.materials.length,7);
 assert.ok(l.project.wires.some(w=>edge(w)==='d:K>k:A1'));
 assert.ok(l.project.wires.some(w=>edge(w)==='d:A>k:A2'));
 assert.equal(l.pedagogyReview.flybackTransientAcceptance,false);
});
// Historical QA and final runtime are deliberately distinct: SC379/380
// replace the earlier graph with a relay/lamp and a two-NC selector exercise.
test('SC250 and SC251 retain separate authored provenance and final relay/selector graphs',()=>{
 const relay=L.byId['motor-direct-power-outline-019'],selector=L.byId['motor-direct-power-outline-020'];
 assert.equal(relay.project.wires.length,13);assert.equal(relay.project.components.filter(c=>c.typeId==='coil-contactor').length,1);
 assert.equal(selector.project.wires.length,18);assert.equal(selector.project.components.filter(c=>c.typeId==='coil-contactor').length,2);
 assert.equal(selector.pedagogyReview.titleTopologyIssue,'INDEPENDENT_NC_MECHANICAL_INTERLOCK_PENDING');
 const {curriculum:final,make}=require('./helpers/tutorial-opening-gate.cjs').openingGate();
 const a=final.byId[relay.id],b=final.byId[selector.id],p=make(a),q=make(b);
 assert.equal(a.sc379RelaySeal,'24v-relay-k1-no-hold-v1');assert.equal(p.wires.length,9);
 assert.equal(p.components.filter(c=>c.typeId==='coil-relay').length,1);assert.ok(!p.components.some(c=>c.typeId==='motor-3p'));
 assert.equal(b.sc380ElectricalInterlock,'selector-3-pos2-pin14-two-nc-v1');assert.equal(q.wires.length,20);
 assert.equal(q.components.filter(c=>c.typeId==='contact-nc').length,2);
 assert.equal(b.pedagogyReview.titleTopologyIssue,'MECHANICAL_INTERLOCK_STILL_PENDING');
 for(const l of [a,b])for(const k of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance','nativeDynamicAcceptance'])assert.equal(l.pedagogyReview[k],false);
 assert.equal(b.pedagogyReview.independentElectricalInterlockAcceptance,false);
});
test('1655 lesson IDs, original sensor quizzes, and SC217/SC224/SC235 fixes persist',()=>{
 assert.equal(L.lessons.length,1655);
 const first=L.lessons.findIndex(x=>x.id==='electronic-component-basics-outline-001');
 assert.ok(first>0);
 const ids=rows.map(x=>x[0]);
 assert.deepEqual(Array.from(L.lessons.slice(first,first+14),x=>x.id),ids);
 for(const n of [2,3,4,5,6,7,8,9,10,13,14]){
  const l=L.byId['sensor-analog-apps-src-'+String(n).padStart(2,'0')];
  assert.ok(l.quiz);assert.equal(l.topicReview?.sourceQuestionPreserved,true);
 }
 const expect={
  'panel-power-systems-src-04':['mcb-1p','rcd-2p'],
  'panel-power-systems-src-11':['meter-combined-ct','current-transformer'],
  'workshop-safety-mechanics-src-08':['tutorial-conductor-cable','tutorial-soldering']
 };
 for(const [id,types] of Object.entries(expect))
  assert.deepEqual(Array.from(L.byId[id].project.components,c=>c.typeId),types);
});
