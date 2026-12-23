const CACHE_NAME = 'basquiat-rebirth-v2';

const CORE_ASSETS = [
  '/rebirth/',
  '/rebirth/index.html',
  '/rebirth/styles.css',
  '/rebirth/engine.js',
  '/rebirth/sfx.js',
  '/rebirth/poster.js',
  '/rebirth/app.js',
  '/rebirth/manifest.webmanifest',
  '/rebirth/icon.svg',
  '/rebirth/data/eras.json',
  '/rebirth/data/tags.json',
  '/rebirth/data/talents.json',
  '/rebirth/data/relics.json',
  '/rebirth/data/endings.json',
  '/rebirth/data/events-act1.json',
  '/rebirth/data/events-act2.json',
  '/rebirth/data/events-act3.json',
  '/rebirth/data/events-act4.json',
  '/rebirth/data/events-act5.json',
  '/rebirth/data/events-blackswan.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_ASSETS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('basquiat-rebirth-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith('/rebirth')) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const fallback = await caches.match('/rebirth/index.html');
          if (fallback) return fallback;
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
