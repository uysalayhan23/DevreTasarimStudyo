'use strict';
module.exports=function recoveryTiming(E){
 const out=[],test=(name,fn)=>{try{fn();out.push({name,pass:true})}catch(e){out.push({name,pass:false,error:e.message})}},eq=(a,b)=>{if(a!==b)throw Error(a+' != '+b)},near=(a,b)=>{if(!Number.isFinite(a)||Math.abs(a-b)>1e-10)throw Error(a+' != '+b)};
 const config={supplyV:24,minV:10,cableOhm:50,burdenOhm:250,signalPct:50,mode:'external'},ctrl={target:70,kp:1.4,ki:.8,kd:.12,aw:true,tau:1.2,limit:12,load:500};
 const input={fault:false,relief:false,disturbance:0},step=(s,t,fault=false)=>E.advance(s,t,config,ctrl,{...input,fault}),begin=(start=0)=>step(step(null,start,true),start+100),at=(s,ms)=>step(s,s.now+ms);
 function cadence(ms){let s=begin(),remaining=500;while(remaining){const d=Math.min(remaining,ms);s=at(s,d);remaining-=d;if(remaining){eq(s.latched,true);eq(s.actual,0);}}eq(s.latched,false);near(s.validFor,.5);near(s.actual,.004);return s;}
 for(const ms of [36,40,50,87,145,146])test('NEW exact 500ms recovery cadence '+ms,()=>cadence(ms));
 test('BASE 499ms stays latched; 500ms releases',()=>{let s=begin();s=at(s,249);s=at(s,250);eq(s.latched,true);near(s.validFor,.499);eq(s.actual,0);s=at(s,1);eq(s.latched,false);near(s.validFor,.5);});
 test('BASE duplicated timestamp earns no time',()=>{let s=begin();for(let i=0;i<20;i++)s=at(s,0);eq(s.latched,true);near(s.validFor,0);eq(s.actual,0);});
 test('BASE large wall time gap only earns capped simulation time',()=>{let s=begin();s=at(s,10000);eq(s.latched,true);near(s.validFor,.25);s=at(s,10000);eq(s.latched,false);near(s.validFor,.5);});
 test('BASE interrupted validation resets and first restored sample earns zero',()=>{let s=begin();s=at(s,250);s=step(s,s.now+100,true);eq(s.latched,true);near(s.validFor,0);s=at(s,250);near(s.validFor,0);eq(s.actual,0);s=at(s,250);eq(s.latched,true);s=at(s,250);eq(s.latched,false);});
 test('BASE 100ms recovery cadence',()=>cadence(100));
 return out;
};
