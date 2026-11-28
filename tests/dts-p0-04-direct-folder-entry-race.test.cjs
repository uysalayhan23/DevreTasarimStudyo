'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');

const project=id=>({version:7,projectId:id,name:'Klasör '+id,workspaceMode:'control',components:[],wires:[],junctions:[]});
function fixture({delayAt='getFile'}={}){
  let resolveRead,notifyRead;
  const waitRead=new Promise(resolve=>{resolveRead=resolve});
  const readStarted=new Promise(resolve=>{notifyRead=resolve});
  let reads=0;
  const aHandle={name:'same.odsdevre',kind:'file',getFile:async()=>{
    const nth=++reads;
    if(nth===2&&delayAt==='getFile'){notifyRead();await waitRead}
    return {size:150,lastModified:123,text:async()=>{
      if(nth===2&&delayAt==='text'){notifyRead();await waitRead}
      return JSON.stringify(project('A'));
    }};
  }};
  const bHandle={name:'same.odsdevre',kind:'file',getFile:async()=>({size:150,lastModified:456,text:async()=>JSON.stringify(project('B'))})};
  function folder(name,handle){return {name,async *entries(){yield ['same.odsdevre',handle]},getFileHandle:async()=>handle}}
  const choices=[folder('A',aHandle),folder('B',bHandle)];
  const storage={getItem:()=>null,setItem(){}};
  const store=Projects.create({storage,indexedDB:null,env:{showDirectoryPicker:async()=>choices.shift()}});
  return {store,readStarted,release:resolveRead,aHandle,bHandle};
}

test('P0-04 direct scanned folder entry opens while selection is unchanged',async()=>{
  const x=fixture();await x.store.chooseFolder();const scan=await x.store.scan();
  const pending=x.store.readEntry(scan.entries[0]);await x.readStarted;x.release();
  assert.equal((await pending).projectId,'A');
});
test('P0-04 a direct scanned file cannot open after its folder is replaced mid-read',async()=>{
  const x=fixture();await x.store.chooseFolder();const scan=await x.store.scan();
  const pending=x.store.readEntry(scan.entries[0]);await x.readStarted;
  await x.store.chooseFolder();x.release();
  await assert.rejects(pending,/Proje klasörü değişti/);
  assert.equal(x.store.folderName,'B');
});
test('P0-04 a direct scanned file cannot open when its text read outlives the folder',async()=>{
  const x=fixture({delayAt:'text'});await x.store.chooseFolder();const scan=await x.store.scan();
  const pending=x.store.readEntry(scan.entries[0]);await x.readStarted;
  await x.store.chooseFolder();x.release();
  await assert.rejects(pending,/Proje klasörü değişti/);
});
test('P0-04 an old direct card cannot read a same-name file after switching folders',async()=>{
  const x=fixture();await x.store.chooseFolder();const scan=await x.store.scan();
  await x.store.chooseFolder();x.release();
  await assert.rejects(x.store.readEntry(scan.entries[0]),/Proje klasörü değişti/);
  const fresh=await x.store.scan();
  assert.equal((await x.store.readEntry(fresh.entries[0])).projectId,'B');
});
test('P0-04 direct picker handles without a folder card remain readable',async()=>{
  const x=fixture();await x.store.chooseFolder();
  const result=await x.store.readEntry({name:'file.odsdevre',handle:x.bHandle,project:project('B')});
  assert.equal(result.projectId,'B');
});
