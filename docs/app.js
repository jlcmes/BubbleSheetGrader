/* Corrector Hoja de Burbujas · versión web 1.8 (interfaz) */
'use strict';
const VERSION = '1.8';
const $ = s => document.querySelector(s);
const STORE = 'omr-sesion-v1';

// ------------------------------------------------------------------ estado
const S = { sheets: [], penalty: 0, penCode: '0', nextId: 1, opts: { sobre: 10, paso: 0.01, varias: 'exactas', lista: [] } };
const revImages = new Map();          // id -> {w,h,url(ObjectURL de la imagen de revisión)}
let layouts = {}, layouts12 = {};        // nº de opciones -> layout (para dibujar la revisión), por versión de hoja

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ v: 1, sheets: S.sheets, penCode: S.penCode, penalty: S.penalty, nextId: S.nextId, opts: S.opts }));
  } catch (e) { /* almacenamiento lleno o no disponible: seguimos en memoria */ }
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (d && d.v === 1) Object.assign(S, { sheets: d.sheets || [], penCode: d.penCode || '0', penalty: d.penalty || 0, nextId: d.nextId || 1, opts: Object.assign(S.opts, d.opts || {}) });
  } catch (e) { /* sesión corrupta: empezamos de cero */ }
}

// ------------------------------------------------------------------ imágenes de revisión guardadas en el dispositivo (IndexedDB)
const IDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    try {
      const r = indexedDB.open('omr-imagenes', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('img');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  }));
  const run = (mode, fn) => open().then(db => new Promise((res, rej) => {
    const tx = db.transaction('img', mode), st = tx.objectStore('img'); const q = fn(st);
    tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error);
  })).catch(() => null);
  return {
    put: (id, v) => run('readwrite', st => st.put(v, id)),
    get: id => run('readonly', st => st.get(id)),
    del: id => run('readwrite', st => st.delete(id)),
    clear: () => run('readwrite', st => st.clear()),
  };
})();
async function restoreImages() {
  for (const s of S.sheets) {
    if (revImages.has(s.id)) continue;
    const v = await IDB.get(s.id);
    if (v && v.blob) revImages.set(s.id, { w: v.w, h: v.h, scale: v.scale, blob: v.blob, url: URL.createObjectURL(v.blob) });
  }
}

// ------------------------------------------------------------------ worker
const worker = new Worker('worker.js');
let workerReady = false;
const pending = new Map();
let msgId = 1;
worker.onmessage = e => {
  const m = e.data;
  if (m.type === 'ready') { workerReady = true; $('#loading').hidden = true; return; }
  if (m.type === 'fatal') { $('#loading').className = 'banner err'; $('#loading').textContent = T`No se ha podido cargar el lector (` + m.error + T`). Recarga la página con conexión a internet; si sigue fallando, actualiza Chrome o Safari.`; return; }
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
function toastUndo(msg, undo) {
  const t = $('#toast');
  t.textContent = msg + ' ';
  const b = document.createElement('button'); b.textContent = T`Deshacer`;
  b.onclick = () => { t.style.display = 'none'; undo(); };
  t.appendChild(b); t.style.display = 'block';
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.display = 'none'; }, 7000);
}
// mensajes de error comprensibles para quien no es técnico, con qué hacer
function friendlyError(msg) {
  const m = String(msg || '');
  if (/Repite la foto|Usa JPG|Vuelve a escanearlo/.test(m)) return m;
  if (/could not be decoded|decode|InvalidStateError|not supported/i.test(m))
    return 'no es una foto ni un PDF que se pueda abrir. Usa JPG, PNG o PDF (en iPhone: Ajustes › Cámara › Formatos › Más compatible).';
  if (/InvalidPDF|PDF|password/i.test(m) && !/esquinas/.test(m))
    return 'el PDF está dañado o protegido con contraseña. Vuelve a escanearlo o expórtalo de nuevo.';
  if (/esquinas/.test(m))
    return m + '. Repite la foto con las 4 esquinas negras dentro, buena luz y la hoja plana.';
  return m;
}
function busy(msg) { const b = $('#busy'); b.textContent = msg || ''; b.style.display = msg ? 'block' : 'none'; }
const fmt = n => n == null ? '—' : String(+n.toFixed(2)).replace('.', LANG === 'en' ? '.' : ',');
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
  busy(T`Leyendo hojas… quedan ${queued}`);
  queue = queue.then(async () => {
    try {
      if (!workerReady) { busy(T`Preparando el lector…`); await new Promise(r => { const i = setInterval(() => { if (workerReady) { clearInterval(i); r(); } }, 200); }); }
      const c = await getCanvas();
      const img = imageDataFromCanvas(c);
      const m = await ask('read', { width: img.width, height: img.height, data: img.data.buffer }, [img.data.buffer]);
      addSheet(label, m.res);
    } catch (err) {
      addSheet(label, { error: String(err && err.message || err) });
    } finally {
      queued--;
      busy(queued ? T`Leyendo hojas… quedan ${queued}` : '');
    }
  });
  return queue;
}

