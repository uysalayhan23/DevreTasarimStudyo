'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const Simulation=require('../dist/simulation.js');
const dist=path.join(__dirname,'../dist');
const read=name=>fs.readFileSync(path.join(dist,name),'utf8');
const copy=value=>JSON.parse(JSON.stringify(value));

function curriculum(){
 const lessons=copy(require('../dist/tutorial-source-outline.js'));
 const ctx={window:{DTSTutorialLessons:lessons}};
 let before;
 for(const name of ['tutorial-pedagogy.js','tutorial-dc-batch-e.js','tutorial-dc-native-batch-o.js','tutorial-source-first20-specific.js']){
  if(name==='tutorial-source-first20-specific.js')before=copy(lessons.byId['dc-circuits-src-02']);
  vm.runInNewContext(read(name),ctx,{filename:name});
 }
 return {after:lessons.byId['dc-circuits-src-02'],before};
}
function catalog(){
 const ctx={window:{}};
 for(const f of ['library.js','clamp-meter.js','installation-v118.js','design-library.js','electronics-library-v119.js','electronics-ics-v11920.js','arduino-library.js','dold-library.js','hcfa-library.js','tutorial-components.js'])vm.runInNewContext(read(f),ctx,{filename:f});
 return Object.fromEntries(ctx.window.DTSDesignLibrary.extend(ctx.window.COMPONENT_LIBRARY).map(d=>[d.id,d]));
}
const {after, before}=curriculum(),defs=catalog(),part=(p,id)=>p.components.find(c=>c.id===id);
const fresh=()=>copy(after.project);
const simulate=p=>{const result=Simulation.solve(p,defs,{now:1000});assert.equal(result.blocked,false);return {result,meter:part(p,'v1')._meter}};

test('SC083 real wiring lab must not be downgraded to an unverified concept card by the final source overlay',()=>{
 assert.equal(after.id,'dc-circuits-src-02');
 assert.equal(after.kind,'wiring');
 assert.equal(after.dcSourceRich,true);
 assert.equal(after.project.tutorialExplore?.type,'dc-source-connections');
 assert.equal(after.project.components.length,5);assert.equal(after.project.wires.length,4);
 assert.deepEqual(copy(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.explanation,before.explanation);
 assert.doesNotMatch(after.explanation,/konuya özel kablolu deney olarak doğrulanmış değildir/);
 assert.notEqual(after.pedagogyReview?.sourceOutlineConceptual,true);
 assert.notEqual(after.pedagogyReview?.simulationAcceptance,false);
 assert.equal(after.steps.length,before.steps.length);
});

test('SC083 24 V / 1 kΩ native baseline draws 24 mA and measures 24 V',()=>{
 const p=fresh(),{result,meter}=simulate(p);
 assert.equal(result.shortCircuit,false);assert.equal(result.stable,true);
 assert.equal(part(p,'g1').dcVoltage,24);assert.equal(part(p,'r1').resistance,1000);
 assert.ok(Math.abs(part(p,'r1')._currentValue-.024)<.001);
 assert.equal(meter.warning,'');assert.ok(Math.abs(meter.value-24)<.02);
});

test('SC083 editable supply remains physical: 12 V across 1 kΩ yields 12 mA and 12 V',()=>{
 const p=fresh();part(p,'g1').dcVoltage=12;
 const {meter}=simulate(p);
 assert.ok(Math.abs(part(p,'r1')._currentValue-.012)<.001);
 assert.equal(meter.warning,'');assert.ok(Math.abs(meter.value-12)<.02);
});

test('SC083 reversed probes show negative voltage, same-node contact shows real zero',()=>{
 for(const [red,black,expected] of [['2','1',-24],['1','1',0]]){
  const p=fresh();part(p,'v1-red').probeTarget={c:'r1',p:red};part(p,'v1-black').probeTarget={c:'r1',p:black};
  const {meter}=simulate(p);assert.equal(meter.warning,'');assert.ok(Math.abs(meter.value-expected)<.02);
 }
});

for(const [title,targets] of [
 ['both tips detached',{}],
 ['red tip detached',{'v1-black':{c:'r1',p:'2'}}],
 ['black tip detached',{'v1-red':{c:'r1',p:'1'}}],
 ['invalid red terminal',{'v1-red':{c:'r1',p:'missing'},'v1-black':{c:'r1',p:'2'}}],
 ['black tip on missing component',{'v1-red':{c:'r1',p:'1'},'v1-black':{c:'missing',p:'2'}}]
])test(`SC083 negative: ${title} yields OL, not an authentic 0 V`,()=>{
 const p=fresh();for(const id of ['v1-red','v1-black'])delete part(p,id).probeTarget;
 for(const [id,v] of Object.entries(targets))part(p,id).probeTarget=v;
 const {meter}=simulate(p);
 assert.equal(meter.display,'OL');assert.equal(meter.value,null);assert.match(meter.warning,/prob|temas|ölçüm/i);
});

test('SC083 broken positive or return wire stops load current without fabricating a meter short',()=>{
 for(const end of ['P','M']){
  const p=fresh();p.wires=p.wires.filter(w=>![w.from,w.to].some(e=>e.c==='g1'&&e.p===end));
  const {result}=simulate(p);assert.equal(result.shortCircuit,false);
  assert.ok(Math.abs(part(p,'r1')._currentValue||0)<.0001,end);
 }
});

test('SC083 probe tips can touch real conductor wires, not only component terminals',()=>{
 const p=fresh(),feed=p.wires.find(w=>[w.from,w.to].some(e=>e.c==='g1'&&e.p==='P')),
   ret=p.wires.find(w=>[w.from,w.to].some(e=>e.c==='g1'&&e.p==='M'));
 assert.ok(feed?.id&&ret?.id);
 part(p,'v1-red').probeTarget={w:feed.id};
 part(p,'v1-black').probeTarget={w:ret.id};
 const {meter}=simulate(p);
 assert.equal(meter.warning,'');assert.ok(Math.abs(meter.value-24)<.02);
});

test('SC083 unplugged voltage jack gives OL and leaves independent 24 mA load intact',()=>{
 const p=fresh();p.wires=p.wires.filter(w=>![w.from,w.to].some(e=>e.c==='v1'&&e.p==='V'));
 const {meter}=simulate(p);assert.equal(meter.display,'OL');assert.match(meter.warning,/yuva|prob/i);
 assert.ok(Math.abs(part(p,'r1')._currentValue-.024)<.001);
});
