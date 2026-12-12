'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {vector,parallel,read}=vm.runInNewContext(fs.readFileSync(__dirname+'/phasor-guide.js','utf8')+'\nk4PhasorGuide()');
const html=fs.readFileSync(process.argv[2]||__dirname+'/index.html','utf8'),start=html.indexOf('const pages={')+'const pages='.length;
let depth=0,inString=false,escape=false,stop=start;
for(let i=start;i<html.length;i++){const c=html[i];if(inString){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')inString=false;}else if(c==='"')inString=true;else if(c==='{')depth++;else if(c==='}'&&!--depth){stop=i+1;break;}}
const pages=JSON.parse(html.slice(start,stop)),ctx={window:{}};vm.createContext(ctx);for(const m of [...pages.motor.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].slice(0,3))vm.runInContext(m[1],ctx);
const {DTSDynamicMotor:M,DTSLabVisual15Comparison:C}=ctx.window;let motor=0,trafo=0,guard=0;
for(const f of [25,50,60])for(const p of [2,4,6,8])for(const pair of C.motorPair({...M.defaults,frequency:f,poles:p},20,10))for(const k of ['supply','R1','X1','node','R2','X2','statorI','rotorI','coreI','magnetizingI','excitationI']){const q=k.endsWith('I')?C.motorCurrentProbe(pair.trial,k):C.motorVoltageProbe(pair.trial,k),v=vector(q.magnitude,q.angle);if(q.open||q.magnitude===null)assert.equal(v,null);else{assert.ok(v);assert.ok(Math.abs(Math.hypot(v.x,v.y)-q.magnitude)<=1e-8);assert.equal(v.a,q.angle);}motor++;}
const a={volts:400,clock:0,kva:100,r:2,x:4},b={...a,kva:200,r:1.5,x:3};for(const pf of [.6,.8,1])for(const kind of ['lag','lead'])for(let pct=0;pct<=100;pct+=5){const r=parallel(C.transformerPair(a,b,{kva:60,pf,kind},pct).trial);assert.ok(r&&r.balanced);trafo++;}
for(const [m,a] of [[null,0],[-1,0],[1,null],[1,181],[1,NaN]]){assert.equal(vector(m,a),null);guard++;}assert.equal(vector(0,null).a,null);guard++;assert.equal(read(''),null);guard++;assert.equal(read('0'),0);guard++;assert.equal(parallel({bus:0,currentA:0,currentB:0,current:0}),null);guard++;assert.equal(parallel({bus:400,currentA:1,currentB:1,current:2,angleA:0,angleB:90,angleLoad:0}).balanced,false);guard++;
console.log(JSON.stringify({motor_probe_vectors:motor,transformer_solver_vectors:trafo,guards:guard,browser:'NOT_RUN'},null,2));
