const test=require('node:test'),assert=require('node:assert/strict'),m=require('../dist/security-studio-model.js');
test('SEC04C Apollo optical detector dimensions retain exact sourced physical mm metadata, independent of virtual footprint',()=>{
 const r=m.referenceCatalog.apolloS65Optical;
 assert.equal(r.model,'55000-317APO');assert.deepEqual(r.dimensionsMm,{diameter:100,height:42});
 assert.equal(r.dimensionSource.document,'PP2613/2023/Issue 2');assert.equal(r.dimensionSource.page,1);
 assert.equal(r.terminalCentersMm,null);assert.equal(r.fieldApproved,false);assert.equal(r.simulationEnabled,false);
 assert.equal(m.catalog.detector.w,120);assert.equal(m.catalog.detector.h,120);
});
test('SEC04C base terminal labels and unavailable physical coordinates remain separate from virtual terminals',()=>{
 const r=m.referenceCatalog.apolloS65Base;
 assert.equal(r.model,'45681-200APO');assert.deepEqual(r.terminalLabels,['L1 IN','L1 OUT','L2','-R','EARTH']);
 assert.equal(r.terminalSource.document,'39117-172/Issue 4');assert.equal(r.terminalSource.page,1);
 assert.equal(r.dimensionsMm,null);assert.equal(r.terminalCentersMm,null);assert.equal(r.simulationEnabled,false);
 assert.throws(()=>m.add(m.create(),'apolloS65Base','B1',0,0));assert.deepEqual(Object.keys(m.catalog.base.pins),['IN+','IN-','OUT+','OUT-']);
});
test('SEC04C licensed photo candidate and conflicting dimensions are not accepted as runtime geometry',()=>{
 const r=m.referenceCatalog.eatonBiWireFlexi;
 assert.equal(r.image.license,'CC BY-SA 4.0');assert.equal(r.image.author,'Valenzuela400');
 assert.equal(r.image.expectedSha1,'20843bb1ef68fdb792395dae061fcbce1dd1bb12');assert.equal(r.image.localAsset,null);
 assert.equal(r.dimensionsMm,null);assert.deepEqual(r.heightConflictMm,[336,366]);assert.equal(r.terminalCentersMm,null);assert.equal(r.simulationEnabled,false);
 for(const v of Object.values(m.referenceCatalog)){assert.equal(v.fieldApproved,false);assert.ok(Object.isFrozen(v));assert.ok(!Object.hasOwn(m.catalog,v.id));}
 assert.ok(Object.isFrozen(m.referenceCatalog));
});
