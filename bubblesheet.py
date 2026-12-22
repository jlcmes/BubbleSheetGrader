#!/usr/bin/env python3
"""
Generador de hojas de respuestas OMR (plantilla v1.1).

    python3 bubblesheet.py                         # util/castellano/Hoja_respuestas_80.pdf (castellano, A–D)
    python3 bubblesheet.py --idioma va --opciones 5 -o Full_respostes_80_ABCDE.pdf
    python3 bubblesheet.py --numeradas 30 --desde 1 # 30 hojas numeradas con QR

Cada ejecución guarda también layout_omr_v1.1_<n>.json, con la posición exacta de
cada burbuja, que usa corrector_omr.py.
"""
import argparse
import json
from pathlib import Path

from reportlab.lib.colors import Color, black, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas

VERSION = "1.2"
HERE = Path(__file__).resolve().parent
W, H = A4
GRAY = Color(0.45, 0.45, 0.45)
LIGHT = Color(0.80, 0.80, 0.80)
TINT = Color(0.93, 0.93, 0.93)

TEXTS = {
    "es": {
        "title": "HOJA DE RESPUESTAS",
        "doc": "Hoja de respuestas",
        "personal": "DATOS PERSONALES",
        "name": "NOMBRE", "surname": "APELLIDOS",
        "hint": "ESCRIBE EN MAYÚSCULAS · UNA LETRA POR CASILLA · USA ESPACIOS",
        "module": "MÓDULO / ASIGNATURA", "group": "GRUPO / CURSO", "date": "FECHA",
        "instr": "INSTRUCCIONES",
        "lines": [
            "1. Usa bolígrafo negro o azul oscuro, o lápiz 2B.",
            "2. No dobles la hoja ni escribas fuera de los espacios.",
            "3. NIA y código de examen: solo si te los pide tu profesor/a.",
            "4. Marca tu MODELO solo si te lo pide tu profesor/a.",
            "5. Rellena la burbuja entera (si la rodeas, no se lee).",
            "6. Tacha con una X las respuestas que desees anular.",
        ],
        "ok": "CORRECTO", "bad": "INCORRECTO",
        "cap1": "Respuesta: B", "cap2": "Corregida: C",
        "note": "Las marcas incorrectas pueden no leerse y contar como pregunta en blanco.",
        "code": "CÓDIGO DE EXAMEN", "nia": "NIA · Nº DE IDENTIFICACIÓN DEL ALUMNO/A",
        "model": "MODELO", "answers": "RESPUESTAS", "grade": "NOTA",
        "footer": "Plantilla OMR v{v} · A4 · 80 × {n} opciones",
        "code_hint": "Nº de hoja en código: no escribas en esta zona",
    },
    "va": {
        "title": "FULL DE RESPOSTES",
        "doc": "Full de respostes",
        "personal": "DADES PERSONALS",
        "name": "NOM", "surname": "COGNOMS",
        "hint": "ESCRIU EN MAJÚSCULES · UNA LLETRA PER CASELLA · UTILITZA ESPAIS",
        "module": "MÒDUL / ASSIGNATURA", "group": "GRUP / CURS", "date": "DATA",
        "instr": "INSTRUCCIONS",
        "lines": [
            "1. Usa bolígraf negre o blau fosc, o llapis 2B.",
            "2. No doblegues el full ni escrigues fora dels espais.",
            "3. NIA i codi d'examen: només si t'ho demana el professor/a.",
            "4. Marca el teu MODEL només si t'ho demana el professor/a.",
            "5. Emplena la bombolla sencera (si l'encercles, no es llig).",
            "6. Ratlla amb una X les respostes que vulgues anul·lar.",
        ],
        "ok": "CORRECTE", "bad": "INCORRECTE",
        "cap1": "Resposta: B", "cap2": "Corregida: C",
        "note": "Les marques incorrectes poden no llegir-se i comptar com a pregunta en blanc.",
        "code": "CODI D'EXAMEN", "nia": "NIA · NÚM. D'IDENTIFICACIÓ DE L'ALUMNE/A",
        "model": "MODEL", "answers": "RESPOSTES", "grade": "NOTA",
        "footer": "Plantilla OMR v{v} · A4 · 80 × {n} opcions",
        "code_hint": "Núm. de full en codi: no escrigues en aquesta zona",
    },
    "en": {
        "title": "ANSWER SHEET",
        "doc": "Answer sheet",
        "personal": "STUDENT INFORMATION",
        "name": "FIRST NAME", "surname": "LAST NAME",
        "hint": "WRITE IN CAPITALS · ONE LETTER PER BOX · USE SPACES",
        "module": "COURSE / SUBJECT", "group": "GROUP / CLASS", "date": "DATE",
        "instr": "INSTRUCTIONS",
        "lines": [
            "1. Use a black or dark blue pen, or a No. 2 (2B) pencil.",
            "2. Do not fold the sheet or write outside the spaces.",
            "3. Student ID and exam code: only if your teacher asks.",
            "4. Mark your VERSION only if your teacher asks.",
            "5. Fill in the whole bubble (circling it is not read).",
            "6. Cross out with an X any answer you want to cancel.",
        ],
        "ok": "CORRECT", "bad": "INCORRECT",
        "cap1": "Answer: B", "cap2": "Changed to: C",
        "note": "Incorrect marks may not be read and may count as a blank question.",
        "code": "EXAM CODE", "nia": "STUDENT ID NUMBER",
        "model": "VERSION", "answers": "ANSWERS", "grade": "GRADE",
        "footer": "OMR template v{v} · A4 · 80 × {n} options",
        "code_hint": "Sheet number code: do not write in this area",
    },
}

