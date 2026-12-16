/* Corrector Hoja de Burbujas · versión web 1.4 (interfaz) */
'use strict';
const VERSION = '1.4';
const $ = s => document.querySelector(s);
const STORE = 'omr-sesion-v1';

// ------------------------------------------------------------------ estado
const S = { sheets: [], penalty: 0, penCode: '0', nextId: 1 };
const revImages = new Map();          // id -> {w,h,url(ObjectURL de la imagen de revisión)}
let layouts = {};                     // nº de opciones -> layout (para dibujar la revisión)

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ v: 1, sheets: S.sheets, penCode: S.penCode, penalty: S.penalty, nextId: S.nextId }));
  } catch (e) { /* almacenamiento lleno o no disponible: seguimos en memoria */ }
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (d && d.v === 1) Object.assign(S, { sheets: d.sheets || [], penCode: d.penCode || '0', penalty: d.penalty || 0, nextId: d.nextId || 1 });
  } catch (e) { /* sesión corrupta: empezamos de cero */ }
}

// ------------------------------------------------------------------ worker
const worker = new Worker('worker.js');
let workerReady = false;
const pending = new Map();
let msgId = 1;
worker.onmessage = e => {
  const m = e.data;
  if (m.type === 'ready') { workerReady = true; $('#loading').hidden = true; return; }
  if (m.type === 'fatal') { $('#loading').className = 'banner err'; $('#loading').textContent = 'No se ha podido cargar el lector: ' + m.error; return; }
  const p = pending.get(m.id);
  if (p) { pending.delete(m.id); p(m); }
};
function ask(type, payload, transfer) {
  return new Promise(resolve => {
    const id = msgId++;
    pending.set(id, resolve);
    worker.postMessage(Object.assign({ type, id }, payload), transfer || []);
  });
}

// ------------------------------------------------------------------ utilidades
function toast(msg, ms) {
  const t = $('#toast');
  t.textContent = msg; t.style.display = 'block';
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.display = 'none'; }, ms || 2600);
}
function busy(msg) { const b = $('#busy'); b.textContent = msg || ''; b.style.display = msg ? 'block' : 'none'; }
const fmt = n => n == null ? '—' : String(n.toFixed(2)).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function imageDataFromCanvas(c) { const ctx = c.getContext('2d', { willReadFrequently: true }); return ctx.getImageData(0, 0, c.width, c.height); }
function canvasFrom(src, w, h, maxSide) {
  const k = Math.min(1, (maxSide || 3200) / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

// ------------------------------------------------------------------ entrada de hojas
let queue = Promise.resolve(), queued = 0;
function enqueue(label, getCanvas) {
  queued++;
  busy(`Leyendo hojas… quedan ${queued}`);
  queue = queue.then(async () => {
    try {
      if (!workerReady) { busy('Preparando el lector…'); await new Promise(r => { const i = setInterval(() => { if (workerReady) { clearInterval(i); r(); } }, 200); }); }
      const c = await getCanvas();
      const img = imageDataFromCanvas(c);
      const m = await ask('read', { width: img.width, height: img.height, data: img.data.buffer }, [img.data.buffer]);
      addSheet(label, m.res);
    } catch (err) {
      addSheet(label, { error: 'no se ha podido abrir: ' + (err && err.message || err) });
    } finally {
      queued--;
      busy(queued ? `Leyendo hojas… quedan ${queued}` : '');
    }
  });
  return queue;
}

async function addFiles(files) {
  for (const f of files) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) await addPdf(f);
    else enqueue(f.name, async () => {
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
      const c = canvasFrom(bmp, bmp.width, bmp.height, 3200);
      bmp.close && bmp.close();
      return c;
    });
  }
}

