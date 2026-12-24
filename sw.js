/* SPDX-License-Identifier: AGPL-3.0-only — guaitaGBXML: cache offline (precàrrega + cache-first) */
const CACHE = 'guaitaGBXML-v0.14-l1';
const ASSETS = [
  './', 'index.html', 'app/guaitaGBXML.html', 'manifest.webmanifest',
  'pageCAT/index.html', 'pageCAT/ajuda.html', 'pagesENG/index.html', 'pagesENG/help.html',
  'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('index.html'))));
});
