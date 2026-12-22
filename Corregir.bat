@echo off
rem Abre el corrector sin instalarlo (necesita Python con: pip install -r requirements-corrector.txt)
cd /d "%~dp0"
set "CORRECTOR_IDIOMA=es"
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
echo  No encuentro Python en este ordenador.
echo  Lo mas facil es usar Instalar_Windows.bat: instala todo lo necesario sin permisos de administrador.
:fin
echo.
pause
