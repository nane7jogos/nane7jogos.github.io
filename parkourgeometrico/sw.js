/* Service worker do Parkour Geométrico: cuida só desta pasta.
   Regras: cache com prefixo próprio, rede primeiro para os arquivos do jogo,
   no activate apaga SÓ caches com o próprio prefixo. Nunca toca em caches de outros jogos.
   Ao mudar qualquer arquivo importante, subir o número de VERSION. */
const PREFIX = 'parkourgeometrico-';
const VERSION = 'v1';
const CACHE = PREFIX + VERSION;
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Só arquivos desta pasta: rede primeiro (repassa o pedido original, como SeteCraft e Racha Nitro); sem internet, usa a cópia guardada.
  if (req.url.startsWith(self.registration.scope)) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
    );
  }
  // Qualquer outra coisa (outros jogos, outros sites): não mexe.
});
