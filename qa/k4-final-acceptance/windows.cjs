'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const dir=__dirname, ev=path.join(dir,'evidence'), html=path.join(dir,'product','index.html');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const report={platform:process.platform,sourceSha256:sha(fs.readFileSync(html)),browserVersion:null,headless:false,offline:true,cases:[],images:[],errors:[],externalRequests:[]};
const titles={motor:'Asenkron motor',trafo:'Transformatörler',zigzag:'Zigzag terminal atölyesi'};
const save=()=>fs.writeFileSync(path.join(ev,'windows-edge.json'),JSON.stringify(report,null,2));
(async()=>{let browser,ctx,page;
try{
 assert.equal(process.platform,'win32');
 assert.equal(report.sourceSha256,'15275be1ab855fd477f48eabb47578ecb6e71af435541c724e6cadab415dfcad');
 browser=await chromium.launch({channel:'msedge',headless:false,args:['--no-first-run','--no-default-browser-check']});
 report.browserVersion=browser.version();
 ctx=await browser.newContext({offline:true,acceptDownloads:true,viewport:{width:1440,height:1000}});
 page=await ctx.newPage();page.setDefaultTimeout(15000);
 page.on('pageerror',e=>report.errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 page.on('request',r=>{if(/^https?:/i.test(r.url()))report.externalRequests.push(r.url())});
 const frame=k=>page.frameLocator('iframe[title="'+titles[k]+'"]');
 const nav=async k=>{await page.locator('[data-page="'+k+'"]').click();await page.locator('iframe[title="'+titles[k]+'"]').waitFor({state:'visible'});return frame(k)};
 const check=async(name,fn)=>{try{await fn();report.cases.push({name,status:'PASS'})}catch(e){report.cases.push({name,status:'FAIL',error:String(e.stack||e)});try{await page.screenshot({path:path.join(ev,name+'-FAIL.png')})}catch{}}finally{save()}};
 await check('exact-file-start',async()=>{await page.goto(pathToFileURL(html).href,{waitUntil:'load'});assert.equal(page.url(),pathToFileURL(html).href);assert.equal(await page.locator('iframe').count(),3);await frame('motor').locator('#motor-run').waitFor({state:'visible'});await page.screenshot({path:path.join(ev,'exact-file-start.png')})});
 for(const [k,n] of Object.entries({motor:3,trafo:2,zigzag:1})){
  await check(k+'-cgi',async()=>{const f=await nav(k);
   for(const sel of ['details.k4-detail','details.k4-manufacturer']){const d=f.locator(sel);if(await d.count()){if(!(await d.evaluate(e=>e.open)))await d.locator('summary').click();assert(await d.evaluate(e=>e.open));}}
   const imgs=f.locator('figure.k4-cgi img');assert.equal(await imgs.count(),n);
   for(let i=0;i<n;i++){const im=imgs.nth(i);const dim=await im.evaluate(async e=>{await e.decode();return {width:e.naturalWidth,height:e.naturalHeight,src:e.getAttribute('src').slice(0,25)}});assert.equal(dim.width,i===0?1600:2000);assert.equal(dim.height,i===0?1040:1300);assert.match(dim.src,/^data:image\//);await im.scrollIntoViewIfNeeded();assert(await im.isVisible());await im.screenshot({path:path.join(ev,k+'-cgi-'+i+'.png')});report.images.push({module:k,index:i,...dim});}
   if(k==='motor'){await f.locator('#motor-run').waitFor({state:'visible'});}
   if(k==='trafo'){await f.locator('#trafo-export').waitFor({state:'visible'});}
   if(k==='zigzag'){await f.locator('#study-zig-11').click();assert.match(await f.locator('#zig-results').textContent(),/Yzn11/);assert.equal(await f.locator('#zig-wires button').count(),9);}
  });
 }
 await check('offline-glb',async()=>{const f=await nav('motor'),d=f.locator('details.k4-manufacturer');if(!(await d.evaluate(e=>e.open)))await d.locator('summary').click();assert.equal(await d.locator('svg circle').count(),6);const [dl]=await Promise.all([page.waitForEvent('download'),d.locator('a[download]').click()]);const dest=path.join(ev,'ABB-M3AA-090LD-reference.glb');await dl.saveAs(dest);assert.equal(sha(fs.readFileSync(dest)),'7960899ec31b0ac0647e419763e45eb4a0f8eb9f1b9b7c42d407bc86e5f3e737');await d.locator('summary').click();assert.equal(await d.evaluate(e=>e.open),false);});
}catch(e){report.errors.push(String(e.stack||e));}
finally{try{if(ctx)await ctx.close();if(browser)await browser.close()}catch(e){report.errors.push(String(e))}
report.pass=report.cases.length===5&&report.cases.every(c=>c.status==='PASS')&&report.images.length===6&&!report.errors.length&&!report.externalRequests.length;save();console.log(JSON.stringify(report,null,2));if(!report.pass)process.exitCode=1;
}})().catch(e=>{console.error(e);process.exitCode=1});
