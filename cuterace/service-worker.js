/* Cute Race (antes Corrida dos Bichinhos) — service worker na RAIZ do repositório.
   Cuida só deste jogo. Regras (CLAUDE.md da Nane7jogos):
   - cache com o prefixo próprio do jogo;
   - arquivos do jogo: rede primeiro (no-cache), cai para o cache sem internet;
   - arquivos externos (ex.: fontes do Google): cache primeiro;
   - no activate, apagar SÓ caches com o próprio prefixo;
   - nunca tocar em caches nem dados de outros jogos.
   Ao mudar qualquer arquivo importante, subir o número de VERSION. */
var PREFIX = 'cute-race-site-';
var VERSION = 'v1';
var CACHE = PREFIX + VERSION;
var CORE = ['./', './index.html', './manifest.webmanifest', 'https://nane7jogos.github.io/Corrida-dos-Bichinhos/icon-192.png', 'https://nane7jogos.github.io/Corrida-dos-Bichinhos/icon-512.png', 'https://nane7jogos.github.io/Corrida-dos-Bichinhos/icon-maskable-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // Um arquivo por vez: um arquivo que falhar não bloqueia os outros.
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) {
          return k.indexOf(PREFIX) === 0 && k !== CACHE;
        }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  // Arquivos deste jogo: rede primeiro; sem internet, usa a cópia guardada.
  if (req.url.indexOf(self.registration.scope) === 0) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(function (res) {
          if (res.ok) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
          }
          return res;
        })
        .catch(function () {
          return caches.match(req, { ignoreSearch: true })
            .then(function (hit) {
              return hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined);
            });
        })
    );
    return;
  }

  // Arquivos externos (fontes do Google): cache primeiro, depois a rede.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      });
    })
  );
});
