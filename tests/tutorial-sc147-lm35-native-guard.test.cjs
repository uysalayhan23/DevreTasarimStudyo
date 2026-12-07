'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs'),Lines=require('../dist/conductors.js'),Sim=require('../dist/simulation.js'),Arduino=require('../dist/arduino-runtime.js'),Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog(),id='sensor-analog-apps-src-05',lesson=L.byId[id],fresh=()=>structuredClone(lesson.project),part=(p,id)=>p.components.find(c=>c.id===id);
const add=(p,a,ap,b,bp,extra={})=>p.wires.push({id:'negative-'+p.wires.length,from:{c:a,p:ap},to:{c:b,p:bp},role:'SIGNAL',color:'#43a047',size:'1.5',points:[],...extra});
function sample(p,t=25,now=1000){part(p,'s1').arduinoValue=t;const result=Sim.solve(p,defs,{now});for(let j=0;j<15;j++)Arduino.tick(p,defs,{now:now+j*5});return {result,s:part(p,'s1'),u:part(p,'u1'),adc:part(p,'u1')._arduinoRuntime.vars.adc};}
test('SC147 editor rejects AO/A0-to-power or ground shunts including intermediate junctions',()=>{
 for(const [a,ap,b,bp] of [['s1','AO','ps','P'],['u1','A0','ps','M'],['s1','AO','s1','VCC'],['u1','A0','u1','5V']])assert.equal(Lines.check(fresh(),defs,{c:a,p:ap},{c:b,p:bp}).ok,false,`${a}/${ap}>${b}/${bp}`);
 const p=fresh();p.junctions.push({id:'j',x:100,y:100});p.wires.push({id:'j0',from:{c:'s1',p:'AO'},to:{j:'j'},role:'SIGNAL',color:'#43a047'});assert.equal(Lines.check(p,defs,{j:'j'},{c:'ps',p:'P'}).ok,false);
});
test('SC147 saved shunts cannot yield believable ADC51 or valid native output',()=>{
 for(const [a,ap,b,bp] of [['s1','AO','ps','P'],['u1','A0','ps','M'],['s1','AO','s1','VCC']]){const p=fresh();add(p,a,ap,b,bp);const x=sample(p);assert.equal(x.adc,0);assert.equal(x.s._mq07Lm35AnalogV,null);assert.equal(x.u._mq07Lm35AdcValid,false);assert.ok(x.u._mq07Lm35AdcFault);}
});
test('SC147 genuine zero, five disconnects and mechanical/phantom paths are distinguished',()=>{
 const p=fresh(),zero=sample(p,0);assert.equal(zero.adc,0);assert.equal(zero.u._mq07Lm35AdcValid,true);
 for(let j=0;j<5;j++){const q=fresh();q.wires.splice(j,1);const x=sample(q);assert.equal(x.adc,0,'open '+j);assert.equal(x.u._mq07Lm35AdcValid,false,'open '+j);assert.ok(x.u._mq07Lm35AdcFault);}
 for(const extra of [{mechanical:true},{role:'MECHANICAL'}]){const q=fresh();q.wires.splice(4,1);add(q,'s1','AO','u1','A0',extra);const x=sample(q);assert.equal(x.adc,0);assert.equal(x.u._mq07Lm35AdcValid,false);}
 const q=fresh();q.wires.splice(4,1);add(q,'s1','AO','s1','FAKE');add(q,'s1','FAKE','u1','A0');assert.equal(sample(q).adc,0);
});
test('SC147 real SaveAs/parse, temperature sweep, reset and same-now recovery preserve the circuit',()=>{
 const p=Projects.parse(JSON.stringify(Projects.editableCopy(fresh())));assert.notEqual(p.projectId,lesson.project.projectId);assert.equal(Projects.isProtected(p),false);
 for(const [t,adc] of [[0,0],[25,51],[50,102],[100,205],[125,256]]){Arduino.clear(p);const x=sample(p,t);assert.equal(x.adc,adc);assert.equal(x.u._mq07Lm35AdcValid,true);}
 Arduino.clear(p);Sim.clear(p);assert.equal(part(p,'u1')._mq07Lm35AdcValid,undefined);assert.equal(part(p,'s1')._mq07Lm35AnalogV,undefined);
});
const guidance=fs.readFileSync(require('node:path').join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8'),ids=JSON.parse(guidance.match(/const ids=(\[[^\n]+\]);/)[1]);
function overlay(mutate){const data={byId:{...L.byId}};for(const key of ids)data.byId[key]=structuredClone(L.byId[key]);mutate?.(data.byId[id]);vm.runInNewContext(guidance,{window:{DTSTutorialLessons:data}});return data.byId[id];}
test('SC147 final guidance rejects altered source and forged acceptance without changing the original topology',()=>{
 const after=overlay();assert.deepEqual(structuredClone(after.project),fresh());assert.equal(after.practiceGuide.fullyRich,true);assert.equal(after.pedagogyReview.simulationAcceptance,false);
 assert.ok(after.practiceGuide.steps.some(s=>s.includes('s1/AO')&&s.includes('u1/A0')));
 for(const mutate of [l=>l.project.wires[4].to.p='5V',l=>l.steps[4].to.p='5V',l=>l.project.components[0].dcVoltage=24,l=>delete l.project.components[1].mq07Lm35Model,l=>l.project.components[2].arduinoSketch='void loop(){}',l=>l.materials.pop(),l=>l.beginnerSteps.pop(),l=>l.pedagogyReview.mq07Lm35Arduino.physicalCalibrated=true,l=>l.practiceGuide.physicalTestAccepted=true,...['physicalAcceptance','simulationAcceptance','visualAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance','manufacturerCalibrationVerified','physicalSafetyAccepted'].map(k=>l=>l.pedagogyReview[k]=true)])assert.throws(()=>overlay(mutate),/SC147 canonical/);
});
test('SC147 same-now invalidation cannot retain RUN or valid ADC when the sketch is waiting',()=>{
 const p=fresh(),x=sample(p);assert.equal(x.adc,51);assert.equal(x.u._arduinoStatus,'RUN');
 // Last tick is 1070; the sketch delay has not elapsed at the repeated now.
 add(p,'s1','AO','ps','P');Sim.solve(p,defs,{now:1070});Arduino.tick(p,defs,{now:1070});
 assert.equal(part(p,'u1')._mq07Lm35AdcValid,false);assert.equal(part(p,'u1')._arduinoStatus,'HATA');
 p.wires.pop();Sim.solve(p,defs,{now:1070});Arduino.tick(p,defs,{now:1070});
 assert.equal(part(p,'u1')._mq07Lm35AdcValid,true);assert.equal(part(p,'u1')._arduinoStatus,'RUN');
 for(const [t,adc] of [[50,102],[100,205],[25,51]]){part(p,'s1').arduinoValue=t;const r=Sim.solve(p,defs,{now:1070});assert.ok(r.stable);assert.equal(part(p,'s1')._mq07Lm35AnalogV,t*.01);Arduino.tick(p,defs,{now:1070});assert.equal(part(p,'u1')._mq07Lm35AdcValid,true);}
});
test('SC147 additional 3V3 rail is not a valid AO signal; unrelated unconnected parts do not disable guard',()=>{
 const p=fresh();p.components.push({id:'extra',typeId:'resistor',ref:'R9',resistance:1000});
 assert.equal(Lines.check(p,defs,{c:'s1',p:'AO'},{c:'u1',p:'3V3'}).ok,false);
 add(p,'s1','AO','u1','3V3');assert.ok(Lines.synchronize(p,defs).length);const x=sample(p);assert.equal(x.adc,0);assert.equal(x.s._mq07Lm35AnalogV,null);assert.equal(x.u._mq07Lm35AdcValid,false);
});
test('SC147 guide rejects same-length corrupted teaching, false quiz, wrong source flags and forged topic acceptance',()=>{
 const mutations=[l=>l.beginnerSteps[0]='Gerçek donanım onaylandı.',l=>l.summary='Yanlış 24 V kaynak.',l=>l.explanation='A0 her zaman fiziksel doğru ölçüm yapar.',l=>l.safety='Fiziksel kabul PASS',l=>l.quiz.options[0]='25 V',l=>l.materials[1].why='Yanlış sensör',l=>{l.steps[4].why='Şönt 5V güvenlidir';l.project.wires[4].tutorialWhy=l.steps[4].why;},l=>l.practiceGuide.fullyRich=true,l=>l.topicReview.simulationAcceptance=true,l=>l.pedagogyReview.mq07Lm35Arduino.voltageAndGndWiresChecked=false];
 for(const [j,mutate] of mutations.entries())assert.throws(()=>overlay(mutate),/SC147 canonical/,'mutant '+j);
});
test('SC147 real junction-split signal, editable labels, invalid temperatures, and wrong A0 pin are evaluated from current graph',()=>{
 const p=Projects.parse(JSON.stringify(Projects.editableCopy(fresh())));p.components[1].ref='B99';p.junctions.push({id:'jsignal',x:400,y:260});const w=p.wires.pop();p.wires.push({...w,id:'s147a',to:{j:'jsignal'}},{...w,id:'s147b',from:{j:'jsignal'}});
 assert.equal(sample(p).adc,51);for(const t of [NaN,-1,126,'',null,true]){Arduino.clear(p);const x=sample(p,t);assert.equal(x.adc,0);assert.equal(x.u._mq07Lm35AdcValid,false);}
 Arduino.clear(p);p.wires.at(-1).to.p='A1';assert.equal(sample(p).adc,0);assert.equal(part(p,'u1')._mq07Lm35AdcValid,false);
});
