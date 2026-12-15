@echo off
REM Installs dependencies (first run only) and starts json-server + the app.
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org and run this again. & pause & exit /b 1)
echo Checking dependencies (the first run takes a few minutes)...
call npm install || (echo npm install failed. & pause & exit /b 1)
if not exist .env copy .env.example .env
echo Starting GameShelf: app on http://localhost:5173 , API on http://localhost:5001
start "" http://localhost:5173
call npm start
pause