# ArUco DICT_4X4_50, ids 0 = arriba-izq, 1 = arriba-der, 2 = abajo-der, 3 = abajo-izq
ARUCO = {
    0: ["111111", "101001", "110101", "111001", "111011", "111111"],
    1: ["111111", "111111", "100001", "101101", "101011", "111111"],
    2: ["111111", "111001", "111001", "111011", "100101", "111111"],
    3: ["111111", "101101", "101101", "110111", "110011", "111111"],
}
S, EDGE = 9, 7.5             # tamaño de la marca y distancia al borde (mm)
BW, BH = 5.2, 3.6            # burbuja de respuesta (mm)
GBW, GBH = 5.4, 3.9          # burbuja de NIA / código
MODELS = "ABCD"


def M(v):
    return v * mm


def tpl(x, y):
    """mm de reportlab (origen abajo) -> mm de plantilla (origen arriba-izquierda)."""
    return [round(x, 3), round(297 - y, 3)]


def answer_x(k, nopts):
    """x de la opción k dentro de una columna de 45,5 mm."""
    return (15 + k * 8.2) if nopts == 4 else (13.2 + k * 7.1)


def draw_page(c, T, opts, sheet_no, layout):
    nopts = len(opts)

    # ---------- marcas ArUco ----------
    def aruco(mid, x, y):
        cell = S / 6
        c.setFillColor(black)
        for r, bits in enumerate(ARUCO[mid]):
            for k, bit in enumerate(bits):
                if bit == "1":
                    c.rect(M(x + k * cell), M(y + S - (r + 1) * cell), M(cell) + 0.3, M(cell) + 0.3, stroke=0, fill=1)
    corners = {0: (EDGE, 297 - EDGE), 1: (210 - EDGE, 297 - EDGE), 2: (210 - EDGE, EDGE), 3: (EDGE, EDGE)}
    for mid, (x, y) in corners.items():
        layout["aruco"][str(mid)] = tpl(x, y)
    aruco(0, EDGE, 297 - EDGE - S)
    aruco(1, 210 - EDGE - S, 297 - EDGE - S)
    aruco(2, 210 - EDGE - S, EDGE)
    aruco(3, EDGE, EDGE)

    # ---------- título ----------
    c.setFillColor(black)
    c.setFont("Helvetica-Bold", 15)
    c.drawCentredString(W / 2, M(281), T["title"])

    # ---------- datos personales ----------
    def field(x, y, w, h, label):
        c.setFillColor(TINT)
        c.rect(M(x), M(y + h - 3.6), M(w), M(3.6), stroke=0, fill=1)
        c.setStrokeColor(black)
        c.setLineWidth(0.7)
        c.rect(M(x), M(y), M(w), M(h), stroke=1, fill=0)
        c.setFillColor(black)
        c.setFont("Helvetica-Bold", 6.5)
        c.drawString(M(x + 1.2), M(y + h - 2.7), label)

    def grid_field(x, y, n, label):
        bw, h = 5.5, 11
        w = n * bw + 2
        field(x, y, w, h, label)
        c.setFillColor(GRAY)
        c.setFont("Helvetica-Oblique", 5)
        c.drawRightString(M(x + w - 1.2), M(y + h - 2.7), T["hint"])
        c.setStrokeColor(GRAY)
        c.setLineWidth(0.5)
        for i in range(n):
            c.rect(M(x + 1 + i * bw), M(y + 1), M(bw), M(6.2), stroke=1, fill=0)

    dx, dtop, dw, dbot = 14.5, 278, 182, 236.5
    c.setStrokeColor(black)
    c.setLineWidth(0.8)
    c.rect(M(dx), M(dbot), M(dw), M(dtop - dbot), stroke=1, fill=0)
    c.setFillColor(black)
    c.rect(M(dx), M(dtop - 5), M(dw), M(5), stroke=0, fill=1)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawCentredString(M(dx + dw / 2), M(dtop - 3.6), T["personal"])
    grid_field(16, 261, 32, T["name"])
    grid_field(16, 249, 32, T["surname"])
    field(16, 238, 94, 10, T["module"])
    field(112, 238, 44, 10, T["group"])
    field(158, 238, 36, 10, T["date"])
    layout["anon_rect"] = [dx - 1, 297 - dtop - 1, dw + 2, dtop - dbot + 2]

    # ---------- burbujas ----------
    def bubble(cx, cy, txt, size=5.6):
        c.setStrokeColor(GRAY)
        c.setLineWidth(0.6)
        c.ellipse(M(cx - BW / 2), M(cy - BH / 2), M(cx + BW / 2), M(cy + BH / 2), stroke=1, fill=0)
        c.setFillColor(GRAY)
        c.setFont("Helvetica", size)
        c.drawCentredString(M(cx), M(cy - 0.95), txt)

    def gbubble(cx, cy, txt):
        c.setStrokeColor(GRAY)
        c.setLineWidth(0.6)
        c.ellipse(M(cx - GBW / 2), M(cy - GBH / 2), M(cx + GBW / 2), M(cy + GBH / 2), stroke=1, fill=0)
        c.setFillColor(GRAY)
        c.setFont("Helvetica", 6)
        c.drawCentredString(M(cx), M(cy - 1.0), txt)

    def code_grid(x, y_top, digits, title, h, key):
        col = 6.2
        w = digits * col + 4
        c.setStrokeColor(black)
        c.setLineWidth(0.8)
        c.rect(M(x), M(y_top - h), M(w), M(h), stroke=1, fill=0)
        c.setFillColor(black)
        c.rect(M(x), M(y_top - 5), M(w), M(5), stroke=0, fill=1)
        c.setFillColor(white)
        fs = 7.5
        while c.stringWidth(title, "Helvetica-Bold", fs) > M(w - 2):
            fs -= 0.25
        c.setFont("Helvetica-Bold", fs)
        c.drawCentredString(M(x + w / 2), M(y_top - 3.6), title)
        box_top, box_h = y_top - 6.5, 8
        for i in range(digits):
            bx = x + 2 + i * col
            c.setStrokeColor(black)
            c.setLineWidth(0.6)
            c.rect(M(bx + 0.3), M(box_top - box_h), M(col - 0.6), M(box_h), stroke=1, fill=0)
        first = box_top - box_h - 4
        row = (first - (y_top - h + 3)) / 9
        layout["fields"][key] = {"size": [GBW, GBH], "digits": [[] for _ in range(digits)]}
        for i in range(digits):
            cx = x + 2 + i * col + col / 2
            for d in range(10):
                gbubble(cx, first - d * row, str(d))
                layout["fields"][key]["digits"][i].append(tpl(cx, first - d * row))

    # ---------- instrucciones ----------
    ix, iy_top, iw, ih = 14.5, 234, 95, 62
    c.setStrokeColor(black)
    c.setLineWidth(0.8)
    c.rect(M(ix), M(iy_top - ih), M(iw), M(ih), stroke=1, fill=0)
    c.setFillColor(black)
    c.rect(M(ix), M(iy_top - 5), M(iw), M(5), stroke=0, fill=1)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawCentredString(M(ix + iw / 2), M(iy_top - 3.6), T["instr"])
    c.setFillColor(black)
    c.setFont("Helvetica", 7.5)
    for i, t in enumerate(T["lines"]):
        c.drawString(M(ix + 2.5), M(iy_top - 12 - i * 5), t)

    ey = iy_top - 48
    SP = 5.9

    def filled(cx):
        c.setFillColor(black)
        c.ellipse(M(cx - BW / 2), M(ey - BH / 2), M(cx + BW / 2), M(ey + BH / 2), stroke=0, fill=1)

    def big_x(cx):
        c.setStrokeColor(black)
        c.setLineWidth(1.0)
        c.line(M(cx - 3.4), M(ey - 2.6), M(cx + 3.4), M(ey + 2.6))
        c.line(M(cx - 3.4), M(ey + 2.6), M(cx + 3.4), M(ey - 2.6))

    def caption(x, t):
        c.setFillColor(black)
        c.setFont("Helvetica-Bold", 5.8)
        c.drawCentredString(M(x), M(ey - 5), t)

    ex = ix + 5.5
    ex2 = ix + (32 if nopts == 4 else 36.5)
    bad_x = ix + (64 if nopts == 4 else 70)
    bad_step = 10.5 if nopts == 4 else 9
    c.setFillColor(black)
    c.setFont("Helvetica-Bold", 6.5)
    c.drawString(M(ix + 2.5), M(ey + 5), T["ok"])
    c.drawString(M(bad_x - 4), M(ey + 5), T["bad"])
    for k, L in enumerate(opts):
        cx = ex + k * SP
        filled(cx) if L == "B" else bubble(cx, ey, L)
    caption(ex + (nopts - 1) / 2 * SP, T["cap1"])
    for k, L in enumerate(opts):
        cx = ex2 + k * SP
        filled(cx) if L in "AC" else bubble(cx, ey, L)
    big_x(ex2)
    caption(ex2 + (nopts - 1) / 2 * SP, T["cap2"])
    for k, m in enumerate(["tick", "dot", "circle"]):
        cx = bad_x + k * bad_step
        bubble(cx, ey, "B")
        c.setStrokeColor(black)
        c.setLineWidth(0.9)
        if m == "tick":
            p = c.beginPath()
            p.moveTo(M(cx - 1.8), M(ey))
            p.lineTo(M(cx - 0.4), M(ey - 1.4))
            p.lineTo(M(cx + 2.2), M(ey + 2.0))
            c.drawPath(p)
        elif m == "dot":
            c.setFillColor(black)
            c.circle(M(cx), M(ey), M(0.7), stroke=0, fill=1)
        else:
            c.ellipse(M(cx - BW / 2 - 1), M(ey - BH / 2 - 1), M(cx + BW / 2 + 1), M(ey + BH / 2 + 1), stroke=1, fill=0)
    c.setFillColor(GRAY)
    c.setFont("Helvetica-Oblique", 5.8)

    # ---------- código y NIA ----------
    code_grid(112, 234, 4, T["code"], 62, "codigo")
    code_grid(142.5, 234, 8, T["nia"], 62, "nia")

    # ---------- línea separadora ----------
    c.setStrokeColor(black)
    c.setLineWidth(1.6)
    c.line(M(8), M(170), M(202), M(170))

    # ---------- bloque de respuestas ----------
    x0, colw = 14.5, 45.5
    FW = colw * 4
    row = 6.7
    band_top, BAND_H = 168, 9
    band_bot = band_top - BAND_H
    first = band_bot - 4.2
    frame_bot = first - 19 * row - 3.6

    def inset(x, w, label, lw):
        y, h = band_bot + 1, BAND_H - 2
        c.setFillColor(white)
        c.rect(M(x), M(y), M(w), M(h), stroke=0, fill=1)
        c.setStrokeColor(black)
        c.setLineWidth(0.6)
        c.line(M(x + lw), M(y), M(x + lw), M(y + h))
        c.rect(M(x), M(y), M(w), M(h), stroke=1, fill=0)
        c.setFillColor(black)
        c.setFont("Helvetica-Bold", 7)
        c.drawCentredString(M(x + lw / 2), M(y + h / 2 - 1.2), label)
        return y, h

    # nº de hoja
    nx, NUM_W = x0 + 1, 16
    ny, nh = band_bot + 1, BAND_H - 2
    c.setFillColor(white)
    c.rect(M(nx), M(ny), M(NUM_W), M(nh), stroke=0, fill=1)
    c.setStrokeColor(black)
    c.setLineWidth(0.6)
    c.rect(M(nx), M(ny), M(NUM_W), M(nh), stroke=1, fill=0)
    if sheet_no is not None:
        c.setFillColor(black)
        c.setFont("Helvetica-Bold", 12)
        c.drawCentredString(M(nx + NUM_W / 2), M(ny + nh / 2 - 2.1), str(sheet_no))

    # nota (a la derecha) y modelo A–D justo antes
    NOTA_W, MOD_W = 34, 46
    nota_x = x0 + FW - 1 - NOTA_W
    mx = nota_x - 1 - MOD_W
    # código de barras del nº de hoja, entre el nº y el modelo (bloques gruesos: se leen aunque la foto salga movida)
    cx0, cx1 = nx + NUM_W + 1, mx - 1
    c.setStrokeColor(black)
    c.setLineWidth(0.6)
    c.rect(M(cx0), M(ny), M(cx1 - cx0), M(nh), stroke=1, fill=0)
    nc = dict(NUM_CODE)
    nc["x0"] = round(cx0 + ((cx1 - cx0) - ((nc["n"] - 1) * nc["pitch"] + nc["w"])) / 2, 2)
    nc["y"] = 297 - (ny + nh / 2)
    if sheet_no is not None:
        c.setStrokeColor(GRAY)
        c.setLineWidth(0.3)
        for i, bit in enumerate(num_code_bits(sheet_no, nc["n"])):
            c.setFillColor(black)
            c.rect(M(nc["x0"] + i * nc["pitch"]), M(297 - nc["y"] - nc["h"] / 2), M(nc["w"]), M(nc["h"]),
                   stroke=0 if bit else 1, fill=bit)
    layout["num_code"] = nc
    my_, mh = inset(mx, MOD_W, T["model"], 13.5)
    for k, L in enumerate(MODELS):
        cx, cyb = mx + 18.5 + k * 7.6, my_ + mh / 2
        c.setStrokeColor(GRAY)
        c.setLineWidth(0.7)
        c.ellipse(M(cx - 2.9), M(cyb - 2.0), M(cx + 2.9), M(cyb + 2.0), stroke=1, fill=0)
        c.setFillColor(GRAY)
        c.setFont("Helvetica-Bold", 6.5)
        c.drawCentredString(M(cx), M(cyb - 1.1), L)
        layout["model"][L] = tpl(cx, cyb)
    layout["model_size"] = [5.8, 4.0]

    inset(nota_x, NOTA_W, T["grade"], 11)

    c.setStrokeColor(black)
    c.setLineWidth(0.8)
    c.line(M(x0), M(band_bot), M(x0 + FW), M(band_bot))
    c.setLineWidth(0.9)
    c.rect(M(x0), M(frame_bot), M(FW), M(band_top - frame_bot), stroke=1, fill=0)

    for col in range(4):
        cx0 = x0 + col * colw
        for r in range(20):
            q = col * 20 + r + 1
            cy = first - r * row
            if r in (5, 10, 15):                      # línea fina entre bloques de 5 preguntas
                c.setStrokeColor(GRAY)
                c.setLineWidth(0.25)
                c.line(M(cx0 + 1.5), M(cy + row / 2), M(cx0 + colw - 1.5), M(cy + row / 2))
            c.setFillColor(black)
            c.setFont("Helvetica-Bold", 8.5)
            c.drawRightString(M(cx0 + (8.5 if nopts == 4 else 7.8)), M(cy - 1.2), str(q))
            for k, L in enumerate(opts):
                bx = cx0 + answer_x(k, nopts)
                bubble(bx, cy, L, size=6)
                layout["answers"].setdefault(str(q), {})[L] = tpl(bx, cy)
        if col > 0:
            c.setStrokeColor(LIGHT)
            c.setLineWidth(0.6)
            c.line(M(cx0), M(frame_bot + 1.5), M(cx0), M(band_bot - 1.5))
    for r in range(20):
        cy = first - r * row
        c.setFillColor(black)
        c.rect(M(x0 - 4.3), M(cy - 0.9), M(2.6), M(1.8), stroke=0, fill=1)
        c.rect(M(x0 + FW + 1.7), M(cy - 0.9), M(2.6), M(1.8), stroke=0, fill=1)
    layout["bubble_size"] = [BW, BH]

    # ---------- pie y QR ----------
    c.setFillColor(GRAY)
    c.setFont("Helvetica", 5.5)
    c.drawString(M(122), M(8.5), T["footer"].format(v=VERSION, n=nopts))
    layout["qr"] = None
    c.showPage()


