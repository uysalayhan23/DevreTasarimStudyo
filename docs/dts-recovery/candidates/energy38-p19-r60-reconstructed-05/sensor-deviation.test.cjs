'use strict';
// Scoped R5 module tests. Pins are a catalog-derived topology fixture, NOT the real global registry.
module.exports=function run(E){
 const results=[],eq=(a,b)=>{if(a!==b)throw Error(JSON.stringify(a)+' != '+JSON.stringify(b))},near=(a,b,t=1e-8)=>{if(!Number.isFinite(a)||Math.abs(a-b)>t)throw Error(a+' != '+b)};
 const test=(name,fn)=>{try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e.message)})}};
 const make=k=>JSON.parse(JSON.stringify(E.catalog['plc-r37r5-'+k]));
 const part=(p,k)=>p.components.find(c=>c.id===k);
 const defs={};for(const p of Object.values(E.catalog)){for(const c of p.components)defs[c.typeId]??={pins:[]};for(const w of p.wires)for(const e of [w.from,w.to]){const pins=defs[part(p,e.c).typeId].pins;if(!pins.some(x=>x.id===e.p))pins.push({id:e.p});}}
 const clear=p=>{E.clear(p);for(const c of p.components){delete c._active;delete c._powered;delete c._voltageValue;delete c._currentValue;}};
 // The production simulator's clearAll is represented by a fixture; R5.solve itself is real.
 const solve=(p,now=0)=>{const r=E.solve(p,defs,{now},clear);eq(r.blocked,false);return p._energy37r5Readout.values;};
 const current='Akım ölçüm sapması (yüzde puan)',voltage='Gerilim ölçüm sapması (yüzde puan)',reference='Ölçüm referansı %';
 test('NEW compare: signed voltage loading deviation, independent current',()=>{const p=make('compare'),v=solve(p);near(v[reference],50);near(v[current],0);near(v[voltage],50*10000/10510-50);});
 test('NEW compare: current compliance and voltage drop independently',()=>{const p=make('compare');part(p,'tx').loopSignalPct=100;part(p,'cable').resistance=950;const v=solve(p);near(v[reference],100);near(v[current],47.91666666666667-100);near(v[voltage],100*10000/10510-100);});
 test('NEW compare: valid zero differs from open',()=>{const p=make('compare');part(p,'tx').loopSignalPct=0;const v=solve(p);near(v[current],0);near(v[voltage],0);const o=solve(make('compareOpen'));eq(o[current],null);eq(o[voltage],null);near(o[reference],50);});
 test('NEW compare: current undervoltage only invalidates current delta',()=>{const p=make('compare');part(p,'supply').loopSupplyV=0;const v=solve(p);eq(v[current],null);near(v[voltage],50*10000/10510-50);});
 test('NEW PID: deviation refers to process, not setpoint',()=>{const p=make('pid');part(p,'cable').resistance=950;let v;for(let t=0;t<=15000;t+=100)v=solve(p,t);near(v[reference],v['Süreç %']);near(v[current],v['AI akım ölçüm %']-v['Süreç %']);if(v[current]>=-20)throw Error('expected negative compliance deviation');eq(Object.hasOwn(v,voltage),false);});
 test('NEW PID: sensor fault produces null deviation, not zero',()=>{const p=make('pid');solve(p,0);p._energy37r5Input.fault=true;const v=solve(p,100);eq(v[current],null);near(v[reference],v['Süreç %']);eq(v['Komut %'],null);near(v['Aktüatör mA'],0);});
 test('NEW PID: healthy sensor deviation remains zero during transient',()=>{const p=make('pid');for(let t=0;t<=1000;t+=100){const v=solve(p,t);near(v[current],0);near(v[reference],v['Süreç %']);}});
 test('BASE voltage divider and current original contract',()=>{const v=solve(make('compare'));near(v['AI akım mA'],12);near(v['AI gerilim V'],5*10000/10510);});
 test('BASE open loop unknown measurement',()=>{const v=solve(make('compareOpen'));eq(v['AI gerilim V'],null);eq(v['AI akım ölçüm %'],null);near(v['AI akım mA'],0);});
 test('BASE PID converges at normal load',()=>{const p=make('pid');let v;for(let t=0;t<=15000;t+=100)v=solve(p,t);near(v['Süreç %'],70,.1);near(v['AI akım ölçüm %'],v['Süreç %']);});
 test('BASE invalid voltage parameter clears scoped state',()=>{const p=make('compare');solve(p);part(p,'vai').voltageInputOhm=0;eq(E.solve(p,defs,{now:100},clear).blocked,true);eq(p._energy37r5Readout,undefined);});
 test('BASE topology deletion rejects',()=>{const p=make('compare');solve(p);p.wires.pop();eq(E.solve(p,defs,{now:100},clear).blocked,true);eq(p._energy37r5Readout,undefined);});
 return results;
};
if(require.main===module){const r=module.exports(require('./candidate/dist/energy37r5-control.js'));console.log(JSON.stringify(r,null,2));if(r.some(x=>!x.pass))process.exitCode=1;}
