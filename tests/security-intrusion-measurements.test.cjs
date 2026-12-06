'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const M=require('../dist/security-intrusion-model.js');
const E=require('../dist/security-intrusion-measurements.js');
const battery=()=>E.start(M,'battery'),deol=()=>E.start(M,'deol');
const record=t=>t.lesson.record(t.model),view=t=>t.lesson.view(t.model);
function cut(s,ep){const w=s.wires.find(w=>[w.a,w.b].includes(ep));s.disconnect(w.id);return w}
function discharge(t){record(t);t.model.setMains(false);record(t);t.model.advance(60000);record(t)}
function recharge(t){discharge(t);t.model.setMains(true);record(t);t.model.advance(60000);record(t)}
function violated(t){record(t);t.model.operate('door',true);record(t);t.model.operate('door',false)}
function open(t){violated(t);const w=cut(t.model,'panel:Z1');record(t);t.model.connect(w.a,w.b)}
function short(t){open(t);t.model.connect('panel:Z1','panel:COM1');record(t)}
function restore(t){t.model.disconnect(t.model.wires.find(w=>[w.a,w.b].includes('panel:Z1')&&[w.a,w.b].includes('panel:COM1')).id)}
test('battery task starts on genuine powered partly charged model',()=>{const t=battery(),p=t.model.status().power;a.equal(p.source,'mains');a.ok(p.remainingMah>0&&p.remainingMah<p.capacityMah);a.equal(view(t).observations.length,0);a.equal(view(t).complete,false)});
test('five actual observations, exact integer discharge and recharge',()=>{const t=battery();recharge(t);const v=view(t);a.equal(v.observations.length,5);a.equal(v.complete,true);const [m,b,d,r,c]=v.observations;a.equal(b.chargeUnits-d.chargeUnits,b.loadMa*(d.clock-b.clock));a.equal(c.chargeUnits-r.chargeUnits,r.chargeMa*(c.clock-r.clock));a.equal(m.source,'mains');a.equal(b.source,'battery');a.equal(r.source,'mains')});
test('cannot record same state as outage or discharge',()=>{const t=battery();record(t);a.throws(()=>record(t));t.model.setMains(false);record(t);a.throws(()=>record(t));a.equal(view(t).observations.length,2)});
test('fixed current comparison rejects changed config',()=>{const t=battery();record(t);t.model.configurePower({...t.model.powerConfig,panelMa:300});a.equal(view(t).invalid,true);a.throws(()=>record(t))});
test('battery interval rejects changed wiring',()=>{const t=battery();record(t);cut(t.model,'panel:BAT+');a.equal(view(t).invalid,true);a.throws(()=>record(t))});
test('unrelated fault revokes successful battery task',()=>{const t=battery();recharge(t);cut(t.model,'panel:AUX+');a.equal(view(t).complete,false);a.equal(view(t).invalid,true)});
test('fault then restoration does not regain recorded success',()=>{const t=battery();recharge(t);const w=cut(t.model,'panel:AUX+');view(t);t.model.connect(w.a,w.b);a.equal(view(t).complete,false)});
test('backup live reading uses mAh mA and ideal milliseconds not voltage',()=>{const t=battery(),r=E.read(t.model);a.equal(r.power.remainingMah,t.model.status().power.remainingMah);a.equal(r.power.backupMs,t.model.status().power.backupMs);a.equal(r.power.voltage,undefined);a.equal(r.zones[0].resistance,5600)});
test('no power model is explicitly absent',()=>{a.equal(E.read(M.training('deol')).power,null)});
test('DEOL normal and violated use real engine ohms',()=>{const t=deol();violated(t);const v=view(t);a.equal(v.observations[0].resistance,5600);a.equal(v.observations[1].resistance,11200);a.equal(v.complete,false)});
test('DEOL open requires specified individual disconnected wire',()=>{const t=deol();open(t);a.equal(view(t).observations[2].resistance,null);a.equal(view(t).observations[2].state,'fault')});
test('DEOL short uses actual bridge, completion requires restored circuit',()=>{const t=deol();short(t);a.equal(view(t).observations[3].resistance,0);a.equal(view(t).complete,false);restore(t);a.equal(view(t).complete,true)});
test('DEOL unrelated zone failure invalidates lesson',()=>{const t=deol();record(t);cut(t.model,'panel:AUX+');a.equal(view(t).invalid,true);a.throws(()=>record(t))});
test('DEOL other open conductor cannot substitute target observation',()=>{const t=deol();violated(t);cut(t.model,'panel:COM1');a.equal(view(t).invalid,true);a.throws(()=>record(t))});
test('DEOL successful lesson revoked by new fault',()=>{const t=deol();short(t);restore(t);a.equal(view(t).complete,true);t.model.tamper('door',true);a.equal(view(t).complete,false);a.equal(view(t).invalid,true)});
test('observation output is defensive and never persisted in project',()=>{const t=deol();record(t);const v=view(t);v.observations[0].resistance=0;a.equal(view(t).observations[0].resistance,5600);a.equal(t.model.export().observations,undefined)});
test('new lesson bound to original model identity',()=>{const t=deol();a.throws(()=>t.lesson.record(M.training('deol')));a.equal(view(t).observations.length,0)});
test('unknown exercise rejected',()=>a.throws(()=>E.start(M,'invent')));
