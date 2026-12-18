@echo off
cd /d "%~dp0"

netstat -ano | findstr ":3000 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 (
  start "Cover Letter Generator Server" /MIN cmd /c "node server.js"
  timeout /t 1 /nobreak >nul
)

start "" "http://127.0.0.1:3000"
exit /b 0
