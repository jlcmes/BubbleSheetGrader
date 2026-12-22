@echo off
rem Generated from Corregir.bat by herramientas/crear_instaladores_en.py - do not edit
cd /d "%~dp0"
set "CORRECTOR_IDIOMA=en"
set "ARGS=%*"
if "%~1"=="" set "ARGS=--auto-cerrar"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 corrector_omr.py %ARGS%
  goto fin
)
where python >nul 2>nul
if not errorlevel 1 (
  python corrector_omr.py %ARGS%
  goto fin
)
echo.
echo  Python was not found on this computer.
echo  The easiest way is to use Install_Windows.bat: it installs everything needed without administrator rights.
:fin
echo.
pause