async function addFiles(files) {
  for (const f of files) {
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      try { await addPdf(f); }
      catch (err) { addSheet(f.name, { error: friendlyError('PDF ' + (err && (err.name || err.message) || err)) }); }
      finally { busy(queued ? T`Leyendo hojas… quedan ${queued}` : ''); }
    } else enqueue(f.name, async () => {
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
      const c = canvasFrom(bmp, bmp.width, bmp.height, 3200);
      bmp.close && bmp.close();
      return c;
    });
  }
}

let pdfjs = null;
async function addPdf(file) {
  busy(T`Abriendo PDF…`);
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
  if (res.error) res.error = friendlyError(res.error);
  let role = res.error ? 'error' : (res.tiene_qr ? 'alumno' : 'clave');
  if (role === 'clave' && res.nia) {          // una clave no lleva NIA: es un examen en una hoja sin número
    role = 'alumno';
    res.avisos = (res.avisos || []).concat('hoja sin número con NIA: se corrige como examen (pon el nº de hoja al revisarla)');
  }
  if (res.revision) {
    const { w, h, data, scale } = res.revision;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const im = ctx.createImageData(w, h);
    for (let i = 0, j = 0; i < data.length; i++, j += 4) { im.data[j] = im.data[j + 1] = im.data[j + 2] = data[i]; im.data[j + 3] = 255; }
    ctx.putImageData(im, 0, 0);
    c.toBlob(b => {
      if (!b) return;
      revImages.set(id, { w, h, scale, blob: b, url: URL.createObjectURL(b) });
      if (S.sheets.some(x => x.id === id)) IDB.put(id, { w, h, scale, blob: b });     // sobrevive a recargar la página
    }, 'image/jpeg', 0.8);
    delete res.revision;
  }
  // misma hoja fotografiada otra vez: se queda la última
  if (role === 'alumno' && res.hoja != null) {
    const prev = S.sheets.find(s => s.role === 'alumno' && s.res.hoja === res.hoja);
    if (prev) { removeSheet(prev.id, true); toast(T`Hoja ${res.hoja} repetida: me quedo con la última lectura`); }
  }
  // la misma clave dos veces (o una clave nueva del mismo modelo): sustituye a la anterior
  if (role === 'clave') {
    const m = OMR.MODELS.includes(res.modelo) ? res.modelo : '';
    const prev = S.sheets.find(s => s.role === 'clave' && (s.model != null ? s.model : (OMR.MODELS.includes(s.res.modelo) ? s.res.modelo : '')) === m);
    if (prev) { removeSheet(prev.id, true); toast(m ? T`Clave del modelo ${m} actualizada` : T`Clave actualizada`); }
  }
  S.sheets.push({ id, label, res, role, model: null });
  if (role === 'clave') toast(T`Clave añadida${res.modelo && res.modelo !== '?' ? T` · modelo ` + res.modelo : ''}`);
  else if (role === 'error') toast(`${label}: ${tr(res.error)}`, 4000);
  save(); render();
  return { id, role };
}

