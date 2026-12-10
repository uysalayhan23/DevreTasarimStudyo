@echo off
setlocal
cd /d "%~dp0"
if not exist "%~dp0SEN-BASLAT.html" (
 echo ZIP dosyasini tamamen bir klasore cikarin.
 pause
 exit /b 2
)
start "" "%~dp0SEN-BASLAT.html"
