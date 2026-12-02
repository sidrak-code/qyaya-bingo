@echo off
title Qyaya Bingo — Amharic Voice Pack Generator
cd /d "%~dp0"

where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo Python was not found in PATH. Please install Python 3 and try again.
  pause
  exit /b 1
)

python -c "import edge_tts" >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo Installing edge-tts ^(required once while online^)...
  python -m pip install edge-tts
  if %ERRORLEVEL% NEQ 0 (
    echo Failed to install edge-tts. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo.
echo Select Amharic Voice:
echo   1 = Female ^(am-ET-MekdesNeural^) [Default]
echo   2 = Male   ^(am-ET-AmehaNeural^)
set "CHOICE="
set /p "CHOICE=Enter 1 or 2 and press Enter: "
set "VOICE=am-ET-MekdesNeural"
if "%CHOICE%"=="2" set "VOICE=am-ET-AmehaNeural"

echo.
echo Generating Amharic voice pack using %VOICE%...
python "%~dp0generate_amharic_voicepack.py" --voice %VOICE%

echo.
pause
