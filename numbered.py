#!/usr/bin/env python3
"""Hojas numeradas (nº y código de barras).  Uso: python3 numbered.py [copias] [primer_numero] [es|va|en] [4|5]"""
import sys
from bubblesheet import FOLDER, NUMBERED, generate

n = int(sys.argv[1]) if len(sys.argv) > 1 else 60
start = int(sys.argv[2]) if len(sys.argv) > 2 else 1
lang = sys.argv[3] if len(sys.argv) > 3 else "es"
nopts = int(sys.argv[4]) if len(sys.argv) > 4 else 4
letters = "ABCDE"[:nopts]
base = NUMBERED[lang]
out = FOLDER[lang] / f"{base}_{letters}_{start:03d}-{start + n - 1:03d}.pdf"
generate(out, lang, nopts, range(start, start + n))
print("ok", out)
