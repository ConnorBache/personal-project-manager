@echo off
setlocal
title Personal Project Manager
pushd "%~dp0"
set "PPM_NODE=node"
if exist "runtime\node.exe" set "PPM_NODE=%CD%\runtime\node.exe"
"%PPM_NODE%" "server\localApp.js" --open
set "PPM_EXIT=%ERRORLEVEL%"
popd
if not "%PPM_EXIT%"=="0" pause
exit /b %PPM_EXIT%
