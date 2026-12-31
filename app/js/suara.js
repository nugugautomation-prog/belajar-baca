// Pemutar suara: berkas narator, rekaman orang tua, dan efek kecil buatan sendiri.
import { ambil, ambilJson } from './ambil.js';
// Suara Kak Ceria disimpan per paket (satu berkas berisi banyak potongan); peta.json mencatat letak tiap potongan.
const PAKET = {}, LETAK = {}, HURUF = [...'abcdefghijklmnopqrstuvwxyz', 'ng', 'ny'].map(h => 'h-' + h);
export const ada = k => !!(tukar[k] || siap[k] || LETAK[k]);

let ctx, induk;
const mentah = {}, siap = {}, tukar = {}; // tukar: rekaman pengganti
let aktif = null, giliran = 0, narator = false;
export const setNarator = x => { narator = x; if (!x) diam(); };

// --- rekaman pengganti disimpan di HP ini ---
const db = () => new Promise((ya, tidak) => {
  const r = indexedDB.open('jelajah-suara', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('suara');
  r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error);
});
async function gudang(mode, kerja) {
  const d = await db();
  return new Promise((ya, tidak) => {
    const t = d.transaction('suara', mode), r = kerja(t.objectStore('suara'));
    t.oncomplete = () => ya(r?.result); t.onerror = () => tidak(t.error);
  });
}

// Muat paket yang dibutuhkan dulu; paket lain menyusul di belakang layar. Suara yang gagal dimuat tidak menghentikan game.
export let lanjutkan = async () => { }; // paket suara berikutnya, dimuat setelah game siap
export async function muatBerkas(tahap, kabar) {
  try {
    const peta = await ambilJson('suara/peta.json'); let n = 0;
    for (const p in peta) for (const k in peta[p]) LETAK[k] = [p, ...peta[p][k]];
    // nama huruf yang bunyinya sama dengan suku kata: bé, cé, té, ha, ka. Rekaman nama huruf, bila ada, dipakai lebih dulu.
    for (const [h, q] of [['b', 'be'], ['c', 'ce'], ['t', 'te'], ['h', 'ha'], ['k', 'ka']]) LETAK['h-' + h] ||= LETAK['s-' + q];
    for (const h of 'dgpjwyfv') LETAK['s-' + h + 'e'] ||= LETAK['h-' + (h === 'f' ? 'v' : h)]; // dé, gé, pé, jé, wé, yé, fé: nama hurufnya sama dengan suku katanya
    LETAK['k-mi'] ||= LETAK['s-mi']; // kata satu suku: suaranya sama dengan suku katanya
    const muat = async p => { mentah[p] = await ambil(`suara/${p}.mp3`); if (ctx) await urai(p); };
    const semua = Object.keys(peta), dulu = semua.filter(p => !p.startsWith('tahap') || +p.slice(6) <= tahap + 1), nanti = semua.filter(p => !dulu.includes(p));
    await Promise.all(dulu.map(p => muat(p).catch(e => console.warn(e.message)).then(() => kabar(++n / dulu.length))));
    lanjutkan = async () => { for (const p of nanti) await muat(p).catch(e => console.warn(e.message)); };
  } catch (e) { console.warn(e.message); }
}
async function urai(p) {
  if (PAKET[p] || !mentah[p]) return; const isi = mentah[p]; mentah[p] = null;
  PAKET[p] = await ctx.decodeAudioData(isi); for (const k in LETAK) if (LETAK[k][0] === p) siap[k] = { b: PAKET[p], a: LETAK[k][1], d: LETAK[k][2] };
}

