@echo off
title Qyaya Bingo — Push to GitHub
cd /d "%~dp0"

where git >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo Git is not installed. Download it from https://git-scm.com/download/win
  pause
  exit /b 1
)

if not exist ".git" (
  git init
  git branch -M main
)

git remote get-url origin >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo.
  echo Paste your GitHub repository URL ^(example: https://github.com/yourname/qyaya-bingo.git^)
  set /p "REPO_URL=GitHub Repo URL: "
  if "%REPO_URL%"=="" (
    echo No URL entered.
    pause
    exit /b 1
  )
  git remote add origin "%REPO_URL%"
)

git add .
git commit -m "Update Qyaya Bingo v1.8"
git push -u origin main

echo.
echo Done! Now deploy on Render.com with Start Command: python serve.py
pause
