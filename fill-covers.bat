@echo off
REM Fills the seeded games' cover images from RAWG, then starts the app.
REM Run it only while the app is stopped (json-server would overwrite db.json).
cd /d "%~dp0"
echo Filling cover images from RAWG...
call npm run seed:covers || (echo Cover fill failed. & pause & exit /b 1)
call "%~dp0start-gameshelf.bat"
