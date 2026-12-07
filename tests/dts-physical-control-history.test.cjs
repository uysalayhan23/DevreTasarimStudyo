'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8'),Encoder=require('../dist/incremental-encoder.js');
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j)}
const code=[cut('function snapshot(runtime=false){','\n'),cut('function captureGestureFields(','function trackGesture('),cut('function trackGesture(e,handlers){','function beginCanvasPan(e){')].join('\n');
function setup(kind,{count=50,protectedProject=false,running=false,sparse=false}={}){
 const emitter=()=>{const m=new Map();return {addEventListener(k,f){if(!m.has(k))m.set(k,new Set());m.get(k).add(f)},removeEventListener(k,f){m.get(k)?.delete(f)},emit(type,p={}){for(const f of [...(m.get(type)||[])])f({type,preventDefault(){},stopImmediatePropagation(){},...p})}}};
 const win=emitter(),doc=emitter(),timers=new Map();let ti=0;const c={id:'c',typeId:kind,encoderMechanicalAngle:0,encoderRPM:0,encoderAuto:true,temperature:25,loadWeight:100},d={incrementalEncoder38mm:true,encoderPPR:100,loadCapacity:1000};Encoder.state(c,d,10,false);if(sparse)delete c[kind==='temperature'?'temperature':'loadWeight'];
 const project={components:[c],wires:[]},history=Array.from({length:count},(_,i)=>'undo-'+i),future=['redo-0','redo-1'],before={...c},oldHistory=[...history],oldFuture=[...future];
 win.DTSProjects={isProtected:()=>protectedProject,clean:p=>p};win.DTSStudio={protectedNotice(){}};win.DTSIncrementalEncoder=Encoder;win.DTSThermal={range:()=>[-20,100]};doc.body={classList:{add(){},remove(){}}};const viewport={setPointerCapture(){},hasPointerCapture(){return false},releasePointerCapture(){}};
 const ctx={window:win,document:doc,els:{viewport},gesture:null,project,history,future,running,byId:{[kind]:d},performance:{now:()=>10},setSelection(){},worldPoint:e=>({x:e.clientX,y:e.clientY}),componentLocalPoint:(c,d,e)=>({x:e.clientX,y:e.clientY}),render(){},updateProperties(){},scheduleSave(){},toast(){},setTimeout:f=>{timers.set(++ti,f);return ti},clearTimeout:id=>timers.delete(id)};
 const branch=kind==='shaft'?cut("const industrialEncoder=e.target.closest('[data-industrial-encoder-shaft]');","const encoder=e.target.closest('[data-encoder-knob]');"):cut("const sensorHandle=e.target.closest('[data-temperature-handle],[data-load-handle]');","const pot=e.target.closest('[data-pot-knob]');");
 vm.createContext(ctx);vm.runInContext(code+'\nfunction begin(e){'+branch+'}',ctx);const owner={dataset:{id:'c'}},node={dataset:{temperatureHandle:'c',loadHandle:'c'},hasAttribute:k=>kind==='temperature'&&k==='data-temperature-handle',closest:()=>owner};
 ctx.begin({pointerId:7,button:0,clientX:105,clientY:31,target:{closest:()=>node},preventDefault(){},stopPropagation(){}});
 return {ctx,c,before,oldHistory,oldFuture,timers,move(){win.emit('pointermove',{pointerId:7,pointerType:'touch',buttons:1,clientX:92,clientY:61})},cancel(id=7){win.emit('pointercancel',{pointerId:id})},commit(){win.emit('pointerup',{pointerId:7,button:0})},lost(){win.emit('lostpointercapture',{pointerId:7,target:viewport})}};
}
function restored(f){assert.deepEqual(f.c,f.before);assert.deepEqual([...f.ctx.history],f.oldHistory);assert.deepEqual([...f.ctx.future],f.oldFuture);assert.equal(f.ctx.gesture,null);assert.equal(f.timers.size,0)}
for(const kind of ['shaft','temperature','load']){
 test(`${kind}: cancel full undo and redo`,()=>{const f=setup(kind);f.move();assert.notDeepEqual(f.c,f.before);f.cancel();restored(f)});
 test(`${kind}: protected running cancellation`,()=>{const f=setup(kind,{protectedProject:true,running:true});f.move();assert.notDeepEqual(f.c,f.before);f.cancel();restored(f)});
 test(`${kind}: normal commit at capacity`,()=>{const f=setup(kind);f.move();const moved={...f.c};assert.notDeepEqual(moved,f.before);f.commit();assert.deepEqual(f.c,moved);assert.deepEqual([...f.ctx.history].slice(0,49),f.oldHistory.slice(1));assert.equal(f.ctx.history.length,50);assert.equal(f.ctx.future.length,0);assert.equal(f.timers.size,0)});
 test(`${kind}: foreign cancel then own capture loss`,()=>{const f=setup(kind);f.move();const moved={...f.c};f.cancel(8);assert.deepEqual(f.c,moved);assert.notEqual(f.ctx.gesture,null);f.lost();restored(f)});
 test(`${kind}: protected stopped rejection`,()=>{const f=setup(kind,{protectedProject:true});f.move();f.cancel();restored(f)});
}

for(const kind of ['temperature','load'])for(const running of [false,true])test(`A14 ${kind}: sparse property rollback running=${running}`,()=>{const f=setup(kind,{count:50,sparse:true,running});f.move();assert.notDeepEqual(f.c,f.before);f.cancel();restored(f)});
test('A14 load: initial press and hold timer cancel restores absent property',()=>{const f=setup('load',{sparse:true});assert.ok(Object.hasOwn(f.c,'loadWeight'));assert.equal(f.timers.size,1);f.cancel();restored(f)});
