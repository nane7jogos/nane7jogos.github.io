/* Pontos de Amadurecimento — service worker
   Cache próprio, com prefixo "pontosamadurecimento-": ao ativar, apaga SÓ os
   caches deste aplicativo. Arquivos próprios: rede primeiro, cache como
   reserva para funcionar sem internet. */
var CACHE_NAME = "pontosamadurecimento-v12";
var CACHE_PREFIX = "pontosamadurecimento-";
var CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./Ícone 192 (1).png",
  "./Ícone 512 (1).png",
  "./Ícone maskable (1).png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_FILES);
    }).then(function () {
      return self.skipWaiting();
    }).catch(function () {
      /* Se algum arquivo falhar, o app continua funcionando online. */
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        /* Apaga apenas caches antigos DESTE app (mesmo prefixo). */
        if (name.indexOf(CACHE_PREFIX) === 0 && name !== CACHE_NAME) {
          return caches.delete(name);
        }
        return null;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  /* Só trata arquivos do próprio app (mesma origem). */
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(request).then(function (response) {
      var copy = response.clone();
      caches.open(CACHE_NAME).then(function (cache) {
        cache.put(request, copy);
      });
      return response;
    }).catch(function () {
      return caches.match(request, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        if (request.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      });
    })
  );
});
