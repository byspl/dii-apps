// Service worker: guarda la app en el celu para que funcione SIN internet.
// Cuando subas una versión nueva, cambiá el número de VERSION para que se actualice.
const VERSION = 'dii-v4';
const ARCHIVOS = [
  './',
  './index.html',
  './comun.js',
  './estadisticas.js',
  './inspecciones.js',
  './calculadora.js',
  './jspdf.umd.min.js',
  './inter_regular.ttf',
  './inter_medium.ttf',
  './inter_bold.ttf',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './favicon.png',
  './apple-touch-icon.png'
];
const OPCIONALES = [];

// Al instalar: guarda todos los archivos de la app
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(ARCHIVOS).then(() => Promise.all(OPCIONALES.map(f => c.add(f).catch(() => {})))))
      .then(() => self.skipWaiting())
  );
});

// Al activar: borra las copias de versiones viejas
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Al pedir un archivo:
//  - la página: primero intenta internet (para traer actualizaciones); si no hay, usa la copia
//  - lo demás: usa la copia guardada; si no está, la baja
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copia)); return r; })
        .catch(() => caches.match('./index.html'))
    );
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});
