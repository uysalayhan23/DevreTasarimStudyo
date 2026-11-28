'use strict';
// Scoped virtual PLC motor test: power-loss restart inhibit vs ordinary 3 s delayed STOP.
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs'),Native=require('../dist/simulation.js'),Ladder=require('../dist/ladder-runtime.js'),PLC=require('../dist/plc-runtime.js'),Lines=require('../dist/conductors.js');
const L=QA.curriculum(),defs=QA.catalog();
const clone=x=>structuredClone(x),part=(p,id)=>p.components.find(c=>c.id===id);
const target=L.byId['plc-hardware-programming-src-21'];
function fixture(sc=331){const l=L.lessons[sc-1];return clone(l.project)}
function run(p,at,expected){const result=Native.solve(p,defs,{now:at});
 assert.ok(result.stable&&!result.blocked&&!result.shortCircuit,'unstable native state at '+at+': '+(result.reason||''));
 assert.equal(!!part(p,'motor')._active,expected,'motor mismatch at '+at);
 return result}
function cutSupply(p){
 const wires=p.wires.filter(w=>w.from?.c==='ps'&&w.from?.p==='P'&&w.to?.c==='plc'&&w.to?.p==='X10:1');
 assert.equal(wires.length,1,'missing exact PLC +24 V terminal wire');
 p.wires=p.wires.filter(w=>!wires.includes(w));return wires[0]
}
function cutBankLead(p,pin='X12:1'){
 const wire=p.wires.find(w=>w.from?.c==='ps'&&w.to?.c==='plc'&&w.to?.p===pin);
 assert.ok(wire,'missing output-bank lead '+pin);
 p.wires=p.wires.filter(w=>w!==wire);return wire;
}
test('SC331 original 3L+ feedback plus a separate two-rail KV1 monitor and REVIEW lock retained',()=>{
 assert.equal(target.kind,'wiring');
 assert.equal(target.project.components.length,10);assert.equal(target.project.wires.length,23);
 assert.equal(target.steps.length,23);
 assert.equal(target.materials.length,10,'every installed monitor must be taught explicitly');
 const kvCoil=part(target.project,'kvCoil'),kvNO=part(target.project,'kvNO');
 assert.equal(kvCoil?.typeId,'coil-relay');assert.equal(kvCoil?.ref,'KV1');
 assert.equal(kvNO?.typeId,'contact-no');assert.equal(kvNO?.ref,'KV1');
 for(const [from,pin,to,toPin] of [
  ['plc','X12:1','kvCoil','A1'],['kvCoil','A2','plc','X12:2'],
  ['ps','P','kvNO','13'],['kvNO','14','plc','X10:10']]){
  assert.equal(target.project.wires.filter(w=>w.from?.c===from&&w.from?.p===pin&&w.to?.c===to&&w.to?.p===toPin).length,1,
   'missing physical two-rail monitor wire '+from+'/'+pin+' -> '+to+'/'+toPin);
 }
 const feedback=target.project.wires.filter(w=>w.from?.c==='plc'&&w.from?.p==='X12:1'&&w.to?.c==='plc'&&w.to?.p==='X10:9');
 assert.equal(feedback.length,1,'only one physical feedback lead to DI a.2');
 assert.equal(feedback[0].color,'#e53935');assert.equal(feedback[0].role,'CONTROL');
 const preview=structuredClone(target.project),wire=preview.wires.find(w=>w.id===feedback[0].id);
 const plan=Lines.plan(preview,defs,wire.from,wire.to,wire.color,wire.size,wire.id);
 assert.equal(plan.ok,true,plan.reason||'feedback must be plannable in the editor');
 assert.equal(plan.color,'#e53935','positive feedback must keep canonical red');
 for(const [c,to] of [['plc','kvCoil'],['kvCoil','plc'],['ps','kvNO'],['kvNO','plc']]){
  const kvWire=preview.wires.find(w=>w.from?.c===c&&w.to?.c===to);
  assert.ok(kvWire,'new monitor wire must be present: '+c+'→'+to);
  const monitorPlan=Lines.plan(preview,defs,kvWire.from,kvWire.to,kvWire.color,kvWire.size,kvWire.id);
  assert.equal(monitorPlan.ok,true,monitorPlan.reason||'monitor lead must be plannable');
 }
 assert.equal(Lines.synchronize(preview,defs,{legacy:true}).length,0,'new wire must not cause color/role conflicts');
 const plc=part(target.project,'plc');
 assert.equal(plc.plcProgram,'dts-ladder-v1');
 assert.equal(Ladder.validate(plc.ladderProgram,{inputCount:6,outputCount:4}).ok,true);
 assert.equal(plc.ladderProgram.rungs.find(r=>r.coil.type==='TOF')?.coil.presetMs,3000);
 assert.equal(plc.ladderProgram.rungs.length,13);
 assert.ok(plc.ladderProgram.rungs.some(r=>r.coil.ref==='Q1'&&r.paths.some(path=>path.some(c=>c.ref==='I4'))),
  'output must require the full 3L+/3M monitor, not only 3L+');
 assert.notEqual(target.pedagogyReview?.physicalAcceptance,true);
 assert.notEqual(target.pedagogyReview?.nativeDynamicAcceptance,true);
 for(const w of target.project.wires)for(const end of [w.from,w.to]){
  const d=defs[part(target.project,end.c)?.typeId];
  assert.ok(d?.pins?.some(pin=>pin.id===end.p),'unknown catalog pin '+end.c+'/'+end.p);
 }
});
test('SC331 normal NC STOP still releases Q0 after exactly 3s',()=>{
 const p=fixture();run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 part(p,'stop').state=true;run(p,1300,true);
 run(p,4299,true);run(p,4300,false);
 part(p,'stop').state=false;run(p,4400,false);
 part(p,'start').state=true;run(p,4500,true);
});
test('SC331 PLC power loss cancels latch and restoration requires fresh START',()=>{
 const p=fixture();run(p,1000,false);part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const missing=cutSupply(p);run(p,1300,false);
 assert.equal(!!part(p,'plc')._dtsLadderMemory?.values?.M1,false);
 p.wires.push(missing);run(p,1400,false);run(p,1500,false);
 part(p,'start').state=true;run(p,1600,true);
});
test('SC331 START held across power loss does not restart without release',()=>{
 const p=fixture();run(p,1000,false);part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const missing=cutSupply(p);run(p,1300,false);
 part(p,'start').state=true;run(p,1400,false);
 p.wires.push(missing);run(p,1500,false);run(p,1600,false);
 part(p,'start').state=false;run(p,1700,false);
 part(p,'start').state=true;run(p,1800,true);
});
test('SC322 verified PLC without a Ladder program remains safely idle after power restoration',()=>{
 const p=fixture(322);run(p,1000,false);part(p,'start').state=true;run(p,1100,false);
 part(p,'start').state=false;run(p,1200,false);
 const missing=cutSupply(p);run(p,1300,false);
 p.wires.push(missing);run(p,1400,false);
 part(p,'start').state=true;run(p,1500,false);
 assert.equal(part(p,'plc')._plcRuntime.program,'dts-ladder-idle');
});
test('SC331 PLC output cable interruption cuts motor despite latched program',()=>{
 const p=fixture();run(p,1000,false);part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const broken=p.wires.filter(w=>w.from?.c==='plc'&&w.from?.p==='X12:3'&&w.to?.c==='coil');
 assert.equal(broken.length,1);p.wires=p.wires.filter(w=>!broken.includes(w));
 run(p,1300,false);assert.equal(part(p,'plc')._plcRuntime.outputs['X12:3'],true);
});
test('SC331 requires a released START at cold power-up and rejects its former legacy program',()=>{
 const held=fixture();part(held,'start').state=true;run(held,1000,false);
 run(held,1100,false);part(held,'start').state=false;run(held,1200,false);
 part(held,'start').state=true;run(held,1300,true);
 const legacy=fixture(),plc=part(legacy,'plc');plc.plcProgram='delayed-stop-sc202';
 assert.equal(PLC.simulationGate(legacy,defs).blocked,true);
 run(legacy,1000,false);part(legacy,'start').state=true;run(legacy,1100,false);
 assert.equal(plc._plcRuntime.outputs['X12:3'],false);
});
test('SC331 momentary normal STOP still expires after 3000 ms and output bank loss drops the motor',()=>{
 const p=fixture();run(p,1000,false);part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 part(p,'stop').state=true;run(p,1300,true);
 part(p,'stop').state=false;run(p,1400,true);
 run(p,4299,true);run(p,4300,false);
 part(p,'start').state=true;run(p,4500,true);
 const bank=p.wires.find(w=>w.from?.c==='ps'&&w.to?.c==='plc'&&w.to?.p==='X12:1');
 assert.ok(bank,'missing output-bank supply wire');
 p.wires=p.wires.filter(w=>w!==bank);run(p,4600,false);
 assert.equal(part(p,'plc')._plcRuntime.outputs['X12:3'],false);
});
test('SC331 3L+ restoration does not restart a running motor without fresh START',()=>{
 const p=fixture(),plc=part(p,'plc');run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const bank=cutBankLead(p);run(p,1300,false);run(p,1400,false);
 assert.equal(plc._plcRuntime.powered,true,'CPU must stay powered during bank outage');
 assert.equal(plc._plcRuntime.inputs['X10:9'],false,'I3 must sense loss of 3L+');
 assert.equal(plc._dtsLadderMemory.values.M1,false,'loss must clear lesson motor request');
 p.wires.push(bank);run(p,1500,false);run(p,1600,false);
 assert.equal(plc._plcRuntime.inputs['X10:9'],true,'I3 must sense restored 3L+');
 part(p,'start').state=true;run(p,1700,true);
});
test('SC331 START already held at 3L+ restoration needs release and fresh press',()=>{
 const p=fixture(),plc=part(p,'plc');run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const bank=cutBankLead(p);run(p,1300,false);
 assert.equal(plc._dtsLadderMemory.values.M3,false,'bank fault must revoke old START-arm permission');
 part(p,'start').state=true;p.wires.push(bank);
 run(p,1400,false);run(p,1500,false);
 part(p,'start').state=false;run(p,1600,false);
 part(p,'start').state=true;run(p,1700,true);
});
test('SC331 bank loss during normal STOP delay cancels TOF immediately and does not resume on restoration',()=>{
 const p=fixture(),plc=part(p,'plc');run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 part(p,'stop').state=true;run(p,1300,true);
 part(p,'stop').state=false;run(p,1400,true);
 const bank=cutBankLead(p);run(p,1500,false);
 assert.equal(plc._dtsLadderMemory.values.T1,false,'bank loss must abort pending TOF');
 p.wires.push(bank);run(p,1600,false);run(p,4299,false);
 part(p,'start').state=true;run(p,4500,true);
});
test('SC331 losing the physical 3L+ feedback lead alone fails closed; recovery requires fresh START',()=>{
 const p=fixture();run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const feedback=p.wires.find(w=>w.from?.c==='plc'&&w.from?.p==='X12:1'&&w.to?.c==='plc'&&w.to?.p==='X10:9');
 assert.ok(feedback,'missing physical feedback lead');
 p.wires=p.wires.filter(w=>w!==feedback);run(p,1300,false);
 assert.equal(part(p,'plc')._plcRuntime.powered,true);
 p.wires.push(feedback);run(p,1400,false);
 part(p,'start').state=true;run(p,1500,true);
});
test('SC331 3M interruption drops KV1/I4 and motor latch; restoration needs fresh START',()=>{
 const p=fixture(),plc=part(p,'plc');run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const returnLead=cutBankLead(p,'X12:2');run(p,1300,false);
 assert.equal(plc._plcRuntime.powered,true);
 assert.equal(plc._plcRuntime.inputs['X10:9'],true,'I3 alone still sees positive 3L+');
 assert.equal(plc._plcRuntime.inputs['X10:10'],false,'KV1 must detect loss of 3M');
 assert.equal(plc._dtsLadderMemory.values.M1,false,'bank monitor must clear running latch');
 p.wires.push(returnLead);run(p,1400,false);run(p,1500,false);
 assert.equal(plc._plcRuntime.inputs['X10:10'],true,'KV1 senses restored supply');
 part(p,'start').state=true;run(p,1600,true);
 assert.notEqual(target.pedagogyReview?.physicalAcceptance,true);
});
test('SC331 restoration of 3M with START held still requires release and new press',()=>{
 const p=fixture();run(p,1000,false);part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const broken=cutBankLead(p,'X12:2');run(p,1300,false);
 part(p,'start').state=true;p.wires.push(broken);run(p,1400,false);
 run(p,1500,false);part(p,'start').state=false;run(p,1600,false);
 part(p,'start').state=true;run(p,1700,true);
});
test('SC331 3M loss during the normal STOP delay cancels TOF immediately',()=>{
 const p=fixture(),plc=part(p,'plc');run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);part(p,'start').state=false;run(p,1200,true);
 part(p,'stop').state=true;run(p,1300,true);part(p,'stop').state=false;run(p,1400,true);
 const broken=cutBankLead(p,'X12:2');run(p,1500,false);
 assert.equal(plc._dtsLadderMemory.values.T1,false);
 p.wires.push(broken);run(p,1600,false);run(p,4299,false);
 part(p,'start').state=true;run(p,4400,true);
});
test('SC331 cut KV1 relay positive or auxiliary signal fails closed without bypassing 3M',()=>{
 for(const [c,pin,to] of [['plc','X12:1','kvCoil'],['kvNO','14','plc']]){
  const p=fixture(),plc=part(p,'plc');run(p,1000,false);
  part(p,'start').state=true;run(p,1100,true);
  part(p,'start').state=false;run(p,1200,true);
  const cable=p.wires.find(w=>w.from?.c===c&&w.from?.p===pin&&w.to?.c===to);
  assert.ok(cable,'missing monitored wire '+c+'/'+pin);
  p.wires=p.wires.filter(w=>w!==cable);run(p,1300,false);
  assert.equal(plc._plcRuntime.inputs['X10:10'],false);
  assert.equal(plc._dtsLadderMemory.values.M1,false);
  p.wires.push(cable);run(p,1400,false);
  part(p,'start').state=true;run(p,1500,true);
 }
});
test('SC331 contactor output wire loss still requires independent feedback and remains REVIEW',()=>{
 const p=fixture();run(p,1000,false);part(p,'start').state=true;run(p,1100,true);
 part(p,'start').state=false;run(p,1200,true);
 const cable=p.wires.find(w=>w.from?.c==='plc'&&w.from?.p==='X12:3'&&w.to?.c==='coil');
 assert.ok(cable);p.wires=p.wires.filter(w=>w!==cable);run(p,1300,false);
 assert.equal(part(p,'plc')._plcRuntime.inputs['X10:10'],true,'KV1 watches supply, not contactor');
 p.wires.push(cable);run(p,1400,true);
 assert.notEqual(target.pedagogyReview?.physicalAcceptance,true);
});
test('SC331 shorted KV1 NO feedback can hide 3M loss, so monitor is not a safety function',()=>{
 const p=fixture(),plc=part(p,'plc');run(p,1000,false);
 part(p,'start').state=true;run(p,1100,true);part(p,'start').state=false;run(p,1200,true);
 // Fault injection: a stuck/bridged dry contact gives a false 24 V I4 signal.
 p.wires.push({id:'test-kv-contact-weld',from:{c:'kvNO',p:'13'},to:{c:'kvNO',p:'14'},
  color:'#8b5a2b',role:'CONTROL',size:'1.5'});
 const broken=cutBankLead(p,'X12:2');run(p,1300,false);
 assert.equal(plc._plcRuntime.inputs['X10:10'],true,'false-positive I4 is not mechanically diagnosed');
 p.wires.push(broken);run(p,1400,true);
 assert.notEqual(target.pedagogyReview?.physicalAcceptance,true);
});
