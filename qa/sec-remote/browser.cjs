'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const ev=path.join(__dirname,'evidence');fs.mkdirSync(ev,{recursive:true});
const tree='e04d3fd5d38b07b448b4ec9b4ca9772aa0117b3c',prefix='qa/sec-remote/candidate',git=(...args)=>cp.execFileSync('git',args,{cwd:__dirname,maxBuffer:16*1024*1024});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const results=[],errors=[],renders=[],files=[];
const runtime=fs.mkdtempSync(path.join(os.tmpdir(),'sec-r27-'));
const report={scope:'Exact 53-file SEC runtime slice, not full DTS; software CGI rendering and browser interaction, not manufacturer/photorealism certification',commit:process.env.GITHUB_SHA,tree,os:os.platform(),release:os.release(),results,errors,renders,files};
function save(){fs.writeFileSync(path.join(ev,'results.json'),JSON.stringify(report,null,2))}
async function check(name,fn){try{await fn();results.push({name,pass:true});console.log('PASS '+name)}catch(e){results.push({name,pass:false,error:String(e.stack||e)});console.error('FAIL '+name+' '+e.message)}finally{save()}}
async function main(){
 assert.equal(os.platform(),'win32');
 assert.equal(git('rev-parse','HEAD:'+prefix).toString().trim(),tree);
 const records=git('ls-tree','--full-tree','-r','-z',tree).toString('utf8').split('\0').filter(Boolean);
 assert.equal(records.length,53);
 for(const entry of records){const [meta,name]=entry.split('\t'),[mode,type,blob]=meta.split(' ');assert.equal(mode,'100644');assert.equal(type,'blob');assert(!name.includes('..'));const b=git('cat-file','blob',blob);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),blob);const dest=path.join(runtime,name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,b);files.push({name,blob,bytes:b.length,sha256:sha(b)})}
 assert.equal(files.reduce((n,x)=>n+x.bytes,0),641872);
 assert.equal(files.find(x=>x.name==='dist/security-resistor-inspection.js').sha256,'defbe8cb42930bab6107de65309a2ec7de7721f7eb74b3f63e94538b8ec30507');
 results.push({name:'exact raw candidate tree and 53 source blobs',pass:true});save();
 const browser=await chromium.launch({channel:'msedge',headless:true});report.browser=browser.version();save();

 if(process.argv.includes('--deol-only')){
  report.scope='Exact SEC candidate; only two pending DEOL visible-text checks; earlier CGI and module checks not rerun';
  report.deol=[];save();
  try{for(const width of [1280,390]){
   const ctx=await browser.newContext({viewport:{width,height:900},offline:true,deviceScaleFactor:1});
   try{
    await ctx.route(/^https?:\/\//,r=>r.abort());
    const p=await ctx.newPage();p.setDefaultTimeout(12000);
    p.on('pageerror',e=>errors.push({width,kind:'pageerror',message:String(e)}));
    p.on('console',m=>{if(m.type()==='error')errors.push({width,kind:'console',message:m.text()})});
    p.on('requestfailed',r=>errors.push({width,kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
    const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const state={width};report.deol.push(state);
    await check(width+' device switch and actual DEOL 5600 to 11200',async()=>{
     await p.goto(pathToFileURL(path.join(runtime,'dist/security-intrusion.html')).href,{waitUntil:'load'});
     assert(p.url().startsWith('file:'));
     await p.locator('#deol').click();
     await p.locator('#live-device').selectOption('r1');
     const panel=p.locator('#sec-resistor-inspection'),details=panel.locator('details'),live=p.locator('#sec-r-live');
     if(!await details.evaluate(e=>e.open))await panel.locator('summary').click();
     await live.waitFor({state:'visible'});await frame();
     state.normal=await live.innerText();assert.match(state.normal,/5600 Ω/);
     await live.screenshot({path:path.join(ev,width+'-deol-5600.png'),animations:'disabled'});
     await p.locator('#live-device').selectOption('door');
     assert.equal(await panel.isVisible(),false);
     await p.locator('#live-art-actions button').filter({hasText:'Sanal algıyı tetikle'}).click();
     await p.locator('#live-device').selectOption('r1');
     state.closed=!(await details.evaluate(e=>e.open));assert.equal(state.closed,true);
     state.closedText=await live.textContent();assert.match(state.closedText,/11200 Ω/);
     await panel.locator('summary').click();
     await live.waitFor({state:'visible'});await frame();
     state.open=await details.evaluate(e=>e.open);assert.equal(state.open,true);
     state.visible=await live.isVisible();assert.equal(state.visible,true);
     state.alarm=await live.innerText();assert.match(state.alarm,/11200 Ω/);
     await live.screenshot({path:path.join(ev,width+'-deol-11200-visible.png'),animations:'disabled'});
     await live.scrollIntoViewIfNeeded();
     await p.screenshot({path:path.join(ev,width+'-deol-11200.png'),animations:'disabled'});
     assert.equal(errors.filter(e=>e.width===width).length,0,JSON.stringify(errors.filter(e=>e.width===width)));
    });
   }finally{await ctx.close();save()}
  }}finally{await browser.close()}
  return;
 }
 const expected={
 'exterior-normal':'a3dabb180b95870a9f683a3cdbf8945c7f682ec1a2fa513a66aea786914e2b04',
 'exterior-technical':'35b8b6c3f7ddae6b871e30d64961e5779d1b1ff922c2ed0c4666990db5bbf8bd',
 'axial-normal':'7cb917232b23ef0b4435e4070b7b1383c1cef783b8c480a0e2a0d8d264a54a1e',
 'axial-technical':'2b231ee848ca84a12cd4cb744a469bdc7da680d880eaa4c18931056b04401cc7',
 'transverse-normal':'39b919fdd3e4698e67e84e57c054f73be72112aac836901b61f17d19b0ce7f7a',
 'transverse-technical':'a690492d9846abbfae98074398ee9de4df3f0a7559c98284a55c8c449551ff52',
 'quarter-normal':'c79b2b744df97187fc037316b9778f1a9f77ac616bc6d1f05e4f45bc9afa465f',
 'quarter-technical':'4591a165265cbbc73d19b4b5265dede36c6a9ff3661fe9541b55b784a674aef0'};
 try{for(const width of [1280,390]){
  const ctx=await browser.newContext({viewport:{width,height:900},offline:true,deviceScaleFactor:1});
  await ctx.route(/^https?:\/\//,r=>r.abort());
  const p=await ctx.newPage();p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push({width,kind:'pageerror',url:p.url(),message:String(e)}));
  p.on('console',m=>{if(m.type()==='error')errors.push({width,kind:'console',url:p.url(),message:m.text()})});
  p.on('requestfailed',r=>errors.push({width,kind:'requestfailed',url:r.url(),message:r.failure()?.errorText}));
  const goto=async n=>{await p.goto(pathToFileURL(path.join(runtime,n)).href,{waitUntil:'load'});assert(p.url().startsWith('file:'))};
  const shot=async name=>p.screenshot({path:path.join(ev,width+'-'+name+'.png'),animations:'disabled'});
  await check(width+' launcher and four links',async()=>{await goto('SEC-BASLAT.html');assert.equal(await p.locator('a[href^="dist/security-"]').count(),4);await shot('launcher')});
  for(const [name,selector] of [['academy','#tracks'],['studio','#fire-live-device'],['access','#access-live-device']]){
   await check(width+' '+name+' actual offline page initialized',async()=>{await goto('dist/security-'+name+'.html');await p.locator(selector).waitFor({state:'visible'});assert(await p.locator(selector).evaluate(e=>e.children.length>0||e.textContent.trim().length>0));await shot(name)})
  }
  let ready=false;
  await check(width+' DEOL live resistor opens',async()=>{await goto('dist/security-intrusion.html');await p.locator('#deol').click();await p.locator('#live-device').selectOption('r1');await p.locator('#sec-resistor-inspection summary').click();await p.locator('#sec-r-stats').filter({hasText:'Görünür katman:'}).waitFor();assert.match(await p.locator('#sec-r-live').innerText(),/5600 Ω/);ready=true;await shot('deol')});
  if(ready){
   const frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   for(const profile of ['exterior','axial','transverse','quarter'])for(const mode of ['normal','technical']){
    await check(width+' '+profile+' '+mode+' actual canvas',async()=>{
      await p.locator('#sec-r-profile').selectOption(profile);await p.locator('#sec-r-mode').selectOption(mode);await frame();
      const data=await p.evaluate(({profile,mode})=>{const c=document.getElementById('sec-r-canvas'),actual=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const ref=window.DTSResistorInspection.raster({width:c.width,height:c.height,profile,mode,lighting:'rough',yaw:profile==='transverse'?55:18,pitch:profile==='transverse'?-14:-22,selected:0});let diff=0,max=0,s='';for(let i=0;i<actual.length;i++){const d=Math.abs(actual[i]-ref.rgba[i]);if(d)diff++;max=Math.max(max,d)}for(let i=0;i<actual.length;i+=8192)s+=String.fromCharCode(...actual.subarray(i,i+8192));const rect=c.getBoundingClientRect();return {b64:btoa(s),diff,max,visible:ref.visible,boundaries:ref.boundaries,workBytes:ref.workBytes,canvasWidth:rect.width,canvasHeight:rect.height,viewport:innerWidth}}, {profile,mode});
      const hash=sha(Buffer.from(data.b64,'base64'));delete data.b64;renders.push({width,profile,mode,hash,reference:expected[profile+'-'+mode],...data});assert.equal(data.diff,0);assert.equal(data.workBytes,1152000);assert.equal(data.visible.length,profile==='exterior'?3:5);assert.equal(data.boundaries,mode==='normal'?0:({exterior:576,axial:4464,transverse:1393,quarter:5414})[profile]);assert.equal(hash,expected[profile+'-'+mode]);assert(data.canvasWidth>0&&data.canvasWidth<=width);await p.locator('#sec-r-canvas').screenshot({path:path.join(ev,width+'-'+profile+'-'+mode+'.png'),animations:'disabled'});
    })
   }
   await check(width+' visible layer selection and reset',async()=>{await p.locator('#sec-r-profile').selectOption('axial');await p.locator('#sec-r-mode').selectOption('technical');await frame();const b=p.locator('#sec-resistor-inspection button[data-layer="1"]');await b.click();await frame();assert.equal(await b.getAttribute('aria-pressed'),'true');assert.match(await p.locator('#sec-r-info').innerText(),/Seramik/);await p.locator('#sec-resistor-inspection button').filter({hasText:'Görünümü sıfırla'}).click();await frame();assert.equal(await p.locator('#sec-r-mode').inputValue(),'normal');assert.equal(await b.getAttribute('aria-pressed'),'false')});
   await check(width+' device switch and actual DEOL 5600 to 11200',async()=>{await p.locator('#live-device').selectOption('door');assert.equal(await p.locator('#sec-resistor-inspection').isVisible(),false);await p.locator('#live-art-actions button').filter({hasText:'Sanal algıyı tetikle'}).click();await p.locator('#live-device').selectOption('r1');const live=p.locator('#sec-r-live');assert.match(await live.textContent(),/11200 Ω/);await p.locator('#sec-resistor-inspection summary').click();await live.waitFor({state:'visible'});await frame();assert.match(await live.innerText(),/11200 Ω/);await shot('deol-11200')});
  }else results.push({name:width+' dependent canvas and DEOL tests',pass:false,error:'Prerequisite failed; not run'});
  await check(width+' zero page errors and failed resources',async()=>assert.equal(errors.filter(e=>e.width===width).length,0,JSON.stringify(errors.filter(e=>e.width===width))));
  await ctx.close();save()
 }}finally{await browser.close()}
}
main().catch(e=>{results.push({name:'runner infrastructure',pass:false,error:String(e.stack||e)});console.error(e)}).finally(()=>{report.pass=results.length>0&&results.every(x=>x.pass);save();if(!report.pass)process.exitCode=1});
