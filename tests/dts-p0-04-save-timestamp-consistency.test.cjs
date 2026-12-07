'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');

function project(){return {name:'Kayit testi',components:[],wires:[]};}
function fixture({initial=null,cancel=false,writeFails=false,metadataFails=false,cacheFails=false}={}){
  const cache=new Map();
  const storage={
    getItem:k=>cache.get(k)||null,
    setItem:(k,v)=>{if(cacheFails)throw Error('cache failed');cache.set(k,v)},
    removeItem:k=>cache.delete(k)
  };
  let disk=initial?JSON.stringify(initial):'',lastModified=100,closed=false,exists=!!initial;
  const handle={
    name:'test.odsdevre',
    async getFile(){
      if(metadataFails&&closed)throw Error('metadata failed');
      const snapshot=disk;return {size:Buffer.byteLength(snapshot),lastModified,async text(){return snapshot}};
    },
    async createWritable(){
      let staged;return {
        async write(text){if(writeFails)throw Error('write failed');staged=text},
        async close(){disk=staged;closed=true;lastModified++},
        async abort(){}
      };
    }
  };
  const folder={name:'Proje klasörü',async getFileHandle(_name,{create=false}={}){
    if(!exists&&!create)throw Object.assign(Error('missing'),{name:'NotFoundError'});
    if(create)exists=true;
    return handle;
  }};
  const env={
    async showDirectoryPicker(){
      if(cancel){const error=Error('cancelled');error.name='AbortError';throw error;}
      return folder;
    },
    prompt:()=> 'test.odsdevre'
  };
  return {
    store:Projects.create({storage,indexedDB:null,env}),handle,cache,
    disk:()=>JSON.parse(disk||'null'),
    touch:()=>{lastModified++}
  };
}

test('new project: disk, draft cache, memory and return have the same timestamp',async()=>{
  const p=project(),f=fixture();await f.store.chooseFolder();
  const result=await f.store.save(p),disk=f.disk();
  assert.equal(result.saved,true);
  assert.ok(p.projectId);
  assert.equal(p.updatedAt,disk.updatedAt);
  assert.equal(result.project.updatedAt,disk.updatedAt);
  assert.equal(JSON.parse(f.cache.get('dts-project:'+p.projectId)).updatedAt,disk.updatedAt);
});
test('existing project: successful save publishes its new timestamp',async()=>{
  const p={...project(),projectId:'old-1',updatedAt:'2001-01-01T00:00:00.000Z'};
  const f=fixture({initial:p});
  await f.store.remember(p,f.handle,100,{revisionText:await (await f.handle.getFile()).text()});
  const result=await f.store.save(p);
  assert.equal(result.saved,true);
  assert.equal(p.updatedAt,f.disk().updatedAt);
  assert.notEqual(p.updatedAt,'2001-01-01T00:00:00.000Z');
});
test('Save As leaves the protected original untouched',async()=>{
  const p={...project(),projectId:'template',updatedAt:'2020-01-01',defaultTemplate:{id:'demo',readOnly:true}};
  const before=JSON.parse(JSON.stringify(p)),f=fixture();
  const result=await f.store.save(p,{saveAs:true});
  assert.equal(result.saved,true);
  assert.deepEqual(p,before);
  assert.equal(result.project.updatedAt,f.disk().updatedAt);
  assert.equal(f.disk().defaultTemplate,undefined);
});
test('cancelled Save As directory selection does not publish ID or timestamp',async()=>{
  const p=project(),before=JSON.parse(JSON.stringify(p)),f=fixture({cancel:true});
  assert.equal((await f.store.save(p,{saveAs:true})).cancelled,true);
  assert.deepEqual(p,before);
});
test('failed disk write does not publish ID or timestamp',async()=>{
  const p=project(),before=JSON.parse(JSON.stringify(p)),f=fixture({writeFails:true});
  await f.store.chooseFolder();
  await assert.rejects(()=>f.store.save(p),/write failed/);
  assert.deepEqual(p,before);
});
test('post-write metadata failure still publishes confirmed disk timestamp',async()=>{
  const p=project(),f=fixture({metadataFails:true});await f.store.chooseFolder();
  const result=await f.store.save(p);
  assert.equal(result.saved,true);
  assert.equal(result.cacheWarning,true);
  assert.equal(p.updatedAt,f.disk().updatedAt);
});
test('post-write cache failure still publishes confirmed disk timestamp',async()=>{
  const p=project(),f=fixture({cacheFails:true});await f.store.chooseFolder();
  const result=await f.store.save(p);
  assert.equal(result.saved,true);
  assert.equal(result.cacheWarning,true);
  assert.equal(p.updatedAt,f.disk().updatedAt);
});
test('ordinary draft put still refreshes timestamp',async()=>{
  const p={...project(),projectId:'draft-1',updatedAt:'2001-01-01T00:00:00.000Z'},f=fixture();
  const saved=await f.store.put(p);
  assert.notEqual(saved.updatedAt,'2001-01-01T00:00:00.000Z');
  assert.equal(p.updatedAt,saved.updatedAt);
});
test('Save As refuses to overwrite an existing project',async()=>{
  const p={...project(),projectId:'a'},f=fixture({initial:{...project(),projectId:'b'}});
  await assert.rejects(()=>f.store.save(p,{saveAs:true}),/mevcut bir dosyanın üzerine yazamaz/);
  assert.equal(p.updatedAt,undefined);
  assert.equal(f.disk().projectId,'b');
});
test('external file modification blocks save without changing timestamp',async()=>{
  const p={...project(),projectId:'a',updatedAt:'2020-01-01'},before=JSON.parse(JSON.stringify(p));
  const f=fixture({initial:p});
  await f.store.remember(p,f.handle,100,{revisionText:await (await f.handle.getFile()).text()});
  f.touch();
  await assert.rejects(()=>f.store.save(p),/başka bir uygulamada değişmiş/);
  assert.deepEqual(p,before);
});
