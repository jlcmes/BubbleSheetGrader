#!/usr/bin/env python3
"""
Corrector automático de hojas de respuestas OMR (plantilla v1.1, 80 preguntas, 4 o 5 opciones).

Todo se procesa en tu ordenador: no se envía nada a internet ni a ninguna IA y los datos
personales de la hoja no se leen.

FORMAS DE USO
  1) Ventana en el navegador, con arrastrar y soltar (recomendada):
         python3 corrector_omr.py
  2) Consola, arrastrando los archivos a la ventana del terminal:
         python3 corrector_omr.py --consola
  3) Consola con parámetros (para automatizar):
         python3 corrector_omr.py --claves claveA.jpg claveB.pdf --alumnos escaneos/ -o notas.xlsx

CLAVES
  La clave es una hoja rellenada con las respuestas correctas (la que tendría un 10).
  Si hay varios modelos, marca en cada clave su burbuja de MODELO (A, B, C o D) y pásalas todas:
  el corrector asigna a cada alumno la clave de su modelo. Con una sola clave, se corrige a
  todos con ella.

Dependencias: pip install opencv-python numpy pymupdf openpyxl
"""
import argparse
import io
import json
import math
import os
import re
import shlex
import shutil
import sys
import tempfile
import threading
import zipfile
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

from idioma import T, traducir_pagina

try:
    import cv2
    import numpy as np
    cv2.aruco.ArucoDetector                             # OpenCV >= 4.7
except (ImportError, AttributeError) as _e:             # mensaje claro en vez de un error en inglés
    print(T("\nFalta un componente del corrector o es demasiado antiguo (") + str(_e) + T(").\n  En Windows: vuelve a ejecutar Instalar_Windows.bat.\n  En LliureX/Linux: "
                                                                                       "python3 -m pip install --user -U -r requirements-corrector.txt\n"),
          file=sys.stderr if sys.stderr else None)
    if sys.stdin and sys.stdin.isatty():
        input(T("Pulsa Enter para salir."))
    sys.exit(1)

VERSION = "1.8"                             # versión del programa (lee las hojas v1.1 y v1.2)
HERE = Path(__file__).resolve().parent
PPM = 10                                    # píxeles por mm de la hoja enderezada
IMG_EXT = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".bmp", ".webp"}
ALL_EXT = IMG_EXT | {".pdf"}
FORMATO_NO = T("formato no admitido (usa fotos JPG/PNG o PDF; las fotos HEIC del iPhone no valen)")
MODELS = "ABCD"

FILL_ON = 0.45                              # fracción de tinta para considerar marcada
FILL_DOUBT = 0.25                           # entre DOUBT y ON: dudosa
CROSS_CORNER = 0.30                         # tinta en esquina = trazo de X
INK_LEVEL = 170                             # tinta = más oscuro que el 170/255 (2/3) del papel de alrededor
BG_KERNEL = 17                              # cierre morfológico (a 1/4) para quitar las marcas del fondo: 6,8 mm
ARUCO_MM = 9.0                              # lado de las marcas ArUco
# marcas de sincronismo a los lados de las 20 filas de respuestas (centro, mm): iguales en todas las plantillas
TIMING_MM = [(x, 142.2 + 6.7 * r) for x in (11.5, 199.5) for r in range(20)]
ALIGN_R = 40                                # búsqueda del ajuste fino de cada fila de burbujas: ±4 mm
OUTSIDE_INK = 0.30                          # tinta alrededor de una burbuja vacía (rodeada, ✓...): dudosa


