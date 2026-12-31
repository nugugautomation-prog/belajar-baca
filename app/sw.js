// Menyimpan seluruh game di HP supaya bisa dimainkan tanpa internet. VERSI dan DAFTAR diisi otomatis oleh server.mjs.
const VERSI = '__VERSI__', DAFTAR = ['__DAFTAR__'], GUDANG = 'jelajah-kata-' + VERSI;
self.addEventListener('install', e => e.waitUntil(caches.open(GUDANG).then(c => c.addAll(['./', ...DAFTAR].map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('jelajah-kata-') && k !== GUDANG) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'pakai') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  e.respondWith((async () => { const c = await caches.open(GUDANG); return (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request); })());
});
