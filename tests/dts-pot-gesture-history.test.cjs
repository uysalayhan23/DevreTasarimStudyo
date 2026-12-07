'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8');
function between(a,b){const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start);return src.slice(start,end)}
const snapshot=between('function snapshot(runtime=false){','\n'),gesture=between('function trackGesture(e,handlers){','function beginCanvasPan(e){');
const branches={slider:between("const potSlider=e.target.closest('[data-pot-slider]')","const soilProbe=e.target.closest"),knob:between("const pot=e.target.closest('[data-pot-knob]')","const analogHandle=e.target.closest")};
function setup(kind,{count=2,protectedProject=false,running=false,sparse=false}={}){
 const emitter=()=>{const m=new Map();return {addEventListener(k,f){if(!m.has(k))m.set(k,new Set());m.get(k).add(f)},removeEventListener(k,f){m.get(k)?.delete(f)},emit(type,props={}){const e={type,preventDefault(){},stopImmediatePropagation(){},...props};for(const f of [...(m.get(type)||[])])f(e)}}};
 const win=emitter(),doc=emitter(),capture=new Set(),classes=new Set(),component={id:'p',typeId:'pot',...(sparse?{}:{potentiometer:50})},project={components:[component]},history=Array.from({length:count},(_,i)=>`undo-${i}`),future=['redo-0','redo-1'],calls=[];
 doc.body={classList:{add(x){classes.add(x)},remove(x){classes.delete(x)}}};
 win.DTSProjects={isProtected:()=>protectedProject,clean:p=>p};win.DTSStudio={protectedNotice(){calls.push('blocked')}};
 const viewport={setPointerCapture(id){capture.add(id)},hasPointerCapture(id){return capture.has(id)},releasePointerCapture(id){capture.delete(id);win.emit('lostpointercapture',{pointerId:id,target:viewport})}};
 const ctx={window:win,document:doc,els:{viewport},gesture:null,project,history,future,running,byId:{pot:{}},setSelection(){},componentLocalPoint:(c,d,e)=>({x:e.clientX,y:e.clientY}),worldPoint:e=>({x:e.clientX,y:e.clientY}),render(){calls.push('render')},updateProperties(){},scheduleSave(){calls.push('save')}};
 vm.createContext(ctx);vm.runInContext(snapshot+'\n'+between('function captureGestureFields(','function trackGesture(')+'\n'+gesture+'\nfunction begin(e){'+branches[kind]+'}',ctx);
 const owner={dataset:{id:'p'}},node={closest:()=>owner};ctx.begin({pointerId:7,button:0,clientX:0,clientY:0,target:{closest:()=>node},preventDefault(){},stopPropagation(){}});
 return {ctx,win,doc,viewport,component,calls,priorHistory:[...history],priorFuture:[...future],move(){win.emit('pointermove',{pointerId:7,pointerType:'touch',buttons:1,clientX:20,clientY:50})},cancel(){win.emit('pointercancel',{pointerId:7})},commit(){win.emit('pointerup',{pointerId:7,button:0})}};
}
for(const kind of ['slider','knob']){
 test(`${kind}: cancel restores value and pre-existing redo history`,()=>{const f=setup(kind);f.move();assert.notEqual(f.component.potentiometer,50);f.cancel();assert.equal(f.component.potentiometer,50);assert.deepEqual([...f.ctx.history],f.priorHistory);assert.deepEqual([...f.ctx.future],f.priorFuture)});
 test(`${kind}: cancel at 50-entry limit retains oldest undo`,()=>{const f=setup(kind,{count:50});f.move();f.cancel();assert.deepEqual([...f.ctx.history],f.priorHistory);assert.deepEqual([...f.ctx.future],f.priorFuture)});
 test(`${kind}: protected running preview cancel cannot pop an unrelated undo`,()=>{const f=setup(kind,{protectedProject:true,running:true});f.move();assert.notEqual(f.component.potentiometer,50);f.cancel();assert.equal(f.component.potentiometer,50);assert.deepEqual([...f.ctx.history],f.priorHistory);assert.deepEqual([...f.ctx.future],f.priorFuture)});
 test(`${kind}: ordinary release retains value and commits exactly one undo`,()=>{const f=setup(kind);f.move();const value=f.component.potentiometer;assert.notEqual(value,50);f.commit();assert.equal(f.component.potentiometer,value);assert.equal(f.ctx.history.length,3);assert.equal(f.ctx.future.length,0)});
 test(`${kind}: no motion or protected stopped gesture leaves history untouched`,()=>{for(const opt of [{},{protectedProject:true}]){const f=setup(kind,opt);if(opt.protectedProject)f.move();f.cancel();assert.equal(f.component.potentiometer,50);assert.deepEqual([...f.ctx.history],f.priorHistory);assert.deepEqual([...f.ctx.future],f.priorFuture)}});
}

for(const kind of ['slider','knob'])for(const running of [false,true])test(`A14 ${kind}: sparse project rollback running=${running}`,()=>{const f=setup(kind,{count:50,sparse:true,running});f.move();assert.ok(Object.hasOwn(f.component,'potentiometer'));f.cancel();assert.equal(Object.hasOwn(f.component,'potentiometer'),false);assert.deepEqual([...f.ctx.history],f.priorHistory);assert.deepEqual([...f.ctx.future],f.priorFuture);assert.equal(f.ctx.gesture,null)});
