/*
 * Service Worker — Relatório Diário de Campo
 * Deixa o app abrir sem internet depois do primeiro acesso com conexão.
 *
 * Estratégia:
 *  - Página (index.html): rede primeiro; sem rede, usa a cópia do cache.
 *    Assim, quando você sobe uma versão nova no GitHub Pages, ela chega na próxima abertura com internet.
 *  - Bibliotecas da CDN, fontes e ícones: cache primeiro (não mudam, versões fixas).
 *
 * Para forçar atualização geral, mude a versão em CACHE (ex.: 'rdc-v2').
 */
const CACHE = 'rdc-v4';

const LOCAIS = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];
const CDN = [
  'https://cdn.tailwindcss.com/3.4.16',
  'https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js',
  'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js',
  'https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.10/babel.min.js',
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://cdn.jsdelivr.net/npm/jspdf@3.0.3/dist/jspdf.umd.min.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all([
        ...LOCAIS.map((u) => c.add(u).catch(() => {})),
        // CDN de outra origem: guardada como resposta "opaque" (no-cors), suficiente para <script src>
        ...CDN.map((u) => c.add(new Request(u, { mode: 'no-cors' })).catch(() => {})),
      ])
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // verificação de versão do botão "Verificar atualizações": sempre direto na rede, nunca do cache
  if (new URL(req.url).searchParams.has('check')) return;

  // Navegação (abrir o app): rede primeiro, cache como reserva offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const cp = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', cp));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Demais arquivos: cache primeiro; o que vier da rede é guardado para a próxima vez
  e.respondWith(
    caches.match(req).then((hit) =>
      hit ||
      fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const cp = res.clone();
          caches.open(CACHE).then((c) => c.put(req, cp));
        }
        return res;
      })
    )
  );
});
