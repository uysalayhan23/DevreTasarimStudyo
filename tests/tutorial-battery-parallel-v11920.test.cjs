'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const runtime=require('./helpers/a20-curriculum.cjs').curriculum;

test('Pillerin paralel bağlanması is a functional two-cell guided lesson',async()=>{
 const L=await runtime(),l=L.lessons.find(x=>x.topicId==='dc-circuits'&&x.title.toLocaleLowerCase('tr-TR')==='pillerin paralel bağlanması');
 assert.ok(l);assert.equal(l.id,'dc-circuits-src-04');assert.equal(l.kind,'wiring');assert.equal(l.project.tutorialLesson.phase,'demo');
 const c=Object.fromEntries(l.project.components.map(x=>[x.id,x]));
 assert.equal(c.b1.typeId,'tutorial-battery');assert.equal(c.b1.cellVoltage,1.5);
 assert.equal(c.b2.typeId,'tutorial-battery');assert.equal(c.b2.cellVoltage,1.5);
 assert.equal(c.r1.resistance,100);assert.equal(c.v1.typeId,'unit-ut33d-plus');assert.equal(c.v1.meterPosition,3);
 assert.deepEqual(JSON.parse(JSON.stringify(c['v1-red'].probeTarget)),{c:'b1',p:'+'});assert.deepEqual(JSON.parse(JSON.stringify(c['v1-black'].probeTarget)),{c:'b1',p:'−'});
 assert.equal(l.project.tutorialExplore.type,'battery-parallel');assert.equal(l.project.tutorialExplore.packVoltage,1.5);
 assert.equal(l.project.tutorialExplore.expectedCurrentA,.015);assert.equal(l.project.tutorialExplore.idealEqualCellShareA,.0075);
 assert.equal(l.steps.length,4);assert.equal(l.project.wires.filter(w=>w.probeLead).length,2);
 assert.equal(l.pedagogyReview.version,'v1.19.20-dc-batch-e');
 const native=require('../dist/simulation.js'),defs=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs').catalog(),p=JSON.parse(JSON.stringify(l.project));const r=native.solve(p,defs,{now:1000});assert.ok(r.stable&&!r.blocked&&!r.shortCircuit);const meter=p.components.find(x=>x.id==='v1')._meter;assert.equal(meter.warning,'');assert.ok(Math.abs(meter.value-1.5)<.02);assert.ok(Math.abs(p.components.find(x=>x.id==='r1')._currentValue-.015)<.001);delete p.components.find(x=>x.id==='v1-red').probeTarget;native.solve(p,defs,{now:1100});assert.equal(p.components.find(x=>x.id==='v1')._meter.display,'OL');
});

test('parallel battery wiring uses common positive and negative rails',async()=>{
 const L=await runtime(),l=L.byId['dc-circuits-src-04'],w=l.project.wires.filter(x=>!x.probeLead);
 const pairs=w.map(x=>[x.from.c,x.from.p,x.to.c,x.to.p].join(':'));
 assert.ok(pairs.includes('b1:+:b2:+'));
 assert.ok(pairs.includes('b1:−:b2:−'));
 assert.ok(pairs.includes('b1:+:r1:1'));
 assert.ok(pairs.includes('r1:2:b1:−'));
});

test('parallel rich coach teaches voltage current capacity and measurement',()=>{
 const m=fs.readFileSync(path.join(root,'dist','tutorial-mode.js'),'utf8'),c=fs.readFileSync(path.join(root,'dist','tutorial.css'),'utf8');
 for(const token of ['Paralelde gerilim toplanmaz','1,5 V || 1,5 V = 1,5 V','15 mA','7,5 mA + 7,5 mA','data-battery-parallel-measure="rails"','Paralel devreyi kendin kur','Seri‑paralel bağlanmaya geç'])assert.ok(m.includes(token),token);
 for(const token of ['tutorial-parallel-diagram','tutorial-parallel-equations','tutorial-parallel-compare','tutorial-parallel-measure','tutorial-parallel-real','tutorial-parallel-current'])assert.ok(c.includes(token),token);
 assert.match(m,/tutorial-pedagogy\.js\?v=20261201-sc144-source1/);
});

test('parallel page cache chain is current',()=>{
 const h=fs.readFileSync(path.join(root,'dist','index.html'),'utf8'),b=fs.readFileSync(path.join(root,'dist','tutorial-bootstrap.js'),'utf8');
 assert.match(h,/tutorial\.css\?rev=20261010-measure-batch-d2/);
 assert.match(h,/tutorial-bootstrap\.js\?rev=20261201-sc146-lesson1-a17-pointer1/);
 assert.match(b,/tutorial-mode\.js\?v=20261201-sc146-lesson1/);
});
