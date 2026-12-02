@echo off
title Qyaya Bingo Hall Console v1.8
echo Starting Qyaya Bingo v1.8...
where python >nul 2>nul
if %ERRORLEVEL%==0 (
  python "%~dp0serve.py"
) else (
  start "" "%~dp0Qyaya-Bingo-v1.8-SINGLE.html"
)
