// Update this version whenever the app shell or bundled assets change.
const CACHE = 'qtn-pwa-v1';
const ASSETS = ['./offline.html', './logo.png', './fonts/NotoSansSC-Variable.woff2'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('qtn-pwa-') && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request, {cache: 'no-store'}).catch(() =>
      caches.match(new URL('./offline.html', self.registration.scope).href)
    ));
    return;
  }
  const url = new URL(event.request.url);
  const cachedAsset = ASSETS.some(path => new URL(path, self.registration.scope).href === url.href);
  if (cachedAsset) event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
