'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {curriculum:L,make}=require('./helpers/tutorial-opening-gate.cjs').openingGate();
const cases=[
 ['oscillator-filter-apps-outline-058',['tutorial-rf-receiver','arduino-signal-generator']],
 ['electronic-component-basics-outline-053',['tutorial-concept']],
 ['electronic-component-basics-outline-054',['sn74hc08n','sn74hc32n','sn74hc04n']],
 ['number-systems-outline-001',['tutorial-number-binary','tutorial-number-decimal','tutorial-number-hex']],
 ['number-systems-outline-002',['tutorial-number-decimal']],['number-systems-outline-003',['tutorial-number-binary']],
 ['number-systems-outline-004',['tutorial-number-hex']],['number-systems-outline-005',['tutorial-number-hex']],
 ['electronic-component-basics-outline-055',['sn74hc08n','sn74hc32n']],
 ['digital-logic-apps-outline-017',['sn74hc00n']],['digital-logic-apps-outline-018',['sn74hc02n']],
 ['digital-logic-apps-outline-019',['sn74hc86n']],['digital-logic-apps-outline-020',['cd4077be']],
 ['electronic-component-basics-outline-056',['tutorial-concept']]
];
test('SC420–433 actual authored order, zero wiring and original reference source remain intact',()=>{
 const i=L.lessons.findIndex(l=>l.id===cases[0][0]);assert.deepEqual(Array.from(L.lessons.slice(i,i+14),l=>l.id),cases.map(c=>c[0]));
 for(const [id,types] of cases){const l=L.byId[id],p=l.project,before=JSON.stringify(l);assert.equal(l.kind,'quiz');assert.equal(p.referenceOnly,true);assert.deepEqual(Array.from(p.components,c=>c.typeId),types);assert.equal(l.steps.length,0);assert.equal(p.wires.length,0);assert.equal(p.junctions.length,0);assert.equal(l.practiceGuide.method,'reference-only');assert.equal(l.practiceGuide.physicalTestAccepted,false);assert.equal(l.practiceGuide.pedagogicalAcceptance,false);assert.notEqual(l.pedagogyReview.nativeDynamicAcceptance,true);const copy=make(l);assert.equal(copy.tutorialLesson.phase,'quiz');assert.equal(copy.wires.length,0);assert.equal(JSON.stringify(l),before);}
});
for(const [id,type] of cases.filter(([id])=>['digital-logic-apps-outline-019','digital-logic-apps-outline-020'].includes(id)))test(id+' component and visible material identify same real XOR/XNOR package',()=>{
 const l=L.byId[id],c=l.project.components[0],m=l.materials[0];assert.equal(c.typeId,type[0]);assert.equal(m.componentId,c.id);assert.equal(m.typeId,c.typeId);assert.match(l.practiceGuide.steps[0],id.endsWith('019')?/farklıyken 1/:/aynıyken 1/);assert.equal(l.quiz.options[l.quiz.answer],id.endsWith('019')?'0':'1');
});
for(const [id] of cases)test(id+' rejects changed reference identity and false wired or dynamic acceptance',()=>{
 const reject=mutate=>{const l=structuredClone(L.byId[id]);mutate(l);assert.throws(()=>make(l),/Özgün FM\/sayısal referans kaynağı veya kabul sınırı değişmiş/,id)};
 reject(l=>{l.project.referenceOnly=false});reject(l=>{l.project.components[0].typeId='resistor'});reject(l=>{l.materials[0].typeId='resistor'});reject(l=>{l.project.components[0].ref='BAD'});reject(l=>{l.project.wires.push({id:'fake',from:{c:'pg0',p:'1'},to:{c:'pg0',p:'2'}})});reject(l=>{l.project.junctions.push({id:'BAD'})});reject(l=>{l.steps.push({from:{c:'pg0',p:'1'},to:{c:'pg0',p:'2'}})});reject(l=>{l.practiceGuide.physicalTestAccepted=true});reject(l=>{l.practiceGuide.pedagogicalAcceptance=true});reject(l=>{l.practiceGuide.method='virtual-circuit-check'});reject(l=>{l.project.tutorialLesson.phase='demo'});reject(l=>{l.quiz.answer=(l.quiz.answer+1)%l.quiz.options.length});
 for(const k of ['nativeDynamicAcceptance','frequencyResponseAcceptance','modulationRuntimeAcceptance','physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance'])reject(l=>{l.pedagogyReview[k]=true});
});
