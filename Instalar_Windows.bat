@echo off
rem Instalador del Corrector Hoja de Burbujas para Windows (no necesita administrador)
title Instalador - Corrector Hoja de Burbujas
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows\instalar.ps1"
