// Server kecil Jelajah Kata: membagikan berkas game dan menyatukan catatan belajar. Tanpa paket tambahan.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SINI = path.dirname(fileURLToPath(import.meta.url)), APP = path.join(SINI, 'app');
const PORT = +process.env.PORT || 8080, DATA = process.env.DATA_DIR || path.join(SINI, 'data'), KODE = (process.env.KODE_KELUARGA || '').trim();
const aktif = KODE.length >= 12;
if (!aktif) console.warn('KODE_KELUARGA belum diisi atau kurang dari 12 karakter: game berjalan, tetapi penyamaan antar-HP dimatikan.');

// --- berkas game: dibaca sekali ke memori ---
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml' };
const berkas = new Map(), sidik = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
function muat(dir, awal = '') { for (const f of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, f.name), u = awal + '/' + f.name; if (f.isDirectory()) muat(p, u); else if (JENIS[path.extname(f.name)]) berkas.set(u, fs.readFileSync(p)); } }
muat(APP);
// Daftar isi dan nomor versi PWA dihitung dari isi berkas, jadi tidak perlu diubah tangan setiap ada pembaruan.
const daftar = [...berkas.keys()].filter(u => u !== '/sw.js').sort(), versi = sidik(daftar.map(u => u + sidik(berkas.get(u))).join() + berkas.get('/sw.js'));
berkas.set('/sw.js', Buffer.from(berkas.get('/sw.js').toString().replace("'__VERSI__'", `'${versi}'`).replace("['__DAFTAR__']", JSON.stringify(daftar.map(u => [u === '/index.html' ? './' : u.slice(1), sidik(berkas.get(u))])))));
const siap = new Map([...berkas].map(([u, isi]) => { const e = path.extname(u), padat = ['.html', '.js', '.json', '.webmanifest', '.svg'].includes(e); return [u, { isi, gz: padat ? zlib.gzipSync(isi) : null, jenis: JENIS[e], tag: `"${sidik(isi)}"` }]; }));
const skrip = [...berkas.get('/index.html').toString().matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`).join(' ');
const KEPALA = {
  'Content-Security-Policy': `default-src 'self'; script-src 'self' ${skrip}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

// --- catatan belajar: satu baris per kejadian, hanya ditambah ---
const LEMBAR = path.join(DATA, 'kejadian.jsonl'), BATAS = 500_000, semua = [], punya = new Set();
if (aktif) {
  fs.mkdirSync(DATA, { recursive: true });
  if (fs.existsSync(LEMBAR)) for (const b of fs.readFileSync(LEMBAR, 'utf8').split('\n')) { if (!b) continue; try { const e = JSON.parse(b); if (!punya.has(e.id)) { punya.add(e.id); semua.push(e); } } catch { /* baris terpotong saat listrik mati: lewati */ } }
  if (fs.existsSync(LEMBAR) && fs.statSync(LEMBAR).size && !fs.readFileSync(LEMBAR, 'utf8').endsWith('\n')) fs.appendFileSync(LEMBAR, '\n');
}
const TIPE = new Set(['jawab', 'level', 'baca', 'mulai', 'tulis', 'dengar', 'reset']);
const sah = e => e && typeof e === 'object' && !Array.isArray(e) && typeof e.id === 'string' && /^[a-z0-9]{6,40}$/.test(e.id) && Number.isFinite(e.w0) && Number.isInteger(e.d) && TIPE.has(e.t) && Object.keys(e).length <= 20 && Object.values(e).every(v => ['string', 'number', 'boolean'].includes(typeof v)) && JSON.stringify(e).length <= 600;
const aman = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(a).digest(), crypto.createHash('sha256').update(b).digest());
const kodeBenar = r => { try { return aman(decodeURIComponent(String(r.headers['x-kode'] || '')), KODE); } catch { return false; } };
const isiPermintaan = r => new Promise((ya, tidak) => { let n = 0; const a = []; r.on('data', c => { n += c.length; if (n > 2_000_000) { tidak(new Error('besar')); r.destroy(); } else a.push(c); }); r.on('end', () => ya(Buffer.concat(a).toString())); r.on('error', tidak); });

