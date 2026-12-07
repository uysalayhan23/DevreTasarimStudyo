'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const Projects=require('../dist/project-store.js');
const project=()=>({version:7,projectId:'mine',name:'Benim projem',components:[],wires:[]});
const legacy=()=>({version:7,name:'Başkasının eski projesi',components:[],wires:[]});
async function attempt({target=legacy(),empty=false,remember=false,saveAs=false}={}){
  let raw=empty?'':JSON.stringify(target),writes=0,after=raw;
  const handle={name:'legacy.odsdevre',
    queryPermission:async()=> 'granted',
    getFile:async()=>{const snapshot=after;return {size:Buffer.byteLength(snapshot),text:async()=>snapshot,lastModified:1}},
    createWritable:async()=>{let staged;return {write:async s=>{writes++;staged=s},close:async()=>{after=staged},abort:async()=>{}}}
  };
  const cache=new Map();
  const storage={getItem:k=>cache.get(k)||null,setItem:(k,v)=>cache.set(k,v)};
  const env={Blob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},document:{createElement:()=>({click(){}})},setTimeout(){}};
  if(saveAs){
    env.prompt=()=>handle.name;
    env.showDirectoryPicker=async()=>({name:'Test',getFileHandle:async()=>handle});
  }
  const store=Projects.create({storage,indexedDB:null,env});
  if(remember)await store.remember(project(),handle,1,{revisionText:raw});
  let result,error;
  try{result=await store.save(project(),{saveAs})}catch(e){error=e}
  return {writes,before:raw,after,result,error};
}
test('P0-04 unbound ordinary Save downloads without touching any foreign legacy file',async()=>{
  const x=await attempt();assert.equal(x.writes,0);assert.equal(x.after,x.before);
  assert.equal(x.result.download,true);
});
test('P0-04 remembered ID-less original can still be saved',async()=>{
  const x=await attempt({remember:true});assert.equal(x.writes,1);assert.equal(x.result.saved,true);
});
test('P0-04 remembered empty file remains writable with normal Save',async()=>{
  const x=await attempt({empty:true,remember:true});assert.equal(x.writes,1);
});
test('P0-04 matching ID target remains writable',async()=>{
  const x=await attempt({target:project(),remember:true});assert.equal(x.writes,1);
});
test('P0-04 other project ID remains protected',async()=>{
  const x=await attempt({target:{...project(),projectId:'other'},remember:true});assert.equal(x.writes,0);assert.equal(x.after,x.before);
});
test('P0-04 protected template remains protected',async()=>{
  const x=await attempt({target:{...project(),defaultTemplate:{id:'golden',readOnly:true}},remember:true});
  assert.equal(x.writes,0);assert.equal(x.after,x.before);
});
test('P0-04 Save As never overwrites existing legacy file',async()=>{
  const x=await attempt({saveAs:true});assert.equal(x.writes,0);assert.equal(x.after,x.before);
});
test('P0-04 malformed target never gets overwritten',async()=>{
  const x=await attempt({target:{...project(),components:'bad'},remember:true});assert.equal(x.writes,0);assert.equal(x.after,x.before);
});
