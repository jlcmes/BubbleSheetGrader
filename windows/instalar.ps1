#requires -version 5.1
<#
  Instalador del "Corrector Hoja de Burbujas" para Windows (v1.7)

  - Busca un Python 3.10–3.13 de 64 bits; si no hay, instala Python 3.13 solo para este usuario
    (con winget o, si no está, descargándolo de python.org). No necesita permisos de administrador.
  - Copia el programa a %LOCALAPPDATA%\CorrectorHojaBurbujas y crea allí un entorno propio
    con sus componentes (OpenCV, NumPy, PyMuPDF, openpyxl).
  - Crea el acceso directo "Corrector Hoja de Burbujas" en el Escritorio y en el menú Inicio,
    y otro en el menú Inicio para desinstalarlo.
  Se puede volver a ejecutar para actualizar: conserva lo instalado y reemplaza el programa.
#>
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
# Python debe escribir en UTF-8 para que las rutas con tildes o ñ (C:\Users\José...) lleguen bien a PowerShell
$env:PYTHONIOENCODING = 'utf-8'
$env:PYTHONUTF8 = '1'

$AppName  = 'Corrector Hoja de Burbujas'
$Version  = '1.7'
$Src      = Split-Path -Parent $PSScriptRoot
$App      = Join-Path $env:LOCALAPPDATA 'CorrectorHojaBurbujas'
$Log      = Join-Path $env:TEMP 'CorrectorHojaBurbujas_instalacion.log'
$PyUrl    = 'https://www.python.org/ftp/python/3.13.16/python-3.13.16-amd64.exe'

try { Start-Transcript -Path $Log -Force | Out-Null } catch {}

function Paso($n, $texto) { Write-Host ''; Write-Host "[$n/5] $texto" -ForegroundColor Cyan }
function Bien($texto)     { Write-Host "      $texto" -ForegroundColor Green }
function Info($texto)     { Write-Host "      $texto" }
function Fallo($texto) {
    Write-Host ''
    Write-Host "  No se ha podido completar la instalación." -ForegroundColor Red
    Write-Host "  Motivo: $texto" -ForegroundColor Red
    Write-Host ''
    Write-Host "  Se ha guardado un registro en: $Log"
    Write-Host "  Si no lo puedes resolver, envía ese archivo a quien te pasó el programa."
    try { Stop-Transcript | Out-Null } catch {}
    Read-Host '  Pulsa Enter para cerrar'
    exit 2                                  # 2 = fallo ya explicado (Instalar_Windows.bat no repite el aviso)
}
# Cualquier error no previsto: mensaje y ventana abierta (sin esto la ventana se cerraba de golpe)
trap { Fallo "error inesperado: $($_.Exception.Message)" }

