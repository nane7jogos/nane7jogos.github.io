/* Estúdio — service worker (v2)
   REGRA (lição do FASES): este cache usa o prefixo "estudio-" e a ativação
   só apaga caches "estudio-" antigos. NUNCA apaga caches de outros apps. */
var CACHE = "estudio-v2";
var CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];
var ICONES = ["./icon-192.png", "./icon-512.png", "./icon-180.png", "./icon-maskable-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(CORE).then(function () {
        // icones entram um a um: se algum ainda nao subiu, o resto nao quebra
        return Promise.all(ICONES.map(function (u) { return c.add(u).catch(function () {}); }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf("estudio-") === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      var rede = fetch(e.request).then(function (resp) {
        if (resp && resp.ok && new URL(e.request.url).origin === self.location.origin) {
          var copia = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        }
        return resp;
      }).catch(function () { return hit || caches.match("./index.html"); });
      return hit || rede;
    })
  );
});