const kirim = (s, kode, isi, kepala = {}) => { s.writeHead(kode, { ...KEPALA, ...kepala }); s.end(isi); };
const json = (r, s, kode, x) => { const b = Buffer.from(JSON.stringify(x)), gz = b.length > 1000 && /\bgzip\b/.test(r.headers['accept-encoding'] || ''); kirim(s, kode, gz ? zlib.gzipSync(b) : b, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(gz ? { 'Content-Encoding': 'gzip' } : {}) }); };

async function api(r, s, u) {
  if (u.pathname === '/api/sehat') return json(r, s, 200, { sehat: true, versi });
  if (u.pathname !== '/api/kejadian') return json(r, s, 404, { pesan: 'tidak ada' });
  if (!aktif) return json(r, s, 503, { pesan: 'penyamaan dimatikan' });
  if (!kodeBenar(r)) { await new Promise(y => setTimeout(y, 600)); return json(r, s, 401, { pesan: 'kode salah' }); }
  if (r.method === 'GET') { let sejak = Math.trunc(+u.searchParams.get('sejak')) || 0; if (sejak < 0 || sejak > semua.length) sejak = 0; return json(r, s, 200, { nomor: semua.length, kejadian: semua.slice(sejak) }); }
  if (r.method !== 'POST') return json(r, s, 405, { pesan: 'tidak didukung' });
  let a; try { a = JSON.parse(await isiPermintaan(r)).kejadian; } catch { return json(r, s, 400, { pesan: 'isi tidak terbaca' }); }
  if (!Array.isArray(a)) return json(r, s, 400, { pesan: 'isi tidak terbaca' });
  const baru = []; for (const e of a) if (sah(e) && !punya.has(e.id)) { punya.add(e.id); baru.push(e); }
  if (semua.length + baru.length > BATAS) { baru.forEach(e => punya.delete(e.id)); return json(r, s, 507, { pesan: 'penuh' }); }
  if (baru.length) { try { const f = fs.openSync(LEMBAR, 'a'); try { fs.writeSync(f, baru.map(e => JSON.stringify(e)).join('\n') + '\n'); fs.fsyncSync(f); } finally { fs.closeSync(f); } } catch (e) { baru.forEach(e => punya.delete(e.id)); console.error('Gagal menyimpan:', e.message); return json(r, s, 500, { pesan: 'gagal menyimpan' }); } semua.push(...baru); }
  json(r, s, 200, { diterima: baru.length });
}

const server = http.createServer(async (r, s) => {
  try {
    const u = new URL(r.url, 'http://x'); if (u.pathname.startsWith('/api/')) return await api(r, s, u);
    if (!['GET', 'HEAD'].includes(r.method)) return kirim(s, 405, '');
    if (u.pathname === '/robots.txt') return kirim(s, 200, 'User-agent: *\nDisallow: /\n', { 'Content-Type': 'text/plain' });
    const f = siap.get(u.pathname === '/' ? '/index.html' : u.pathname); if (!f) return kirim(s, 404, 'Tidak ada', { 'Content-Type': 'text/plain; charset=utf-8' });
    const h = { 'Content-Type': f.jenis, 'Cache-Control': 'no-cache', ETag: f.tag, Vary: 'Accept-Encoding' }; if (r.headers['if-none-match'] === f.tag) return kirim(s, 304, null, h);
    const gz = f.gz && /\bgzip\b/.test(r.headers['accept-encoding'] || ''), isi = gz ? f.gz : f.isi; if (gz) h['Content-Encoding'] = 'gzip'; h['Content-Length'] = isi.length; kirim(s, 200, r.method === 'HEAD' ? null : isi, h);
  } catch (e) { console.error(e.message); if (!s.headersSent) kirim(s, 500, ''); else s.destroy(); }
});
server.requestTimeout = 30_000; server.headersTimeout = 10_000;
server.listen(PORT, () => console.log(`Jelajah Kata versi ${versi} berjalan di porta ${PORT}. Penyamaan antar-HP: ${aktif ? `aktif, ${semua.length} catatan` : 'mati'}.`));
for (const n of ['SIGTERM', 'SIGINT']) process.on(n, () => server.close(() => process.exit(0)) && server.closeAllConnections());
