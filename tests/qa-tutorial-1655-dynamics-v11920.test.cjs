'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const QA=require('../scripts/qa-tutorial-1655-dynamics-v11920.cjs');
test('MQ-05 virtual behavior: every actual wired lesson has native baseline and controls are toggled',async()=>{
 const result=await QA.main();
 assert.equal(result.total,1655);
 assert.equal(result.referenceOnly+result.wired,1655);
 await require('./helpers/a22-runtime-scope.cjs').assertCurrentScope(result);
 assert.equal(result.initialStates,result.wired);
 assert.ok(result.toggledStates>=1000,'Dynamic OFF/ON coverage is insufficient');
 assert.ok(result.changedOutputs>=100,'Control toggles did not affect at least 100 actual virtual outputs');
 assert.equal(result.oscillating.length,0,'Unreviewed unstable/oscillating source cases');
 assert.ok(result.toggledStates>=result.interactiveDevices*2);
 assert.equal(result.missingDefs.length,0,JSON.stringify(result.missingDefs.slice(0,8)));
 assert.equal(result.failures.length,0,JSON.stringify(result.failures.slice(0,12)));
 assert.equal(result.status,'PASS');
});
test('MQ-05 contract explicitly treats reference-only theory as not electrically simulated',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const s=fs.readFileSync(path.resolve(__dirname,'../scripts/qa-tutorial-1655-dynamics-v11920.cjs'),'utf8');
 const p={components:[{id:'fixture',typeId:'undefined-material'}],wires:[{from:{c:'fixture',p:'A'},to:{c:'fixture',p:'B'}}]};
 const L={lessons:[{id:'quiz-with-probes',kind:'quiz',project:p},{id:'explicit-reference',kind:'explore',project:{...p,referenceOnly:true}},{id:'theory',kind:'quiz',project:{...p,wires:[]}}]};
 const report=QA.run({L,defs:{}});
 assert.equal(report.referenceOnly,3);assert.equal(report.wired,0);assert.equal(report.initialStates,0);assert.deepEqual(report.missingDefs,[]);assert.deepEqual(report.circuitLessonIds,[]);assert.equal(report.status,'FAIL');
 assert.match(s,/Simulation\.solve\(after,defs/);
 assert.doesNotMatch(s,/gh workflow run|workflow_dispatch|github\.com\/actions/);
});
