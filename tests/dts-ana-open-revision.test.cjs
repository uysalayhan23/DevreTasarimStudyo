'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const P=require('../dist/project-store.js');
function fixture(){
 const p={version:7,projectId:'revision',workspaceMode:'control',name:'Original',components:[],wires:[],junctions:[]};
 const storage={getItem:()=>null,setItem(){},removeItem(){}};
 let text=JSON.stringify(p),stamp=10,writes=0,opened=0,afterClose=()=>{};
 const replace=(name,bump=false)=>{text=JSON.stringify({...JSON.parse(text),name});if(bump)stamp++};
 const handle={name:'revision.odsdevre',queryPermission:async()=> 'granted',getFile:async()=>{const snapshot=text;return {size:Buffer.byteLength(snapshot),lastModified:stamp,text:async()=>snapshot}},createWritable:async()=>{opened++;let staged;return {write:async s=>{staged=s},close:async()=>{text=staged;stamp++;writes++;await afterClose()},abort:async()=>{}}}};
 const env={showOpenFilePicker:async()=>[handle]};const store=P.create({storage,indexedDB:null,env});
 return {p,store,replace,handle,afterClose:f=>afterClose=f,get file(){return JSON.parse(text)},get text(){return text},get stamp(){return stamp},get writes(){return writes},get opened(){return opened}};
}
test('same size and timestamp change between Open and Save is rejected before writable creation',async()=>{const f=fixture(),p=(await f.store.openFile()).project,stamp=f.stamp,length=f.text.length;f.replace('External');assert.equal(f.stamp,stamp);assert.equal(f.text.length,length);p.name='My edit';await assert.rejects(f.store.save(p),/değiş|yeniden aç/);assert.equal(f.file.name,'External');assert.equal(p.name,'My edit');assert.equal(f.opened,0)});
test('folder/entry opening also captures revision, not only picker opening',async()=>{const f=fixture(),p=await f.store.readEntry({handle:f.handle,project:f.p});f.replace('External');await assert.rejects(f.store.save(p),/değiş|yeniden aç/);assert.equal(f.opened,0)});
test('successful save advances baseline and next normal save is possible',async()=>{const f=fixture(),p=(await f.store.openFile()).project;p.name='My edit';assert.equal((await f.store.save(p)).saved,true);p.name='Second';assert.equal((await f.store.save(p)).saved,true);assert.equal(f.file.name,'Second');assert.equal(f.writes,2)});
test('explicit reopen accepts latest revision and allows normal save',async()=>{const f=fixture();await f.store.openFile();f.replace('External');const p=(await f.store.openFile()).project;p.name='Accepted';assert.equal((await f.store.save(p)).saved,true);assert.equal(f.file.name,'Accepted')});
test('metadata-only old remembered handle requires explicit reopen, never trusts current file automatically',async()=>{const f=fixture(),p={...f.p};await f.store.remember(p,f.handle,f.stamp);await assert.rejects(f.store.save(p),/yeniden aç/);assert.equal(f.opened,0);const reopened=(await f.store.openFile()).project;assert.equal((await f.store.save(reopened)).saved,true)});
test('external revision immediately after close is not adopted as our save baseline',async()=>{const f=fixture(),p=(await f.store.openFile()).project;p.name='My edit';f.afterClose(()=>f.replace('External'));const result=await f.store.save(p);assert.equal(result.saved,true);assert.equal(result.cacheWarning,true);assert.equal(f.file.name,'External');await assert.rejects(f.store.save(p),/değiş|yeniden aç/);assert.equal(f.writes,1)});
