/* 由 scripts/generate-sw.mjs 自动生成，请勿手动修改。 */
const CACHE_NAME = "mustdo-1.2.0-7cd66f5c3753";
const PRECACHE_URLS = [
  "./",
  "./assets/index-C1X22jIt.js",
  "./assets/index-tj_aEGZX.css",
  "./icons/favicon-32.png",
  "./icons/favicon-64.png",
  "./icons/icon-120.png",
  "./icons/icon-152.png",
  "./icons/icon-167.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./robots.txt",
  "./splash/splash-1024x1366@2x.png",
  "./splash/splash-375x667@2x.png",
  "./splash/splash-375x812@3x.png",
  "./splash/splash-390x844@3x.png",
  "./splash/splash-393x852@3x.png",
  "./splash/splash-402x874@3x.png",
  "./splash/splash-414x896@2x.png",
  "./splash/splash-414x896@3x.png",
  "./splash/splash-428x926@3x.png",
  "./splash/splash-430x932@3x.png",
  "./splash/splash-440x956@3x.png",
  "./splash/splash-768x1024@2x.png",
  "./splash/splash-810x1080@2x.png",
  "./splash/splash-820x1180@2x.png",
  "./splash/splash-834x1194@2x.png"
];
const APP_SHELL = './index.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(PRECACHE_URLS);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('mustdo-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            await cache.put(request, response.clone());
          }
          return response;
        } catch {
          return (
            (await cache.match(request)) ||
            (await cache.match(APP_SHELL)) ||
            (await cache.match('./')) ||
            Response.error()
          );
        }
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return Response.error();
      }
    })(),
  );
});
