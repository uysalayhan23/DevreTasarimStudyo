'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {createRequire}=require('node:module');
const root=path.resolve(__dirname,'..'),check=path.join(root,'scripts/check.cjs');

test('P0-04 full local check accepts real HCFA and BD139 protected examples',()=>{
  const run=spawnSync(process.execPath,[check],{cwd:root,encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr||run.stdout);
  const report=JSON.parse(run.stdout);
  assert.ok(report.libraryDefinitions>=737,'HCFA and electronics sidecar definitions are loaded');
  assert.ok(report.protectedProjects>=58);
});
test('P0-04 local check still rejects an unknown typeId in a protected project',()=>{
  const original=fs.readFileSync(check,'utf8'),fake=path.join(root,'Ornekler','__p004_invalid_example__.odsdevre');
  const fakeProject={version:7,name:'Geçersiz örnek',defaultTemplate:{id:'__invalid__',readOnly:true},components:[{id:'z',typeId:'__unregistered_material__',x:0,y:0}],wires:[],junctions:[]};
  const virtualFS={...fs,readdirSync(dir,options){const entries=fs.readdirSync(dir,options);return dir===path.join(root,'Ornekler')?[...entries,{name:path.basename(fake),isDirectory:()=>false}]:entries},readFileSync(file,...args){return file===fake?JSON.stringify(fakeProject):fs.readFileSync(file,...args)},mkdirSync(){},writeFileSync(){}};
  const importFromCheck=createRequire(check);
  const sandbox={require:name=>name==='node:fs'?virtualFS:importFromCheck(name),__dirname:path.dirname(check),console};
  assert.throws(()=>vm.runInNewContext(original,sandbox,{filename:check,timeout:10000}),/Bilinmeyen örnek malzemesi: __unregistered_material__/);
});
