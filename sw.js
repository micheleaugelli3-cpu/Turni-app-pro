const CACHE_NAME = 'turniapp-pro-shell-v25';
const APP_SHELL = [
  './icons/apple-touch-icon.png',
  './',
  './index.html',
  './turni.css?v=1',
  './turni-theme.css?v=1',
  './turni-main.js?v=1',
  './turni-features.js?v=1',
  './turni-assistant.js?v=1',
  './beta-upgrades-6.4.js?v=19',
  './turni-core.js?v=1',
  './turni-payslip.js?v=1',
  './turni-storage.js?v=1',
  './prova-tutto.js?v=18',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './mascotte-cartoon/tino.svg',
  './mascotte-cartoon/capocantiere.svg',
  './mascotte-cartoon/tecnico.svg',
  './mascotte-cartoon/tecnica.svg',
  './mascotte-cartoon/cagnolino.svg',
  './mascotte-cartoon/gattino.svg',
  './mascotte-cartoon/volpe.svg',
  './mascotte-cartoon/leone.svg',
  './mascotte-cartoon/panda.svg',
  './mascotte-cartoon/dinosauro.svg',
  './mascotte-cartoon/astronauta.svg',
  './mascotte-cartoon/supereroe.svg',
  './mascotte-cartoon/mago.svg',
  './mascotte-cartoon/pompiere.svg',
  './mascotte-cartoon/esploratore.svg',
  './mascotte-cartoon/ranocchio.svg',
  './mascotte-cartoon/pinguino.svg',
  './mascotte-cartoon/orsetto.svg',
  './mascotte-cartoon/gufo.svg',
  './mascotte-cartoon/alieno.svg',
  './mascotte-cartoon/riccio.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('message', event => { if(event.data && event.data.type==='SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // CDN e OCR restano aggiornati online.
  // Per le pagine HTML prova sempre la rete: evita di mostrare una vecchia versione installata.
  if (request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match(request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }
  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() => caches.match('./index.html')))
  );
});
