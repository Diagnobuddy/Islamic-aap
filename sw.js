// ============ SERVICE WORKER for Faizan e Sunnat PWA ============

const CACHE_NAME = 'faizan-sunnat-v13';
const URLS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/ui.js',
  './js/scene.js',
  './js/app.js',
  './js/prayer-times.js',
  './js/quran.js',
  './js/masjid.js',
  './js/tasbeeh.js',
  './js/qaza.js',
  './js/adhan.min.js',
  './data/hadith/daily.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// Install
self.addEventListener('install', event => {
  console.log('[SW] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Caching app shell');
      // 'reload' skips the browser's own cache, so an update never stores old files
      return cache.addAll(URLS_TO_CACHE.map(u => new Request(u, { cache: 'reload' }))).catch(err => {
        console.warn('[SW] Some files failed to cache:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate
self.addEventListener('activate', event => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys().then(names => {
      return Promise.all(
        names.filter(n => n !== CACHE_NAME).map(n => {
          console.log('[SW] Deleting old cache:', n);
          return caches.delete(n);
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch - app files: network first, so updates show at once. Data, icons, sound: cache first.
self.addEventListener('fetch', event => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;
  
  // Skip Google APIs and external
  const url = event.request.url;
if (url.includes('googleapis.com') || 
    url.includes('gstatic.com') || url.includes('google.com') ||
    url.includes('overpass-api.de') ||
    url.includes('nominatim') ||
    url.includes('aladhan.com') ||
    url.includes('ipapi.co') ||
    url.includes('ipwho.is') ||
    url.includes('ipify.org')) {
  return;
}
  
  const u = new URL(url);
  if (u.origin === location.origin && (event.request.mode === 'navigate' || /\.(js|css|html)$/.test(u.pathname))) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then(response => {
      if (response) return response;
      
      return fetch(event.request).then(networkResponse => {
        // Cache successful responses
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone).catch(() => {});
          });
        }
        return networkResponse;
      }).catch(() => {
        // Fallback for navigation requests
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});

// Newest file from the network; the saved copy if offline or slower than 4 seconds
async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const fresh = fetch(request.url, { cache: 'no-cache' }).then(res => {
    if (res.ok) cache.put(request, res.clone()).catch(() => {});
    return res;
  });
  const saved = await cache.match(request) || (request.mode === 'navigate' ? await cache.match('./index.html') : null);
  if (!saved) return fresh;
  fresh.catch(() => {});
  const slow = new Promise(resolve => setTimeout(() => resolve(saved), 4000));
  return Promise.race([fresh.then(res => res.ok ? res : saved, () => saved), slow]);
}

// Message handler for skip waiting
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});