/* Idioma de la página. El código está escrito en español: T`texto ${dato}` devuelve el texto o su traducción
   de textos.js. Un solo programa para los tres idiomas. Se elige con ?lang=es|va|en, con los botones de abajo
   o según el idioma principal del navegador. */
'use strict';
const LANG_STORE = 'omr-idioma';
const LANG = (() => {
  const ok = v => ['es', 'va', 'en'].includes(v) ? v : null;
  const u = ok(new URLSearchParams(location.search).get('lang')); if (u) return u;
  try { const g = ok(localStorage.getItem(LANG_STORE)); if (g) return g; } catch (e) { /* sin almacenamiento */ }
  const nav = navigator.language || 'es';
  return /^ca\b/i.test(nav) ? 'va' : /^(es|gl|eu)\b/i.test(nav) ? 'es' : 'en';
})();
const TX = TEXTOS[LANG] || { ui: {}, msg: {}, html: {} };

function setLang(l) {          // la corrección en curso está guardada: se recupera al recargar
  try { localStorage.setItem(LANG_STORE, l); } catch (e) { /* sin almacenamiento */ }
  const u = new URL(location.href); u.searchParams.set('lang', l); location.replace(u);
}
const fillTx = (t, d) => t.split('{}').reduce((a, p, i) => a + d[i - 1] + p);
function T(parts, ...d) { const es = parts.join('{}'); return fillTx(TX.ui[es] != null ? TX.ui[es] : es, d); }

/* Traduce un mensaje ya compuesto (los del lector se guardan en español) buscando su patrón */
const TR = Object.entries(TX.msg).map(([es, t]) =>
  [new RegExp('^' + es.split('{}').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$', 's'), t]);
function tr(msg) {
  const m = String(msg == null ? '' : msg);
  for (const [rx, t] of TR) { const g = rx.exec(m); if (g) return fillTx(t, g.slice(1).map(tr)); }
  return m;
}

// el navegador devuelve «checked» como checked="" y los saltos de línea ya convertidos
const normHtml = s => s.replace(/=""/g, '').replace(/&#10;/g, ' ').replace(/\s+/g, ' ').trim();
const TXH = Object.fromEntries(Object.entries(TX.html).map(([k, v]) => [normHtml(k), v]));
const sinTraducir = [];
if (LANG !== 'es') {
  document.documentElement.lang = LANG === 'va' ? 'ca-ES-valencia' : LANG;
  for (const el of document.querySelectorAll('[data-t]')) {
    const es = normHtml(el.innerHTML);
    if (TXH[es] != null) el.innerHTML = TXH[es]; else sinTraducir.push(es);
  }
  document.title = document.querySelector('title').textContent;
  document.querySelector('link[rel=manifest]').href = `manifest.${LANG}.webmanifest`;
}
document.querySelectorAll('[data-idioma]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.idioma === LANG)));
