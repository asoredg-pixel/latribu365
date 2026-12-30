@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Necesitas Node.js para abrir La Tribu 365.
  pause
  exit /b 1
)
start "" http://localhost:5173
node server.js
pause
