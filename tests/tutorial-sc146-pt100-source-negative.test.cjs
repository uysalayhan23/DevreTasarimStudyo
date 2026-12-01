'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const QA=require('../scripts/qa-tutorial-1655-simulation-v11920.cjs');
const Native=require('../dist/simulation.js'),Thermal=require('../dist/thermal.js');
const Lines=require('../dist/conductors.js'),Projects=require('../dist/project-store.js');
const L=QA.curriculum(),defs=QA.catalog(),id='sensor-analog-apps-src-04';
const authored=L.byId[id],clone=x=>JSON.parse(JSON.stringify(x));
const part=(p,k)=>p.components.find(c=>c.id===k);
const pair=w=>w?.from?.c+'/'+w?.from?.p+'>'+w?.to?.c+'/'+w?.to?.p;
const parts=[['pt','sensor-pt100','B1'],['ctl','temperature-controller','TIC1'],['g1','supply-1p','G1']];
const routes=[['pt/A>ctl/10','SIGNAL','#43a047'],['pt/B1>ctl/8','SIGNAL','#43a047'],
 ['pt/B2>ctl/9','SIGNAL','#43a047'],['g1/L>ctl/11','L1','#e53935'],
 ['g1/N>ctl/12','N','#1e88e5']];
const originals=clone(authored.beginnerSteps);
const source=fs.readFileSync(path.join(__dirname,'../dist/tutorial-next50-guidance.js'),'utf8');
const ids=JSON.parse(source.match(/const ids=(\[[^\n]+\]);/)[1]);
function fresh(){const l={byId:{...L.byId}};for(const k of ids)l.byId[k]=clone(L.byId[k]);return l;}
function guide(l){vm.runInNewContext(source,{window:{DTSTutorialLessons:l}});return l.byId[id];}
function sample(p,t=25,now=1000){part(p,'pt').temperature=t;const result=Native.solve(p,defs,{now});return {result,ctl:part(p,'ctl')._controller};}
function shunt(p,a,b){const [c,cp]=a.split('/'),[d,dp]=b.split('/');
 p.wires.push({id:'sc146-shunt-'+p.wires.length,from:{c,p:cp},to:{c:d,p:dp},role:'SIGNAL',color:'#43a047',points:[]});}

test('SC146 authored PT100 has exactly three catalog devices, five terminal roles/colors and source steps',()=>{
 const p=authored.project;assert.equal(authored.title,'PT100 uygulaması');assert.equal(authored.kind,'wiring');
 assert.equal(p.projectId,'tutorial-session-source-'+id);
 assert.deepEqual(clone(p.components.map(c=>[c.id,c.typeId,c.ref])),parts);
 assert.deepEqual(clone(p.wires.map(w=>[pair(w),w.role,w.color])),routes);
 assert.deepEqual(clone(authored.steps.map(w=>[pair(w),w.role,w.color])),routes);
 assert.equal(part(p,'ctl').mq07Pt100ThreeWireInput,true);
 assert.deepEqual(clone(part(p,'ctl').instrumentSettings),{input:'PT100',supply:'UV',displayOnly:'on',set:150,filter:1});
 assert.equal(defs['sensor-pt100'].ptWires,3);
});

test('SC146 virtual 0/25/100 Celsius ideal PT100 ohms and display-only PV are distinct',()=>{
 for(const [t,ohm] of [[0,100],[25,109.73465625],[100,138.5055]]){
  const p=clone(authored.project),x=sample(p,t);
  assert.equal(x.result.stable,true);assert.equal(x.ctl.error,'');
  assert.ok(Math.abs(Thermal.resistance(t)-ohm)<.00001);
  assert.ok(Math.abs(x.ctl.pv-t)<.01);assert.equal(x.ctl.displayOnly,true);
  assert.equal(x.ctl.main,false);assert.equal(x.ctl.ssr,false);
 }
});

test('SC146 same-now 0→25→100→25 PV follows each sensor edit and clear',()=>{
 const p=clone(authored.project);
 for(const t of [0,25,100,25]){const x=sample(p,t,1000);
  assert.equal(x.ctl.error,'');assert.ok(Math.abs(x.ctl.pv-t)<.01,`stale PV ${x.ctl.pv} for ${t}`);
  assert.equal(x.ctl.main,false);assert.equal(x.ctl.ssr,false);
 }
 Native.clear(p);assert.ok(Math.abs(sample(p,100,1000).ctl.pv-100)<.01);
});

test('SC146 five individual opens are sensor/power faults and forged guidance cannot accept missing wire',()=>{
 for(const [route] of routes){const p=clone(authored.project);p.wires=p.wires.filter(w=>pair(w)!==route);
  const x=sample(p);assert.equal(x.result.stable,true,route);
  assert.match(x.ctl.error,route.startsWith('g1/')?/besleme/i:/PT100|bağlantı/i,route);
  assert.equal(x.ctl.main,false);assert.equal(x.ctl.ssr,false);
  const l=fresh();l.byId[id].project.wires=l.byId[id].project.wires.filter(w=>pair(w)!==route);
  assert.throws(()=>guide(l),/SC146|PT100|canonical|review required/i,route);
 }
});

