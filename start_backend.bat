@echo off
echo ========================================================
echo  Starting Smart Career Mentor - FastAPI Backend
echo ========================================================
cd /d "%~dp0"
call venv\Scripts\activate.bat
python backend\run_backend.py
pause
