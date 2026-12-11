@echo off
setlocal
set "HTML=%~dp0index.html"
if not exist "%HTML%" (
  echo DTS LAB K4: index.html bulunamadi.
  exit /b 2
)
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe"
if exist "%EDGE%" (
  start "" "%EDGE%" --no-first-run --no-default-browser-check --user-data-dir="%TEMP%\DTS-LAB-K4-Edge" --new-window "%HTML%"
) else (
  start "" "%HTML%"
)
exit /b %errorlevel%
