$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
$product = Join-Path $dir 'product'
$evidence = Join-Path $dir 'evidence'
$record = [ordered]@{platform=[Environment]::OSVersion.VersionString;session=(Get-Process -Id $PID).SessionId;command='cmd.exe /d /c BASLAT.bat';sourceSha256=(Get-FileHash (Join-Path $product 'index.html') -Algorithm SHA256).Hash.ToLower();status='FAIL';window=$null;exitCode=$null;error=$null}
try {
  if($record.sourceSha256 -ne '15275be1ab855fd477f48eabb47578ecb6e71af435541c724e6cadab415dfcad'){throw 'Wrong candidate'}
  $p=Start-Process -FilePath 'cmd.exe' -ArgumentList '/d','/c','BASLAT.bat' -WorkingDirectory $product -PassThru
  if(-not $p.WaitForExit(10000)){throw 'Launcher did not exit'}
  $record.exitCode=$p.ExitCode
  if($p.ExitCode -ne 0){throw 'Launcher returned nonzero'}
  $limit=(Get-Date).AddSeconds(30)
  do {
    $w=Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*DTS LAB*' -and $_.ProcessName -match '^(msedge|chrome|firefox|brave|opera)$' } | Select-Object -First 1
    if($w){break};Start-Sleep -Milliseconds 500
  } while((Get-Date) -lt $limit)
  if(-not $w){throw 'Normal shell launcher did not produce a visible DTS LAB browser window'}
  $record.window=[ordered]@{title=$w.MainWindowTitle;process=$w.ProcessName;id=$w.Id;handle=$w.MainWindowHandle.ToInt64()}
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $screen=[System.Windows.Forms.SystemInformation]::VirtualScreen
  $bmp=[System.Drawing.Bitmap]::new($screen.Width,$screen.Height)
  $g=[System.Drawing.Graphics]::FromImage($bmp)
  try {$g.CopyFromScreen($screen.X,$screen.Y,0,0,$bmp.Size);$bmp.Save((Join-Path $evidence 'BASLAT-desktop.png'),[System.Drawing.Imaging.ImageFormat]::Png)}finally{$g.Dispose();$bmp.Dispose()}
  $record.status='PASS'
} catch {$record.error=$_.Exception.Message}
finally {$record | ConvertTo-Json -Depth 5 | Set-Content -Encoding utf8 (Join-Path $evidence 'BASLAT-native.json');$record | ConvertTo-Json -Depth 5}
if($record.status -ne 'PASS'){exit 1}
