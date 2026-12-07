'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const Sim=require('../dist/simulation.js'),V=require('../dist/rlc-visual-model.js'),W=require('../dist/measurement-widgets.js');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../dist/library.js'),'utf8'),ctx);const by=Object.fromEntries(ctx.window.COMPONENT_LIBRARY.map(d=>[d.id,d]));
const w=(id,a,p,b,q)=>({id,from:{c:a,p},to:{c:b,p:q}}),near=(a,b,t=1e-6)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<t,`${a} != ${b}`),hz=50,omega=2*Math.PI*hz,R=100,C=30e-6,L=.3,U=24;
function make(parallel=false){const components=[{id:'g',typeId:'supply-1p',phaseVoltages:{L:U}},{id:'r',typeId:'resistor',resistance:R},{id:'c',typeId:'capacitor',capacitance:C},{id:'l',typeId:'reactor',inductance:L}];return {components,junctions:[],wires:parallel?['r','c','l'].flatMap(k=>[w('in'+k,'g','L',k,'1'),w('out'+k,k,'2','g','N')]):[w('w0','g','L','r','1'),w('w1','r','2','c','1'),w('w2','c','2','l','1'),w('w3','l','2','g','N')]}}
function solve(p){const r=Sim.solve(p,by,{now:0,visualRlc:true});assert.ok(r.stable&&!r.shortCircuit&&!r.blocked);assert.ok(r.visualRlc);return r.visualRlc}

test('gauge angle clamps into arc',()=>{
 near(W.gaugeAngle(24,0,48),0,1e-9); near(W.gaugeAngle(-1,0,48),-130,1e-9); near(W.gaugeAngle(96,0,48),130,1e-9);
});

test('phase stats reflect exact solver power triangle',()=>{
 const m=solve(make()); const s=W.phaseStats(m); const x=omega*L-1/(omega*C), den=R*R+x*x;
 near(s.vrms,U); near(s.irms,Math.hypot(U*R/den,-U*x/den)); near(s.P,U*U*R/den); near(s.Q,U*U*x/den); near(s.S,Math.hypot(s.P,s.Q)); near(s.pf,s.P/s.S);
});

test('scope data reports waveform stats for CH1 voltage and CH2 current',()=>{
 const m=solve(make()); const d=W.scopeData(m,{points:361,cycles:1,width:520,height:250});
 near(d.statsU.rms,U,0.05); near(d.statsU.vpp,U*Math.SQRT2*2,0.1); near(d.statsI.rms,W.phaseStats(m).irms,5e-4); assert.ok(d.traceU.startsWith('M')); assert.ok(d.traceI.startsWith('M'));
});

test('parallel circuit current waveform captures reactive branch cancellation',()=>{
 const m=solve(make(true)); const d=W.scopeData(m,{points:361,cycles:1});
 near(d.statsI.rms,Math.hypot(U/R,U*(omega*C-1/(omega*L))),5e-4); assert.ok(d.statsI.vpp>0); assert.ok(d.i.some(x=>x.value<0)&&d.i.some(x=>x.value>0));
});

test('open circuit keeps CH1 live and CH2 zero',()=>{
 const p=make(); p.wires.shift(); const m=solve(p); const d=W.scopeData(m,{points:181,cycles:1});
 near(W.phaseStats(m).vrms,U,1e-7); near(W.phaseStats(m).irms,0,1e-9); near(d.statsI.vpp,0,1e-9); assert.equal(W.phaseStats(m).pf,null);
});

test('waveform samples agree with direct instantaneous evaluation',()=>{
 const m=solve(make()); const d=W.scopeData(m,{points:5,cycles:1});
 for(const p of d.u) near(p.value,V.instant(m.voltage,p.theta),1e-9);
 for(const p of d.i) near(p.value,V.instant(m.input,p.theta),1e-9);
});
