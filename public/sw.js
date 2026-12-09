/* The build fills in the version and the static application shell. Runtime media is cached on use. */
const VERSION = '106775251bd3e7b676e1';
const SHELL = ["/","/app.js","/choice-distractors.js","/choice-revisions.js","/curriculum.js","/english-extra.js","/english-missions.js","/english-positions.js","/english-units.js","/english-view.js","/english.js","/exam-view.js","/exams.js","/expert-feedback.js","/indexeddb-store.js","/mark.svg","/medal-edits.js","/mission-ui.js","/mission.css","/model.js","/practice-view.js","/practice.css","/runner-assets.js","/runner-audio-clips.js","/runner-audio.js","/runner-challenges.js","/runner-fallback.js","/runner-family.js","/runner-formation.js","/runner-model.js","/runner-overlays.js","/runner-road.js","/runner-scene.js","/runner-track.js","/runner-view.js","/runner-world.js","/runner.css","/stark-ui.css","/stark-ui.js","/styles.css","/sync-budget.js","/sync-conflicts.js","/sync-manager.js","/sync-queue.js","/tiered-choices.js","/topic-questions.js","/written-alternatives.js","/written-answers.js","/assets/inter.woff2","/assets/barlow-condensed-800.woff2"];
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