NUM_CODE = {"x0": 0, "y": 0, "pitch": 5.6, "w": 4.4, "h": 5.0, "n": 13}   # x0 e y se calculan en la cabecera


def crc4(bits):
    """CRC-4 (x^4 + x + 1) de una lista de bits."""
    crc = 0
    for b in bits:
        fb = ((crc >> 3) & 1) ^ b
        crc = ((crc << 1) & 0xF) ^ (0x3 if fb else 0)
    return crc


def num_code_bits(n, cells=13):
    """Bloques: 1 de guarda, el nº de hoja en binario (cells - 6 bits: 7 bits, hasta 127), 4 de comprobación
    (CRC-4) y 1 de guarda."""
    nb = cells - 6
    if not 1 <= n < 2 ** nb:
        raise ValueError(f"el nº de hoja tiene que estar entre 1 y {2 ** nb - 1}")
    data = [(n >> (nb - 1 - i)) & 1 for i in range(nb)]
    c = crc4(data)
    return [1] + data + [(c >> (3 - i)) & 1 for i in range(4)] + [1]


def qr_text(nopts, sheet_no):
    return f"OMR{VERSION}-{nopts}-{sheet_no:03d}"


FOLDER = {"es": HERE / "util" / "castellano", "va": HERE / "util" / "valencia", "en": HERE / "util" / "english"}
NUMBERED = {"es": "Hojas_numeradas", "va": "Fulls_numerats", "en": "Numbered_sheets"}


