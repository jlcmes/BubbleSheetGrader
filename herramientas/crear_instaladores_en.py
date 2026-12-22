#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Genera los instaladores y lanzadores en inglés a partir de los españoles:
    Instalar_*, Corregir.bat, corregir.sh, windows/instalar.ps1...
      ->  Install_*, Grade.bat, grade.sh, windows/install.ps1...

La lógica es la misma: solo cambian los textos y los nombres de archivo. No edites a mano
los archivos en inglés: cambia el original y la tabla de abajo, y vuelve a ejecutar esto.

    python3 herramientas/crear_instaladores_en.py               genera los archivos
    python3 herramientas/crear_instaladores_en.py --comprobar   avisa si no están al día
"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ARCHIVOS = {
    "Instalar_Windows.bat": "Install_Windows.bat",
    "Corregir.bat": "Grade.bat",
    "windows/instalar.ps1": "windows/install.ps1",
    "windows/desinstalar.ps1": "windows/uninstall.ps1",
    "Instalar_Linux.sh": "Install_Linux.sh",
    "corregir.sh": "grade.sh",
    "linux/instalar.sh": "linux/install.sh",
    "linux/desinstalar.sh": "linux/uninstall.sh",
}
# (español, inglés). Se aplican de la más larga a la más corta.
TEXTOS = [
    ("CORRECTOR_IDIOMA=es",
     "CORRECTOR_IDIOMA=en"),
    ("--lang es",
     "--lang en"),
    ("desinstalar.ps1",
     "uninstall.ps1"),
    ("instalar.ps1",
     "install.ps1"),
    ("desinstalar.sh",
     "uninstall.sh"),
    ("instalar.sh",
     "install.sh"),
    ("corregir.sh",
     "grade.sh"),
    ("CorrectorHojaBurbujas_instalacion.log",
     "BubbleSheetGrader_install.log"),
    ("CorrectorHojaBurbujas",
     "BubbleSheetGrader"),
    ("corrector-hoja-burbujas",
     "bubble-sheet-grader"),
    ("Corrector Hoja de Burbujas",
     "Bubble Sheet Grader"),
    ("instalacion.log",
     "install.log"),
    ("title Instalador - ",
     "title Installer - "),
    ("No encuentro la carpeta \"windows\" junto a este archivo.",
     "The \"windows\" folder was not found next to this file."),
    ("Primero descomprime el ZIP completo: clic derecho sobre el ZIP, \"Extraer todo\".",
     "First unpack the whole ZIP: right-click the ZIP, \"Extract All\"."),
    ("Despues ejecuta Instalar_Windows.bat desde la carpeta descomprimida.",
     "Then run Install_Windows.bat from the unpacked folder."),
    ("PowerShell no ha podido ejecutar el instalador.",
     "PowerShell could not run the installer."),
    ("Si es un ordenador del centro, puede que lo tenga bloqueado: pide ayuda al coordinador TIC",
     "If this is a school computer, it may be blocked: ask your IT support for help"),
    ("o usa la version web desde el movil:",
     "or use the web version on your phone:"),
    ("No encuentro Python en este ordenador.",
     "Python was not found on this computer."),
    ("Lo mas facil es usar Instalar_Windows.bat: instala todo lo necesario sin permisos de administrador.",
     "The easiest way is to use Install_Windows.bat: it installs everything needed without administrator rights."),
    ("No se ha podido completar la instalación.",
     "The installation could not be completed."),
    ("Motivo: ",
     "Reason: "),
    ("Se ha guardado un registro en: ",
     "A log has been saved in: "),
    ("Si no lo puedes resolver, envía ese archivo a quien te pasó el programa.",
     "If you cannot fix it, send that file to whoever gave you the program."),
    ("Pulsa Enter para cerrar",
     "Press Enter to close"),
    ("error inesperado: ",
     "unexpected error: "),
    ("Instalando Python 3.13 con winget (solo para tu usuario)...",
     "Installing Python 3.13 with winget (for your user only)..."),
    ("winget no ha podido instalarlo; pruebo descargándolo de python.org.",
     "winget could not install it; trying to download it from python.org."),
    ("Descargando Python 3.13 de python.org (unos 28 MB)...",
     "Downloading Python 3.13 from python.org (about 28 MB)..."),
    ("no se ha podido descargar Python (",
     "Python could not be downloaded ("),
    (". Comprueba la conexión a internet.\"",
     ". Check your internet connection.\""),
    ("Instalando Python (tarda uno o dos minutos)...",
     "Installing Python (takes a minute or two)..."),
    ("el instalador de Python terminó con el código ",
     "the Python installer ended with code "),
    (". Si es un ordenador del centro, ",
     ". If this is a school computer, "),
    ("puede que no permita instalar programas: pide al coordinador TIC que instale Python 3.13 (64 bits).",
     "it may not allow installing programs: ask your IT support to install Python 3.13 (64-bit)."),
    ("Instalación de $AppName  (versión $Version)",
     "Installing $AppName  (version $Version)"),
    ("Esto puede tardar unos minutos la primera vez. No cierres esta ventana.",
     "This can take a few minutes the first time. Do not close this window."),
    ("falta el archivo $f. Descomprime el ZIP completo antes de instalar (no lo abras sin descomprimir).",
     "the file $f is missing. Unpack the whole ZIP before installing (do not open it without unpacking)."),
    ("faltan los archivos layout_omr_*.json. Descomprime el ZIP completo antes de instalar.",
     "the layout_omr_*.json files are missing. Unpack the whole ZIP before installing."),
    ("Comprobando Python...",
     "Checking Python..."),
    (" encontrado.\"",
     " found.\""),
    ("No hay un Python compatible: lo instalo.",
     "No compatible Python: installing it."),
    ("Python no aparece después de instalarlo. Reinicia el ordenador y vuelve a ejecutar el instalador.",
     "Python was not found after installing it. Restart the computer and run the installer again."),
    (") instalado.\"",
     ") installed.\""),
    ("Copiando el programa...",
     "Copying the program..."),
    ("Copiado en ",
     "Copied to "),
    ("Preparando el entorno del programa...",
     "Preparing the program environment..."),
    ("no se ha podido crear el entorno de Python.",
     "the Python environment could not be created."),
    ("Entorno preparado.",
     "Environment ready."),
    ("Instalando los componentes (OpenCV, PyMuPDF, openpyxl...). Puede tardar unos minutos...",
     "Installing the components (OpenCV, PyMuPDF, openpyxl...). This can take a few minutes..."),
    ("No he podido actualizar los componentes (¿sin internet?), pero los que ya había funcionan.",
     "The components could not be updated (no internet?), but the existing ones work."),
    ("no se han podido descargar los componentes. Comprueba la conexión a internet (si estás en la red del centro, prueba desde otra red).",
     "the components could not be downloaded. Check your internet connection (if you are on the school network, try another one)."),
    ("los componentes se han instalado pero no funcionan. Vuelve a ejecutar el instalador.",
     "the components were installed but do not work. Run the installer again."),
    ("Componentes instalados y comprobados.",
     "Components installed and checked."),
    ("Creando los accesos directos...",
     "Creating the shortcuts..."),
    ("Corrige hojas de respuestas tipo test y genera un Excel",
     "Grades multiple-choice answer sheets and creates an Excel file"),
    ("Desinstalar $AppName",
     "Uninstall $AppName"),
    ("Desinstala $AppName",
     "Uninstalls $AppName"),
    ("Acceso directo '$AppName' creado en el Escritorio y en el menú Inicio.",
     "Shortcut '$AppName' created on the Desktop and in the Start menu."),
    ("Instalación terminada'",
     "Installation finished'"),
    ("Para usarlo, haz doble clic en '$AppName' en el Escritorio.",
     "To use it, double-click '$AppName' on the Desktop."),
    ("Se abrirá en el navegador. Funciona sin internet y no envía nada fuera de tu ordenador.",
     "It opens in your browser. It works without the internet and sends nothing outside your computer."),
    ("¿Quieres abrirlo ahora? (S/n)",
     "Do you want to open it now? (Y/n)"),
    ("Se borrarán el programa y sus accesos directos.",
     "The program and its shortcuts will be deleted."),
    ("Python, las hojas de respuestas y los Excel que hayas guardado NO se tocan.",
     "Python, the answer sheets and any Excel files you have saved are NOT touched."),
    ("¿Seguro que quieres desinstalarlo? (s/N)",
     "Are you sure you want to uninstall it? (y/N)"),
    ("'^[sS]'",
     "'^[yY]'"),
    ("Cancelado.",
     "Cancelled."),
    ("se ha desinstalado.",
     "has been uninstalled."),
    ("--preparar",
     "--prepare"),
    ("No se encuentra Python 3. En LliureX viene instalado; en otros sistemas instálalo (python3) y vuelve a abrir corregir.sh.",
     "Python 3 was not found. Install it (python3 package) and open grade.sh again."),
    ("No se puede crear la carpeta ",
     "Cannot create the folder "),
    ("Primera vez: el corrector va a preparar sus componentes.",
     "First time: the grader is going to prepare its components."),
    ("Tarda unos minutos y necesita internet. No cierres la ventana.",
     "It takes a few minutes and needs the internet. Do not close the window."),
    ("Cuando termine, se abrirá solo en el navegador.",
     "When it finishes, it will open in your browser."),
    ("No se han podido instalar los componentes del corrector.",
     "The grader components could not be installed."),
    ("¿Hay conexión a internet? Vuelve a abrir corregir.sh para reintentarlo.",
     "Is there an internet connection? Open grade.sh again to retry."),
    ("Si sigue fallando, usa la versión del móvil (no necesita instalar nada):",
     "If it still fails, use the phone version (nothing to install):"),
    ("Detalle del error: ",
     "Error details: "),
    ("Pulsa Intro para cerrar.",
     "Press Enter to close."),
    ("No encuentro los archivos del programa.",
     "The program files were not found."),
    ("Descomprime el ZIP entero (clic derecho → Extraer aquí) y abre Instalar_Linux.sh desde la carpeta descomprimida.",
     "Unpack the whole ZIP (right-click → Extract here) and open Install_Linux.sh from the unpacked folder."),
    ("No se encuentra Python 3. En LliureX y Ubuntu viene instalado; en otros sistemas instala el paquete python3.",
     "Python 3 was not found. Ubuntu includes it; on other systems install the python3 package."),
    ("== Instalando %s %s ==",
     "== Installing %s %s =="),
    ("No se ha podido copiar ",
     "Could not copy "),
    ("Preparando los componentes (la primera vez tarda unos minutos y necesita internet)...",
     "Preparing the components (the first time takes a few minutes and needs the internet)..."),
    ("Preparando los componentes del corrector.\\nTarda unos minutos la primera vez y necesita internet.",
     "Preparing the grader components.\\nIt takes a few minutes the first time and needs the internet."),
    ("No se han podido preparar los componentes del corrector.",
     "The grader components could not be prepared."),
    ("¿Hay conexión a internet? Vuelve a abrir Instalar_Linux.sh para reintentarlo.",
     "Is there an internet connection? Open Install_Linux.sh again to retry."),
    ("Detalle: ",
     "Details: "),
    ("Mientras tanto puedes usar la versión del móvil: ",
     "Meanwhile you can use the phone version: "),
    ("Corrige exámenes tipo test a partir de fotos o escaneos de las hojas de respuestas",
     "Grades multiple-choice tests from photos or scans of the answer sheets"),
    ("Listo: $NAME $VERSION instalado.",
     "Done: $NAME $VERSION installed."),
    ("Ábrelo desde el menú de aplicaciones (Educación) o con el icono del Escritorio.",
     "Open it from the applications menu (Education) or with the Desktop icon."),
    ("Si el icono del Escritorio pide confirmación la primera vez, elige «Confiar y ejecutar».",
     "If the Desktop icon asks for confirmation the first time, choose “Trust and Launch”."),
    ("Para desinstalarlo: ",
     "To uninstall it: "),
    ("¿Desinstalar el Corrector Hoja de Burbujas? Tus Excel y tus exámenes escaneados no se borran.",
     "Uninstall Bubble Sheet Grader? Your Excel files and scanned tests are not deleted."),
    ("[s/N]",
     "[y/N]"),
    ("s|S|si|sí|Sí|SI)",
     "y|Y|yes|Yes|YES)"),
    ("Desinstalado.",
     "Uninstalled."),
]
# Si aparece algo de esto en un archivo en inglés, falta un texto en la tabla
ESPANOL = re.compile(r"[áéíóúñ¿¡]|\b(el|los|las|una|para|con|sobre|carpeta|archivo|ejecuta|arrastra|descarga|pulsa|notas|instalar|corrector|hoja|exámenes)\b", re.I)
PERMITIDO = ("$HOME/Escritorio", "corrector_omr.py", "requirements-corrector.txt", "corrector_omr", "$escritorio", "corrector.png", "corrector.ico")


