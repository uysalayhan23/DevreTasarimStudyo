'use strict';
module.exports=function actuatorStatus(E){
 const out=[],test=(name,fn)=>{try{fn();out.push({name,pass:true})}catch(e){out.push({name,pass:false,error:String(e.message)})}},eq=(a,b)=>{if(a!==b)throw Error(JSON.stringify(a)+' != '+JSON.stringify(b))},near=(a,b)=>{if(!Number.isFinite(a)||Math.abs(a-b)>1e-9)throw Error(a+' != '+b)};
 const config={supplyV:24,minV:10,cableOhm:50,burdenOhm:250,signalPct:50,mode:'external'},ctrl={target:0,kp:1,ki:0,kd:0,aw:true,tau:1.2,limit:12,load:500},input={fault:false,relief:false,disturbance:0};
 const at=(c,i=input)=>E.advance(null,0,config,c,i);
 test('NEW live zero is valid 4mA',()=>{const s=at(ctrl);eq(s.actuatorStatus,'live-zero');eq(s.actuatorPct,0);near(s.actual,.004);});
 test('NEW sub-live-zero is not a valid zero reading',()=>{const s=at({...ctrl,limit:1,load:2000});eq(s.actuatorStatus,'underrange');eq(s.actuatorPct,null);near(s.actual,.0005);near(s.drive,0);});
 test('NEW intentional sensor cut is distinct from underrange',()=>{const s=at({...ctrl,limit:1,load:2000},{...input,fault:true});eq(s.actuatorStatus,'inhibited');eq(s.actuatorPct,null);near(s.actual,0);});
 test('NEW compliance limited valid current is distinguished',()=>{const s=at({...ctrl,target:100,limit:5,load:1000});eq(s.actuatorStatus,'limited');near(s.actuatorPct,6.25);near(s.actual,.005);});
 test('NEW normal nonzero current valid',()=>{const s=at({...ctrl,target:50});eq(s.actuatorStatus,'valid');near(s.actuatorPct,50);near(s.actual,.012);});
 test('BASE valid zero and underrange both preserve bounded process drive',()=>{near(at(ctrl).drive,0);near(at({...ctrl,limit:1,load:2000}).drive,0);});
 test('BASE relief changes actual current without altering control request',()=>{const c={...ctrl,target:100,limit:5,load:2000},a=at(c),b=at(c,{...input,relief:true});near(a.requested,b.requested);near(a.actual,.0025);near(b.actual,.01);});
 return out;
};
