/*
 * Núcleo OMR del Corrector Hoja de Burbujas (versión web 1.4).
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
  const MODELS = 'ABCD';
  const REVIEW_SCALE = 0.4;       // tamaño de la imagen de revisión

  function createReader(cv, layoutList, opts) {
    opts = opts || {};
    const layouts = {};
    for (const L of layoutList) layouts[L.options.length] = L;
    const base = layoutList[0];
    const W = Math.round(base.page_mm[0] * PPM), H = Math.round(base.page_mm[1] * PPM);
    const params = new cv.aruco_DetectorParameters();
    params.cornerRefinementMethod = cv.CORNER_REFINE_SUBPIX;
    const detector = new cv.aruco_ArucoDetector(cv.getPredefinedDictionary(cv.DICT_4X4_50), params,
      new cv.aruco_RefineParameters(10, 3, true));
    const qrDet = new cv.QRCodeDetector();

    // ---------------------------------------------------------- ArUco
    function detectCorners(gray) {
      const maxSide = Math.max(gray.rows, gray.cols);
      const scale = Math.min(1, 3500 / maxSide);
      let src = gray, small = null;
      if (scale < 1) {
        small = new cv.Mat();
        cv.resize(gray, small, new cv.Size(Math.round(gray.cols * scale), Math.round(gray.rows * scale)), 0, 0, cv.INTER_AREA);
        src = small;
      }
      const corners = new cv.MatVector(), ids = new cv.Mat(), rej = new cv.MatVector();
      detector.detectMarkers(src, corners, ids, rej);
      const found = {};
      for (let k = 0; k < ids.data32S.length; k++) {
        const id = ids.data32S[k];
        if (id < 0 || id > 3 || !(String(id) in base.aruco)) continue;
        const d = corners.get(k).data32F;
        found[id] = { x: d[2 * id] / scale, y: d[2 * id + 1] / scale,       // esquina exterior
          quad: [0, 1, 2, 3].map(j => [d[2 * j] / scale, d[2 * j + 1] / scale]) };
      }
      corners.delete(); ids.delete(); rej.delete();
      if (small) small.delete();
      return found;
    }

    function rectify(gray) {
      const found = detectCorners(gray);
      const keys = Object.keys(found);
      if (keys.length < 3) {
        return { rect: null, warn: keys.length ? `solo se ven ${keys.length} de las 4 marcas de las esquinas`
          : 'no se encuentran las marcas de las esquinas' };
      }
      const src = [], dst = [];
      for (const k of keys.slice(0, 4)) {
        src.push(found[k].x, found[k].y);
        dst.push(base.aruco[k][0] * PPM, base.aruco[k][1] * PPM);
      }
      const rect = new cv.Mat();
      const n = src.length / 2;
      const s = cv.matFromArray(n, 1, cv.CV_32FC2, src), d = cv.matFromArray(n, 1, cv.CV_32FC2, dst);
      if (n === 4) {
        const M = cv.getPerspectiveTransform(s, d);
        cv.warpPerspective(gray, rect, M, new cv.Size(W, H), cv.INTER_AREA, cv.BORDER_CONSTANT, new cv.Scalar(255));
        M.delete();
      } else {
        const M = cv.getAffineTransform(s, d);
        cv.warpAffine(gray, rect, M, new cv.Size(W, H), cv.INTER_AREA, cv.BORDER_CONSTANT, new cv.Scalar(255));
        M.delete();
      }
      s.delete(); d.delete();
      return { rect, warn: n === 4 ? '' : 'falta una marca de esquina (lectura aproximada)' };
    }

    // ---------------------------------------------------------- tinta
    function darkMap(rect) {
      // fondo = desenfoque grande (a 1/4 de tamaño, mucho más rápido), tinta = más oscuro que el fondo
      const small = new cv.Mat(), bgS = new cv.Mat(), bg = new cv.Mat(), norm = new cv.Mat(), dark = new cv.Mat();
      cv.resize(rect, small, new cv.Size(Math.round(W / 4), Math.round(H / 4)), 0, 0, cv.INTER_AREA);
      cv.GaussianBlur(small, bgS, new cv.Size(0, 0), 25 / 4, 25 / 4, cv.BORDER_REPLICATE);
      cv.resize(bgS, bg, new cv.Size(W, H), 0, 0, cv.INTER_LINEAR);
      cv.divide(rect, bg, norm, 255);
      cv.threshold(norm, dark, 149, 1, cv.THRESH_BINARY_INV);
      const data = new Uint8Array(dark.data);
      small.delete(); bgS.delete(); bg.delete(); norm.delete(); dark.delete();
      return data;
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
      return (hit[0] && hit[2]) || (hit[1] && hit[3]);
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
      const [x, y, w, h] = base.qr;
      const crop = cropGray(rect, x * PPM, y * PPM, w * PPM, h * PPM);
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
      const { rect, warn } = rectify(gray);
      if (!rect) return { error: warn };
      const dark = darkMap(rect);
      const res = { error: '', avisos: warn ? [warn] : [] };
      const { qr, hasQR } = readQR(rect);
      res.hoja = qr ? qr.hoja : null;
      res.tiene_qr = hasQR;
      if (hasQR && !qr) res.avisos.push('QR no leído');
      const nopts = (qr && qr.nopts in layouts) ? qr.nopts : chooseLayout(dark);
      const L = layouts[nopts];
      res.opciones = nopts;

      const [mw, mh] = L.model_size;
      const marked = Object.entries(L.model).filter(([, p]) => fill(dark, p[0], p[1], mw, mh) >= FILL_ON).map(([m]) => m);
      res.modelo = marked.length === 1 ? marked[0] : (marked.length ? '?' : '');
      if (marked.length > 1) res.avisos.push('varios modelos marcados');

      for (const [key, fld] of Object.entries(L.fields)) {
        const [gw, gh] = fld.size;
        let digits = '';
        for (const col of fld.digits) {
          const on = [];
          col.forEach((p, i) => { if (fill(dark, p[0], p[1], gw, gh) >= FILL_ON) on.push(i); });
          digits += on.length === 1 ? String(on[0]) : (on.length ? '?' : '_');
        }
        res[key] = /^_+$/.test(digits) ? '' : digits;
        if (digits.includes('?')) res.avisos.push(`${key.toUpperCase()}: columna con varias marcas`);
      }

      const [bw, bh] = L.bubble_size;
      res.respuestas = {}; res.marcas = {}; res.dudas = {};
      for (const [q, optsQ] of Object.entries(L.answers)) {
        const chosen = [], doubt = [], cross = [];
        for (const [letter, p] of Object.entries(optsQ)) {
          const f = fill(dark, p[0], p[1], bw, bh);
          if (f >= FILL_ON) (crossed(dark, p[0], p[1], bw, bh) ? cross : chosen).push(letter);
          else if (f >= FILL_DOUBT) doubt.push(letter);
        }
        const qi = +q;
        res.respuestas[qi] = chosen.join('');
        res.marcas[qi] = [chosen, cross, doubt];
        const note = [];
        if (cross.length) note.push('tachada ' + cross.join(''));
        if (doubt.length) note.push('marca dudosa ' + doubt.join(''));
        if (note.length) res.dudas[qi] = note.join(', ');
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
      const f = detectCorners(gray);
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

  function grade(answers, key, penalty) {
    let ok = 0, bad = 0, blank = 0;
    const detail = {};
    for (const [q, k] of Object.entries(key)) {
      const a = answers[q] || '';
      if (!a) { blank++; detail[q] = 'blank'; }
      else if (a.length === k.length && [...a].every(c => k.includes(c))) { ok++; detail[q] = 'ok'; }
      else { bad++; detail[q] = 'bad'; }
    }
    const n = Object.keys(key).length;
    const score = n ? Math.round(Math.max(0, (ok - penalty * bad) / n * 10) * 100) / 100 : 0;
    return { ok, bad, blank, score, detail };
  }

  /* keys: lista de {modelo, clave, etiqueta}. Devuelve {U: clave} o {A: clave, ...}; lanza Error si no cuadra. */
  function buildKeys(keyList) {
    const good = keyList.filter(k => k.clave && Object.keys(k.clave).length);
    if (!good.length) throw new Error('No hay ninguna clave válida');
    if (good.length === 1) return { U: good[0].clave };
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
      const multi = Object.keys(key).filter(q => key[q].length === 1 && (res.respuestas[q] || '').length > 1);
      if (multi.length) row.revisar.push('varias marcas en ' + multi.join(', '));
    }
    const d = Object.keys(res.dudas || {});
    if (d.length) row.revisar.push('ver preguntas ' + d.sort((a, b) => a - b).join(', '));
    return row;
  }

  return { createReader, PENALTIES, parsePenalty, penaltyLabel, grade, buildKeys, gradeSheet, MODELS };
});
