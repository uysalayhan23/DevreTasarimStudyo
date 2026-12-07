'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');

const project=()=>({version:7,projectId:'original',name:'Eski Proje',workspaceMode:'control',components:[],wires:[],junctions:[]});
function fixture(fileName='Yeni Kopya.odsdevre'){
  let written='',modified=0;
  const safeFileName=Projects.filename(fileName);
  const handle={name:safeFileName,kind:'file',
    getFile:async()=>{const snapshot=written;return {size:Buffer.byteLength(snapshot),lastModified:modified,text:async()=>snapshot}},
    createWritable:async()=>{let staged;return {write:async text=>{staged=text},close:async()=>{written=staged;modified++},abort:async()=>{}}}};
  let present=false;
  const folder={name:'Projeler',
    async getFileHandle(name,options={}){
      assert.equal(name,safeFileName);
      if(!present&&!options.create)throw Object.assign(Error('Not found'),{name:'NotFoundError'});
      if(options.create)present=true;
      return handle;
    },
    async *entries(){if(present)yield [safeFileName,handle]}
  };
  const items=new Map(),storage={getItem:k=>items.get(k)||null,setItem:(k,v)=>items.set(k,String(v)),removeItem:k=>items.delete(k)};
  const env={
    showSaveFilePicker:async()=>{throw Error('Unsafe native Save picker must not be called')},
    showOpenFilePicker:async()=>[handle],showDirectoryPicker:async()=>folder,
    prompt:()=>fileName
  };
  const store=Projects.create({storage,indexedDB:null,env});
  return {store,handle,seed:p=>{written=JSON.stringify(p);modified++;present=true},read:()=>written&&JSON.parse(written)};
}

test('P0-04 Save As uses the chosen file name for its new project tab and stored metadata',async()=>{
  const f=fixture(),original=project(),saved=await f.store.save(original,{saveAs:true});
  assert.equal(saved.saved,true);
  assert.equal(saved.project.name,'Yeni Kopya');
  assert.equal(f.read().name,'Yeni Kopya');
  assert.equal(f.store.list()[0].name,'Yeni Kopya');
  assert.equal(original.name,'Eski Proje','source title remains unchanged');
  assert.notEqual(saved.project.projectId,original.projectId);
});

test('P0-04 ordinary Save after safe Save As continues writing the chosen copy',async()=>{
  const f=fixture(),saved=await f.store.save(project(),{saveAs:true});
  const changed={...saved.project,name:'Düzenlenen Kopya'};
  const next=await f.store.save(changed);
  assert.equal(next.saved,true,'normal Save must reuse the owned file handle, not download');
  assert.equal(next.name,'Yeni Kopya.odsdevre');
  assert.equal(f.read().name,'Düzenlenen Kopya');
});

test('P0-04 new copy is labelled consistently after reopening and dashboard folder scan',async()=>{
  const f=fixture();await f.store.save(project(),{saveAs:true});
  assert.equal((await f.store.openFile()).project.name,'Yeni Kopya');
  await f.store.chooseFolder();
  const scan=await f.store.scan();
  assert.equal(scan.entries.length,1);
  assert.equal(scan.entries[0].project.name,'Yeni Kopya');
  assert.equal((await f.store.readEntry(scan.entries[0])).name,'Yeni Kopya');
});

test('P0-04 renaming the copy never changes the read-only example source',async()=>{
  const f=fixture(),source={...project(),defaultTemplate:{id:'locked-example',readOnly:true}};
  const copy=await f.store.save(source,{saveAs:true});
  assert.equal(copy.saved,true);
  assert.equal(copy.project.name,'Yeni Kopya');
  assert.equal(source.name,'Eski Proje');
  assert.equal(source.defaultTemplate.readOnly,true);
  assert.equal(copy.project.defaultTemplate,undefined);
  assert.equal(copy.project.sourceExample,'locked-example');
});

test('P0-04 Save As retains Turkish characters and internal dots while stripping only the last extension',async()=>{
  const f=fixture('Çizim.v2_Ölçüm.ODSDEVRE'),result=await f.store.save(project(),{saveAs:true});
  assert.equal(result.project.name,'Çizim.v2_Ölçüm');
  assert.equal(f.read().name,'Çizim.v2_Ölçüm');
});

test('P0-04 opening an older file never silently rewrites its independent internal title',async()=>{
  const f=fixture('Sonradan_Yeniden_Adlandırıldı.odsdevre');f.seed(project());
  const opened=await f.store.openFile();
  assert.equal(opened.project.name,'Eski Proje');
  assert.equal(f.read().name,'Eski Proje');
});
