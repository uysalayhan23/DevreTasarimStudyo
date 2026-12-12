'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'principles.js'),'utf8');
const model=vm.runInNewContext(src+'\nk4Principles();');let cases=0;
const near=(a,b)=>assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),`${a} != ${b}`);
for(const f of [25,50,60])for(const p of [2,4,6,8])for(const s of [0,.05,.5,1]){
 const c={f,p,s};const a=model.motor(c,0),b=model.motor(c,1);near(b.n,120*f/p);near(b.rotor,b.n*(1-s));near(b.slipHz,f*s);near(a.fieldAngle,0);near(b.fieldAngle,2*Math.PI/(p/2));near(b.rotorAngle,b.fieldAngle*(1-s));near(b.fieldAngle-b.rotorAngle,b.fieldAngle*s);cases++;
}
let negative=0;for(const c of [{f:0,p:4,s:0},{f:50,p:3,s:0},{f:50,p:4,s:-.1},{f:50,p:4,s:1.1},{f:NaN,p:4,s:.1}]){assert.throws(()=>model.motor(c,1));negative++;}assert.throws(()=>model.motor({f:50,p:4,s:.1},-1));negative++;
for(const f of [25,50,60])for(const n2 of [200,1000,2000])for(const t of [0,.125,.25,.5,.75,1]){
 const c={f,v:230,n1:1000,n2},r=model.trafo(c,t);near(r.peak,Math.SQRT2*230/(2*Math.PI*f*1000));near(r.u,Math.SQRT2*230*Math.sin(2*Math.PI*t));near(r.e,-r.u);near(r.u2,r.u*n2/1000);near(r.rms2,230*n2/1000);
 const dt=1e-5,mid=t+1,deriv=(model.trafo(c,mid+dt).phi-model.trafo(c,mid-dt).phi)/(2*dt)*f;near(r.u,1000*deriv); // Faraday relationship with physical time
 cases++;
}
for(const c of [{f:0,v:230,n1:1000,n2:200},{f:50,v:0,n1:1000,n2:200},{f:50,v:230,n1:0,n2:200},{f:50,v:230,n1:1000,n2:2.5},{f:50,v:Infinity,n1:1000,n2:200}]){assert.throws(()=>model.trafo(c,0));negative++;}
console.log(JSON.stringify({numerical_cases:cases,negative_cases:negative,status:'PASS',native_browser:'NOT_RUN'},null,2));