let pdfjs = null;
async function addPdf(file) {
  busy('Abriendo PDF…');
  if (!pdfjs) {
    pdfjs = await import('./lib/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.mjs';
  }
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  for (let i = 1; i <= doc.numPages; i++) {
    const label = doc.numPages > 1 ? `${file.name} p${i}` : file.name;
    enqueue(label, async () => {
      const page = await doc.getPage(i);
      const vp0 = page.getViewport({ scale: 1 });
      const scale = 1654 / Math.min(vp0.width, vp0.height);       // ≈ 200 ppp en A4
      const vp = page.getViewport({ scale });
      const c = document.createElement('canvas');
      c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      return c;
    });
  }
}

function addSheet(label, res) {
  const id = S.nextId++;
  let role = res.error ? 'error' : (res.tiene_qr ? 'alumno' : 'clave');
  if (res.revision) {
    const { w, h, data, scale } = res.revision;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const im = ctx.createImageData(w, h);
    for (let i = 0, j = 0; i < data.length; i++, j += 4) { im.data[j] = im.data[j + 1] = im.data[j + 2] = data[i]; im.data[j + 3] = 255; }
    ctx.putImageData(im, 0, 0);
    c.toBlob(b => { if (b) revImages.set(id, { w, h, scale, url: URL.createObjectURL(b) }); }, 'image/jpeg', 0.8);
    delete res.revision;
  }
  // misma hoja fotografiada otra vez: se queda la última
  if (role === 'alumno' && res.hoja != null) {
    const prev = S.sheets.find(s => s.role === 'alumno' && s.res.hoja === res.hoja);
    if (prev) { removeSheet(prev.id, true); toast(`Hoja ${res.hoja} repetida: me quedo con la última lectura`); }
  }
  // la misma clave dos veces (o una clave nueva del mismo modelo): sustituye a la anterior
  if (role === 'clave') {
    const m = OMR.MODELS.includes(res.modelo) ? res.modelo : '';
    const prev = S.sheets.find(s => s.role === 'clave' && (s.model != null ? s.model : (OMR.MODELS.includes(s.res.modelo) ? s.res.modelo : '')) === m);
    if (prev) { removeSheet(prev.id, true); toast(m ? `Clave del modelo ${m} actualizada` : 'Clave actualizada'); }
  }
  S.sheets.push({ id, label, res, role, model: null });
  if (role === 'clave') toast(`Clave añadida${res.modelo && res.modelo !== '?' ? ' · modelo ' + res.modelo : ''}`);
  else if (role === 'error') toast(`${label}: ${res.error}`, 4000);
  save(); render();
  return { id, role };
}

function removeSheet(id, silent) {
  S.sheets = S.sheets.filter(s => s.id !== id);
  const r = revImages.get(id); if (r) { URL.revokeObjectURL(r.url); revImages.delete(id); }
  if (!silent) { save(); render(); }
}

// ------------------------------------------------------------------ corrección
function computeKeys() {
  const ks = S.sheets.filter(s => s.role === 'clave').map(s => ({
    etiqueta: s.label, modelo: s.model != null ? s.model : (OMR.MODELS.includes(s.res.modelo) ? s.res.modelo : ''),
    clave: Object.fromEntries(Object.entries(s.res.respuestas || {}).filter(([, a]) => a)),
  }));
  if (!ks.length) return { keys: null, err: '' };
  try { return { keys: OMR.buildKeys(ks), err: '' }; } catch (e) { return { keys: null, err: e.message }; }
}

function gradeAll() {
  const { keys, err } = computeKeys();
  const rows = S.sheets.filter(s => s.role === 'alumno').map(s => {
    const r = keys ? OMR.gradeSheet(s.res, keys, S.penalty)
      : { hoja: s.res.hoja, modelo: s.res.modelo, nia: s.res.nia, codigo: s.res.codigo, nota: null, aciertos: null, fallos: null, blanco: null, revisar: [...(s.res.avisos || [])], detalle: {}, clave: null };
    return Object.assign(r, { id: s.id, archivo: s.label, respuestas: s.res.respuestas, dudas: s.res.dudas || {} });
  });
  rows.sort((a, b) => (a.hoja == null) - (b.hoja == null) || (a.hoja || 0) - (b.hoja || 0) || a.id - b.id);
  return { keys, err, rows };
}

// ------------------------------------------------------------------ pintar
function render() {
  const { keys, err, rows } = gradeAll();
  // claves
  const kl = S.sheets.filter(s => s.role === 'clave');
  $('#keyCount').textContent = kl.length ? ` (${kl.length})` : '';
  $('#keys').innerHTML = kl.length ? kl.map(s => {
    const n = Object.values(s.res.respuestas || {}).filter(Boolean).length;
    const cur = s.model != null ? s.model : (OMR.MODELS.includes(s.res.modelo) ? s.res.modelo : '');
    const opts = ['', 'A', 'B', 'C', 'D'].map(m => `<option value="${m}" ${cur === m ? 'selected' : ''}>${m ? 'Modelo ' + m : 'Único / sin modelo'}</option>`).join('');
    return `<div class="row" data-id="${s.id}"><div class="num k">✓</div><div class="main"><div class="t">${n} preguntas</div><div class="s">${s.res.opciones} opciones · ${esc(s.label)}</div></div>
      <select data-model="${s.id}">${opts}</select></div>`;
  }).join('') : '<div class="empty">Aún no hay ninguna clave. Fotografía la hoja sin número con las respuestas correctas.</div>';
  $('#keyErr').hidden = !err; $('#keyErr').textContent = err ? '⚠ ' + err : '';
  // resultados
  $('#resCount').textContent = rows.length ? ` (${rows.length})` : '';
  $('#results').innerHTML = rows.length ? rows.map(r => {
    const cls = r.nota == null ? '' : (r.nota >= 5 ? 'apr' : 'sus');
    const sub = r.nota == null ? (keys ? 'sin clave para este modelo' : 'falta la clave')
      : `${r.aciertos} bien · ${r.fallos} mal · ${r.blanco} en blanco`;
    return `<div class="row" data-open="${r.id}"><div class="num">${r.hoja != null ? r.hoja : '?'}</div><div class="main">
      <div class="t">${r.modelo ? '<span class="badge">Modelo ' + esc(r.modelo) + '</span>' : ''}${r.nia ? '<span class="badge">NIA ' + esc(r.nia) + '</span>' : ''}</div>
      <div class="s">${sub}</div>${r.revisar.length ? `<div class="warn">⚠ ${esc(r.revisar.join('; '))}</div>` : ''}</div>
      <div class="nota ${cls}">${fmt(r.nota)}</div></div>`;
  }).join('') : '<div class="empty">Cuando añadas exámenes, aquí aparecerán las notas. Toca una hoja para revisarla.</div>';
  const errs = S.sheets.filter(s => s.role === 'error');
  $('#errors').innerHTML = errs.map(s => `<div class="row"><div class="num e">!</div><div class="main"><div class="t">No se ha podido leer</div><div class="s">${esc(s.label)}: ${esc(s.res.error)}</div></div><button class="ghost" data-del="${s.id}">Quitar</button></div>`).join('');
  // estadísticas
  const notas = rows.map(r => r.nota).filter(n => n != null);
  $('#stats').hidden = !notas.length;
  if (notas.length) {
    const media = notas.reduce((a, b) => a + b, 0) / notas.length;
    const apr = notas.filter(n => n >= 5).length;
    $('#stats').innerHTML = `<div><b>${notas.length}</b>corregidos</div><div><b>${fmt(media)}</b>media</div><div><b>${apr}</b>aprobados</div><div><b>${notas.length - apr}</b>suspensos</div>`;
  }
  $('#btnExcel').disabled = $('#btnShare').disabled = !rows.length;
}

document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.model) {
    const s = S.sheets.find(x => x.id === +t.dataset.model);
    if (s) { s.model = t.value; save(); render(); }
  }
});
document.addEventListener('click', e => {
  const del = e.target.closest('[data-del]'); if (del) { removeSheet(+del.dataset.del); return; }
  const op = e.target.closest('[data-open]'); if (op) openReview(+op.dataset.open);
  const kr = e.target.closest('#keys .row'); if (kr && !e.target.closest('select')) openReview(+kr.dataset.id);
});

