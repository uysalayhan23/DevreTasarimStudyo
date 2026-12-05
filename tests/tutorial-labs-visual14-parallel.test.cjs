'use strict';
const t=require('node:test'),a=require('node:assert/strict'),A=require('../dist/tutorial-labs-advanced-model.js'),P=require('../dist/tutorial-labs-power-model.js'),C=require('../dist/tutorial-labs-current-model.js');
let V;try{V=require('../dist/tutorial-labs-visual14-parallel-model.js')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;V={}}
const src={volts:400,kva:100,clock:0,r:1,x:4},solve=(l={},b={})=>A.parallel(src,{...src,kva:200,...b},{kva:100,pf:.8,kind:'lag',...l});const near=(x,y)=>a.ok(Math.abs(x-y)<1e-7*Math.max(1,Math.abs(y)),`${x} != ${y}`);
const frame=(s=solve(),phase='a',ms=0,on=true)=>V.parallel(s,on,phase,ms,P,C);
t('off, invalid and blocked have no live readings',()=>{for(const s of [null,solve({}, {clock:1}),solve({}, {volts:410}),solve({kva:1000})])a.equal(frame(s),null);a.equal(frame(solve(),'a',0,false),null)});
t('RMS currents and power exactly match meters',()=>{const s=solve(),m=new P.Analyzer();m.update(s);m.sync(true);const f=frame(s);for(const [k,orig] of [['A','currentA'],['B','currentB'],['load','loadCurrent']]){near(f.branches[k].rms,s[orig]);a.deepEqual(f.branches[k].power,m.read(k,'total'))}});
t('one to two sharing and instantaneous KCL for every phase',()=>{for(const p of ['a','b','c'])for(const ms of [0,2,5,10,19]){const f=frame(solve(),p,ms);near(f.branches.B.rms/f.branches.A.rms,2);near(f.branches.A.instant+f.branches.B.instant,f.branches.load.instant);near(f.residual,0)}});
t('half cycle reverses instantaneous currents, not RMS power',()=>{const x=frame(),y=frame(solve(),'a',10);for(const k of ['A','B','load']){near(x.branches[k].instant,-y.branches[k].instant);a.deepEqual(x.branches[k].power,y.branches[k].power)}});
t('capacitive load negative Q, inductive positive',()=>{a.ok(frame().branches.load.power.q>0);a.ok(frame(solve({kind:'lead'})).branches.load.power.q<0)});
t('zero load is valid zero, no fabricated angle',()=>{const f=frame(solve({kva:0}));a.equal(f.branches.load.rms,0);a.equal(f.branches.load.power.pf,null)});
t('bad sample position or phase rejected',()=>{for(const ms of [-1,21,NaN])a.equal(frame(solve(),'a',ms),null);a.equal(frame(solve(),'x'),null)});
t('contradictory power solution rejected',()=>{const s=solve();s.loadP+=100;a.equal(frame(s),null)});
function zig(){const z=new A.Zigzag();for(let i=0;i<3;i++){const p='ABC',l=p[i]+'1',r=p[(i+1)%3]+'2';z.connect('abc'[i],l+'+');z.connect(l+'-',r+'-');z.connect(r+'+','n')}return z}
t('zigzag off, missing connection and invalid configuration blank',()=>{const z=zig();a.equal(V.zigzag(z.status(),'a',0,true),null);a.equal(V.zigzag(new A.Zigzag().status(),'a',0,true),null);z.start();a.equal(V.zigzag(z.status(),'a',0,false),null)});
t('zigzag uses actual connected two half coils and vector sum',()=>{const z=zig();a.ok(z.start());const s=z.status();for(const p of ['a','b','c']){const f=V.zigzag(s,p,3,true),b=s.branches['abc'.indexOf(p)];a.deepEqual(f.coils,b.coils);near(f.total.rms,s.measuredPhase);near(f.parts[0].instant+f.parts[1].instant,f.total.instant);a.equal('current' in f,false)}});
t('zigzag half cycle reverses voltages',()=>{const z=zig();z.start();const x=V.zigzag(z.status(),'b',0,true),y=V.zigzag(z.status(),'b',10,true);near(x.total.instant,-y.total.instant)});
