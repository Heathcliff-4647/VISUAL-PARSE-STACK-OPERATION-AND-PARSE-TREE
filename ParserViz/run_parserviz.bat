@echo off
title ParserViz Launcher
echo ========================================================
echo   ParserViz - Interactive Compiler Design Visualizer
echo ========================================================
echo.

set PATH=C:\Users\suman\AppData\Local\Programs\nodejs;%PATH%

echo [1/2] Starting Flask Backend (Port 5000)...
start "ParserViz Backend" cmd /k "cd /d %~dp0backend && python app.py"

timeout /t 3 /nobreak >nul

echo [2/2] Starting React Frontend (Port 3000)...
start "ParserViz Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 2 /nobreak >nul

echo Opening browser to http://localhost:3000 ...
start http://localhost:3000

echo.
echo ========================================================
echo   ParserViz is running!
echo   - Web UI:    http://localhost:3000
echo   - API:       http://127.0.0.1:5000
echo ========================================================
echo.
pause
