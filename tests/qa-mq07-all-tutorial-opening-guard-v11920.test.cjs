'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum:L,make}=openingGate();
test('MQ-12 all 1655 tutorial projects pass actual checkedLessonProject source gate',()=>{
 assert.equal(L.lessons.length,1655);
 for(const lesson of L.lessons){
  let p;
  assert.doesNotThrow(()=>{p=make(lesson)},'open '+lesson.id);
  assert.equal(p.tutorialLesson.id,lesson.id);
  assert.equal(p.projectId,'tutorial-session-'+lesson.id);
 }
});
for(const [id,type] of [['electronic-switching-src-16','bta16-600b-triac'],['opamp-apps-src-13','lm358p-dip8'],['opamp-apps-src-14','lm358p-dip8']]){
 test(id+' opening guard rejects missing canonical device',()=>{
  const lesson=JSON.parse(JSON.stringify(L.byId[id]));
  lesson.project.components=lesson.project.components.filter(x=>x.typeId!==type);
  assert.throws(()=>make(lesson),id==='electronic-switching-src-16'?/Triyak dersi/:/gerçek LM358\/R-C devresi bulunamadı/);
 });
}
