'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {openingGate}=require('./helpers/tutorial-opening-gate.cjs');
const {curriculum,make}=openingGate();
const lesson=curriculum.byId['electronic-switching-src-16'];
test('SC16 BTA16-600B canonical TRIAC lesson opens',()=>{
 const p=make(lesson);
 assert.ok(p.components.some(x=>x.typeId==='bta16-600b-triac'));
 assert.ok(p.wires.some(w=>w.to?.p==='MT2'));
});
test('SC16 no TRIAC must still be blocked',()=>{
 const bad=JSON.parse(JSON.stringify(lesson));
 bad.project.components=bad.project.components.filter(x=>x.typeId!=='bta16-600b-triac');
 assert.throws(()=>make(bad),/Triyak dersi/);
});
