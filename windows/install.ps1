#requires -version 5.1
# Generated from windows/instalar.ps1 by herramientas/crear_instaladores_en.py - do not edit
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$env:PYTHONIOENCODING = 'utf-8'
$env:PYTHONUTF8 = '1'

$AppName  = 'Bubble Sheet Grader'
$Version  = '1.8'
$Src      = Split-Path -Parent $PSScriptRoot
$App      = Join-Path $env:LOCALAPPDATA 'BubbleSheetGrader'
$Log      = Join-Path $env:TEMP 'BubbleSheetGrader_install.log'
$PyUrl    = 'https://www.python.org/ftp/python/3.13.16/python-3.13.16-amd64.exe'

try { Start-Transcript -Path $Log -Force | Out-Null } catch {}

function Paso($n, $texto) { Write-Host ''; Write-Host "[$n/5] $texto" -ForegroundColor Cyan }
function Bien($texto)     { Write-Host "      $texto" -ForegroundColor Green }
function Info($texto)     { Write-Host "      $texto" }
function Fallo($texto) {
    Write-Host ''
    Write-Host "  The installation could not be completed." -ForegroundColor Red
    Write-Host "  Reason: $texto" -ForegroundColor Red
    Write-Host ''
    Write-Host "  A log has been saved in: $Log"
    Write-Host "  If you cannot fix it, send that file to whoever gave you the program."
    try { Stop-Transcript | Out-Null } catch {}
    Read-Host '  Press Enter to close'
    exit 2
}
trap { Fallo "unexpected error: $($_.Exception.Message)" }

function Get-PyInfo($exe, $extra) {
    try {
        $out = & $exe @extra -c "import sys,struct;print(sys.version_info[0],sys.version_info[1],struct.calcsize('P')*8,sys.executable)" 2>$null
        if ($LASTEXITCODE -eq 0 -and $out) { return ($out | Select-Object -Last 1).Trim() }
    } catch {}
    return $null
}

function Find-Python {
    $cands = New-Object System.Collections.ArrayList
    if (Get-Command py -ErrorAction SilentlyContinue) {
        foreach ($m in '3.13', '3.12', '3.11', '3.10') { [void]$cands.Add(@('py', @("-$m"))) }
    }
    $rutas = @("$env:LOCALAPPDATA\Programs\Python\Python31*\python.exe", "$env:ProgramFiles\Python31*\python.exe")
    foreach ($p in (Get-ChildItem $rutas -ErrorAction SilentlyContinue | Sort-Object FullName -Descending)) {
        [void]$cands.Add(@($p.FullName, @()))
    }
    if (Get-Command python -ErrorAction SilentlyContinue) { [void]$cands.Add(@('python', @())) }
    foreach ($c in $cands) {
        $info = Get-PyInfo $c[0] $c[1]
        if (-not $info) { continue }
        $parts = $info -split ' ', 4
        $ver = [version]("{0}.{1}" -f $parts[0], $parts[1])
        if ($parts[2] -eq '64' -and $ver -ge [version]'3.10' -and $ver -le [version]'3.13') {
            return @{ exe = $parts[3]; ver = "$($parts[0]).$($parts[1])" }
        }
    }
    return $null
}

