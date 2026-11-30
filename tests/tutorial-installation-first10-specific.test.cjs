'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
test('SC112-121: ten unique installation lessons retain source circuits',()=>{
 const L=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs').curriculum();
 const ids=Array.from({length:10},(_,i)=>'installation-systems-src-'+String(i+1).padStart(2,'0'));
 const before=new Map(ids.map(id=>[id,JSON.stringify({project:L.byId[id]?.project,steps:L.byId[id]?.steps,beginnerSteps:L.byId[id]?.beginnerSteps,quiz:L.byId[id]?.quiz,explanation:L.byId[id]?.explanation})]));
 vm.runInNewContext(read('tutorial-installation-first10-specific.js'),{window:{DTSTutorialLessons:L}});
 const questions=new Set();
 for(const id of ids){
  const l=L.byId[id];assert.ok(l,id);
  const prior=JSON.parse(before.get(id));
  if(id===ids[6]){
   prior.project.components[0].ref='G1';
   prior.project.components[2].ref='H1';
   prior.project.components[3].ref='X1';
  }
  assert.equal(JSON.stringify({project:l.project,steps:l.steps}),JSON.stringify({project:prior.project,steps:prior.steps}),'canonical changes '+id);
  assert.equal(l.beginnerSteps.length,id===ids[3]?7:id===ids[5]?6:id===ids[6]?4:ids.slice(0,3).includes(id)||id===ids[4]||id===ids[7]||id===ids[8]||id===ids[9]?5:3);assert.equal(l.quiz.options.length,3);assert.equal(l.quiz.answer,0);
  assert.ok(!questions.has(l.quiz.question));questions.add(l.quiz.question);
  if(id===ids[0]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(JSON.stringify(l.quiz),JSON.stringify(prior.quiz));
   assert.equal(l.explanation,prior.explanation);
  }else if(id===ids[1]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'Komütatörün iki kolu hangi işi yapar?');
  }else if(id===ids[2]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'İki vaviyenin arasında bulunan iki hat ne işe yarar?');
  }else if(id===ids[3]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'Ara vaviyen hangi bağlantıyı değiştirir?');
  }else if(id===ids[4]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'Tek butona basınca hangi yol kapanır?');
  }else if(id===ids[5]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'Üç paralel butondan herhangi birine basınca ne olur?');
  }else if(id===ids[6]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(JSON.stringify(l.quiz),JSON.stringify(prior.quiz));
   assert.equal(l.explanation,prior.explanation);
  }else if(id===ids[7]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'Buat içindeki B1-L ve B1-N eklerini neden ayrı tutmalıyız?');
  }else if(id===ids[8]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'BT1 bara çıkışından R1 yüküne faz hangi sırayla ulaşır?');
   assert.match(l.safety,/230 V AC/);
  }else if(id===ids[9]){
   assert.equal(JSON.stringify(l.beginnerSteps),JSON.stringify(prior.beginnerSteps));
   assert.equal(l.explanation,prior.explanation);
   assert.equal(l.quiz.question,'KTK → DTK → T1 arasında telefonun a ve b damarları nasıl bağlanır?');
   assert.doesNotMatch(l.safety,/12 VAC zil trafosu/);
  }else assert.match(l.explanation,/gerçek sahada doğrulanmış bir kablolu uygulama değildir/);
  assert.equal(l.pedagogyReview.visualAcceptance,false);
  assert.equal(l.pedagogyReview.simulationAcceptance,false);
 }
 assert.equal(questions.size,10);
 const mode=read('tutorial-mode.js');
 assert.ok(mode.indexOf('tutorial-installation-first10-specific.js?v=')>mode.indexOf('tutorial-grounding-first10-specific.js?v='));
});
