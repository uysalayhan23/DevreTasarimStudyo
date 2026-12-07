'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),A=require('../dist/wire-diagnostics.js');
const catalog={r:{pins:[{id:'1'},{id:'2'}]}};
const p={components:[{id:'r',typeId:'r'}],junctions:[{id:'j'}],wires:[{id:'w',from:{c:'r',p:'1'},to:{j:'j'}}]};
test('coercible endpoint IDs cannot falsely match an existing terminal or junction',()=>{
 for(const from of [{c:['r'],p:'1'},{c:'r',p:['1']},{j:['j']}]){
  const project={...p,wires:[{...p.wires[0],from}]},before=structuredClone(project);
  assert.ok(A.scan(project,catalog).total>0);assert.deepEqual(project,before);
 }
 assert.equal(A.sameEndpoint({c:['r'],p:'1'},{c:'r',p:'1'}),false);
});
test('inherited catalog entries cannot impersonate actual device definitions',()=>{
 const inherited=Object.create({r:catalog.r});
 assert.ok(A.scan(p,inherited).issues.some(x=>x.kind==='unknown-catalog'));
 assert.equal(A.scan(p,catalog).total,0);
});
test('malformed device and wire identities must not resolve through string coercion',()=>{
 const project={...p,components:[{id:['r'],typeId:'r'}],junctions:[{id:['j']}],wires:[{...p.wires[0],id:['w']}]};
 const report=A.scan(project,catalog);
 for(const kind of ['missing-component-id','missing-junction-id','missing-wire-id','missing-component','unknown-junction'])assert.ok(report.issues.some(x=>x.kind===kind),kind);
});
test('legacy finite numeric identities retain exact scalar equivalence',()=>{
 assert.equal(A.sameEndpoint({c:1,p:2},{c:'1',p:'2'}),true);
 const project={components:[{id:1,typeId:'r'}],junctions:[{id:2}],wires:[{id:3,from:{c:'1',p:1},to:{j:'2'}}]};
 assert.equal(A.scan(project,catalog).total,0);
});
test('unprintable malformed IDs cannot crash diagnostics or create phantom focus controls',()=>{
 const bad={toString:null};
 const project={...p,wires:[{id:bad,from:{c:bad,p:'1'},to:{j:bad}}]};
 const report=A.scan(project,catalog);
 assert.ok(report.total>=3);
 assert.doesNotMatch(A.markup(report),/data-audit-wire="Kablo"/);
 assert.equal(A.scan({...p,components:[{id:'r',typeId:bad}]},catalog).issues[0].kind,'unknown-catalog');
});
