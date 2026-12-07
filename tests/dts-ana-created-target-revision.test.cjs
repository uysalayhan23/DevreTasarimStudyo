'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),Projects=require('../dist/project-store.js');
const project=()=>({version:7,projectId:'mine',name:'Devre',components:[],wires:[],junctions:[],workspaceMode:'control'});
function fixture({change=false,failWrite=false,alias=false}={}){
 let stamp=10,raw='',present=false,writes=0,removed=0,changed=false;
 const handle={name:'Devre.odsdevre',kind:'file',isSameEntry:async other=>other===handle,
  async queryPermission(){if(change&&!changed){changed=true;stamp++}return 'granted'},
  async getFile(){const text=raw;return {size:Buffer.byteLength(text),lastModified:stamp,text:async()=>text}},
  async createWritable(){let staged;return {async write(value){writes++;if(failWrite)throw Error('controlled write failure');staged=value},async close(){raw=staged;stamp++},async abort(){}}}};
 const dir={name:'Test',async getFileHandle(name,options){if(!present&&!options?.create)throw Object.assign(Error('missing'),{name:'NotFoundError'});if(options?.create)present=true;return handle},async removeEntry(){removed++;present=false}};
 const m=new Map(),store=Projects.create({indexedDB:null,storage:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)},env:{showDirectoryPicker:async()=>dir,prompt:()=>handle.name}});
 return {store,handle,dir,state:()=>({stamp,raw,present,writes,removed}),async bind(p){await store.remember(p,handle,stamp,{sourceDirectory:alias?{name:'Original folder',isSameEntry:async()=>false}:null,revisionText:''})}};
}
for(const saveAs of [false,true]){
 test(`${saveAs?'Save As':'Save'} refuses a changed empty creation revision before opening writable`,async()=>{
  const f=fixture({change:true}),p=project();if(!saveAs)await f.store.chooseFolder();
  await assert.rejects(f.store.save(p,{saveAs}),/değiş|başka bir işlem/i);
  assert.deepEqual(f.state(),{stamp:11,raw:'',present:true,writes:0,removed:0});
  assert.equal(p.projectId,'mine');assert.equal(p.updatedAt,undefined);
 });
 test(`${saveAs?'Save As':'Save'} never cleans up an externally changed empty target after error`,async()=>{
  const f=fixture({change:true,failWrite:true}),p=project();if(!saveAs)await f.store.chooseFolder();
  await assert.rejects(f.store.save(p,{saveAs}),/değiş|başka bir işlem/i);
  assert.equal(f.state().present,true);assert.equal(f.state().removed,0);assert.equal(f.state().writes,0);
 });
 test(`${saveAs?'Save As':'Save'} still rolls back its unchanged empty target on write failure`,async()=>{
  const f=fixture({failWrite:true});if(!saveAs)await f.store.chooseFolder();
  await assert.rejects(f.store.save(project(),{saveAs}),/controlled write failure/);
  assert.equal(f.state().present,false);assert.equal(f.state().removed,1);assert.equal(f.state().writes,1);
 });
}
test('Save As rejects an empty same-entry alias without deleting the source',async()=>{
 const f=fixture(),p=project();await f.bind(p);
 await assert.rejects(f.store.save(p,{saveAs:true}),/Farklı Kaydet.*özgün/);
 assert.equal(f.state().present,true);assert.equal(f.state().removed,0);assert.equal(f.state().writes,0);
});
test('Save As still protects a remembered source in a different folder',async()=>{
 const f=fixture({alias:true}),p=project();await f.bind(p);await f.store.chooseFolder();
 await assert.rejects(f.store.save(p,{saveAs:true}),/Farklı Kaydet.*özgün/);
 assert.equal(f.state().present,true);assert.equal(f.state().removed,0);assert.equal(f.state().writes,0);
});
