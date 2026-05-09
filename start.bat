@echo off
REM CHATZ - Quick Start Script for Windows

echo.
echo ========================================
echo   CHATZ - The Better Discord Platform
echo   Starting Backend Server...
echo ========================================
echo.

REM Check if Node is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if dependencies are installed
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

REM Start the server
echo.
echo Starting server on http://localhost:5000
echo.
node server\server.js

pause
