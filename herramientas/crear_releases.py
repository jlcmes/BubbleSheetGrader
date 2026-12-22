#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Genera en dist/ los ZIP de la release:
    CorrectorHojaBurbujas_Windows.zip, CorrectorHojaBurbujas_Linux.zip   (castellano y valenciano)
    BubbleSheetGrader_Windows.zip, BubbleSheetGrader_Linux.zip           (inglés)
    Bubble_Sheets_English.zip                                            (solo las hojas en inglés + tutorial en inglés)
    Hojas_respuestas_PDF.zip                                             (todas las hojas, por idioma)

Uso:  python3 herramientas/crear_releases.py
"""
import re
import stat
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
VERSION = re.search(r'^VERSION = "([^"]+)"', (RAIZ / "corrector_omr.py").read_text(encoding="utf-8"), re.M).group(1)
DIST = RAIZ / "dist"
PROGRAMA = ["corrector_omr.py", "idioma.py", "textos_en.py", "requirements-corrector.txt",
            *sorted(p.name for p in RAIZ.glob("layout_omr_v*_*.json"))]
TUTORIALES = ["Tutorial_corrector_OMR.pdf", "Tutorial_corrector_OMR_va.pdf"]
TUTORIAL_EN = "Tutorial_bubble_sheet_grader_en.pdf"
SISTEMAS = {
    ("Windows", "es"): ["Instalar_Windows.bat", "windows/instalar.ps1", "windows/desinstalar.ps1", "windows/corrector.ico"],
    ("Linux", "es"): ["Instalar_Linux.sh", "corregir.sh", "linux/instalar.sh", "linux/desinstalar.sh", "linux/corrector.png"],
    ("Windows", "en"): ["Install_Windows.bat", "windows/install.ps1", "windows/uninstall.ps1", "windows/corrector.ico"],
    ("Linux", "en"): ["Install_Linux.sh", "grade.sh", "linux/install.sh", "linux/uninstall.sh", "linux/corrector.png"],
}


def poner(z, origen: Path, destino: str):
    info = zipfile.ZipInfo.from_file(origen, destino)
    info.external_attr = (stat.S_IFREG | (0o755 if origen.suffix == ".sh" else 0o644)) << 16
    info.compress_type = zipfile.ZIP_DEFLATED
    z.writestr(info, origen.read_bytes())


def crear(sistema, lengua):
    en = lengua == "en"
    nombre = "BubbleSheetGrader" if en else "CorrectorHojaBurbujas"
    base = f"{nombre}_v{VERSION}" + ("_Linux" if sistema == "Linux" else "")
    with zipfile.ZipFile(DIST / f"{nombre}_{sistema}.zip", "w") as z:
        for f in PROGRAMA + SISTEMAS[sistema, lengua] + ([TUTORIAL_EN] if en else TUTORIALES):
            poner(z, RAIZ / f, f"{base}/{f}")
        leeme = "README.txt" if en else "LEEME.txt"
        poner(z, RAIZ / sistema.lower() / leeme, f"{base}/{leeme}")
        for carpeta in (["english"] if en else ["castellano", "valencia"]):
            for f in sorted((RAIZ / "util" / carpeta).glob("*.pdf")):
                poner(z, f, f"{base}/Sheets to print/{f.name}" if en else f"{base}/Hojas para imprimir/{carpeta}/{f.name}")
    print("Creado:", f"dist/{nombre}_{sistema}.zip")


if __name__ == "__main__":
    DIST.mkdir(exist_ok=True)
    for s, l in SISTEMAS:
        crear(s, l)
    with zipfile.ZipFile(DIST / "Bubble_Sheets_English.zip", "w") as z:
        for f in sorted((RAIZ / "util" / "english").glob("*.pdf")) + [RAIZ / TUTORIAL_EN]:
            poner(z, f, f"Bubble_Sheets_English/{f.name}")
    print("Creado: dist/Bubble_Sheets_English.zip")
    with zipfile.ZipFile(DIST / "Hojas_respuestas_PDF.zip", "w") as z:
        for f in sorted((RAIZ / "util").glob("*/*.pdf")):
            poner(z, f, f"{f.parent.name}/{f.name}")
    print("Creado: dist/Hojas_respuestas_PDF.zip")
