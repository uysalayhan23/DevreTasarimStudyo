'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum,make}=openingGate();
test('SC48/SC49 canonical LM358 DIP8 RC lessons pass actual opening gate',()=>{
 for(const id of ['opamp-apps-src-13','opamp-apps-src-14']){
  const l=curriculum.byId[id];
  assert.ok(l);
  const p=make(l);
  assert.equal(p.tutorialLesson.id,id);
  assert.ok(p.components.some(c=>c.typeId==='lm358p-dip8'));
  assert.ok(p.components.some(c=>c.typeId==='capacitor'));
  assert.ok(p.wires.length>0);
 }
});
test('SC48 guard still rejects unrelated no-LM358 project',()=>{
 const bad=JSON.parse(JSON.stringify(curriculum.byId['opamp-apps-src-13']));
 bad.project.components=bad.project.components.filter(c=>c.typeId!=='lm358p-dip8');
 assert.throws(()=>make(bad),/gerçek LM358\/R-C devresi bulunamadı/);
});