test('SC146 editor preserves all five line plans and rejects all ten anchor-net shunts',()=>{
 const p=clone(authored.project),before=clone(p.wires.map(w=>[w.role,w.color]));
 for(const w of p.wires){const x=Lines.plan(p,defs,w.from,w.to,w.color,w.size,w.id);
  assert.equal(x.ok,true,pair(w));assert.equal(x.role,w.role,pair(w));assert.equal(x.color,w.color,pair(w));}
 assert.equal(Lines.synchronize(p,defs).length,0);
 assert.deepEqual(clone(p.wires.map(w=>[w.role,w.color])),before);
 const anchors=['pt/A','pt/B1','pt/B2','g1/L','g1/N'];
 for(let i=0;i<anchors.length;i++)for(let j=i+1;j<anchors.length;j++){
  const [c,cp]=anchors[i].split('/'),[d,dp]=anchors[j].split('/');
  assert.equal(Lines.check(p,defs,{c,p:cp},{c:d,p:dp}).ok,false,anchors[i]+'>'+anchors[j]);
 }
});

test('SC146 Native never certifies good PV after RTD lead short or PT100–230V shunt',()=>{
 for(const [a,b] of [['pt/A','pt/B1'],['pt/A','pt/B2'],['pt/B1','pt/B2'],
  ['pt/A','g1/L'],['pt/B1','g1/N'],['pt/B2','g1/L'],['ctl/10','ctl/11'],
  ['ctl/8','ctl/9'],['ctl/8','ctl/12']]){
  const p=clone(authored.project);shunt(p,a,b);const x=sample(p);
  assert.ok(x.ctl.error,`forged PV ${x.ctl.pv}: ${a}>${b}`);
  assert.equal(x.ctl.main,false);assert.equal(x.ctl.ssr,false);
 }
});

test('SC146 junction-split A/B1/B2 leads preserve three independent physical paths',()=>{
 for(const [j,route] of routes.slice(0,3).entries()){
  const p=clone(authored.project),w=p.wires.find(x=>pair(x)===route[0]);
  const junction='sc146-j'+j;p.junctions.push({id:junction,x:250+j*30,y:310});
  p.wires=p.wires.filter(x=>x!==w);
  const first={...w,id:w.id+'-a',to:{j:junction}};
  const second={...w,id:w.id+'-b',from:{j:junction}};
  p.wires.push(first,second);
  const x=sample(p,100);
  assert.equal(x.ctl.error,'',`junction split ${route[0]}: ${x.ctl.error}`);
  assert.ok(Math.abs(x.ctl.pv-100)<.01);
  assert.equal(Lines.plan(p,defs,first.from,first.to,first.color,first.size,first.id).ok,true);
  assert.equal(Lines.plan(p,defs,second.from,second.to,second.color,second.size,second.id).ok,true);
 }
});

test('SC146 editable extra unrelated component cannot disable PT100–mains editor short guard',()=>{
 const p=clone(authored.project);
 p.components.push({id:'x1',typeId:'resistor',ref:'R99',resistance:1000,x:200,y:440});
 for(const [a,b] of [['pt/A','g1/L'],['pt/B1','pt/B2']]){
  const [c,cp]=a.split('/'),[d,dp]=b.split('/');
  assert.equal(Lines.check(p,defs,{c,p:cp},{c:d,p:dp}).ok,false,a+'>'+b);
 }
});

test('SC146 equivalent B1/B2 terminal swap remains accepted, swapped A does not',()=>{
 const p=clone(authored.project),b1=p.wires[1],b2=p.wires[2];[b1.to.p,b2.to.p]=[b2.to.p,b1.to.p];
 const x=sample(p,100);assert.equal(x.ctl.error,'');assert.ok(Math.abs(x.ctl.pv-100)<.01);
 const bad=clone(authored.project);bad.wires[0].to.p='8';assert.ok(sample(bad).ctl.error);
});

test('SC146 source-exact pedagogy preserves eight original steps, teaches five wires and resistance not TC mV',()=>{
 const l=fresh(),before=clone(l.byId[id]),actual=guide(l);
 assert.deepEqual(clone(actual.project),before.project);
 assert.deepEqual(clone(actual.steps),before.steps);
 assert.deepEqual(clone(actual.materials),before.materials);
 assert.deepEqual(clone(actual.beginnerSteps.slice(0,8)),originals);
 assert.ok(actual.beginnerSteps.length>=15);
 for(const [route] of routes)assert.ok(actual.practiceGuide.steps.some(s=>s.includes(route.replace('>',' → '))),route);
 assert.equal(actual.practiceGuide.fullyRich,true);
 assert.match(actual.quiz.question,/PT100|üç telli|3 telli/i);
 assert.match(actual.quiz.why,/Ω|direnç|100.*109|138/i);
 for(const k of ['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
  'manufacturerCalibrationVerified','simulationAcceptance','nativeDynamicAcceptance'])
  assert.notEqual(actual.pedagogyReview[k],true,k);
});

