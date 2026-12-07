'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Physical=require('../dist/physical-metadata.js'),Symbols=require('../dist/symbols.js'),Catalog=require('../dist/catalog.js'),Design=require('../dist/design-library.js');
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),ctx);
const library=Catalog.prepare(Symbols.prepareLibrary(Design.extend(ctx.window.COMPONENT_LIBRARY)));
const byId=Object.fromEntries(library.map(d=>[d.id,d]));
const verified=Object.entries(Physical.componentMap).filter(([,m])=>m.terminalIdentityStatus==='verified');
test('verified model identity never certifies an undocumented or invented terminal',()=>{
 for(const [id] of verified){
  const d=byId[id];assert.ok(Physical.get(d),id);
  for(const pin of ['UNKNOWN_PIN_999','constructor','__proto__','toString']){
   assert.equal(Physical.terminalIdentity(d,pin).status,'unverified',id+':'+pin);
   assert.equal(Physical.terminalIdentity(d,pin).sourceUrl,null,id+':'+pin);
  }
 }
 const d={...byId['mcb-1p'],pins:[...byId['mcb-1p'].pins,{id:'invented'}]};
 assert.equal(Physical.terminalIdentity(d,'invented').status,'unverified');
});
test('geometry evidence only accepts own documented terminal keys, never inherited keys',()=>{
 for(const [id] of verified){const d=byId[id];for(const pin of ['constructor','__proto__','toString','hasOwnProperty']){
  assert.equal(Physical.terminalGeometryEvidence(d,pin),null,id+':'+pin);
  assert.equal(Physical.terminalAnchor(d,pin),null,id+':'+pin);
 }}
});
test('malformed terminal identities are safely rejected without coercing objects',()=>{
 const d=byId['mcb-1p'];for(const pin of [['1'],{toString:()=>{throw Error('must not coerce')}},null,undefined,true,Infinity]){
  assert.doesNotThrow(()=>{assert.equal(Physical.terminalIdentity(d,pin).status,'unverified');assert.equal(Physical.terminalGeometryEvidence(d,pin),null);assert.equal(Physical.terminalAnchor(d,pin),null);});
 }
});
test('all actual documented anchors preserve coordinates, identity, source and numeric legacy aliases',()=>{
 for(const [id,m] of Object.entries(Physical.componentMap)){
  const d=byId[id];if(!d||!Physical.get(d))continue;
  for(const [pin,a] of Object.entries(m.terminalAnchors||{})){
   const e=Physical.terminalGeometryEvidence(d,pin);assert.ok(e,id+':'+pin);
   assert.deepEqual([e.xMm,e.yMm,e.side],[a.xMm,a.yMm,a.side]);assert.equal(e.sourceUrl,m.terminalSourceUrl);
   if(m.terminalIdentityStatus==='verified'||m.verifiedTerminalIds?.includes(pin))assert.equal(Physical.terminalIdentity(d,pin).status,'verified',id+':'+pin);
  }
 }
 const d=byId['mcb-1p'];assert.deepEqual(Physical.terminalIdentity(d,1),Physical.terminalIdentity(d,'1'));
 assert.deepEqual(Physical.terminalGeometryEvidence(d,1),Physical.terminalGeometryEvidence(d,'1'));
 for(const pin of ['95','96']){assert.equal(Physical.terminalIdentity(byId['thermal-magnetic'],pin).status,'unverified');assert.equal(Physical.terminalAnchor(byId['thermal-magnetic'],pin),null)}
});
