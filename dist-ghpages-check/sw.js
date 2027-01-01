// Aura Mobile Solutions Service Worker
// Caches ONLY static shell assets and fonts. NEVER caches API, payment, or auth requests.
// Uses registration scope so it works cleanly at both "/" and subpath deployments (e.g. GitHub Pages).

const CACHE_NAME = 'aura-shell-v2';
const SCOPE_URL = new URL(self.registration.scope);
const BASE_PATH = SCOPE_URL.pathname.endsWith('/') ? SCOPE_URL.pathname : `${SCOPE_URL.pathname}/`;
const SHELL_ROOT = BASE_PATH;
const STATIC_ASSETS = [
  SHELL_ROOT,
  `${BASE_PATH}manifest.webmanifest`,
  `${BASE_PATH}pwa-192x192.png`,
  `${BASE_PATH}pwa-512x512.png`,
  `${BASE_PATH}apple-touch-icon.png`,
];

function shouldBypassCache(url) {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;

  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  // Never cache backend APIs, payments, auth, or live database traffic.
  if (path.startsWith('/api/') || path.includes('/api/')) return true;
  if (path.endsWith('/sw.js')) return true;
  if (host.includes('paystack')) return true;
  if (host.includes('firebase')) return true;
  if (host.includes('firestore.googleapis.com')) return true;
  if (host.includes('identitytoolkit.googleapis.com')) return true;
  if (host.includes('securetoken.googleapis.com')) return true;
  if (host.includes('accounts.google.com')) return true;

  // Never cache videos (large byte-range media).
  if (path.startsWith('/videos/') || path.includes('/videos/')) return true;

  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (shouldBypassCache(url)) return;

  // Network-first for HTML navigations so users always receive fresh app updates.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(SHELL_ROOT, copy));
          }
          return response;
        })
        .catch(() => caches.match(SHELL_ROOT).then((cached) => cached || Response.error())),
    );
    return;
  }

  // Same-origin static assets & Google Fonts: stale-while-revalidate.
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont =
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  if (isSameOrigin || isGoogleFont) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response.ok && (response.type === 'basic' || response.type === 'cors')) {
              const copy = response.clone();
              void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);

        return cached || networkFetch;
      }),
    );
  }
});
