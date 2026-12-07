'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Solver=require('../dist/simulation.js'),Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog();
const reasons={13:'TWO_STATION_NATIVE_PENDING',14:'REVERSING_NATIVE_PENDING'};
const lesson=n=>L.byId['plc-hardware-programming-src-'+String(n).padStart(2,'0')];
// These programs are explicit test-only virtual Ladder exercises. They are
// never copied into the authored reference or claimed as physical safety logic.
const no=ref=>({type:'NO',ref}),nc=ref=>({type:'NC',ref});
const rung=(id,ref,paths)=>({id,paths,coil:{type:'OUT',ref}});
function exercise(n){
 const p=Projects.editableCopy(structuredClone(lesson(n).project)),cpu=p.components.find(c=>c.id==='plc');
 const stops=[no('I2'),...(n===13?[no('I4')]:[])],starts=n===13||n===14?['I1','I3']:['I1'];
 const arm=[ [...stops,...starts.map(nc)], [...stops,no('M1')] ];
 let rungs;
 if(n===14){
  // A conflicting/opposite command drops the arm before either output is
  // written. Both buttons must be released before a new direction request.
  // Separate logical permissives stay inside the runtime's path limit.
  rungs=[rung('R1','M2',[[nc('Q1')],[nc('I3')]]),rung('R2','M3',[[nc('Q2')],[nc('I1')]]),
   rung('R3','M4',[[nc('I1')],[nc('I3')]]),
   rung('R4','M1',[[...stops,nc('I1'),nc('I3')],[...stops,no('M1'),no('M2'),no('M3'),no('M4')]]),
   rung('R5','M5',[[...stops,no('M1'),nc('I3'),nc('Q2'),no('I1')],[...stops,no('M1'),nc('I3'),nc('Q2'),no('Q1')]]),
   rung('R6','M6',[[...stops,no('M1'),nc('I1'),nc('Q1'),no('I3')],[...stops,no('M1'),nc('I1'),nc('Q1'),no('Q2')]]),
   rung('R7','Q1',[[no('M5')]]),rung('R8','Q2',[[no('M6')]])];
 }else rungs=[rung('R1','M1',arm),rung('R2','Q1',[...starts.map(ref=>[...stops,no('M1'),no(ref)]),[...stops,no('M1'),no('Q1')]])];
 cpu.plcProgram='dts-ladder-v1';cpu.ladderProgram={version:1,rungs};return p;
}
for(let n=1;n<=19;n++)test('SC'+(181+n)+' actual PLC reference/topology scope matches lesson title',()=>{
 const l=lesson(n);assert.ok(l);const p=l.project,wired=[4,5,6,12,13,14].includes(n);
 assert.equal(l.kind,wired?'wiring':'quiz');assert.equal(p.wires.length,wired?(n===13?22:n===14?30:18):0);
 assert.ok(p.components.some(c=>c.typeId==='plc-hw-6es7211-1ae40-0xb0'));
 for(const c of p.components)assert.ok(defs[c.typeId],c.typeId);
 const issue=reasons[n]||(wired?null:'NO_WIRED_CIRCUIT');
 assert.equal(l.pedagogyReview.titleTopologyIssue,issue);
 assert.equal(l.pedagogyReview.titleTopologyStatus,issue?'REVIEW':'SOURCE_ALIGNED');
 for(const prop of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance','plcAdvancedLogicAcceptance'])assert.equal(l.pedagogyReview[prop],false);
 assert.ok(l.beginnerSteps.some(s=>s.includes('PASS verme')));
 const byId=Object.fromEntries(p.components.map(c=>[c.id,c]));
 for(const w of p.wires)for(const e of [w.from,w.to]){
  const part=byId[e.c];assert.ok(part,'unknown part '+e.c);
  assert.ok(defs[part.typeId]?.pins?.some(x=>x.id===e.p),e.c+'/'+e.p);
 }
 if(wired){
  assert.equal(p.components.filter(x=>x.typeId==='motor-3p').length,1);
  assert.equal(p.components.filter(x=>x.typeId==='coil-contactor').length,n===14?2:1);
  assert.equal(p.components.filter(x=>x.typeId==='push-no').length,n===13||n===14?2:1);
  assert.equal(p.components.filter(x=>x.typeId==='push-nc').length,n===13?2:1);
 }else{assert.match(l.explanation,/yoktur|bulunmaz|kablolanmamıştır|ölçülmez|yapılmamıştır|bağlanmamıştır|simüle edilmez|yürütülmez|oluşturulmamıştır/)}
});
for(const n of [4,5,6,12,13,14])test('SC'+(181+n)+' real PLC X10 input, X12 output, contactor and motor START/HOLD/STOP',()=>{
 const source=JSON.stringify(lesson(n)),p=exercise(n),c=Object.fromEntries(p.components.map(c=>[c.id,c]));
 const scenarios=[[0,false,false,false],[100,true,false,true],[200,false,false,true],[300,false,true,false],[400,false,false,false]];
 for(const [now,start,stop,running] of scenarios){
  c.start.state=start;c.stop.state=stop;
  const res=Solver.solve(p,defs,{now});
  assert.equal(res.stable,true);assert.equal(!!res.blocked,false);assert.equal(!!res.shortCircuit,false);
  const io=c.plc._plcRuntime;assert.equal(io.powered,true);
  assert.equal(io.inputs['X10:7'],start);assert.equal(io.inputs['X10:8'],!stop);
  assert.equal(io.outputs['X12:3'],running);
  assert.equal(io.program,'dts-ladder-v1');
  assert.equal(!!c.coil._active,running);assert.equal(!!c.motor._active,running);
 }
 assert.ok(p.wires.some(w=>w.from.c==='ac'&&w.from.p==='PE'&&w.to.c==='motor'&&w.to.p==='PE'));
 assert.equal(JSON.stringify(lesson(n)),source);
});
test('SC195 original forward main path and actual reverse K2 phase-swap path are distinct',()=>{
 const l=lesson(14),p=l.project,c=Object.fromEntries(p.components.map(x=>[x.id,x]));
 assert.equal(p.wires.length,30);
 assert.equal(p.components.filter(x=>x.typeId==='coil-contactor').length,2);
 assert.equal(p.components.filter(x=>x.typeId==='main-contact').length,2);
 assert.equal(p.components.filter(x=>x.typeId==='contact-nc').length,2);
 assert.equal(c.plc.plcProgram,'forward-reverse-interlocked');
 assert.equal(c.coil.ref,'K1');assert.equal(c.main.ref,'K1');
 assert.equal(c.coilR.ref,'K2');assert.equal(c.mainR.ref,'K2');
 assert.equal(c.ncF.ref,'K1');assert.equal(c.ncR.ref,'K2');
 const has=(a,ap,b,bp)=>p.wires.some(w=>
  w.from?.c===a&&w.from?.p===ap&&w.to?.c===b&&w.to?.p===bp);
 for(const [a,ap,b,bp] of [
  ['ps','P','reverse','13'],['reverse','14','plc','X10:9'],
  ['plc','X12:3','ncR','21'],['ncR','22','coil','A1'],
  ['plc','X12:4','ncF','21'],['ncF','22','coilR','A1'],
  ['coilR','A2','ps','M'],
  ['ac','L1','mainR','1'],['ac','L2','mainR','3'],['ac','L3','mainR','5'],
  ['mainR','2','motor','W'],['mainR','4','motor','V'],['mainR','6','motor','U']
 ])assert.ok(has(a,ap,b,bp),'Missing real forward/reverse terminal '+a+'/'+ap+'→'+b+'/'+bp);
 assert.ok(!has('plc','X12:3','coil','A1'),'K1 coil must pass through K2 NC contact');
 assert.equal(l.pedagogyReview.titleTopologyIssue,'REVERSING_NATIVE_PENDING');
 assert.equal(l.pedagogyReview.plcAdvancedLogicAcceptance,false);
});
test('SC195 native reversing requests interlock both PLC outputs and both contactor coils',()=>{
 const source=JSON.stringify(lesson(14)),p=exercise(14),c=Object.fromEntries(p.components.map(x=>[x.id,x]));
 // Intended source behavior. NOT a measured PASS until consolidated Node QA.
 const trace=[
  [0,false,false,false,false,false],
  [100,true,false,false,true,false],
  [200,false,false,false,true,false],
  [300,false,false,true,false,false],
  [400,false,false,false,false,false],
  [500,false,false,true,false,true],
  [600,false,false,false,false,true],
  [700,false,true,false,false,false],
  [800,false,false,false,false,false],
  [900,true,false,false,true,false],
  [1000,true,false,true,false,false]
 ];
 for(const [now,forward,stop,reverse,qF,qR] of trace){
  c.start.state=forward;c.stop.state=stop;c.reverse.state=reverse;
  const result=Solver.solve(p,defs,{now});
  assert.equal(result.blocked,false,'Blocked reversed-phase PLC project at '+now);
  assert.equal(result.shortCircuit,false,'Simultaneous contactor fault at '+now);
  assert.equal(result.stable,true,'Unstable reversing PLC model at '+now);
  const io=c.plc._plcRuntime;
  assert.equal(io.program,'dts-ladder-v1');
  assert.equal(io.inputs['X10:7'],forward);
  assert.equal(io.inputs['X10:8'],!stop);
  assert.equal(io.inputs['X10:9'],reverse);
  assert.equal(io.outputs['X12:3'],qF);
  assert.equal(io.outputs['X12:4'],qR);
  assert.equal(!!c.coil._active,qF);
  assert.equal(!!c.coilR._active,qR);
  assert.ok(!(c.coil._active&&c.coilR._active),
   'PLC reversing outputs activated both contactors at the same time');
 }
 assert.equal(JSON.stringify(lesson(14)),source);
});
test('SC194 has two physical START/STOP stations with independent X10:7–10 PLC inputs',()=>{
 const p=lesson(13).project,c=Object.fromEntries(p.components.map(x=>[x.id,x]));
 assert.equal(p.wires.length,22);
 assert.equal(p.components.filter(x=>x.typeId==='push-no').length,2);
 assert.equal(p.components.filter(x=>x.typeId==='push-nc').length,2);
 assert.equal(c.plc.plcProgram,'two-station-start-stop');
 for(const [from,to] of [
  [{c:'ps',p:'P'},{c:'start2',p:'13'}],
  [{c:'start2',p:'14'},{c:'plc',p:'X10:9'}],
  [{c:'ps',p:'P'},{c:'stop2',p:'21'}],
  [{c:'stop2',p:'22'},{c:'plc',p:'X10:10'}]
 ])assert.ok(p.wires.some(w=>JSON.stringify(w.from)===JSON.stringify(from)&&
   JSON.stringify(w.to)===JSON.stringify(to)),'Missing second station physical wire');
 assert.equal(lesson(13).pedagogyReview.titleTopologyIssue,'TWO_STATION_NATIVE_PENDING');
 assert.equal(lesson(13).pedagogyReview.plcAdvancedLogicAcceptance,false);
});
test('SC194 second START latches while either NC STOP has unconditional priority',()=>{
 const source=JSON.stringify(lesson(13)),p=exercise(13),c=Object.fromEntries(p.components.map(x=>[x.id,x]));
 const scenarios=[
  [0,false,false,false,false,false], // idle, both NC STOP closed
  [100,false,false,true,false,true], // second START only
  [200,false,false,false,false,true], // retained after S2 release
  [300,false,true,false,false,false], // first STOP immediately drops
  [350,false,false,false,false,false], // release both STARTs and STOP to arm
  [400,true,false,false,false,true], // first START alone
  [500,false,false,false,true,false], // second STOP immediately drops
  [600,false,false,false,false,false] // no unexpected restart
 ];
 for(const [now,start1,stop1,start2,stop2,running] of scenarios){
  c.start.state=start1;c.stop.state=stop1;
  c.start2.state=start2;c.stop2.state=stop2;
  const res=Solver.solve(p,defs,{now});
  assert.equal(res.stable,true,'SC194 numerical state did not settle at '+now);
  assert.equal(res.blocked,false);
  assert.equal(res.shortCircuit,false);
  const state=c.plc._plcRuntime;
  assert.equal(state.program,'dts-ladder-v1');
  assert.equal(state.inputs['X10:7'],start1);
  assert.equal(state.inputs['X10:8'],!stop1);
  assert.equal(state.inputs['X10:9'],start2);
  assert.equal(state.inputs['X10:10'],!stop2);
  assert.equal(state.outputs['X12:3'],running);
  assert.equal(!!c.coil._active,running);
  assert.equal(!!c.motor._active,running);
 }
 assert.equal(JSON.stringify(lesson(13)),source);
});

// Verify the originals independently: no unsupported legacy mode is enabled.
test('SC185–195 authored PLC references never silently synthesize an output program',()=>{
 for(const n of [4,5,6,12,13,14]){const l=lesson(n),original=JSON.stringify(l),p=Projects.editableCopy(structuredClone(l.project));const c=Object.fromEntries(p.components.map(x=>[x.id,x]));
  for(const [now,start,stop] of [[0,false,false],[100,true,false],[200,false,false],[300,true,true],[400,true,false]]){c.start.state=start;c.stop.state=stop;if(c.start2)c.start2.state=start;if(c.reverse)c.reverse.state=start;const r=Solver.solve(p,defs,{now});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);assert.equal(c.plc._plcRuntime.powered,true);assert.equal(c.plc._plcRuntime.outputs['X12:3'],false);assert.equal(c.plc._plcRuntime.outputs['X12:4'],false);assert.equal(!!c.coil._active,false);assert.equal(!!c.motor._active,false);}
  assert.equal(c.plc.ladderProgram,undefined);assert.equal(JSON.stringify(l),original);
 }
});
test('SC185–195 explicit virtual exercises drop CPU power and require a released START before rearm',()=>{
 for(const n of [4,5,6,12,13,14]){const p=exercise(n),c=Object.fromEntries(p.components.map(x=>[x.id,x]));
  const scan=(now,want)=>{const r=Solver.solve(p,defs,{now});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);assert.equal(!!c.coil._active,want);assert.equal(!!c.motor._active,want);assert.equal(c.plc._plcRuntime.outputs['X12:3'],want);assert.equal(c.plc._plcRuntime.outputs['X12:4'],false);};
  scan(0,false);c.start.state=true;scan(100,true);
  const i=p.wires.findIndex(w=>w.to.c==='plc'&&w.to.p==='X10:1');assert.ok(i>=0);const [wire]=p.wires.splice(i,1);scan(200,false);p.wires.splice(i,0,wire);scan(300,false);c.start.state=false;scan(400,false);c.start.state=true;scan(500,true);
  const j=p.wires.findIndex(w=>w.to.c==='plc'&&w.to.p==='X12:1');assert.ok(j>=0);p.wires.splice(j,1);scan(600,false);
 }
});
