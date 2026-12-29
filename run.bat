@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File build.ps1
if errorlevel 1 (
    pause
    exit /b 1
)
start "" "src\App\bin\Release\net10.0\DCTPublisher.exe"
