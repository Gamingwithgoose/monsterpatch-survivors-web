@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stamp-web-build.ps1"
if errorlevel 1 exit /b 1
