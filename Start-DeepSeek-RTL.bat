@echo off
chcp 65001 >nul
setlocal
set "APP_DIR=%~dp0"
set "EXT_DIR=%APP_DIR%extension"

:: Prefer Chrome, fallback to Edge
set "BROWSER="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"

if not defined BROWSER (
    echo Chrome or Edge was not found on this system.
    pause
    exit /b 1
)

:: Uses your default browser profile so your login session, proxy, and VPN extensions keep working.
start "" "%BROWSER%" --app="https://chat.deepseek.com" --load-extension="%EXT_DIR%"
exit /b 0
