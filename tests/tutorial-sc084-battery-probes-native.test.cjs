'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const Simulation=require('../dist/simulation.js');
const root=path.join(__dirname,'../dist');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const lessons=JSON.parse(JSON.stringify(require('../dist/tutorial-source-outline.js')));
const ctx={window:{DTSTutorialLessons:lessons}};
for(const file of ['tutorial-pedagogy.js','tutorial-dc-batch-e.js','tutorial-dc-native-batch-o.js','tutorial-source-first20-specific.js'])vm.runInNewContext(read(file),ctx,{filename:file});
const library={window:{}};
for(const file of ['library.js','clamp-meter.js','installation-v118.js','design-library.js','electronics-library-v119.js','electronics-ics-v11920.js','arduino-library.js','dold-library.js','hcfa-library.js','tutorial-components.js'])vm.runInNewContext(read(file),library,{filename:file});
const defs=Object.fromEntries(library.window.DTSDesignLibrary.extend(library.window.COMPONENT_LIBRARY).map(d=>[d.id,d]));
const fresh=()=>JSON.parse(JSON.stringify(lessons.byId['dc-circuits-src-03'].project));
const part=(p,id)=>p.components.find(c=>c.id===id);
const solve=p=>{const result=Simulation.solve(p,defs,{now:1000});assert.equal(result.blocked,false);return part(p,'v1')._meter};

test('SC084 two 1.5V cells measure their real 3V series voltage',()=>{
 const p=fresh(),meter=solve(p);
 assert.equal(meter.warning,'');assert.ok(Math.abs(meter.value-3)<.02);
 assert.ok(Math.abs(part(p,'r1')._currentValue-.03)<.001);
});

for(const missing of ['both','red','black','invalid'])test(`SC084 ${missing} detached/missing tip reports OL, not measured zero`,()=>{
 const p=fresh();
 if(missing==='both'||missing==='red')delete part(p,'v1-red').probeTarget;
 if(missing==='both'||missing==='black')delete part(p,'v1-black').probeTarget;
 if(missing==='invalid')part(p,'v1-red').probeTarget={c:'b1',p:'missing'};
 const meter=solve(p);
 assert.equal(meter.display,'OL');assert.equal(meter.value,null);assert.match(meter.warning,/prob|temas/i);
});

test('SC084 both probes at one valid electrical node measure genuine 0V',()=>{
 const p=fresh();part(p,'v1-black').probeTarget={c:'b1',p:'+'};
 const meter=solve(p);assert.equal(meter.warning,'');assert.ok(Math.abs(meter.value)<.02);
});
