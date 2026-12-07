'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync(require.resolve('../dist/tutorial-mode.js'),'utf8');
function setup({kind='wiring',referenceOnly=false,issue=null,phase='demo'}={}){
 const edge={id:'w1',from:{c:'a',p:'P'},to:{c:'b',p:'X1'},hint:'bağla'};
 const l={id:'test-lesson',kind,steps:kind==='wiring'?[structuredClone(edge)]:[],pedagogyReview:{titleTopologyIssue:issue},project:{referenceOnly,components:[{id:'a',typeId:'supply-dc-plus'},{id:'b',typeId:'lamp-green'}],wires:[structuredClone(edge)],junctions:[],tutorialLesson:{phase}}};
 const calls=[],root={DTSTutorialLessons:{byId:{[l.id]:l},lessons:[l]},document:{readyState:'loading',addEventListener(){},querySelector(){return null}},DTSEditor:{stop(){calls.push('stop')},render(){calls.push('render')},toast(){}}};
 vm.runInNewContext(script,{window:root});
 const p=structuredClone(l.project);p.tutorialLesson={id:l.id,phase:'rebuild',step:0};return {a:root.DTSTutorialMode,p,l,edge,calls};
}
test('corrupt guided session cursor cannot authorize a wire or throw',()=>{
 for(const step of [-1,-100,.5,'0',null,undefined,NaN,Infinity,{},[]]){
  const {a,p,edge}=setup();p.tutorialLesson.step=step;
  assert.equal(a.allowsGuidedWiring(p),false,String(step));assert.equal(a.canStart(p,edge.from),false);assert.equal(a.beforeWire(p,edge.from,edge.to).ok,false);
  a.afterWire(p,edge);assert.equal(p.tutorialLesson.phase,'rebuild');assert.ok(Object.is(p.tutorialLesson.step,step));
 }
});
test('reference or quiz rebuild and restart never mutate wires or invoke editor stop',()=>{
 for(const settings of [{kind:'quiz',phase:'quiz'},{kind:'wiring',referenceOnly:true},{kind:'wiring',issue:'NO_WIRED_CIRCUIT'}]){
  for(const method of ['startRebuild','restart']){
   const {a,p,calls,edge}=setup(settings);const before=JSON.stringify([p.wires,p.junctions,p.components]);
   assert.equal(a.allowsGuidedWiring(p),false);assert.equal(a.beforeWire(p,edge.from,edge.to).ok,false);a[method](p);
   assert.equal(JSON.stringify([p.wires,p.junctions,p.components]),before);assert.deepEqual(calls,[]);assert.equal(p.tutorialLesson.step,0);
  }
 }
});
test('valid guided lesson authorizes only the next real wire and still starts rebuild',()=>{
 const {a,p,calls,edge}=setup();assert.equal(a.allowsGuidedWiring(p),true);assert.equal(a.canStart(p,edge.from),true);assert.equal(a.beforeWire(p,edge.from,edge.to).ok,true);assert.equal(a.beforeWire(p,edge.from,{c:'x',p:'bad'}).ok,false);a.startRebuild(p);assert.equal(p.wires.length,0);assert.deepEqual(calls,['stop','render']);assert.equal(p.tutorialLesson.step,0);
});
test('unknown or inherited lesson identifiers do not create a locked tutorial session',()=>{
 const {a,p}=setup();for(const id of ['constructor','__proto__','toString','missing',null,{}]){p.tutorialLesson.id=id;assert.equal(a.locksEditing(p),false);assert.equal(a.allowsGuidedWiring(p),false);assert.equal(a.beforeWire(p,{},{}),null);}
});

test('same-length stale or duplicate guided steps cannot authorize nonexistent wiring',()=>{
 const {a,p,l,edge}=setup();const second={id:'w2',from:{c:'b',p:'X2'},to:{c:'a',p:'M'}};l.project.wires.push(second);
 l.steps=[structuredClone(edge),structuredClone(edge)];
 const before=JSON.stringify(l),runtime=a.ensureGuidedLesson(l);assert.equal(runtime.steps.length,2);assert.deepEqual(JSON.parse(JSON.stringify(runtime.steps[1].from)),second.from);assert.equal(JSON.stringify(l),before);
 p.tutorialLesson.step=1;assert.equal(a.beforeWire(p,edge.from,edge.to).ok,false);assert.equal(a.beforeWire(p,second.from,second.to).ok,true);
});
test('malformed same-length step is repaired from real wire without an exception',()=>{
 const {a,p,l,edge}=setup();l.steps=[null];assert.doesNotThrow(()=>a.ensureGuidedLesson(l));assert.equal(a.beforeWire(p,edge.from,edge.to).ok,true);
});
test('valid ordered guided steps retain their hints and identity with preconnected probe leads',()=>{
 const {a,l,edge}=setup();const second={id:'w2',from:{c:'b',p:'X2'},to:{c:'a',p:'M'}};l.project.wires.push(second,{id:'probe',probeLead:true,from:{c:'meter',p:'V'},to:{c:'probe',p:'PLUG'}});
 const ordered=[{...structuredClone(second),hint:'second first'},{...structuredClone(edge),hint:'custom first'}];l.steps=ordered;
 const before=JSON.stringify(l),runtime=a.ensureGuidedLesson(l);assert.equal(l.steps,ordered);assert.equal(runtime.steps[0].hint,'second first');assert.equal(runtime.steps[1].hint,'custom first');assert.equal(JSON.stringify(l),before);
});
test('probe-only explore lesson stays explore and cannot start a redundant rebuild',()=>{
 const {a,l,p,edge,calls}=setup({kind:'explore'});l.project.wires[0].probeLead=true;l.steps=[structuredClone(edge)];
 const before=JSON.stringify(l),runtime=a.ensureGuidedLesson(l);assert.equal(runtime.kind,'explore');assert.equal(runtime.steps.length,0);assert.equal(JSON.stringify(l),before);assert.equal(a.allowsGuidedWiring(p),false);a.startRebuild(p);assert.deepEqual(calls,[]);
});
test('legacy guide including a preconnected probe retains real wire authored hints',()=>{
 const {a,l,edge}=setup();const lead={id:'probe',probeLead:true,from:{c:'meter',p:'V'},to:{c:'probe',p:'PLUG'}};l.project.wires.push(lead);l.steps=[{...structuredClone(lead),hint:'already connected'},{...structuredClone(edge),hint:'authored'}];
 const before=JSON.stringify(l),runtime=a.ensureGuidedLesson(l);assert.equal(runtime.steps.length,1);assert.equal(runtime.steps[0].hint,'authored');assert.equal(JSON.stringify(l),before);
});
