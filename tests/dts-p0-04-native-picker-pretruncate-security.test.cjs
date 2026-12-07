'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');

const project=(id='source',name='Test Tesisat Devrem')=>({version:7,projectId:id,name,workspaceMode:'building',components:[],wires:[],junctions:[]});
const missing=()=>Object.assign(Error('Not found'),{name:'NotFoundError'});
function fixture({files={},requested='DTS_P004_YENI_DENEME_01.odsdevre',race=null,permission='granted'}={}){
  const contents=new Map(Object.entries(files));
  const handles=new Map(),stamps=new Map();let pickerCalls=0,writes=0;
  const fileHandle=name=>{
    if(handles.has(name))return handles.get(name);
    const handle={name,kind:'file',
      async getFile(){const data=contents.get(name)||'';return {size:Buffer.byteLength(data),lastModified:stamps.get(name)||1,text:async()=>data}},
      async createWritable(){let staged;return {write:async value=>{writes++;staged=value},close:async()=>{contents.set(name,staged);stamps.set(name,(stamps.get(name)||1)+1)},abort:async()=>{}}},
      async isSameEntry(other){return this===other}
    };
    handles.set(name,handle);return handle;
  };
  const folder={name:'DTS_Test_Projeler',
    async queryPermission(){return permission},
    async requestPermission(){return permission},
    async getFileHandle(name,options={}){
      if(options.create){if(race)race(name,contents);if(!contents.has(name))contents.set(name,'');return fileHandle(name)}
      if(!contents.has(name))throw missing();
      return fileHandle(name);
    },
    async *entries(){for(const name of contents.keys())yield [name,fileHandle(name)]}
  };
  const cache=new Map(),storage={getItem:key=>cache.get(key)||null,setItem:(key,value)=>cache.set(key,String(value)),removeItem:key=>cache.delete(key)};
  const env={
    showDirectoryPicker:async()=>folder,
    prompt:()=>requested,
    // Spec-compliant destructive Save picker: must NEVER be called.
    showSaveFilePicker:async()=>{pickerCalls++;for(const name of contents.keys())contents.set(name,'');return fileHandle(requested)},
    showOpenFilePicker:async()=>[fileHandle(requested)],
    Blob,URL:{createObjectURL:()=> 'blob:safe-download',revokeObjectURL(){}},
    document:{createElement:()=>({click(){}})},setTimeout(){}
  };
  return {store:Projects.create({storage,indexedDB:null,env}),folder,contents,fileHandle,
    get:name=>contents.get(name),pickerCalls:()=>pickerCalls,writes:()=>writes,
    setPrompt:value=>{env.prompt=()=>value},removeFolderPicker:()=>{delete env.showDirectoryPicker}};
}

test('P0-04 real Edge Save picker pre-truncation must never run for existing nonempty copy',async()=>{
  const target='DTS_P004_YENI_DENEME_01.odsdevre',original=JSON.stringify(project('another','Precious Copy'));
  const f=fixture({files:{[target]:original}});
  await assert.rejects(f.store.save(project(),{saveAs:true}),/mevcut bir dosyanın üzerine yazamaz/);
  assert.equal(f.get(target),original);
  assert.equal(f.writes(),0);
  assert.equal(f.pickerCalls(),0);
});

test('P0-04 existing zero-byte and invalid JSON targets are both protected before creation',async()=>{
  for(const data of ['', '{not valid JSON']){
    const target='DTS_P004_YENI_DENEME_01.odsdevre',f=fixture({files:{[target]:data}});
    await assert.rejects(f.store.save(project(),{saveAs:true}),/mevcut bir dosyanın üzerine yazamaz/);
    assert.equal(f.get(target),data);
    assert.equal(f.pickerCalls(),0);
  }
});

test('P0-04 fresh copy is independently named and reopens without changing source bytes',async()=>{
  const source='Test Tesisat Devrem.odsdevre',raw=JSON.stringify(project());
  const target='DTS_P004_YENI_DENEME_01.odsdevre';
  const f=fixture({files:{[source]:raw}});
  await f.store.remember(project(),f.fileHandle(source),1);
  const result=await f.store.save(project(),{saveAs:true});
  assert.equal(result.saved,true);
  assert.equal(result.project.name,'DTS_P004_YENI_DENEME_01');
  assert.notEqual(result.project.projectId,'source');
  assert.equal(JSON.parse(f.get(target)).projectId,result.project.projectId);
  assert.equal(f.get(source),raw);
  assert.equal(f.pickerCalls(),0);
  assert.equal((await f.store.openFile()).project.name,'DTS_P004_YENI_DENEME_01');
  await f.store.chooseFolder();
  assert.equal((await f.store.scan()).entries.find(e=>e.name===target).project.name,'DTS_P004_YENI_DENEME_01');
});

test('P0-04 Save As rejects the source filename before a native picker can clear it',async()=>{
  const target='Test Tesisat Devrem.odsdevre',raw=JSON.stringify(project());
  const f=fixture({files:{[target]:raw},requested:target});
  await f.store.remember(project(),f.fileHandle(target),1);
  await assert.rejects(f.store.save(project(),{saveAs:true}),/mevcut bir dosyanın üzerine yazamaz/);
  assert.equal(f.get(target),raw);
  assert.equal(f.pickerCalls(),0);
});

test('P0-04 concurrent file creation with nonempty bytes is detected before write',async()=>{
  const name='DTS_P004_YENI_DENEME_01.odsdevre',intruder=JSON.stringify(project('intruder','Other'));
  const f=fixture({race:(candidate,files)=>{if(candidate===name)files.set(name,intruder)}});
  await assert.rejects(f.store.save(project(),{saveAs:true}),/dosya adı başka bir işlem/);
  assert.equal(f.get(name),intruder);
  assert.equal(f.writes(),0);
  assert.equal(f.pickerCalls(),0);
});

test('P0-04 folder picker cancellation and denied write permission leave originals alone',async()=>{
  const name='Test Tesisat Devrem.odsdevre',raw=JSON.stringify(project());
  const cancelled=fixture({files:{[name]:raw}});cancelled.setPrompt(null);
  assert.equal((await cancelled.store.save(project(),{saveAs:true})).cancelled,true);
  assert.equal(cancelled.get(name),raw);
  const denied=fixture({files:{[name]:raw},permission:'denied'});
  await assert.rejects(denied.store.save(project(),{saveAs:true}),/izni verilmedi/);
  assert.equal(denied.get(name),raw);
  assert.equal(cancelled.pickerCalls()+denied.pickerCalls(),0);
});

test('P0-04 new ordinary Save with a chosen folder avoids unsafe Save picker',async()=>{
  const existing='Test Tesisat Devrem.odsdevre',raw=JSON.stringify(project('other','Existing'));
  const f=fixture({files:{[existing]:raw}});
  await f.store.chooseFolder();
  const result=await f.store.save(project());
  assert.equal(result.saved,true);
  assert.equal(result.name,'Test Tesisat Devrem (2).odsdevre');
  assert.equal(f.get(existing),raw);
  assert.equal(f.pickerCalls(),0);
});

test('P0-04 first ordinary Save without a folder safely downloads, never pre-truncates',async()=>{
  const original=JSON.stringify(project('untouched','Original'));
  const f=fixture({files:{'DTS_P004_YENI_DENEME_01.odsdevre':original}});f.removeFolderPicker();
  const result=await f.store.save(project());
  assert.equal(result.download,true);
  assert.equal(result.saved,undefined);
  assert.equal(f.pickerCalls(),0);
  assert.equal(f.get('DTS_P004_YENI_DENEME_01.odsdevre'),original);
});
