'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
// Exercise the actual Dashboard save handler, not a reimplementation.
const source=fs.readFileSync(path.join(__dirname,'../dist/studio.js'),'utf8');
const start=source.indexOf('  async function save(saveAs=false){');
const end=source.indexOf("\n  $('#projectFolderInput')",start);
assert.ok(start>=0&&end>start,'Dashboard save handler must exist');
const handler=source.slice(start,end).trim();
async function scenario(result,{saveAs=false,storageFails=false,reject=false}={}){
  const state={clean:0,loaded:0,storage:0,toasts:[]};
  const project={version:7,projectId:'user-project',components:[],wires:[]};
  const attributes=new Map(saveAs?[]:[['title','Özgün başlık']]);
  const initialTitle=attributes.get('title')??null;
  const button={disabled:false,getAttribute:key=>attributes.get(key)??null,setAttribute:(key,value)=>attributes.set(key,String(value)),removeAttribute:key=>attributes.delete(key)};
  const context={
    isHome:false,safety:{visible:false},protectedNotice:()=>false,
    protectedProject:()=>false,templateOriginal:null,
    Projects:{clean:p=>p},
    E:{getProject:()=>project,toast:m=>state.toasts.push(m)},
    $:()=>button,
    store:{save:async(p,{onProgress})=>{
      assert.equal(button.disabled,true);assert.equal(button.getAttribute('aria-busy'),'true');
      onProgress('Dosya işlemi sürüyor');assert.equal(button.getAttribute('title'),'Dosya işlemi sürüyor');
      assert.equal(state.toasts.at(-1),'Dosya işlemi sürüyor');state.progressVerified=true;
      if(reject)throw Error('disk failure');return result;
    }},
    markClean:()=>{state.clean++},load:()=>{state.loaded++},
    localStorage:{setItem:()=>{state.storage++;if(storageFails)throw Error('quota exceeded')}}
  };
  vm.createContext(context);
  vm.runInContext(source.slice(source.indexOf('  let fileOperation=null;'),source.indexOf('  const protectedProject=')),context);
  await vm.runInContext('('+handler+')',context)(saveAs);
  assert.equal(state.progressVerified,true);
  assert.equal(button.disabled,false);
  assert.equal(button.getAttribute('aria-busy'),null);
  assert.equal(button.getAttribute('title'),initialTitle);
  return state;
}
test('P0-04 download request does not clear unsaved-file warning',async()=>{
  const s=await scenario({download:true,project:{projectId:'user-project'}});
  assert.equal(s.clean,0);assert.equal(s.storage,1);
  assert.match(s.toasts.join(' '),/İndirme isteği/);
  assert.doesNotMatch(s.toasts.join(' '),/Dosya indirildi\./);
});
test('P7-04 Save As download does not unlock or clear current project',async()=>{
  const s=await scenario({download:true,requiresOpen:true},{saveAs:true});
  assert.equal(s.clean,0);assert.equal(s.loaded,0);assert.equal(s.storage,0);
  assert.match(s.toasts.join(' '),/Dosya Aç/);
});
test('P0-04 confirmed disk save clears dirty state',async()=>{
  const s=await scenario({saved:true,name:'my.odsdevre'});
  assert.equal(s.clean,1);assert.equal(s.loaded,0);assert.equal(s.storage,1);
});
test('P7-04 confirmed Save As loads copy and clears dirty state',async()=>{
  const s=await scenario({saved:true,name:'copy.odsdevre',project:{projectId:'copy'}},{saveAs:true});
  assert.equal(s.clean,1);assert.equal(s.loaded,1);assert.equal(s.storage,1);
});
test('P0-04 cancelled picker leaves dirty state intact',async()=>{
  const s=await scenario({cancelled:true});
  assert.equal(s.clean,0);assert.equal(s.storage,0);
});
test('P0-04 browser backup failure after disk save is not disk failure',async()=>{
  const s=await scenario({saved:true,name:'my.odsdevre'},{storageFails:true});
  assert.equal(s.clean,1);assert.equal(s.storage,1);
  assert.match(s.toasts.join(' '),/taslak yedeği güncellenemedi/);
  assert.doesNotMatch(s.toasts.join(' '),/Kaydedilemedi:/);
});
test('P0-04 failed disk save keeps dirty state',async()=>{
  const s=await scenario(null,{reject:true});
  assert.equal(s.clean,0);assert.equal(s.storage,0);
  assert.match(s.toasts.join(' '),/Kaydedilemedi: disk failure/);
});
test('P0-04 unknown save result fails closed',async()=>{
  const s=await scenario({});
  assert.equal(s.clean,0);
  assert.match(s.toasts.join(' '),/Kaydetme sonucu doğrulanamadı/);
});

test('ordinary download with failed draft backup does not claim recovery',async()=>{
  const s=await scenario({download:true,cacheWarning:true},{storageFails:true});
  assert.equal(s.clean,0);assert.equal(s.loaded,0);assert.equal(s.storage,1);
  assert.match(s.toasts.join(' '),/İndirme isteği/);
  assert.doesNotMatch(s.toasts.join(' '),/taslağında korunuyor/);
  assert.match(s.toasts.join(' '),/taslak yedeği doğrulanamadı/);
});
test('ordinary download with successful draft retains unconfirmed-disk distinction',async()=>{
  const s=await scenario({download:true,cacheWarning:false});
  assert.equal(s.clean,0);assert.match(s.toasts.join(' '),/taslağında korunuyor/);
  assert.doesNotMatch(s.toasts.join(' '),/Dosya indirildi\./);
});
test('download with only one failed backup channel keeps actionable last toast',async()=>{
  for(const [cacheWarning,storageFails] of [[true,false],[false,true]]){
    const s=await scenario({download:true,cacheWarning},{storageFails});
    assert.equal(s.clean,0);assert.equal(s.storage,1);
    assert.match(s.toasts.at(-1),/İndirme isteği.*taslak yedeği doğrulanamadı/);
    assert.doesNotMatch(s.toasts.join(' '),/taslağında korunuyor/);
  }
});
