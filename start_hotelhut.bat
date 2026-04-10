@echo off
:: This line forces the script to look in the folder where it is saved
cd /d "%~dp0"

title HotelHut Elite - System Check & Launch
color 0E

echo [1/3] VERIFYING DATABASE...
if exist "db.json" (
    echo SUCCESS: db.json found in %cd%
    :: Starting json-server in a minimized window
    start /min cmd /c "json-server --watch db.json --port 3000"
) else (
    color 0C
    echo ERROR: db.json not found!
    echo Current folder is: %cd%
    echo Make sure db.json is in the same folder as this .bat file.
    pause
    exit
)

echo [2/3] VERIFYING WEB INTERFACE...
if exist "homePage\index.html" (
    echo SUCCESS: index.html found.
    timeout /t 2 /nobreak >nul
    start "" "homePage\index.html"
) else (
    color 0C
    echo ERROR: Cannot find "homePage\index.html"
    echo Path check failed.
    pause
    exit
)

echo [3/3] SYSTEMS OPERATIONAL.
echo ==================================================
echo   DATABASE: Running on http://localhost:3000
echo   WEBSITE:  Opening in browser...
echo ==================================================
echo Keep this window open while working.
echo To stop everything, close this window.
pause