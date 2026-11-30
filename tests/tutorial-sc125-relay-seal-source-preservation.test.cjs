'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js');
const relay=fs.readFileSync(path.join(__dirname,'../dist/tutorial-switching-relay-source-batch-u.js'),'utf8');
const guidance=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const id='electronic-switching-src-02',clone=x=>JSON.parse(JSON.stringify(x));
const apply=L=>{const context=vm.createContext({window:{DTSTutorialLessons:L}});vm.runInContext(relay,context);vm.runInContext(guidance,context)};
const parts=[['g1','arduino-bench-supply','G1'],['stop','push-nc','S0'],
 ['start','push-no','S1'],['hold','contact-no','K1'],['coil','coil-relay','K1']];
const routes=[['g1/P>stop/21','CONTROL'],['stop/22>start/13','CONTROL'],
 ['stop/22>hold/13','CONTROL'],['start/14>coil/A1','CONTROL'],
 ['hold/14>coil/A1','CONTROL'],['coil/A2>g1/M','0V']];
const pair=w=>w.from.c+'/'+w.from.p+'>'+w.to.c+'/'+w.to.p;

test('SC125: authored seven-step STOP-first K1 seal-in source survives all runtime overlays',()=>{
 const L=QA.curriculum(),before=clone(L.byId[id]);
 assert.equal(before.kind,'wiring');assert.equal(before.title,'Röle ile mühürleme');
 assert.deepEqual(before.project.components.map(c=>[c.id,c.typeId,c.ref]),parts);
 assert.deepEqual(before.project.wires.map(w=>[pair(w),w.role]),routes);
 assert.deepEqual(before.steps.map(w=>[pair(w),w.role]),routes);
 assert.equal(before.project.components[0].dcVoltage,24);
 assert.equal(before.project.components[0].currentLimit,1);
 assert.equal(before.beginnerSteps.length,7);
 assert.match(before.explanation,/STOP açılınca her iki yol da enerjisiz kalmalıdır/);
 apply(L);const after=L.byId[id];
 assert.deepEqual(clone(after.project),before.project);
 assert.deepEqual(clone(after.steps),before.steps);
 assert.deepEqual(clone(after.materials),before.materials);
 assert.deepEqual(clone(after.beginnerSteps),before.beginnerSteps);
 assert.equal(after.learningGoal,before.learningGoal);
 assert.equal(after.summary,before.summary);
 assert.equal(after.explanation,before.explanation);
 assert.deepEqual(clone(after.pedagogyReview.componentIds),parts.map(p=>p[1]));
 assert.match(after.quiz.question,/Başlat butonu bırakıldığında K1 bobininin çalışmasını hangi bağlantı sürdürür/);
 assert.equal(after.quiz.answer,0);
 assert.match(after.quiz.why,/S1’e paralel tutma yolu/);
 assert.match(after.safety,/24\s*VDC/i);
 for(const key of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance','simulationAcceptance','visualAcceptance']){
  assert.equal(after.pedagogyReview[key],false,key);
 }
});

test('SC125: false STOP bypass, K1 tag, terminal, wire role and acceptance are fail-closed',()=>{
 const corruptions=[
  l=>{l.project.components[0].ref='G2'},
  l=>{l.project.components[1].typeId='push-no'},
  l=>{l.project.components[1].ref='S2'},
  l=>{l.project.components[3].ref='K2'},
  l=>{l.project.components[4].ref='K2'},
  l=>{l.project.components[0].dcVoltage=230},
  l=>{l.project.components[0].currentLimit=5},
  l=>{l.project.wires[0].to.p='22'},
  l=>{l.project.wires[1].from.c='g1';l.project.wires[1].from.p='P'},
  l=>{l.project.wires[2].from.c='g1';l.project.wires[2].from.p='P'},
  l=>{l.project.wires[3].from.p='13'},
  l=>{l.project.wires[4].to.p='A2'},
  l=>{l.project.wires[5].to.p='P'},
  l=>{l.project.wires[4].role='SIGNAL'},
  l=>{l.project.wires.pop()},
  l=>{l.project.wires.push(clone(l.project.wires[0]))},
  l=>{l.project.junctions.push({id:'phantom',x:20,y:20})},
  l=>{l.steps[2].to.p='14'},
  l=>{l.project.wires[2].to.p='14';l.steps[2].to.p='14'},
  l=>{l.materials.pop()},
  l=>{l.materials[3].typeId='contact-nc'},
  l=>{l.beginnerSteps.pop()},
  l=>{l.pedagogyReview.physicalAcceptance=true},
  l=>{l.pedagogyReview.windowsVisualAcceptance=true},
  l=>{l.pedagogyReview.independentPedagogicalAcceptance=true},
  l=>{l.pedagogyReview.simulationAcceptance=true},
  l=>{l.pedagogyReview.visualAcceptance=true},
 ];
 for(let n=0;n<corruptions.length;n++){
  const L=QA.curriculum();corruptions[n](L.byId[id]);
  assert.throws(()=>apply(L),/SC125 canonical/,`negative ${n}`);
 }
});

test('SC125: Native START–release seal, STOP–release dropout, re-START and open-wire negatives',()=>{
 const L=QA.curriculum();apply(L);const source=L.byId[id].project,defs=QA.catalog();
 const p=clone(source),button=name=>p.components.find(c=>c.id===name);
 let tick=0;
 const solve=(start,stop)=>{
  button('start').state=start;button('stop').state=stop;
  const result=Native.solve(p,defs,{now:tick+=100});
  assert.ok(result.stable&&!result.blocked&&!result.shortCircuit&&!result.oscillating,`step ${tick}`);
  const coil=button('coil'),hold=button('hold');
  return [Boolean(coil._powered),Boolean(hold._closed)];
 };
 for(const [start,stop,want] of [
  [false,false,[false,false]],
  [true,false,[true,true]],
  [false,false,[true,true]],
  [false,true,[false,false]],
  [false,false,[false,false]],
  [true,false,[true,true]],
  [false,false,[true,true]],
 ])assert.deepEqual(solve(start,stop),want,`START=${start} STOP=${stop}`);

 // An open STOP feed or coil return removes power; an open holding wire
 // lets START pulse energize the coil but cannot sustain it after release.
 for(const missing of ['tw1','tw4','tw5','tw6']){
  const x=clone(source),start=x.components.find(c=>c.id==='start');
  x.wires=x.wires.filter(w=>w.id!==missing);
  start.state=true;
  const a=Native.solve(x,defs,{now:1200});
  assert.ok(a.stable&&!a.blocked&&!a.shortCircuit,missing);
  if(missing==='tw1'||missing==='tw4'||missing==='tw6'){
   assert.equal(Boolean(x.components.find(c=>c.id==='coil')._powered),false,missing);
  }else{
   assert.equal(Boolean(x.components.find(c=>c.id==='coil')._powered),true,missing);
   start.state=false;
   Native.solve(x,defs,{now:1300});
   assert.equal(Boolean(x.components.find(c=>c.id==='coil')._powered),false,missing+' release');
  }
 }
 // A mislabeled NO holding contact is not coupled to the K1 coil.
 const wrong=clone(source);wrong.components.find(c=>c.id==='hold').ref='K2';
 const start=wrong.components.find(c=>c.id==='start');start.state=true;
 Native.solve(wrong,defs,{now:1500});
 assert.equal(Boolean(wrong.components.find(c=>c.id==='coil')._powered),true);
 start.state=false;Native.solve(wrong,defs,{now:1600});
 assert.equal(Boolean(wrong.components.find(c=>c.id==='coil')._powered),false);
});
