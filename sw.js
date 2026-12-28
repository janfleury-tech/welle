/* Welle – Service Worker: Offline-Start, Bilder, Mitteilungen.
 * Audio läuft absichtlich nie hier durch, sonst stört es das Spulen in Safari. */
const SHELL = 'welle-shell', IMG = 'welle-img', NAV = 'welle-nav', MAX_IMG = 150;
const FILES = ['./index.html', './manifest.webmanifest'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(SHELL);
  await Promise.all(FILES.map(async f => { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw Error(f); await c.put(f, r) }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (q.mode === 'navigate' && u.href.startsWith(self.registration.scope)) {
    // Sofort aus dem Speicher. Die App sucht selbst nach einer neuen Version und meldet sie.
    e.respondWith(caches.open(SHELL).then(c => c.match('./index.html')).then(r => r || fetch(q)));
  } else if (q.destination === 'image' && u.protocol === 'https:') {
    e.respondWith(image(e, q));
  } else if (u.origin === self.location.origin && q.destination === 'manifest') {
    e.respondWith(caches.match('./manifest.webmanifest').then(r => r || fetch(q)));
  }
});
async function image(e, q) {
  const c = await caches.open(IMG), hit = await c.match(q.url);
  if (hit) return hit;
  const r = await fetch(q);
  if (r.ok || r.type === 'opaque') {
    const copy = r.clone();
    e.waitUntil((async () => {
      try { await c.put(q.url, copy); const k = await c.keys(); for (const x of k.slice(0, Math.max(0, k.length - MAX_IMG))) await c.delete(x) } catch { /* Speicher voll: ohne Bildspeicher weiter */ }
    })());
  }
  return r;
}

self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json() } catch { /* leere Mitteilung */ }
  e.waitUntil(self.registration.showNotification(m.title || 'Welle', { body: m.body || 'Es gibt Neues.', data: m.data || null, tag: m.data?.g || undefined }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data;
  e.waitUntil((async () => {
    // Ziel zusätzlich ablegen: iOS öffnet beim Kaltstart manchmal nur die Startseite.
    if (d) await (await caches.open(NAV)).put('./ziel', new Response(JSON.stringify({ ...d, at: Date.now() })));
    const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))[0];
    if (w) { w.postMessage({ type: 'open' }); try { return await w.focus() } catch { /* dann neu öffnen */ } }
    return self.clients.openWindow('./index.html');
  })());
});
