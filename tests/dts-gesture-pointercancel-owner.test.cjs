'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8');
const start=src.indexOf('function trackGesture(e,handlers){'),end=src.indexOf('function beginCanvasPan(e){',start);
assert.ok(start>=0&&end>start,'production gesture function exists');
function fixture(){
 const target=()=>{const m=new Map();return {addEventListener(k,f){if(!m.has(k))m.set(k,new Set());m.get(k).add(f)},removeEventListener(k,f){m.get(k)?.delete(f)},emit(type,fields={}){const ev={type,preventDefault(){},stopImmediatePropagation(){},...fields};for(const f of [...(m.get(type)||[])])f(ev)},count(k){return m.get(k)?.size||0}}};
 const win=target(),doc=target(),classes=new Set(),captures=new Set(),done=[],moves=[];
 doc.body={classList:{add(x){classes.add(x)},remove(x){classes.delete(x)}}};
 const ctx={window:win,document:doc,els:{viewport:{setPointerCapture(id){captures.add(id)},hasPointerCapture(id){return captures.has(id)},releasePointerCapture(id){captures.delete(id)}}},gesture:null};
 vm.createContext(ctx);vm.runInContext(src.slice(start,end),ctx);
 ctx.trackGesture({pointerId:7,button:0},{move(ev){moves.push(ev.pointerId)},finish(cancelled){done.push(cancelled)}});
 return {win,doc,classes,captures,done,moves,ctx};
}
test('foreign pointercancel leaves owned drag live and owner can finish normally',()=>{const f=fixture();f.win.emit('pointercancel',{pointerId:8});assert.equal(f.done.length,0);assert.equal(f.captures.has(7),true);assert.ok(f.classes.has('canvas-gesture'));f.win.emit('pointermove',{pointerId:7,pointerType:'touch',buttons:1});assert.deepEqual(f.moves,[7]);f.win.emit('pointerup',{pointerId:7,button:0});assert.deepEqual(f.done,[false]);assert.equal(f.captures.size,0);assert.equal(f.win.count('pointercancel'),0)});
test('own pointercancel cancels once and removes gesture listeners',()=>{const f=fixture();f.win.emit('pointercancel',{pointerId:7});f.win.emit('pointerup',{pointerId:7,button:0});assert.deepEqual(f.done,[true]);assert.equal(f.ctx.gesture,null);assert.equal(f.captures.size,0);assert.equal(f.classes.size,0);assert.equal(f.win.count('pointermove'),0)});
test('window blur cancels regardless of pointer ID',()=>{const f=fixture();f.win.emit('blur');assert.deepEqual(f.done,[true]);assert.equal(f.ctx.gesture,null)});
test('Escape cancels, and unrelated pointerup/move are ignored',()=>{const f=fixture();f.win.emit('pointerup',{pointerId:8,button:0});f.win.emit('pointermove',{pointerId:8,pointerType:'touch',buttons:1});assert.deepEqual(f.done,[]);assert.deepEqual(f.moves,[]);f.doc.emit('keydown',{key:'Escape'});assert.deepEqual(f.done,[true]);assert.equal(f.doc.count('keydown'),0)});
test('programmatic cancel remains available for project and workspace lifecycle',()=>{const f=fixture();f.ctx.gesture.cancel();assert.deepEqual(f.done,[true]);assert.equal(f.ctx.gesture,null)});
