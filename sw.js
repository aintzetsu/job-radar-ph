const CACHE_NAME = 'gatework-shell-v11';
const SHELL_ASSETS = [
  './',
  './index.html',
  './theme.css',
  './dashboard.css',
  './world-radar.css',
  './find-jobs.css',
  './tracker.css',
  './application.css',
  './account.css',
  './gatework-visuals.js',
  './manifest.webmanifest',
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache dynamic API endpoints (auth, sync, leaderboard, admin, snapshot)
  if (url.pathname.startsWith('/api/')) return;

  // Network-first for fresh code updates, falling back to cached shell offline
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
