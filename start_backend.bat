@echo off
echo Installing Python dependencies from requirements.txt...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies. Please ensure Python is installed and in your PATH.
    pause
    exit /b %errorlevel%
)
echo Starting FastAPI server at http://127.0.0.1:8000...
python app.py
pause
