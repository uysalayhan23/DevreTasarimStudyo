'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const files=['tutorial-lessons.js',...Array.from(read('tutorial-mode.js').matchAll(/await loadScript\('([^'?]+)\?[^']+'\)/g),m=>m[1])];
const layer='tutorial-oscillator-temrin-truth-batch-ae.js',idx=files.indexOf(layer),ids=Array.from({length:7},(_,i)=>'oscillator-filter-apps-outline-'+String(i+61).padStart(3,'0'));
const ctx=vm.createContext({window:{}});for(const f of files.slice(0,idx))vm.runInContext(read(f),ctx,{filename:f});
const original=Object.fromEntries(ids.map(id=>[id,structuredClone(ctx.window.DTSTutorialLessons.byId[id])]));
const fresh=()=>({byId:structuredClone(original),_practiceGuideBatchN:true});const apply=L=>vm.runInNewContext(read(layer),{window:{DTSTutorialLessons:L}},{filename:layer});
test('AE preserves all three locked two-BD139 repairs and completes the four concept cards',()=>{
 const L=fresh();apply(L);assert.equal(L._oscillatorTemrinTruthBatchAE,true);
 for(const id of ids.slice(4)){assert.equal(JSON.stringify(L.byId[id]),JSON.stringify(original[id]),id);assert.equal(L.byId[id].project.components.filter(c=>c.typeId==='bd139-npn').length,2);}
 for(const id of ids.slice(0,4)){const l=L.byId[id],b=original[id];for(const k of ['project','steps','materials','kind','title','practiceGuide'])assert.equal(JSON.stringify(l[k]),JSON.stringify(b[k]),id+' '+k);assert.equal(l.pedagogyReview.titleTopologyStatus,'REVIEW');assert.equal(l.pedagogyReview.nativeDynamicAcceptance,false);assert.notEqual(l.quiz.question,b.quiz.question);}
 const snapshot=JSON.stringify(L);apply(L);assert.equal(JSON.stringify(L),snapshot);
});
test('AE rejects corrupted repaired circuits and false acceptance before editing any earlier cards',()=>{
 for(const mutate of [l=>l.pedagogyReview.scBjtRcRealCircuitRepair='fake',l=>l.project.wires.pop(),l=>l.project.wires[0].to.p='2',l=>l.project.components[0].dcVoltage=24,l=>l.project.components.find(c=>c.id==='rc1').resistance=2,l=>l.project.components.find(c=>c.id==='q1').mq07StandaloneBjtAstable=true,l=>l.steps.pop(),l=>l.quiz.answer=1,l=>l.pedagogyReview.physicalAcceptance=true,l=>l.practiceGuide.physicalTestAccepted=true]){const L=fresh();mutate(L.byId[ids[4]]);const before=JSON.stringify(L);assert.throws(()=>apply(L));assert.ok(JSON.stringify(L)===before,'atomic');}
});
