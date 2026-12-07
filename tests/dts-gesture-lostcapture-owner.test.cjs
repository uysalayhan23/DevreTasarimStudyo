'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8');
const start=src.indexOf('function trackGesture(e,handlers){'),end=src.indexOf('function beginCanvasPan(e){',start);
assert.ok(start>=0&&end>start,'production gesture function exists');
function fixture(){
 const target=()=>{const m=new Map();return {addEventListener(k,f){if(!m.has(k))m.set(k,new Set());m.get(k).add(f)},removeEventListener(k,f){m.get(k)?.delete(f)},emit(type,fields={}){const ev={type,preventDefault(){},stopImmediatePropagation(){},...fields};for(const f of [...(m.get(type)||[])])f(ev)},count(k){return m.get(k)?.size||0}}};
 const win=target(),doc=target(),classes=new Set(),captures=new Set(),done=[],moves=[];
 doc.body={classList:{add(x){classes.add(x)},remove(x){classes.delete(x)}}};
 const viewport={setPointerCapture(id){captures.add(id)},hasPointerCapture(id){return captures.has(id)},releasePointerCapture(id){captures.delete(id);win.emit('lostpointercapture',{pointerId:id,target:viewport})}};
 const ctx={window:win,document:doc,els:{viewport},gesture:null};
 vm.createContext(ctx);vm.runInContext(src.slice(start,end),ctx);
 ctx.trackGesture({pointerId:7,button:0},{move(ev){moves.push(ev.pointerId)},finish(cancelled){done.push(cancelled)}});
 return {win,doc,classes,captures,done,moves,ctx,viewport};
}
test('unexpected loss of the active viewport capture cancels and releases gesture state exactly once',()=>{
 const f=fixture();f.win.emit('pointermove',{pointerId:7,pointerType:'touch',buttons:1});f.captures.delete(7);
 f.win.emit('lostpointercapture',{pointerId:7,target:f.viewport});assert.deepEqual(f.done,[true]);assert.equal(f.ctx.gesture,null);assert.equal(f.classes.size,0);assert.equal(f.win.count('pointermove'),0);assert.equal(f.win.count('lostpointercapture'),0);
 f.win.emit('pointerup',{pointerId:7,button:0});assert.deepEqual(f.done,[true]);
});
test('foreign capture loss cannot cancel the active viewport gesture',()=>{
 const f=fixture();f.win.emit('lostpointercapture',{pointerId:8,target:f.viewport});f.win.emit('lostpointercapture',{pointerId:7,target:{}});assert.deepEqual(f.done,[]);f.win.emit('pointermove',{pointerId:7,pointerType:'touch',buttons:1});assert.deepEqual(f.moves,[7]);f.win.emit('pointerup',{pointerId:7,button:0});assert.deepEqual(f.done,[false]);
});
test('ordinary pointerup is committed even if capture release emits loss synchronously',()=>{
 const f=fixture();f.win.emit('pointerup',{pointerId:7,button:0});assert.deepEqual(f.done,[false]);assert.equal(f.captures.size,0);assert.equal(f.win.count('lostpointercapture'),0);f.win.emit('lostpointercapture',{pointerId:7,target:f.viewport});assert.deepEqual(f.done,[false]);
});
test('programmatic cancellation still cleans up capture loss listener',()=>{
 const f=fixture();f.ctx.gesture.cancel();assert.deepEqual(f.done,[true]);assert.equal(f.win.count('lostpointercapture'),0);assert.equal(f.captures.size,0);
});
