'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const L=QA.curriculum(),ctx={window:{DTSTutorialLessons:L}};
for(const f of ['tutorial-sc263-sc282-stories.js','tutorial-sc263-on-delay-repair.js'])vm.runInNewContext(read(f),ctx,{filename:f});
const id='motor-direct-power-src-17',source=read('tutorial-sc271-stop-rearm.js');
const initial=JSON.stringify(L.byId[id]);
function fixture(){const l=JSON.parse(initial);return {l,root:{DTSTutorialLessons:{byId:{[id]:l}}}};}
const run=f=>vm.runInNewContext(source,{window:f.root},{filename:'tutorial-sc271-stop-rearm.js'});
test('SC271 protected original graph rejects retained STOP bypass and motor phase mutations atomically',()=>{
 for(const mutate of [l=>{l.project.wires[1].from={c:'g1',p:'L1'}},l=>{l.project.wires[19].to.p='V'},l=>{l.project.wires[25].to.p='U'},l=>{l.project.wires[7].id=l.project.wires[0].id}]){
  const f=fixture();mutate(f.l);const before=JSON.stringify(f.l);assert.throws(()=>run(f),/SC271/);assert.equal(JSON.stringify(f.l),before);assert.notEqual(f.root.DTSTutorialLessons._sc271StopRearmGuard,true);
 }
});
test('SC271 rejects wrong coil/contact identity, initial command, guided/material tampering and forged acceptance',()=>{
 for(const mutate of [l=>{l.project.components.find(c=>c.id==='lockF').ref='K2'},l=>{l.project.components.find(c=>c.id==='holdF').typeId='contact-nc'},l=>{l.project.components.find(c=>c.id==='startF').state=true},l=>{l.steps[0].to.p='22'},l=>{l.materials[0].typeId='push-no'},l=>{l.pedagogyReview.physicalAcceptance=true},l=>{l.pedagogyReview.nativeDynamicAcceptance=true},l=>{l.pedagogyReview.independentPedagogicalAcceptance=true}]){
  const f=fixture();mutate(f.l);const before=JSON.stringify(f.l);assert.throws(()=>run(f),/SC271/);assert.equal(JSON.stringify(f.l),before);assert.notEqual(f.root.DTSTutorialLessons._sc271StopRearmGuard,true);
 }
});
test('SC271 canonical predecessor produces the identical verified 27-part 47-wire graph and is idempotent',()=>{
 const f=fixture();run(f);assert.equal(f.l.project.components.length,27);assert.equal(f.l.project.wires.length,47);assert.equal(f.l.steps.length,47);assert.equal(f.l.pedagogyReview.physicalAcceptance,false);assert.equal(f.l.pedagogyReview.nativeDynamicAcceptance,false);const saved=JSON.stringify(f.l);run(f);assert.equal(JSON.stringify(f.l),saved);
});
