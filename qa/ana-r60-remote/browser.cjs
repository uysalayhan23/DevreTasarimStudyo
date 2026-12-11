'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url'),{execFile}=require('node:child_process'),{promisify}=require('node:util'),{chromium}=require('playwright');
const exec=promisify(execFile),root=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
const report={candidate:'8b552c4ee468040de6b56f65c3b7d50dcf5c1436',distTree:'4212ed314831f641a9a932dda9d429ede8c960ac',priorRun:48717718875,priorPassesPreserved:4,platform:process.platform,checks:[],errors:[],requests:[],scope:'Only three pending Edge scenarios and actual Windows launcher, native file picker and disk save; prior tests not repeated as acceptance checks.'};
const assert=(v,m)=>{if(!v)throw Error(m)};
const flush=()=>fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));
const check=async(name,fn)=>{try{const evidence=await fn();report.checks.push({name,pass:true,evidence});console.log('PASS '+name)}catch(e){report.checks.push({name,pass:false,error:String(e.stack||e)});console.error('FAIL '+name+': '+e.message)}finally{flush()}};
const ps=async(s,env={},timeout=40000)=>{const r=await exec('powershell.exe',['-NoProfile','-NonInteractive','-Command',s],{env:{...process.env,...env},timeout,maxBuffer:1024*1024,windowsHide:true});return r.stdout.trim()};
const launcher=String.raw`
$ErrorActionPreference='Stop'
$before=@(Get-Process msedge -ErrorAction SilentlyContinue | Where-Object {$_.MainWindowTitle -like '*Devre Tasar*'})
if($before.Count -gt 0){throw 'Pre-existing DTS Edge window prevents independent launcher proof'}
Remove-Item Env:DTS_LAUNCHER_TEST -ErrorAction SilentlyContinue
$p=Start-Process cmd.exe -ArgumentList '/d','/c','call','BASLAT.bat' -WorkingDirectory $env:ANA_ROOT -PassThru
try {
 if(-not $p.WaitForExit(45000)){throw 'Normal launcher did not exit'}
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
const picker=String.raw`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
$ae=[Windows.Automation.AutomationElement];$scope=[Windows.Automation.TreeScope]
$cond=New-Object Windows.Automation.PropertyCondition($ae::ClassNameProperty,'#32770')
$deadline=(Get-Date).AddSeconds(18)
do {
 $dialogs=$ae::RootElement.FindAll($scope::Children,$cond)
 foreach($d in $dialogs){
  try{$proc=Get-Process -Id $d.Current.ProcessId -ErrorAction Stop}catch{continue}
  if($proc.ProcessName -ne 'msedge' -or $d.Current.IsOffscreen){continue}
  $editCond=New-Object Windows.Automation.PropertyCondition($ae::ControlTypeProperty,[Windows.Automation.ControlType]::Edit)
  $edits=$d.FindAll($scope::Descendants,$editCond)
  $edit=$null
  foreach($x in $edits){if($x.Current.AutomationId -eq '1148' -or $x.Current.Name -match '^File name'){ $edit=$x;break }}
  if(-not $edit){continue}
  $buttonCond=New-Object Windows.Automation.PropertyCondition($ae::AutomationIdProperty,'1')
  $button=$d.FindFirst($scope::Descendants,$buttonCond)
  if(-not $button){continue}
  $v=$edit.GetCurrentPattern([Windows.Automation.ValuePattern]::Pattern)
  $v.SetValue($env:ANA_FILE)
  $e=@{dialog=$d.Current.Name;process=$proc.ProcessName;pid=$proc.Id;edit=$edit.Current.AutomationId;button=$button.Current.Name;chosen=$v.Current.Value}
  $button.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke()
  $e|ConvertTo-Json;exit 0
 }
 Start-Sleep -Milliseconds 300
}while((Get-Date) -lt $deadline)
throw 'Actual Edge Windows file picker was not located via UI Automation'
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
let browser,ctx,page;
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
 await check('normal BASLAT.bat and actual Windows Edge window',async()=>{const s=await ps(launcher,{ANA_ROOT:root,ANA_OUT:out},55000);fs.writeFileSync(path.join(out,'native-launcher.log'),s);assert(s.includes('"exit": 0'),'launcher evidence missing');return s});
 browser=await chromium.launch({channel:'msedge',headless:true});report.browser=browser.version();
 await check('pending control dashboard click with named project confirmation',async()=>{await start(browser);await named('control','R60 Kumanda Kabul');await page.locator('#viewport').waitFor({state:'visible'});return await shot('02-control')});
 await check('pending R7 RUN and STOP visible toolbar',async()=>{await start(browser);await page.evaluate(()=>DTSStudio.load(DTSProjects.editableCopy(DTSProjects.validate(DTSProjects.migrate(JSON.parse(JSON.stringify(DTSEnergy37R7.catalog['plc-r37r7-transfer'])))))));const modal=page.locator('#modal');if(await modal.isVisible()){assert((await page.locator('#modalTitle').innerText()).includes('Eski PNP'),'Unexpected modal');await page.locator('#modalConfirm').click()}await page.locator('#simulateBtn').click();await page.waitForFunction(()=>DTSEditor.running&&!!DTSEditor.getProject()._energy37r7Readout,{},{timeout:12000});await shot('03-running');await page.locator('#simulateBtn').click();await page.waitForFunction(()=>!DTSEditor.running&&!DTSEditor.getProject()._energy37r7State);return await shot('04-stopped')});
 await check('pending panel dashboard click with named project confirmation',async()=>{await start(browser);await named('panel','R60 Pano Kabul');await page.locator('#panelWorkspace').waitFor({state:'visible'});return await shot('06-panel')});
 await ctx?.close();ctx=null;await browser.close();browser=null;
 let nativeReady=false,fixture,id;
 await check('actual Windows native open picker and disk project import',async()=>{browser=await chromium.launch({channel:'msedge',headless:false});await start(browser);assert(await page.evaluate(()=>typeof window.showOpenFilePicker==='function'),'Native File System Access picker unavailable');const p=await page.evaluate(()=>{const p=DTSProjects.editableCopy(DTSProjects.validate(DTSProjects.migrate(JSON.parse(JSON.stringify(DTSEnergy37R7.catalog['plc-r37r7-transfer'])))));p.name='R60 Native File Fixture';return DTSProjects.clean(p)});id=p.projectId;const dir=fs.mkdtempSync(path.join(process.env.RUNNER_TEMP||require('node:os').tmpdir(),'ana-r60-'));fixture=path.join(dir,'native-open.odsdevre');fs.writeFileSync(fixture,JSON.stringify(p,null,2));const pick=ps(picker,{ANA_FILE:fixture},25000);await page.locator('#dashboardOpen').click();const ev=JSON.parse(await pick);assert(ev.process==='msedge'&&ev.chosen===fixture,'wrong native picker proof');await page.waitForFunction(id=>!DTSStudio.isHome&&DTSEditor.getProject().projectId===id,id,{timeout:20000});await shot('09-native-open');nativeReady=true;return ev});
 await check('actual disk save to opened native project file',async()=>{assert(nativeReady,'Native open prerequisite did not pass');const prior=crypto.createHash('sha256').update(fs.readFileSync(fixture)).digest('hex');await page.evaluate(()=>{const p=DTSEditor.getProject();p.components.find(x=>x.id==='tx').r7Period=.321;DTSEditor.changed()});const perm=ps(permission,{},20000).catch(e=>String(e));await page.locator('#saveBtn').click();let result=null;for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,300));try{const v=JSON.parse(fs.readFileSync(fixture,'utf8'));if(v.projectId===id&&v.components.find(x=>x.id==='tx')?.r7Period===.321){result=v;break}}catch{}}const permissionLog=await perm;assert(result,'Actual file on disk was not updated');const after=crypto.createHash('sha256').update(fs.readFileSync(fixture)).digest('hex');assert(prior!==after,'Disk bytes unchanged');fs.copyFileSync(fixture,path.join(out,'native-saved.odsdevre'));await shot('10-native-saved');return {prior,after,period:.321,permissionLog}});
 }catch(e){report.fatal=String(e.stack||e)}finally{try{await ctx?.close();await browser?.close()}catch{}flush();console.log(JSON.stringify(report,null,2));if(report.checks.length!==6||report.checks.some(x=>!x.pass)||report.errors.length||report.requests.length||report.fatal)process.exitCode=1}})();
