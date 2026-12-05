'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const X=require('../dist/tutorial-labs-transformer-exam-model.js');
const D=require('../dist/tutorial-labs-transformer-diagnostics-model.js');
const ids=['open','polarity','delta','frequency','clock','voltage'];
const answers={open:1,polarity:180,delta:Math.sqrt(300),frequency:9.2,clock:30,voltage:5};
function observe(s){s.inspect();s.start();s.measure();s.stop();}
for(let v=0;v<6;v++)test('rotation '+v+' gives all six tasks and 600 real points',()=>{const s=new X.Exam(v);for(let i=0;i<6;i++){const id=ids[(i+v)%6];observe(s);a.equal(s.submit(id,String(answers[id])).total,80);s.repair();a.deepEqual(s.status().evidence,{});observe(s);a.equal(s.verify().total,100);s.advance();}a.equal(s.report().score,600);a.equal(s.report().tasks.length,6);});
for(const id of ids)test(id+' model evidence matches VISUAL11 exactly',()=>{const s=new X.Exam(ids.indexOf(id));observe(s);const d=new D.Session(id);observe(d);a.deepEqual(s.status().evidence,d.status().evidence);});
test('missing evidence and energy on reject submission without consuming attempt',()=>{const s=new X.Exam(1);a.throws(()=>s.submit('polarity','180'));s.inspect();s.start();s.measure();a.throws(()=>s.submit('polarity','180'));s.stop();a.equal(s.submit('polarity','180').total,80);a.throws(()=>s.submit('polarity','180'));});
test('wrong diagnosis denies repair, even with correct mathematics',()=>{const s=new X.Exam(1);observe(s);a.equal(s.submit('delta','180').total,50);a.throws(()=>s.repair());a.throws(()=>s.verify());});
test('wrong arithmetic with correct diagnosis permits fresh repair but not full score',()=>{const s=new X.Exam(1);observe(s);a.equal(s.submit('polarity','1').total,60);s.repair();observe(s);a.equal(s.verify().total,80);});
test('blocked wiring and parallel scenarios never invent measurements',()=>{for(const v of [0,4,5]){const s=new X.Exam(v);observe(s);const e=s.status().evidence;a.equal(e.test.allowed,false);a.equal(e.measure.wave,null);if(v===0){a.equal(e.measure.primary,null);a.equal(e.measure.secondary,null);}else{a.equal(e.measure.current,null);a.equal(e.measure.power,null);}}});
test('invalid numbers do not consume answer',()=>{const s=new X.Exam(3);observe(s);for(const n of ['', ' ', 'Infinity','0x9','9.2abc','1e1','NaN'])a.throws(()=>s.submit('frequency',n));a.equal(s.submit('frequency','9,2').total,80);});
test('fresh evidence and off state required for verification; old snapshots immutable',()=>{const s=new X.Exam(2);observe(s);s.submit('delta','17.32');const before=s.status();before.evidence.measure.secondary=999;before.score.total=999;s.repair();a.throws(()=>s.verify());s.inspect();s.start();s.measure();a.throws(()=>s.verify());s.stop();a.equal(s.verify().total,100);a.throws(()=>s.verify());a.equal(s.status().score.total,100);});
test('incomplete report denied, skip repair gives 80, no mutation of final result',()=>{const s=new X.Exam(0);a.throws(()=>s.report());a.throws(()=>s.advance());for(const id of ids){observe(s);s.submit(id,String(answers[id]));s.advance();}let r=s.report();a.equal(r.score,480);r.tasks[0].score.total=999;a.equal(s.report().score,480);a.throws(()=>s.advance());});
test('invalid variant and diagnosis rejected',()=>{a.throws(()=>new X.Exam(6));const s=new X.Exam(0);observe(s);a.throws(()=>s.submit('healthy','1'));a.equal(s.submit('open','1').total,80);});
