'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');

const project=name=>({version:7,projectId:'same',name,workspaceMode:'control',components:[],wires:[],junctions:[]});
function deferred(){let resolve;const promise=new Promise(r=>{resolve=r});return {promise,resolve}}
function memoryDB({rejectTombstone=false}={}){
  const rows=new Map(),started=deferred(),gate=deferred();let held=false;
  const indexedDB={open(){const req={};queueMicrotask(()=>{
    req.result={transaction(){
      const tx={objectStore(){return {
        get(key){const r={};queueMicrotask(()=>{r.result=rows.get(key);r.onsuccess();tx.oncomplete()});return r},
        put(value,key){const r={};(async()=>{
          await Promise.resolve();
          if(key==='handle:same'&&value?.scope==='readonly'&&rejectTombstone){
            tx.error=Error('quota');tx.onerror();return;
          }
          if(key==='handle:same'&&!held){held=true;started.resolve();await gate.promise}
          rows.set(key,value);r.onsuccess();tx.oncomplete();
        })();return r},
        delete(key){const r={};queueMicrotask(()=>{rows.delete(key);r.onsuccess();tx.oncomplete()});return r}
      }}};
      return tx;
    }};
    req.onsuccess();
  });return req}};
  return {indexedDB,rows,started:started.promise,release:gate.resolve};
}
function fixture(options={}){
  const db=memoryDB(options),writes=[];
  const aHandle={name:'same.odsdevre',kind:'file',getFile:async()=>({size:128,lastModified:1,text:async()=>JSON.stringify(project('A'))}),
    createWritable:async()=>({write:async content=>writes.push(['A',JSON.parse(content).name]),close:async()=>{}})};
  const bHandle={name:'same.odsdevre',kind:'file',getFile:async()=>({size:0,lastModified:2,text:async()=>''}),
    createWritable:async()=>({write:async content=>writes.push(['B',JSON.parse(content).name]),close:async()=>{}})};
  const A={name:'A',async *entries(){yield ['same.odsdevre',aHandle]},getFileHandle:async()=>aHandle};
  const B={name:'B',async *entries(){},async getFileHandle(name,options){
    if(!options?.create)throw Object.assign(Error('missing'),{name:'NotFoundError'});
    return bHandle;
  }};
  const folders=[A,B],storageRows=new Map();
  const storage={getItem:key=>storageRows.get(key)||null,setItem:(key,value)=>storageRows.set(key,value),removeItem:key=>storageRows.delete(key)};
  const env={showDirectoryPicker:async()=>folders.shift(),Blob,
    URL:{createObjectURL:()=> 'blob:dts-test',revokeObjectURL(){}},
    document:{createElement:()=>({click(){}})},setTimeout(){}};
  const store=Projects.create({storage,indexedDB:db.indexedDB,env});
  return {store,storage,env,db,writes,aHandle,A};
}
async function openThenSwitch(x){
  await x.store.chooseFolder();const scan=await x.store.scan();
  const pending=x.store.readEntry(scan.entries[0]);
  // Old code persists the folder card's file handle and can block inside IDB;
  // fixed code uses only the already-persisted parent folder and finishes here.
  const outcome=await Promise.race([pending.then(()=> 'opened'),x.db.started.then(()=> 'remember-pending')]);
  await x.store.chooseFolder();
  if(outcome==='remember-pending'){
    x.db.release();await assert.rejects(pending,/Proje klasörü değişti/);
  }else await pending;
}
test('P0-04 stale IndexedDB handle cannot overwrite previous folder after rejected open',async()=>{
  const x=fixture();await openThenSwitch(x);
  assert.equal(x.db.rows.has('handle:same'),false,'folder card should not persist a separate file handle');
  await x.store.save(project('B'));
  assert.deepEqual(x.writes,[['B','B']],'old A must not receive the new project bytes');
});
test('P0-04 stale IndexedDB association remains unusable after a simulated app restart',async()=>{
  const x=fixture();await openThenSwitch(x);
  const restarted=Projects.create({storage:x.storage,indexedDB:x.db.indexedDB,env:{}});
  assert.equal(await restarted.restoreFolder(),true);
  await restarted.save(project('B after restart'));
  assert.deepEqual(x.writes,[['B','B after restart']]);
});
test('P0-04 old unscoped IndexedDB handle is not trusted in a different selected folder',async()=>{
  const x=fixture();x.db.rows.set('handle:same',{handle:x.aHandle,lastModified:1});
  await x.store.chooseFolder();await x.store.chooseFolder();
  await x.store.save(project('B from legacy cache'));
  assert.deepEqual(x.writes,[['B','B from legacy cache']]);
});
test('P0-04 cached folder card without scan epoch does not persist a foreign Save target',async()=>{
  const x=fixture();await x.store.chooseFolder();
  await x.store.readEntry({cached:true,name:'same.odsdevre',project:project('A')});
  assert.equal(x.db.rows.has('handle:same'),false);
  await x.store.chooseFolder();await x.store.save(project('B'));
  assert.deepEqual(x.writes,[['B','B']]);
});
test('P0-04 read-only browser fallback tombstones old picker handle, including restart',async()=>{
  const x=fixture();x.db.rows.set('handle:same',{handle:x.aHandle,lastModified:1,scope:'picker'});
  x.db.release();
  x.store.useFolderFiles([{name:'same.odsdevre',size:128,text:async()=>JSON.stringify(project('B'))}]);
  const scan=await x.store.scan(),b=await x.store.readEntry(scan.entries[0]);
  assert.equal(b.name,'B');
  assert.deepEqual(x.db.rows.get('handle:same'),{scope:'readonly'});
  assert.equal((await x.store.save(b)).download,true);
  assert.deepEqual(x.writes,[],'fallback B must not overwrite previously picked A');
  const restarted=Projects.create({storage:x.storage,indexedDB:x.db.indexedDB,env:x.env});
  assert.equal((await restarted.save(project('B after restart'))).download,true);
  assert.deepEqual(x.writes,[]);
});
test('P0-04 delayed legacy handle ownership check cannot write after folder switch',async()=>{
  const x=fixture(),started=deferred(),release=deferred();
  x.db.rows.set('handle:same',{handle:x.aHandle,lastModified:1});
  x.A.getFileHandle=async()=>{started.resolve();await release.promise;return x.aHandle};
  await x.store.chooseFolder();
  const pending=x.store.save(project('A changed while switching'));
  await started.promise;await x.store.chooseFolder();release.resolve();
  await assert.rejects(pending,/Proje klasörü değişti/);
  assert.deepEqual(x.writes,[]);
});
test('P0-04 fallback persists a safe local tombstone if IndexedDB rejects its write',async()=>{
  const x=fixture({rejectTombstone:true});
  x.db.rows.set('handle:same',{handle:x.aHandle,lastModified:1,scope:'picker'});
  x.store.useFolderFiles([{name:'same.odsdevre',size:128,text:async()=>JSON.stringify(project('B'))}]);
  const scan=await x.store.scan();await x.store.readEntry(scan.entries[0]);
  assert.equal(x.storage.getItem('dts-handle-unbound:same'),'1');
  const restarted=Projects.create({storage:x.storage,indexedDB:x.db.indexedDB,env:x.env});
  assert.equal((await restarted.save(project('B after restart'))).download,true);
  assert.deepEqual(x.writes,[]);
});
test('P0-04 an explicit later native picker can restore an intentional Save target',async()=>{
  const x=fixture();x.db.release();
  x.store.useFolderFiles([{name:'same.odsdevre',size:128,text:async()=>JSON.stringify(project('B'))}]);
  const scan=await x.store.scan();await x.store.readEntry(scan.entries[0]);
  x.env.showOpenFilePicker=async()=>[x.aHandle];
  const picked=await x.store.openFile();
  assert.equal(picked.project.name,'A');
  assert.equal(x.storage.getItem('dts-handle-unbound:same'),null);
  await x.store.save(picked.project);
  assert.deepEqual(x.writes,[['A','A']]);
});
