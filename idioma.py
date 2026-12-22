# -*- coding: utf-8 -*-
"""Idioma de los mensajes. El código está escrito en español: T("texto {}", dato)
devuelve el texto en español o su traducción de textos_en.py. Así hay un solo
programa y las mejoras llegan a los dos idiomas a la vez.

Se elige con --lang es|en, con la variable CORRECTOR_IDIOMA (la ponen los
lanzadores de cada versión) o, si no, según el idioma del ordenador."""
import os
import sys

from textos_en import EN, PAGINA

OPCIONES = ("--lang", "--idioma")


def _separar(args):
    """Devuelve (idioma pedido o None, resto de argumentos)."""
    resto, pedido, i = [], None, 0
    while i < len(args):
        nombre, _, valor = args[i].partition("=")
        if nombre in OPCIONES:
            if not valor and i + 1 < len(args):
                i += 1
                valor = args[i]
            pedido = valor.lower()
        else:
            resto.append(args[i])
        i += 1
    return pedido, resto


def _del_sistema():
    """Español si el ordenador está en español, valenciano/catalán, gallego o euskera."""
    if sys.platform == "win32":
        try:
            import ctypes
            principal = ctypes.windll.kernel32.GetUserDefaultUILanguage() & 0x3FF
            return "es" if principal in (0x0A, 0x03, 0x56, 0x2D) else "en"
        except (AttributeError, OSError):
            return "es"
    loc = os.environ.get("LC_ALL") or os.environ.get("LC_MESSAGES") or os.environ.get("LANG") or ""
    if loc.split(".")[0] in ("", "C", "POSIX"):
        return "es"
    return "es" if loc[:2].lower() in ("es", "ca", "gl", "eu") else "en"


def _elegir():
    for v in (_separar(sys.argv[1:])[0], os.environ.get("CORRECTOR_IDIOMA", "").lower()):
        if v in ("es", "en"):
            return v
    return _del_sistema()


IDIOMA = _elegir()


def T(texto: str, *datos) -> str:
    if IDIOMA == "en":
        texto = EN.get(texto, texto)
    if not datos:
        return texto
    trozos = texto.split("{}")
    return trozos[0] + "".join(str(d) + t for d, t in zip(datos, trozos[1:]))


def traducir_pagina(html: str) -> str:
    """La ventana del navegador (PAGE) en el idioma elegido."""
    if IDIOMA == "en":
        for es, en in PAGINA:
            html = html.replace(es, en)
    return html
