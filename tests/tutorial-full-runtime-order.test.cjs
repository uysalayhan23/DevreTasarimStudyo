'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const files=['tutorial-lessons.js',...Array.from(read('tutorial-mode.js').matchAll(/await loadScript\('([^'?]+)\?[^']+'\)/g),m=>m[1])];
const layer='tutorial-next50-guidance.js',idx=files.indexOf(layer),ids=[...Array.from({length:8},(_,i)=>'electronic-switching-src-'+(12+i)),'sensor-analog-apps-src-01','sensor-analog-apps-src-05'];
const ctx=vm.createContext({window:{}});for(const f of files.slice(0,idx))vm.runInContext(read(f),ctx,{filename:f});
const L=ctx.window.DTSTutorialLessons,original=Object.fromEntries(ids.map(id=>[id,structuredClone(L.byId[id])]));
const nextIds=JSON.parse(read(layer).match(/const ids=(\[[^\n]+\]);/)[1]);
const beforeNext=Object.fromEntries(nextIds.map(id=>[id,structuredClone(L.byId[id])]));
function fresh(){const data={byId:{...L.byId},_switchingSemiconductorsBatchV:true,_sensorSourceBatchW:true};for(const id of nextIds)data.byId[id]=structuredClone(beforeNext[id]);return data;}
function apply(data){vm.runInNewContext(read(layer),{window:{DTSTutorialLessons:data}},{filename:layer});}
test('full production script order accepts exact V/W pedagogy without losing topology or earlier teaching, then reaches final curriculum gate',()=>{
 const data=fresh();apply(data);assert.equal(data._next50Guidance,true);
 for(const id of ids){const l=data.byId[id],b=original[id];for(const k of ['project','steps','materials','explanation','summary','kind','title'])assert.equal(JSON.stringify(l[k]),JSON.stringify(b[k]),id+' '+k);assert.deepEqual(Array.from(l.beginnerSteps.slice(0,b.beginnerSteps.length)),b.beginnerSteps,id);assert.equal(l.pedagogyReview.physicalAcceptance,false);assert.notEqual(l.pedagogyReview.windowsVisualAcceptance,true);}
 for(const f of files.slice(idx))vm.runInContext(read(f),ctx,{filename:f});
 assert.equal(L.lessons.length,1655);assert.equal(new Set(L.lessons.map(l=>l.id)).size,1655);for(const key of ['_sc379RelaySeal','_sc380SelectorInterlock','_sc243Sc262Specific','_sc263Sc282Stories','_sc263OnDelayMotor','_sc271StopRearmGuard','_sc305StopRearmGuard','_sc307MasterGuard'])assert.ok(L[key],key);assert.ok(L.mebCurriculum?.audit);
});
test('next50 rejects altered V/W questions, teaching, flags and physical topology',()=>{
 for(const id of ['electronic-switching-src-12','sensor-analog-apps-src-01'])for(const mutate of [l=>l.quiz.options[1]='forged',l=>l.quiz.why='forged',l=>l.beginnerSteps[0]='forged',l=>l.pedagogyReview.physicalAcceptance=true,l=>l.project.wires[0].to.p='forged']){const data=fresh();mutate(data.byId[id]);assert.throws(()=>apply(data),/SC13[5-9] canonical|SC143 canonical/);}
});
