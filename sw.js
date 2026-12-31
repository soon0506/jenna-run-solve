const CACHE_NAME = 'jenna-run-solve-v11';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/main.css',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './src/main.js',
  './src/state/store.js',
  './src/audio/sfx.js',
  './src/data/worlds.js',
  './src/data/catalog.js',
  './src/data/houseCatalog.js',
  './src/data/quizzes.js',
  './src/data/quizBanksExtra.js',
  './src/engine/coopCodes.js',
  './src/engine/runner.js',
  './src/render/avatarRenderer.js',
  './src/render/avatarHair.js',
  './src/render/avatarOutfits.js',
  './src/render/houseRenderer.js',
  './src/render/spriteAtlas.js',
  './src/render/furnitureArt.js',
  './src/render/jumpFx.js',
  './src/render/worldArt.js',
  './src/ui/hubView.js',
  './src/ui/worldMapView.js',
  './src/ui/shopView.js',
  './src/ui/houseView.js',
  './src/ui/quizModal.js',
  './src/ui/coopModal.js',
  './src/ui/profileModal.js',
  './src/ui/customStudioModal.js',
  './src/ui/dom.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