# =========================================================================== archivos
def load_pages(path):
    """Lista de (etiqueta, imagen en grises) de una foto o de cada página de un PDF."""
    path = Path(path)
    ext = path.suffix.lower()
    if ext == ".pdf":
        try:
            import pymupdf
        except ImportError:                                 # PyMuPDF antiguo
            try:
                import fitz as pymupdf
            except ImportError:
                raise ImportError(T("falta el componente PyMuPDF para leer PDF (vuelve a ejecutar el instalador o: "
                                    "pip install pymupdf)")) from None
        pages = []
        with pymupdf.open(path) as doc:
            for i, page in enumerate(doc):
                pix = page.get_pixmap(dpi=200, colorspace=pymupdf.csGRAY)
                img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width)
                pages.append((f"{path.name} p{i + 1}" if len(doc) > 1 else path.name, img.copy()))
        return pages
    if ext in IMG_EXT:
        img = cv2.imdecode(np.fromfile(str(path), dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
        if img is None:
            raise ValueError(T("no se puede abrir la imagen"))
        return [(path.name, img)]
    return []


def expand_inputs(items, log=None):
    """Archivos de imagen/PDF de la lista (las carpetas se recorren). Con log, avisa de lo que se ignora."""
    files = []
    for it in items:
        p = Path(it)
        if p.is_dir():
            found = sorted(f for f in p.rglob("*") if f.suffix.lower() in ALL_EXT    # sin las imágenes de
                           and not any(d.endswith(("_revision", "_review")) for d in f.relative_to(p).parts[:-1]))  # revisión
            if not found and log:
                log(T("  Aviso: en la carpeta {} no hay fotos ni PDF.", p))
            files += found
        elif p.exists() and p.suffix.lower() in ALL_EXT:
            files.append(p)
        elif log:
            log(T("  Aviso: no encuentro {}.", p) if not p.exists() else T("  Aviso: {}: {}.", p.name, FORMATO_NO))
    return files


def parse_dropped(text):
    """Convierte lo que pega el terminal al arrastrar archivos en una lista de rutas."""
    text = text.strip()
    if not text:
        return []
    if text.startswith("& "):                       # PowerShell
        text = text[2:]
    if os.name == "nt":
        parts = re.findall(r'"([^"]+)"|\'([^\']+)\'|(\S+)', text)
        paths = [a or b or c for a, b, c in parts]
    else:
        try:
            paths = shlex.split(text)
        except ValueError:
            paths = text.split()
    out = []
    for p in paths:
        if p.startswith("file://"):
            p = unquote(urlparse(p).path)
        out.append(p)
    return out


# =========================================================================== lector
class SheetReader:
    def __init__(self, folder=HERE):
        # plantillas por versión de hoja: v1.1 (QR abajo, banda «RESPUESTAS») y v1.2 (código de barras en la cabecera)
        self.layouts, self.layouts12 = {}, {}
        for f in sorted(Path(folder).glob("layout_omr_v*_*.json")):
            with open(f, encoding="utf-8") as fh:
                L = json.load(fh)
            (self.layouts12 if L.get("template") == "OMR1.2" else self.layouts)[len(L["options"])] = L
        if not self.layouts:
            self.layouts = dict(self.layouts12)
        if not self.layouts:
            raise FileNotFoundError(T("No se encuentran los archivos layout_omr_v*.json junto al corrector"))
        base = next(iter(self.layouts.values()))
        self.base = base
        self.W, self.H = int(base["page_mm"][0] * PPM), int(base["page_mm"][1] * PPM)
        params = cv2.aruco.DetectorParameters()
        params.cornerRefinementMethod = cv2.aruco.CORNER_REFINE_SUBPIX
        self.aruco = cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50), params)
        self.qr = cv2.QRCodeDetector()
        ang = np.linspace(0, 2 * np.pi, 24, endpoint=False)
        self._cos, self._sin = np.cos(ang), np.sin(ang)

    # ---- enderezar con las marcas ArUco
    def marker_mm(self, k):
        """Las 4 esquinas (orden ArUco) de la marca k en la hoja, en mm. La esquina k es la exterior."""
        ox, oy = self.base["aruco"][k]
        x0 = ox - ARUCO_MM if k in ("1", "2") else ox
        y0 = oy - ARUCO_MM if k in ("2", "3") else oy
        return [(x0, y0), (x0 + ARUCO_MM, y0), (x0 + ARUCO_MM, y0 + ARUCO_MM), (x0, y0 + ARUCO_MM)]

    def detect_markers(self, gray):
        """{id: 4 esquinas en píxeles}. Si falta alguna, lo reintenta a menor tamaño (fotos movidas)."""
        h, w = gray.shape
        found = {}
        for side in (3500, 1600):
            scale = min(1.0, side / max(h, w))
            small = (cv2.resize(gray, (round(w * scale), round(h * scale)), interpolation=cv2.INTER_AREA)
                     if scale < 1 else gray)
            corners, ids, _ = self.aruco.detectMarkers(small)
            if ids is not None:
                for c, i in zip(corners, ids.flatten()):
                    k = str(int(i))
                    if k in self.base["aruco"] and k not in found:
                        found[k] = c[0] / scale
            if len(found) == 4 or max(h, w) <= 1600:
                break
        return found

    @staticmethod
    def timing_candidates(gray):
        """Manchas negras pequeñas y alargadas: candidatas a marcas de sincronismo (centro, ancho, alto)."""
        h, w = gray.shape
        scale = min(1.0, 1800 / max(h, w))
        small = cv2.resize(gray, (round(w * scale), round(h * scale)), interpolation=cv2.INTER_AREA) if scale < 1 else gray
        bw = cv2.adaptiveThreshold(small, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 51, 25)
        n, _, st, cen = cv2.connectedComponentsWithStats(bw)
        out = []
        for i in range(1, n):
            x, y, ww, hh, a = st[i]
            if 4 <= max(ww, hh) <= 80 and a >= 0.7 * ww * hh:
                out.append((cen[i][0] / scale, cen[i][1] / scale, ww / scale, hh / scale))
        return out

    def rectify_timing(self, gray, found):
        """Hoja con 1 o 2 esquinas fuera de la foto: endereza con las marcas que se ven y las 40 marcas de
        sincronismo de los lados de las respuestas (se buscan donde las predice la última homografía)."""
        ks = sorted(found)
        src = [p for k in ks for p in found[k]]
        dst = [p for k in ks for p in self.marker_mm(k)]
        Mx, _ = cv2.findHomography(np.float32(src), np.float32(dst) * PPM, 0)
        if Mx is None:
            return None
        cands = self.timing_candidates(gray)
        if not cands:
            return None
        cpts = np.float32([(c[0], c[1]) for c in cands])
        marks = np.float32(TIMING_MM)
        # se empieza por las marcas cercanas a las esquinas que se ven (ahí la predicción es buena) y se va
        # ampliando: así no se confunde una fila con la de al lado
        centers = np.float32([np.mean(self.marker_mm(k), axis=0) for k in ks])
        near = np.min(np.hypot(marks[:, None, 0] - centers[None, :, 0], marks[:, None, 1] - centers[None, :, 1]), axis=1)
        ms = []
        for reach in (45, 75, 110, 150, 400, 400):
            inv = np.linalg.inv(Mx)
            pred = cv2.perspectiveTransform((marks * PPM).reshape(-1, 1, 2), inv).reshape(-1, 2)
            pred2 = cv2.perspectiveTransform(((marks + [0, 1]) * PPM).reshape(-1, 1, 2), inv).reshape(-1, 2)
            mm = np.linalg.norm(pred2 - pred, axis=1)              # 1 mm de la hoja en la imagen, junto a cada marca
            ms, ds, used = [], [], set()
            for j, (px, py) in enumerate(pred):
                if near[j] > reach:
                    continue
                d = np.hypot(cpts[:, 0] - px, cpts[:, 1] - py)
                i = int(d.argmin())
                cw, ch = cands[i][2] / mm[j], cands[i][3] / mm[j]          # tamaño en mm (la marca: 2,6 × 1,8)
                if d[i] <= 2.6 * mm[j] and i not in used and 1.2 <= max(cw, ch) <= 4.5 and 0.8 <= min(cw, ch) <= 3.2:
                    used.add(i)
                    ms.append(cpts[i])
                    ds.append(marks[j])
            if len(ms) >= 4:
                Mx, _ = cv2.findHomography(np.float32(src + ms), (np.float32(dst + ds)) * PPM, 0)
                if Mx is None:
                    return None
        # hacen falta marcas de los DOS lados: con un solo lado la hoja puede quedar girada sin que se note
        left = sum(1 for d in ds if d[0] < 105)
        if left < 8 or len(ds) - left < 8:
            return None
        return Mx, len(ms)

    def rectify(self, gray):
        found = self.detect_markers(gray)
        if not found:
            return None, T("no se encuentran las marcas de las esquinas")
        warn = ""
        if len(found) >= 3:
            # homografía con las 4 esquinas de cada marca: con 3 marcas sigue corrigiendo la perspectiva
            ks = sorted(found)
            src = np.float32([p for k in ks for p in found[k]])
            dst = np.float32([p for k in ks for p in self.marker_mm(k)]) * PPM
            Mx, _ = cv2.findHomography(src, dst, 0)
            if len(found) == 3:
                warn = T("falta una marca de esquina (leída con las otras tres)")
        else:
            r = self.rectify_timing(gray, found)
            if r is None:
                return None, T("solo se ven {} de las 4 marcas de las esquinas: saca la hoja entera en la foto", len(found))
            Mx, n = r
            warn = T("faltan {} marcas de esquina (leída con las marcas de los lados): revisa la lectura", 4 - len(found))
        if Mx is None:
            return None, T("no se puede enderezar la hoja")
        rect = cv2.warpPerspective(gray, Mx, (self.W, self.H), flags=cv2.INTER_AREA, borderValue=255)
        self._geom = (np.linalg.inv(Mx), gray.shape)
        return rect, warn

    def outside_photo(self, L, off):
        """Preguntas con alguna burbuja fuera de la foto (o a menos de 1 mm del borde): se leerían en blanco."""
        inv, (h, w) = self._geom
        out = []
        for q, opts in L["answers"].items():
            dx, dy = off.get(int(q), (0, 0))
            bw, bh = L["bubble_size"]
            mx, my = (bw / 2 + 1) * PPM, (bh / 2 + 1) * PPM            # la burbuja entera y 1 mm alrededor
            pts = np.float32([(x * PPM + dx + sx * mx, y * PPM + dy + sy * my) for x, y in opts.values()
                              for sx in (-1, 1) for sy in (-1, 1)]).reshape(-1, 1, 2)
            img = cv2.perspectiveTransform(pts, inv).reshape(-1, 2)
            if (img[:, 0].min() < 2 or img[:, 1].min() < 2 or img[:, 0].max() > w - 3 or img[:, 1].max() > h - 3):
                out.append(int(q))
        return sorted(out)

    @staticmethod
    def dark_map(rect):
        """1 = tinta. El fondo (papel con sus sombras) se estima a 1/4 de tamaño con un cierre morfológico que
        borra las burbujas rellenas: así una marca no oscurece su propio fondo y se leen lápiz y tinta clara."""
        H, W = rect.shape
        small = cv2.resize(rect, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        bg = cv2.morphologyEx(small, cv2.MORPH_CLOSE,
                              cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (BG_KERNEL, BG_KERNEL)))
        bg = cv2.GaussianBlur(bg, (0, 0), 25 / 4, borderType=cv2.BORDER_REPLICATE)
        bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_LINEAR)
        norm = cv2.divide(rect, bg, scale=255)
        return (norm < INK_LEVEL).astype(np.uint8)

    # ---- ajuste fino: la hoja curvada o arrugada no queda perfecta tras enderezarla
    def ring(self, cx, cy, w, h):
        """Puntos del contorno impreso de la burbuja y de un anillo exterior (a 1,4 mm), en píxeles enteros."""
        a, b = w / 2 * PPM, h / 2 * PPM
        a2, b2 = a + 1.4 * PPM, b + 1.4 * PPM
        return ((cx * PPM + a * self._cos).astype(int), (cy * PPM + b * self._sin).astype(int),
                (cx * PPM + a2 * self._cos).astype(int), (cy * PPM + b2 * self._sin).astype(int))

    def best_offset(self, dil, pts, x0=0, y0=0, R=ALIGN_R, outer=True):
        """Desplazamiento entero (px) que mejor encaja los contornos impresos de las burbujas en la imagen.
        Cada burbuja puntúa por el PEOR de sus 4 cuartos (derecha, abajo, izquierda, arriba), contando tinta en
        el contorno menos tinta en un anillo exterior: una línea recta o una zona negra no atraen el ajuste."""
        xs, ys, xo, yo = (np.stack([p[i] for p in pts]) for i in range(4))         # (burbujas, 24)

        def score(dx, dy):
            on = dil[np.clip(ys + dy, 0, self.H - 1), np.clip(xs + dx, 0, self.W - 1)].astype(np.int32)
            out = dil[np.clip(yo + dy, 0, self.H - 1), np.clip(xo + dx, 0, self.W - 1)].astype(np.int32) if outer else 0
            v = np.roll(on - out, 3, axis=1).reshape(len(on), 4, 6).sum(axis=2)      # 4 cuartos de 6 puntos
            return int(v.min(axis=1).sum())
        s0 = score(x0, y0)
        best, bx, by = None, x0, y0
        grid = [(x0 + dx, y0 + dy) for dy in range(-R, R + 1, 4) for dx in range(-R, R + 1, 4)]
        for cand in (grid, None):
            if cand is None:
                cand = [(bx + dx, by + dy) for dy in range(-2, 3) for dx in range(-2, 3)]
            for dx, dy in cand:
                v = score(dx, dy) * 10000 - ((dx - x0) ** 2 + (dy - y0) ** 2)
                if best is None or v > best:
                    best, bx, by = v, dx, dy
        # solo se mueve si encaja claramente mejor (en fotos borrosas o pequeñas apenas se ve el contorno)
        if (best + (bx - x0) ** 2 + (by - y0) ** 2) // 10000 - s0 < len(xs):
            return x0, y0
        return bx, by

    def offsets(self, dark, L):
        """Ajuste fino por fila de respuestas (suavizado con las filas vecinas) y por bloque de NIA/código/modelo."""
        dil = cv2.dilate(dark, np.ones((3, 3), np.uint8))
        bw, bh = L["bubble_size"]
        cols = {}
        for q in sorted(map(int, L["answers"])):
            cols.setdefault(L["answers"][str(q)][L["options"][0]][0], []).append(q)
        raw = {}
        for qs in cols.values():                 # de arriba abajo, partiendo del ajuste de la fila anterior
            prev = (0, 0)
            for i, q in enumerate(qs):
                pts = [self.ring(*p, bw, bh) for p in L["answers"][str(q)].values()]
                raw[q] = prev = self.best_offset(dil, pts, *prev, R=ALIGN_R if i == 0 else ALIGN_R // 2)
        off = {}
        for qs in cols.values():
            for i, q in enumerate(qs):
                win = qs[max(0, i - 2):i + 3]
                dxs, dys = sorted(raw[k][0] for k in win), sorted(raw[k][1] for k in win)
                off[q] = (dxs[(len(win) - 1) // 2], dys[(len(win) - 1) // 2])
        for key, fld in L["fields"].items():         # rejilla apretada: sin anillo exterior y con poco recorrido
            gw, gh = fld["size"]
            off[key] = self.best_offset(dil, [self.ring(*p, gw, gh) for col in fld["digits"] for p in col],
                                        R=ALIGN_R // 2, outer=False)
        # el MODELO está en una caja estrecha (sus bordes engañarían al ajuste): usa el de la fila más cercana
        mx, my = L["model"][L["options"][0]]
        def dist(q):
            ax, ay = L["answers"][str(q)][L["options"][0]]
            return (ax - mx) ** 2 + (ay - my) ** 2, q
        off["modelo"] = off[min((q for q in off if isinstance(q, int)), key=dist)]
        return off

    @staticmethod
    def outside(dark, cx, cy, w, h):
        """Tinta en un anillo alrededor de la burbuja (marca rodeada, ✓ o X fuera de sitio)."""
        x, y = cx * PPM, cy * PPM
        a0, b0, a1, b1 = (w / 2 + 0.5) * PPM, (h / 2 + 0.5) * PPM, (w / 2 + 1.4) * PPM, (h / 2 + 1.4) * PPM
        x0, x1, y0, y1 = int(x - a1), int(x + a1) + 1, int(y - b1), int(y + b1) + 1
        roi = dark[y0:y1, x0:x1]
        yy, xx = np.mgrid[y0:y1, x0:x1]
        r0 = ((xx - x) / a0) ** 2 + ((yy - y) / b0) ** 2
        r1 = ((xx - x) / a1) ** 2 + ((yy - y) / b1) ** 2
        mask = (r0 > 1) & (r1 <= 1)
        return float(roi[mask].mean()) if mask.any() and roi.shape == mask.shape else 0.0

    @staticmethod
    def fill(dark, cx, cy, w, h, shrink=0.78):
        x, y = cx * PPM, cy * PPM
        a, b = w / 2 * PPM * shrink, h / 2 * PPM * shrink
        x0, x1, y0, y1 = int(x - a - 2), int(x + a + 3), int(y - b - 2), int(y + b + 3)
        roi = dark[y0:y1, x0:x1]
        yy, xx = np.mgrid[y0:y1, x0:x1]
        mask = ((xx - x) / a) ** 2 + ((yy - y) / b) ** 2 <= 1
        return float(roi[mask].mean()) if mask.any() and roi.shape == mask.shape else 0.0

    @staticmethod
    def crossed(dark, cx, cy, w, h):
        hits = []
        for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            px, py = (cx + sx * (w / 2 + 0.35)) * PPM, (cy + sy * (h / 2 + 0.35)) * PPM
            r = int(0.55 * PPM)
            patch = dark[int(py - r):int(py + r), int(px - r):int(px + r)]
            hits.append(bool(patch.size) and patch.mean() > CROSS_CORNER)
        tl, tr, br, bl = hits
        if (tl and br) or (tr and bl):
            return True
        # X dibujada cruzando la burbuja (no de esquina a esquina): sus trazos salen por dos sectores diagonales
        # opuestos de un anillo exterior, y no por los lados (eso sería un relleno que se sale)
        def sector(deg, half):
            on = n = 0
            for t in range(deg - half, deg + half + 1, 5):
                ct, st = math.cos(math.radians(t)), math.sin(math.radians(t))
                for d in (0.5, 0.85, 1.2, 1.55, 1.9):
                    px = int(math.floor((cx + (w / 2 + d) * ct) * PPM + 0.5))
                    py = int(math.floor((cy + (h / 2 + d) * st) * PPM + 0.5))
                    if 0 <= px < dark.shape[1] and 0 <= py < dark.shape[0]:
                        n += 1
                        on += int(dark[py, px])
            return on / n if n else 0.0
        d1, d2, d3, d4 = (sector(t, 20) for t in (225, 315, 45, 135))          # tl, tr, br, bl
        side = max(sector(t, 10) for t in (0, 90, 180, 270))
        for u, v in ((d1, d3), (d2, d4)):                 # trazos finos de bolígrafo: basta ~1/10 del sector
            if min(u, v) >= 0.1 and min(u, v) > side + 0.02 and (u + v) / 2 >= 0.18:
                return True
        return False

    def read_qr(self, rect):
        if not self.base.get("qr"):
            return None, None
        x, y, w, h = self.base["qr"]
        m = 3                                   # margen (mm): el QR puede quedar algo desplazado si la hoja se curva
        crop = rect[int((y - m) * PPM):int((y + h + m) * PPM), int((x - m) * PPM):int((x + w + m) * PPM)]
        for im in (crop, cv2.threshold(crop, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1],
                   cv2.resize(crop, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)):
            try:
                txt = self.qr.detectAndDecode(im)[0]
            except cv2.error:
                txt = ""
            if txt.startswith("OMR"):
                parts = txt.split("-")
                try:
                    nopts = int(parts[1]) if len(parts) == 3 else None
                    return int(parts[-1]), nopts
                except ValueError:
                    pass
        return None, None

    def is_v12(self, rect):
        """Hoja v1.2: donde la v1.1 tiene la banda negra «RESPUESTAS» (junto a la NOTA) ahora está el MODELO, en blanco."""
        if not self.layouts12:
            return False
        zone = rect[int(131.5 * PPM):int(135.5 * PPM), int(150 * PPM):int(158 * PPM)]
        paper = float(np.median(rect))
        return float((zone < 0.5 * paper).mean()) < 0.5

    def code_ink(self, rect, nc):
        """Tinta en la franja del código de la cabecera (v1.2): hay código impreso aunque no se pueda leer."""
        x0 = nc["x0"]
        x1 = x0 + (nc["n"] - 1) * nc["pitch"] + nc["w"]
        zone = rect[int((nc["y"] - nc["h"] / 2 + 1) * PPM):int((nc["y"] + nc["h"] / 2 - 1) * PPM), int(x0 * PPM):int(x1 * PPM)]
        paper = float(np.median(rect))
        return bool(zone.size) and float((zone < 0.6 * paper).mean()) > 0.12

    def read_num_code(self, rect, nc=None):
        """Nº de hoja en bloques gruesos (abajo en las hojas de la v1.5, en la cabecera en las v1.2)."""
        nc = nc or self.base.get("num_code") or NUM_CODE
        d = rect.ravel()[::7]
        hist = np.bincount(d, minlength=256).cumsum()
        paper = int(np.searchsorted(hist, d.size / 2))     # igual que medianSample() de la versión web
        thr = 0.6 * paper
        x0, y, pitch, w, h, n = nc["x0"], nc["y"], nc["pitch"], nc["w"], nc["h"], nc["n"]
        rnd = lambda v: int(math.floor(v + 0.5))
        for dx, dy in CODE_SHIFTS:
            bits = []
            for i in range(n):
                cx, cy = x0 + i * pitch + w / 2 + dx, y + dy
                x1, x2 = rnd((cx - w * 0.3) * PPM), rnd((cx + w * 0.3) * PPM)
                y1, y2 = rnd((cy - h * 0.3) * PPM), rnd((cy + h * 0.3) * PPM)
                if x1 < 0 or y1 < 0 or x2 > rect.shape[1] or y2 > rect.shape[0]:
                    break
                f = float((rect[y1:y2, x1:x2] < thr).mean())
                if f > 0.6:
                    bits.append(1)
                elif f < 0.25:
                    bits.append(0)
                else:
                    break
            if len(bits) != n or bits[0] != 1 or bits[-1] != 1:
                continue
            data, chk = bits[1:-5], bits[-5:-1]           # nº en binario y CRC-4
            num = int("".join(map(str, data)), 2)
            if num and crc4(data) == int("".join(map(str, chk)), 2):
                return num
        return None

    def choose_layout(self, dark):
        """Distingue hojas de 4 y 5 opciones por dónde están impresos los óvalos."""
        if len(self.layouts) == 1:
            return next(iter(self.layouts))
        dil = cv2.dilate(dark, np.ones((3, 3), np.uint8))
        ang = np.linspace(0, 2 * np.pi, 24, endpoint=False)
        best, best_score = None, -1
        for n, L in self.layouts.items():
            bw, bh = L["bubble_size"]
            a, b = bw / 2 * PPM, bh / 2 * PPM
            vals = []
            for q in map(str, range(1, 81, 3)):
                for cx, cy in L["answers"][q].values():
                    xs = np.clip((cx * PPM + a * np.cos(ang)).astype(int), 0, self.W - 1)
                    ys = np.clip((cy * PPM + b * np.sin(ang)).astype(int), 0, self.H - 1)
                    vals.append(dil[ys, xs].mean())
            score = float(np.mean(vals))
            if score > best_score:
                best, best_score = n, score
        return best

    def read(self, gray):
        rect, warn = self.rectify(gray)
        if rect is None:
            return {"error": warn}
        dark = self.dark_map(rect)
        res = {"error": "", "avisos": [warn] if warn else [], "rect": rect}
        if bw_scan(rect):
            res["avisos"].append(T("escaneo en blanco y negro: las marcas flojas pueden perderse (escanea en gris)"))
        v12 = self.is_v12(rect)
        if v12:                                    # hoja v1.2: sin QR, nº en código de barras en la cabecera
            nc12 = next(iter(self.layouts12.values()))["num_code"]
            res["hoja"], qr_n = None, None
            code_n = self.read_num_code(rect, nc12)
        else:
            res["hoja"], qr_n = self.read_qr(rect)
            code_n = self.read_num_code(rect)
        res["plantilla"] = "1.2" if v12 else "1.1"
        if res["hoja"] is None and code_n:
            res["hoja"] = code_n
        elif res["hoja"] and code_n and code_n != res["hoja"]:
            res["avisos"].append(T("el QR dice hoja {} y el código de bloques {}: comprueba el nº", res['hoja'], code_n))
        # ¿hay un QR impreso (aunque no se pueda leer)? Las hojas sin numerar tienen esa zona en blanco
        qx, qy = 105 * PPM, 282 * PPM
        zone = rect[int(qy - 6 * PPM):int(qy + 6 * PPM), int(qx - 6 * PPM):int(qx + 6 * PPM)]
        paper = float(np.median(rect))
        if v12:
            res["tiene_qr"] = bool(code_n) or self.code_ink(rect, nc12)
        else:
            res["tiene_qr"] = (bool(zone.size) and float((zone < 0.6 * paper).mean()) > 0.15) or bool(code_n)
        if res["tiene_qr"] and res["hoja"] is None:
            res["avisos"].append(T("código de barras no leído") if v12 else T("QR no leído"))
        nopts = qr_n if qr_n in self.layouts else self.choose_layout(dark)
        L = (self.layouts12 if v12 and nopts in self.layouts12 else self.layouts)[nopts]
        res["opciones"], res["layout"] = nopts, L

        off = self.offsets(dark, L)
        res["desp"] = {k: (v[0] / PPM, v[1] / PPM) for k, v in off.items()}       # mm
        big = [q for q, v in off.items() if isinstance(q, int) and max(abs(v[0]), abs(v[1])) >= ALIGN_R - 2]
        if len(big) >= 3:
            res["avisos"].append(T("hoja muy curvada o deformada: revisa la lectura"))

        def at(p, k):
            return p[0] + off[k][0] / PPM, p[1] + off[k][1] / PPM

        mw, mh = L["model_size"]
        marked = [m for m, p in L["model"].items() if self.fill(dark, *at(p, "modelo"), mw, mh) >= FILL_ON]
        res["modelo"] = marked[0] if len(marked) == 1 else ("" if not marked else "?")
        if len(marked) > 1:
            res["avisos"].append(T("varios modelos marcados"))

        for key, fld in L["fields"].items():
            gw, gh = fld["size"]
            digits = ""
            for col in fld["digits"]:
                on = [i for i, p in enumerate(col) if self.fill(dark, *at(p, key), gw, gh) >= FILL_ON]
                digits += str(on[0]) if len(on) == 1 else ("_" if not on else "?")
            res[key] = "" if set(digits) == {"_"} else digits
            if "?" in digits:
                res["avisos"].append(T("{}: columna con varias marcas", key.upper()))
            elif key == "nia" and res[key] and "_" in digits:
                res["avisos"].append(T("NIA: faltan cifras"))

        bw, bh = L["bubble_size"]
        answers, marks, doubts = {}, {}, {}
        for q, opts in L["answers"].items():
            chosen, doubt, crossed = [], [], []
            for letter, p in opts.items():
                p = at(p, int(q))
                f = self.fill(dark, *p, bw, bh)
                if f >= FILL_ON:
                    (crossed if self.crossed(dark, *p, bw, bh) else chosen).append(letter)
                elif f >= FILL_DOUBT or self.outside(dark, *p, bw, bh) >= OUTSIDE_INK:
                    doubt.append(letter)
            qi = int(q)
            answers[qi] = "".join(chosen)
            marks[qi] = (chosen, crossed, doubt)
            note = ([T("tachada {}", ''.join(crossed))] if crossed else []) + \
                   ([T("marca dudosa {}", ''.join(doubt))] if doubt else [])
            if note:
                doubts[qi] = ", ".join(note)
        res.update(respuestas=answers, marcas=marks, dudas=doubts)
        fuera = self.outside_photo(L, off)
        if fuera:
            res["fuera"] = fuera
            res["avisos"].append(T("preguntas {} fuera de la foto: no se han podido leer", fmt_ranges(fuera)))
        return res

    def review_image(self, res, key=None):
        L = res["layout"]
        img = cv2.cvtColor(res["rect"], cv2.COLOR_GRAY2BGR)
        x, y, w, h = L["anon_rect"]
        cv2.rectangle(img, (int(x * PPM), int(y * PPM)), (int((x + w) * PPM), int((y + h) * PPM)), (200, 200, 200), -1)
        cv2.putText(img, T("DATOS PERSONALES OCULTOS"), (int((x + 40) * PPM), int((y + h / 2) * PPM)),
                    cv2.FONT_HERSHEY_SIMPLEX, 2.0, (90, 90, 90), 4)
        bw, bh = L["bubble_size"]
        for q, opts in L["answers"].items():
            chosen, crossed, doubt = res["marcas"][int(q)]
            k = key.get(int(q), "") if key else ""
            ddx, ddy = res.get("desp", {}).get(int(q), (0, 0))
            for letter, (cx, cy) in opts.items():
                cx, cy = cx + ddx, cy + ddy
                col = None
                if letter in chosen:
                    col = (0, 170, 0) if (key and letter in k) else ((0, 0, 220) if key else (220, 120, 0))
                elif key and letter in k:
                    col = (0, 200, 255)
                if letter in crossed:
                    col = (160, 160, 160)
                if letter in doubt:
                    col = (0, 140, 255)
                if col:
                    cv2.ellipse(img, (int(cx * PPM), int(cy * PPM)),
                                (int((bw / 2 + 0.8) * PPM), int((bh / 2 + 0.8) * PPM)), 0, 0, 360, col, 4)
        return img


# =========================================================================== claves y corrección
def read_key(reader, path):
    """Lee una hoja clave. Devuelve dict con modelo detectado, respuestas y avisos."""
    info = {"archivo": Path(path).name, "ruta": str(path), "modelo": "", "clave": {}, "opciones": None, "error": ""}
    try:
        pages = load_pages(path)
    except Exception as e:                                  # noqa: BLE001
        info["error"] = T("no se puede abrir: {}", e)
        return info
    if not pages:
        info["error"] = FORMATO_NO
        return info
    return _key_info(reader, info, pages[0][1])


def _key_info(reader, info, img):
    res = reader.read(img)
    if res.get("error"):
        info["error"] = res["error"]
        return info
    info["modelo"] = res["modelo"] if res["modelo"] in MODELS else ""
    info["clave"] = {q: a for q, a in res["respuestas"].items() if a}
    info["opciones"] = res["opciones"]
    info["tiene_qr"] = res.get("tiene_qr", False)
    if not info["clave"]:
        info["error"] = T("no hay ninguna respuesta marcada")
    return info


def read_keys(reader, path):
    """Como read_key, pero un PDF de varias páginas da una clave por página (p. ej. modelos A y B juntos)."""
    try:
        pages = load_pages(path)
    except Exception:                                       # noqa: BLE001
        pages = []
    if len(pages) <= 1:
        return [read_key(reader, path)]
    out = []
    for label, img in pages:
        out.append(_key_info(reader, {"archivo": label, "ruta": str(path), "modelo": "", "clave": {},
                                      "opciones": None, "error": ""}, img))
    return out


class Keys(dict):
    """{modelo: clave}; con una sola clave, {'U': clave} y modelo_unico = el modelo marcado en ella (o '')."""
    modelo_unico = ""


def build_keys(key_infos):
    """{modelo: clave}. Con una sola clave se usa para todos ('U')."""
    good = [k for k in key_infos if not k["error"]]
    if not good:
        raise ValueError(T("No hay ninguna clave válida"))
    if len(good) == 1:
        keys = Keys(U=good[0]["clave"])
        keys.modelo_unico = good[0]["modelo"] if good[0]["modelo"] in MODELS else ""
        return keys
    keys, names = Keys(), {}
    for k in good:
        m = k["modelo"]
        if m not in MODELS:
            raise ValueError(T("Hay {} claves y la de {} no tiene marcado el MODELO (A, B, C o D): elígelo en "
                               "la lista o quita las claves que sobran", len(good), k['archivo']))
        if m in keys:
            raise ValueError(T("Hay dos claves del modelo {} ({} y {}): quita una. Si la clave va mezclada con "
                               "los exámenes, usa el modo «Todo junto»", m, names[m], k['archivo']))
        keys[m], names[m] = k["clave"], k["archivo"]
    return keys


PENALTIES = [(T("nada"), 0.0, T("No resta")), ("1", 1.0, T("1 fallo resta 1 acierto")),
             ("1/2", 1 / 2, T("1 fallo resta medio acierto")), ("1/3", 1 / 3, T("1 fallo resta un tercio")),
             ("1/4", 1 / 4, T("1 fallo resta un cuarto"))]


def parse_penalty(text):
    """Admite 0, 0,25, 1/3, 'nada', 'un tercio'..."""
    raw = str(text).strip()
    t = raw.lower().replace(",", ".").lstrip("-−– ")   # con o sin signo significa lo mismo
    words = {"": 0.0, "nada": 0.0, "no": 0.0, "0": 0.0, "una": 1.0, "uno": 1.0, "media": 0.5, "medio": 0.5,
             "un tercio": 1 / 3, "tercio": 1 / 3, "un cuarto": 0.25, "cuarto": 0.25}
    if t in words:
        return words[t]
    try:
        if "/" in t:
            a, b = t.split("/", 1)
            v = float(a) / float(b)
        else:
            v = float(t)
    except (ValueError, ZeroDivisionError):
        raise ValueError(T("No entiendo la penalización «{}». Escribe un número como 0,25 o una fracción como 1/3.", raw)) from None
    if not 0 <= v <= 1:
        raise ValueError(T("La penalización «{}» no es razonable: cada fallo puede restar entre 0 y 1 "
                           "acierto (por ejemplo 0,25 o 1/3).", raw))
    return v


def penalty_label(p):
    for code, v, label in PENALTIES:
        if abs(p - v) < 1e-9:
            return f"{label} ({code})"
    return T("cada fallo resta {}", round(p, 4))


NUM_CODE = {"x0": 23.5, "y": 281.5, "pitch": 4.3, "w": 3.4, "h": 6.0, "n": 16}
CODE_SHIFTS = sorted(((dx / 2, dy / 2) for dx in range(-5, 6) for dy in range(-5, 6)),
                     key=lambda t: (abs(t[0]) + abs(t[1]), t[0], t[1]))   # desplazamientos de búsqueda (mm)


def crc4(bits):
    crc = 0
    for b in bits:
        fb = ((crc >> 3) & 1) ^ b
        crc = ((crc << 1) & 0xF) ^ (0x3 if fb else 0)
    return crc


def fmt_ranges(nums):
    """[1, 2, 3, 7, 9, 10] -> '1-3, 7, 9-10'"""
    out, i = [], 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j + 1] == nums[j] + 1:
            j += 1
        out.append(str(nums[i]) if i == j else f"{nums[i]}-{nums[j]}")
        i = j + 1
    return ", ".join(out)


def bw_scan(rect):
    """Escaneo en blanco y negro: casi no hay grises (las marcas flojas se pierden)."""
    s = rect[::3, ::3]
    dark = int((s < 100).sum())
    mid = int(((s >= 100) & (s < 200)).sum())
    return dark / s.size < 0.2 and mid < 0.3 * dark


ROUNDING = [(0.01, T("sin redondear (2 decimales)")), (0.1, T("a 1 decimal")), (0.25, T("a cuartos (0,25)")),
            (0.5, T("a medios puntos (0,5)")), (1.0, T("a enteros"))]


VARIAS = {"exactas": T("hay que marcarlas todas (si marca solo parte, es fallo y resta)"),
          "cualquiera": T("si marca solo parte, cuenta como acierto"),
          "proporcional": T("si marca solo parte, suma la parte proporcional (sin restar)"),
          "neutra": T("si marca solo parte, ni suma ni resta")}


class Opciones:
    """Cómo se calcula la nota. Se puede pasar en lugar del número de penalización."""

    def __init__(self, penalizacion=0.0, sobre=10.0, paso=0.01, varias="exactas", lista=None):
        self.penalty = float(penalizacion)
        self.sobre = float(sobre) if float(sobre) > 0 else 10.0
        self.paso = float(paso) if float(paso) > 0 else 0.01
        self.varias = varias if varias in VARIAS else "exactas"
        self.lista = [n.strip() for n in (lista or [])]
        while self.lista and not self.lista[-1]:
            self.lista.pop()

    def describe(self):
        r = dict(ROUNDING).get(self.paso, T("a múltiplos de {}", format(self.paso, 'g')))
        return (T("Penalización: {} · nota sobre {} · redondeo {} · varias correctas: {}", penalty_label(self.penalty), format(self.sobre, 'g'), r, VARIAS[self.varias]))


def as_opts(p):
    return p if isinstance(p, Opciones) else Opciones(p)


def round_step(x, paso):
    if abs(paso - 0.01) < 1e-9:
        return round(x, 2)
    return round(math.floor(x / paso + 0.5 + 1e-9) * paso, 2)


def grade(answers, key, penalty=0.0):
    o = as_opts(penalty)
    ok = bad = blank = 0
    detail = {}
    for q, k in key.items():
        a = answers.get(q, "")
        if not a:
            blank += 1
            detail[q] = "blank"
        elif set(a) == set(k):
            ok += 1
            detail[q] = "ok"
        elif len(k) > 1 and set(a) < set(k) and o.varias != "exactas":
            # solo parte de las correctas (y ninguna incorrecta)
            if o.varias == "cualquiera":
                ok += 1
                detail[q] = "ok"
            else:
                ok += len(a) / len(k) if o.varias == "proporcional" else 0
                detail[q] = "part"
        else:
            bad += 1
            detail[q] = "bad"
    n = len(key)
    score = round_step(max(0.0, (ok - o.penalty * bad) / n * o.sobre), o.paso) if n else 0.0
    return (round(ok, 2) if ok != int(ok) else int(ok)), bad, blank, score, detail


def read_name_list(path):
    """Lista de clase: un nombre por línea, en el orden de los números de hoja (TXT o CSV; también la 1ª columna de un XLSX)."""
    p = Path(path)
    if p.suffix.lower() == ".xlsx":
        from openpyxl import load_workbook
        ws = load_workbook(p, read_only=True, data_only=True).active
        return [str(r[0] or "").strip() for r in ws.iter_rows(values_only=True)]
    raw = p.read_bytes()
    for enc in ("utf-8-sig", "cp1252", "latin-1"):
        try:
            txt = raw.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    return [ln.split(";")[0].split("\t")[0].strip() for ln in txt.splitlines()]


def read_all(reader, files, log=print, progress=None):
    """Lee todas las páginas de todos los archivos. Devuelve [{'etiqueta', 'res'}]."""
    pages, bad = [], {}
    for f in files:
        name = Path(f).name
        try:
            got = load_pages(f)
            if not got:
                bad[name] = FORMATO_NO
                pages.append((name, None))
            pages += got
        except Exception as e:                              # noqa: BLE001
            bad[name] = str(e) if isinstance(e, ImportError) else T("archivo dañado o ilegible")
            pages.append((name, None))
            log(T("  {}: no se puede abrir ({})", name, e))
    items = []
    for i, (label, img) in enumerate(pages, 1):
        if progress:
            progress(i, len(pages))
        res = {"error": bad.get(label, T("archivo ilegible"))} if img is None else reader.read(img)
        items.append({"etiqueta": label, "res": res})
    return items


def split_keys(items):
    """Modo 'todo junto': las hojas SIN número (sin QR impreso) son claves; el resto, exámenes."""
    keys, students = [], []
    for it in items:
        r = it["res"]
        if not r.get("error") and not r.get("tiene_qr"):
            if r.get("nia"):                     # una clave no lleva NIA: es un examen en una hoja sin número
                r["avisos"].append(T("hoja sin número con NIA: se corrige como examen (¿hoja de clave fotocopiada?)"))
                students.append(it)
            else:
                keys.append(it)
        else:
            students.append(it)
    infos = []
    for it in keys:
        r = it["res"]
        clave = {q: a for q, a in r["respuestas"].items() if a}
        infos.append({"archivo": it["etiqueta"], "modelo": r["modelo"] if r["modelo"] in MODELS else "",
                      "clave": clave, "opciones": r["opciones"],
                      "error": "" if clave else T("hoja sin número y sin respuestas")})
    return infos, students


def grade_items(reader, items, keys, penalty=0.0, rev_dir=None, log=print):
    single = "U" in keys
    rows = []
    seen = {}
    models = sorted({it["res"].get("modelo") for it in items if not it["res"].get("error")} & set(MODELS) - {""})
    varios = T(" y ").join(models) if single and not getattr(keys, "modelo_unico", "") and len(models) > 1 else ""
    for it in items:                                     # nº de hoja repetido (escaneada dos veces...)
        h = it["res"].get("hoja") if not it["res"].get("error") else None
        if h:
            seen[h] = seen.get(h, 0) + 1
    for i, it in enumerate(items, 1):
        label, res = it["etiqueta"], it["res"]
        row = {"archivo": label, "hoja": None, "modelo": "", "nia": "", "codigo": "", "aciertos": None,
               "fallos": None, "blanco": None, "nota": None, "revisar": [], "respuestas": {}, "detalle": {},
               "dudas": {}}
        if res.get("error"):
            row["revisar"].append(res["error"])
            rows.append(row)
            log(f"  {label}: {res['error']}")
            continue
        row.update({k: res[k] for k in ("hoja", "modelo", "nia", "codigo")})
        row["respuestas"], row["dudas"] = res["respuestas"], res["dudas"]
        row["revisar"] += res["avisos"]
        if row["hoja"] and seen.get(row["hoja"], 0) > 1:
            row["revisar"].append(T("la hoja nº {} aparece {} veces", row['hoja'], seen[row['hoja']]))
        key = keys["U"] if single else keys.get(res["modelo"])
        if key is None:
            row["revisar"].append(T("modelo sin marcar") if res["modelo"] in ("", "?")
                                  else T("no hay clave del modelo {}", res['modelo']))
        else:
            ok, bad, blank, score, detail = grade(res["respuestas"], key, penalty)
            row.update(aciertos=ok, fallos=bad, blanco=blank, nota=score, detalle=detail)
            mu = getattr(keys, "modelo_unico", "")
            if single and mu and res["modelo"] in MODELS and res["modelo"] != mu:
                row["revisar"].append(T("modelo {}, pero solo hay clave del modelo {}", res['modelo'], mu))
            if ok + bad == 0:
                row["en_blanco"] = True
                row["revisar"].append(T("hoja en blanco (¿no presentado?)"))
            if varios and res["modelo"] in MODELS and res["modelo"]:
                row["revisar"].append(T("hay hojas de los modelos {}, pero una sola clave sin modelo: ¿falta alguna clave?", varios))
            multi = [q for q in key if len(key[q]) == 1 and len(res["respuestas"].get(q, "")) > 1]
            if multi:
                row["revisar"].append(T("varias marcas en ") + ", ".join(map(str, multi)))
        if res["dudas"]:
            row["revisar"].append(T("ver preguntas ") + ", ".join(map(str, sorted(res["dudas"]))))
        if rev_dir:
            name = T("hoja_{}", format(row['hoja'], "03d")) if row["hoja"] else T("sin_numero_{}", format(i, "03d"))
            if row["hoja"] and seen.get(row["hoja"], 0) > 1:
                name += f"_{i:03d}"                     # que una no machaque a la otra
            # imencode + tofile: cv2.imwrite falla sin avisar en Windows si la ruta lleva tildes o ñ (C:\Users\José)
            ok_, buf = cv2.imencode(".jpg", reader.review_image(res, key), [cv2.IMWRITE_JPEG_QUALITY, 80])
            if ok_:
                buf.tofile(str(Path(rev_dir) / f"{name}.jpg"))
        rows.append(row)
        log(T("  {}: hoja {} · modelo {} · nota {}", label, row['hoja'] or '-', row['modelo'] or '-', row['nota']))
    return rows


def correct(reader, keys, student_files, penalty=0.0, rev_dir=None, log=print, progress=None):
    return grade_items(reader, read_all(reader, student_files, log, progress), keys, penalty, rev_dir, log)


def describe_keys(infos):
    return [f"{k['archivo']}: " + (k["error"] or T("modelo {}, {} preguntas, {} opciones", k['modelo'] or '(sin marcar)', len(k['clave']), k['opciones']))
            for k in infos]


# =========================================================================== Excel
def list_offset(nums, n_lista):
    """Hojas que hay antes de la 1ª línea de la lista de clase. Los packs son de 60 (1-60, 61-120...).
    Los antiguos eran de 30: con una lista de hasta 30 nombres, el pack 31-60 empieza en la 31."""
    if not nums:
        return 0
    pack = 30 if n_lista <= 30 else -(-n_lista // 60) * 60
    return (min(nums) - 1) // pack * pack


def write_excel(path, rows, keys, penalty):
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter

    nq = max((max(k) for k in keys.values() if k), default=80)
    wb = Workbook()
    ws = wb.active
    ws.title = T("Resultados")
    head = [T("Nº hoja"), T("Alumno/a"), T("Modelo"), T("NIA"), T("Código examen"), T("Aciertos"), T("Fallos"), T("En blanco"),
            T("Nota"), T("Revisar"), T("Archivo")] + [T("P{}", q) for q in range(1, nq + 1)]
    ws.append(head)
    bold, hfill = Font(bold=True, color="FFFFFF"), PatternFill("solid", fgColor="222222")
    for c in ws[1]:
        c.font, c.fill = bold, hfill
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    colors = {"ok": "C6EFCE", "bad": "FFC7CE", "blank": "EDEDED", "part": "DDEBF7"}
    thin = Side(style="thin", color="BBBBBB")
    o = as_opts(penalty)
    rows = list(rows)
    nums = {r["hoja"] for r in rows if r["hoja"]}
    offset = 0
    if nums:                                    # una fila por cada nº que falta: al pegar las notas no se descuadra
        lo = min(nums)
        offset = list_offset(nums, len(o.lista))
        pack = offset + 1                       # la 1ª línea de la lista de clase = 1ª hoja del pack
        start = pack if (lo - pack <= 3 or o.lista) else lo   # si faltan los primeros de la lista, también
        end = max(max(nums), offset + len(o.lista))
        for h in range(start, end + 1):
            if h not in nums:
                rows.append({"archivo": "", "hoja": h, "modelo": "", "nia": "", "codigo": "", "aciertos": None,
                             "fallos": None, "blanco": None, "nota": None, "revisar": [T("No presentado")],
                             "respuestas": {}, "detalle": {}, "dudas": {}, "falta": True})
    for r in sorted(rows, key=lambda r: (r["hoja"] is None, r["hoja"] or 0, r["archivo"])):
        name = o.lista[r["hoja"] - offset - 1] if r["hoja"] and 0 < r["hoja"] - offset <= len(o.lista) else ""
        ws.append([r["hoja"], name, r["modelo"], r["nia"], r["codigo"], r["aciertos"], r["fallos"], r["blanco"],
                   r["nota"], "; ".join(r["revisar"]), r["archivo"]] +
                  [r["respuestas"].get(q, "") for q in range(1, nq + 1)])
        rr = ws.max_row
        for q in range(1, nq + 1):
            cell = ws.cell(rr, 11 + q)
            st = r["detalle"].get(q)
            if st:
                cell.fill = PatternFill("solid", fgColor=colors[st])
            if q in r["dudas"]:
                cell.fill = PatternFill("solid", fgColor="FFEB9C")
            cell.alignment = Alignment(horizontal="center")
        if r.get("falta"):
            for c in ws[rr][:11]:
                c.font = Font(italic=True, color="888888")
        elif r["revisar"]:
            ws.cell(rr, 10).fill = PatternFill("solid", fgColor="FFEB9C")
        ws.cell(rr, 9).number_format = "0.00"
        ws.cell(rr, 9).font = Font(bold=True)
        for c in ws[rr]:
            c.border = Border(bottom=thin)
    for i, w in enumerate([8, 26, 8, 11, 9, 9, 8, 9, 7, 40, 24], 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for q in range(1, nq + 1):
        ws.column_dimensions[get_column_letter(11 + q)].width = 4.5
    ws.freeze_panes = "C2"
    ws.auto_filter.ref = ws.dimensions
    # al imprimir: solo el resumen (hasta «Revisar»), en horizontal, a una página de ancho y con la cabecera
    ws.print_area = f"A1:J{ws.max_row}"
    ws.print_title_rows = "1:1"
    ws.page_setup.orientation = "landscape"
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True

    ks = wb.create_sheet(T("Claves"))
    ks.append([T("Modelo"), T("Nº preguntas")] + [T("P{}", q) for q in range(1, nq + 1)])
    for c in ks[1]:
        c.font, c.fill = bold, hfill
    for m, k in sorted(keys.items()):
        ks.append([T("Único") if m == "U" else m, len(k)] + [k.get(q, "") for q in range(1, nq + 1)])

    info = wb.create_sheet(T("Leyenda"))
    for line in [
        [T("Nota"), T("(aciertos − penalización × fallos) / nº de preguntas de la clave × {} (mínimo "
                   "0), redondeada {}", format(o.sobre, 'g'), dict(ROUNDING).get(o.paso, T("a múltiplos de {}", format(o.paso, "g"))))],
        [T("Penalización"), penalty_label(o.penalty)],
        [T("Verde"), T("respuesta correcta")], [T("Rojo"), T("respuesta incorrecta")], [T("Gris"), T("en blanco")],
        [T("Azul"), T("solo parte de las correctas (según la opción elegida)")],
        [T("Amarillo"), T("revisar a mano: marca dudosa, tachadura o aviso")],
        [T("Alumno/a"), T("sale de la lista de clase (línea 1 = hoja 1); si no la pusiste, rellénala tú")],
        [T("Tachadas"), T("una burbuja rellena con una X grande encima no cuenta")],
        [T("Varias correctas"), T("marcarlas todas es acierto; marcar alguna incorrecta es fallo; ") + VARIAS[o.varias]],
        [T("No presentado"), T("nº de hoja que falta entre los leídos: se deja la fila para que la lista no se descuadre")],
        [T("Hoja en blanco"), T("sin ninguna respuesta: nota 0, avisada para que compruebes si el alumno/a no se presentó")],
        [T("Versión"), T("corrector OMR v{}", VERSION)],
    ]:
        info.append(line)
    for row in info.iter_rows(min_col=1, max_col=1):
        c = {T("Verde"): "C6EFCE", T("Rojo"): "FFC7CE", T("Gris"): "EDEDED", T("Azul"): "DDEBF7", T("Amarillo"): "FFEB9C"}.get(row[0].value)
        if c:
            row[0].fill = PatternFill("solid", fgColor=c)
        row[0].font = Font(bold=True)
    info.column_dimensions["A"].width = 16
    info.column_dimensions["B"].width = 90
    wb.save(path)


def output_path(out):
    """Admite una carpeta o un nombre sin extensión como destino del Excel."""
    out = Path(out).expanduser()
    if out.is_dir():
        return out / T("resultados_test.xlsx")
    if out.suffix.lower() != ".xlsx":
        out = out.with_name(out.name + ".xlsx")
    return out


def save_excel(out_xlsx, rows, keys, penalty, log=print):
    """Guarda el Excel; si está abierto en Excel (Windows lo bloquea), lo guarda con otro nombre."""
    out_xlsx = Path(out_xlsx)
    for n in range(0, 20):
        dest = out_xlsx if n == 0 else out_xlsx.with_name(f"{out_xlsx.stem} ({n}){out_xlsx.suffix}")
        try:
            write_excel(dest, rows, keys, penalty)
        except PermissionError:
            if n == 0:
                log(T("\nAviso: no puedo escribir {}: seguramente está abierto en Excel o la carpeta "
                      "es de solo lectura. Pruebo con otro nombre…", out_xlsx.name))
            if not os.access(out_xlsx.parent, os.W_OK):
                break
            continue
        return dest
    raise PermissionError(T("No puedo guardar el Excel en {}. Ciérralo si está abierto en Excel o elige otra "
                            "carpeta (por ejemplo, Documentos).", out_xlsx.parent))


def run_batch(key_files, student_files, out_xlsx, penalty=0.0, log=print, mixed=False):
    """key_files vacío y mixed=True: las claves van mezcladas con los exámenes (hojas sin número)."""
    reader = SheetReader()
    out_xlsx = output_path(out_xlsx)
    if not mixed and not key_files:
        raise ValueError(T("No hay ninguna hoja clave (foto o PDF) que se pueda usar."))
    if not student_files and not key_files:
        raise ValueError(T("No hay ningún examen (foto o PDF) que corregir."))
    if not student_files:
        raise ValueError(T("No hay ningún examen de alumno (foto o PDF) que corregir."))
    rev_dir = out_xlsx.with_name(out_xlsx.stem + T("_revision"))
    try:
        rev_dir.mkdir(parents=True, exist_ok=True)
    except OSError:
        raise PermissionError(T("No puedo crear la carpeta {}. Elige otra carpeta para el Excel (por ejemplo, Documentos).", rev_dir)) from None
    if mixed:
        log(T("Leyendo todas las hojas…"))
        items = read_all(reader, list(key_files) + list(student_files), log)
        infos, items = split_keys(items)
        if not infos:
            raise ValueError(T("No hay ninguna hoja sin número: no encuentro la clave"))
    else:
        infos = [i for k in key_files for i in read_keys(reader, k)]
        items = None
    for line in describe_keys(infos):
        log(T("Clave ") + line)
    keys = build_keys(infos)
    log(as_opts(penalty).describe())
    if items is None:
        items = read_all(reader, student_files, log)
    rows = grade_items(reader, items, keys, penalty, rev_dir, log)
    out_xlsx = save_excel(out_xlsx, rows, keys, penalty, log)
    nrev = sum(1 for r in rows if r["revisar"])
    log(T("\n{} hoja(s) corregida(s)", len(rows)) + (T("; {} para revisar (en amarillo en el Excel)", nrev) if nrev else "")
        + T(".\nExcel guardado en: {}\nImágenes de revisión: {}", out_xlsx, rev_dir))
    return rows


# =========================================================================== consola interactiva
def ask_penalty():
    print(T("3) ¿Cuánto resta cada fallo?"))
    for i, (code, v, label) in enumerate(PENALTIES, 1):
        print(f"     {i}. {label}")
    print(T("     {}. Otro valor", len(PENALTIES) + 1))
    while True:
        op = input(T("   Elige [1]: ")).strip() or "1"
        try:
            if op.isdigit() and 1 <= int(op) <= len(PENALTIES):
                return PENALTIES[int(op) - 1][1]
            if op == str(len(PENALTIES) + 1):
                return parse_penalty(input(T("   Escribe cuánto resta (por ejemplo 0,2 o 1/5): ")) or "?")
        except (ValueError, ZeroDivisionError) as e:
            print(f"   {e}")
            continue
        print(T("   Escribe un número del 1 al {}.", len(PENALTIES) + 1))


def ask_files(prompt):
    while True:
        files = expand_inputs(parse_dropped(input(prompt)))
        if files:
            return files
        print(T("   No encuentro esos archivos. Prueba otra vez."))


def console():
    try:
        _console()
    except (KeyboardInterrupt, EOFError):
        print("\nCancelado.")


def _console():
    print(T("\n=== Corrector OMR v{} (modo consola) ===", VERSION))
    print(T("Arrastra los archivos a esta ventana y pulsa Enter.\n"))
    mode = input(T("¿La clave va en el mismo escaneo que los exámenes? (s/N): ")).strip().lower()
    mixed = mode.startswith(("s", "y"))
    if mixed:
        print(T("   La clave debe ser una hoja SIN número; el resto, hojas numeradas."))
        keys, students = [], ask_files(T("1-2) Archivos con la clave y los exámenes: "))
    else:
        keys = ask_files(T("1) Hoja(s) CLAVE con las respuestas correctas: "))
        students = ask_files(T("2) Exámenes de los alumnos (archivos o carpeta): "))
    pen = ask_penalty()
    out = Path(students[0]).parent / T("resultados_test.xlsx")
    o = input(T("4) Guardar el Excel en [{}]\n   (Enter para aceptar, o escribe/arrastra otra "
                "carpeta o nombre): ", out)).strip()
    if o and parse_dropped(o):
        out = Path(parse_dropped(o)[0])
    print()
    try:
        run_batch(keys, students, out, pen, mixed=mixed)
    except Exception as e:                                   # noqa: BLE001
        print(T("\nERROR: {}", e))
    input(T("\nPulsa Enter para salir."))


# =========================================================================== interfaz web local
PAGE = r"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Corrector OMR</title>
<style>
:root{--ink:#1b1b1b;--mut:#6b6b6b;--line:#d9d9d9;--bg:#f6f6f4;--ok:#1f8a4c;--bad:#c0392b;--warn:#b7791f}
*{box-sizing:border-box}body{margin:0;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--ink);background:var(--bg)}
header{background:#111;color:#fff;padding:14px 24px;display:flex;justify-content:space-between;align-items:center}
header h1{font-size:17px;margin:0;letter-spacing:.02em}header small{color:#bbb}
main{max-width:980px;margin:0 auto;padding:20px}
section{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px 18px;margin-bottom:16px}
h2{font-size:15px;margin:0 0 4px}.hint{color:var(--mut);font-size:13px;margin:0 0 10px}
.drop{border:2px dashed #bbb;border-radius:10px;padding:22px;text-align:center;color:var(--mut);cursor:pointer;transition:.15s}
.drop.over{border-color:#111;background:#f0f0ee;color:#111}
table{width:100%;border-collapse:collapse;margin-top:10px;font-size:14px}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #eee}th{font-size:12px;color:var(--mut);font-weight:600}
select,input{font:inherit;padding:4px 8px;border:1px solid var(--line);border-radius:6px}
button{font:inherit;border:0;border-radius:8px;padding:9px 16px;cursor:pointer;background:#111;color:#fff}
button.sec{background:#e9e9e6;color:#111}button:disabled{opacity:.4;cursor:default}
.x{background:none;color:var(--mut);padding:2px 6px}.err{color:var(--bad)}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.seg{display:inline-flex;border:1px solid #111;border-radius:9px;overflow:hidden}
.seg button{border-radius:0;background:#fff;color:#111;padding:8px 14px}.seg button.on{background:#111;color:#fff}
.pills{display:flex;gap:6px;flex-wrap:wrap}.pills label{border:1px solid var(--line);border-radius:20px;padding:5px 12px;cursor:pointer;font-size:14px;user-select:none}
.pills label input{display:none}.pills label.on{background:#111;color:#fff;border-color:#111}
.gone{background:#fdecea;border-color:#e6b0aa}
.opts{display:flex;flex-wrap:wrap;gap:10px 18px;margin-top:10px;font-size:14px}.opts label{display:flex;flex-direction:column;gap:4px}
textarea{font:inherit;padding:6px 8px;border:1px solid var(--line);border-radius:6px;width:100%}
.bar{height:8px;background:#eee;border-radius:4px;overflow:hidden;flex:1;min-width:160px}.bar>i{display:block;height:100%;width:0;background:#111;transition:.2s}
.nota{font-weight:700}.rev{color:var(--warn);font-size:13px}.info{font-size:13px;background:#f4f4f1;border-radius:8px;padding:8px 12px;margin-top:12px}
[hidden]{display:none!important}
</style></head><body>
<header><h1>Corrector de hojas de respuestas</h1><small>v__V__ · todo se procesa en este ordenador</small></header>
<main>
<section class="gone" id="gone" hidden><h2>El corrector se ha cerrado</h2><p class="hint" style="margin:0">Esta página ya no está conectada al programa (se cierra solo poco después de cerrar la pestaña, o si el ordenador se suspende). Vuelve a abrirlo con el acceso directo <b>Corrector Hoja de Burbujas</b> del Escritorio (o con <code>corregir.sh</code> / <code>Corregir.bat</code>). Los archivos que habías subido hay que volver a arrastrarlos.</p></section>
<section><h2>¿Cómo has escaneado?</h2>
<p class="hint">Puedes pasar la clave en un archivo aparte o escanearlo todo de golpe, con la clave mezclada entre los exámenes.</p>
<div class="seg"><button id="m1" class="on">Clave y exámenes por separado</button><button id="m2">Todo junto en el mismo escaneo</button></div>
</section>
<section id="sk"><h2>1. Hoja(s) clave</h2>
<p class="hint">Arrastra la hoja rellenada con las respuestas correctas (la del 10). Si hay varios modelos, una por modelo con su burbuja de MODELO marcada; puedes cambiar el modelo detectado.</p>
<div class="drop" id="dk">Arrastra aquí las claves (foto o PDF) o haz clic para elegirlas</div>
<input type="file" id="fk" multiple accept=".pdf,image/*" hidden>
<table id="tk" hidden><thead><tr><th>Archivo</th><th>Modelo</th><th>Preguntas</th><th>Opciones</th><th></th></tr></thead><tbody></tbody></table>
</section>
<section id="ss"><h2 id="h2s">2. Exámenes de los alumnos</h2>
<p class="hint" id="hs">Fotos o PDF escaneados (un PDF puede tener muchas páginas). Puedes arrastrar varios a la vez o una carpeta entera.</p>
<div class="drop" id="ds">Arrastra aquí los exámenes (archivos o carpeta) o haz clic para elegirlos</div>
<input type="file" id="fs" multiple accept=".pdf,image/*" hidden>
<div class="row" style="margin-top:10px"><span id="ls" class="hint" style="margin:0"></span><button class="x" id="cls" hidden>Quitar todos</button></div>
</section>
<section><h2 id="h2c">3. Corregir</h2>
<p class="hint">¿Cuánto resta cada fallo? Lo habitual: un tercio con 4 opciones y un cuarto con 5.</p>
<div class="pills" id="pen">
<label><input type="radio" name="p" value="0" checked>No resta</label>
<label><input type="radio" name="p" value="1">1 fallo = −1 acierto</label>
<label><input type="radio" name="p" value="1/2">Medio</label>
<label><input type="radio" name="p" value="1/3">Un tercio</label>
<label><input type="radio" name="p" value="1/4">Un cuarto</label>
<label><input type="radio" name="p" value="otro">Otro…</label>
<span id="potherBox" hidden style="flex-basis:100%;margin-top:6px;font-size:14px">Cada fallo resta <input id="pother" placeholder="0,2 o 1/5" style="width:110px"> aciertos <span class="hint">(en positivo)</span></span>
</div>
<details id="mas" style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Más opciones: nota sobre, redondeo, varias correctas, lista de clase</summary>
<div class="opts">
<label>Nota sobre <input id="osobre" value="10" inputmode="decimal" style="width:70px"></label>
<label>Redondeo <select id="opaso"><option value="0.01">sin redondear (2 decimales)</option><option value="0.1">a 1 decimal</option><option value="0.25">a cuartos (0,25)</option><option value="0.5">a medios puntos (0,5)</option><option value="1">a enteros</option></select></label>
<label>Preguntas con varias correctas: si el alumno marca solo parte de ellas <select id="ovarias"><option value="exactas">es fallo (resta)</option><option value="cualquiera">es acierto</option><option value="proporcional">suma la parte proporcional, sin restar</option><option value="neutra">ni suma ni resta</option></select></label>
<label style="flex-basis:100%">Lista de clase (opcional): pega los nombres, uno por línea, en el orden de los números de hoja. Saldrán en la columna Alumno/a del Excel.
<textarea id="olista" rows="5" placeholder="GARCÍA LÓPEZ, Ana&#10;MARTÍNEZ PÉREZ, Luis&#10;…"></textarea></label>
</div></details>
<div class="row" style="margin-top:14px"><button id="go" disabled>Corregir</button><button class="sec" id="reset">Empezar de nuevo</button>
<div class="bar"><i id="pb"></i></div><span id="st" class="hint" style="margin:0"></span></div>
<div id="res" hidden>
<div class="info" id="kinfo"></div>
<div class="row" style="margin-top:14px"><a id="dx"><button>Descargar Excel</button></a>
<a id="dz"><button class="sec">Imágenes de revisión (.zip)</button></a></div>
<table id="tr"><thead><tr><th>Nº hoja</th><th>Alumno/a</th><th>Modelo</th><th>NIA</th><th>Aciertos</th><th>Fallos</th><th>Blanco</th><th>Nota</th><th>Revisar</th></tr></thead><tbody></tbody></table></div>
</section>
<p class="hint" style="text-align:center"><a href="#" id="quit">Cerrar el corrector</a></p>
</main>
<script>
const $=s=>document.querySelector(s);let keys=[],nstud=0,names=[],junto=false,dead=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const num=v=>v==null?'—':Number(v).toLocaleString('es-ES',{maximumFractionDigits:2});
function gone(){if(dead)return;dead=true;$('#gone').hidden=false;$('#go').disabled=true;window.scrollTo(0,0)}
async function api(url,opt){try{const r=await fetch(url,opt);return await r.json()}catch(e){try{await fetch('/api/estado')}catch(_){gone()}return {net:true,error:'No hay conexión con el corrector'}}}
function msg(t,err){$('#st').innerHTML=err?'<span class=err>'+esc(t)+'</span>':esc(t)}
// carpetas arrastradas: se recorren (Chrome, Edge y Firefox)
async function entries(items){const out=[];const walk=async en=>{if(!en)return;if(en.isFile){out.push(await new Promise((ok,ko)=>en.file(ok,ko)))}
 else if(en.isDirectory&&!/_(revision|review)$/.test(en.name)){const rd=en.createReader();let b;do{b=await new Promise((ok,ko)=>rd.readEntries(ok,ko));for(const x of b)await walk(x)}while(b.length)}};
 for(const en of items)await walk(en);return out}
function zone(dz,inp,role){dz.onclick=()=>inp.click();inp.onchange=()=>{up([...inp.files],role);inp.value=''};
 dz.ondragover=e=>{e.preventDefault();dz.classList.add('over')};dz.ondragleave=()=>dz.classList.remove('over');
 dz.ondrop=async e=>{e.preventDefault();dz.classList.remove('over');let fs=[...e.dataTransfer.files];
  const it=[...(e.dataTransfer.items||[])].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);
  if(it.some(x=>x.isDirectory)){try{fs=await entries(it)}catch(_){}}
  up(fs,role)}}
async function up(files,role){await ready;if(dead)return;const errs=[];let i=0;
 if(role!='clave')files=files.filter(f=>!/^(\.|~\$|thumbs\.db$|desktop\.ini$)/i.test(f.name));
 for(const f of files){i++;
 msg('Subiendo '+(files.length>1?i+' de '+files.length+': ':'')+f.name+'…');
 const j=await api('/api/subir?rol='+role+'&nombre='+encodeURIComponent(f.name),{method:'POST',body:f});if(dead)return;if(j.net){errs.push(f.name+': no se ha podido leer (¿es una carpeta?)');continue}
 if(role=='clave'){if(j.claves)keys.push(...j.claves);else errs.push(f.name+': '+(j.error||'error'))}
 else{if(j.error)errs.push(j.error);if(j.total!=null){nstud=j.total;names=j.nombres||[]}}}
 msg(errs.join(' · '),true);if(!errs.length)msg('');draw()}
function mode(j){junto=j;$('#m1').classList.toggle('on',!j);$('#m2').classList.toggle('on',j);$('#sk').hidden=j;
 $('#h2s').textContent=j?'1. Escaneo con la clave y los exámenes':'2. Exámenes de los alumnos';
 $('#h2c').textContent=j?'2. Corregir':'3. Corregir';
 $('#hs').textContent=j?'Arrastra todo junto. La clave tiene que ser una hoja SIN número (sin código de barras) y puede ir en cualquier página; si hay varios modelos, una clave por modelo con su MODELO marcado. Los exámenes, en hojas numeradas.':'Fotos o PDF escaneados (un PDF puede tener muchas páginas). Puedes arrastrar varios a la vez o una carpeta entera.';
 $('#ds').textContent=j?'Arrastra aquí el escaneo completo (clave + exámenes) o haz clic para elegirlo':'Arrastra aquí los exámenes (archivos o carpeta) o haz clic para elegirlos';draw()}
$('#m1').onclick=()=>mode(false);$('#m2').onclick=()=>mode(true);
function pen(){const v=document.querySelector('input[name=p]:checked').value;return v=='otro'?$('#pother').value.trim():v}
function pills(){document.querySelectorAll('#pen label').forEach(l=>l.classList.toggle('on',l.querySelector('input').checked))}
document.querySelectorAll('input[name=p]').forEach(r=>r.onchange=()=>{pills();const o=r.value=='otro'&&r.checked;$('#potherBox').hidden=!o;if(o)$('#pother').focus()});pills();
function draw(){const tb=$('#tk tbody');tb.innerHTML='';$('#tk').hidden=!keys.length;
 keys.forEach((k,i)=>{const tr=document.createElement('tr');
  const sel=`<select data-i="${i}">`+['','A','B','C','D'].map(m=>`<option value="${m}" ${k.modelo==m?'selected':''}>${m||'Único / sin modelo'}</option>`).join('')+'</select>';
  tr.innerHTML=`<td>${esc(k.archivo)}</td><td>${k.error?'':sel}</td><td>${k.error?'<span class=err>'+esc(k.error)+'</span>':k.preguntas}</td><td>${k.opciones||''}</td><td><button class="x" data-d="${i}" title="Quitar">✕</button></td>`;tb.appendChild(tr)});
 tb.querySelectorAll('select').forEach(s=>s.onchange=()=>keys[s.dataset.i].modelo=s.value);
 tb.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{const k=keys.splice(b.dataset.d,1)[0];await api('/api/borrar?id='+encodeURIComponent(k.id),{method:'POST'});draw()});
 $('#ls').textContent=nstud?nstud+' archivo(s) cargado(s): '+names.slice(0,6).join(', ')+(names.length>6?' y '+(names.length-6)+' más':''):'';$('#cls').hidden=!nstud;
 $('#go').disabled=dead||!(nstud&&(junto||keys.some(k=>!k.error)))}
$('#cls').onclick=async()=>{await api('/api/borrar?rol=alumno',{method:'POST'});nstud=0;names=[];draw()};
$('#go').onclick=async()=>{const p=pen();if(p===''){msg('Escribe cuánto resta cada fallo en «Otro…» (por ejemplo 0,2 o 1/5).',true);$('#pother').focus();return}
 $('#go').disabled=true;$('#res').hidden=true;msg('');$('#pb').style.width=0;
 const sobre=$('#osobre').value.trim().replace(',','.');if(!(+sobre>0)){msg('«Nota sobre» tiene que ser un número mayor que 0, por ejemplo 10.',true);$('#mas').open=true;$('#osobre').focus();$('#go').disabled=false;return}
 const body={junto,claves:keys.filter(k=>!k.error).map(k=>({id:k.id,modelo:k.modelo})),penalizacion:p,sobre:+sobre,paso:+$('#opaso').value,varias:$('#ovarias').value,lista:$('#olista').value.split(/\r?\n/)};
 const j=await api('/api/corregir',{method:'POST',body:JSON.stringify(body)});if(dead)return;
 if(j.error){msg(j.error,true);$('#go').disabled=false;return}
 const t=setInterval(async()=>{const e=await api('/api/estado');if(e.net){clearInterval(t);return}
  $('#pb').style.width=(e.total?100*e.hecho/e.total:0)+'%';$('#st').textContent=e.total?'Leyendo hoja '+e.hecho+' de '+e.total:'Preparando…';
  if(e.error){clearInterval(t);$('#st').innerHTML='<span class=err>'+esc(e.error)+'</span>'+(e.claves&&e.claves.length?'<br>Claves encontradas: '+e.claves.map(esc).join(' · '):'');$('#go').disabled=false}
  if(e.fin){clearInterval(t);show(e);$('#go').disabled=false}},400)}
function show(e){const tb=$('#tr tbody');tb.innerHTML='';e.filas.forEach(r=>{const tr=document.createElement('tr');
 tr.innerHTML=`<td>${r.hoja??'—'}</td><td>${esc(r.alumno)}</td><td>${esc(r.modelo)||'—'}</td><td>${esc(r.nia)}</td><td>${r.aciertos??''}</td><td>${r.fallos??''}</td><td>${r.blanco??''}</td><td class=nota>${num(r.nota)}</td><td class=rev>${r.hoja==null&&r.revisar?'<b>'+esc(r.archivo)+'</b>: ':''}${esc(r.revisar)}</td>`;tb.appendChild(tr)});
 const n=e.filas.length,nr=e.filas.filter(r=>r.revisar).length,ns=e.filas.filter(r=>r.nota!=null&&!r.en_blanco);
 const media=ns.length?ns.reduce((a,r)=>a+r.nota,0)/ns.length:null;
 $('#kinfo').innerHTML='<b>'+n+' hoja(s) corregida(s)</b>'+(media!=null?' · nota media '+num(media):'')+(nr?' · <span class=rev>'+nr+' para revisar</span>':'')+'<br>'+
  (e.claves&&e.claves.length?'<b>Claves encontradas en el escaneo:</b><br>'+e.claves.map(esc).join('<br>')+'<br>':'')+'<b>Penalización:</b> '+esc(e.penalizacion);
 $('#dx').href='/descargar/resultados_test.xlsx';$('#dz').href='/descargar/revision.zip';$('#res').hidden=false;$('#st').textContent='Terminado'}
$('#reset').onclick=async()=>{const j=await api('/api/reiniciar',{method:'POST'});if(dead)return;if(j.error){msg(j.error,true);return}keys=[];nstud=0;names=[];$('#res').hidden=true;$('#pb').style.width=0;msg('');draw()}
$('#quit').onclick=async e=>{e.preventDefault();dead=true;try{await fetch('/api/salir',{method:'POST'})}catch(_){}document.body.innerHTML='<main><section><h2>Corrector cerrado</h2><p class=hint>Ya puedes cerrar esta pestaña.</p></section></main>'}
// página nueva o recargada = empezar de cero (si no, se corregían también archivos subidos antes y ya invisibles)
const ready=api('/api/reiniciar',{method:'POST'});
zone($('#dk'),$('#fk'),'clave');zone($('#ds'),$('#fs'),'alumno');
const beat=()=>{if(!dead)fetch('/api/latido',{method:'POST'}).catch(gone)};beat();setInterval(beat,20000);
addEventListener('pagehide',()=>navigator.sendBeacon('/api/adios'));
// evita que un archivo soltado fuera de los recuadros abra el PDF en la pestaña y se pierda todo
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>e.preventDefault());
</script></body></html>"""


class Session:
    def __init__(self):
        self.dir = Path(tempfile.mkdtemp(prefix="corrector_omr_"))
        self.reader = SheetReader()
        self.reset()

    def reset(self):
        for sub in ("claves", "alumnos", "salida"):
            shutil.rmtree(self.dir / sub, ignore_errors=True)
            (self.dir / sub).mkdir(parents=True)
        self.keys, self.students, self.n = {}, [], 0
        self.state = {"hecho": 0, "total": 0, "fin": False, "error": "", "filas": []}

    def save(self, role, name, data):
        self.n += 1
        safe = re.sub(r"[^\w.\- ]", "_", Path(name).name) or "archivo"
        folder = self.dir / ("claves" if role == "clave" else "alumnos") / f"{self.n:04d}"
        folder.mkdir(parents=True, exist_ok=True)
        p = folder / safe                                  # conserva el nombre original
        p.write_bytes(data)
        if role == "clave":
            out = []
            for j, info in enumerate(read_keys(self.reader, p)):
                kid = f"{self.n}" if j == 0 else f"{self.n}.{j}"
                if info["archivo"] == safe:
                    info["archivo"] = name
                elif info["archivo"].startswith(safe + " "):        # "nombre.pdf p2"
                    info["archivo"] = name + info["archivo"][len(safe):]
                self.keys[kid] = info
                out.append({"id": kid, "archivo": info["archivo"], "modelo": info["modelo"],
                            "preguntas": len(info["clave"]), "opciones": info["opciones"], "error": info["error"]})
            return {"claves": out}
        if p.suffix.lower() not in ALL_EXT:
            p.unlink(missing_ok=True)
            return {"error": f"{name}: {FORMATO_NO}", "total": len(self.students), "nombres": self.names()}
        self.students.append(p)
        return {"id": str(self.n), "total": len(self.students), "nombres": self.names()}

    def names(self):
        return [f.name for f in self.students]

    def start(self, chosen, penalty, mixed=False):
        keys = None
        if not mixed:
            infos = [dict(self.keys[str(c["id"])], modelo=c.get("modelo", ""))
                     for c in chosen if str(c["id"]) in self.keys]
            keys = build_keys(infos)                      # lanza ValueError con mensaje claro
        elif not self.students:
            raise ValueError(T("Arrastra primero el escaneo con la clave y los exámenes"))
        self.state = {"hecho": 0, "total": 0, "fin": False, "error": "", "filas": [], "claves": [],
                      "penalizacion": as_opts(penalty).describe().replace(T("Penalización: "), "")}

        def prog(i, n):
            self.state.update(hecho=i, total=n)

        def work():
            try:
                out = self.dir / "salida"
                shutil.rmtree(out, ignore_errors=True)
                (out / "revision").mkdir(parents=True)
                items = read_all(self.reader, self.students, log=lambda *_: None, progress=prog)
                k = keys
                if mixed:
                    infos, items_ = split_keys(items)
                    self.state["claves"] = describe_keys(infos)
                    if not infos:
                        raise ValueError(T("No encuentro ninguna hoja sin número para usar como clave"))
                    k = build_keys(infos)
                    items[:] = items_
                rows = grade_items(self.reader, items, k, penalty, out / "revision", log=lambda *_: None)
                write_excel(out / "resultados_test.xlsx", rows, k, penalty)
                with zipfile.ZipFile(out / "revision.zip", "w", zipfile.ZIP_DEFLATED) as z:
                    for f in sorted((out / "revision").glob("*.jpg")):
                        z.write(f, f.name)
                rows.sort(key=lambda r: (r["hoja"] is None, r["hoja"] or 0, r["archivo"]))
                o = as_opts(penalty)
                nums = [r["hoja"] for r in rows if r["hoja"]]
                off = list_offset(nums, len(o.lista))
                self.state["filas"] = [{c: r[c] for c in ("hoja", "modelo", "nia", "aciertos", "fallos", "blanco",
                                                          "nota", "archivo")} | {"revisar": "; ".join(r["revisar"]), "en_blanco": bool(r.get("en_blanco"))}
                                       | {"alumno": o.lista[r["hoja"] - off - 1] if r["hoja"] and 0 < r["hoja"] - off
                                          <= len(o.lista) else ""}
                                       for r in rows]
                self.state["fin"] = True
            except Exception as e:                       # noqa: BLE001
                self.state["error"] = str(e)
        self.worker = threading.Thread(target=work, daemon=True)
        self.worker.start()

    @property
    def busy(self):
        w = getattr(self, "worker", None)
        return bool(w and w.is_alive())


def web(open_browser=True, auto_close=False, port=0):
    """auto_close: se cierra solo cuando se cierra la pestaña (para el acceso directo sin consola)."""
    import time
    import webbrowser
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

    S = Session()
    beat = {"last": time.time(), "seen": False}
    GRACE_START, GRACE_GONE = 180, 150   # s sin noticias de la página (las pestañas en segundo plano laten poco)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def send(self, code, body, ctype="application/json; charset=utf-8", extra=None):
            if isinstance(body, (dict, list)):
                body = json.dumps(body).encode()
            elif isinstance(body, str):
                body = body.encode()
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            u = urlparse(self.path)
            if u.path == "/":
                return self.send(200, traducir_pagina(PAGE).replace("__V__", VERSION), "text/html; charset=utf-8")
            if u.path == "/api/estado":
                return self.send(200, S.state)
            if u.path.startswith("/descargar/"):
                f = S.dir / "salida" / Path(u.path).name
                if f.exists():
                    ctype = ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                             if f.suffix == ".xlsx" else "application/zip")
                    stamp = time.strftime("%Y-%m-%d_%H%M", time.localtime(f.stat().st_mtime))
                    nice = f"{T('resultados_test') if f.suffix == '.xlsx' else T('revision')}_{stamp}{f.suffix}"       # no se pisan en Descargas al corregir varios grupos
                    return self.send(200, f.read_bytes(), ctype,
                                     {"Content-Disposition": f'attachment; filename="{nice}"'})
            self.send(404, {"error": T("no encontrado")})

        def do_POST(self):
            u = urlparse(self.path)
            q = {k: v[0] for k, v in parse_qs(u.query).items()}
            data = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            try:
                if u.path == "/api/subir":
                    return self.send(200, S.save(q.get("rol", "alumno"), q.get("nombre", "archivo"), data))
                if u.path == "/api/borrar":
                    S.keys.pop(q.get("id", ""), None)
                    if q.get("rol") == "alumno":
                        S.students.clear()
                    return self.send(200, {"ok": True})
                if u.path == "/api/corregir":
                    if S.busy:
                        return self.send(200, {"error": T("Ya hay una corrección en marcha.")})
                    b = json.loads(data or b"{}")
                    opts = Opciones(parse_penalty(b.get("penalizacion", 0)), b.get("sobre", 10) or 10,
                                    b.get("paso", 0.01) or 0.01, b.get("varias", "exactas"), b.get("lista") or [])
                    S.start(b.get("claves", []), opts, bool(b.get("junto")))
                    return self.send(200, {"ok": True})
                if u.path == "/api/reiniciar":
                    if S.busy:
                        return self.send(200, {"error": T("Espera a que termine la corrección.")})
                    S.reset()
                    return self.send(200, {"ok": True})
                if u.path == "/api/latido":
                    beat.update(last=time.time(), seen=True)
                    return self.send(200, {"ok": True})
                if u.path == "/api/adios":                      # pestaña cerrada o recargada
                    beat["last"] = time.time() - GRACE_GONE + 8
                    return self.send(200, {"ok": True})
                if u.path == "/api/salir":
                    self.send(200, {"ok": True})
                    threading.Thread(target=srv.shutdown, daemon=True).start()
                    return
            except Exception as e:                         # noqa: BLE001
                return self.send(200, {"error": str(e)})
            self.send(404, {"error": T("no encontrado")})

    srv = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    url = f"http://127.0.0.1:{srv.server_address[1]}/"
    print(T("Corrector OMR v{} en marcha: {}", VERSION, url))
    print(T("Si no se abre solo, copia esa dirección en el navegador. Para terminar, cierra "
            "desde la página o pulsa Ctrl+C."))
    if open_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()

    def watchdog():
        while True:
            time.sleep(5)
            idle = time.time() - beat["last"]
            if S.busy:
                continue
            if (beat["seen"] and idle > GRACE_GONE) or (not beat["seen"] and idle > GRACE_START):
                srv.shutdown()
                return
    if auto_close:
        threading.Thread(target=watchdog, daemon=True).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        shutil.rmtree(S.dir, ignore_errors=True)
        print(T("Corrector cerrado."))


# =========================================================================== main
def main():
    if sys.stdout is None or sys.stderr is None:            # lanzado con pythonw (sin ventana)
        try:
            logf = open(HERE / "corrector.log", "a", encoding="utf-8", buffering=1)
            sys.stdout = sys.stdout or logf
            sys.stderr = sys.stderr or logf
        except OSError:
            sys.stdout = sys.stderr = open(os.devnull, "w")
    ap = argparse.ArgumentParser(description=T("Corrector de hojas de respuestas OMR v{}", VERSION))
    ap.add_argument("--claves", nargs="+", help=T("hoja(s) clave (foto o PDF); con varios modelos, una por modelo"))
    ap.add_argument("--todo", nargs="+", help=T("clave(s) y exámenes juntos: las hojas sin número se usan como clave"))
    ap.add_argument("--alumnos", nargs="+", help=T("exámenes de los alumnos: archivos o carpetas"))
    ap.add_argument("-o", "--salida", default=T("resultados_test.xlsx"), help=T("Excel de resultados"))
    ap.add_argument("--penalizacion", default="0", help=T("lo que resta cada fallo: 0, 1, 1/2, 1/3, 1/4 o un número"))
    ap.add_argument("--sobre", default="10", help=T("nota máxima (por defecto 10)"))
    ap.add_argument("--redondeo", default="0.01", help=T("redondear la nota a múltiplos de: 0.01 (sin redondear), 0.1, 0.25, 0.5 o 1"))
    ap.add_argument("--varias", choices=list(VARIAS), default="exactas",
                    help=T("preguntas con varias correctas, si se marca solo parte: exactas = fallo; "
                           "cualquiera = acierto; proporcional = parte proporcional sin restar; neutra = ni "
                           "suma ni resta"))
    ap.add_argument("--lista", help=T("lista de clase (TXT, CSV o XLSX): un nombre por línea en el orden de los números de hoja"))
    ap.add_argument("--consola", action="store_true", help=T("modo consola: arrastrar archivos al terminal"))
    ap.add_argument("--sin-navegador", action="store_true", help=T("no abrir el navegador automáticamente"))
    ap.add_argument("--auto-cerrar", action="store_true", help=T("terminar solo al cerrar la pestaña del navegador"))
    ap.add_argument("--puerto", type=int, default=0, help=T("puerto de la página local (por defecto, uno libre)"))
    ap.add_argument("--lang", "--idioma", choices=["es", "en"],     # lo lee idioma.py al arrancar
                    help=T("idioma del programa: es o en (por defecto, el del ordenador)"))
    a, extra = ap.parse_known_args()
    if extra:
        ap.error(T("no entiendo ") + " ".join(extra) + T(". Para corregir archivos indica --claves y --alumnos (o --todo si la clave va "
                                                      "mezclada); sin nada se abre la ventana en el navegador"))
    if a.consola:
        return console()
    try:
        try:
            sobre, paso = float(a.sobre.replace(",", ".")), float(a.redondeo.replace(",", "."))
            if sobre <= 0 or paso <= 0:
                raise ValueError
        except ValueError:
            raise ValueError(T("--sobre y --redondeo tienen que ser números mayores que 0 (por ejemplo --sobre "
                               "10 --redondeo 0.5)")) from None
        pen = Opciones(parse_penalty(a.penalizacion), sobre, paso, a.varias,
                       read_name_list(a.lista) if a.lista else None)
        if a.todo:
            return run_batch([], expand_inputs(a.todo + (a.alumnos or []), log=print), a.salida, pen, mixed=True)
        if a.claves or a.alumnos:
            if not (a.claves and a.alumnos):
                ap.error(T("indica --claves y --alumnos (o --todo si van juntos)"))
            return run_batch(expand_inputs(a.claves, log=print), expand_inputs(a.alumnos, log=print), a.salida, pen)
    except (ValueError, OSError) as e:
        print(T("\nERROR: {}", e), file=sys.stderr)
        sys.exit(1)
    web(open_browser=not a.sin_navegador, auto_close=a.auto_cerrar, port=a.puerto)


if __name__ == "__main__":
    main()
