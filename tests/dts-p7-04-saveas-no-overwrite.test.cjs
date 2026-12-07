'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');
function project(id='p1',protectedTemplate=false){
 return {version:7,projectId:id,name:'Test',components:[],wires:[],
  ...(protectedTemplate?{defaultTemplate:{id:'demo',readOnly:true}}:{})};
}
function fixture(target,{existing=true,empty=false}={}){
 const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 let writes=0,lastModified=1,present=existing,raw=existing&&!empty?JSON.stringify(target):'';
 const handle={
  name:'chosen.odsdevre',
  queryPermission:async()=> 'granted',
  getFile:async()=>{const snapshot=raw;return {size:Buffer.byteLength(snapshot),lastModified,text:async()=>snapshot}},
  createWritable:async()=>{let staged;return {write:async value=>{staged=value;writes++},close:async()=>{raw=staged;lastModified++},abort:async()=>{}}}
 };
 const folder={name:'Projeler',async getFileHandle(name,options={}){
  assert.equal(name,handle.name);
  if(!present&&!options.create)throw Object.assign(Error('Not found'),{name:'NotFoundError'});
  if(options.create)present=true;
  return handle;
 }};
 const env={
  showDirectoryPicker:async()=>folder,prompt:()=>handle.name,
  showSaveFilePicker:async()=>{throw Error('Unsafe native Save picker must not be called')}
 };
 return {store:Projects.create({storage,indexedDB:null,env}),handle,writes:()=>writes,read:()=>raw};
}
test('P7-04: Save As cannot overwrite an unremembered original with the same ID',async()=>{
 const f=fixture(project()),before=f.read();await assert.rejects(f.store.save(project(),{saveAs:true}),/Farklı Kaydet mevcut/);
 assert.equal(f.writes(),0);assert.equal(f.read(),before);
});
test('P7-04: Save As refuses a different editable project',async()=>{
 const f=fixture(project('other')),before=f.read();await assert.rejects(f.store.save(project(),{saveAs:true}),/Farklı Kaydet mevcut bir dosya/);
 assert.equal(f.writes(),0);assert.equal(f.read(),before);
});
test('P7-04: Save As refuses a protected example target',async()=>{
 const f=fixture(project('p1',true)),before=f.read();await assert.rejects(f.store.save(project(),{saveAs:true}),/Farklı Kaydet mevcut bir dosya/);
 assert.equal(f.writes(),0);assert.equal(f.read(),before);
});
test('P7-04: Save As refuses a malformed existing target',async()=>{
 const f=fixture({garbage:1}),before=f.read();await assert.rejects(f.store.save(project(),{saveAs:true}),/Farklı Kaydet mevcut bir dosya/);
 assert.equal(f.writes(),0);assert.equal(f.read(),before);
});
test('P7-04: Save As also refuses an existing zero-byte file',async()=>{
 const f=fixture(project(),{existing:true,empty:true});
 await assert.rejects(f.store.save(project(),{saveAs:true}),/Farklı Kaydet mevcut bir dosya/);
 assert.equal(f.writes(),0);assert.equal(f.read(),'');
});
test('P7-04: Save As succeeds for a newly created empty target',async()=>{
 const f=fixture(project(),{existing:false});const out=await f.store.save(project(),{saveAs:true});
 assert.equal(out.saved,true);assert.equal(f.writes(),1);assert.notEqual(out.project.projectId,'p1');
});
test('P7-04: ordinary Save keeps writing its matching editable project',async()=>{
 const f=fixture(project());await f.store.remember(project(),f.handle,1,{revisionText:await (await f.handle.getFile()).text()});
 const out=await f.store.save(project(),{saveAs:false});
 assert.equal(out.saved,true);assert.equal(f.writes(),1);assert.equal(out.project.projectId,'p1');
});
