import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'docs');
const packageJson = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));

function walk(directory) {
  return readdirSync(directory).flatMap((name) => {
    const fullPath = join(directory, name);
    return statSync(fullPath).isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const files = walk(distDir)
  .filter((file) => !file.endsWith(`${sep}sw.js`) && !file.endsWith(`${sep}.nojekyll`))
  .sort();

if (files.length === 0) {
  throw new Error('docs 目录为空，请先执行 vite build。');
}

const hash = createHash('sha256');
for (const file of files) {
  hash.update(relative(distDir, file).split(sep).join('/'));
  hash.update(readFileSync(file));
}

const cacheName = `mustdo-${packageJson.version}-${hash.digest('hex').slice(0, 12)}`;
const precache = [
  './',
  ...files.map((file) => `./${relative(distDir, file).split(sep).join('/')}`),
];

const serviceWorker = `/* 由 scripts/generate-sw.mjs 自动生成，请勿手动修改。 */
const CACHE_NAME = ${JSON.stringify(cacheName)};
const PRECACHE_URLS = ${JSON.stringify(precache, null, 2)};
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
`;

writeFileSync(resolve(distDir, 'sw.js'), serviceWorker, 'utf8');
console.log(`Service Worker 已生成：${cacheName}，预缓存 ${precache.length} 个资源。`);