function removeSheet(id, silent) {
  const idx = S.sheets.findIndex(s => s.id === id); if (idx < 0) return;
  const [gone] = S.sheets.splice(idx, 1);
  const r = revImages.get(id); revImages.delete(id);
  IDB.del(id);
  if (silent) { if (r) URL.revokeObjectURL(r.url); return; }
  save(); render();
  // quitar por error no debe obligar a volver a fotografiar la hoja
  toastUndo(gone.role === 'clave' ? T`Clave quitada.` : gone.role === 'error' ? T`Aviso quitado.` : T`Hoja ${gone.res.hoja != null ? gone.res.hoja : ''} quitada.`, () => {
    S.sheets.splice(Math.min(idx, S.sheets.length), 0, gone);
    if (r) { revImages.set(id, r); if (r.blob) IDB.put(id, { w: r.w, h: r.h, scale: r.scale, blob: r.blob }); }
    save(); render();
  });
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

function gradeOptions() { return { penalty: S.penalty, sobre: S.opts.sobre, paso: S.opts.paso, varias: S.opts.varias }; }
// Hojas que hay antes de la 1ª línea de la lista de clase. Los packs son de 60 (1-60, 61-120…).
// Los antiguos eran de 30: con una lista de hasta 30 nombres, el pack 31-60 empieza en la 31.
function listOffset(nums) {
  if (!nums.length) return 0;
  const n = (S.opts.lista || []).length, pack = n <= 30 ? 30 : Math.ceil(n / 60) * 60;
  return Math.floor((Math.min(...nums) - 1) / pack) * pack;
}
function nameFor(h, off) { const L = S.opts.lista || []; return h && h - off >= 1 && h - off <= L.length ? (L[h - off - 1] || '').trim() : ''; }
function gradeAll() {
  const { keys, err } = computeKeys();
  const studs = S.sheets.filter(s => s.role === 'alumno');
  if (keys) OMR.markModels(keys, studs.map(s => s.res));
  const off = listOffset(studs.map(s => s.res.hoja).filter(h => h));
  const rows = studs.map(s => {
    const r = keys ? OMR.gradeSheet(s.res, keys, gradeOptions())
      : { hoja: s.res.hoja, modelo: s.res.modelo, nia: s.res.nia, codigo: s.res.codigo, nota: null, aciertos: null, fallos: null, blanco: null, revisar: [...(s.res.avisos || [])], detalle: {}, clave: null };
    if (s.res.modeloManual) r.revisar.push('modelo puesto a mano');
    if (s.res.hojaManual) r.revisar.push('nº de hoja puesto a mano');
    return Object.assign(r, { id: s.id, archivo: s.label, respuestas: s.res.respuestas, dudas: s.res.dudas || {}, manual: s.res.manual || {}, alumno: nameFor(r.hoja, off) });
  });
  rows.sort((a, b) => (a.hoja == null) - (b.hoja == null) || (a.hoja || 0) - (b.hoja || 0) || a.id - b.id);
  return { keys, err, rows, off };
}
const aprobado = n => n >= (S.opts.sobre || 10) / 2;

// ------------------------------------------------------------------ pintar
function render() {
  const { keys, err, rows } = gradeAll();
  // claves
  const kl = S.sheets.filter(s => s.role === 'clave');
  $('#keyCount').textContent = kl.length ? ` (${kl.length})` : '';
  $('#keys').innerHTML = kl.length ? kl.map(s => {
    const n = Object.values(s.res.respuestas || {}).filter(Boolean).length;
    const cur = s.model != null ? s.model : (OMR.MODELS.includes(s.res.modelo) ? s.res.modelo : '');
    const opts = ['', 'A', 'B', 'C', 'D'].map(m => `<option value="${m}" ${cur === m ? 'selected' : ''}>${m ? T`Modelo ` + m : T`Único / sin modelo`}</option>`).join('');
    return T`<div class="row" data-id="${s.id}" tabindex="0" role="button" aria-label="Ver clave ${esc(s.label)}"><div class="num k">✓</div><div class="main"><div class="t">${n} preguntas</div><div class="s">${s.res.opciones} opciones · ${esc(s.label)}</div></div>
      <select data-model="${s.id}" aria-label="Modelo de esta clave">${opts}</select></div>`;
  }).join('') : T`<div class="empty">Aún no hay ninguna clave. Fotografía la hoja sin número con las respuestas correctas.</div>`;
  $('#keyErr').hidden = !err;
  $('#keyErr').textContent = err ? '⚠ ' + tr(err) + (/MODELO/.test(err) ? T`. Elige su modelo en el desplegable de la clave o quita la que sobra (tócala y «Quitar»).`
    : /dos claves/.test(err) ? T`. Cambia el modelo de una de ellas en su desplegable o quita la que sobra.` : '') : '';
  // resultados
  $('#resCount').textContent = rows.length ? ` (${rows.length})` : '';
  $('#results').innerHTML = rows.length ? rows.map(r => {
    const cls = r.nota == null ? '' : (aprobado(r.nota) ? 'apr' : 'sus');
    const sub = r.nota == null ? (keys ? T`sin clave para este modelo: añade la clave de ese modelo` : err ? T`sin nota: revisa el aviso rojo de la clave` : T`sin nota: falta la clave (la hoja sin número)`)
      : T`${r.aciertos} bien · ${r.fallos} mal · ${r.blanco} en blanco`;
    return `<div class="row" data-open="${r.id}" tabindex="0" role="button" aria-label="${T`Revisar hoja ${r.hoja != null ? r.hoja : T`sin número`}, nota ${fmt(r.nota)}`}"><div class="num">${r.hoja != null ? r.hoja : '?'}</div><div class="main">
      ${r.alumno ? '<div class="who">' + esc(r.alumno) + '</div>' : ''}<div class="t">${r.modelo ? T`<span class="badge">Modelo ` + esc(r.modelo) + '</span>' : ''}${r.nia ? T`<span class="badge">NIA ` + esc(r.nia) + '</span>' : ''}</div>
      <div class="s">${sub}</div>${r.revisar.length ? `<div class="warn">⚠ ${esc(r.revisar.map(tr).join('; '))}</div>` : ''}</div>
      <div class="nota ${cls}">${fmt(r.nota)}</div></div>`;
  }).join('') : T`<div class="empty">Cuando añadas exámenes, aquí aparecerán las notas. Toca una hoja para revisarla.</div>`;
  if (!rows.length && kl.length) $('#results').innerHTML = T`<div class="empty">Clave lista. Ahora añade los exámenes (hojas numeradas).</div>`;
  const errs = S.sheets.filter(s => s.role === 'error');
  $('#errors').innerHTML = errs.map(s => T`<div class="row"><div class="num e">!</div><div class="main"><div class="t">No se ha podido leer</div><div class="s">${esc(s.label)}: ${esc(tr(s.res.error))}</div></div><button class="ghost" data-del="${s.id}">Quitar</button></div>`).join('');
  // estadísticas
  const notas = rows.filter(r => !r.enBlanco).map(r => r.nota).filter(n => n != null);   // las hojas en blanco no cuentan en la media
  $('#stats').hidden = !notas.length;
  if (notas.length) {
    const media = notas.reduce((a, b) => a + b, 0) / notas.length;
    const apr = notas.filter(aprobado).length;
    $('#stats').innerHTML = T`<div><b>${notas.length}</b>corregidos</div><div><b>${fmt(media)}</b>media</div><div><b>${apr}</b>aprobados</div><div><b>${notas.length - apr}</b>suspensos</div>`;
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
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-open], #keys .row')) { e.preventDefault(); e.target.click(); }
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
    $('#pother').style.borderColor = ''; $('#potherErr').hidden = true; $('#pother').removeAttribute('aria-invalid');
  } catch (e) { $('#pother').style.borderColor = '#c0392b'; $('#potherErr').hidden = false; $('#pother').setAttribute('aria-invalid', 'true'); return; }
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

// ------------------------------------------------------------------ más opciones de nota
function readOpts() {
  const sob = parseFloat(String($('#osobre').value).replace(',', '.'));
  $('#osobre').style.borderColor = sob > 0 ? '' : '#c0392b';
  if (sob > 0) S.opts.sobre = sob;
  S.opts.paso = +$('#opaso').value || 0.01;
  S.opts.varias = $('#ovarias').value;
  S.opts.lista = $('#olista').value.split(/\r?\n/).map(x => x.replace(/\t.*$/, '').trim());
  while (S.opts.lista.length && !S.opts.lista[S.opts.lista.length - 1]) S.opts.lista.pop();
  save(); render();
}
function restoreOpts() {
  $('#osobre').value = String(S.opts.sobre).replace('.', LANG === 'en' ? '.' : ',');
  $('#opaso').value = String(S.opts.paso);
  $('#ovarias').value = S.opts.varias;
  $('#olista').value = (S.opts.lista || []).join('\n');
  if (S.opts.sobre !== 10 || S.opts.paso !== 0.01 || S.opts.varias !== 'exactas' || (S.opts.lista || []).length) $('#mas').open = true;
}
['#osobre', '#olista'].forEach(q => $(q).addEventListener('input', readOpts));
['#opaso', '#ovarias'].forEach(q => $(q).addEventListener('change', readOpts));

// ------------------------------------------------------------------ revisión
let revId = null;
const fixExtra = new Set();     // preguntas que el profesor ha pedido corregir en la hoja abierta
function openReview(id) {
  const s = S.sheets.find(x => x.id === id); if (!s) return;
  const { keys, rows } = gradeAll();
  const row = rows.find(r => r.id === id);
  const key = s.role === 'alumno' ? (row && row.clave) : null;
  if (revId !== id) fixExtra.clear();
  $('#revTitle').textContent = s.role === 'clave' ? T`Clave` : T`Hoja ${s.res.hoja != null ? s.res.hoja : T`(sin número)`}`;
  $('#revRole').textContent = s.role === 'clave' ? T`Es un examen` : T`Usar como clave`;
  $('#revInfo').innerHTML = s.role === 'clave' ? `<p class="hint">${esc(s.label)}</p>` :
    `${row && row.alumno ? `<p class="who" style="font-size:15px;margin:0">${esc(row.alumno)}</p>` : ''}<p><b style="font-size:22px">${fmt(row && row.nota)}</b> ${row && row.nota != null ? T`· ${row.aciertos} bien, ${row.fallos} mal, ${row.blanco} en blanco` : ''}</p>
     <p class="hint">${esc(s.label)}${row && row.revisar.length ? '<br><span class="warn">⚠ ' + esc(row.revisar.map(tr).join('; ')) + '</span>' : ''}</p>`;
  revId = id;
  renderFix(s); renderEdit(s);
  const img = revImages.get(id);
  const cv = $('#revCanvas');
  $('#revNoImg').hidden = !!img; cv.hidden = !img;
  if (img) {
    const im = new Image();
    im.onload = () => {
      cv.width = img.w; cv.height = img.h;
      const ctx = cv.getContext('2d'); ctx.drawImage(im, 0, 0);
      const L = (s.res.plantilla === '1.2' && layouts12[s.res.opciones]) ? layouts12[s.res.opciones] : layouts[s.res.opciones]; if (!L) return;
      const [bw, bh] = L.bubble_size, k = img.scale;
      ctx.lineWidth = 2.2;
      for (const [q, opts] of Object.entries(L.answers)) {
        const mk = (s.res.marcas || {})[q]; if (!mk) continue;
        const [chosen, crossed, doubt] = mk, kq = key ? (key[q] || '') : '';
        const [ddx, ddy] = (s.res.desp || {})[q] || [0, 0];            // ajuste fino de la fila (mm)
        for (const [letter, [cx0, cy0]] of Object.entries(opts)) {
          const cx = cx0 + ddx, cy = cy0 + ddy;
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
// corrección a mano de las preguntas dudosas o tachadas: el profesor decide y la nota se recalcula
function renderFix(s) {
  const box = $('#revFix');
  const qs = s.role === 'error' ? [] : [...new Set([...Object.keys(s.res.dudas || {}), ...Object.keys(s.res.manual || {}), ...fixExtra])].map(Number).sort((a, b) => a - b);
  if (!qs.length) { box.innerHTML = ''; return; }
  const letters = 'ABCDE'.slice(0, s.res.opciones || 4).split('');
  box.innerHTML = T`<div class="fix"><b>Revisa estas preguntas</b><div class="hint" style="margin:2px 0 0">Mira la imagen de abajo y toca la respuesta que vale para cada pregunta. La nota se recalcula sola.</div>` +
    qs.map(q => {
      const cur = (s.res.respuestas || {})[q] || '';
      const why = (s.res.dudas || {})[q] || (s.res.manual && s.res.manual[q] ? 'corregida a mano' : '');
      return T`<div class="q"><b>P${q}</b>${letters.map(L => `<button type="button" data-fix="${q}" data-l="${L}" class="${cur.includes(L) ? 'on' : ''}" aria-pressed="${cur.includes(L)}">${L}</button>`).join('')}
        <button type="button" data-fix="${q}" data-l="" style="min-width:auto;padding:8px 10px" class="${cur ? '' : 'on'}" aria-pressed="${!cur}">En blanco</button>
        <span class="hint" style="margin:0">${esc(tr(why))}</span></div>`;
    }).join('') + '</div>';
}
// corregir cualquier pregunta, el modelo o el nº de hoja
function renderEdit(s) {
  const box = $('#revEdit');
  if (s.role === 'error') { box.innerHTML = ''; return; }
  const nq = Object.keys(s.res.respuestas || {}).length || 80;
  const mOpts = ['', 'A', 'B', 'C', 'D'].map(m => `<option value="${m}" ${(s.res.modelo || '') === m ? 'selected' : ''}>${m ? T`Modelo ` + m : T`Sin modelo`}</option>`).join('');
  box.innerHTML = T`<div class="edit">
    ${s.role === 'alumno' ? T`<label>Nº de hoja<input id="edHoja" inputmode="numeric" value="${s.res.hoja != null ? s.res.hoja : ''}" placeholder="sin número"></label>
    <label>Modelo<select id="edModelo">${mOpts}</select></label>` : ''}
    <div class="full"><label>Corregir otra pregunta<input id="edQ" inputmode="numeric" placeholder="nº de pregunta (1–${nq})"></label><button type="button" class="sec" id="edQgo">Corregir</button></div>
  </div>`;
}
$('#revEdit').addEventListener('click', e => {
  if (!e.target.closest('#edQgo')) return;
  const s = S.sheets.find(x => x.id === revId); if (!s) return;
  const q = parseInt($('#edQ').value, 10);
  if (!(q >= 1 && String(q) in (s.res.respuestas || {}))) { toast(T`Escribe un número de pregunta de la hoja, por ejemplo 12.`); $('#edQ').focus(); return; }
  fixExtra.add(q); renderFix(s);
  const b = $('#revFix').querySelector(`[data-fix="${q}"]`); if (b) { b.scrollIntoView({ block: 'center' }); b.focus(); }
});
$('#revEdit').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'edQ') { e.preventDefault(); $('#edQgo').click(); } });
$('#revEdit').addEventListener('change', e => {
  const s = S.sheets.find(x => x.id === revId); if (!s) return;
  if (e.target.id === 'edModelo') {
    s.res.modelo = e.target.value; s.res.modeloManual = true;
    s.res.avisos = (s.res.avisos || []).filter(a => !/modelos marcados/.test(a));
  } else if (e.target.id === 'edHoja') {
    const v = e.target.value.trim(), n = parseInt(v, 10);
    if (v && !(n >= 1 && n <= 999)) { toast(T`El nº de hoja tiene que ser un número entre 1 y 999.`); return; }
    const dup = v && S.sheets.find(x => x !== s && x.role === 'alumno' && x.res.hoja === n);
    if (dup && !confirm(T`Ya hay otra hoja con el nº ${n}. ¿Ponerlo igualmente?`)) { e.target.value = s.res.hoja != null ? s.res.hoja : ''; return; }
    s.res.hoja = v ? n : null; s.res.hojaManual = true;
    s.res.avisos = (s.res.avisos || []).filter(a => !/QR no leído|código de barras no leído|hoja sin número con NIA/.test(a));
  } else return;
  save(); render();
  const y = $('#dlgRev').querySelector('.dlg-b').scrollTop;
  openReview(s.id); $('#dlgRev').querySelector('.dlg-b').scrollTop = y;
});
$('#revFix').addEventListener('click', e => {
  const b = e.target.closest('[data-fix]'); if (!b) return;
  const s = S.sheets.find(x => x.id === revId); if (!s) return;
  const q = b.dataset.fix, L = b.dataset.l;
  let cur = (s.res.respuestas[q] || '');
  // un toque = esa es la respuesta; solo se acumulan varias letras en la clave o si la clave de esa pregunta tiene varias
  const row = s.role === 'alumno' ? gradeAll().rows.find(r => r.id === s.id) : null;
  const multi = s.role === 'clave' || (row && row.clave && (row.clave[q] || '').length > 1);
  cur = !L ? '' : multi ? (cur.includes(L) ? cur.replace(L, '') : [...cur + L].sort().join('')) : L;
  s.res.manual = s.res.manual || {};
  if (s.res.dudas && s.res.dudas[q]) { s.res.manual[q] = s.res.dudas[q]; delete s.res.dudas[q]; }
  else if (!s.res.manual[q]) s.res.manual[q] = 'corregida a mano';
  s.res.respuestas[q] = cur;
  if (s.res.marcas && s.res.marcas[q]) s.res.marcas[q] = [cur.split(''), [], []];
  save(); render();
  const y = $('#dlgRev').querySelector('.dlg-b').scrollTop;
  openReview(s.id); $('#dlgRev').querySelector('.dlg-b').scrollTop = y;
});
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
  const { keys, rows, off } = gradeAll();
  const allKeys = keys || {};
  const listLen = (S.opts.lista || []).length;
  const nq = Math.max(80 * 0, ...Object.values(allKeys).flatMap(k => Object.keys(k).map(Number)), 1);
  const wb = new ExcelJS.Workbook();
  wb.creator = T`Corrector Hoja de Burbujas ` + VERSION;
  const ws = wb.addWorksheet(T`Resultados`, { views: [{ state: 'frozen', xSplit: 2, ySplit: 1 }] });
  const head = [T`Nº hoja`, T`Alumno/a`, T`Modelo`, T`NIA`, T`Código examen`, T`Aciertos`, T`Fallos`, T`En blanco`, T`Nota`, T`Revisar`, T`Archivo`];
  for (let q = 1; q <= nq; q++) head.push(T`P` + q);
  ws.addRow(head);
  ws.getRow(1).eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF222222' } }; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; });
  const colors = { ok: 'FFC6EFCE', bad: 'FFFFC7CE', blank: 'FFEDEDED', part: 'FFDDEBF7' };
  // una fila «No presentado» por cada nº de hoja que falta: al pegar la columna Nota junto a la lista no se descuadra
  const nums = new Set(rows.map(r => r.hoja).filter(h => h));
  const all = rows.slice();
  if (nums.size) {
    const lo = Math.min(...nums), pack = off + 1, start = (lo - pack <= 3 || listLen) ? pack : lo;   // faltan los primeros de la lista
    for (let h = start; h <= Math.max(Math.max(...nums), off + listLen); h++) if (!nums.has(h))
      all.push({ hoja: h, modelo: '', nia: '', codigo: '', aciertos: null, fallos: null, blanco: null, nota: null,
        revisar: ['No presentado'], archivo: '', respuestas: {}, detalle: {}, dudas: {}, manual: {}, falta: true, id: 0, alumno: nameFor(h, off) });
    all.sort((a, b) => (a.hoja == null) - (b.hoja == null) || (a.hoja || 0) - (b.hoja || 0) || a.id - b.id);
  }
  for (const r of all) {
    const man = Object.keys(r.manual || {});
    const vals = [r.hoja, r.alumno || '', r.modelo, r.nia, r.codigo, r.aciertos, r.fallos, r.blanco, r.nota,
      r.revisar.map(tr).concat(man.length ? [T`corregidas a mano: ` + man.join(', ')] : []).join('; '), r.archivo];
    for (let q = 1; q <= nq; q++) vals.push((r.respuestas || {})[q] || '');
    const row = ws.addRow(vals);
    for (let q = 1; q <= nq; q++) {
      const c = row.getCell(11 + q), st = r.detalle[q];
      if (st) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors[st] } };
      if (r.dudas[q]) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } };
      c.alignment = { horizontal: 'center' };
    }
    if (r.falta) { for (let c = 1; c <= 11; c++) row.getCell(c).font = { italic: true, color: { argb: 'FF888888' } }; }
    else if (r.revisar.length) row.getCell(10).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } };
    row.getCell(9).numFmt = '0.00'; row.getCell(9).font = { bold: true };
  }
  [8, 26, 8, 11, 9, 9, 8, 9, 7, 40, 24].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  for (let q = 1; q <= nq; q++) ws.getColumn(11 + q).width = 4.5;
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: 11 + nq } };

  const ks = wb.addWorksheet(T`Claves`);
  const kh = [T`Modelo`, T`Nº preguntas`]; for (let q = 1; q <= nq; q++) kh.push(T`P` + q);
  ks.addRow(kh); ks.getRow(1).font = { bold: true };
  for (const [m, k] of Object.entries(allKeys).sort()) {
    const v = [m === 'U' ? T`Único` : m, Object.keys(k).length]; for (let q = 1; q <= nq; q++) v.push(k[q] || '');
    ks.addRow(v);
  }
  const lg = wb.addWorksheet(T`Leyenda`);
  const pasoTxt = { 0.01: T`sin redondear (2 decimales)`, 0.1: T`a 1 decimal`, 0.25: T`a cuartos (0,25)`, 0.5: T`a medios puntos (0,5)`, 1: T`a enteros` }[S.opts.paso] || (T`a múltiplos de ` + S.opts.paso);
  [[T`Nota`, T`(aciertos − penalización × fallos) / nº de preguntas de la clave × ${fmt(S.opts.sobre)} (mínimo 0), redondeada ${pasoTxt}`],
   [T`Penalización`, tr(OMR.penaltyLabel(S.penalty))],
   [T`Verde`, T`respuesta correcta`], [T`Rojo`, T`respuesta incorrecta`], [T`Gris`, T`en blanco`], [T`Azul`, T`solo parte de las correctas (según la opción elegida)`],
   [T`Amarillo`, T`revisar a mano: marca dudosa, tachadura o aviso`],
   [T`Alumno/a`, T`sale de la lista de clase (línea 1 = hoja 1); si no la pusiste, rellénala tú`],
   [T`Tachadas`, T`una burbuja rellena con una X grande encima no cuenta`],
   [T`Varias correctas`, T`marcarlas todas es acierto; marcar alguna incorrecta es fallo; ` + ({ exactas: T`hay que marcarlas todas (si marca solo parte, es fallo y resta)`, cualquiera: T`si marca solo parte, cuenta como acierto`, proporcional: T`si marca solo parte, suma la parte proporcional (sin restar)`, neutra: T`si marca solo parte, ni suma ni resta` }[S.opts.varias] || '')],
   [T`No presentado`, T`nº de hoja que falta entre los leídos: se deja la fila para que la lista no se descuadre`],
   [T`Hoja en blanco`, T`sin ninguna respuesta: nota 0, avisada y fuera de la media, por si el alumno/a no se presentó`],
   [T`Versión`, T`Corrector Hoja de Burbujas (web) v` + VERSION]].forEach(l => lg.addRow(l));
  lg.getColumn(1).width = 16; lg.getColumn(2).width = 90;
  const buf = await wb.xlsx.writeBuffer();
  const d = new Date();
  const name = T`resultados_test_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.xlsx`;
  return new File([buf], name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
$('#btnExcel').onclick = async () => {
  if (queued && !confirm(T`Aún quedan ${queued} hojas por leer y no saldrán en el Excel. ¿Descargarlo ya?`)) return;
  busy(T`Preparando el Excel…`);
  try {
    const f = await buildExcel();
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch (e) { toast(T`No se ha podido crear el Excel: ` + e.message, 4000); }
  busy('');
};
$('#btnShare').onclick = async () => {
  if (queued && !confirm(T`Aún quedan ${queued} hojas por leer y no saldrán en el Excel. ¿Compartirlo ya?`)) return;
  busy(T`Preparando el Excel…`);
  try {
    const f = await buildExcel();
    busy('');
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: T`Resultados del test` });
    else { toast(T`Este navegador no permite compartir archivos: lo descargo.`); $('#btnExcel').click(); }
  } catch (e) { busy(''); if (e.name !== 'AbortError') toast(T`No se ha podido compartir: ` + e.message, 4000); }
};
$('#btnNew').onclick = () => {
  if (S.sheets.length && !confirm(T`¿Empezar una corrección nueva? Se borrarán las hojas leídas (descarga antes el Excel si lo necesitas).`)) return;
  for (const r of revImages.values()) URL.revokeObjectURL(r.url);
  revImages.clear(); IDB.clear(); S.sheets = []; S.nextId = 1; save(); render();
};

