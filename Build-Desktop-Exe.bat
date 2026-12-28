@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

echo [1/3] Rebuilding shared core files...
node scripts\generate-icons.js
node scripts\build.js

echo [2/3] Installing Electron dependencies...
cd desktop
call npm.cmd install
if errorlevel 1 (
    echo Failed to install Electron dependencies. Check your internet connection or proxy.
    pause
    exit /b 1
)

echo [3/3] Building Windows portable executable (.exe)...
call npm.cmd run dist
if errorlevel 1 (
    echo Build failed.
    pause
    exit /b 1
)

echo.
echo Done! Output is in: %~dp0desktop\dist
explorer "%~dp0desktop\dist"
pause
