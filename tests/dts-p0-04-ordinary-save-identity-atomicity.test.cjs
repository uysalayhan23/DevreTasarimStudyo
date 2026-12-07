'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');
const project=id=>({name:'Test',version:7,components:[],wires:[],junctions:[],...(id===undefined?{}:{projectId:id})});
function fixture(mode='ok',failCache=false){
  const db=new Map();let content='',writes=0,downloads=0,stamp=1;
  const foreignData=JSON.stringify(project('other'));
  const storage={getItem:k=>db.get(k)??null,setItem(k,v){if(failCache&&k.startsWith('dts-project:'))throw Error('quota');db.set(k,String(v))},removeItem:k=>db.delete(k)};
  const handle={name:'new.odsdevre',
    async getFile(){const snapshot=content;return {size:Buffer.byteLength(snapshot),lastModified:stamp,text:async()=>snapshot}},
    async createWritable(){let staged;return {async write(v){if(mode==='writeFail')throw Error('disk fail');staged=String(v);writes++},async close(){content=staged;stamp++},async abort(){}}}
  };
  const files=new Map(mode==='foreign'?[['Test.odsdevre',{
    name:'Test.odsdevre',async getFile(){return {size:foreignData.length,lastModified:1,text:async()=>foreignData}}
  }]]:[]);
  const folder={name:'Proje klasörü',async getFileHandle(name,{create=false}={}){
    if(files.has(name))return files.get(name);
    if(!create)throw Object.assign(Error('missing'),{name:'NotFoundError'});
    files.set(name,handle);return handle;
  }};
  const env={async showDirectoryPicker(){if(mode==='cancel')throw Object.assign(Error('cancelled'),{name:'AbortError'});if(mode==='pickerFail')throw Error('picker fail');return folder},prompt:()=> 'new.odsdevre'};
  if(mode==='download'){delete env.showDirectoryPicker;env.Blob=class{constructor(parts){this.parts=parts}};env.URL={createObjectURL:()=> 'blob:local',revokeObjectURL:()=>{}};env.document={createElement:()=>({click(){downloads++}})};env.setTimeout=()=>{}}
  return {store:Projects.create({storage,indexedDB:null,env}),state:()=>({content,writes,downloads,foreignData,foreignIntact:files.get('Test.odsdevre')?.name==='Test.odsdevre'})};
}
for(const mode of ['cancel','pickerFail']){
  test('P0-04 failed Save As folder selection '+mode+' leaves original ID untouched',async()=>{
    const p=project(),f=fixture(mode);
    if(mode==='cancel')assert.equal((await f.store.save(p,{saveAs:true})).cancelled,true);
    else await assert.rejects(f.store.save(p,{saveAs:true}),/picker fail/);
    assert.equal(p.projectId,undefined);assert.equal(p.updatedAt,undefined);assert.equal(f.state().writes,0);
  });
}
test('P0-04 failed ordinary folder save leaves original ID untouched',async()=>{
  const p=project(),f=fixture('writeFail');await f.store.chooseFolder();
  await assert.rejects(f.store.save(p),/disk fail/);
  assert.equal(p.projectId,undefined);assert.equal(p.updatedAt,undefined);assert.equal(f.state().writes,0);
});
test('P0-04 ordinary folder save avoids an occupied foreign name without overwriting',async()=>{
  const p=project(),f=fixture('foreign');await f.store.chooseFolder();
  const r=await f.store.save(p);
  assert.equal(r.saved,true);assert.equal(f.state().writes,1);
  assert.equal(f.state().foreignIntact,true);
  assert.ok(p.projectId);
});
test('P0-04 successful disk save publishes ID and can reopen draft',async()=>{
  const p=project(),f=fixture();await f.store.chooseFolder();const r=await f.store.save(p);
  assert.equal(r.saved,true);assert.ok(p.projectId);assert.equal(p.projectId,r.project.projectId);
  assert.equal(JSON.parse(f.state().content).projectId,p.projectId);
  assert.equal((await f.store.get(p.projectId)).projectId,p.projectId);
});
test('P0-04 Save As does not change original ID',async()=>{
  const p=project('original'),r=await fixture().store.save(p,{saveAs:true});
  assert.equal(r.saved,true);assert.equal(p.projectId,'original');assert.notEqual(r.project.projectId,'original');
});
test('P0-04 cancelled Save As folder selection preserves existing ID',async()=>{
  const p=project('original'),r=await fixture('cancel').store.save(p,{saveAs:true});
  assert.equal(r.cancelled,true);assert.equal(p.projectId,'original');
});
test('P0-04 numeric legacy zero ID stays zero',async()=>{
  const p=project(0),f=fixture();await f.store.chooseFolder();const r=await f.store.save(p);
  assert.equal(r.saved,true);assert.equal(p.projectId,0);assert.equal(r.project.projectId,0);
});
test('P0-04 protected example remains read-only',async()=>{
  const p={...project(),defaultTemplate:{id:'starter',readOnly:true}},f=fixture();
  await assert.rejects(f.store.save(p),/Hazır örnek korunuyor/);assert.equal(p.projectId,undefined);assert.equal(f.state().writes,0);
});
test('P0-04 offline download plus persisted draft publishes ID',async()=>{
  const p=project(),f=fixture('download'),r=await f.store.save(p);
  assert.equal(r.download,true);assert.equal(f.state().downloads,1);assert.ok(p.projectId);assert.equal(p.projectId,r.project.projectId);
});
test('P0-04 offline download with failed draft cache leaves ID unchanged',async()=>{
  const p=project(),r=await fixture('download',true).store.save(p);
  assert.equal(r.download,true);assert.equal(r.cacheWarning,true);assert.equal(p.projectId,undefined);
});
test('P0-04 successful disk save publishes ID despite draft cache failure',async()=>{
  const p=project(),f=fixture('ok',true);await f.store.chooseFolder();const r=await f.store.save(p);
  assert.equal(r.saved,true);assert.equal(r.cacheWarning,true);assert.equal(p.projectId,r.project.projectId);
});
