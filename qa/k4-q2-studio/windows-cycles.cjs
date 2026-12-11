'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const product=path.join(__dirname,'product'),ev=path.join(__dirname,'evidence'),html=path.join(product,'index.html');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const proof=JSON.parse(fs.readFileSync(path.join(product,'kanit/cycles/acceptance.json'),'utf8'));
const report={status:'FAIL',platform:process.platform,sourceSha256:sha(fs.readFileSync(html)),browserVersion:null,images:[],errors:[],externalRequests:[]};
(async()=>{let browser,ctx;
try{
assert.equal(process.platform,'win32');
assert.equal(report.sourceSha256,proof.index_sha256);
assert.equal(sha(fs.readFileSync(path.join(product,'BASLAT.bat'))),'696f4b7159664b082dcad93141c04c2fb56a0f1fbf9eba32cd3b4594b3dc90a4');
browser=await chromium.launch({channel:'msedge',headless:false,args:['--no-first-run','--no-default-browser-check']});
report.browserVersion=browser.version();
ctx=await browser.newContext({offline:true,viewport:{width:1440,height:1000}});
const page=await ctx.newPage();page.setDefaultTimeout(25000);
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('request',q=>{if(/^https?:/i.test(q.url()))report.externalRequests.push(q.url())});
await page.goto(pathToFileURL(html).href,{waitUntil:'load'});
assert.equal(page.url(),pathToFileURL(html).href);
assert.equal(await page.locator('iframe').count(),1);
const titles={motor:'Asenkron motor',trafo:'Transformatörler',zigzag:'Zigzag terminal atölyesi'};
const order={motor:['motor','motor-detail','abb'],trafo:['trafo','trafo-detail'],zigzag:['zigzag']};
for(const [key,images] of Object.entries(order)){
 await page.locator('[data-page="'+key+'"]').click();
 const frame=page.frameLocator('iframe[title="'+titles[key]+'"]');
 const imgs=frame.locator('figure.k4-cgi img');
 await imgs.first().waitFor({state:'attached'});
 for(const sel of ['details.k4-detail','details.k4-manufacturer']){
 const d=frame.locator(sel);if(await d.count()&&!(await d.evaluate(e=>e.open)))await d.locator('summary').click();
 }
 assert.equal(await imgs.count(),images.length);
 for(let i=0;i<images.length;i++){
 const name=images[i],im=imgs.nth(i),r=await im.evaluate(async e=>{await e.decode();return {width:e.naturalWidth,height:e.naturalHeight,src:e.getAttribute('src')}});
 assert.deepEqual([r.width,r.height],[3840,2496]);
 assert.match(r.src,/^data:image\/jpeg;base64,/);
 const bytes=Buffer.from(r.src.split(',')[1],'base64');
 assert.equal(sha(bytes),proof.six_native_cycles_images[name].sha256);
 await im.scrollIntoViewIfNeeded();assert(await im.isVisible());
 await im.screenshot({path:path.join(ev,name+'.png')});
 report.images.push({name,width:r.width,height:r.height,sha256:sha(bytes)});
 }
}
assert.equal(report.images.length,6);assert.equal(report.errors.length,0);assert.equal(report.externalRequests.length,0);
report.status='PASS';
}catch(e){report.errors.push(String(e.stack||e))}
finally{if(ctx)await ctx.close();if(browser)await browser.close();fs.writeFileSync(path.join(ev,'cycles-windows.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(report.status!=='PASS')process.exitCode=1}
})().catch(e=>{console.error(e);process.exitCode=1});
