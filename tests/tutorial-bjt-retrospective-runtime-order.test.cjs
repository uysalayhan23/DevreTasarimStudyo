'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const files=['tutorial-lessons.js',...Array.from(read('tutorial-mode.js').matchAll(/await loadScript\('([^'?]+)\?[^']+'\)/g),m=>m[1])];
const layer='tutorial-retrospective-bjt-temrin-batch-ah.js',idx=files.indexOf(layer),ids=['065','066','067','040','041','042'].map(s=>'oscillator-filter-apps-outline-'+s);
function prefix(){const ctx=vm.createContext({window:{}});for(const f of files.slice(0,idx))vm.runInContext(read(f),ctx,{filename:f});return ctx;}
const ctx=prefix(),L=ctx.window.DTSTutorialLessons,original=Object.fromEntries(ids.map(id=>[id,JSON.stringify(L.byId[id])]));
test('AH actual loader keeps already repaired SC725–727 and their canonical donor lessons byte-identical',()=>{
 vm.runInContext(read(layer),ctx,{filename:layer});assert.equal(L._retrospectiveBjtTemrinBatchAH,true);for(const id of ids)assert.equal(JSON.stringify(L.byId[id]),original[id],id);
});
test('AH revalidates repaired graph after AE and rejects a forged marker or a changed resistor/route before mutating any lesson',()=>{
 for(const mutate of [l=>l.project.wires[0].to.p='2',l=>l.project.components.find(c=>c.id==='rc1').resistance=2,l=>l.pedagogyReview.scBjtRcRealCircuitRepair='fake',l=>l.pedagogyReview.physicalAcceptance=true]){const c=prefix(),data=c.window.DTSTutorialLessons;mutate(data.byId[ids[1]]);const before=ids.map(id=>JSON.stringify(data.byId[id]));assert.throws(()=>vm.runInContext(read(layer),c,{filename:layer}));assert.deepEqual(ids.map(id=>JSON.stringify(data.byId[id])),before);assert.notEqual(data._retrospectiveBjtTemrinBatchAH,true);}
});
