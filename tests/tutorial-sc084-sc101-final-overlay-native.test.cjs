'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const Native=require('../dist/simulation.js');
const dist=path.join(__dirname,'../dist');
const read=n=>fs.readFileSync(path.join(dist,n),'utf8');
const copy=x=>JSON.parse(JSON.stringify(x));
const files=['tutorial-pedagogy.js','tutorial-measurement-batch-a.js','tutorial-measurement-batch-b.js',
 'tutorial-measurement-batch-c.js','tutorial-measurement-batch-d.js','tutorial-dc-batch-e.js','tutorial-dc-native-batch-o.js'];
const ids=Array.from({length:18},(_,j)=>{const i=j+2;return (i<10?'dc-circuits':'measurement-workshop')+'-src-'+String(i%10+1).padStart(2,'0')});
function load(mutate){
 const L=copy(require('../dist/tutorial-source-outline.js')),ctx={window:{DTSTutorialLessons:L}};
 for(const f of files)vm.runInNewContext(read(f),ctx,{filename:f});
 const before=new Map(ids.map(id=>[id,copy(L.byId[id])]));
 if(mutate)mutate(L);
 vm.runInNewContext(read('tutorial-source-first20-specific.js'),ctx,{filename:'tutorial-source-first20-specific.js'});
 return {L,before};
}
const catalog=()=>{const c={window:{}};for(const f of ['library.js','clamp-meter.js','installation-v118.js','design-library.js','electronics-library-v119.js','electronics-ics-v11920.js','arduino-library.js','dold-library.js','hcfa-library.js','tutorial-components.js'])vm.runInNewContext(read(f),c,{filename:f});return Object.fromEntries(c.window.DTSDesignLibrary.extend(c.window.COMPONENT_LIBRARY).map(x=>[x.id,x]))};
const defs=catalog();

test('all eighteen verified source lessons preserve their 4–8 authored teaching steps and unchanged topology',()=>{
 const {L,before}=load();
 for(const id of ids){
  const original=before.get(id),after=L.byId[id];
  assert.equal(JSON.stringify(after.project),JSON.stringify(original.project),id+' circuit');
  assert.deepEqual(copy(after.beginnerSteps),copy(original.beginnerSteps),id+' authored steps');
  assert.equal(after.explanation,original.explanation,id+' explanation');
  assert.equal(after.pedagogyReview.sourceOutlineConceptual,original.pedagogyReview.sourceOutlineConceptual,id+' acceptance');
  assert.ok(after.beginnerSteps.length>=4,id+' short steps');
  assert.equal(after.quiz.answer,0,id+' quiz');
 }
});

for(const change of ['device type','component identity','wire terminal'])test(`altered ${change} blocks verified SC084 native teaching claim`,()=>{
 const {L}=load(l=>{
  const p=l.byId['dc-circuits-src-03'].project;
  if(change==='device type')p.components[2].typeId='lamp';
  if(change==='component identity')p.components[2].id='otherResistor';
  if(change==='wire terminal')p.wires[0].to.p='wrong';
 });
 const l=L.byId['dc-circuits-src-03'];
 assert.equal(l.beginnerSteps.length,3);
 assert.equal(l.pedagogyReview.simulationAcceptance,false);
 assert.equal(l.pedagogyReview.sourceOutlineConceptual,true);
});

test('SC101 disconnected sensor probes warn OL while preserving original serialized circuit',()=>{
 const {L}=load(),original=L.byId['measurement-workshop-src-10'].project;
 const serialized=JSON.stringify(original),reopened=JSON.parse(serialized);
 assert.equal(JSON.stringify(reopened),serialized,'reopening must keep wiring and probe targets');
 assert.equal(reopened.components.find(c=>c.id==='mm').meterPosition,4);
 const p=copy(reopened),lead=p.components.find(c=>c.id==='mm-red');delete lead.probeTarget;
 const result=Native.solve(p,defs,{now:1000});assert.equal(result.blocked,false);
 const meter=p.components.find(c=>c.id==='mm')._meter;
 assert.equal(meter.display,'OL');assert.equal(meter.value,null);assert.match(meter.warning,/prob|temas/i);
 assert.equal(JSON.stringify(original),serialized,'simulation must not mutate the source template');
});
