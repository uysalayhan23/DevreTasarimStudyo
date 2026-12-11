'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const dir=__dirname,product=path.join(dir,'product'),ev=path.join(dir,'evidence'),html=path.join(product,'index.html');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const expected='15275be1ab855fd477f48eabb47578ecb6e71af435541c724e6cadab415dfcad';
const bat=Buffer.from([
'@echo off','setlocal','set "HTML=%~dp0index.html"','if not exist "%HTML%" (',
'  echo DTS LAB K4: index.html bulunamadi.','  exit /b 2',')',
'set "EDGE=%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe"',
'if not exist "%EDGE%" set "EDGE=%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe"',
'if not exist "%EDGE%" set "EDGE=%LOCALAPPDATA%\\Microsoft\\Edge\\Application\\msedge.exe"',
'if exist "%EDGE%" (',
'  start "" "%EDGE%" --no-first-run --no-default-browser-check --user-data-dir="%TEMP%\\DTS-LAB-K4-Edge" --new-window "%HTML%"',
') else (','  start "" "%HTML%"',')','exit /b %errorlevel%',''
].join('\r\n'),'ascii');
assert.equal(sha(fs.readFileSync(html)),expected);
assert.equal(sha(bat),'696f4b7159664b082dcad93141c04c2fb56a0f1fbf9eba32cd3b4594b3dc90a4');
fs.copyFileSync(path.join(product,'BASLAT.bat'),path.join(ev,'BASLAT-original.bat'));
fs.writeFileSync(path.join(product,'BASLAT.bat'),bat);
const r={platform:process.platform,sourceSha256:expected,launcherSha256:sha(bat),browserVersion:null,headless:false,offline:true,status:'FAIL',errors:[],externalRequests:[]};
(async()=>{let browser,context;
try{
assert.equal(process.platform,'win32');
browser=await chromium.launch({channel:'msedge',headless:false,args:['--no-first-run','--no-default-browser-check']});r.browserVersion=browser.version();
context=await browser.newContext({offline:true,viewport:{width:1440,height:1000}});
const page=await context.newPage();page.on('pageerror',e=>r.errors.push(String(e)));page.on('request',q=>{if(/^https?:/i.test(q.url()))r.externalRequests.push(q.url())});
await page.goto(pathToFileURL(html).href,{waitUntil:'load'});
assert.equal(page.url(),pathToFileURL(html).href);
await page.frameLocator('iframe[title="Asenkron motor"]').locator('#motor-run').waitFor({state:'visible'});
assert.equal(await page.locator('iframe').count(),1);
assert.equal(await page.locator('[data-page]').count(),3);
assert.equal(await page.locator('[data-page=motor]').getAttribute('aria-pressed'),'true');
r.initialFrames=1;r.navigationButtons=3;
await page.screenshot({path:path.join(ev,'correct-initial-file.png')});
assert.equal(r.errors.length,0);assert.equal(r.externalRequests.length,0);
r.status='PASS';
}catch(e){r.errors.push(String(e.stack||e));}
finally{if(context)await context.close();if(browser)await browser.close();fs.writeFileSync(path.join(ev,'correct-initial-file.json'),JSON.stringify(r,null,2));console.log(JSON.stringify(r,null,2));if(r.status!=='PASS')process.exitCode=1;}
})().catch(e=>{console.error(e);process.exitCode=1});
