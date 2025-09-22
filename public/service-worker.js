// Service Worker for NIMELSSA Voting Platform
const CACHE_NAME = 'nimelssa-voting-v4';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/icons/icon-16x16.png',
  '/icons/icon-32x32.png',
  '/icons/icon-48x48.png',
  '/icons/icon-72x72.png',
  '/icons/icon-96x96.png',
  '/icons/icon-120x120.png',
  '/icons/icon-128x128.png',
  '/icons/icon-144x144.png',
  '/icons/icon-152x152.png',
  '/icons/icon-180x180.png',
  '/icons/icon-192x192.png',
  '/icons/icon-384x384.png',
  '/icons/icon-512x512.png',
  '/icons/maskable-icon.png',
  '/icons/apple-touch-icon-120x120.png',
  '/icons/apple-touch-icon-152x152.png',
  '/icons/apple-touch-icon-167x167.png',
  '/icons/apple-touch-icon-180x180.png',
  '/splash/splash.css',
  '/src/output.css',
  '/src/main.tsx'
];

// Install a service worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Cache and return requests
self.addEventListener('fetch', event => {
  // Skip caching for API requests to Supabase and any dynamic content
  if (event.request.url.includes('supabase.co') || 
      event.request.url.includes('api') || 
      event.request.url.includes('rest/v1') ||
      event.request.url.includes('auth') ||
      event.request.url.includes('/vote/') ||  // Skip caching vote pages
      event.request.url.includes('/admin') ||  // Skip caching admin pages
      event.request.method !== 'GET' ||
      event.request.headers.get('cache-control') === 'no-cache') {
    // For dynamic requests, always go to network
    event.respondWith(fetch(event.request));
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return the cached response if found
        if (response) {
          return response;
        }
        
        // Clone the request because it's a one-time use stream
        const fetchRequest = event.request.clone();
        
        return fetch(fetchRequest)
          .then(response => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clone the response because it's a one-time use stream
            const responseToCache = response.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                // Only cache static assets, not API responses
                if (!fetchRequest.url.includes('supabase.co')) {
                  cache.put(event.request, responseToCache);
                }
              });
              
            return response;
          })
          .catch(error => {
            console.error('Fetch failed:', error);
            // Return a cached version if available as fallback
            return caches.match('/index.html');
          });
      })
  );
});

// Update service worker
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            // Delete old caches
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
