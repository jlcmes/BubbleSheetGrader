@echo off
rem Generated from Instalar_Windows.bat by herramientas/crear_instaladores_en.py - do not edit
title Installer - Bubble Sheet Grader
if not exist "%~dp0windows\install.ps1" (
  echo.
  echo  The "windows" folder was not found next to this file.
  echo  First unpack the whole ZIP: right-click the ZIP, "Extract All".
  echo  Then run Install_Windows.bat from the unpacked folder.
  echo.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows\install.ps1"
if errorlevel 1 if not errorlevel 2 (
  echo.
  echo  PowerShell could not run the installer.
  echo  If this is a school computer, it may be blocked: ask your IT support for help
  echo  or use the web version on your phone: https://jlcmes.github.io/BubbleSheetGrader/
  echo.
  pause
)