def generate(out, lang="es", nopts=4, numbers=None):
    """numbers: None (una hoja sin numerar) o un iterable de números de hoja."""
    T = TEXTS[lang]
    opts = "ABCDE"[:nopts]
    layout = {"template": f"OMR{VERSION}", "options": opts, "page_mm": [210, 297], "aruco": {},
              "answers": {}, "model": {}, "fields": {}, "qr": None, "anon_rect": None}
    c = canvas.Canvas(str(out), pagesize=A4)
    c.setTitle(f"{T['doc']} - 80 × {nopts}")
    for n in (numbers if numbers is not None else [None]):
        layout["answers"] = {}
        draw_page(c, T, opts, n, layout)
    c.save()
    with open(HERE / f"layout_omr_v{VERSION}_{nopts}.json", "w", encoding="utf-8") as fh:
        json.dump(layout, fh)
    return out


def main():
    ap = argparse.ArgumentParser(description="Genera hojas de respuestas OMR v" + VERSION)
    ap.add_argument("--idioma", choices=["es", "va", "en"], default="es")
    ap.add_argument("--opciones", type=int, choices=[4, 5], default=4)
    ap.add_argument("--numeradas", type=int, default=0, help="nº de hojas numeradas con QR (0 = una hoja sin numerar)")
    ap.add_argument("--desde", type=int, default=1, help="primer número de hoja")
    ap.add_argument("-o", "--salida")
    a = ap.parse_args()
    letters = "ABCDE"[:a.opciones]
    if a.numeradas:
        nums = range(a.desde, a.desde + a.numeradas)
        base = NUMBERED[a.idioma]
        out = a.salida or f"{base}_{letters}_{nums[0]:03d}-{nums[-1]:03d}.pdf"
    else:
        nums = None
        if a.idioma == "es":
            out = a.salida or ("Hoja_respuestas_80.pdf" if a.opciones == 4 else "Hoja_respuestas_80_ABCDE.pdf")
        else:
            out = a.salida or f"{'Full_respostes' if a.idioma == 'va' else 'Answer_sheet'}_80_{letters}.pdf"
    if not a.salida:
        out = FOLDER[a.idioma] / out                    # cada idioma en su carpeta de util/
    generate(out, a.idioma, a.opciones, nums)
    print("ok", out)


if __name__ == "__main__":
    main()