function Install-Python {
    if (Get-Command winget -ErrorAction SilentlyContinue) {
        Info 'Installing Python 3.13 with winget (for your user only)...'
        try {
            & winget install -e --id Python.Python.3.13 --scope user --silent `
                --accept-package-agreements --accept-source-agreements --disable-interactivity | Out-Host
        } catch { Info 'winget could not install it; trying to download it from python.org.' }
        $p = Find-Python
        if ($p) { return $p }
    }
    $tmp = Join-Path $env:TEMP 'python-3.13-amd64.exe'
    Info 'Downloading Python 3.13 from python.org (about 28 MB)...'
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        try { [Net.WebRequest]::DefaultWebProxy.Credentials = [Net.CredentialCache]::DefaultNetworkCredentials } catch {}
        Invoke-WebRequest -Uri $PyUrl -OutFile $tmp -UseBasicParsing
    } catch { Fallo "Python could not be downloaded ($($_.Exception.Message)). Check your internet connection." }
    Info 'Installing Python (takes a minute or two)...'
    $proc = Start-Process -FilePath $tmp -Wait -PassThru -ArgumentList @(
        '/quiet', 'InstallAllUsers=0', 'PrependPath=1', 'Include_launcher=1', 'InstallLauncherAllUsers=0',
        'Include_test=0', 'Include_doc=0', 'Shortcuts=0')
    Remove-Item $tmp -ErrorAction SilentlyContinue
    if ($proc.ExitCode -ne 0) {
        Fallo ("the Python installer ended with code $($proc.ExitCode). If this is a school computer, " +
               'it may not allow installing programs: ask your IT support to install Python 3.13 (64-bit).')
    }
    return Find-Python
}

Clear-Host
Write-Host '=============================================================' -ForegroundColor White
Write-Host "   Installing $AppName  (version $Version)"               -ForegroundColor White
Write-Host '=============================================================' -ForegroundColor White
Write-Host '  This can take a few minutes the first time. Do not close this window.'

foreach ($f in 'corrector_omr.py', 'idioma.py', 'textos_en.py', 'requirements-corrector.txt', 'windows\corrector.ico', 'windows\uninstall.ps1') {
    if (-not (Test-Path (Join-Path $Src $f))) {
        Fallo "the file $f is missing. Unpack the whole ZIP before installing (do not open it without unpacking)."
    }
}
if (-not (Get-ChildItem (Join-Path $Src 'layout_omr_v*_*.json') -ErrorAction SilentlyContinue)) {
    Fallo 'the layout_omr_*.json files are missing. Unpack the whole ZIP before installing.'
}

Paso 1 'Checking Python...'
$py = Find-Python
if ($py) { Bien "Python $($py.ver) found." }
else {
    Info 'No compatible Python: installing it.'
    $py = Install-Python
    if (-not $py) { Fallo 'Python was not found after installing it. Restart the computer and run the installer again.' }
    Bien "Python $($py.ver) installed."
}

Paso 2 'Copying the program...'
Get-Process pythonw, python -ErrorAction SilentlyContinue |
    Where-Object { $_.Path -and $_.Path.StartsWith($App, [StringComparison]::OrdinalIgnoreCase) } |
    Stop-Process -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $App | Out-Null
Get-ChildItem (Join-Path $App 'layout_omr_v*_*.json') -ErrorAction SilentlyContinue | Remove-Item -Force
$copiar = @(Get-ChildItem (Join-Path $Src 'layout_omr_v*_*.json')) + @(
    (Get-Item (Join-Path $Src 'corrector_omr.py')), (Get-Item (Join-Path $Src 'idioma.py')),
    (Get-Item (Join-Path $Src 'textos_en.py')), (Get-Item (Join-Path $Src 'requirements-corrector.txt')),
    (Get-Item (Join-Path $Src 'windows\corrector.ico')), (Get-Item (Join-Path $Src 'windows\uninstall.ps1')))
foreach ($f in $copiar) { Copy-Item $f.FullName -Destination $App -Force }
$tut = Join-Path $Src 'Tutorial_corrector_OMR.pdf'
if (Test-Path $tut) { Copy-Item $tut -Destination $App -Force }
Get-ChildItem $App -File | Unblock-File -ErrorAction SilentlyContinue
Set-Content -Path (Join-Path $App 'version.txt') -Value $Version -Encoding ASCII
Bien "Copied to $App"

Paso 3 'Preparing the program environment...'
$venvPy  = Join-Path $App 'venv\Scripts\python.exe'
$venvPyw = Join-Path $App 'venv\Scripts\pythonw.exe'
if (Test-Path $venvPy) {
    $ErrorActionPreference = 'Continue'
    & $venvPy -c "pass" *> $null
    $vivo = ($LASTEXITCODE -eq 0)
    $ErrorActionPreference = 'Stop'
    if (-not $vivo) { Remove-Item (Join-Path $App 'venv') -Recurse -Force -ErrorAction SilentlyContinue }
}
if (-not (Test-Path $venvPy)) {
    $ErrorActionPreference = 'Continue'
    & $py.exe -m venv (Join-Path $App 'venv')
    $ErrorActionPreference = 'Stop'
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $venvPy)) { Fallo 'the Python environment could not be created.' }
}
Bien 'Environment ready.'

Paso 4 'Installing the components (OpenCV, PyMuPDF, openpyxl...). This can take a few minutes...'
$ErrorActionPreference = 'Continue'
& $venvPy -m pip install --disable-pip-version-check --quiet --upgrade pip | Out-Host
& $venvPy -m pip install --disable-pip-version-check --upgrade -r (Join-Path $App 'requirements-corrector.txt') | Out-Host
$pipOk = ($LASTEXITCODE -eq 0)
& $venvPy -c "import cv2, numpy, openpyxl, pymupdf; cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)" *> $null
$importOk = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = 'Stop'
if (-not $pipOk -and $importOk) {
    Info 'The components could not be updated (no internet?), but the existing ones work.'
} elseif (-not $pipOk) {
    Fallo 'the components could not be downloaded. Check your internet connection (if you are on the school network, try another one).'
}
if (-not $importOk) { Fallo 'the components were installed but do not work. Run the installer again.' }
Bien 'Components installed and checked.'

Paso 5 'Creating the shortcuts...'
$shell = New-Object -ComObject WScript.Shell
function New-Acceso($ruta, $destino, $argumentos, $icono, $descripcion) {
    $s = $shell.CreateShortcut($ruta)
    $s.TargetPath = $destino
    $s.Arguments = $argumentos
    $s.WorkingDirectory = $App
    $s.IconLocation = $icono
    $s.Description = $descripcion
    $s.Save()
}
$icono   = (Join-Path $App 'corrector.ico') + ',0'
$argsApp = '"' + (Join-Path $App 'corrector_omr.py') + '" --auto-cerrar --lang en'
$escritorio = [Environment]::GetFolderPath('Desktop')
$programas  = [Environment]::GetFolderPath('Programs')
New-Acceso (Join-Path $escritorio "$AppName.lnk") $venvPyw $argsApp $icono 'Grades multiple-choice answer sheets and creates an Excel file'
New-Acceso (Join-Path $programas "$AppName.lnk") $venvPyw $argsApp $icono 'Grades multiple-choice answer sheets and creates an Excel file'
$argsDes = '-NoProfile -ExecutionPolicy Bypass -File "' + (Join-Path $App 'uninstall.ps1') + '"'
New-Acceso (Join-Path $programas "Uninstall $AppName.lnk") 'powershell.exe' $argsDes $icono "Uninstalls $AppName"
Bien "Shortcut '$AppName' created on the Desktop and in the Start menu."

Write-Host ''
Write-Host '=============================================================' -ForegroundColor Green
Write-Host '   Installation finished'                                       -ForegroundColor Green
Write-Host '=============================================================' -ForegroundColor Green
Write-Host "  To use it, double-click '$AppName' on the Desktop."
Write-Host '  It opens in your browser. It works without the internet and sends nothing outside your computer.'
Write-Host ''
try { Stop-Transcript | Out-Null } catch {}
$r = Read-Host '  Do you want to open it now? (Y/n)'
if ($r -notmatch '^[nN]') { Start-Process -FilePath $venvPyw -ArgumentList $argsApp -WorkingDirectory $App }
