const CACHE_NAME = 'biogen-shell-v2-1';
const APP_SHELL = ['./', './index.html', './styles.css', './app.js', './calculations.js', './manifest.webmanifest', './icons/biogen-192.png', './icons/biogen-512.png', './icons/biogen-maskable-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('biogen-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(req, copy)); }
    return response;
  }).catch(() => req.mode === 'navigate' ? caches.match('./') : new Response('Offline resource unavailable', { status: 503 }))));
});
