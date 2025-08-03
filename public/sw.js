// public/sw.js

const CACHE_NAME = 'my-voice-app-cache-v1';
const URLsToCache = [
  '/',
  '/favicon.ico',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  // Cache whisper & tts model files
  '/whisper/whisper.js',
  '/whisper/main.wasm',
  '/whisper/ggml-tiny.en.bin',
  '/tts/model.json',
  '/tts/config.json',
  '/tts/tts.bin',
];

self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching app shell and models');
      return cache.addAll(URLsToCache);
    })
  );
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  event.waitUntil(
    caches.keys().then((keyList) =>
      Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      )
    )
  );
  return self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only intercept GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((response) => {
      if (response) {
        // Serve from cache
        return response;
      }
      // Else fetch from network
      return fetch(event.request).catch(() => {
        // Offline fallback (optional)
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
      });
    })
  );
});
