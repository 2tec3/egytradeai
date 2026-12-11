// كاش بسيط: التطبيق كله ستاتيك، فبنخزنه مرة وبنشتغل من الكاش وبنحدّثه في الخلفية.
// كل كاشات التطبيق بادئتها "egy-trade-ai-" والتحديث بيمسح كاشات التطبيق القديمة بس،
// عشان ميمسحش كاش أي تطبيق تاني مستضاف على نفس الدومين.
const CACHE_PREFIX = 'egy-trade-ai-';
const CACHE = CACHE_PREFIX + 'v1';
const ASSETS = [
  './',
  './index.html',
  './assets/app.js',
  './assets/app.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              const copy = response.clone();
              cache.put(request, copy);
            }
            return response;
          })
          .catch(() => cached || cache.match('./index.html'));
        return cached || network;
      }),
    ),
  );
});
