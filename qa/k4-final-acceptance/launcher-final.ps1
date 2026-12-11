$ErrorActionPreference='Stop'
$product=Join-Path $PSScriptRoot 'product'
$evidence=Join-Path $PSScriptRoot 'evidence'
$record=[ordered]@{platform=[Environment]::OSVersion.VersionString;session=(Get-Process -Id $PID).SessionId;command='cmd.exe /d /c BASLAT.bat';sourceSha256=(Get-FileHash (Join-Path $product 'index.html') -Algorithm SHA256).Hash.ToLower();launcherSha256=(Get-FileHash (Join-Path $product 'BASLAT.bat') -Algorithm SHA256).Hash.ToLower();status='FAIL';window=$null;exitCode=$null;error=$null}
Add-Type @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public class K4Window {
 public delegate bool Callback(IntPtr h, IntPtr p);
 [DllImport("user32.dll")] static extern bool EnumWindows(Callback c,IntPtr p);
 [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
 public class Hit {public long Handle;public uint Pid;public string Title;}
 public static Hit[] Find() {
  var a=new List<Hit>();
  EnumWindows((h,p)=>{if(IsWindowVisible(h)){var s=new StringBuilder(1024);GetWindowText(h,s,s.Capacity);if(s.ToString().Contains("DTS LAB")){uint id;GetWindowThreadProcessId(h,out id);a.Add(new Hit{Handle=h.ToInt64(),Pid=id,Title=s.ToString()});}}return true;},IntPtr.Zero);
  return a.ToArray();
 }
}
'@
try{
 if($record.sourceSha256 -ne '15275be1ab855fd477f48eabb47578ecb6e71af435541c724e6cadab415dfcad'){throw 'Wrong HTML'}
 if($record.launcherSha256 -ne '696f4b7159664b082dcad93141c04c2fb56a0f1fbf9eba32cd3b4594b3dc90a4'){throw 'Wrong launcher'}
 $p=Start-Process -FilePath 'cmd.exe' -ArgumentList '/d','/c','BASLAT.bat' -WorkingDirectory $product -PassThru
 if(-not $p.WaitForExit(10000)){throw 'Launcher did not exit'}
 $record.exitCode=$p.ExitCode
 if($p.ExitCode -ne 0){throw 'Nonzero launcher exit'}
 $limit=(Get-Date).AddSeconds(35)
 do {
  $w=$null
  foreach($hit in [K4Window]::Find()){
   $proc=Get-Process -Id $hit.Pid -ErrorAction SilentlyContinue
   if($proc -and $proc.ProcessName -eq 'msedge' -and $proc.SessionId -eq $record.session){$w=$hit;break}
  }
  if($w){break}
  Start-Sleep -Milliseconds 500
 }while((Get-Date) -lt $limit)
 if(-not $w){throw 'No visible Edge window with K4 title in the runner session'}
 $record.window=[ordered]@{title=$w.Title;process='msedge';id=$w.Pid;handle=$w.Handle}
 [K4Window]::SetForegroundWindow([IntPtr]$w.Handle)|Out-Null
 Start-Sleep -Seconds 1
 Add-Type -AssemblyName System.Windows.Forms
 Add-Type -AssemblyName System.Drawing
 $screen=[System.Windows.Forms.SystemInformation]::VirtualScreen
 $bmp=[System.Drawing.Bitmap]::new($screen.Width,$screen.Height)
 $g=[System.Drawing.Graphics]::FromImage($bmp)
 try{$g.CopyFromScreen($screen.X,$screen.Y,0,0,$bmp.Size);$bmp.Save((Join-Path $evidence 'BASLAT-desktop.png'),[System.Drawing.Imaging.ImageFormat]::Png)}finally{$g.Dispose();$bmp.Dispose()}
 $record.status='PASS'
}catch{$record.error=$_.Exception.Message}
finally{
 $record | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 (Join-Path $evidence 'BASLAT-final-native.json')
 $record | ConvertTo-Json -Depth 5
}
if($record.status -ne 'PASS'){exit 1}
