// Service Worker compatível com Safari iOS / iPadOS (WebKit Standalone WebApp)
// Evita respostas redirecionadas (response.redirected === true) que bloqueiam abertura na Tela de Início do iPhone.

const CACHE_NAME = 'aura-financas-glass-gold-v4.0.0';
const STATIC_ASSETS = [
  '/',
  '/styles.css',
  '/data.js',
  '/storage.js',
  '/charts.js',
  '/gemini.js',
  '/app.js',
  '/manifest.json',
  '/icon-180.png',
  '/icon-192.png',
  '/icon-512.png',
  '/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const asset of STATIC_ASSETS) {
        try {
          const response = await fetch(asset, { cache: 'reload', redirect: 'follow' });
          if (response && response.ok) {
            // Reconstruir resposta limpa (redirected = false) para compatibilidade total com WebKit/Safari iOS
            const body = await response.arrayBuffer();
            const cleanHeaders = new Headers(response.headers);
            const cleanResponse = new Response(body, {
              status: 200,
              statusText: 'OK',
              headers: cleanHeaders
            });
            await cache.put(asset, cleanResponse);
          }
        } catch {
          // Ignorar falha individual offline durante install
        }
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return null;
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Nunca interceptar chamadas externas (Firebase Firestore, Google Gemini, Google Fonts)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Navegação principal (abrir app no Safari / Tela de Início do iPhone): Network-First com fallback limpo sem redirect
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      (async () => {
        try {
          const netRes = await fetch(request, { redirect: 'follow' });
          if (netRes && netRes.ok) {
            const htmlBuffer = await netRes.arrayBuffer();
            const cleanNavResponse = new Response(htmlBuffer, {
              status: 200,
              statusText: 'OK',
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
            const cache = await caches.open(CACHE_NAME);
            cache.put('/', cleanNavResponse.clone());
            return cleanNavResponse;
          }
          return netRes;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const cachedRoot = await cache.match('/');
          if (cachedRoot) {
            const buf = await cachedRoot.arrayBuffer();
            return new Response(buf, {
              status: 200,
              statusText: 'OK',
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
          }
          return new Response('Offline', { status: 503 });
        }
      })()
    );
    return;
  }

  // Recursos estáticos locais (.css, .js, .png, .svg): Stale-While-Revalidate seguro
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url.pathname);

      const fetchPromise = fetch(request)
        .then(async (netRes) => {
          if (netRes && netRes.status === 200 && !netRes.redirected) {
            cache.put(url.pathname, netRes.clone());
          }
          return netRes;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })()
  );
});
