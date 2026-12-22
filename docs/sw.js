/* Service worker: guarda la app para que funcione sin conexión. Cambia VERSION al publicar cambios. */
const VERSION = 'omr-web-1.8.0';
const FILES = [
  './', 'index.html', 'app.js', 'omr.js', 'worker.js', 'manifest.webmanifest',
  'idioma.js', 'textos.js', 'manifest.en.webmanifest', 'manifest.va.webmanifest',
  'layouts/layout_omr_v1.1_4.json', 'layouts/layout_omr_v1.1_5.json', 'layouts/layout_omr_v1.2_4.json', 'layouts/layout_omr_v1.2_5.json',
  'lib/opencv.js', 'lib/jsQR.js', 'lib/pdf.min.mjs', 'lib/pdf.worker.min.mjs', 'lib/exceljs.min.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
  // cache:'reload' = sin pasar por la caché HTTP del navegador: evita guardar archivos viejos en la versión nueva
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok && new URL(e.request.url).origin === location.origin) {
      const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
    }
    return r;
  })));
});
