@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 or open dist\index.html for the offline demo.
  pause
  exit /b 1
)
node server.js
pause
