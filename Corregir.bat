@echo off
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (python corrector_omr.py %*) else (py corrector_omr.py %*)
pause
