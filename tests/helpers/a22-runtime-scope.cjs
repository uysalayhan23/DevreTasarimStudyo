'use strict';
const assert=require('node:assert/strict');
const Core=require('../../scripts/qa-tutorial-1655-simulation-v11920.cjs');
async function assertCurrentScope(report){
 assert.equal(report.source,'actual-index-bootstrap');assert.equal(report.canonicalUnchanged,true);
 const {curriculum:L}=await Core.loadRuntimeCurriculum();
 const old=Core.legacyCurriculum();
 assert.equal(L.lessons.length,1655);assert.deepEqual([...L.lessons.map(l=>l.id)].sort(),[...old.lessons.map(l=>l.id)].sort(),'official lesson IDs changed');
 const circuit=[],referenceWithWires=[],referenceWithoutWires=[];
 for(const l of L.lessons){
  assert.ok(Array.isArray(l.project?.wires),'missing graph '+l.id);
  if(!l.project.wires.length)referenceWithoutWires.push(l.id);
  else if(l.kind==='quiz'||l.project.referenceOnly===true)referenceWithWires.push(l.id);
  else circuit.push(l);
 }
 const ids=circuit.map(l=>l.id);
 assert.equal(new Set(report.circuitLessonIds).size,ids.length,'duplicate or missing circuit coverage');
 assert.deepEqual([...report.circuitLessonIds].sort(),[...ids].sort(),'actual circuit IDs');
 assert.equal(report.wired,ids.length);assert.equal(report.referenceOnly,referenceWithWires.length+referenceWithoutWires.length);
 const w=circuit.filter(l=>l.kind==='wiring').length,e=circuit.filter(l=>l.kind==='explore').length;
 assert.equal(report.scope.wiring,w);assert.equal(report.scope.explore,e);assert.equal(report.scope.otherCircuit,ids.length-w-e);
 assert.equal(report.scope.referenceWithWires,referenceWithWires.length);assert.equal(report.scope.referenceWithoutWires,referenceWithoutWires.length);
 assert.equal(report.scope.rawWireCount,ids.length+referenceWithWires.length);
 assert.equal(report.scope.wiringGoal,722);assert.equal(report.scope.wiringGap,Math.max(0,722-w));
 assert.equal(report.scope.wiringGoalStatus,w<722?'PENDING':'REQUIRES_ACCEPTANCE');
}
module.exports={assertCurrentScope};
