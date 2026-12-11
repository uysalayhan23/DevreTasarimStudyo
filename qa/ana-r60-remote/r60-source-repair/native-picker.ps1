# R60 native picker: actual Win32 dialog, never CDP file injection.
param([Parameter(Mandatory=$true)][string]$Fixture,[Parameter(Mandatory=$true)][int]$BrowserPid)
$ErrorActionPreference='Stop'
if(!(Test-Path -LiteralPath $Fixture -PathType Leaf)){throw 'Fixture missing'}
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public static class R60Windows {
 public delegate bool EnumProc(IntPtr h,IntPtr l);
 [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb,IntPtr l);
 [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr h,EnumProc cb,IntPtr l);
 [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);
 [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr h,uint cmd);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")] public static extern int GetDlgCtrlID(IntPtr h);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] public static extern IntPtr SendMessageTimeout(IntPtr h,uint m,IntPtr w,string l,uint flags,uint ms,out IntPtr result);
 [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h,uint m,IntPtr w,IntPtr l);
 public static string Class(IntPtr h){var s=new StringBuilder(256);GetClassName(h,s,s.Capacity);return s.ToString();}
 public static string Title(IntPtr h){var s=new StringBuilder(1024);GetWindowText(h,s,s.Capacity);return s.ToString();}
 public static uint Pid(IntPtr h){uint p;GetWindowThreadProcessId(h,out p);return p;}
 public static IntPtr[] Top(){var a=new System.Collections.Generic.List<IntPtr>();EnumWindows((h,l)=>{a.Add(h);return true;},IntPtr.Zero);return a.ToArray();}
 public static IntPtr[] Children(IntPtr h){var a=new System.Collections.Generic.List<IntPtr>();EnumChildWindows(h,(x,l)=>{a.Add(x);return true;},IntPtr.Zero);return a.ToArray();}
}
'@
$browser=Get-Process -Id $BrowserPid
if($browser.ProcessName -ne 'msedge'){throw 'Expected isolated Edge browser PID'}
$end=(Get-Date).AddSeconds(40)
do {
 foreach($h in [R60Windows]::Top()){
  if(![R60Windows]::IsWindowVisible($h) -or [R60Windows]::Class($h) -ne '#32770'){continue}
  $owner=[R60Windows]::GetWindow($h,4)
  if([R60Windows]::Pid($h) -ne $BrowserPid -and ($owner -eq [IntPtr]::Zero -or [R60Windows]::Pid($owner) -ne $BrowserPid)){continue}
  $children=[R60Windows]::Children($h)
  $edit=@($children|Where-Object {[R60Windows]::Class($_) -eq 'Edit' -and [R60Windows]::GetDlgCtrlID($_) -eq 1148})
  $button=@($children|Where-Object {[R60Windows]::Class($_) -eq 'Button' -and [R60Windows]::GetDlgCtrlID($_) -eq 1})
  if($edit.Count -ne 1 -or $button.Count -ne 1){continue}
  $result=[IntPtr]::Zero
  $ok=[R60Windows]::SendMessageTimeout($edit[0],12,[IntPtr]::Zero,$Fixture,2,2000,[ref]$result)
  if($ok -eq [IntPtr]::Zero -or $result -eq [IntPtr]::Zero){throw 'WM_SETTEXT failed'}
  $e=@{dialog=[R60Windows]::Title($h);handle=$h.ToInt64();owner=$owner.ToInt64();pid=[R60Windows]::Pid($h);chosen=$Fixture;method='Win32 native dialog'}
  if(![R60Windows]::PostMessage($button[0],245,[IntPtr]::Zero,[IntPtr]::Zero)){throw 'BM_CLICK failed'}
  $e|ConvertTo-Json -Compress
  exit 0
 }
 Start-Sleep -Milliseconds 250
}while((Get-Date) -lt $end)
throw 'Owned native dialog not found'
