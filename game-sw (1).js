/* Royal Chess offline cache: network first, cached copy when offline */
var C = 'royalchess-v4';
var FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './tajawal-400.woff', './tajawal-700.woff', './tajawal-900.woff'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () { }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  var isFont = /\.woff$/.test(new URL(e.request.url).pathname);
  if (isFont) { e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request).then(function (n) { var cp = n.clone(); caches.open(C).then(function (c) { c.put(e.request, cp); }); return n; }); })); return; }
  e.respondWith(fetch(e.request).then(function (r) {
    if (!r.ok) return caches.match(e.request).then(function (old) { return old || caches.match('./index.html').then(function (ix) { return ix || r; }); });
    var cp = r.clone(); caches.open(C).then(function (c) { c.put(e.request, cp); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('./index.html'); }); }));
});
