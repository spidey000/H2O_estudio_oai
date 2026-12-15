/* The build fills in the version and the static application shell. Runtime media is cached on use. */
const VERSION = '__H2O_SHELL_VERSION__';
const SHELL = /* shell:start */ [] /* shell:end */;
const CACHE = 'h2o-shell-' + VERSION;
const MEDIA = 'h2o-media-v1';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(path => new Request(path, { cache: 'reload' })));
    // Let the next navigation use the complete update even if another tab is still open.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const cache of await caches.keys()) {
      if (cache.startsWith('h2o-shell-') && cache !== CACHE) await caches.delete(cache);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !['document', 'script', 'style', 'font', 'image', 'audio', ''].includes(request.destination) ||
      url.pathname.startsWith('/api/') || request.headers.has('Range')) return;
  event.respondWith((async () => {
    const shell = await caches.open(CACHE);
    if (request.mode === 'navigate') return await shell.match('/') ?? fetch(request);
    if (SHELL.includes(url.pathname)) return await shell.match(url.pathname) ?? fetch(request);
    const media = await caches.open(MEDIA);
    try {
      const response = await fetch(request);
      if (response.ok && response.status === 200) {
        try { await media.put(request, response.clone()); } catch { /* Optional media can exceed device storage. */ }
      }
      return response;
    } catch (error) {
      const cached = await media.match(request);
      if (cached) return cached;
      throw error;
    }
  })());
});
