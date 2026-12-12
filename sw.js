// Offline support: app shell is cached; translation requests always go to the network.
const VERSION = 'langreader-v62';
// The Piper voices, their runtime and the word-frequency list never change in place (a new version gets
// a new file name), so they're cache-first in a cache of their own that survives app updates.
const ASSETS = 'langreader-assets-v1';
const isAsset = (url) => /\/(voices|vendor|data)\//.test(url.pathname);
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/db.js', 'js/text.js', 'js/vocab.js', 'js/settings.js', 'js/services.js',
  'js/ui.js', 'js/stats.js', 'js/wordcard.js', 'js/reader.js', 'js/importer.js', 'js/dictionary.js', 'js/storage.js', 'js/bubble.js', 'js/curl.js', 'js/haptics.js', 'js/names.js', 'js/goals.js', 'js/difficulty.js', 'js/achievements.js', 'js/piper.js', 'js/tts-worker.js', 'js/freq.js', 'js/themes.js', 'js/statsview.js', 'js/srs.js', 'js/review.js', 'js/english.js', 'js/collections.js', 'js/sentences.js', 'js/training.js', 'js/trainview.js', 'js/drill.js', 'js/focus.js', 'js/mysentences.js', 'js/celebrate.js',
  'samples/sample.js', 'samples/stories.js', 'samples/packs/index.js', 'samples/packs/survival.js', 'samples/packs/partner.js', 'samples/packs/partner-plans.js', 'samples/packs/cafe.js', 'samples/packs/directions.js', 'samples/packs/shopping.js', 'samples/packs/small-talk.js', 'samples/packs/travel.js', 'samples/packs/feelings.js', 'samples/packs/not-understand.js', 'samples/series/index.js', 'samples/series/book.js', 'samples/series/01.js', 'samples/series/02.js', 'samples/series/03.js', 'samples/series/04.js', 'samples/series/05.js', 'samples/series/06.js', 'samples/series/07.js', 'samples/series/08.js', 'samples/series/09.js', 'samples/series/10.js', 'samples/hogwarts/index.js', 'samples/hogwarts/book.js', 'samples/hogwarts/01.js', 'samples/hogwarts/02.js', 'samples/hogwarts/03.js', 'samples/hogwarts/04.js', 'samples/hogwarts/05.js', 'samples/hogwarts-b1/index.js', 'samples/hogwarts-b1/book.js', 'samples/hogwarts-b1/01.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== ASSETS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network-first for same-origin files (so updates show up), falling back to the cache offline. `no-cache`
// makes the browser check with the server every time, instead of handing back its own stale HTTP-cached copy.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (isAsset(url)) {
    e.respondWith(caches.open(ASSETS).then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }))));
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