// ------------------------------------------------------------------ penalización
function readPenalty() {
  const v = document.querySelector('input[name=p]:checked').value;
  $('#potherBox').hidden = v !== 'otro';
  try {
    S.penalty = OMR.parsePenalty(v === 'otro' ? ($('#pother').value || '0') : v);
    S.penCode = v === 'otro' ? 'otro:' + $('#pother').value : v;
    $('#pother').style.borderColor = '';
  } catch (e) { $('#pother').style.borderColor = '#c0392b'; return; }
  save(); render();
}
document.querySelectorAll('input[name=p]').forEach(r => r.addEventListener('change', () => { readPenalty(); if (r.value === 'otro' && r.checked) $('#pother').focus(); }));
$('#pother').addEventListener('input', readPenalty);
function restorePenalty() {
  const code = S.penCode || '0';
  const v = code.startsWith('otro:') ? 'otro' : code;
  const r = document.querySelector(`input[name=p][value="${v}"]`); if (r) r.checked = true;
  if (v === 'otro') { $('#pother').value = code.slice(5); $('#potherBox').hidden = false; }
}

// ------------------------------------------------------------------ revisión
let revId = null;
function openReview(id) {
  const s = S.sheets.find(x => x.id === id); if (!s) return;
  revId = id;
  const { keys, rows } = gradeAll();
  const row = rows.find(r => r.id === id);
  const key = s.role === 'alumno' ? (row && row.clave) : null;
  $('#revTitle').textContent = s.role === 'clave' ? 'Clave' : `Hoja ${s.res.hoja != null ? s.res.hoja : '(sin número)'}`;
  $('#revRole').textContent = s.role === 'clave' ? 'Es un examen' : 'Usar como clave';
  $('#revInfo').innerHTML = s.role === 'clave' ? `<p class="hint">${esc(s.label)}</p>` :
    `<p><b style="font-size:22px">${fmt(row && row.nota)}</b> ${row && row.nota != null ? `· ${row.aciertos} bien, ${row.fallos} mal, ${row.blanco} en blanco` : ''}</p>
     <p class="hint">${esc(s.label)}${row && row.revisar.length ? '<br><span class="warn">⚠ ' + esc(row.revisar.join('; ')) + '</span>' : ''}</p>`;
  const img = revImages.get(id);
  const cv = $('#revCanvas');
  $('#revNoImg').hidden = !!img; cv.hidden = !img;
  if (img) {
    const im = new Image();
    im.onload = () => {
      cv.width = img.w; cv.height = img.h;
      const ctx = cv.getContext('2d'); ctx.drawImage(im, 0, 0);
      const L = layouts[s.res.opciones]; if (!L) return;
      const [bw, bh] = L.bubble_size, k = img.scale;
      ctx.lineWidth = 2.2;
      for (const [q, opts] of Object.entries(L.answers)) {
        const mk = (s.res.marcas || {})[q]; if (!mk) continue;
        const [chosen, crossed, doubt] = mk, kq = key ? (key[q] || '') : '';
        for (const [letter, [cx, cy]] of Object.entries(opts)) {
          let col = null;
          if (chosen.includes(letter)) col = key ? (kq.includes(letter) ? '#1f8a4c' : '#c0392b') : '#2b6cb0';
          else if (key && kq.includes(letter)) col = '#e6a700';
          if (crossed.includes(letter)) col = '#999';
          if (doubt.includes(letter)) col = '#ff7a00';
          if (!col) continue;
          ctx.strokeStyle = col; ctx.beginPath();
          ctx.ellipse(cx * k, cy * k, (bw / 2 + 0.8) * k, (bh / 2 + 0.8) * k, 0, 0, 2 * Math.PI); ctx.stroke();
        }
      }
    };
    im.src = img.url;
  }
  $('#dlgRev').showModal();
}
$('#revClose').onclick = () => $('#dlgRev').close();
$('#revDel').onclick = () => { if (revId != null) { removeSheet(revId); $('#dlgRev').close(); } };
$('#revRole').onclick = () => {
  const s = S.sheets.find(x => x.id === revId); if (!s) return;
  s.role = s.role === 'clave' ? 'alumno' : 'clave'; s.model = null;
  save(); render(); $('#dlgRev').close();
};

