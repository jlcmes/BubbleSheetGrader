#requires -version 5.1
# Desinstalador del "Corrector Hoja de Burbujas". No toca Python ni tus archivos de exámenes.
$ErrorActionPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}

$AppName = 'Corrector Hoja de Burbujas'
$App     = Join-Path $env:LOCALAPPDATA 'CorrectorHojaBurbujas'

Write-Host "=== Desinstalar $AppName ===" -ForegroundColor White
Write-Host ''
Write-Host '  Se borrarán el programa y sus accesos directos.'
Write-Host '  Python, las hojas de respuestas y los Excel que hayas guardado NO se tocan.'
Write-Host ''
$r = Read-Host '  ¿Seguro que quieres desinstalarlo? (s/N)'
if ($r -notmatch '^[sS]') { Write-Host '  Cancelado.'; Start-Sleep 2; exit 0 }

Get-Process pythonw, python |
    Where-Object { $_.Path -and $_.Path.StartsWith($App, [StringComparison]::OrdinalIgnoreCase) } |
    Stop-Process -Force

$escritorio = [Environment]::GetFolderPath('Desktop')
$programas  = [Environment]::GetFolderPath('Programs')
Remove-Item (Join-Path $escritorio "$AppName.lnk") -Force
Remove-Item (Join-Path $programas "$AppName.lnk") -Force
Remove-Item (Join-Path $programas "Desinstalar $AppName.lnk") -Force

# La carpeta se borra cuando termine este script (este archivo está dentro de ella). Ni este proceso
# ni el cmd pueden tener la carpeta como directorio actual (el acceso directo arranca dentro de ella),
# porque Windows no deja borrar una carpeta en uso.
Set-Location $env:TEMP
Start-Process -WindowStyle Hidden -WorkingDirectory $env:TEMP -FilePath 'cmd.exe' `
    -ArgumentList '/c', "timeout /t 5 /nobreak >nul & rmdir /s /q `"$App`""

Write-Host ''
Write-Host "  $AppName se ha desinstalado." -ForegroundColor Green
Start-Sleep 3
