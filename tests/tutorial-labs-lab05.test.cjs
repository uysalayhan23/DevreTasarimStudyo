'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),L=require('../dist/tutorial-labs.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
test('LAB05: balanced three phase winding currents sum to zero and field vector magnitude is constant',()=>{const r=L.calcMotor();for(let a=0;a<360;a+=7){const p=L.motorPhaseFrame(r,a);near(p.u+p.v+p.w,0);near(Math.hypot(p.x,p.y),1);}});
test('LAB05: swapping V and W reverses electrical field direction',()=>{const r=L.calcMotor({poles:4});const a=L.motorPhaseFrame(r,45),b=L.motorPhaseFrame({...r,direction:'ccw'},-45);near(a.u,b.u);near(a.v,b.w);near(a.w,b.v);near(a.x,b.x);near(a.y,-b.y);assert.equal(a.sequence,'UVW');assert.equal(b.sequence,'UWV');});
test('LAB05: mechanical and electrical angles respect pole pairs',()=>{const a=L.motorPhaseFrame(L.calcMotor({poles:4}),45),b=L.motorPhaseFrame(L.calcMotor({poles:2}),90);near(a.theta,b.theta);near(a.u,b.u);near(a.v,b.v);});
test('LAB05: zero supply has zero normalized phase currents and DC has no three phase view',()=>{const p=L.motorPhaseFrame(L.calcMotor({voltage:0}),45);for(const k of ['u','v','w','x','y'])assert.equal(p[k],0);assert.equal(L.motorPhaseFrame(L.calcMotor({type:'dc'}),45),null);});
test('LAB05: plot shares samples with current field and changes phase order',()=>{const r=L.calcMotor({poles:4}),a=L.motorPhasePlot(r),b=L.motorPhasePlot({...r,direction:'ccw'});assert.equal(a.u,b.u);assert.equal(a.v,b.w);assert.equal(a.w,b.v);assert.notEqual(a.v,a.w);});
