// Service worker da casca do SIGEO.
// Guarda só os arquivos desta casca (página, ícones, manifesto). Os dados e o SIGEO em si continuam no Google.
// Ao mudar qualquer arquivo da casca, aumente a VERSAO para os aparelhos baixarem a nova.
const VERSAO = 'casca-2';
const ARQUIVOS = ['./', 'index.html', 'instalar.html', 'manifest.webmanifest',
  'icones/icon-192.png', 'icones/icon-512.png', 'icones/icon-maskable-512.png',
  'icones/apple-touch-icon.png', 'icones/favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Só cuida dos arquivos da própria casca; tudo o que vai para o Google passa direto.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Rede primeiro (para pegar atualizações); sem internet, usa a cópia guardada.
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))
  );
});
