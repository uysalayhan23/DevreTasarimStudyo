'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),P=require('../dist/project-store.js');
const base={workspaceMode:'control',components:[],wires:[],junctions:[]};
test('schema arrays and coercible objects are rejected consistently in parse and validate',()=>{
 for(const version of [[7],[6],{valueOf:()=>7},{toString:()=> '7'},true]){
  assert.throws(()=>P.validate({...base,version}),/şema sürümü/);
  assert.throws(()=>P.migrate({...base,version}),/şema sürümü/);
  assert.throws(()=>P.parse(JSON.stringify({...base,version})),/şema sürümü/);
 }
});
test('legacy scalar version strings and missing version remain compatible',()=>{
 for(const version of [5,6,7,'5','6','7',undefined,null])assert.equal(P.parse(JSON.stringify({...base,version})).version,7);
});
test('migrationPath never coerces non-scalar schema values',()=>{
 for(const version of [[5],{valueOf(){throw Error('coercion')}}])assert.deepEqual(P.migrationPath(version),[]);
 assert.deepEqual(P.migrationPath('5'),['5→6','6→7']);
});
