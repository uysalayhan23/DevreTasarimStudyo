'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const files=['tutorial-lessons.js',...Array.from(read('tutorial-mode.js').matchAll(/await loadScript\('([^'?]+)\?[^']+'\)/g),m=>m[1])];
const layer='tutorial-installation-safety-batch-r.js',index=files.indexOf(layer),ids=Array.from({length:6},(_,i)=>'installation-grounding-src-'+String(i+5).padStart(2,'0'));
const ctx=vm.createContext({window:{}});for(const f of files.slice(0,index))vm.runInContext(read(f),ctx,{filename:f});
const L=ctx.window.DTSTutorialLessons,original=Object.fromEntries(ids.map(id=>[id,structuredClone(L.byId[id])]));
const apply=(lessons)=>vm.runInNewContext(read(layer),{window:{DTSTutorialLessons:lessons}},{filename:layer});
const fresh=()=>({byId:structuredClone(original)});
test('SC106 actual loader accepts SC106–111 authored cards without rewriting any source byte',()=>{
 const data=fresh();apply(data);assert.equal(data._installationSafetyBatchRProtected,true);
 for(const id of ids)assert.deepEqual(data.byId[id],original[id],id);
 assert.deepEqual(data.byId[ids[5]].project.components.map(c=>c.typeId),['supply-1p','rcd-2p','socket-power','ground']);
});
test('SC106 protected source rejects altered SC111 topology, guide and fabricated safety acceptance',()=>{
 for(const mutate of [l=>l.project.components[1].typeId='mcb-2p',l=>l.project.components[1].ref='F99',l=>l.project.wires.push({id:'bad'}),l=>l.steps.push({id:'bad'}),l=>l.pedagogyReview.physicalAcceptance=true,l=>l.pedagogyReview.windowsVisualAcceptance=true,l=>l.pedagogyReview.independentPedagogicalAcceptance=true,l=>l.materials.pop()]){
  const data=fresh();mutate(data.byId[ids[5]]);const before=JSON.stringify(data.byId);assert.throws(()=>apply(data),/Non-placeholder or missing grounding lesson/);assert.equal(JSON.stringify(data.byId),before);assert.notEqual(data._installationSafetyBatchRProtected,true);
 }
});
