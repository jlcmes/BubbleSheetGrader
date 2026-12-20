@echo off
rem Instalador del Corrector Hoja de Burbujas para Windows (no necesita administrador)
title Instalador - Corrector Hoja de Burbujas
if not exist "%~dp0windows\instalar.ps1" (
  echo.
  echo  No encuentro la carpeta "windows" junto a este archivo.
  echo  Primero descomprime el ZIP completo: clic derecho sobre el ZIP, "Extraer todo".
  echo  Despues ejecuta Instalar_Windows.bat desde la carpeta descomprimida.
  echo.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows\instalar.ps1"
if errorlevel 1 if not errorlevel 2 (
  echo.
  echo  PowerShell no ha podido ejecutar el instalador.
  echo  Si es un ordenador del centro, puede que lo tenga bloqueado: pide ayuda al coordinador TIC
  echo  o usa la version web desde el movil: https://jlcmes.github.io/HojasTestBurbujas/
  echo.
  pause
)
