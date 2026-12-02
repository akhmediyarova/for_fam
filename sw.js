const CACHE = 'family-cinema-v8';

const ASSETS = [
  './',
  'index.html',

  // Styles
  'css/main.css',
  'css/base.css',
  'css/home.css',
  'css/modal.css',
  'css/responsive.css',
  'css/player.css',
  'css/profiles.css',
  'css/filters.css',

  // JavaScript modules
  'js/main.js',
  'js/storage.js',
  'js/movies.js',
  'js/details.js',
  'js/profiles.js',

  // Data and icons
  'movies.json',
  'manifest.webmanifest',
  'icons/icon-192.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});


self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  if (
    event.request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) {
    return;
  }

  
  if (url.pathname.endsWith('/movies.json')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(CACHE).then(cache => {
              cache.put(event.request, copy);
            });
          }

          return response;
        })
        .catch(() => caches.match(event.request))
    );

    return;
  }

  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
  );
});
