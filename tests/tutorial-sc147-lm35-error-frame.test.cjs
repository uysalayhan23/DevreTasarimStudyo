'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs'),Arduino=require('../dist/arduino-runtime.js'),Sim=require('../dist/simulation.js');
const defs=QA.catalog(),source=QA.curriculum().byId['sensor-analog-apps-src-05'].project;
const fresh=()=>structuredClone(source),board=p=>p.components.find(c=>c.id==='u1');
test('SC147 runtime error frame carries visible diagnostic even during delay, then clears at same time',()=>{
 const p=fresh();Sim.solve(p,defs,{now:1000});let frame=Arduino.tick(p,defs,{now:1000});assert.deepEqual(frame.errors,[]);
 const wire=p.wires.pop();Sim.solve(p,defs,{now:1000});frame=Arduino.tick(p,defs,{now:1000});assert.equal(board(p)._mq07Lm35AdcValid,false);assert.equal(frame.errors.length,1);assert.match(frame.errors[0],/LM35.*A0.*geçersiz/);
 p.wires.push(wire);Sim.solve(p,defs,{now:1000});frame=Arduino.tick(p,defs,{now:1000});assert.equal(board(p)._mq07Lm35AdcValid,true);assert.deepEqual(frame.errors,[]);
});
test('SC147 physical zero is not an error but invalid temperatures reach the diagnostic frame',()=>{
 const p=fresh(),sensor=p.components.find(c=>c.id==='s1');sensor.arduinoValue=0;assert.deepEqual(Arduino.tick(p,defs,{now:1000}).errors,[]);sensor.arduinoValue=126;assert.match(Arduino.tick(p,defs,{now:1000}).errors.join(' '),/LM35.*geçersiz/);
});
