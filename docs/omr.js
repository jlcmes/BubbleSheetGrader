/*
 * Núcleo OMR del Corrector Hoja de Burbujas (versión web 1.5).
 * Traducción a JavaScript del lector de corrector_omr.py: mismas marcas ArUco,
 * mismas coordenadas (layout_omr_v1.1_*.json) y mismos umbrales.
 * Funciona en un Web Worker (importScripts) y en Node (require) para las pruebas.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OMR = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PPM = 10;                 // píxeles por mm de la hoja enderezada
  const FILL_ON = 0.45;           // fracción de tinta para considerar marcada
  const FILL_DOUBT = 0.25;        // entre DOUBT y ON: dudosa
  const CROSS_CORNER = 0.30;      // tinta en esquina = trazo de X
  const INK_LEVEL = 170;          // tinta = más oscuro que el 170/255 (2/3) del papel de alrededor
  const BG_KERNEL = 17;           // cierre morfológico (a 1/4) para quitar las marcas del fondo: 6,8 mm
  const ARUCO_MM = 9.0;           // lado de las marcas ArUco
  // marcas de sincronismo a los lados de las 20 filas de respuestas (centro, mm): iguales en todas las plantillas
  const TIMING_MM = [];
  for (const x of [11.5, 199.5]) for (let r = 0; r < 20; r++) TIMING_MM.push([x, 142.2 + 6.7 * r]);
  const ALIGN_R = 40;             // búsqueda del ajuste fino de cada fila de burbujas: ±4 mm
  const OUTSIDE_INK = 0.30;       // tinta alrededor de una burbuja vacía (rodeada, ✓...): dudosa
  const MODELS = 'ABCD';
  const REVIEW_SCALE = 0.4;       // tamaño de la imagen de revisión

  function createReader(cv, layoutList, opts) {
    opts = opts || {};
    // plantillas por versión de hoja: v1.1 (QR abajo, banda «RESPUESTAS») y v1.2 (código de barras en la cabecera)
    const layouts = {}, layouts12 = {};
    for (const L of layoutList) (L.template === 'OMR1.2' ? layouts12 : layouts)[L.options.length] = L;
    if (!Object.keys(layouts).length) Object.assign(layouts, layouts12);
    const base = Object.values(layouts)[0];
    const W = Math.round(base.page_mm[0] * PPM), H = Math.round(base.page_mm[1] * PPM);
    const params = new cv.aruco_DetectorParameters();
    params.cornerRefinementMethod = cv.CORNER_REFINE_SUBPIX;
    const detector = new cv.aruco_ArucoDetector(cv.getPredefinedDictionary(cv.DICT_4X4_50), params,
      new cv.aruco_RefineParameters(10, 3, true));
    const qrDet = new cv.QRCodeDetector();

    // ---------------------------------------------------------- ArUco
    // las 4 esquinas (orden ArUco) de la marca k en la hoja, en mm; la esquina k es la exterior
    function markerMM(k) {
      const [ox, oy] = base.aruco[k];
      const x0 = (k === '1' || k === '2') ? ox - ARUCO_MM : ox, y0 = (k === '2' || k === '3') ? oy - ARUCO_MM : oy;
      return [[x0, y0], [x0 + ARUCO_MM, y0], [x0 + ARUCO_MM, y0 + ARUCO_MM], [x0, y0 + ARUCO_MM]];
    }

    // {id: 4 esquinas en píxeles}. Si falta alguna, se reintenta a menor tamaño (fotos movidas)
    function detectCorners(gray, once) {
      const found = {};
      for (const side of (once ? [3500] : [3500, 1600])) {
        const scale = Math.min(1, side / Math.max(gray.rows, gray.cols));
        let src = gray, small = null;
        if (scale < 1) {
          small = new cv.Mat();
          cv.resize(gray, small, new cv.Size(Math.round(gray.cols * scale), Math.round(gray.rows * scale)), 0, 0, cv.INTER_AREA);
          src = small;
        }
        const corners = new cv.MatVector(), ids = new cv.Mat(), rej = new cv.MatVector();
        detector.detectMarkers(src, corners, ids, rej);
        for (let k = 0; k < ids.data32S.length; k++) {
          const id = String(ids.data32S[k]);
          if (!(id in base.aruco) || id in found) continue;
          const d = corners.get(k).data32F;
          found[id] = [0, 1, 2, 3].map(j => [d[2 * j] / scale, d[2 * j + 1] / scale]);
        }
        corners.delete(); ids.delete(); rej.delete();
        if (small) small.delete();
        if (Object.keys(found).length === 4 || Math.max(gray.rows, gray.cols) <= 1600) break;
      }
      return found;
    }

    // homografía (src y dst: [[x, y], ...]) como array 3×3, o null
    function homography(src, dst) {
      const n = src.length;
      const s = cv.matFromArray(n, 1, cv.CV_32FC2, src.flat()), d = cv.matFromArray(n, 1, cv.CV_32FC2, dst.flat());
      const M = cv.findHomography(s, d, 0);
      s.delete(); d.delete();
      if (M.empty()) { M.delete(); return null; }
      const h = Array.from(M.data64F); M.delete();
      return h;
    }
    function applyH(h, x, y) {
      const w = h[6] * x + h[7] * y + h[8];
      return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
    }
    function invH(m) {
      const [a, b, c, d, e, f, g, h, i] = m;
      const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
      const det = a * A + b * B + c * C;
      return [A, -(b * i - c * h), b * f - c * e, B, a * i - c * g, -(a * f - c * d), C, -(a * h - b * g), a * e - b * d].map(v => v / det);
    }
    // manchas negras pequeñas y alargadas: candidatas a marcas de sincronismo ([x, y, ancho, alto])
    function timingCandidates(gray) {
      const scale = Math.min(1, 1800 / Math.max(gray.cols, gray.rows));
      const small = new cv.Mat(), bw = new cv.Mat(), lab = new cv.Mat(), st = new cv.Mat(), cen = new cv.Mat();
      if (scale < 1) cv.resize(gray, small, new cv.Size(Math.round(gray.cols * scale), Math.round(gray.rows * scale)), 0, 0, cv.INTER_AREA);
      else gray.copyTo(small);
      cv.adaptiveThreshold(small, bw, 255, cv.ADAPTIVE_THRESH_MEAN_C, cv.THRESH_BINARY_INV, 51, 25);
      const n = cv.connectedComponentsWithStats(bw, lab, st, cen);
      const out = [];
      for (let i = 1; i < n; i++) {
        const ww = st.intAt(i, 2), hh = st.intAt(i, 3), a = st.intAt(i, 4);
        if (Math.max(ww, hh) >= 4 && Math.max(ww, hh) <= 80 && a >= 0.7 * ww * hh)
          out.push([cen.doubleAt(i, 0) / scale, cen.doubleAt(i, 1) / scale, ww / scale, hh / scale]);
      }
      [small, bw, lab, st, cen].forEach(m => m.delete());
      return out;
    }
    // hoja con 1 o 2 esquinas fuera de la foto: endereza con las marcas que se ven y las 40 marcas de sincronismo
    function rectifyTiming(gray, found, keys) {
      const src = [], dst = [];
      for (const k of keys) { found[k].forEach(p => src.push([p[0], p[1]])); markerMM(k).forEach(p => dst.push([p[0], p[1]])); }
      let h = homography(src, dst.map(p => [p[0] * PPM, p[1] * PPM]));
      if (!h) return null;
      const cands = timingCandidates(gray);
      if (!cands.length) return null;
      const centers = keys.map(k => { const m = markerMM(k); return [m.reduce((s, p) => s + p[0], 0) / 4, m.reduce((s, p) => s + p[1], 0) / 4]; });
      const near = TIMING_MM.map(([x, y]) => Math.min(...centers.map(c => Math.hypot(x - c[0], y - c[1]))));
      let ms = [], ds = [];
      for (const reach of [45, 75, 110, 150, 400, 400]) {
        const inv = invH(h);
        ms = []; ds = []; const used = new Set();
        TIMING_MM.forEach(([mx, my], j) => {
          if (near[j] > reach) return;
          const [px, py] = applyH(inv, mx * PPM, my * PPM), [qx, qy] = applyH(inv, mx * PPM, (my + 1) * PPM);
          const mm = Math.hypot(qx - px, qy - py);
          let bi = -1, bd = Infinity;
          cands.forEach((c, i) => { const dd = Math.hypot(c[0] - px, c[1] - py); if (dd < bd) { bd = dd; bi = i; } });
          const cw = cands[bi][2] / mm, ch = cands[bi][3] / mm;
          if (bd <= 2.6 * mm && !used.has(bi) && Math.max(cw, ch) >= 1.2 && Math.max(cw, ch) <= 4.5 && Math.min(cw, ch) >= 0.8 && Math.min(cw, ch) <= 3.2) {
            used.add(bi); ms.push([cands[bi][0], cands[bi][1]]); ds.push([mx, my]);
          }
        });
        if (ms.length >= 4) {
          h = homography(src.concat(ms), dst.concat(ds).map(p => [p[0] * PPM, p[1] * PPM]));
          if (!h) return null;
        }
      }
      // hacen falta marcas de los DOS lados: con un solo lado la hoja puede quedar girada sin que se note
      const left = ds.filter(d => d[0] < 105).length;
      return (left < 8 || ds.length - left < 8) ? null : h;
    }

    function rectify(gray) {
      const found = detectCorners(gray);
      const keys = Object.keys(found).sort();
      if (!keys.length) return { rect: null, warn: 'no se encuentran las marcas de las esquinas' };
      let h, warn = '';
      if (keys.length >= 3) {
        // homografía con las 4 esquinas de cada marca: con 3 marcas sigue corrigiendo la perspectiva
        const src = [], dst = [];
        for (const k of keys) { found[k].forEach(p => src.push([p[0], p[1]])); markerMM(k).forEach(p => dst.push([p[0] * PPM, p[1] * PPM])); }
        h = homography(src, dst);
        if (keys.length === 3) warn = 'falta una marca de esquina (leída con las otras tres)';
      } else {
        h = rectifyTiming(gray, found, keys);
        if (!h) return { rect: null, warn: `solo se ven ${keys.length} de las 4 marcas de las esquinas: saca la hoja entera en la foto` };
        warn = `faltan ${4 - keys.length} marcas de esquina (leída con las marcas de los lados): revisa la lectura`;
      }
      if (!h) return { rect: null, warn: 'no se puede enderezar la hoja' };
      const M = cv.matFromArray(3, 3, cv.CV_64F, h);
      const rect = new cv.Mat();
      cv.warpPerspective(gray, rect, M, new cv.Size(W, H), cv.INTER_AREA, cv.BORDER_CONSTANT, new cv.Scalar(255));
      M.delete();
      return { rect, warn, geom: { inv: invH(h), w: gray.cols, h: gray.rows } };
    }

    // ---------------------------------------------------------- tinta
    function darkMap(rect) {
      // 1 = tinta. El fondo (papel con sus sombras) se estima a 1/4 de tamaño con un cierre morfológico que
      // borra las burbujas rellenas: así una marca no oscurece su propio fondo y se leen lápiz y tinta clara
      const small = new cv.Mat(), cl = new cv.Mat(), bgS = new cv.Mat(), bg = new cv.Mat(), norm = new cv.Mat(), dark = new cv.Mat();
      cv.resize(rect, small, new cv.Size(Math.floor(W / 4), Math.floor(H / 4)), 0, 0, cv.INTER_AREA);
      const ker = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(BG_KERNEL, BG_KERNEL));
      cv.morphologyEx(small, cl, cv.MORPH_CLOSE, ker);
      cv.GaussianBlur(cl, bgS, new cv.Size(0, 0), 25 / 4, 25 / 4, cv.BORDER_REPLICATE);
      cv.resize(bgS, bg, new cv.Size(W, H), 0, 0, cv.INTER_LINEAR);
      cv.divide(rect, bg, norm, 255);
      cv.threshold(norm, dark, INK_LEVEL - 1, 1, cv.THRESH_BINARY_INV);
      const data = new Uint8Array(dark.data);
      small.delete(); cl.delete(); ker.delete(); bgS.delete(); bg.delete(); norm.delete(); dark.delete();
      return data;
    }

    // ---------------------------------------------------------- ajuste fino (hoja curvada o arrugada)
    const COS = [], SIN = [];
    for (let k = 0; k < 24; k++) { const t = k * (2 * Math.PI / 24); COS.push(Math.cos(t)); SIN.push(Math.sin(t)); }

    function dilate3(dark) {
      const m = new cv.Mat(H, W, cv.CV_8UC1), d = new cv.Mat(), k = cv.Mat.ones(3, 3, cv.CV_8U);
      m.data.set(dark);
      cv.dilate(m, d, k);
      const dil = new Uint8Array(d.data);
      m.delete(); d.delete(); k.delete();
      return dil;
    }

    // puntos del contorno impreso de la burbuja y de un anillo exterior (a 1,4 mm), en píxeles enteros
    function ring(cx, cy, w, h) {
      const a = w / 2 * PPM, b = h / 2 * PPM, a2 = a + 1.4 * PPM, b2 = b + 1.4 * PPM;
      const r = { xs: [], ys: [], xo: [], yo: [] };
      for (let k = 0; k < 24; k++) {
        r.xs.push(Math.trunc(cx * PPM + a * COS[k])); r.ys.push(Math.trunc(cy * PPM + b * SIN[k]));
        r.xo.push(Math.trunc(cx * PPM + a2 * COS[k])); r.yo.push(Math.trunc(cy * PPM + b2 * SIN[k]));
      }
      return r;
    }

    // desplazamiento entero (px) que mejor encaja los contornos impresos. Cada burbuja puntúa por el PEOR de sus
    // 4 cuartos (tinta en el contorno − tinta en el anillo exterior): una línea o una zona negra no atraen el ajuste
    function bestOffset(dil, rings, x0, y0, R, noOuter) {
      x0 = x0 || 0; y0 = y0 || 0; R = R || ALIGN_R;
      const cl = (v, m) => Math.min(m - 1, Math.max(0, v));
      const score = (dx, dy) => {
        let tot = 0;
        for (const r of rings) {
          const q = [0, 0, 0, 0];
          for (let k = 0; k < 24; k++) {
            q[Math.floor(((k + 3) % 24) / 6)] += dil[cl(r.ys[k] + dy, H) * W + cl(r.xs[k] + dx, W)] -
              (noOuter ? 0 : dil[cl(r.yo[k] + dy, H) * W + cl(r.xo[k] + dx, W)]);
          }
          tot += Math.min(q[0], q[1], q[2], q[3]);
        }
        return tot;
      };
      const s0 = score(x0, y0);
      let best = null, bx = x0, by = y0, bs = s0;
      const grid = [];
      for (let dy = -R; dy <= R; dy += 4) for (let dx = -R; dx <= R; dx += 4) grid.push([x0 + dx, y0 + dy]);
      for (const pass of [0, 1]) {
        let cand = grid;
        if (pass === 1) { cand = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) cand.push([bx + dx, by + dy]); }
        for (const [dx, dy] of cand) {
          const sc = score(dx, dy), v = sc * 10000 - ((dx - x0) ** 2 + (dy - y0) ** 2);
          if (best === null || v > best) { best = v; bx = dx; by = dy; bs = sc; }
        }
      }
      // solo se mueve si encaja claramente mejor (en fotos borrosas o pequeñas apenas se ve el contorno)
      if (bs - s0 < rings.length) return [x0, y0];
      return [bx, by];
    }

    // ajuste fino por fila de respuestas (suavizado con las filas vecinas) y por bloque de NIA/código
    function offsets(dark, L) {
      const dil = dilate3(dark);
      const [bw, bh] = L.bubble_size, o0 = L.options[0];
      const cols = new Map();
      const qsAll = Object.keys(L.answers).map(Number).sort((a, b) => a - b);
      for (const q of qsAll) {
        const x = L.answers[String(q)][o0][0];
        if (!cols.has(x)) cols.set(x, []);
        cols.get(x).push(q);
      }
      const raw = {}, off = {};
      for (const qs of cols.values()) {          // de arriba abajo, partiendo del ajuste de la fila anterior
        let prev = [0, 0];
        qs.forEach((q, i) => {
          const rings = Object.values(L.answers[String(q)]).map(p => ring(p[0], p[1], bw, bh));
          raw[q] = prev = bestOffset(dil, rings, prev[0], prev[1], i === 0 ? ALIGN_R : Math.floor(ALIGN_R / 2));
        });
      }
      for (const qs of cols.values()) {
        qs.forEach((q, i) => {
          const win = qs.slice(Math.max(0, i - 2), i + 3);
          const dxs = win.map(k => raw[k][0]).sort((a, b) => a - b), dys = win.map(k => raw[k][1]).sort((a, b) => a - b);
          const m = Math.floor((win.length - 1) / 2);
          off[q] = [dxs[m], dys[m]];
        });
      }
      for (const [key, fld] of Object.entries(L.fields)) {
        const [gw, gh] = fld.size;
        const rings = [];
        for (const col of fld.digits) for (const p of col) rings.push(ring(p[0], p[1], gw, gh));
        off[key] = bestOffset(dil, rings, 0, 0, Math.floor(ALIGN_R / 2), true);   // rejilla apretada: sin anillo exterior
      }
      // el MODELO está en una caja estrecha (sus bordes engañarían al ajuste): usa el de la fila más cercana
      const [mx, my] = L.model[o0];
      let near = null, nd = Infinity;
      for (const q of qsAll) {
        const [ax, ay] = L.answers[String(q)][o0], d = (ax - mx) ** 2 + (ay - my) ** 2;
        if (d < nd) { nd = d; near = q; }
      }
      off.modelo = off[near];
      return off;
    }

    // tinta en un anillo alrededor de la burbuja (marca rodeada, ✓ o X fuera de sitio)
    function outside(dark, cx, cy, w, h) {
      const x = cx * PPM, y = cy * PPM;
      const a0 = (w / 2 + 0.5) * PPM, b0 = (h / 2 + 0.5) * PPM, a1 = (w / 2 + 1.4) * PPM, b1 = (h / 2 + 1.4) * PPM;
      const x0 = Math.trunc(x - a1), x1 = Math.trunc(x + a1) + 1, y0 = Math.trunc(y - b1), y1 = Math.trunc(y + b1) + 1;
      if (x0 < 0 || y0 < 0 || x1 > W || y1 > H) return 0;
      let on = 0, n = 0;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        const r0 = ((xx - x) / a0) ** 2 + ((yy - y) / b0) ** 2, r1 = ((xx - x) / a1) ** 2 + ((yy - y) / b1) ** 2;
        if (r0 > 1 && r1 <= 1) { n++; on += dark[yy * W + xx]; }
      }
      return n ? on / n : 0;
    }

    function fill(dark, cx, cy, w, h, shrink) {
      shrink = shrink || 0.78;
      const x = cx * PPM, y = cy * PPM, a = w / 2 * PPM * shrink, b = h / 2 * PPM * shrink;
      let on = 0, n = 0;
      const y0 = Math.max(0, Math.floor(y - b - 2)), y1 = Math.min(H, Math.ceil(y + b + 3));
      const x0 = Math.max(0, Math.floor(x - a - 2)), x1 = Math.min(W, Math.ceil(x + a + 3));
      for (let yy = y0; yy < y1; yy++) {
        const dy = (yy - y) / b, row = yy * W;
        for (let xx = x0; xx < x1; xx++) {
          const dx = (xx - x) / a;
          if (dx * dx + dy * dy <= 1) { n++; on += dark[row + xx]; }
        }
      }
      return n ? on / n : 0;
    }

    function patchMean(dark, px, py, r) {
      let on = 0, n = 0;
      for (let yy = Math.max(0, Math.floor(py - r)); yy < Math.min(H, Math.floor(py + r)); yy++)
        for (let xx = Math.max(0, Math.floor(px - r)); xx < Math.min(W, Math.floor(px + r)); xx++) { n++; on += dark[yy * W + xx]; }
      return n ? on / n : 0;
    }

    function crossed(dark, cx, cy, w, h) {
      const r = 0.55 * PPM;
      const hit = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) =>
        patchMean(dark, (cx + sx * (w / 2 + 0.35)) * PPM, (cy + sy * (h / 2 + 0.35)) * PPM, r) > CROSS_CORNER);
      if ((hit[0] && hit[2]) || (hit[1] && hit[3])) return true;
      // X dibujada cruzando la burbuja (no de esquina a esquina): sus trazos salen por dos sectores diagonales
      // opuestos de un anillo exterior, y no por los lados (eso sería un relleno que se sale)
      const sector = (deg, half) => {
        let on = 0, n = 0;
        for (let t = deg - half; t <= deg + half; t += 5) {
          const ct = Math.cos(t * Math.PI / 180), st = Math.sin(t * Math.PI / 180);
          for (const d of [0.5, 0.85, 1.2, 1.55, 1.9]) {
            const px = Math.floor((cx + (w / 2 + d) * ct) * PPM + 0.5), py = Math.floor((cy + (h / 2 + d) * st) * PPM + 0.5);
            if (px >= 0 && px < W && py >= 0 && py < H) { n++; on += dark[py * W + px]; }
          }
        }
        return n ? on / n : 0;
      };
      const [d1, d2, d3, d4] = [225, 315, 45, 135].map(t => sector(t, 20));
      const side = Math.max(...[0, 90, 180, 270].map(t => sector(t, 10)));
      for (const [u, v] of [[d1, d3], [d2, d4]])          // trazos finos de bolígrafo: basta ~1/10 del sector
        if (Math.min(u, v) >= 0.1 && Math.min(u, v) > side + 0.02 && (u + v) / 2 >= 0.18) return true;
      return false;
    }

    // ---------------------------------------------------------- QR
    function parseQR(txt) {
      if (!txt || !txt.startsWith('OMR')) return null;
      const parts = txt.split('-');
      const no = parseInt(parts[parts.length - 1], 10);
      if (isNaN(no)) return null;
      return { hoja: no, nopts: parts.length === 3 ? parseInt(parts[1], 10) : null };
    }

    function readQR(rect) {
      const [x, y, w, h] = base.qr, m = 3;     // margen (mm): el QR puede quedar algo desplazado si la hoja se curva
      const crop = cropGray(rect, (x - m) * PPM, (y - m) * PPM, (w + 2 * m) * PPM, (h + 2 * m) * PPM);
      const tries = [crop];
      const otsu = new cv.Mat(); cv.threshold(crop, otsu, 0, 255, cv.THRESH_BINARY + cv.THRESH_OTSU); tries.push(otsu);
      const big = new cv.Mat(); cv.resize(crop, big, new cv.Size(0, 0), 2, 2, cv.INTER_CUBIC); tries.push(big);
      let res = null;
      for (const im of tries) {
        try {
          const pts = new cv.Mat();
          res = parseQR(qrDet.detectAndDecode(im, pts));
          pts.delete();
        } catch (e) { res = null; }
        if (res) break;
      }
      if (!res && opts.jsQR) {                                    // respaldo: jsQR
        for (const im of [crop, otsu]) {
          const rgba = new cv.Mat(); cv.cvtColor(im, rgba, cv.COLOR_GRAY2RGBA);
          const out = opts.jsQR(new Uint8ClampedArray(rgba.data), rgba.cols, rgba.rows);
          rgba.delete();
          res = out && parseQR(out.data);
          if (res) break;
        }
      }
      // ¿hay un QR impreso aunque no se lea? (las hojas sin numerar tienen la zona en blanco)
      const paper = medianSample(rect);
      let darkN = 0;
      const zd = cropGray(rect, 99 * PPM, 276 * PPM, 12 * PPM, 12 * PPM);
      for (let i = 0; i < zd.data.length; i++) if (zd.data[i] < 0.6 * paper) darkN++;
      const hasQR = darkN / zd.data.length > 0.15;
      zd.delete(); crop.delete(); otsu.delete(); big.delete();
      return { qr: res, hasQR };
    }

    // recorte manual de una imagen de 1 canal (roi().clone() no es fiable en algunas compilaciones de OpenCV.js)
    function cropGray(mat, x, y, w, h) {
      x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y));
      w = Math.min(mat.cols - x, Math.round(w)); h = Math.min(mat.rows - y, Math.round(h));
      const out = new cv.Mat(h, w, cv.CV_8UC1), src = mat.data, dst = out.data, step = mat.cols;
      for (let r = 0; r < h; r++) dst.set(src.subarray((y + r) * step + x, (y + r) * step + x + w), r * w);
      return out;
    }

    // nº de hoja en bloques gruesos (hojas v1.5): se lee aunque el QR salga borroso o esté tapado
    function median(mat) {                       // como np.median del lector de escritorio
      const h = new Uint32Array(256), d = mat.data;
      for (let i = 0; i < d.length; i++) h[d[i]]++;
      const n = d.length; let acc = 0, lo = -1, hi = -1;
      for (let v = 0; v < 256; v++) {
        acc += h[v];
        if (lo < 0 && acc > Math.floor((n - 1) / 2)) lo = v;
        if (hi < 0 && acc > Math.floor(n / 2)) { hi = v; break; }
      }
      return n % 2 ? hi : (lo + hi) / 2;
    }
    function inkFrac(rect, x1, y1, x2, y2, thr) {
      let on = 0, n = 0; const d = rect.data, cols = rect.cols;
      for (let y = Math.max(0, y1); y < Math.min(rect.rows, y2); y++)
        for (let x = Math.max(0, x1); x < Math.min(cols, x2); x++) { n++; if (d[y * cols + x] < thr) on++; }
      return n ? on / n : 0;
    }
    // hoja v1.2: donde la v1.1 tiene la banda negra «RESPUESTAS» (junto a la NOTA) ahora está el MODELO, en blanco
    function isV12(rect, paper) {
      if (!Object.keys(layouts12).length) return false;
      return inkFrac(rect, Math.trunc(150 * PPM), Math.trunc(131.5 * PPM), Math.trunc(158 * PPM), Math.trunc(135.5 * PPM), 0.5 * paper) < 0.5;
    }
    // tinta en la franja del código de la cabecera (v1.2): hay código impreso aunque no se pueda leer
    function codeInk(rect, nc, paper) {
      const x1 = nc.x0 + (nc.n - 1) * nc.pitch + nc.w;
      return inkFrac(rect, Math.trunc(nc.x0 * PPM), Math.trunc((nc.y - nc.h / 2 + 1) * PPM), Math.trunc(x1 * PPM), Math.trunc((nc.y + nc.h / 2 - 1) * PPM), 0.6 * paper) > 0.12;
    }

    function readNumCode(rect, ncArg) {
      const nc = ncArg || base.num_code || NUM_CODE;
      const thr = 0.6 * medianSample(rect), d = rect.data, cols = rect.cols, rows = rect.rows;
      const rnd = v => Math.floor(v + 0.5);
      for (const [dx, dy] of CODE_SHIFTS) {
        const bits = [];
        for (let i = 0; i < nc.n; i++) {
          const cx = nc.x0 + i * nc.pitch + nc.w / 2 + dx, cy = nc.y + dy;
          const x1 = rnd((cx - nc.w * 0.3) * PPM), x2 = rnd((cx + nc.w * 0.3) * PPM);
          const y1 = rnd((cy - nc.h * 0.3) * PPM), y2 = rnd((cy + nc.h * 0.3) * PPM);
          if (x1 < 0 || y1 < 0 || x2 > cols || y2 > rows) break;
          let dark = 0;
          for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) if (d[y * cols + x] < thr) dark++;
          const f = dark / ((x2 - x1) * (y2 - y1));
          if (f > 0.6) bits.push(1); else if (f < 0.25) bits.push(0); else break;
        }
        if (bits.length !== nc.n || bits[0] !== 1 || bits[nc.n - 1] !== 1) continue;
        const data = bits.slice(1, -5), chk = bits.slice(-5, -1);          // nº en binario y CRC-4
        const num = parseInt(data.join(''), 2);
        if (num && crc4(data) === parseInt(chk.join(''), 2)) return num;
      }
      return null;
    }

    function medianSample(mat) {
      const hist = new Uint32Array(256), d = mat.data;
      let n = 0;
      for (let i = 0; i < d.length; i += 7) { hist[d[i]]++; n++; }
      let acc = 0;
      for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= n / 2) return v; }
      return 255;
    }

    function chooseLayout(dark) {
      const ns = Object.keys(layouts).map(Number);
      if (ns.length === 1) return ns[0];
      // dilatar 3x3
      const dil = new Uint8Array(dark.length);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (dark[i] || dark[i - 1] || dark[i + 1] || dark[i - W] || dark[i + W] ||
            dark[i - W - 1] || dark[i - W + 1] || dark[i + W - 1] || dark[i + W + 1]) dil[i] = 1;
      }
      let best = ns[0], bestScore = -1;
      for (const n of ns) {
        const L = layouts[n], [bw, bh] = L.bubble_size, a = bw / 2 * PPM, b = bh / 2 * PPM;
        let sum = 0, cnt = 0;
        for (let q = 1; q <= 80; q += 3) {
          for (const [cx, cy] of Object.values(L.answers[String(q)])) {
            let v = 0;
            for (let k = 0; k < 24; k++) {
              const t = 2 * Math.PI * k / 24;
              const xs = Math.min(W - 1, Math.max(0, Math.trunc(cx * PPM + a * Math.cos(t))));
              const ys = Math.min(H - 1, Math.max(0, Math.trunc(cy * PPM + b * Math.sin(t))));
              v += dil[ys * W + xs];
            }
            sum += v / 24; cnt++;
          }
        }
        const score = sum / cnt;
        if (score > bestScore) { best = n; bestScore = score; }
      }
      return best;
    }

    // ---------------------------------------------------------- lectura completa
    function read(gray) {
      const t0 = Date.now();
      const { rect, warn, geom } = rectify(gray);
      if (!rect) return { error: warn };
      const dark = darkMap(rect);
      const res = { error: '', avisos: warn ? [warn] : [] };
      if (bwScan(rect.data, rect.cols, rect.rows)) res.avisos.push('escaneo en blanco y negro: las marcas flojas pueden perderse (escanea en gris)');
      const paper = median(rect);
      const v12 = isV12(rect, paper);
      const nc12 = v12 ? Object.values(layouts12)[0].num_code : null;
      const { qr, hasQR } = v12 ? { qr: null, hasQR: false } : readQR(rect);      // la v1.2 no lleva QR
      res.hoja = qr ? qr.hoja : null;
      const codeN = v12 ? readNumCode(rect, nc12) : readNumCode(rect);
      res.plantilla = v12 ? '1.2' : '1.1';
      if (res.hoja == null && codeN) res.hoja = codeN;
      else if (res.hoja && codeN && codeN !== res.hoja) res.avisos.push(`el QR dice hoja ${res.hoja} y el código de bloques ${codeN}: comprueba el nº`);
      res.tiene_qr = v12 ? (!!codeN || codeInk(rect, nc12, paper)) : (hasQR || !!codeN);
      if (res.tiene_qr && res.hoja == null) res.avisos.push(v12 ? 'código de barras no leído' : 'QR no leído');
      const nopts = (qr && qr.nopts in layouts) ? qr.nopts : chooseLayout(dark);
      const L = (v12 && layouts12[nopts]) ? layouts12[nopts] : layouts[nopts];
      res.opciones = nopts;

      const off = offsets(dark, L);
      res.desp = {};
      for (const [k, v] of Object.entries(off)) res.desp[k] = [v[0] / PPM, v[1] / PPM];      // mm
      const big = Object.entries(off).filter(([k, v]) => /^\d+$/.test(k) && Math.max(Math.abs(v[0]), Math.abs(v[1])) >= ALIGN_R - 2);
      if (big.length >= 3) res.avisos.push('hoja muy curvada o deformada: revisa la lectura');
      const at = (p, k) => [p[0] + off[k][0] / PPM, p[1] + off[k][1] / PPM];

      const [mw, mh] = L.model_size;
      const marked = Object.entries(L.model).filter(([, p]) => { const c = at(p, 'modelo'); return fill(dark, c[0], c[1], mw, mh) >= FILL_ON; }).map(([m]) => m);
      res.modelo = marked.length === 1 ? marked[0] : (marked.length ? '?' : '');
      if (marked.length > 1) res.avisos.push('varios modelos marcados');

      for (const [key, fld] of Object.entries(L.fields)) {
        const [gw, gh] = fld.size;
        let digits = '';
        for (const col of fld.digits) {
          const on = [];
          col.forEach((p, i) => { const c = at(p, key); if (fill(dark, c[0], c[1], gw, gh) >= FILL_ON) on.push(i); });
          digits += on.length === 1 ? String(on[0]) : (on.length ? '?' : '_');
        }
        res[key] = /^_+$/.test(digits) ? '' : digits;
        if (digits.includes('?')) res.avisos.push(`${key.toUpperCase()}: columna con varias marcas`);
        else if (key === 'nia' && res[key] && digits.includes('_')) res.avisos.push('NIA: faltan cifras');
      }

      const [bw, bh] = L.bubble_size;
      res.respuestas = {}; res.marcas = {}; res.dudas = {};
      for (const [q, optsQ] of Object.entries(L.answers)) {
        const chosen = [], doubt = [], cross = [];
        for (const [letter, p0] of Object.entries(optsQ)) {
          const p = at(p0, q);
          const f = fill(dark, p[0], p[1], bw, bh);
          if (f >= FILL_ON) (crossed(dark, p[0], p[1], bw, bh) ? cross : chosen).push(letter);
          else if (f >= FILL_DOUBT || outside(dark, p[0], p[1], bw, bh) >= OUTSIDE_INK) doubt.push(letter);
        }
        const qi = +q;
        res.respuestas[qi] = chosen.join('');
        res.marcas[qi] = [chosen, cross, doubt];
        const note = [];
        if (cross.length) note.push('tachada ' + cross.join(''));
        if (doubt.length) note.push('marca dudosa ' + doubt.join(''));
        if (note.length) res.dudas[qi] = note.join(', ');
      }
      // preguntas con alguna burbuja fuera de la foto (o a menos de 1 mm del borde): se leerían en blanco
      const fuera = [];
      for (const [q, optsQ] of Object.entries(L.answers)) {
        const o = off[q] || [0, 0];
        const mx = (bw / 2 + 1) * PPM, my = (bh / 2 + 1) * PPM;        // la burbuja entera y 1 mm alrededor
        const bad = Object.values(optsQ).some(([x, y]) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].some(([sx, sy]) => {
          const [ix, iy] = applyH(geom.inv, x * PPM + o[0] + sx * mx, y * PPM + o[1] + sy * my);
          return ix < 2 || iy < 2 || ix > geom.w - 3 || iy > geom.h - 3;
        }));
        if (bad) fuera.push(+q);
      }
      fuera.sort((a, b) => a - b);
      if (fuera.length) {
        res.fuera = fuera;
        const parts = []; let i = 0;
        while (i < fuera.length) { let j = i; while (j + 1 < fuera.length && fuera[j + 1] === fuera[j] + 1) j++; parts.push(i === j ? String(fuera[i]) : `${fuera[i]}-${fuera[j]}`); i = j + 1; }
        res.avisos.push(`preguntas ${parts.join(', ')} fuera de la foto: no se han podido leer`);
      }

      // imagen reducida para revisión, con los datos personales tapados
      const small = new cv.Mat();
      cv.resize(rect, small, new cv.Size(Math.round(W * REVIEW_SCALE), Math.round(H * REVIEW_SCALE)), 0, 0, cv.INTER_AREA);
      const [ax, ay, aw, ah] = L.anon_rect;
      cv.rectangle(small, new cv.Point(Math.round(ax * PPM * REVIEW_SCALE), Math.round(ay * PPM * REVIEW_SCALE)),
        new cv.Point(Math.round((ax + aw) * PPM * REVIEW_SCALE), Math.round((ay + ah) * PPM * REVIEW_SCALE)),
        new cv.Scalar(205), -1);
      res.revision = { w: small.cols, h: small.rows, data: new Uint8Array(small.data), scale: PPM * REVIEW_SCALE };
      small.delete(); rect.delete();
      res.ms = Date.now() - t0;
      return res;
    }

    function quickMarkers(gray) {               // para el modo escáner: ¿se ven las 4 esquinas?
      const f = detectCorners(gray, true);
      return Object.keys(f).length;
    }

    return { read, quickMarkers, layouts, W, H, PPM };
  }

  // ------------------------------------------------------------ corrección
  const PENALTIES = [
    ['0', 0, 'No resta'], ['1', 1, '1 fallo resta 1 acierto'], ['1/2', 1 / 2, '1 fallo resta medio acierto'],
    ['1/3', 1 / 3, '1 fallo resta un tercio'], ['1/4', 1 / 4, '1 fallo resta un cuarto'],
  ];

  function parsePenalty(text) {
    // se acepta con o sin signo: «0,25» y «-0,25» significan lo mismo (cada fallo resta 0,25 aciertos)
    const t = String(text == null ? '' : text).trim().toLowerCase().replace(',', '.').replace(/^[-−–]\s*/, '');
    const words = { '': 0, 'nada': 0, 'no': 0, '0': 0, 'una': 1, 'uno': 1, 'media': 0.5, 'medio': 0.5,
      'un tercio': 1 / 3, 'tercio': 1 / 3, 'un cuarto': 0.25, 'cuarto': 0.25 };
    if (t in words) return words[t];
    let v;
    if (t.includes('/')) { const [a, b] = t.split('/'); v = parseFloat(a) / parseFloat(b); }
    else v = parseFloat(t);
    if (!isFinite(v) || v < 0) throw new Error('Penalización no válida: ' + text);
    return v;
  }

  function penaltyLabel(p) {
    for (const [code, v, label] of PENALTIES) if (Math.abs(p - v) < 1e-9) return `${label} (${code})`;
    return 'cada fallo resta ' + Math.round(p * 10000) / 10000;
  }

  /* Opciones de nota. penalty puede ser un número (lo que resta cada fallo) o
     {penalty, sobre (nota máxima, 10), paso (redondeo: 0.01, 0.1, 0.25, 0.5, 1), varias ('exactas' | 'cualquiera')} */
  function gradeOpts(p) {
    const o = (p && typeof p === 'object') ? p : { penalty: +p || 0 };
    return { penalty: +o.penalty || 0, sobre: +o.sobre > 0 ? +o.sobre : 10, paso: +o.paso > 0 ? +o.paso : 0.01,
      varias: ['cualquiera', 'proporcional', 'neutra'].includes(o.varias) ? o.varias : 'exactas' };
  }
  function roundStep(x, paso) {
    if (Math.abs(paso - 0.01) < 1e-9) return Math.round(x * 100) / 100;
    return Math.round(Math.floor(x / paso + 0.5 + 1e-9) * paso * 100) / 100;
  }
  function grade(answers, key, penalty) {
    const o = gradeOpts(penalty);
    let ok = 0, bad = 0, blank = 0;
    const detail = {};
    for (const [q, k] of Object.entries(key)) {
      const a = answers[q] || '';
      const good = a.length === k.length && [...a].every(c => k.includes(c));
      // solo parte de las correctas (y ninguna incorrecta)
      const part = k.length > 1 && a.length < k.length && [...a].every(c => k.includes(c));
      if (!a) { blank++; detail[q] = 'blank'; }
      else if (good) { ok++; detail[q] = 'ok'; }
      else if (part && o.varias !== 'exactas') {
        if (o.varias === 'cualquiera') { ok++; detail[q] = 'ok'; }
        else { ok += o.varias === 'proporcional' ? a.length / k.length : 0; detail[q] = 'part'; }
      }
      else { bad++; detail[q] = 'bad'; }
    }
    const n = Object.keys(key).length;
    const score = n ? roundStep(Math.max(0, (ok - o.penalty * bad) / n * o.sobre), o.paso) : 0;
    return { ok: Number.isInteger(ok) ? ok : Math.round(ok * 100) / 100, bad, blank, score, detail };
  }

  /* keys: lista de {modelo, clave, etiqueta}. Devuelve {U: clave} o {A: clave, ...}; lanza Error si no cuadra. */
  function buildKeys(keyList) {
    const good = keyList.filter(k => k.clave && Object.keys(k.clave).length);
    if (!good.length) throw new Error('No hay ninguna clave válida');
    if (good.length === 1) {
      const one = { U: good[0].clave };   // modelo marcado en la única clave (no enumerable: no sale en el Excel)
      Object.defineProperty(one, 'modeloUnico', { value: MODELS.includes(good[0].modelo) && good[0].modelo ? good[0].modelo : '' });
      return one;
    }
    const keys = {};
    for (const k of good) {
      if (!MODELS.includes(k.modelo) || !k.modelo) throw new Error(`La clave «${k.etiqueta}» no tiene marcado el MODELO (A, B, C o D)`);
      if (keys[k.modelo]) throw new Error(`Hay dos claves del modelo ${k.modelo}`);
      keys[k.modelo] = k.clave;
    }
    return keys;
  }

  function gradeSheet(res, keys, penalty) {
    const row = { hoja: res.hoja, modelo: res.modelo, nia: res.nia, codigo: res.codigo, aciertos: null, fallos: null,
      blanco: null, nota: null, revisar: [...(res.avisos || [])], detalle: {}, clave: null };
    const key = keys.U || keys[res.modelo];
    if (!key) row.revisar.push(['', '?'].includes(res.modelo) ? 'modelo sin marcar' : `no hay clave del modelo ${res.modelo}`);
    else {
      const g = grade(res.respuestas, key, penalty);
      Object.assign(row, { aciertos: g.ok, fallos: g.bad, blanco: g.blank, nota: g.score, detalle: g.detail, clave: key });
      const mu = keys.U && keys.modeloUnico;
      if (mu && MODELS.includes(res.modelo) && res.modelo && res.modelo !== mu) row.revisar.push(`modelo ${res.modelo}, pero solo hay clave del modelo ${mu}`);
      if (g.ok + g.bad === 0) { row.enBlanco = true; row.revisar.push('hoja en blanco (¿no presentado?)'); }
      if (keys.U && !mu && keys.variosModelos && MODELS.includes(res.modelo) && res.modelo)
        row.revisar.push(`hay hojas de los modelos ${keys.variosModelos}, pero una sola clave sin modelo: ¿falta alguna clave?`);
      const multi = Object.keys(key).filter(q => key[q].length === 1 && (res.respuestas[q] || '').length > 1);
      if (multi.length) row.revisar.push('varias marcas en ' + multi.join(', '));
    }
    const d = Object.keys(res.dudas || {});
    if (d.length) row.revisar.push('ver preguntas ' + d.sort((a, b) => a - b).join(', '));
    return row;
  }

  /* Excel: avisa si la única clave no tiene modelo y los exámenes son de varios modelos (lo marca en keys) */
  function markModels(keys, sheets) {
    if (!keys || !keys.U) return keys;
    const ms = [...new Set(sheets.map(r => r.modelo).filter(m => m && m !== '?' && MODELS.includes(m)))].sort();
    Object.defineProperty(keys, 'variosModelos', { value: ms.length > 1 ? ms.join(' y ') : '', configurable: true });
    return keys;
  }
  const NUM_CODE = { x0: 23.5, y: 281.5, pitch: 4.3, w: 3.4, h: 6.0, n: 16 };
  const CODE_SHIFTS = [];
  for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) CODE_SHIFTS.push([a / 2, b / 2]);
  CODE_SHIFTS.sort((p, q) => (Math.abs(p[0]) + Math.abs(p[1])) - (Math.abs(q[0]) + Math.abs(q[1])) || p[0] - q[0] || p[1] - q[1]);
  function crc4(bits) {
    let crc = 0;
    for (const b of bits) { const fb = ((crc >> 3) & 1) ^ b; crc = ((crc << 1) & 0xF) ^ (fb ? 0x3 : 0); }
    return crc;
  }
  /* B/N: un escaneo en blanco y negro casi no tiene grises (las marcas flojas se pierden) */
  function bwScan(data, w, h) {
    let dark = 0, mid = 0, n = 0;
    for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) {
      const v = data[y * w + x]; n++;
      if (v < 100) dark++; else if (v < 200) mid++;
    }
    return dark / n < 0.2 && mid < 0.3 * dark;
  }
  return { createReader, PENALTIES, parsePenalty, penaltyLabel, grade, gradeOpts, buildKeys, gradeSheet, markModels, bwScan, MODELS };
});
