// SPDX-License-Identifier: MIT
// Offline: tenta a rede e cai no cache. Não interfere em /palavra-e-fe/ (tem service worker próprio).
const CACHE = 'mh-v7.3.0';
const ARQUIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/favicon.svg',
  'css/tokens.css',
  'css/app.css',
  'config/site.config.json',
  'config/packs/pt-BR-abnt-nr.json',
  'data/abaco-referencia.json',
  'data/acs-modulos.json',
  'data/comunidade.json',
  'data/faq.json',
  'data/glossario.json',
  'data/gridmaster-missions.json',
  'data/gridmaster-trilhas.json',
  'data/mutiroes.json',
  'data/social-missions.json',
  'data/transparencia.json',
  'data/trilhas.json',
  'data/trilhas-tecnicas.json',
  'js/core/ui.js',
  'js/portal.js',
  'gridmaster/app/app.js',
  'gridmaster/app/simulador.js',
  'gridmaster/engine/engine.js',
  'gridmaster/engine/expr.js',
  'gridmaster/engine/missions.js',
  'gridmaster/engine/receipt.js',
  'gridmaster/engine/sha256.js',
  'gridmaster/engine/solar.js',
  'mutiroes/js/mutiroes.js',
  'mutiroes/js/regras.js',
  'acs/acs.js',
  'biblioteca/biblioteca.js',
  'trilhas/trilhas.js',
  'gridmaster/',
  'gridmaster/index.html',
  'mutiroes/',
  'mutiroes/index.html',
  'acs/',
  'acs/index.html',
  'biblioteca/',
  'biblioteca/index.html',
  'trilhas/',
  'trilhas/index.html'
];

self.addEventListener('install', (e) => e.waitUntil(
  caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())
));

self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys()
    .then((n) => Promise.all(n.filter((k) => k.startsWith('mh-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== 'GET' ||
    !u.href.startsWith(self.registration.scope) ||
    u.href.startsWith(self.registration.scope + 'palavra-e-fe/') ||
    u.pathname.endsWith('admin.html')
  ) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request);
      if (r.ok) cache.put(e.request, r.clone()).catch(() => {});
      return r;
    } catch {
      return (await cache.match(e.request, { ignoreSearch: true })) || Response.error();
    }
  })());
});
