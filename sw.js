const CACHE_VERSION = "calma-dominio-pro-v1.1.0";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./icon.svg"
];

const CHAPTER_ASSETS = [
  "./data/cap1.js",
  "./data/cap2.js",
  "./data/cap3.js",
  "./data/cap4.js",
  "./data/cap5.js",
  "./data/cap6.js",
  "./data/cap7.js",
  "./data/cap8.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return cache.addAll(CORE_ASSETS).then(function () {
        return Promise.all(
          CHAPTER_ASSETS.map(function (url) {
            return fetch(url, { cache: "no-cache" })
              .then(function (res) {
                if (res && res.ok) return cache.put(url, res);
              })
              .catch(function () {});
          })
        );
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_VERSION; })
          .map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url = new URL(req.url);
  if (url.pathname.slice(-4) === ".mp3" || url.pathname.indexOf("/audio/") !== -1 || req.headers.has("range")) {
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      var networkFetch = fetch(req)
        .then(function (res) {
          if (res && res.status === 200 && url.origin === self.location.origin) {
            var clone = res.clone();
            caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, clone); });
          }
          return res;
        })
        .catch(function () { return cached; });

      return cached || networkFetch;
    })
  );
});
