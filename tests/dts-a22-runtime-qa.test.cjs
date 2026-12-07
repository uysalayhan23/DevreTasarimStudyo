'use strict';
const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const readSource=f=>fs.readFileSync(path.join(__dirname,'../dist',f),'utf8');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const load=options=>QA.loadRuntimeCurriculum(options);
const pin=(c,p)=>({c,p}),j=x=>({j:x}),wire=(from,to)=>({from,to});
const defs={r:{pins:[{id:'1'},{id:'2'}]}},solver={solve:()=>({stable:true})};
const fixture=(project,steps=[])=>QA.audit({L:{lessons:[{id:'test',project,steps}]},defs,Simulation:solver});
const project=()=>({components:[{id:'r1',typeId:'r'}],junctions:[{id:'a'},{id:'b'}],wires:[wire(pin('r1','1'),j('a'))]});
test('A22 actual QA follows the versioned index bootstrap, not the legacy overlay list',async()=>{
 const {curriculum:L,loadedScripts}=await load();const legacy=QA.legacyCurriculum();
 a.equal(loadedScripts[0].src,readSource('index.html').match(/src="(tutorial-bootstrap\.js\?[^\"]+)"/)[1]);
 a.ok(loadedScripts.some(x=>x.src.startsWith('tutorial-measurement-native-batch-p.js?')));
 a.ok(loadedScripts.at(-2).src.startsWith('tutorial-sc379-relay-seal.js?'));
 a.ok(loadedScripts.at(-1).src.startsWith('tutorial-a23-practice-repair.js?'));
 a.equal(new Set(loadedScripts.map(x=>x.src.split('?')[0])).size,loadedScripts.length);
 a.ok(loadedScripts.every(x=>/^[a-f0-9]{64}$/.test(x.sha256)));
 const old=new Map(legacy.lessons.map(l=>[l.id,l]));const delta=L.lessons.filter(l=>hash(l.project)!==hash(old.get(l.id)?.project));
 a.equal(L.lessons.length,1655);a.equal(new Set(L.lessons.map(l=>l.id)).size,1655);a.equal(delta.length,20);a.equal(L.supplementalLessons.length,1);a.equal(L.supplementalLessons[0].id,'dc-battery-types-rich');a.equal(L.byId['dc-battery-types-rich'],L.supplementalLessons[0]);
 a.equal(legacy.lessons.filter(l=>l.project?.wires?.length).length,807);a.equal(L.lessons.filter(l=>l.project?.wires?.length).length,811);
});
test('A22 actual QA rejects a missing required overlay rather than falling back to legacy',async()=>{
 await a.rejects(()=>load({readSource:f=>{if(f==='tutorial-sc379-relay-seal.js')throw Error('fixture missing');return readSource(f)}}),/fixture missing/);
});
test('A22 actual QA rejects an overlay execution error even after partially applying it',async()=>{
 await a.rejects(()=>load({readSource:f=>readSource(f)+(f==='tutorial-sc379-relay-seal.js'?'\nthrow Error("fixture broken overlay");':'')}),/fixture broken overlay/);
});
test('A22 actual QA rejects duplicate lesson IDs and stale byId',async()=>{
 for(const suffix of ['window.DTSTutorialLessons.lessons.push(window.DTSTutorialLessons.lessons[0])','window.DTSTutorialLessons.byId[window.DTSTutorialLessons.lessons[0].id]=null']){
  await a.rejects(()=>load({readSource:f=>readSource(f)+(f==='tutorial-sc379-relay-seal.js'?'\n'+suffix:'')}),/duplicate|byId/i);
 }
});
test('A22 actual QA rejects external or unversioned bootstrap URLs',async()=>{
 for(const src of ['https://example.invalid/tutorial-bootstrap.js?rev=old','tutorial-bootstrap.js']){
  await a.rejects(()=>load({readSource:f=>f==='index.html'?`<script src="${src}"></script>`:readSource(f)}),/bootstrap|local|version/i);
 }
});
test('A22 actual QA follows an added local layer requested by the real runtime loader',async()=>{
 const extra='tutorial-a22-fixture.js';const {curriculum:L,loadedScripts}=await load({readSource:f=>{
  if(f===extra)return 'window.DTSTutorialLessons.lessons[0].a22Fixture=true';
  const src=readSource(f);return f==='tutorial-mode.js'?src.replace('curriculumLoaded=true;return true','await loadScript("'+extra+'?v=fixture");curriculumLoaded=true;return true'):src;
 }});
 a.equal(L.lessons[0].a22Fixture,true);a.equal(loadedScripts.at(-1).src,extra+'?v=fixture');
});
test('A22 guided step must match the exact junction identity, not a different junction',()=>{
 const p=project();a.equal(fixture(p,[wire(pin('r1','1'),j('a'))]).invalidGuidedSteps.length,0);
 a.equal(fixture(p,[wire(pin('r1','1'),j('b'))]).invalidGuidedSteps.length,1);
});
test('A22 audit rejects hybrid endpoints and duplicate graph identities',()=>{
 const p=project();p.wires[0].to={j:'a',c:'r1',p:'2'};a.equal(fixture(p).invalidWireEndpoints.length,1);
 const q=project();q.components.push({...q.components[0]});q.junctions.push({...q.junctions[0]});a.equal(fixture(q).duplicateGraphIds.length,2);
});
test('A22 loader audit rejects an audit that mutates a canonical source project',async()=>{
 const {auditRuntimeWith}=require('../scripts/qa-runtime-curriculum-v11920.cjs');
 await a.rejects(()=>auditRuntimeWith(L=>{L.lessons[0].project.wires.length=0;return{status:'PASS'}}),/modified the canonical/);
});
test('A22 runtime audit separates electrical coverage from unfinished review and audits supplemental scope',async()=>{
 const r=await QA.runtimeAudit();a.equal(r.source,'actual-index-bootstrap');a.equal(r.canonicalUnchanged,true);
 a.equal(r.total,1655);a.equal(r.tested,r.withWires);a.equal(r.stable,r.tested);a.equal(r.electricalStatus,'PASS');
 a.equal(r.topicReviewMissingIds.length,1519-r.topicReviewed);a.ok(r.topicReviewMissingIds.length>0);
 a.equal(r.otherPracticeGuideVersions.length,1519-r.virtualPracticeGuides);a.ok(r.otherPracticeGuideVersions.length>0);
 a.equal(r.curriculumReviewStatus,'FAIL');a.equal(r.status,'FAIL');
 a.deepEqual(Array.from(r.supplemental.ids),['dc-battery-types-rich']);a.equal(r.supplemental.structuralStatus,'PASS');
 a.equal(r.supplemental.stable,r.supplemental.tested);a.equal(r.supplemental.tested,r.supplemental.withWires);
});
