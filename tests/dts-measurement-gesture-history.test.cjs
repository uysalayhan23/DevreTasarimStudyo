'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8');
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i);return src.slice(i,j)}
const code=cut('function snapshot(runtime=false){','\n')+'\n'+cut('function trackGesture(e,handlers){','function beginCanvasPan(e){')+cut('function beginProbeLeadDrag(w,e){','// Keep valid routes of unrelated wires on drop.');
const kinds=['ProbeLead','Meter','Probe','Clamp'];
const copy=x=>JSON.parse(JSON.stringify(x));
function setup(kind,{count=2,protectedProject=false,running=false,snapClamp=false}={}){
 const emitter=()=>{const m=new Map();return{addEventListener(k,f){if(!m.has(k))m.set(k,new Set());m.get(k).add(f)},removeEventListener(k,f){m.get(k)?.delete(f)},emit(type,v={}){for(const f of [...(m.get(type)||[])])f({type,preventDefault(){},stopImmediatePropagation(){},...v})},listeners(){return [...m.values()].reduce((n,s)=>n+s.size,0)}}};
 const win=emitter(),doc=emitter(),capture=new Set(),calls=[];doc.body={classList:{add(){},remove(){}}};win.DTSProjects={isProtected:()=>protectedProject,clean:p=>p};win.DTSStudio={protectedNotice(){calls.push('blocked')}};
 const viewport={setPointerCapture(id){capture.add(id)},hasPointerCapture(id){return capture.has(id)},releasePointerCapture(id){capture.delete(id);win.emit('lostpointercapture',{pointerId:id,target:viewport})}};
 const c={id:'m',typeId:'meter',x:10,y:20,...(kind==='Probe'?{probeTarget:{j:'old-j'}}:{}),...(kind==='Clamp'?{clampedWireId:'old-wire',clampT:0.25}:{})},w={id:'w',probeLead:true,flexOffset:{x:2,y:3}},project={components:[c],wires:[w],junctions:[]},history=Array.from({length:count},(_,i)=>`undo-${i}`),future=['redo-a','redo-b'];
 const target=kind==='ProbeLead'?w:c,before=copy(target),oldHistory=[...history],oldFuture=[...future];
 const ctx={window:win,document:doc,els:{viewport},gesture:null,labelDragging:false,selectedWire:null,project,history,future,running,clone:copy,worldPoint:e=>({x:e.clientX,y:e.clientY}),byId:{meter:{kind:'multimeter',pins:[]}},renderMeasurements(){calls.push('measure')},updateProperties(){},scheduleSave(){calls.push('save')},setSelection(){},absolutePort:()=>({x:c.x,y:c.y}),zoom:1,Leads:{nearest(){return null}},guardEdit:()=>!protectedProject,clampNearest:()=>snapClamp?{wireId:'new-wire',t:0.75,point:{x:90,y:100}}:null,clampJawPoint:()=>({x:c.x,y:c.y}),render(){calls.push('render')}};vm.createContext(ctx);vm.runInContext(code,ctx);
 ctx[`begin${kind}Drag`](target,{pointerId:7,button:0,clientX:0,clientY:0,preventDefault(){},stopPropagation(){}});
 return {ctx,target,before,oldHistory,oldFuture,win,doc,capture,calls,move(x=30,y=30){win.emit('pointermove',{pointerId:7,pointerType:'touch',buttons:1,clientX:x,clientY:y})},cancel(id=7){win.emit('pointercancel',{pointerId:id})},lost(id=7,target=viewport){win.emit('lostpointercapture',{pointerId:id,target})},release(){win.emit('pointerup',{pointerId:7,button:0})}};
}
function moved(f){f.move();assert.notDeepEqual(copy(f.target),f.before)}
function ended(f){assert.equal(f.ctx.gesture,null);assert.equal(f.win.listeners(),0);assert.equal(f.doc.listeners(),0);assert.equal(f.capture.size,0)}
function restored(f){assert.deepEqual(copy(f.target),f.before);assert.deepEqual([...f.ctx.history],f.oldHistory);assert.deepEqual([...f.ctx.future],f.oldFuture);ended(f)}
for(const kind of kinds){
 test(`${kind}: cancel restores value and both history stacks`,()=>{const f=setup(kind);moved(f);f.cancel();restored(f)});
 test(`${kind}: cancel preserves oldest undo at cap 50`,()=>{const f=setup(kind,{count:50});moved(f);f.cancel();restored(f)});
 test(`${kind}: protected running preserves history and policy`,()=>{const f=setup(kind,{count:50,protectedProject:true,running:true});f.move();if(kind==='Clamp'){assert.deepEqual(copy(f.target),f.before);ended(f)}else{assert.notDeepEqual(copy(f.target),f.before);f.cancel()}restored(f)});
 test(`${kind}: protected stopped movement blocked`,()=>{const f=setup(kind,{protectedProject:true});f.move();f.cancel();restored(f)});
 test(`${kind}: no movement or below threshold does not change history`,()=>{for(const n of [0,1]){const f=setup(kind);f.move(n,n);f.cancel();restored(f)}});
 test(`${kind}: foreign cancel and capture loss ignored; own loss rolls back`,()=>{const f=setup(kind,{count:50});moved(f);const current=copy(f.target);f.cancel(8);f.lost(8);f.lost(7,{});assert.deepEqual(copy(f.target),current);assert.notEqual(f.ctx.gesture,null);f.lost();restored(f)});
 test(`${kind}: normal release at cap commits one undo and clears redo`,()=>{const f=setup(kind,{count:50});moved(f);f.release();assert.notDeepEqual(copy(f.target),f.before);assert.equal(f.ctx.history.length,50);assert.deepEqual([...f.ctx.history].slice(0,49),f.oldHistory.slice(1));assert.equal(f.ctx.future.length,0);ended(f)});
 test(`${kind}: protected running release respects existing policy`,()=>{const f=setup(kind,{count:50,protectedProject:true,running:true});f.move();f.release();if(kind==='Clamp')assert.deepEqual(copy(f.target),f.before);else assert.notDeepEqual(copy(f.target),f.before);assert.deepEqual([...f.ctx.history],f.oldHistory);assert.deepEqual([...f.ctx.future],f.oldFuture);ended(f)});
}
test('Clamp: candidate attachment commits on release and cancels without attachment',()=>{const a=setup('Clamp',{snapClamp:true});moved(a);a.release();assert.equal(a.target.clampedWireId,'new-wire');assert.equal(a.target.clampT,.75);assert.equal(a.target.x,90);assert.equal(a.target.y,100);assert.equal(a.ctx.history.length,3);ended(a);const b=setup('Clamp',{snapClamp:true,count:50});moved(b);b.cancel();restored(b)});