def sin_comentarios(s: str) -> str:
    s = re.sub(r"<#.*?#>\n", "", s, flags=re.S)
    return "\n".join(re.sub(r"\s{2,}# .*$", "", l) for l in s.split("\n") if not re.match(r"\s*(rem |#(?!!|requires))", l))


def traducir(origen: str):
    s = sin_comentarios((RAIZ / origen).read_text(encoding="utf-8-sig"))
    usados = set()
    for es, en in sorted(TEXTOS, key=lambda x: -len(x[0])):
        if es in s:
            usados.add(es)
            s = s.replace(es, en)
    marca = f"Generated from {origen} by herramientas/crear_instaladores_en.py - do not edit"
    primera, resto = s.split("\n", 1)
    s = f"{primera}\n{'rem' if origen.endswith('.bat') else '#'} {marca}\n{resto}"
    for n, l in enumerate(s.split("\n"), 1):
        t = l
        for p in PERMITIDO + (marca,):
            t = t.replace(p, "")
        if ESPANOL.search(t):
            sys.exit(f"[X] {origen}: queda español sin traducir (línea {n}): {l.strip()}")
    return s, usados


def main():
    comprobar, mal, usados = "--comprobar" in sys.argv, [], set()
    for origen, destino in ARCHIVOS.items():
        s, u = traducir(origen)
        usados |= u
        d = RAIZ / destino
        if comprobar:
            if not d.exists() or d.read_text(encoding="utf-8-sig") != s:
                mal.append(destino)
            continue
        d.parent.mkdir(exist_ok=True)
        with d.open("w", encoding="utf-8-sig" if d.suffix == ".ps1" else "utf-8",   # PowerShell 5 necesita la marca BOM
                    newline="\r\n" if d.suffix == ".bat" else "\n") as f:
            f.write(s)
        d.chmod(0o755 if d.suffix == ".sh" else 0o644)
        print("Creado:", destino)
    sobran = [es for es, _ in TEXTOS if es not in usados]
    if sobran:
        sys.exit("[X] Textos de la tabla que ya no están en los originales:\n   " + "\n   ".join(sobran))
    if mal:
        sys.exit("[X] No están al día (ejecuta herramientas/crear_instaladores_en.py): " + ", ".join(mal))


if __name__ == "__main__":
    main()
