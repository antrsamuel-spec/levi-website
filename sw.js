// Network first, cache as fallback, so edits show up immediately and the app still works offline.
const CACHE = "backseat-v2";
const FILES = ["./", "index.html", "css/style.css", "js/data.js", "js/core.js", "js/games.js", "js/app.js", "js/scene.js", "vendor/three.module.js", "vendor/three.core.js", "vendor/RoomEnvironment.js", "vendor/RoundedBoxGeometry.js", "vendor/grotesk.woff2", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
