@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    py -3 -m venv .venv
    if errorlevel 1 (
        echo [ERROR] Python 3 is required to create the backend environment.
        pause
        exit /b 1
    )
)

".venv\Scripts\python.exe" -c "import fastapi, uvicorn, httpx, faster_whisper, pyttsx3" >nul 2>nul
if errorlevel 1 (
    ".venv\Scripts\python.exe" -m pip install -r requirements.txt
    if errorlevel 1 (
        echo [ERROR] Backend dependencies could not be installed.
        pause
        exit /b 1
    )
)

echo Starting Farm2U AI backend using HOST and PORT from .env (defaults: 127.0.0.1:8000)...
".venv\Scripts\python.exe" -c "from config import config; import uvicorn; uvicorn.run('app:app', host=config.HOST, port=config.PORT, reload=False)"
