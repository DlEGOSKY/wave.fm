@echo off
setlocal
cd /d "%~dp0"
set "WAVE_NODE=node"
if exist "node_modules\node\bin\node.exe" set "WAVE_NODE=%~dp0node_modules\node\bin\node.exe"
"%WAVE_NODE%" "scripts\local-preview.mjs"
if errorlevel 1 pause
