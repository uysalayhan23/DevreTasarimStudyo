'use strict';
module.exports=function antiWindup(E){
 const results=[],test=(name,fn)=>{try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e.message)})}},near=(a,b,t=1e-9)=>{if(!Number.isFinite(a)||Math.abs(a-b)>t)throw Error(a+' != '+b)},ok=x=>{if(!x)throw Error('assertion failed')};
 const config={supplyV:24,minV:10,cableOhm:50,burdenOhm:250,signalPct:50,mode:'external'},ctrl={target:70,kp:0,ki:1,kd:0,aw:true,tau:1.2,limit:5,load:1000},input={fault:false,relief:false,disturbance:0};
 const at=(prior,now,c=ctrl,i=input)=>E.advance(prior,now,config,c,i);
 test('NEW upper crossing retains feasible partial integral',()=>{const s=at(at(null,0),250);near(s.integral,6.25);near(s.drive,6.25);near(s.actual,.005);});
 test('NEW repeated upper crossings do not stall I-only controller',()=>{let s=at(null,0);for(let t=250;t<=2000;t+=250)s=at(s,t);near(s.integral,6.25);near(s.drive,6.25);ok(s.process>0);});
 test('NEW lower crossing retains feasible partial integral',()=>{const c={...ctrl,target:0,limit:12,load:500};let s=at(null,0,c);s={...s,process:80,drive:5,integral:5,lastMeasured:80};s=at(s,250,c);near(s.integral,0);near(s.command,0);near(s.actual,.004);});
 test('NEW crossing with proportional contribution clips only integral',()=>{const c={...ctrl,kp:.05};const s=at(at(null,0,c),250,c);near(s.raw,s.maxDrive);near(s.integral,s.maxDrive-s.pTerm);});
 test('BASE already saturated proportional term does not accumulate integral',()=>{const c={...ctrl,kp:1.4,limit:12,load:1200};let s=at(null,0,c);for(let t=250;t<=2000;t+=250)s=at(s,t,c);near(s.integral,0);near(s.actual,.01);});
 test('BASE disabled anti-windup keeps full integration',()=>{const c={...ctrl,aw:false};const s=at(at(null,0,c),250,c);near(s.integral,17.5);near(s.actual,.005);});
 test('BASE negative error unwinds upper saturated integral',()=>{const c={...ctrl,target:0};let s=at(null,0,c);s={...s,process:50,drive:6.25,integral:80,lastMeasured:50};const n=at(s,250,c);ok(n.integral<80&&n.integral>6.25);});
 test('BASE duplicate timestamp does not integrate',()=>{const s=at(null,0),n=at(s,0);near(n.integral,s.integral);});
 return results;
};
