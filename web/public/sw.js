/* Oris service worker: offline use, practice reminders (Web Push) and notification taps. */
const VERSION = 'oris-v1';
const PAGES = [
  '/',
  '/learn',
  '/studio',
  '/profile',
  '/library',
  '/tools/tuner',
  '/tools/metronome',
  '/tools/range-test',
  '/tools/warmups',
  '/tools/ear-training',
  '/tools/piano',
  '/tools/harmony',
  '/tools/riffs',
];
const ASSETS = ['/fonts/Ionicons.ttf', '/icons/icon-192.png', '/icons/badge-96.png', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      // One failed page mustn't stop the worker installing.
      .then((cache) => Promise.all([...ASSETS, ...PAGES].map((url) => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isStatic = (url) => url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/fonts/') || url.pathname.startsWith('/icons/');

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Fingerprinted build files and icons never change: cache first.
  if (isStatic(url)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Pages and route data: fresh when online, cached when offline.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
        if (hit) return hit;
        if (req.mode === 'navigate') return (await caches.match('/')) || Response.error();
        return Response.error();
      }),
  );
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'Time to sing 🎤';
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || 'A short session counts. Open Oris and sing for 5 minutes.',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      tag: 'oris-reminder',
      data: { url: data.url || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || '/', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      const win = wins.find((w) => new URL(w.url).origin === self.location.origin);
      if (win) {
        return win.focus().then((w) => (w && 'navigate' in w ? w.navigate(target) : null));
      }
      return self.clients.openWindow(target);
    }),
  );
});
