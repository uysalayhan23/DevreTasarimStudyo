'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const files=['tutorial-lessons.js',...Array.from(read('tutorial-mode.js').matchAll(/await loadScript\('([^'?]+)\?[^']+'\)/g),m=>m[1])];
const layer='tutorial-modulation-concepts-batch-ad.js',idx=files.indexOf(layer),ids=Array.from({length:7},(_,i)=>'oscillator-filter-apps-outline-'+String(i+54).padStart(3,'0'));
const ctx=vm.createContext({window:{}});for(const f of files.slice(0,idx))vm.runInContext(read(f),ctx,{filename:f});
const original=Object.fromEntries(ids.map(id=>[id,structuredClone(ctx.window.DTSTutorialLessons.byId[id])]));
const fresh=()=>({byId:structuredClone(original),_practiceGuideBatchN:true});const apply=L=>vm.runInNewContext(read(layer),{window:{DTSTutorialLessons:L}},{filename:layer});
test('AD actual N/AC/AG loader preserves RF reference sources and performs existing bounded Colpitts repair',()=>{
 const L=fresh();apply(L);assert.equal(L._modulationConceptBatchAD,true);
 for(const id of ids.slice(0,6)){const l=L.byId[id],b=original[id];for(const k of ['project','steps','materials','kind','title','summary','pedagogyReview','practiceGuide'])assert.equal(JSON.stringify(l[k]),JSON.stringify(b[k]),id+' '+k);assert.notEqual(l.quiz.question,b.quiz.question);assert.equal(l.quiz.answer,0);}
 const l=L.byId[ids[6]];assert.deepEqual(Array.from(l.project.components,c=>c.typeId),['arduino-bd139','reactor','capacitor','capacitor']);assert.equal(l.project.wires.length,0);assert.equal(l.project.referenceOnly,true);assert.equal(l.materials.length,4);assert.equal(JSON.stringify(l.practiceGuide),JSON.stringify(original[ids[6]].practiceGuide));
 const snapshot=JSON.stringify(L);apply(L);assert.equal(JSON.stringify(L),snapshot);
});
test('AD rejects unknown personalization, false acceptance and topology mutations atomically',()=>{
 const mutations=[l=>l.quiz.question='Özel soru',l=>l.quiz.options[1]='değişti',l=>l.quiz.why='sahte',l=>l.quiz.answer=1,l=>l.project.components[0].ref='BAD',l=>l.project.junctions.push({id:'bad'}),l=>l.materials.pop(),l=>l.pedagogyReview.physicalAcceptance=true,l=>l.pedagogyReview.modulationRuntimeAcceptance=true,l=>l.practiceGuide.physicalTestAccepted=true];
 for(const mutate of mutations){const L=fresh();mutate(L.byId[ids[4]]);const before=JSON.stringify(L);assert.throws(()=>apply(L));assert.ok(JSON.stringify(L)===before,'atomic rejection');}
 const L=fresh();L.byId[ids[6]].materials.pop();const before=JSON.stringify(L);assert.throws(()=>apply(L));assert.ok(JSON.stringify(L)===before,'Colpitts preflight');
});
