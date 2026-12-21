/* Lee las hojas fuera del hilo principal para que la página no se congele. */
importScripts('lib/opencv.js', 'lib/jsQR.js', 'omr.js');

let reader = null, cvm = null;

const ready = (async () => {
  let m = self.cv;
  if (m && typeof m.then === 'function' && !m.Mat) m = await m;
  if (!m.Mat) await new Promise(r => { m.onRuntimeInitialized = r; });
  cvm = m;
  const layouts = await Promise.all(['1.1_4', '1.1_5', '1.2_4', '1.2_5'].map(n => fetch(`layouts/layout_omr_v${n}.json`).then(r => r.json())));
  reader = OMR.createReader(cvm, layouts, { jsQR: self.jsQR });
  postMessage({ type: 'ready' });
})().catch(err => postMessage({ type: 'fatal', error: String(err && err.message || err) }));

function toGray(w, h, buf) {
  const rgba = cvm.matFromImageData({ data: new Uint8ClampedArray(buf), width: w, height: h });
  const g = new cvm.Mat();
  cvm.cvtColor(rgba, g, cvm.COLOR_RGBA2GRAY);
  rgba.delete();
  return g;
}

onmessage = async (e) => {
  await ready;
  const m = e.data;
  try {
    if (m.type === 'read') {
      const g = toGray(m.width, m.height, m.data);
      const res = reader.read(g);
      g.delete();
      const transfer = res.revision ? [res.revision.data.buffer] : [];
      postMessage({ type: 'read', id: m.id, res }, transfer);
    } else if (m.type === 'quick') {
      const g = toGray(m.width, m.height, m.data);
      const n = reader.quickMarkers(g);
      g.delete();
      postMessage({ type: 'quick', id: m.id, n });
    }
  } catch (err) {
    postMessage({ type: m.type, id: m.id, res: { error: 'error al leer la hoja: ' + (err && err.message || err) }, n: 0 });
  }
};
