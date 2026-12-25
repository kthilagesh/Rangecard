// Range Card offline support: app files are cached so the app opens without signal.
const CACHE = "rangecard-v32";
const SHELL = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "emblem-720.jpg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  // guide videos stream from the network and are never cached
  if (u.origin === location.origin && u.pathname.endsWith(".mp4")) return;
  if (r.mode === "navigate" || (u.origin === location.origin && u.pathname.endsWith(".html"))) {
    // newest page when online, cached copy when offline; each page keeps its own copy
    const key = u.pathname.endsWith("videos.html") ? "videos.html" : u.pathname.endsWith("demo.html") ? "demo.html" : "index.html";
    e.respondWith(fetch(r, {cache: "no-cache"}).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(key, c)); return res; }).catch(() => caches.match(key)));
    return;
  }
  if (u.origin === location.origin || u.host.endsWith("fonts.googleapis.com") || u.host.endsWith("fonts.gstatic.com")) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === "opaque") { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })));
  }
});
