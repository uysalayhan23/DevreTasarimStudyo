'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url'),{execFile,spawn}=require('node:child_process'),{promisify}=require('node:util'),{chromium}=require('playwright');
const exec=promisify(execFile),root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
const report={candidate:'8b552c4ee468040de6b56f65c3b7d50dcf5c1436',distTree:'4212ed314831f641a9a932dda9d429ede8c960ac',priorRun:48717718875,priorPassesPreserved:7,platform:process.platform,checks:[],errors:[],requests:[],scope:'Only three pending native checks; prior Edge 7/7 preserved.'};
const assert=(v,m)=>{if(!v)throw Error(m)};
const flush=()=>fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));
const check=async(name,fn)=>{try{const evidence=await fn();report.checks.push({name,pass:true,evidence});console.log('PASS '+name)}catch(e){report.checks.push({name,pass:false,error:String(e.stack||e)});console.error('FAIL '+name+': '+e.message)}finally{flush()}};
const ps=async(s,env={},timeout=40000)=>{const r=await exec('powershell.exe',['-NoProfile','-NonInteractive','-Command',s],{env:{...process.env,...env},timeout,maxBuffer:1024*1024,windowsHide:true});return r.stdout.trim()};
const launcher=String.raw`
$ErrorActionPreference='Stop'
$before=@(Get-Process msedge -ErrorAction SilentlyContinue | Where-Object {$_.MainWindowTitle -like '*Devre Tasar*'})
if($before.Count -gt 0){throw 'Pre-existing DTS Edge window prevents independent launcher proof'}
Remove-Item Env:DTS_LAUNCHER_TEST -ErrorAction SilentlyContinue
$p=Start-Process cmd.exe -ArgumentList '/d','/c','call','BASLAT.bat' -WorkingDirectory $env:ANA_ROOT -RedirectStandardOutput (Join-Path $env:ANA_OUT 'launcher-stdout.log') -RedirectStandardError (Join-Path $env:ANA_OUT 'launcher-stderr.log') -PassThru
try {
 $deadline=(Get-Date).AddSeconds(110)
 do {
  $p.Refresh()
  $wins=@(Get-Process msedge -ErrorAction SilentlyContinue | Where-Object {$_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*Devre Tasar*'})
  if($p.HasExited){break}
  Start-Sleep -Milliseconds 500
 }while((Get-Date) -lt $deadline)
 if(-not $p.HasExited){throw 'Normal launcher did not exit within 110s; inspect captured launcher logs'}
 $p.WaitForExit()
 if($p.ExitCode -ne 0){throw "Normal launcher exit $($p.ExitCode)"}
 $wins=@(Get-Process msedge -ErrorAction SilentlyContinue | Where-Object {$_.MainWindowTitle -like '*Devre Tasar*'})
 if($wins.Count -eq 0){throw 'No actual Edge DTS window'}
 $e=@{exit=$p.ExitCode;windows=@($wins|ForEach-Object {@{pid=$_.Id;title=$_.MainWindowTitle;handle=$_.MainWindowHandle.ToInt64()}});session=$p.SessionId;mode='normal BASLAT.bat, not smoke'}
 $e|ConvertTo-Json -Depth 5
 try {
  Add-Type -AssemblyName System.Windows.Forms,System.Drawing
  $bounds=[Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bmp=New-Object Drawing.Bitmap($bounds.Width,$bounds.Height);$g=[Drawing.Graphics]::FromImage($bmp)
  $g.CopyFromScreen($bounds.Location,[Drawing.Point]::Empty,$bounds.Size)
  $bmp.Save((Join-Path $env:ANA_OUT '08-native-launcher.png'),[Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose();$bmp.Dispose()
 } catch { Write-Warning "Desktop capture unavailable: $_" }
 foreach($w in $wins){[void]$w.CloseMainWindow()}
} finally {if(-not $p.HasExited){$p.Kill()}}
`;
const permission=String.raw`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
$ae=[Windows.Automation.AutomationElement];$scope=[Windows.Automation.TreeScope]
$c=New-Object Windows.Automation.PropertyCondition($ae::ControlTypeProperty,[Windows.Automation.ControlType]::Button)
$end=(Get-Date).AddSeconds(12)
do {
 foreach($w in $ae::RootElement.FindAll($scope::Children,[Windows.Automation.Condition]::TrueCondition)){
  try{$proc=Get-Process -Id $w.Current.ProcessId -ErrorAction Stop}catch{continue}
  if($proc.ProcessName -ne 'msedge' -or $w.Current.IsOffscreen){continue}
  $buttons=$w.FindAll($scope::Descendants,$c)
  foreach($bt in $buttons){
   if($bt.Current.IsOffscreen -or $bt.Current.Name -notmatch '^(Allow|Allow this time|Allow editing|Allow changes|Allow access)$'){continue}
   # Only invoke permission button in the isolated test Edge process with known fixture.
   $name=$bt.Current.Name
   $bt.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke()
   @{permissionButton=$name;pid=$proc.Id}|ConvertTo-Json;exit 0
  }
 }
 Start-Sleep -Milliseconds 400
}while((Get-Date) -lt $end)
'No permission prompt located'
`;
const url=pathToFileURL(path.join(root,'dist','index.html')).href;
let browser,ctx,page,edgeProcess;
async function start(b){
 if(ctx)await ctx.close();
 ctx=await b.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
 await ctx.route(/^https?:\/\//,r=>{report.requests.push(r.request().url());return r.abort()});
 page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(e.message));page.on('requestfailed',r=>{if(r.url().startsWith('file:'))report.errors.push('LOCAL REQUEST FAILED '+r.url())});
 page.on('dialog',async d=>{(report.dialogs??=[]).push({type:d.type(),message:d.message()});if(d.type()==='beforeunload')await d.accept();else await d.dismiss()});
 await page.goto(url,{waitUntil:'load',timeout:60000});await page.waitForFunction(()=>window.DTSStudio&&window.DTSEditor,{},{timeout:30000});await page.evaluate(async()=>{await DTSStudio.ready});
 const a=page.locator('#safetyAcknowledge');if(await a.isVisible())await a.click();await page.locator('#dashboard').waitFor({state:'visible'});
}
const shot=async n=>{await page.screenshot({path:path.join(out,n+'.png')});return n+'.png'};
async function named(mode,name){await page.locator('[data-new-mode="'+mode+'"]').click();await page.locator('#newProjectName').fill(name);await page.locator('#modalConfirm').click();await page.locator('#modal').waitFor({state:'hidden'});await page.waitForFunction(([m,n])=>!DTSStudio.isHome&&DTSEditor.getProject().workspaceMode===m&&DTSEditor.getProject().name===n,[mode,name]);}
(async()=>{try{
 assert(process.platform==='win32','Not Windows');
 await check('normal BASLAT.bat and actual Windows Edge window',async()=>{const s=await ps(launcher,{ANA_ROOT:root,ANA_OUT:out},125000);fs.writeFileSync(path.join(out,'native-launcher.log'),s);const ev=JSON.parse(s);assert(ev.exit===0&&ev.windows.some(w=>w.handle>0),'launcher evidence missing');return ev});
 let nativeReady=false,fixture,id;
 await check('actual Windows native open picker and disk project import',async()=>{const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'r60-edge-'));
 const edge= [path.join(process.env['ProgramFiles(x86)']||'C:\\Program Files (x86)','Microsoft','Edge','Application','msedge.exe'),path.join(process.env.ProgramFiles||'C:\\Program Files','Microsoft','Edge','Application','msedge.exe')].find(x=>fs.existsSync(x));
 assert(edge,'Edge executable missing');
 edgeProcess=spawn(edge,['--user-data-dir='+profile,'--remote-debugging-port=0','--no-first-run','--no-default-browser-check','--disable-background-mode','about:blank'],{stdio:'ignore',windowsHide:false});
 const portfile=path.join(profile,'DevToolsActivePort');for(let i=0;i<100&&!fs.existsSync(portfile);i++)await new Promise(r=>setTimeout(r,250));
 assert(fs.existsSync(portfile),'Edge DevTools port missing');
 browser=await chromium.connectOverCDP('http://127.0.0.1:'+fs.readFileSync(portfile,'utf8').split(/\r?\n/)[0]);
 await start(browser);assert(await page.evaluate(()=>typeof window.showOpenFilePicker==='function'),'Native File System Access picker unavailable');const p=await page.evaluate(()=>{const p=DTSProjects.editableCopy(DTSProjects.validate(DTSProjects.migrate(JSON.parse(JSON.stringify(DTSEnergy37R7.catalog['plc-r37r7-transfer'])))));p.name='R60 Native File Fixture';return DTSProjects.clean(p)});id=p.projectId;const dir=fs.mkdtempSync(path.join(process.env.RUNNER_TEMP||require('node:os').tmpdir(),'ana-r60-'));fixture=path.join(dir,'native-open.odsdevre');fs.writeFileSync(fixture,JSON.stringify(p,null,2));const pick=exec('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'r60-source-repair','native-picker.ps1'),'-Fixture',fixture,'-BrowserPid',String(edgeProcess.pid)],{timeout:55000,maxBuffer:1048576}).then(r=>r.stdout.trim());const [,raw]=await Promise.all([page.locator('#dashboardOpen').click({timeout:50000}),pick]);const ev=JSON.parse(raw);assert(ev.handle>0&&ev.method==='Win32 native dialog'&&ev.chosen===fixture,'wrong native picker proof');await page.waitForFunction(id=>!DTSStudio.isHome&&DTSEditor.getProject().projectId===id,id,{timeout:20000});await page.waitForFunction(()=>!document.querySelector('#saveBtn').disabled);nativeReady=true;return {...ev,prerequisiteOnly:true}});
 await check('actual disk save to opened native project file',async()=>{assert(nativeReady,'Native open prerequisite did not pass');const prior=crypto.createHash('sha256').update(fs.readFileSync(fixture)).digest('hex');await page.evaluate(()=>{const p=DTSEditor.getProject();p.components.find(x=>x.id==='tx').r7Period=.321;DTSEditor.changed()});const perm=ps(permission,{},20000).catch(e=>String(e));await page.locator('#saveBtn').click();let result=null;for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,300));try{const v=JSON.parse(fs.readFileSync(fixture,'utf8'));if(v.projectId===id&&v.components.find(x=>x.id==='tx')?.r7Period===.321){result=v;break}}catch{}}const permissionLog=await perm;const state=await page.evaluate(()=>({text:document.body.innerText.slice(-12000),buttonDisabled:document.querySelector('#saveBtn')?.disabled,projectId:DTSEditor.getProject().projectId,period:DTSEditor.getProject().components.find(x=>x.id==='tx')?.r7Period,active: navigator.userActivation?.isActive}));fs.writeFileSync(path.join(out,'save-diagnostics.json'),JSON.stringify({permissionLog,state,fixture,actual:JSON.parse(fs.readFileSync(fixture,'utf8'))},null,2));await shot('10-save-outcome');assert(result,'Actual file on disk was not updated; see save-diagnostics.json');const after=crypto.createHash('sha256').update(fs.readFileSync(fixture)).digest('hex');assert(prior!==after,'Disk bytes unchanged');fs.copyFileSync(fixture,path.join(out,'native-saved.odsdevre'));await shot('10-native-saved');return {prior,after,period:.321,permissionLog}});
 }catch(e){report.fatal=String(e.stack||e)}finally{try{await ctx?.close();await browser?.close();edgeProcess?.kill()}catch{}flush();console.log(JSON.stringify(report,null,2));if(report.checks.length!==3||report.checks.some(x=>!x.pass)||report.errors.length||report.requests.length||report.fatal)process.exitCode=1}})();
