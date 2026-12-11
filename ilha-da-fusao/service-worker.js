/* Ilha da Fusão — service worker
   Cache próprio, com prefixo "ilhafusao-": ao ativar, apaga SÓ os caches
   deste jogo. Arquivos próprios: rede primeiro, cache como reserva. */
var CACHE_NAME = "ilhafusao-v2";
var CACHE_PREFIX = "ilhafusao-";
var CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./%C3%8Dcone%20192%20%284%29.png",
  "./%C3%8Dcone%20512%20%283%29.png",
  "./%C3%8Dcone%20maskable%20%284%29.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_FILES);
    }).then(function () {
      return self.skipWaiting();
    }).catch(function () {
      /* Se algum arquivo falhar, o jogo continua funcionando online. */
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        /* Apaga apenas caches antigos DESTE jogo (mesmo prefixo). */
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
  /* Só trata arquivos do próprio jogo (mesma origem). */
  if (url.origin !== self.location.origin) return;
  /* Rede primeiro; sem internet, usa o cache como reserva. */
  event.respondWith(
    fetch(request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(request, copy);
        }).catch(function () {});
      }
      return response;
    }).catch(function () {
      return caches.match(request, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        if (request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return cached;
      });
    })
  );
});
