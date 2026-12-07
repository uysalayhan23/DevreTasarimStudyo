'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../dist/tutorial-bootstrap.js'),'utf8');
function fixture(){
 const root={},scripts=[],calls=[],pending=[];
 const document={querySelectorAll(){return scripts},addEventListener(){},createElement(){const handlers={};return {dataset:{},getAttribute(k){return this[k]},addEventListener(k,fn){handlers[k]=fn},remove(){scripts.splice(scripts.indexOf(this),1)},emit(k){handlers[k]?.()}}},head:{appendChild(s){scripts.push(s);calls.push(s.src.split('?')[0]);pending.push(s)}}};
 vm.runInNewContext(source,{window:root,document},{filename:'tutorial-bootstrap.js'});
 async function flush(){for(let i=0;i<12;i++)await Promise.resolve()}
 async function finish(name,error=false){await flush();const script=pending.shift();assert.equal(script?.src.split('?')[0],name);if(error===true)script.emit('error');else{if(name==='tutorial-mode.js')root.DTSTutorialMode={openHub(){}};if(name==='tutorial-enhancements.js'&&error!=='no-api')root.DTSTutorialEnhancements={decorateQuiz(){},enforce(){}};script.emit('load')}await flush()}
 async function reachEnhancements(){for(const name of ['tutorial-lessons.js','tutorial-micro-hints.js','tutorial-mode.js'])await finish(name)}
 return {root,calls,pending,scripts,finish,flush,reachEnhancements,ensure:()=>root.DTSTutorialBootstrap.ensure()};
}
test('bootstrap cannot report ready while the last enhancement script is still pending',async()=>{
 const f=fixture(),first=f.ensure();await f.reachEnhancements();assert.ok(f.root.DTSTutorialMode);let secondSettled=false;
 const second=f.ensure().then(x=>{secondSettled=true;return x});await f.flush();assert.equal(secondSettled,false,'mode alone is not the complete bootstrap');
 await f.finish('tutorial-enhancements.js');assert.equal(await first,f.root.DTSTutorialMode);assert.equal(await second,f.root.DTSTutorialMode);assert.equal(f.calls.length,4);
});
test('bootstrap retries the failed final enhancement without duplicating previously loaded scripts',async()=>{
 const f=fixture(),first=f.ensure();const failed=assert.rejects(first,/yüklenemedi/);await f.reachEnhancements();await f.finish('tutorial-enhancements.js',true);await failed;
 assert.ok(f.root.DTSTutorialMode);assert.equal(f.root.DTSTutorialEnhancements,undefined);const retry=f.ensure();await f.flush();assert.equal(f.pending.length,1,'failed last script must actually be retried');
 await f.finish('tutorial-enhancements.js');assert.equal(await retry,f.root.DTSTutorialMode);assert.ok(f.root.DTSTutorialEnhancements);assert.equal(await f.ensure(),f.root.DTSTutorialMode);
 assert.deepEqual(f.calls,['tutorial-lessons.js','tutorial-micro-hints.js','tutorial-mode.js','tutorial-enhancements.js','tutorial-enhancements.js']);assert.equal(f.scripts.length,4);
});

test('bootstrap never reports readiness when final script fires load without publishing its API',async()=>{
 const f=fixture(),first=f.ensure();await f.reachEnhancements();
 // Browser script load can fire even when execution aborted before API publication.
 const rejected=assert.rejects(first,/Öğretici.*(başlatılamadı|doğrulanamadı)/);
 await f.finish('tutorial-enhancements.js','no-api');await rejected;
 assert.equal(f.root.DTSTutorialEnhancements,undefined);
 // Partial execution may have side effects: require refresh, do not execute twice.
 await assert.rejects(f.ensure(),/Öğretici.*(başlatılamadı|doğrulanamadı)/);
 assert.equal(f.calls.filter(x=>x==='tutorial-enhancements.js').length,1);
});
