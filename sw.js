const C = "khata-v6";
const F = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(F.map(u => fetch(u, { cache: "reload" }).then(r => c.put(u, r))))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r.url, { cache: "no-cache" }).then(res => {
    const copy = res.clone();
    caches.open(C).then(c => c.put(r, copy));
    return res;
  }).catch(() => caches.match(r).then(h => h || caches.match("index.html"))));
});
