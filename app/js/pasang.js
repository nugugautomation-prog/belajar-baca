// Pemasangan sebagai aplikasi (PWA) dan pembaruan versi. Tidak aktif di dalam artefak Claude.
const $ = i => document.getElementById(i);
let jalan = false, daftar = () => { };
export function siapkanPWA() {
  if (jalan) return; jalan = true;
  if (!aktif) return;
  daftar();
}
const aktif = !window.claude && !/claude/.test(location.hostname) && 'serviceWorker' in navigator && location.protocol.startsWith('http');
if (aktif) {
  const tambah = (rel, href) => document.head.append(Object.assign(document.createElement('link'), { rel, href })); tambah('manifest', 'manifest.webmanifest'); tambah('apple-touch-icon', 'ikon/ikon-180.png');
  const dibuka = () => !$('buka').hidden; let ajakan = null, ganti = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakan = e; $('pasang').hidden = false; });
  addEventListener('appinstalled', () => { $('pasang').hidden = true; });
  $('pasang').onclick = async () => { if (!ajakan) return; ajakan.prompt(); await ajakan.userChoice; ajakan = null; $('pasang').hidden = true; };
  // Versi baru dipakai hanya di layar pembuka, supaya permainan tidak terputus.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (ganti && dibuka()) location.reload(); });
  const pakai = w => { if (w && dibuka() && navigator.serviceWorker.controller) { ganti = true; w.postMessage('pakai'); } };
  daftar = () => {
  navigator.serviceWorker.register('sw.js').then(r => {
    pakai(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') pakai(w); }); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); });
  }).catch(e => console.warn('PWA:', e.message));
  };
  // HP yang sudah pernah memasang: periksa versi baru sejak awal. HP baru: tunggu game siap, supaya unduhan tidak berebut.
  if (navigator.serviceWorker.controller) siapkanPWA();
}
