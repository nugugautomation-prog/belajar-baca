// Menyimpan seluruh game di HP supaya bisa dimainkan tanpa internet. VERSI dan DAFTAR diisi otomatis oleh server.mjs.
const VERSI = '__VERSI__', DAFTAR = ['__DAFTAR__'], GUDANG = 'jelajah-kata-' + VERSI;
// Berkas yang isinya sama dengan versi lama disalin saja, sisanya diunduh empat-empat dan diulang bila gagal.
async function isi() {
  const baru = await caches.open(GUDANG), lama = await Promise.all((await caches.keys()).filter(k => k.startsWith('jelajah-kata-') && k !== GUDANG).map(k => caches.open(k))), antre = [...DAFTAR];
  const satu = async ([u, tanda]) => {
    const cocok = r => r && r.headers.get('ETag') === `"${tanda}"`; if (cocok(await baru.match(u))) return;
    for (const c of lama) { const r = await c.match(u); if (cocok(r)) return baru.put(u, r); }
    for (let n = 1; ; n++) {
      try { const r = await fetch(u, { cache: n > 1 ? 'reload' : 'no-cache', signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.blob(); return await baru.put(u, new Response(b, { headers: r.headers })); }
      catch (e) { if (n >= 5) throw e; await new Promise(y => setTimeout(y, 1000 * n)); }
    }
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (antre.length) await satu(antre.shift()); }));
}
self.addEventListener('install', e => e.waitUntil(isi()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('jelajah-kata-') && k !== GUDANG) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'pakai') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  e.respondWith((async () => { const c = await caches.open(GUDANG); return (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request); })());
});
