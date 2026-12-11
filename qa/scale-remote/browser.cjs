'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.join(process.env.RUNNER_TEMP,'SCALE R12 # Test'),out=path.join(__dirname,'evidence');
fs.mkdirSync(out,{recursive:true});
const fixture=JSON.parse(fs.readFileSync(path.join(root,'Ornekler','WAZ5_0_10V_4_20mA_v1.15.odsdevre'),'utf8'));
const et=JSON.parse(fs.readFileSync(path.join(root,'Ornekler','ENDA_ET4420_PT100_Kontrol_v1.15.odsdevre'),'utf8'));
const crypto=require('node:crypto');
const records=[];
let browser;
function write(){fs.writeFileSync(path.join(out,'native-results.json'),JSON.stringify({commit:process.env.GITHUB_SHA,channel:'msedge',browserVersion:browser?.version(),os:process.platform,tests:records},null,2));}
async function check(name,fn){
 if(!['03-waz5-ui-run-stop','10-cad-properties-offline-download'].includes(name))return;
 const row={name,pass:false,errors:[],externalRequests:[]};records.push(row);let context,page;
 try{
  context=await browser.newContext({viewport:{width:1600,height:1000},deviceScaleFactor:1,offline:true,acceptDownloads:true});
  page=await context.newPage();page.setDefaultTimeout(15000);
  page.on('pageerror',e=>row.errors.push(String(e)));
  page.on('request',r=>{if(/^https?:/i.test(r.url()))row.externalRequests.push(r.url());});
  await page.goto(pathToFileURL(path.join(root,'BASLAT.html')).href,{waitUntil:'load',timeout:60000});
  await page.waitForURL('**/dist/index.html',{timeout:30000});
  await page.waitForFunction(()=>!!window.DTSEditor&&!!window.DTSStudio,{timeout:30000});
  await page.evaluate(()=>window.DTSStudio.ready);
  if(await page.locator('#safetyAcknowledge').isVisible())await page.locator('#safetyAcknowledge').click();
  assert.ok(page.url().startsWith('file:'),page.url());
  const details=await fn(page);
  assert.equal(row.errors.length,0,row.errors.join('\n'));assert.equal(row.externalRequests.length,0,'offline network requests');
  row.details=details;row.pass=true;
 }catch(e){row.failure=String(e.stack||e);}
 finally{
  if(page){try{await page.screenshot({path:path.join(out,name+'.png'),timeout:20000});}catch(e){row.screenshotError=String(e);}}
  if(context)await context.close();
  write();console.log(row.pass?'PASS':'FAIL',name,row.failure||'');
 }
}
async function openExample(page,key){
 await page.locator('[data-example="'+key+'"]').click();
 await page.waitForFunction(()=>!DTSStudio.isHome);
 if(await page.locator('#modalCancel').isVisible())await page.locator('#modalCancel').click();
 await page.locator('#simulateBtn').waitFor({state:'visible'});
}
(async()=>{
 try {
  browser=await chromium.launch({channel:'msedge',headless:true});write();
  await check('01-dashboard',async p=>{
   const a=await p.evaluate(()=>({home:DTSStudio.isHome,library:DTSEditor.library.length,modes:[...document.querySelectorAll('[data-new-mode]')].map(x=>x.dataset.newMode)}));
   assert.equal(a.home,true);assert.equal(a.library,966);assert.deepEqual(a.modes.sort(),['arduino','building','control','panel']);return a;
  });
  for(const mode of ['control','building','panel','arduino'])await check('02-workshop-'+mode,async p=>{
   await p.locator('[data-new-mode="'+mode+'"]').click();await p.locator('#newProjectName').fill('SCALE native '+mode);
   await p.locator('#modalConfirm').click();
   await p.waitForFunction(()=>!DTSStudio.isHome);
   const a=await p.evaluate(()=>({mode:DTSEditor.getProject().workspaceMode,name:DTSEditor.getProject().name,protected:DTSStudio.isProtected}));
   assert.equal(a.mode,mode);assert.equal(a.name,'SCALE native '+mode);assert.equal(a.protected,false);return a;
  });
  await check('03-waz5-ui-run-stop',async p=>{
   const before=await p.evaluate(()=>JSON.stringify(DTSStarterProjects.waz115));
   await openExample(p,'waz115');assert.equal(await p.evaluate(()=>DTSStudio.isProtected),true);
   await p.locator('#simulateBtn').click();
   await p.waitForFunction(()=>DTSEditor.running&&Math.abs(DTSEditor.getProject().components.find(c=>c.id==='i')._currentValue-.012)<1e-9);
   const on=await p.evaluate(()=>({mA:DTSEditor.getProject().components.find(c=>c.id==='i')._currentValue*1000,scene:document.querySelector('#scene').textContent}));
   assert.match(on.scene,/Çıkış: 12\.000 mA/);assert.match(on.scene,/Sanal besleme: 24\.0 V · ölçüm değil/);
   await p.screenshot({path:path.join(out,'03-waz5-running.png')});
   await p.locator('#simulateBtn').click();await p.waitForFunction(()=>!DTSEditor.running);
   assert.equal(await p.evaluate(()=>JSON.stringify(DTSStarterProjects.waz115)),before);assert.equal(await p.evaluate(()=>DTSStudio.isProtected),true);
   return {mA:on.mA,protected:true,stopped:true};
  });
  await check('04-waz5-real-browser-solver',async p=>{
   const result=await p.evaluate(seed=>{
    const clone=x=>JSON.parse(JSON.stringify(x)),B=DTSEditor.byId,S=CCSSimulation,L=CCSConductors,part=(p,id)=>p.components.find(x=>x.id===id),wire=(id,a,p,b,q)=>({id,from:{c:a,p},to:{c:b,p:q}}),rows=[];
    const solve=(name,p,on,v)=>{const r=S.solve(p,B),s=part(p,'b')._instrument,mA=part(p,'i')._currentValue*1000;rows.push({name,pass:r.blocked===false&&r.stable===true&&s.on===on&&Math.abs(mA-(on?12:0))<.001&&(v===undefined||s.supply.modelVoltageV===v),mA,status:s.supply.status,modelVoltageV:s.supply.modelVoltageV,expectedOn:on});};
    let q=clone(seed);part(q,'g').voltage=48;solve('fixed24-stale-label',q,true,24);
    q=clone(seed);Object.assign(part(q,'g'),{typeId:'arduino-bench-supply',dcVoltage:24,sourceEnabled:true});solve('bench24',q,true,24);part(q,'g').sourceEnabled=false;solve('bench-off',q,false);part(q,'g').sourceEnabled=true;
    for(const v of [12,18,24,30,31]){part(q,'g').dcVoltage=v;solve('bench-'+v,q,v>=18,Math.min(v,30));}
    q=clone(seed);const g=part(q,'g'),d=Object.values(B).find(d=>d.kind==='battery');g.typeId=d.id;for(const w of q.wires)for(const e of [w.from,w.to])if(e.c==='g')e.p=e.p==='P'?'+':'−';
    for(const v of [12,18,24,30,31,48,24]){g.cellVoltage=v;solve('battery-'+v,q,v>=18&&v<=30,v);}
    q=clone(seed);q.components.push({id:'g2',typeId:'supply-dc-plus'});q.wires.push(wire('extra1','g2','P','b','10'),wire('extra2','g2','M','b','11'));solve('parallel-source',q,false);
    q=clone(seed);let feed=q.wires.find(x=>x.from.c==='g'&&x.from.p==='P'),ret=q.wires.find(x=>x.from.c==='g'&&x.from.p==='M');[feed.to.p,ret.to.p]=[ret.to.p,feed.to.p];solve('reverse',q,false);[feed.to.p,ret.to.p]=[ret.to.p,feed.to.p];q.wires.push(wire('short','b','10','b','11'));solve('short',q,false);q.wires.pop();solve('restore',q,true);q.wires=q.wires.filter(x=>x!==ret);solve('open',q,false);
    q=clone(seed);L.initialize(q,B);const graph=L.analyze(q,B);rows.push({name:'logical-equivalent-and-short-guard',pass:graph.at({c:'b',p:'4'}).id===graph.at({c:'b',p:'10'}).id&&graph.at({c:'b',p:'5'}).id===graph.at({c:'b',p:'11'}).id&&L.check(q,B,{c:'b',p:'10'},{c:'b',p:'11'}).ok===false});
    return rows;
   },fixture);
   assert.ok(result.every(r=>r.pass),JSON.stringify(result.filter(r=>!r.pass)));return result;
  });
  await check('05-et4420-native-geometry',async p=>{
   // Open an original protected example through the real UI. No altered physical pin coordinates.
   await openExample(p,'enda115');
   await p.locator('#fitBtn').click();await p.waitForTimeout(500);
   const geometry=await p.evaluate(()=>{
    const d=DTSEditor.byId['temperature-controller'],g=document.querySelector('#scene .component[data-id="b"]'),rows=[...g.querySelectorAll('.port-hit')].map(n=>({id:n.closest('[data-port]').dataset.port,x:+n.getAttribute('cx'),y:+n.getAttribute('cy'),r:+n.getAttribute('r')}));
    const overlaps=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++)if(Math.hypot(rows[i].x-rows[j].x,rows[i].y-rows[j].y)<rows[i].r+rows[j].r-1e-9)overlaps.push([rows[i].id,rows[j].id]);
    const photo=[...g.querySelectorAll('image')].map(n=>n.getAttribute('href')||n.getAttribute('xlink:href')).filter(Boolean);
    return {w:d.w,h:d.h,rows,overlaps,photo,protected:DTSStudio.isProtected};
   });
   assert.equal(geometry.rows.length,14);assert.equal(geometry.overlaps.length,0);assert.ok(geometry.rows.every(x=>x.r===5.5));assert.equal(geometry.w,96);assert.equal(geometry.h,96);assert.equal(geometry.protected,true);
   return geometry;
  });
  await check('06-et4420-pointer-and-rotation',async p=>{
   await p.evaluate(seed=>{const q=DTSProjects.editableCopy(seed);q.wires=[];q.junctions=[];DTSStudio.load(q);},et);
   await p.locator('#fitBtn').click();await p.waitForTimeout(500);
   const rows=[];
   for(const rotation of [0,90,180,270]){
    await p.evaluate(angle=>{const q=DTSEditor.getProject();q.components.find(c=>c.id==='b').rotation=angle;DTSEditor.render();},rotation);
    await p.locator('#fitBtn').click();await p.waitForTimeout(150);
    const a=await p.evaluate(()=>{
     const hits=[...document.querySelectorAll('#scene .component[data-id="b"] .port-hit')].map(n=>{
      const x=+n.getAttribute('cx'),y=+n.getAttribute('cy'),r=+n.getAttribute('r'),m=n.getScreenCTM(),pt=new DOMPoint(x,y).matrixTransform(m);
      return {id:n.closest('[data-port]').dataset.port,x,y,r,screenX:pt.x,screenY:pt.y,hit:document.elementFromPoint(pt.x,pt.y)?.closest('[data-port]')?.dataset.port};
     });const overlap=[];for(let i=0;i<hits.length;i++)for(let j=i+1;j<hits.length;j++)if(Math.hypot(hits[i].x-hits[j].x,hits[i].y-hits[j].y)<hits[i].r+hits[j].r-1e-9)overlap.push([hits[i].id,hits[j].id]);return {hits,overlap};
    });
    assert.equal(a.hits.length,14);assert.equal(a.overlap.length,0);assert.ok(a.hits.every(x=>x.hit===x.id),JSON.stringify(a.hits.filter(x=>x.hit!==x.id)));
    const four=a.hits.find(x=>x.id==='4');assert.ok(four);await p.mouse.click(four.screenX,four.screenY);
    const pending=await p.evaluate(()=>document.querySelector('#scene .component[data-id="b"] .port.pending')?.closest('[data-port]')?.dataset.port);
    assert.equal(pending,'4');await p.keyboard.press('Escape');rows.push({rotation,hits:a.hits.length,pending});
   }
   return rows;
  });
  await check('07-education-40-original',async p=>{
   const rows=await p.evaluate(()=>{const out=[],B=DTSEditor.byId,S=CCSSimulation;for(let n=4;n<=9;n++)for(const [key,seed] of Object.entries(window['DTSEnergy37R'+n].catalog)){const q=JSON.parse(JSON.stringify(seed)),r=S.solve(q,B,{now:1000});const positive=r.blocked===false&&r.stable===true&&!!q['_energy37r'+n+'Readout'];S.clear(q);const clear=q['_energy37r'+n+'Readout']===undefined;q.wires.push({id:'invalid',from:{c:'missing',p:'none'},to:{c:'missing',p:'none'}});const negative=S.solve(q,B,{now:2000}).blocked===true;out.push({key,positive,negative,clear});}return out;});
   assert.equal(rows.length,40);assert.ok(rows.every(r=>r.positive&&r.negative&&r.clear));return rows;
  });
  await check('08-education-centre-r9',async p=>{
   await p.locator('#teachCenter36Open').click();assert.equal(await p.locator('[data-experiment]').count(),101);
   const k='plc-r37r9-clocks';assert.equal(await p.evaluate(key=>DTSStudio.openEducationPractice(key),k),true);await p.locator('#simulateBtn').click();
   await p.waitForFunction(()=>DTSEditor.running&&!!DTSEditor.getProject()._energy37r9Readout);await p.screenshot({path:path.join(out,'08-r9-running.png')});
   await p.locator('#simulateBtn').click();assert.equal(await p.evaluate(()=>DTSEditor.running),false);return {experiments:101,r9:true};
  });
  await check('09-siemens-identity-guard',async p=>{
   const a=await p.evaluate(()=>{const d=DTSEditor.byId['thermal-magnetic'],P=DTSPhysicalMetadata,T=DTSDigitalTwin,r=P.get(d);return {article:r.supplementaryBreakerEvidence.baseArticle,pairs:r.supplementaryBreakerEvidence.documentedPairs,identity:['95','96'].map(pin=>({pin,status:P.terminalIdentity(d,pin).status,anchor:P.terminalAnchor(d,pin)})),allowed:T.record(d).terminals.supplementaryBreakerEvidence.physicalBindingAllowed};});
   assert.equal(a.article,'3RV2011-1JA10');assert.equal(a.pairs['65/66'],'NC');assert.equal(a.pairs['95/96'],undefined);assert.ok(a.identity.every(x=>x.status==='unverified'&&x.anchor===null));assert.equal(a.allowed,false);return a;
  });

  await check('10-cad-properties-offline-download',async p=>{
   await openExample(p,'waz115');await p.locator('#fitBtn').click();
   // Select the actual device using a point inside its visible image, not a test-only HTML insertion.
   const photo=p.locator('#scene .component[data-id="b"] image').first();
   await photo.waitFor({state:'visible'});
   await photo.click();
   // A protected example opens its intended read-only notice on the selection pointerdown.
   // Dismiss through the real UI and prove that protection is still active.
   if(await p.locator('#modal').isVisible()){
    assert.equal(await p.locator('#modalTitle').innerText(),'Hazır örnek korunuyor');
    await p.locator('#modalCancel').click();
   }
   await p.locator('#modal').waitFor({state:'hidden'});
   assert.equal(await p.evaluate(()=>DTSStudio.isProtected),true);
   const info=p.locator('[data-waz5-cad-evidence="1"]');
   await info.waitFor({state:'visible'});
   const caption=await info.innerText();
   for(const word of ['92,40','90,00','111,40','111,50','112,40','0,90','0,10','14,10','12 numarasız açıklık'])assert.ok(caption.includes(word),word);
   const meta=await p.evaluate(()=>{const d=DTSEditor.byId['converter-pressure'],r=DTSPhysicalMetadata.get(d),t=DTSDigitalTwin.record(d);return {nominal:[r.widthMm,r.heightMm,r.depthMm],raw:r.rawCadEvidence,twin:t.physical.rawCadEvidence,panel:r.panelEligible,anchors:d.pins.map(x=>DTSPhysicalMetadata.terminalAnchor(d,x.id))}});
   assert.deepEqual(meta.nominal,[17.5,92.4,112.4]);assert.deepEqual(meta.raw,meta.twin);assert.equal(meta.raw.stepSolidCount,25);assert.equal(meta.raw.coordinateCredit,0);assert.equal(meta.panel,false);assert.ok(meta.anchors.every(x=>x===null));
   const received=[];
   for(const f of [meta.raw.files[0],meta.raw.stepDownloadArchive]){
    const link=info.locator('a[href="'+f.path+'"]');
    const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),link.click()]);
    const target=path.join(out,'verified-'+path.basename(f.path));await download.saveAs(target);
    const b=fs.readFileSync(target);assert.equal(b.length,f.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256);
    assert.ok(p.url().endsWith('/dist/index.html'),'download navigated away from editor');
    if(f.member){
     assert.equal(b.readUInt32LE(0),0x04034b50);assert.equal(b.readUInt16LE(8),0);
     const offset=30+b.readUInt16LE(26)+b.readUInt16LE(28),size=b.readUInt32LE(22);
     const member=b.subarray(offset,offset+size);
     assert.equal(size,f.memberBytes);assert.equal(crypto.createHash('sha256').update(member).digest('hex'),f.memberSha256);
     assert.deepEqual(member,fs.readFileSync(path.join(root,'dist',meta.raw.files[1].path)));
    }
    received.push({name:path.basename(f.path),bytes:b.length,sha256:f.sha256,member:f.member||null});
   }
   const rawLink=info.locator('a[href="'+meta.raw.files[1].path+'"]');
   assert.equal(await rawLink.getAttribute('target'),'_blank');assert.equal(await rawLink.getAttribute('download'),null);
   assert.equal(await p.evaluate(()=>DTSStudio.isProtected),true);
   return {caption,nominal:meta.nominal,received,coordinateCredit:meta.raw.coordinateCredit,protected:true,editorPreserved:true};
  });
  await check('11-file-import-actual-bytes',async p=>{
   const original=path.join(root,'Ornekler','WAZ5_0_10V_4_20mA_v1.15.odsdevre');
   // Real file input with a Windows file, rather than mocking file content or file-picker handles.
   await p.locator('#fileInput').setInputFiles(original);
   await p.waitForFunction(()=>!DTSStudio.isHome&&DTSEditor.getProject().components.some(x=>x.typeId==='converter-pressure'));
   if(await p.locator('#modalCancel').isVisible())await p.locator('#modalCancel').click();
   const value=await p.evaluate(()=>({name:DTSEditor.getProject().name,components:DTSEditor.getProject().components.length,wires:DTSEditor.getProject().wires.length,protected:DTSStudio.isProtected}));
   assert.equal(value.name,fixture.name);assert.equal(value.components,fixture.components.length);assert.equal(value.wires,fixture.wires.length);
   return value;
  });

  await check('12-save-and-reopen-real-file',async p=>{
   // Create an ordinary editable project via the real dashboard.
   await p.locator('[data-new-mode="control"]').click();
   await p.locator('#newProjectName').fill('SCALE R12 Windows kayit kabul');
   await p.locator('#modalConfirm').click();
   await p.waitForFunction(()=>!DTSStudio.isHome&&DTSEditor.getProject().name==='SCALE R12 Windows kayit kabul');
   const before=await p.evaluate(()=>({id:DTSEditor.getProject().projectId,name:DTSEditor.getProject().name,protected:DTSStudio.isProtected}));
   assert.ok(before.id);assert.equal(before.protected,false);
   // No folder is selected in this fresh browser context. The application's real Save
   // action downloads its serialized project; saveAs materializes the actual received bytes.
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:30000}),p.locator('#saveBtn').click()]);
   const target=path.join(out,'SCALE-R12-native-saved.odsdevre');await d.saveAs(target);
   const raw=fs.readFileSync(target),saved=JSON.parse(raw.toString('utf8'));
   assert.equal(saved.name,before.name);assert.equal(saved.projectId,before.id);
   assert.equal(saved.defaultTemplate,undefined);assert.ok(Array.isArray(saved.components));assert.ok(raw.length>0);
   await p.locator('#homeBtn').click();await p.waitForFunction(()=>DTSStudio.isHome);
   await p.locator('#fileInput').setInputFiles(target);
   await p.waitForFunction(()=>!DTSStudio.isHome&&DTSEditor.getProject().name==='SCALE R12 Windows kayit kabul');
   const after=await p.evaluate(()=>({name:DTSEditor.getProject().name,mode:DTSEditor.getProject().workspaceMode,protected:DTSStudio.isProtected}));
   assert.equal(after.name,before.name);assert.equal(after.mode,'control');assert.equal(after.protected,false);
   return {savedName:saved.name,bytes:raw.length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),reopened:true,method:'actual browser download and file-input reimport; not native folder chooser'};
  });
 }catch(e){records.push({name:'native-infrastructure',pass:false,failure:String(e.stack||e)});}
 finally{if(browser)await browser.close();write();const failed=records.filter(x=>!x.pass).length;console.log('NATIVE_RESULT',records.length-failed,records.length);process.exitCode=failed||!records.length?1:0;}
})();
