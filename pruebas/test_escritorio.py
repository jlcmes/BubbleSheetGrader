#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Pruebas del corrector de escritorio en los dos idiomas:  python3 pruebas/test_escritorio.py

  - cada texto T(...) de corrector_omr.py tiene su inglés en textos_en.py y no sobra ninguno;
  - la ventana del navegador queda entera en inglés;
  - los instaladores en inglés están al día con los españoles;
  - corrige las mismas hojas (de los tres idiomas) y da las mismas notas en español y en inglés.
"""
import ast
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ))
from textos_en import EN, PAGINA  # noqa: E402

FUENTE = (RAIZ / "corrector_omr.py").read_text(encoding="utf-8")


def rellenar(pdf, pagina, respuestas, salida, modelo=None):
    """Dibuja las burbujas marcadas sobre una hoja en blanco y la guarda como foto."""
    import pymupdf
    L = json.loads((RAIZ / "layout_omr_v1.2_4.json").read_text())
    k = 72 / 25.4
    d = pymupdf.open(str(pdf))
    pg = d[pagina]
    puntos = [L["answers"][str(q)][a] for q, x in respuestas.items() for a in x]
    if modelo:
        puntos.append(L["model"][modelo])
    for x, y in puntos:
        pg.draw_oval(pymupdf.Rect((x - 2.6) * k, (y - 1.8) * k, (x + 2.6) * k, (y + 1.8) * k),
                     color=(0, 0, 0), fill=(0, 0, 0))
    pg.get_pixmap(dpi=200).save(str(salida))


class TestTextos(unittest.TestCase):
    def test_traducciones_completas(self):
        usados = set()
        for n in ast.walk(ast.parse(FUENTE)):
            if isinstance(n, ast.Call) and getattr(n.func, "id", "") == "T":
                self.assertIsInstance(n.args[0], ast.Constant)
                usados.add(n.args[0].value)
                self.assertEqual(n.args[0].value.count("{}"), len(n.args) - 1, n.args[0].value)
        self.assertEqual(usados - set(EN), set(), "textos sin traducir")
        self.assertEqual(set(EN) - usados, set(), "traducciones que sobran")
        for es, en in EN.items():
            self.assertEqual(es.count("{}"), en.count("{}"), es)

    def test_ventana_en_ingles(self):
        pagina = FUENTE[FUENTE.index('PAGE = r"""'):FUENTE.index("</body></html>")]
        for es, en in PAGINA:
            self.assertIn(es, pagina)
            pagina = pagina.replace(es, en)
        pagina = re.sub(r"^//.*$|^<textarea.*$", "", pagina, flags=re.M)
        self.assertEqual(re.findall(r".{0,30}[áéíóúñ¿¡«].{0,30}", pagina), [])

    def test_instaladores_al_dia(self):
        r = subprocess.run([sys.executable, str(RAIZ / "herramientas" / "crear_instaladores_en.py"), "--comprobar"],
                           capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)


class TestCorreccion(unittest.TestCase):
    def test_lista_de_clase_y_packs(self):
        from corrector_omr import list_offset
        for nums, n, off in [([1, 5], 25, 0), ([33, 40], 40, 0), ([2, 58], 60, 0), ([61, 90], 35, 60),
                             ([31, 55], 28, 30), ([32], 0, 30), ([61, 70], 80, 0), ([], 40, 0)]:
            self.assertEqual(list_offset(nums, n), off, (nums, n))

    def test_mismas_notas_en_los_dos_idiomas(self):
        from openpyxl import load_workbook
        clave = {q: "ABCD"[q % 4] for q in range(1, 21)}
        fallos = {**clave, 1: "D", 2: "AB"}
        del fallos[3]
        with tempfile.TemporaryDirectory() as t:
            t = Path(t)
            (t / "ex").mkdir()
            rellenar(RAIZ / "util/english/Answer_sheet_80_ABCD.pdf", 0, clave, t / "key.png")
            rellenar(RAIZ / "util/english/Numbered_sheets_ABCD_001-060.pdf", 0, fallos, t / "ex/1.png")
            rellenar(RAIZ / "util/castellano/Hojas_numeradas_ABCD_001-060.pdf", 36, clave, t / "ex/2.png", "B")
            rellenar(RAIZ / "util/valencia/Fulls_numerats_ABCD_001-060.pdf", 59, clave, t / "ex/3.png")
            filas = {}
            for l in ("es", "en"):
                r = subprocess.run([sys.executable, str(RAIZ / "corrector_omr.py"), "--lang", l, "--claves", str(t / "key.png"),
                                    "--alumnos", str(t / "ex"), "-o", str(t / f"{l}.xlsx"), "--penalizacion", "1/3"],
                                   capture_output=True, text=True, encoding="utf-8",
                                   env={**os.environ, "PYTHONIOENCODING": "utf-8"}, timeout=300)
                self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
                if l == "en":
                    self.assertEqual(re.findall(r"[áéíóúñ¿¡«]", r.stdout), [], r.stdout)
                    self.assertIn("several marks in 2", load_workbook(t / "en.xlsx").worksheets[0]["J2"].value)
                wb = load_workbook(t / f"{l}.xlsx")
                filas[l] = [[c.value for c in f[:9]] for f in wb.worksheets[0].iter_rows(min_row=2)]
                self.assertEqual(wb.sheetnames, ["Resultados", "Claves", "Leyenda"] if l == "es" else ["Results", "Answer keys", "Legend"])
            self.assertEqual(filas["es"], filas["en"])
            # de la 1 a la 60: las que faltan salen como «No presentado», sin nota
            self.assertEqual([f[0] for f in filas["en"]], list(range(1, 61)))
            self.assertEqual({f[0]: f[8] for f in filas["en"] if f[8] is not None}, {1: 8.17, 37: 10, 60: 10})


if __name__ == "__main__":
    unittest.main()
