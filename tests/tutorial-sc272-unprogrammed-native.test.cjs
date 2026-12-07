'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs'),Sim=require('../dist/simulation.js'),Projects=require('../dist/project-store.js');
const L=QA.curriculum(),l=L.byId['motor-direct-power-src-18'],defs=QA.catalog(),source=JSON.stringify(l);
const get=(p,id)=>p.components.find(c=>c.id===id);
function solve(p,now,want){const r=Sim.solve(p,defs,{now});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);assert.equal(!!get(p,'coil')._active,want);assert.equal(!!get(p,'motor')._active,want);}
function fixture(programmed=false){const p=Projects.editableCopy(structuredClone(l.project));assert.equal(get(p,'plc').plcProgram,undefined);if(programmed){const c=get(p,'plc');c.plcProgram='dts-ladder-v1';c.ladderProgram={version:1,rungs:[{id:'R1',paths:[[{type:'NO',ref:'I1'},{type:'NO',ref:'I2'}]],coil:{type:'OUT',ref:'Q1'}}]};}return p;}
test('SC272 protected unprogrammed PLC must not energize the contactor or motor on START',()=>{const p=fixture();assert.equal(l.pedagogyReview.titleTopologyIssue,'PLC_PROGRAM_NOT_VALIDATED');get(p,'start').state=true;solve(p,1000,false);solve(p,1100,false);assert.equal(JSON.stringify(l),source);});
test('SC272 explicit virtual Ladder working copy starts only with both mapped inputs and STOP opens output',()=>{const p=fixture(true);solve(p,1000,false);get(p,'start').state=true;solve(p,1100,true);get(p,'stop').state=true;solve(p,1200,false);get(p,'start').state=false;get(p,'stop').state=false;solve(p,1300,false);get(p,'start').state=true;solve(p,1400,true);assert.equal(JSON.stringify(l),source);});
test('SC272 programmed copy loses contactor and motor when CPU supply or 3L+ is removed',()=>{for(const pin of ['X10:1','X12:1']){const p=fixture(true);get(p,'start').state=true;solve(p,1000,true);p.wires=p.wires.filter(w=>!(w.to.c==='plc'&&w.to.p===pin));solve(p,1100,false);}assert.equal(JSON.stringify(l),source);});
