'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require('../dist/project-store.js');
function fixture(){
 const project={version:7,projectId:'shared-file',workspaceMode:'control',name:'Original',components:[],wires:[],junctions:[]};
 const storage={getItem:()=>null,setItem(){},removeItem(){}};
 let text=JSON.stringify(project),stamp=10,writes=0,aborts=0,opened=0,onWrite=()=>{},onCreate=()=>{};
 const replace=(name,changeStamp=true)=>{text=JSON.stringify({...project,name});if(changeStamp)stamp++};
 const handle={name:'shared.odsdevre',queryPermission:async()=> 'granted',getFile:async()=>{const snapshot=text;return {size:Buffer.byteLength(snapshot),lastModified:stamp,text:async()=>snapshot}},createWritable:async()=>{opened++;await onCreate();let staged;return {write:async s=>{staged=s;await onWrite()},close:async()=>{text=staged;stamp++;writes++},abort:async()=>{aborts++}}}};
 const env={showOpenFilePicker:async()=>[handle]};const store=P.create({storage,indexedDB:null,env});
 return {store,replace,handle,onWrite:f=>onWrite=f,onCreate:f=>onCreate=f,get file(){return JSON.parse(text)},get stamp(){return stamp},get writes(){return writes},get aborts(){return aborts},get opened(){return opened}};
}
test('unchanged target commits normally',async()=>{const f=fixture(),p=(await f.store.openFile()).project;p.name='My edit';assert.equal((await f.store.save(p)).saved,true);assert.equal(f.file.name,'My edit');assert.equal(f.writes,1);assert.equal(f.aborts,0)});
test('external change during staged write aborts before commit',async()=>{const f=fixture(),p=(await f.store.openFile()).project;p.name='My edit';f.onWrite(()=>f.replace('Other tab'));await assert.rejects(f.store.save(p),/başka bir|değiş/);assert.equal(f.file.name,'Other tab');assert.equal(f.writes,0);assert.equal(f.aborts,1)});
test('same timestamp and same size external change is not silently overwritten',async()=>{const f=fixture(),p=(await f.store.openFile()).project;p.name='My edit';const stamp=f.stamp;f.onWrite(()=>f.replace('External',false));await assert.rejects(f.store.save(p),/başka bir|değiş/);assert.equal(f.file.name,'External');assert.equal(f.stamp,stamp);assert.equal(f.writes,0);assert.equal(f.aborts,1)});
test('change during opening writable is not committed',async()=>{const f=fixture(),p=(await f.store.openFile()).project;p.name='My edit';f.onCreate(()=>f.replace('Other process'));await assert.rejects(f.store.save(p),/başka bir|değiş/);assert.equal(f.file.name,'Other process');assert.equal(f.writes,0);assert.equal(f.aborts,1)});
test('ordinary pre-existing timestamp conflict still rejects before opening writable',async()=>{const f=fixture(),p=(await f.store.openFile()).project;f.replace('Other tab');await assert.rejects(f.store.save(p),/başka bir|değiş/);assert.equal(f.opened,0);assert.equal(f.writes,0)});
