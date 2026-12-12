'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {calculate,readMetrics}=vm.runInNewContext(fs.readFileSync(__dirname+'/energy-flow.js','utf8')+'\nk4EnergyFlow()');
const html=fs.readFileSync(process.argv[2]||__dirname+'/index.html','utf8'),start=html.indexOf('const pages={')+'const pages='.length;
let depth=0,inString=false,escape=false,stop=start;
for(let i=start;i<html.length;i++){const c=html[i];if(inString){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')inString=false;}else if(c==='"')inString=true;else if(c==='{')depth++;else if(c==='}'&&!--depth){stop=i+1;break;}}
const pages=JSON.parse(html.slice(start,stop));const ctx={window:{}};vm.createContext(ctx);const scripts=[...pages.motor.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];for(const m of scripts.slice(0,3))vm.runInContext(m[1],ctx);const {DTSDynamicMotor:M,DTSLabVisual15Comparison:C}=ctx.window;
let motor=0,trafo=0,negative=0;
for(const f of [25,50,60])for(const p of [2,4,6,8])for(const load of [0,20,100])for(const pair of C.motorPair({...M.defaults,frequency:f,poles:p},load,10)){const r=calculate('motor',pair.trial);assert.ok(r&&r.balanced,JSON.stringify(r?.checks));assert.ok(r.stages.every(s=>s.percent>=0&&s.percent<=100));motor++;}
const a={volts:400,clock:0,kva:100,r:2,x:4},b={...a,kva:200,r:1.5,x:3};for(const pf of [.6,.8,1])for(const kind of ['lag','lead'])for(let pct=0;pct<=100;pct+=5){const r=calculate('trafo',C.transformerPair(a,b,{kva:60,pf,kind},pct).trial);assert.ok(r&&r.balanced);trafo++;}
const node=(metric,trial)=>({dataset:{metric,trial}});assert.equal(readMetrics([node('P','0'),node('angle','')]).P,0);negative++;assert.equal(readMetrics([node('P','oops')]),null);negative++;assert.equal(readMetrics([node('P','1'),node('P','2')]),null);negative++;assert.equal(calculate('motor',{}),null);negative++;assert.equal(calculate('trafo',{sourceP:10,lossA:1,lossB:1,loss:2,P:9}).balanced,false);negative++;assert.throws(()=>calculate('other',{}));negative++;
const synthetic=calculate('motor',{P:100,statorCopper:10,coreLoss:10,airGap:80,rotorCopper:20,conversion:60,loadPower:70,frictionPower:5,accelerationPower:-15});assert.ok(synthetic.balanced&&synthetic.stages.at(-1).value===-15);negative++;
console.log(JSON.stringify({motor_actual_solver:motor,trafo_actual_solver:trafo,edge_cases:negative,all:'PASS',browser:'NOT_RUN'},null,2));