# ---------------------------------------------------------------- Python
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
        Info 'Instalando Python 3.13 con winget (solo para tu usuario)...'
        try {
            & winget install -e --id Python.Python.3.13 --scope user --silent `
                --accept-package-agreements --accept-source-agreements --disable-interactivity | Out-Host
        } catch { Info 'winget no ha podido instalarlo; pruebo descargándolo de python.org.' }
        $p = Find-Python
        if ($p) { return $p }
    }
    $tmp = Join-Path $env:TEMP 'python-3.13-amd64.exe'
    Info 'Descargando Python 3.13 de python.org (unos 28 MB)...'
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        try { [Net.WebRequest]::DefaultWebProxy.Credentials = [Net.CredentialCache]::DefaultNetworkCredentials } catch {}
        Invoke-WebRequest -Uri $PyUrl -OutFile $tmp -UseBasicParsing
    } catch { Fallo "no se ha podido descargar Python ($($_.Exception.Message)). Comprueba la conexión a internet." }
    Info 'Instalando Python (tarda uno o dos minutos)...'
    $proc = Start-Process -FilePath $tmp -Wait -PassThru -ArgumentList @(
        '/quiet', 'InstallAllUsers=0', 'PrependPath=1', 'Include_launcher=1', 'InstallLauncherAllUsers=0',
        'Include_test=0', 'Include_doc=0', 'Shortcuts=0')
    Remove-Item $tmp -ErrorAction SilentlyContinue
    if ($proc.ExitCode -ne 0) {
        Fallo ("el instalador de Python terminó con el código $($proc.ExitCode). Si es un ordenador del centro, " +
               'puede que no permita instalar programas: pide al coordinador TIC que instale Python 3.13 (64 bits).')
    }
    return Find-Python
}

# ---------------------------------------------------------------- inicio
Clear-Host
Write-Host '=============================================================' -ForegroundColor White
Write-Host "   Instalación de $AppName  (versión $Version)"               -ForegroundColor White
Write-Host '=============================================================' -ForegroundColor White
Write-Host '  Esto puede tardar unos minutos la primera vez. No cierres esta ventana.'

foreach ($f in 'corrector_omr.py', 'idioma.py', 'textos_en.py', 'requirements-corrector.txt', 'windows\corrector.ico', 'windows\desinstalar.ps1') {
    if (-not (Test-Path (Join-Path $Src $f))) {
        Fallo "falta el archivo $f. Descomprime el ZIP completo antes de instalar (no lo abras sin descomprimir)."
    }
}
if (-not (Get-ChildItem (Join-Path $Src 'layout_omr_v*_*.json') -ErrorAction SilentlyContinue)) {
    Fallo 'faltan los archivos layout_omr_*.json. Descomprime el ZIP completo antes de instalar.'
}

# 1. Python
Paso 1 'Comprobando Python...'
$py = Find-Python
if ($py) { Bien "Python $($py.ver) encontrado." }
else {
    Info 'No hay un Python compatible: lo instalo.'
    $py = Install-Python
    if (-not $py) { Fallo 'Python no aparece después de instalarlo. Reinicia el ordenador y vuelve a ejecutar el instalador.' }
    Bien "Python $($py.ver) instalado."
}

# 2. Copiar el programa
Paso 2 'Copiando el programa...'
Get-Process pythonw, python -ErrorAction SilentlyContinue |
    Where-Object { $_.Path -and $_.Path.StartsWith($App, [StringComparison]::OrdinalIgnoreCase) } |
    Stop-Process -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force -Path $App | Out-Null
Get-ChildItem (Join-Path $App 'layout_omr_v*_*.json') -ErrorAction SilentlyContinue | Remove-Item -Force
$copiar = @(Get-ChildItem (Join-Path $Src 'layout_omr_v*_*.json')) + @(
    (Get-Item (Join-Path $Src 'corrector_omr.py')), (Get-Item (Join-Path $Src 'idioma.py')),
    (Get-Item (Join-Path $Src 'textos_en.py')), (Get-Item (Join-Path $Src 'requirements-corrector.txt')),
    (Get-Item (Join-Path $Src 'windows\corrector.ico')), (Get-Item (Join-Path $Src 'windows\desinstalar.ps1')))
foreach ($f in $copiar) { Copy-Item $f.FullName -Destination $App -Force }
$tut = Join-Path $Src 'Tutorial_corrector_OMR.pdf'
if (Test-Path $tut) { Copy-Item $tut -Destination $App -Force }
Get-ChildItem $App -File | Unblock-File -ErrorAction SilentlyContinue
Set-Content -Path (Join-Path $App 'version.txt') -Value $Version -Encoding ASCII
Bien "Copiado en $App"

# 3. Entorno propio
Paso 3 'Preparando el entorno del programa...'
$venvPy  = Join-Path $App 'venv\Scripts\python.exe'
$venvPyw = Join-Path $App 'venv\Scripts\pythonw.exe'
if (Test-Path $venvPy) {                     # entorno de una instalación anterior: ¿sigue funcionando?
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
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $venvPy)) { Fallo 'no se ha podido crear el entorno de Python.' }
}
Bien 'Entorno preparado.'

# 4. Componentes
Paso 4 'Instalando los componentes (OpenCV, PyMuPDF, openpyxl...). Puede tardar unos minutos...'
$ErrorActionPreference = 'Continue'      # pip escribe avisos por la salida de error; no son fallos
& $venvPy -m pip install --disable-pip-version-check --quiet --upgrade pip | Out-Host
& $venvPy -m pip install --disable-pip-version-check --upgrade -r (Join-Path $App 'requirements-corrector.txt') | Out-Host
$pipOk = ($LASTEXITCODE -eq 0)
& $venvPy -c "import cv2, numpy, openpyxl, pymupdf; cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)" *> $null
$importOk = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = 'Stop'
if (-not $pipOk -and $importOk) {         # reinstalación sin internet: los componentes que ya había sirven
    Info 'No he podido actualizar los componentes (¿sin internet?), pero los que ya había funcionan.'
} elseif (-not $pipOk) {
    Fallo 'no se han podido descargar los componentes. Comprueba la conexión a internet (si estás en la red del centro, prueba desde otra red).'
}
if (-not $importOk) { Fallo 'los componentes se han instalado pero no funcionan. Vuelve a ejecutar el instalador.' }
Bien 'Componentes instalados y comprobados.'

# 5. Accesos directos
Paso 5 'Creando los accesos directos...'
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
$argsApp = '"' + (Join-Path $App 'corrector_omr.py') + '" --auto-cerrar --lang es'
$escritorio = [Environment]::GetFolderPath('Desktop')
$programas  = [Environment]::GetFolderPath('Programs')
New-Acceso (Join-Path $escritorio "$AppName.lnk") $venvPyw $argsApp $icono 'Corrige hojas de respuestas tipo test y genera un Excel'
New-Acceso (Join-Path $programas "$AppName.lnk") $venvPyw $argsApp $icono 'Corrige hojas de respuestas tipo test y genera un Excel'
$argsDes = '-NoProfile -ExecutionPolicy Bypass -File "' + (Join-Path $App 'desinstalar.ps1') + '"'
New-Acceso (Join-Path $programas "Desinstalar $AppName.lnk") 'powershell.exe' $argsDes $icono "Desinstala $AppName"
Bien "Acceso directo '$AppName' creado en el Escritorio y en el menú Inicio."

Write-Host ''
Write-Host '=============================================================' -ForegroundColor Green
Write-Host '   Instalación terminada'                                       -ForegroundColor Green
Write-Host '=============================================================' -ForegroundColor Green
Write-Host "  Para usarlo, haz doble clic en '$AppName' en el Escritorio."
Write-Host '  Se abrirá en el navegador. Funciona sin internet y no envía nada fuera de tu ordenador.'
Write-Host ''
try { Stop-Transcript | Out-Null } catch {}
$r = Read-Host '  ¿Quieres abrirlo ahora? (S/n)'
if ($r -notmatch '^[nN]') { Start-Process -FilePath $venvPyw -ArgumentList $argsApp -WorkingDirectory $App }