test('SC146 forged parts, parameters, routes, teaching and acceptance fail closed',()=>{
 const mutations=[
  l=>part(l.project,'ctl').instrumentSettings.input='K',
  l=>part(l.project,'ctl').instrumentSettings.displayOnly='off',
  l=>part(l.project,'ctl').mq07Pt100ThreeWireInput=false,
  l=>part(l.project,'pt').temperature=300,
  ...parts.flatMap(([k])=>[l=>part(l.project,k).typeId='forged',l=>part(l.project,k).ref='BAD']),
  ...routes.flatMap((_,j)=>[l=>l.project.wires[j].from.p='BAD',
   l=>l.project.wires[j].to.p='BAD',l=>l.project.wires[j].role='FAKE',
   l=>l.project.wires[j].color='#123456']),
  l=>l.steps.pop(),l=>l.materials.pop(),l=>l.beginnerSteps[0]='forged',
  l=>l.materials[0].why='Unrelated explanation with sufficient length',
  l=>{l.project.components[0].label='FORGED';l.materials[0].label='FORGED';},
  l=>l.quiz.question='Generic thermocouple mV question',l=>l.safety='physical PASS',
  l=>l.project.projectId='forged',l=>l.pedagogyReview.titleTopologyStatus='FAKE',
  l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FAKE';
   part(l.project,'pt').typeId='resistor';},
  l=>{l.project.projectId='forged';l.pedagogyReview.titleTopologyStatus='FAKE';
   l.pedagogyReview.noSubstitute=false;part(l.project,'pt').typeId='resistor';},
  ...['physicalAcceptance','windowsVisualAcceptance','independentPedagogicalAcceptance',
   'manufacturerCalibrationVerified','simulationAcceptance','nativeDynamicAcceptance',
   'manufacturerGeometryAccepted','physicalSafetyAccepted'].map(k=>l=>l.pedagogyReview[k]=true)
 ];
 for(let i=0;i<mutations.length;i++){
  const l=fresh();mutations[i](l.byId[id]);
  assert.throws(()=>guide(l),/SC146|PT100|canonical|review required/i,'forgery '+i);
 }
});

test('SC146 SaveAs/parse and old donor remain independent; SC145 thermocouple untouched',()=>{
 const p=Projects.parse(JSON.stringify(Projects.editableCopy(authored.project)));
 assert.notEqual(p.projectId,authored.project.projectId);assert.equal(Projects.isProtected(p),false);
 assert.equal(p.wires.length,5);assert.equal(sample(p,25).ctl.error,'');
 assert.equal(Lines.check(p,defs,{c:'pt',p:'A'},{c:'g1',p:'L'}).ok,false);
 const donor=L.byId['electronic-component-basics-outline-025'];assert.ok(donor);
 assert.notEqual(donor.project.projectId,authored.project.projectId);
 assert.equal(donor.pedagogyReview.sourceReusedFrom,id);
 assert.equal(L.byId['sensor-analog-apps-src-03'].project.wires.length,6);
});

test('SC146 conceptual same-ID outline is not mistaken for authored RTD and old reordered source cannot impersonate it',()=>{
 const l=fresh(),old=l.byId[id];old.kind='quiz';old.project=null;
 old.pedagogyReview={titleTopologyStatus:'CONCEPT_ONLY',noSubstitute:false};
 assert.doesNotThrow(()=>guide(l));assert.equal(l.byId[id].practiceGuide.fullyRich,false);
 const tampered=fresh(),wrong=tampered.byId[id];
 for(const [j,pin] of ['8','9','10'].entries())wrong.project.wires[j].to.p=pin;
 wrong.pedagogyReview.titleTopologyStatus='LEGACY_PT100_SOURCE';
 delete part(wrong.project,'ctl').mq07Pt100ThreeWireInput;
 assert.throws(()=>guide(tampered),/SC146|PT100|canonical|review required/i,
  'same canonical project identity does not permit an older/wrong RTD terminal order');
});

test('SC146 offline HTML→bootstrap→mode cache chain loads updated native and five-wire guide',()=>{
 const read=f=>fs.readFileSync(path.join(__dirname,'../dist/',f),'utf8');
 const html=read('index.html'),bootstrap=read('tutorial-bootstrap.js'),mode=read('tutorial-mode.js');
 assert.match(html,/instruments\.js\?rev=20261201-sc146-pt100-native1/);
 assert.match(html,/conductors\.js\?rev=20261201-sc146-pt100-editor1/);
 assert.match(html,/tutorial-bootstrap\.js\?rev=20261201-sc146-lesson1/);
 assert.match(bootstrap,/tutorial-mode\.js\?v=20261201-sc146-lesson1/);
 assert.match(mode,/tutorial-next50-guidance\.js\?v=20261201-sc146-pt100-guide1/);
});
