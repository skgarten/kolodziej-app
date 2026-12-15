// Service Worker: macht die App installierbar und auf den Tablets auch ohne Internet startbar.
// Oberfläche: erst aus dem Netz, bei fehlender Verbindung aus dem Zwischenspeicher. Daten kommen aus der Datenbank
// bzw. offline aus dem Speicher des Tablets (siehe src/offline.js).
const CACHE = "kt-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("message", (e) => {
  const l = (e.data && e.data.sichern) || [];
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(l.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {})))));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match(new URL("./", location.href).href) : undefined))));
});