// ------------------------------------------------------------------ Excel
let excelLoaded = null;
function loadExcelJS() {
  if (!excelLoaded) excelLoaded = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'lib/exceljs.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
  return excelLoaded;
}
async function buildExcel() {
  await loadExcelJS();
  const { keys, rows } = gradeAll();
  const allKeys = keys || {};
  const nq = Math.max(80 * 0, ...Object.values(allKeys).flatMap(k => Object.keys(k).map(Number)), 1);
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Corrector Hoja de Burbujas ' + VERSION;
  const ws = wb.addWorksheet('Resultados', { views: [{ state: 'frozen', xSplit: 2, ySplit: 1 }] });
  const head = ['Nº hoja', 'Alumno/a', 'Modelo', 'NIA', 'Código examen', 'Aciertos', 'Fallos', 'En blanco', 'Nota', 'Revisar', 'Archivo'];
  for (let q = 1; q <= nq; q++) head.push('P' + q);
  ws.addRow(head);
  ws.getRow(1).eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF222222' } }; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; });
  const colors = { ok: 'FFC6EFCE', bad: 'FFFFC7CE', blank: 'FFEDEDED' };
  for (const r of rows) {
    const vals = [r.hoja, '', r.modelo, r.nia, r.codigo, r.aciertos, r.fallos, r.blanco, r.nota, r.revisar.join('; '), r.archivo];
    for (let q = 1; q <= nq; q++) vals.push((r.respuestas || {})[q] || '');
    const row = ws.addRow(vals);
    for (let q = 1; q <= nq; q++) {
      const c = row.getCell(11 + q), st = r.detalle[q];
      if (st) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors[st] } };
      if (r.dudas[q]) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } };
      c.alignment = { horizontal: 'center' };
    }
    if (r.revisar.length) row.getCell(10).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } };
    row.getCell(9).numFmt = '0.00'; row.getCell(9).font = { bold: true };
  }
  [8, 26, 8, 11, 9, 9, 8, 9, 7, 40, 24].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  for (let q = 1; q <= nq; q++) ws.getColumn(11 + q).width = 4.5;
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: 11 + nq } };

  const ks = wb.addWorksheet('Claves');
  const kh = ['Modelo', 'Nº preguntas']; for (let q = 1; q <= nq; q++) kh.push('P' + q);
  ks.addRow(kh); ks.getRow(1).font = { bold: true };
  for (const [m, k] of Object.entries(allKeys).sort()) {
    const v = [m === 'U' ? 'Único' : m, Object.keys(k).length]; for (let q = 1; q <= nq; q++) v.push(k[q] || '');
    ks.addRow(v);
  }
  const lg = wb.addWorksheet('Leyenda');
  [['Nota', '(aciertos − penalización × fallos) / nº de preguntas de la clave × 10 (mínimo 0)'],
   ['Penalización', OMR.penaltyLabel(S.penalty)],
   ['Verde', 'respuesta correcta'], ['Rojo', 'respuesta incorrecta'], ['Gris', 'en blanco'],
   ['Amarillo', 'revisar a mano: marca dudosa, tachadura o aviso'],
   ['Alumno/a', 'rellénala con tu lista de correspondencias Nº de hoja → alumno'],
   ['Tachadas', 'una burbuja rellena con una X grande encima no cuenta'],
   ['Varias correctas', 'si la clave tiene varias, hay que marcar exactamente esas'],
   ['Versión', 'Corrector Hoja de Burbujas (web) v' + VERSION]].forEach(l => lg.addRow(l));
  lg.getColumn(1).width = 16; lg.getColumn(2).width = 90;
  const buf = await wb.xlsx.writeBuffer();
  const d = new Date();
  const name = `resultados_test_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.xlsx`;
  return new File([buf], name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
$('#btnExcel').onclick = async () => {
  busy('Preparando el Excel…');
  try {
    const f = await buildExcel();
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) { toast('No se ha podido crear el Excel: ' + e.message, 4000); }
  busy('');
};
$('#btnShare').onclick = async () => {
  busy('Preparando el Excel…');
  try {
    const f = await buildExcel();
    busy('');
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Resultados del test' });
    else { toast('Este navegador no permite compartir archivos: lo descargo.'); $('#btnExcel').click(); }
  } catch (e) { busy(''); if (e.name !== 'AbortError') toast('No se ha podido compartir: ' + e.message, 4000); }
};
$('#btnNew').onclick = () => {
  if (S.sheets.length && !confirm('¿Empezar una corrección nueva? Se borrarán las hojas leídas (descarga antes el Excel si lo necesitas).')) return;
  for (const r of revImages.values()) URL.revokeObjectURL(r.url);
  revImages.clear(); S.sheets = []; S.nextId = 1; save(); render();
};

// ------------------------------------------------------------------ botones de entrada
$('#btnPhoto').onclick = () => $('#inPhoto').click();
$('#btnFiles').onclick = () => $('#inFiles').click();
$('#inPhoto').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
$('#inFiles').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
$('#helpBtn').onclick = () => $('#dlgHelp').showModal();
$('#helpClose').onclick = () => $('#dlgHelp').close();

// arrastrar y soltar (en ordenador)
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles([...e.dataTransfer.files]); });

