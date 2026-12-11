const CACHE_VERSION = "calma-dominio-pro-v2.0.0";

const CORE_ASSETS = [
  "./",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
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

function cleanResponse(res) {
  if (!res || !res.redirected) return Promise.resolve(res);
  var headers = new Headers();
  res.headers.forEach(function (val, key) {
    headers.set(key, val);
  });
  return res.blob().then(function (body) {
    return new Response(body, {
      status: res.status || 200,
      statusText: res.statusText || "OK",
      headers: headers
    });
  });
}

self.addEventListener("install", function (event) {
  var rootScope = self.registration.scope;
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      var allUrls = CORE_ASSETS.concat(CHAPTER_ASSETS);
      return Promise.all(
        allUrls.map(function (relUrl) {
          var target = relUrl === "./" ? rootScope : relUrl;
          return fetch(target, { cache: "no-cache", redirect: "follow" })
            .then(function (res) {
              if (!res || !res.ok) return;
              return cleanResponse(res).then(function (clean) {
                return cache.put(target, clean);
              });
            })
            .catch(function () {});
        })
      );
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
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.slice(-4) === ".mp3" || url.pathname.indexOf("/audio/") !== -1 || req.headers.has("range")) {
    return;
  }

  /* Navegación principal (icono instalado en Android/iOS, ruta "/" o "/index.html"):
     servir siempre la raíz canónica sin flag redirected=true */
  var isHtmlNav =
    req.mode === "navigate" ||
    url.pathname === "/" ||
    url.pathname.slice(-11) === "/index.html";

  if (isHtmlNav) {
    var rootScope = self.registration.scope;
    event.respondWith(
      fetch(rootScope, { redirect: "follow" })
        .then(function (netRes) {
          if (netRes && netRes.ok) {
            return cleanResponse(netRes).then(function (clean) {
              var copy = clean.clone();
              caches.open(CACHE_VERSION).then(function (cache) {
                cache.put(rootScope, copy);
              });
              return clean;
            });
          }
          return caches.match(rootScope).then(cleanResponse);
        })
        .catch(function () {
          return caches.match(rootScope).then(function (cached) {
            if (cached) return cleanResponse(cached);
            return caches.match("./").then(cleanResponse);
          });
        })
    );
    return;
  }

  /* Recursos estáticos (CSS, JS, JSON, iconos): Cache-First con actualización en segundo plano */
  event.respondWith(
    caches.match(req).then(function (cached) {
      var networkFetch = fetch(req, { redirect: "follow" })
        .then(function (res) {
          if (res && res.status === 200) {
            return cleanResponse(res).then(function (clean) {
              var clone = clean.clone();
              caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, clone); });
              return clean;
            });
          }
          return res;
        })
        .catch(function () { return cached; });

      return cached ? cleanResponse(cached) : networkFetch;
    })
  );
});
