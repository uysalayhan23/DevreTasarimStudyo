'use strict';
// Independently authored A9 behavioral coverage; not the missing original Tur44 test.
const {test}=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../dist/app.js'),'utf8');
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j)}
const cases=[
 ['dht-temperature','dht','potSlider',{arduinoValue:25},['arduinoValue'],{dhtControl:'temperature'}],
 ['dht-humidity','dht','potSlider',{arduinoHumidity:50},['arduinoHumidity'],{dhtControl:'humidity'}],
 ['soil','soilProbe','ldrCover',{soilProbeDepth:10,arduinoValue:220},['soilProbeDepth','arduinoValue'],{}],
 ['ldr','ldrCover','piezoTap',{ldrCover:10,arduinoValue:822},['ldrCover','arduinoValue'],{}],
 ['reed','reedMagnet','encoderJog',{reedMagnet:5,state:false},['reedMagnet','state'],{}],
 ['encoder','encoder','joystick',{encoderAngle:0,encoderPosition:0,_encoderCLK:0,_encoderDT:0},['encoderAngle','encoderPosition','_encoderCLK','_encoderDT'],{}],
 ['joystick','joystick','sensorHandle',{arduinoX:512,arduinoY:512},['arduinoX','arduinoY'],{}],
 ['analog','analogHandle','sensorTarget',{analogPosition:50},['analogPosition'],{analogHandle:'s'}]
];
function emitter(){const m=new Map();return {addEventListener(k,f){if(!m.has(k))m.set(k,new Set());m.get(k).add(f)},removeEventListener(k,f){m.get(k)?.delete(f)},emit(type,v={}){for(const f of [...(m.get(type)||[])])f({type,preventDefault(){},stopImmediatePropagation(){},...v})},count(){return [...m.values()].reduce((n,s)=>n+s.size,0)}}}
function setup(spec,{count=50,protectedProject=false,running=false,sparse=false}={}){
 const [name,start,end,initial,fields,dataset]=spec;const win=emitter(),doc=emitter(),classes=new Set(),capture=new Set(),calls=[];doc.body={classList:{add(x){classes.add(x)},remove(x){classes.delete(x)}}};
 const c={id:'s',typeId:'sensor-level-analog',...(sparse?{}:initial)},project={components:[c]},before=structuredClone(c),history=Array.from({length:count},(_,i)=>`undo-${i}`),future=['redo-a','redo-b'];
 win.DTSProjects={isProtected:()=>protectedProject,clean:p=>p};win.DTSStudio={protectedNotice(){calls.push('blocked')}};win.DTSHistoryUI={sync(){}};
 const viewport={setPointerCapture(id){capture.add(id)},hasPointerCapture(id){return capture.has(id)},releasePointerCapture(id){capture.delete(id);win.emit('lostpointercapture',{pointerId:id,target:viewport})}};
 const ctx={window:win,document:doc,els:{viewport},gesture:null,project,history,future,running,byId:{'sensor-level-analog':{arduinoDefault:220}},appearance:'symbol',setSelection(){},componentLocalPoint:(c,d,e)=>({x:e.clientX,y:e.clientY}),worldPoint:e=>({x:e.clientX,y:e.clientY}),render(){calls.push('render')},updateProperties(){},scheduleSave(){calls.push('save')}};
 const code=cut('function snapshot(runtime=false){','\n')+'\n'+(src.includes('function captureGestureFields(')?cut('function captureGestureFields(','function trackGesture('):'')+cut('function trackGesture(e,handlers){','function beginCanvasPan(e){')+'\nfunction begin(e){'+cut('const '+start+'=e.target.closest','const '+end+'=e.target.closest')+'}';
 vm.createContext(ctx);vm.runInContext(code,ctx);const owner={dataset:{id:'s'}},node={dataset,closest:s=>s==='.component'?owner:null};ctx.begin({pointerId:7,button:0,clientX:50,clientY:50,target:{closest:()=>node},preventDefault(){},stopPropagation(){}});
 return {c,ctx,win,doc,before,history:[...history],future:[...future],capture,classes,calls,fields,move(){win.emit('pointermove',{pointerId:7,pointerType:'touch',buttons:1,clientX:90,clientY:20})},cancel(id=7){win.emit('pointercancel',{pointerId:id})},lost(id=7,target=viewport){win.emit('lostpointercapture',{pointerId:id,target})},commit(){win.emit('pointerup',{pointerId:7,button:0})},escape(){doc.emit('keydown',{key:'Escape'})},blur(){win.emit('blur')}};
}
function finished(f){assert.equal(f.ctx.gesture,null);assert.equal(f.win.count(),0);assert.equal(f.doc.count(),0);assert.equal(f.capture.size,0);assert.equal(f.classes.size,0)}
function stacks(f){assert.deepEqual([...f.ctx.history],f.history);assert.deepEqual([...f.ctx.future],f.future)}
function restored(f){assert.deepEqual(f.c,f.before);stacks(f);finished(f)}
function moved(f){f.move();assert.notDeepEqual(f.c,f.before)}
for(const spec of cases){const name=spec[0];
 test(`${name}: ordinary cancel restores sensor and both stacks at cap 50`,()=>{const f=setup(spec);moved(f);f.cancel();restored(f)});
 test(`${name}: exact rollback preserves absent properties on old projects`,()=>{const f=setup(spec,{sparse:true});moved(f);f.cancel();restored(f)});
 test(`${name}: own capture loss, foreign event ignored`,()=>{const f=setup(spec);moved(f);const v=structuredClone(f.c);f.cancel(8);f.lost(8);f.lost(7,{});assert.deepEqual(f.c,v);assert.notEqual(f.ctx.gesture,null);f.lost();restored(f)});
 test(`${name}: Escape and blur rollback`,()=>{for(const end of ['escape','blur']){const f=setup(spec,{count:2});moved(f);f[end]();restored(f)}});
 test(`${name}: stopped protected project refuses movement`,()=>{const f=setup(spec,{protectedProject:true});f.move();f.commit();restored(f);assert.ok(f.calls.includes('blocked'))});
 test(`${name}: running protected preview cancel preserves project and stacks`,()=>{const f=setup(spec,{protectedProject:true,running:true});moved(f);f.cancel();restored(f)});
 test(`${name}: running protected preview commits no undo`,()=>{const f=setup(spec,{protectedProject:true,running:true});moved(f);const v=structuredClone(f.c);f.commit();assert.deepEqual(f.c,v);stacks(f);finished(f)});
 test(`${name}: ordinary commit retains moved value and one capped undo`,()=>{const f=setup(spec);moved(f);const v=structuredClone(f.c);f.commit();assert.deepEqual(f.c,v);assert.equal(f.ctx.history.length,50);assert.deepEqual([...f.ctx.history].slice(0,49),f.history.slice(1));assert.deepEqual(JSON.parse(f.ctx.history[49]),{components:[f.before]});assert.equal(f.ctx.future.length,0);finished(f)});
 test(`${name}: no movement leaves both stacks unchanged`,()=>{const f=setup(spec);f.commit();restored(f)});
}
