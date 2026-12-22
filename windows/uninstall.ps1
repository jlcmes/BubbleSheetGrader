#requires -version 5.1
# Generated from windows/desinstalar.ps1 by herramientas/crear_instaladores_en.py - do not edit
$ErrorActionPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}

$AppName = 'Bubble Sheet Grader'
$App     = Join-Path $env:LOCALAPPDATA 'BubbleSheetGrader'

Write-Host "=== Uninstall $AppName ===" -ForegroundColor White
Write-Host ''
Write-Host '  The program and its shortcuts will be deleted.'
Write-Host '  Python, the answer sheets and any Excel files you have saved are NOT touched.'
Write-Host ''
$r = Read-Host '  Are you sure you want to uninstall it? (y/N)'
if ($r -notmatch '^[yY]') { Write-Host '  Cancelled.'; Start-Sleep 2; exit 0 }

Get-Process pythonw, python |
    Where-Object { $_.Path -and $_.Path.StartsWith($App, [StringComparison]::OrdinalIgnoreCase) } |
    Stop-Process -Force

$escritorio = [Environment]::GetFolderPath('Desktop')
$programas  = [Environment]::GetFolderPath('Programs')
Remove-Item (Join-Path $escritorio "$AppName.lnk") -Force
Remove-Item (Join-Path $programas "$AppName.lnk") -Force
Remove-Item (Join-Path $programas "Uninstall $AppName.lnk") -Force

Set-Location $env:TEMP
Start-Process -WindowStyle Hidden -WorkingDirectory $env:TEMP -FilePath 'cmd.exe' `
    -ArgumentList '/c', "timeout /t 5 /nobreak >nul & rmdir /s /q `"$App`""

Write-Host ''
Write-Host "  $AppName has been uninstalled." -ForegroundColor Green
Start-Sleep 3
