@echo off
echo ========================================================
echo  Launching Smart Career Mentor (Full Stack)
echo ========================================================
start "SCM Backend API" cmd /k "start_backend.bat"
start "SCM Frontend UI" cmd /k "start_frontend.bat"
echo Backend and Frontend have been launched in separate windows!
echo Backend: http://127.0.0.1:8000 (Docs: http://127.0.0.1:8000/docs)
echo Frontend: http://localhost:5173
pause