// ------------------------------------------------------------------ escáner continuo
const scan = { stream: null, running: false, stable: 0, waitRemoval: false, count: 0, timer: null };
async function startScan() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Este navegador no permite usar la cámara aquí. Usa «Hacer foto».', 4000); return; }
  try {
    scan.stream = await navigator.mediaDevices.getUserMedia({ audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } });
  } catch (e) { toast('No se ha podido abrir la cámara: ' + e.message, 4000); return; }
  const v = $('#video'); v.srcObject = scan.stream; await v.play().catch(() => {});
  $('#scan').style.display = 'flex';
  scan.running = true; scan.stable = 0; scan.waitRemoval = false; scan.count = 0;
  $('#scanCount').textContent = '';
  scanMsg('Encuadra la hoja entera con sus 4 esquinas negras');
  scanLoop();
}
function stopScan() {
  scan.running = false; clearTimeout(scan.timer);
  if (scan.stream) scan.stream.getTracks().forEach(t => t.stop());
  scan.stream = null; $('#scan').style.display = 'none';
}
function scanMsg(html) { $('#scanMsg').innerHTML = html; }
async function scanLoop() {
  if (!scan.running) return;
  const v = $('#video');
  if (v.videoWidth && workerReady) {
    const c = canvasFrom(v, v.videoWidth, v.videoHeight, 1280);
    const img = imageDataFromCanvas(c);
    const m = await ask('quick', { width: img.width, height: img.height, data: img.data.buffer }, [img.data.buffer]);
    const n = m.n || 0;
    $('#frame').classList.toggle('on', n === 4);
    if (scan.waitRemoval) {
      if (n < 3) { scan.waitRemoval = false; scanMsg('Pon la siguiente hoja'); }
    } else if (n === 4) {
      scan.stable++;
      if (scan.stable >= 2) { scan.stable = 0; scan.waitRemoval = true; await captureScan(); }
      else scanMsg('Quieto…');
    } else { scan.stable = 0; scanMsg(n ? `Se ven ${n} de las 4 esquinas` : 'Encuadra la hoja entera con sus 4 esquinas negras'); }
  }
  scan.timer = setTimeout(scanLoop, 300);
}
async function captureScan() {
  scanMsg('Leyendo…');
  let canvasPromise;
  const track = scan.stream && scan.stream.getVideoTracks()[0];
  if (track && 'ImageCapture' in window) {
    canvasPromise = (async () => {
      try {
        const blob = await new ImageCapture(track).takePhoto();
        const bmp = await createImageBitmap(blob);
        const c = canvasFrom(bmp, bmp.width, bmp.height, 3200); bmp.close && bmp.close(); return c;
      } catch (e) { const v = $('#video'); return canvasFrom(v, v.videoWidth, v.videoHeight, 3200); }
    })();
  } else { const v = $('#video'); const c = canvasFrom(v, v.videoWidth, v.videoHeight, 3200); canvasPromise = Promise.resolve(c); }
  const c = await canvasPromise;
  const before = S.nextId;
  await enqueue('Cámara ' + new Date().toLocaleTimeString(), async () => c);
  const s = S.sheets.find(x => x.id >= before);
  if (!s) return;
  try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
  beep(s.role === 'error' ? 300 : 880);
  if (s.role === 'error') { scanMsg(`No se ha podido leer: ${esc(s.res.error)}<br>Vuelve a encuadrarla`); scan.waitRemoval = false; return; }
  scan.count++; $('#scanCount').textContent = `${scan.count} leídas`;
  if (s.role === 'clave') scanMsg(`<span class="big">Clave${s.res.modelo && s.res.modelo !== '?' ? ' · modelo ' + s.res.modelo : ''}</span>Retírala y pon el primer examen`);
  else {
    const r = gradeAll().rows.find(x => x.id === s.id);
    scanMsg(`<span class="big">Hoja ${s.res.hoja != null ? s.res.hoja : '?'} · ${fmt(r && r.nota)}</span>${r && r.revisar.length ? '⚠ revisar · ' : ''}Retírala y pon la siguiente`);
  }
}
let audioCtx = null;
function beep(f) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = f; g.gain.value = 0.08; o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.12);
  } catch (e) {}
}
$('#btnScan').onclick = startScan;
$('#scanClose').onclick = stopScan;

// ------------------------------------------------------------------ arranque
(async () => {
  load(); restorePenalty();
  try {
    const ls = await Promise.all([4, 5].map(n => fetch(`layouts/layout_omr_v1.1_${n}.json`).then(r => r.json())));
    for (const L of ls) layouts[L.options.length] = L;
  } catch (e) {}
  render();
  if (S.sheets.length) toast(`Recuperada la corrección anterior (${S.sheets.length} hojas)`);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