// ------------------------------------------------------------------ botones de entrada
$('#btnPhoto').onclick = () => $('#inPhoto').click();
$('#btnFiles').onclick = () => $('#inFiles').click();
$('#inPhoto').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
$('#inFiles').onchange = e => { addFiles([...e.target.files]); e.target.value = ''; };
document.querySelectorAll('[data-idioma]').forEach(b => { b.onclick = () => { if (b.dataset.idioma !== LANG) setLang(b.dataset.idioma); }; });
$('#helpBtn').onclick = () => $('#dlgHelp').showModal();
$('#helpClose').onclick = () => $('#dlgHelp').close();

// arrastrar y soltar (en ordenador)
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles([...e.dataTransfer.files]); });
// avisar antes de cerrar o recargar si todavía hay hojas en cola (se perderían sin aviso)
window.addEventListener('beforeunload', e => { if (queued) { e.preventDefault(); e.returnValue = ''; } });

// ------------------------------------------------------------------ escáner continuo
const scan = { stream: null, running: false, stable: 0, waitRemoval: false, count: 0, timer: null };
async function startScan() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast(T`Este navegador no permite usar la cámara aquí. Usa «Hacer foto».`, 4000); return; }
  try {
    scan.stream = await navigator.mediaDevices.getUserMedia({ audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } });
  } catch (e) {
    const n = e && e.name;
    toast(n === 'NotAllowedError' || n === 'SecurityError'
      ? T`No hay permiso para usar la cámara. Actívalo en los ajustes del navegador (icono del candado › Permisos › Cámara) y vuelve a intentarlo, o usa «Hacer foto».`
      : n === 'NotFoundError' || n === 'OverconstrainedError' ? T`No se encuentra ninguna cámara. Usa «Fotos o PDF».`
      : n === 'NotReadableError' ? T`La cámara está ocupada por otra aplicación. Ciérrala y vuelve a intentarlo.`
      : T`No se ha podido abrir la cámara. Usa «Hacer foto» o «Fotos o PDF».`, 7000);
    return;
  }
  const v = $('#video'); v.srcObject = scan.stream; await v.play().catch(() => {});
  $('#scan').style.display = 'flex';
  scan.running = true; scan.stable = 0; scan.waitRemoval = false; scan.count = 0;
  $('#scanCount').textContent = '';
  scanMsg(T`Encuadra la hoja entera con sus 4 esquinas negras`);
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
      if (n < 3) { scan.waitRemoval = false; scanMsg(T`Pon la siguiente hoja`); }
    } else if (n === 4) {
      scan.stable++;
      if (scan.stable >= 2) { scan.stable = 0; scan.waitRemoval = true; await captureScan(); }
      else scanMsg(T`Quieto…`);
    } else { scan.stable = 0; scanMsg(n ? T`Se ven ${n} de las 4 esquinas` : T`Encuadra la hoja entera con sus 4 esquinas negras`); }
  }
  scan.timer = setTimeout(scanLoop, 300);
}
async function captureScan() {
  scanMsg(T`Leyendo…`);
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
  await enqueue(T`Cámara ` + new Date().toLocaleTimeString({ es: 'es-ES', va: 'ca-ES' }[LANG]), async () => c);
  const s = S.sheets.find(x => x.id >= before);
  if (!s) return;
  try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
  beep(s.role === 'error' ? 300 : 880);
  // en el escáner un fallo suele ser la hoja moviéndose: no se guarda en la lista, se vuelve a intentar
  if (s.role === 'error') { removeSheet(s.id, true); save(); render(); scanMsg(T`No se ha podido leer: ${esc(tr(s.res.error))}<br>Vuelve a encuadrarla`); scan.waitRemoval = false; return; }
  scan.count++; $('#scanCount').textContent = T`${scan.count} leídas`;
  if (s.role === 'clave') scanMsg(T`<span class="big">Clave${s.res.modelo && s.res.modelo !== '?' ? T` · modelo ` + s.res.modelo : ''}</span>Retírala y pon el primer examen`);
  else {
    const r = gradeAll().rows.find(x => x.id === s.id);
    scanMsg(T`<span class="big">Hoja ${s.res.hoja != null ? s.res.hoja : '?'} · ${fmt(r && r.nota)}</span>${r && r.revisar.length ? T`⚠ revisar · ` : ''}Retírala y pon la siguiente`);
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
  load(); restorePenalty(); restoreOpts();
  try {
    const ls = await Promise.all(['1.1_4', '1.1_5', '1.2_4', '1.2_5'].map(n => fetch(`layouts/layout_omr_v${n}.json`).then(r => r.json())));
    for (const L of ls) (L.template === 'OMR1.2' ? layouts12 : layouts)[L.options.length] = L;
  } catch (e) {}
  render();
  if (S.sheets.length) { toast(T`Recuperada la corrección anterior (${S.sheets.length} hojas)`); restoreImages(); }
  else IDB.clear();
  if ('serviceWorker' in navigator && window.isSecureContext) {
    const hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadSW) toast(T`Hay una versión nueva del corrector. Se usará al recargar la página (no se pierde la corrección).`, 6000);
    });
  }
})();
