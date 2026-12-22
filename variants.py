#!/usr/bin/env python3
"""Genera las seis hojas sin numerar (castellano/valenciano/inglés, 4/5 opciones)."""
from bubblesheet import FOLDER, generate

for out, lang, n in [
    ("Hoja_respuestas_80.pdf", "es", 4),
    ("Hoja_respuestas_80_ABCDE.pdf", "es", 5),
    ("Full_respostes_80_ABCD.pdf", "va", 4),
    ("Full_respostes_80_ABCDE.pdf", "va", 5),
    ("Answer_sheet_80_ABCD.pdf", "en", 4),
    ("Answer_sheet_80_ABCDE.pdf", "en", 5),
]:
    out = FOLDER[lang] / out
    generate(out, lang, n)
    print("ok", out)
