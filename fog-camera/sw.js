// Saves the whole app on the first visit, then always opens it from the phone. Raise V after changing any file.
const V = 'fogview-test-1', FILES = ['./', 'app.webmanifest', 'icon-192.png', 'icon-512.png'];
const full = (f) => new URL(f, self.registration.scope).href;
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(V);
  await Promise.all(FILES.map(async (f) => {
    const r = await fetch(full(f), { cache: 'no-cache' });
    if (!r.ok || r.redirected) throw new Error(f + ' ' + r.status);
    await c.put(full(f), r);
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('fogview-') && k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), scope = self.registration.scope;
  if (e.request.method !== 'GET' || !u.href.startsWith(scope)) return;
  const key = e.request.mode === 'navigate' ? scope : u.origin + u.pathname;
  e.respondWith(caches.open(V).then((c) => c.match(key)).then((r) => r || fetch(e.request)));
});