// Dipanggil dari ketukan pertama, karena browser melarang suara sebelum itu.
export async function nyalakan() {
  if (ctx) return ctx.resume();
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  induk = ctx.createGain(); induk.connect(ctx.destination);
  ctx.resume();
  await Promise.all(Object.keys(mentah).map(p => urai(p).catch(e => console.warn(e.message))));
  await muatPengganti().catch(() => {});
}
async function muatPengganti() {
  const kunci = await gudang('readonly', s => s.getAllKeys());
  const isi = await gudang('readonly', s => s.getAll());
  for (let i = 0; i < (kunci || []).length; i++) {
    try { tukar[kunci.at(i)] = potongan(await ctx.decodeAudioData(isi.at(i).slice(0))); } catch { /* rekaman rusak: tetap pakai bawaan */ }
  }
}
// Potong bagian sunyi di depan dan belakang, lalu samakan kerasnya.
function rapikan(b) {
  const d = b.getChannelData(0); let p = 0;
  for (const x of d) p = Math.max(p, Math.abs(x));
  if (!p) return b;
  let a = 0, z = d.length - 1;
  while (a < z && Math.abs(d.at(a)) < p * .05) a++;
  while (z > a && Math.abs(d.at(z)) < p * .05) z--;
  a = Math.max(0, a - b.sampleRate * .01 | 0); z = Math.min(d.length, z + b.sampleRate * .04 | 0);
  const h = ctx.createBuffer(1, z - a, b.sampleRate), o = h.getChannelData(0);
  for (let i = a; i < z; i++) o[i - a] = d[i] / p * .7;
  return h;
}
const potongan = b => { const h = rapikan(b); return { b: h, a: 0, d: h.duration }; };
export async function pasangRekaman(berkas) {
  let masuk = 0; const ditolak = [];
  for (const f of berkas) {
    const k = f.name.toLowerCase().replace(/\.[^.]+$/, '');
    if (!LETAK[k] && !HURUF.includes(k)) { ditolak.push(f.name); continue; }
    try {
      const isi = await f.arrayBuffer();
      if (ctx) tukar[k] = potongan(await ctx.decodeAudioData(isi.slice(0)));
      await gudang('readwrite', s => s.put(isi, k)); masuk++;
    } catch { ditolak.push(f.name); }
  }
  return { masuk, ditolak };
}
export async function hapusRekaman() {
  await gudang('readwrite', s => s.clear());
  for (const k in tukar) delete tukar[k];
}

const tunggu = ms => new Promise(r => setTimeout(r, ms));
function mainkan(k, laju = 1) {
  return new Promise(ya => {
    const s = ctx.createBufferSource(), { b, a, d } = tukar[k] || siap[k]; s.buffer = b; s.playbackRate.value = laju; s.connect(induk);
    s.onended = ya; aktif = { s, ya }; s.start(0, a, d);
    setTimeout(ya, d / laju * 1000 + 400); // cadangan bila onended tidak datang
  });
}
export function diam() {
  giliran++;
  if (aktif) { try { aktif.s.stop(); } catch { } aktif.ya(); aktif = null; }
  document.getElementById('telinga').classList.remove('bicara');
}
// Putar beberapa berkas berurutan. Hasil false berarti dipotong ucapan yang lebih baru.
export async function ucap(daftar, { laju = 1, jeda = 90 } = {}) {
  diam(); const g = giliran;
  if (!narator || !ctx) return true;
  document.getElementById('telinga').classList.add('bicara');
  window.uji?.ucapan?.push(daftar.map(k => k && !(tukar[k] || siap[k]) ? '(' + k + ')' : k).filter(Boolean).join(' '));
  for (const k of daftar.filter(k => k && (tukar[k] || siap[k]))) {
    await mainkan(k, laju); if (g !== giliran) return false;
    await tunggu(jeda); if (g !== giliran) return false;
  }
  document.getElementById('telinga').classList.remove('bicara');
  return true;
}
export const bunyi = m => m.length === 1 ? 'h-' + m : 's-' + m;

// --- efek kecil ---
function nada(f, t, lama, { jenis = 'sine', keras = .16, ke = f } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), w = ctx.currentTime + t;
  o.type = jenis; o.frequency.setValueAtTime(f, w); o.frequency.exponentialRampToValueAtTime(ke, w + lama);
  g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(keras, w + .012); g.gain.exponentialRampToValueAtTime(.0008, w + lama);
  o.connect(g).connect(induk); o.start(w); o.stop(w + lama + .03);
}
export const efek = {
  sentuh: () => nada(420, 0, .09, { jenis: 'triangle', keras: .09 }),
  tepat: () => [523, 659, 784].forEach((f, i) => nada(f, i * .08, .35, { jenis: 'triangle', keras: .12 })),
  pantul: () => nada(260, 0, .22, { ke: 170, keras: .11 }),
  terbang: () => nada(150, 0, .7, { jenis: 'triangle', ke: 520, keras: .07 }),
  retak: () => [900, 1250, 760].forEach((f, i) => nada(f, i * .05, .06, { jenis: 'square', keras: .035 })),
  putar: () => nada(95, 0, 1.6, { jenis: 'triangle', ke: 60, keras: .1 }),
  lonceng: () => [1047, 1568, 2093].forEach((f, i) => nada(f, i * .02, 1.2, { keras: .06 })),
  menang: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nada(f, i * .13, .4, { jenis: 'triangle', keras: .12 })),
};

export const periksa = () => Object.entries(siap).map(([k, { b, a, d }]) => { const x = b.getChannelData(0), r = b.sampleRate, p = (i, j) => { let m = 0; for (let n = Math.max(0, i * r | 0); n < Math.min(x.length, j * r); n++) m = Math.max(m, Math.abs(x.at(n))); return m; }; return [k, p(a - .02, a + .012), p(a, a + d), p(a + d - .012, a + d + .02)]; });
