'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const files=['tutorial-lessons.js',...Array.from(read('tutorial-mode.js').matchAll(/await loadScript\('([^'?]+)\?[^']+'\)/g),m=>m[1])];
const layer='tutorial-filter-source-batch-ac.js',idx=files.indexOf(layer),ids=Array.from({length:7},(_,i)=>'oscillator-filter-apps-outline-'+String(i+47).padStart(3,'0'));
const ctx=vm.createContext({window:{}});for(const f of files.slice(0,idx))vm.runInContext(read(f),ctx,{filename:f});
const original=Object.fromEntries(ids.map(id=>[id,structuredClone(ctx.window.DTSTutorialLessons.byId[id])]));
const fresh=()=>({byId:structuredClone(original),_practiceGuideBatchN:true});
const apply=L=>vm.runInNewContext(read(layer),{window:{DTSTutorialLessons:L}},{filename:layer});
const protect=l=>JSON.stringify([l.project,l.steps,l.materials,l.summary,l.kind,l.practiceGuide,l.explanation,l.learningGoal]);
test('AC actual runtime accepts known N quizzes, preserves sources and practice guides, supplies specific AC pedagogy',()=>{
 const L=fresh();apply(L);assert.equal(L._filterSourceBatchAC,true);
 for(const id of ids){const l=L.byId[id];assert.equal(protect(l),protect(original[id]),id);assert.equal(l.quiz.answer,0);assert.equal(l.quiz.options.length,3);assert.notEqual(l.quiz.question,original[id].quiz.question,id);assert.equal(l.pedagogyReview.filterConceptQuizVersion,'v1.19.20-filter-source-batch-ac');assert.equal(l.pedagogyReview.titleTopologyStatus,'REVIEW');for(const [k,v] of Object.entries(original[id].pedagogyReview))assert.deepEqual(l.pedagogyReview[k],v,k);}
 assert.match(L.byId[ids[1]].quiz.question,/Pasif/);assert.match(L.byId[ids[6]].quiz.question,/twin-T/);const snapshot=JSON.stringify(L);apply(L);assert.equal(JSON.stringify(L),snapshot);
});
test('AC unknown personalization, altered topology and false acceptance are rejected atomically before any card is changed',()=>{
 const mutations=[l=>l.quiz.question='Özel soru',l=>l.quiz.options[1]='değişti',l=>l.quiz.why='sahte',l=>l.quiz.answer=1,l=>l.project.components[0].typeId='resistor',l=>l.project.components[0].ref='BAD',l=>l.project.junctions.push({id:'bad'}),l=>l.materials.pop(),l=>l.pedagogyReview.physicalAcceptance=true,l=>l.pedagogyReview.modulationRuntimeAcceptance=true,l=>l.practiceGuide.physicalTestAccepted=true];
 for(const mutate of mutations){const L=fresh();mutate(L.byId[ids[6]]);const before=JSON.stringify(L);assert.throws(()=>apply(L));assert.equal(JSON.stringify(L),before);}
});
