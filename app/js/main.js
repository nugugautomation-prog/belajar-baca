// Alur level, tangga bantuan, pencatatan, peta kelompok huruf, dan area orang tua.
import { THREE, jeda, samakanKartu, muatGambar, svgGambar, rasioKartu } from './bantu3d.js';
import * as M from './mesin.js';
import { CONTOH, KELOMPOK, AKHIR, KATA, polos, VOKAL, AWAL, PEPET, PETUNJUK, belah, graf, labelKelompok, sebutKelompok } from './kurikulum.js';
import * as S from './suara.js';
import * as SK from './sinkron.js';
import { siapkanPWA } from './pasang.js';
import { palingLama } from './ambil.js';
import { KOLEKSI } from './model.js';
import { GORES, papanTulis } from './tulis.js';
import { buatAntariksa } from './antariksa.js';
import { buatDinosaurus } from './dinosaurus.js';
import { buatGasing } from './gasing.js';

const $ = i => document.getElementById(i);
const INFO = { antariksa: { awal: 'a', nama: 'Antariksa' }, dinosaurus: { awal: 'd', nama: 'Dinosaurus' }, gasing: { awal: 'g', nama: 'Gasing' } };
const AJAK = { antariksa: 'a', dinosaurus: 'd', gasing: 'g' };

// --- catatan belajar: kejadian hanya ditambah, status dihitung ulang dari sini ---
const DEPAN = 'jk1-', SETEL = 'jk-setelan';
const hariDari = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5), hariIni = () => hariDari(Date.now());
let kejadian = [], st = M.awal(), setel = { bacakan: true, narator: true, batas: 20, aktif: { planet: 0, dino: 0, gasing: 0 } };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
function hitungUlang() {
  kejadian.sort((a, b) => a.w0 - b.w0 || (a.id < b.id ? -1 : 1)); const hapus = kejadian.findLastIndex(e => e.t === 'reset'); // 'reset' menghapus semua yang terjadi sebelumnya, di semua HP
  if (hapus > 0) { const lama = new Set(kejadian.slice(0, hapus).map(e => e.d)); kejadian = kejadian.slice(hapus); for (const d of lama) simpanHari(d); }
  st = M.awal(); for (const e of kejadian) M.terapkan(st, e);
}
function simpanHari(d) { const a = kejadian.filter(e => e.d === d); if (a.length) tulis(DEPAN + d, a); else try { localStorage.removeItem(DEPAN + d); } catch { } }
function muatCatatan() {
  setel = { ...setel, ...baca(SETEL, {}) }; if (!setel.kakCeria) { setel.kakCeria = true; setel.narator = true; } // suara baru: nyalakan sekali kejadian = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(DEPAN)) kejadian.push(...baca(k, [])); } } catch { }
  hitungUlang();
}
let no = 0;
function catat(e) {
  const w0 = Date.now(), x = { id: w0.toString(36) + (no++ % 1296).toString(36) + Math.random().toString(36).slice(2, 5), w0, d: hariDari(w0), hp: SK.hpIni, ...e };
  kejadian.push(x); M.terapkan(st, x); simpanHari(x.d); return x;
}
const lembar = hp => { const o = {}; for (const e of kejadian) if (!e.hp || e.hp === hp) (o[e.d] ||= []).push(e); return o; };
const sahkan = e => e && typeof e.id === 'string' && Number.isFinite(e.w0) && Number.isInteger(e.d) && ['jawab', 'level', 'baca', 'mulai', 'tulis', 'dengar', 'reset'].includes(e.t) && (e.t !== 'dengar' || /^[a-z]{1,2}$/.test(e.x)) && (e.t !== 'jawab' || /^[hskc]:[a-z]{1,12}$/.test(e.m)) && (e.t !== 'mulai' || (e.g >= 0 && e.g <= AKHIR)) && (e.t !== 'baca' || KATA[e.kata]) && (e.t !== 'tulis' || GORES[e.x]);
function gabungkan(a) { const ada = new Set(kejadian.map(e => e.id)), batas = kejadian.find(e => e.t === 'reset')?.w0 || 0, baru = a.filter(e => sahkan(e) && !ada.has(e.id) && e.w0 > batas); if (baru.length) { kejadian.push(...baru); const hari = new Set(baru.map(e => e.d)); hitungUlang(); hari.forEach(simpanHari); } return baru.length; }
muatCatatan();

// --- panggung ---
const kanvas = $('panggung');
const gambar = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
let rasio = Math.min(devicePixelRatio || 1, 1.5), L = innerWidth, T = innerHeight, kini = null;
const V = new THREE.Vector3(), sinar = new THREE.Raycaster(), N = new THREE.Vector2(), bidang = new THREE.Plane(), titik = new THREE.Vector3();
const alat = {
  efek: S.efek, ucap: (d, o) => (d[0]?.startsWith('s-') || (d[0]?.startsWith('h-') && !VOKAL.includes(d[0].slice(2)))) ? Promise.resolve() : S.ucap(d, o), // hasil jawaban disebut di sebutan()
  jawab: p => terima?.(p), sentuh: () => { diamSejak = performance.now(); },
  layar(o, geser = 0, arah = 'x') { o.getWorldPosition(V); V[arah] += geser; V.project(kini.kam); return { x: (V.x + 1) / 2 * L, y: (1 - V.y) / 2 * T }; },
  // berapa piksel satu satuan dunia di dekat permainan
  raih: n => { const d = kini.kam.position.length(); return Math.max(46, n * T / (2 * d * Math.tan(kini.kam.fov * Math.PI / 360))); },
  potong(x, y) { N.set(x / L * 2 - 1, 1 - y / T * 2); sinar.setFromCamera(N, kini.kam); sinar.ray.intersectPlane(bidang, titik); return titik; },
  keDunia(x, y, z) { bidang.set(V.set(0, 0, 1), -z); return alat.potong(x, y); },
  keLantai(x, y, h) { bidang.set(V.set(0, 1, 0), -h); return alat.potong(x, y); },
};
let terima = null, diamSejak = 0, soalKini = null;
const dunia = {};

function ukur() { L = innerWidth; T = innerHeight; gambar.setPixelRatio(rasio); gambar.setSize(L, T, false); for (const d of Object.values(dunia)) d.atur(L / T); }
addEventListener('resize', () => { ukur(); if (!$('pilih').hidden) potret(); });

let lalu = 0; const bingkaiMs = [];
function putar(t) {
  requestAnimationFrame(putar); const ms = t - lalu; lalu = t;
  if (!kini || document.hidden) return;
  if (misi && ms < 400) { bingkaiMs.push(ms); if (bingkaiMs.length === 180 && rasio > 1 && rata(bingkaiMs) > 30) { rasio = 1; ukur(); } }
  kini.maju(Math.min(ms / 1000, .05)); samakanKartu(kini.adegan, kini.kam, T, tinggiKartu()); gambar.render(kini.adegan, kini.kam);
}
// Tinggi kotak huruf di layar: sekitar 1,5 cm di HP, sama untuk ketiga dunia.
let ukuranSoal = { n: 2, rasio: 1, gambar: false };
const tinggiKartu = () => {
  const { n, rasio, gambar: g } = ukuranSoal, tegak = L < T, u = tegak ? L / 390 : T / 390, lebar = tegak ? (n === 3 ? 116 : 170) : 130;
  return Math.min((g ? (tegak ? 124 : 108) : 98) * Math.min(u, 1.25), lebar * Math.min(u, 1.3) / rasio);
};
const rata = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);

// Gambar kartu dunia diambil dari dunianya sendiri.
function potret() {
  for (const [k, d] of Object.entries(dunia)) {
    const img = $('d-' + k).querySelector('img'), r = $('d-' + k).getBoundingClientRect(); if (!r.width) continue;
    gambar.setPixelRatio(1); gambar.setSize(r.width * 1.4, r.height * 1.4, false); d.atur(r.width / r.height * .9); d.maju(.016); gambar.render(d.adegan, d.kam); img.src = kanvas.toDataURL('image/jpeg', .86);
  }
  ukur();
}

const LAYAR = ['buka', 'pilih', 'buku', 'koleksi', 'tulis', 'belajar', 'level', 'misi', 'akhir', 'ortu'];
const tampil = id => LAYAR.forEach(x => { $(x).hidden = x !== id; });

// --- sentuhan ---
let jariId = null;
const TEPI = 14; // sentuhan yang berawal di tepi layar melengkung diabaikan
kanvas.addEventListener('pointerdown', e => {
  if (!misi || !kini || jariId !== null || e.clientX < TEPI || e.clientX > L - TEPI || e.clientY > T - TEPI / 2) return;
  jariId = e.pointerId; try { kanvas.setPointerCapture(jariId); } catch { } diamSejak = performance.now(); kini.jari('turun', e.clientX, e.clientY);
});
kanvas.addEventListener('pointermove', e => { if (e.pointerId === jariId) kini.jari('gerak', e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, e => { if (e.pointerId === jariId) { jariId = null; kini?.jari('naik', e.clientX, e.clientY); } });
addEventListener('contextmenu', e => e.preventDefault());

// --- misi ---
let misi = null; // { no, batal }
class Batal extends Error { }
const ulangSuara = { f: null, n: 0 };

// Ubah soal dari mesin belajar menjadi isi kartu untuk dunia.
function siapkan(q) {
  const teks = t => ({ teks: q.besar ? t.toUpperCase() : t });
  return { ...q, hero: q.mode === 'gabung' ? { teks: q.bawa } : null, opsi: q.pilihan.map(p => ({ p, isi: q.pasangan ? q.pasangan(p) : q.gambar ? { gambar: p } : teks(p) })), sesudah: p => q.mode === 'gabung' ? { teks: q.hasil(p) } : q.pasangan ? q.pasangan(p) : teks(p) };
}
// Kata pada gambar petunjuk, bila ada suaranya.
const kataGambar = p => { const k = p.kata.join(''); return 'k-' + ({ binta: 'bintang', pisa: 'pisang', uda: 'udang' }[p.kata[0]] || k); };
// Bunyi sebuah tulisan: vokal berdiri sendiri, konsonan lewat suku katanya.
const bunyi = x => x.length === 1 ? 'h-' + x : S.ada('h-' + x) ? 'h-' + x : 's-' + x;
const sukuAwal = p => 's-' + p.kata.join('-').split('-')[0];
// Eja suku kata: "ma, ditambah, ma, jadi, mama". Bila ada bagian tanpa suara, sebut katanya saja.
const ejaan = k => { const a = KATA[k]?.suku.map(bunyi) || [], e = a.flatMap((x, i) => i ? ['ditambah', x] : [x]); return a.length > 1 && a.every(S.ada) && KATA[k].kelompok !== PEPET ? [...e, 'jadi', 'k-' + k] : ['ini', 'k-' + k]; };
// Ucapan soal, selalu diputar sebelum pilihan muncul. Soal membaca tidak menyebut katanya, karena itu jawabannya.
function ajakan(s) {
  const p = s.petunjuk, x = s.m.slice(2), h = 'h-' + x;
  if (s.mode === 'kalimat') return ['baca-kalimat'];
  if (p.baca) return s.dibantu ? ['yang-ini', 'k-' + x] : ['baca-kata'];
  if (s.m[0] === 'h') { if (p.bentuk) return [s.dibantu ? 'yang-ini' : 'mana', h]; if (S.ada(h)) return s.dibantu ? ['yang-ini', h] : ['mana', h, kataGambar(p)]; return [kataGambar(p), sukuAwal(p), s.dibantu ? 'yang-ini' : 'mana']; }
  return s.dibantu ? ['yang-ini', bunyi(x)] : [kataGambar(p), s.mode === 'gabung' ? 'kita-buat' : 'mana', bunyi(x)];
}
// Setelah menjawab: sebut yang dipilih anak, lalu tunjukkan yang benar.
function sebutan(s, p, tepat, coba) {
  const x = s.m.slice(2), kata = kataGambar(s.petunjuk);
  if (s.mode === 'kalimat') { const k = p.split(' ').map(q => 'k-' + q); return tepat ? (k.every(S.ada) ? k : []) : ['coba-lagi']; }
  if (s.petunjuk.baca) return tepat ? ['k-' + p] : ['itu', 'k-' + p, ...(coba > 1 ? ejaan(x) : ['coba-lagi'])];
  if (s.m[0] === 'h' && !S.ada('h-' + x)) return tepat ? [s.petunjuk.bentuk ? '' : sukuAwal(s.petunjuk), s.petunjuk.bentuk ? '' : kata] : ['coba-lagi'];
  if (s.mode === 'gabung') { const j = 's-' + s.hasil(p); return tepat ? [j, kata] : S.ada(j) ? ['itu', j, 'yang-ini', bunyi(x)] : ['yang-ini', bunyi(x)]; }
  return tepat ? [bunyi(p), s.petunjuk.bentuk ? '' : kata] : S.ada(bunyi(p)) ? ['itu', bunyi(p), 'yang-ini', bunyi(x)] : ['yang-ini', bunyi(x)];
}
// Utamakan gambar petunjuk yang namanya punya suara.
function gambarBersuara(q) {
  const p = q.petunjuk, x = q.m.slice(2); if (!p || p.baca || p.bentuk || S.ada(kataGambar(p))) return q;
  const lain = q.m[0] === 'h' ? (AWAL[x] || []).filter(k => S.ada('k-' + polos(k))).map(k => ({ ...p, kata: k.split('-') })) : (PETUNJUK[x] || []).filter(k => S.ada('k-' + k.suku.join(''))).map(k => ({ kata: k.suku, ke: k.ke }));
  return lain.length ? { ...q, petunjuk: lain[Math.random() * lain.length | 0] } : q;
}

// Petunjuk gambar: anak menyebut nama gambarnya, lalu mencari bagian yang hilang. Tingkat 1 membuka jawabannya.
function petunjuk(s, buka) {
  const p = s.petunjuk, x = s.m.slice(2), kotak = x.length > 1 && s.m[0] === 's' ? '<i class="dua"></i>' : '<i></i>'; let h;
  if (p.bentuk) { h = `<span>${p.bentuk}</span>` + (buka ? `<mark>${s.besar ? s.target.toUpperCase() : s.target}</mark>` : '<i></i>'); }
  else if (s.mode === 'kalimat') { h = '<span>' + s.teks.split(' ').map((k, i) => `<span class="${buka && i % 2 ? 'genap' : ''}">${k}</span>`).join(' ') + '</span>'; }
  else if (p.baca) { h = '<span>' + (buka ? p.kata.map((k, i) => `<span class="${i % 2 ? 'genap' : ''}">${k}</span>`).join('·') : s.bawa) + '</span>'; }
  else {
    const kata = p.kata.join(''), pic = { binta: 'bintang', pisa: 'pisang', uda: 'udang' }[p.kata[0]] || kata;
    h = svgGambar(pic) + (p.awal ? (buka ? `<span><mark>${x}</mark>${kata.slice(x.length)}</span>` : kotak) : '<span>' + p.kata.map((k, i) => i === p.ke ? (buka ? `<mark>${k}</mark>` : kotak) : k).join('') + '</span>');
  }
  const c = $('cue'), batas = L < T ? L - 24 : L - 190; c.innerHTML = h; c.style.fontSize = '';
  const lebar = $('petunjuk').offsetWidth; if (lebar > batas) c.style.fontSize = Math.floor(parseFloat(getComputedStyle(c).fontSize) * (batas - 50) / (lebar - 44)) + 'px'; // kata panjang mengecil secukupnya
}
// Sorot soal di tengah layar dulu, baru pilihan jawabannya muncul.
async function sorotSoal(m, lama) {
  const p = $('petunjuk'); $('misi').classList.add('fokus'); p.style.transition = 'none'; p.style.transform = '';
  const k = p.getBoundingClientRect(), z = Math.min(1.9, (L - 28) / k.width, T * .62 / k.height);
  p.style.transform = `translate(-50%,${T / 2 - k.top - k.height / 2}px) scale(${z})`; p.getBoundingClientRect(); p.style.transition = '';
  const t0 = performance.now(); while (performance.now() - t0 < lama && !m.batal) await jeda(50);
  p.style.transform = ''; $('misi').classList.remove('fokus'); await jeda(300);
}
// --- kartu belajar: dengar, tirukan, lalu tombol ulang dan lanjut. Dipakai di awal level dan di halaman Belajar. ---
const IKON = { ulang: '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2140" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.600-5.900M20.500 3v5h-5"/></svg>', lanjut: '<svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z" fill="#1b2140" stroke="#1b2140" stroke-width="2" stroke-linejoin="round"/></svg>' };
const sukuHuruf = x => VOKAL.map(v => x + v).filter(q => S.ada('s-' + q)).slice(0, 5);
function isiKartu(m) {
  const x = m.slice(2), j = M.jenis(m), tanda = (k, ke) => k.map((q, i) => i === ke ? `<mark>${q}</mark>` : q).join('');
  if (j === 'kata') { const a = KATA[x].suku, l = ejaan(x), eja = l.at(-2) === 'jadi'; return { ubin: a, jenis: 'kata', gambar: [{ kata: a, ke: -1 }], bagian: [{ tampak: 'gambar', langkah: l.map((k, i) => ({ k, u: eja && i < l.length - 2 && i % 2 === 0 ? i / 2 : null, g: k === 'k-' + x ? 0 : null })), tiru: 'k-' + x }], ibu: `Tunjuk tulisannya, baca "${a.join('-')}" bersama anak.` }; }
  const ada = q => S.ada('k-' + q.kata.join('')), urut = l => [...l].sort((a, b) => ada(b) - ada(a));
  if (j === 'suku') {
    const g = urut((PETUNJUK[x] || []).map(q => ({ kata: q.suku, ke: q.ke }))).slice(0, 2);
    return { ubin: belah(x), jenis: 'gabung', gambar: g, bagian: [{ tampak: 'ubin', langkah: [{ k: 'ini' }, { k: bunyi(x), u: 'semua' }, { k: bunyi(x), u: 'semua' }], tiru: bunyi(x) }, { tampak: 'gambar', langkah: g.map((q, i) => ({ k: 'k-' + q.kata.join(''), g: i, ikut: true })) }], ibu: `Tunjuk tulisannya, ucapkan "${x}" bersama anak.` };
  }
  // huruf: namanya dulu beberapa kali, lalu suku katanya, lalu kata-katanya
  const kataHuruf = x === 'ng' ? [['bin', 'ta', 'ng'], ['pi', 'sa', 'ng'], ['u', 'da', 'ng']].map(kata => ({ kata, ke: 2 })) : urut([...new Set([...(AWAL[x] || []).map(polos), ...Object.keys(KATA).filter(k => k.startsWith(x) && KATA[k].gambar && KATA[k].kelompok !== PEPET && !(x === 'n' && k.startsWith('ny')))])].map(k => ({ kata: [x, k.slice(x.length)], ke: 0 })));
  // huruf mati: satu contoh per suku kata; baris tanpa suara disembunyikan dulu
  const bunyiKata = t => { const k = polos(t); return S.ada('k-' + k) ? 'k-' + k : S.ada('s-' + k) ? 's-' + k : null; };
  const g = CONTOH[x] ? CONTOH[x].filter(c => bunyiKata(c.kata)).map(c => ({ kata: [c.suku, c.kata.slice(c.suku.length)], ke: 0, bunyi: bunyiKata(c.kata) })) : kataHuruf.slice(0, 3), nama = ['h-' + x, ...(x === 'ng' ? ['s-nga'] : x === 'ny' ? ['s-nya'] : [])].find(S.ada), suku = VOKAL.includes(x) ? [] : sukuHuruf(x);
  return { ubin: [x[0].toUpperCase() + x.slice(1), x], jenis: 'huruf', gambar: g, suku, nama, ibu: `Ucapkan bersama: "${SEBUT[x] || x}"${suku.length ? `, lalu "${suku.slice(0, 3).join(', ')}"` : ''}${g.length ? `, lalu "${g[0].kata.join('')}"` : ''}.`,
    bagian: [{ tampak: 'ubin', langkah: nama ? [{ k: 'ini' }, { k: nama, u: 'semua' }, { k: nama, u: 'semua' }] : [], tiru: nama }, { tampak: 'suku', langkah: suku.map((q, i) => ({ k: 's-' + q, s: i, ikut: true })) }, { tampak: 'gambar', langkah: g.map((q, i) => ({ k: q.bunyi || 'k-' + q.kata.join(''), g: i, ikut: true })) }] };
}
// Nama huruf untuk pendamping.
const SEBUT = { b: 'be', c: 'ce', d: 'de', f: 'ef', g: 'ge', h: 'ha', j: 'je', k: 'ka', l: 'el', m: 'em', n: 'en', p: 'pe', q: 'ki', r: 'er', s: 'es', t: 'te', v: 'fe', w: 'we', x: 'eks', y: 'ye', z: 'zet', ng: 'nga', ny: 'nya' };
let kartuKe = 0;
// Selesai dengan 'lanjut' atau 'keluar'.
function kartuBelajar(m, batal = () => false, terdengar = () => { }, warna = 'biru') {
  const c = isiKartu(m), no = ++kartuKe, el = $('kenal'), mati = () => no !== kartuKe || el.hidden || batal();
  el.innerHTML = `<button class="bulat" id="kenal-tutup" aria-label="Keluar">${$('rumah').innerHTML}</button><div class="ubin ${c.jenis}">${c.ubin.map(u => `<b>${u}</b>`).join('')}</div>${c.suku?.length ? `<div class="sukuan">${c.suku.map(q => `<button data-k="s-${q}">${graf(q).map(h => h === m.slice(2) ? `<mark>${h}</mark>` : h).join('')}</button>`).join('')}</div>` : ''}<div class="contoh${c.gambar.length > 3 ? ' baris5' : ''}">${c.gambar.map((q, i) => `<button style="--i:${i}" data-k="${q.bunyi || 'k-' + q.kata.join('')}">${svgGambar(polos(q.kata.join('')))}<span>${q.kata.map((k, j) => j === q.ke ? `<mark>${k}</mark>` : k).join('')}</span></button>`).join('')}</div><div class="giliran"><span class="mulutku">${svgGambar('mulut')}</span><button class="bulat" id="kenal-ulang" aria-label="Ulangi">${IKON.ulang}</button><button class="bulat" id="kenal-lanjut" aria-label="Lanjut">${IKON.lanjut}</button></div>${setel.bacakan ? `<p>Ayah/Ibu: ${c.ibu}</p>` : ''}`;
  el.className = 'layar taman ' + warna; el.hidden = false; const gil = el.querySelector('.giliran'), U = [...el.querySelectorAll('.ubin b')], D = [...el.querySelectorAll('.contoh button')], Q = [...el.querySelectorAll('.sukuan button')];
  let putaran = 0;
  const nyala = l => { for (const e of [...U, ...D, ...Q]) e.classList.toggle('nyala', l.includes(e)); };
  const buka = t => { el.dataset.tampak = t; };
  // Setiap bagian muncul bergantian. 'ikut' memberi jeda agar anak sempat menirukan sebelum suara berikutnya.
  async function ajar() {
    const p = ++putaran, stop = () => mati() || p !== putaran; gil.className = 'giliran'; buka('ubin'); await jeda(450);
    for (const b of c.bagian) {
      if (!b.langkah.length) continue; if (stop()) return; buka(b.tampak); if (b.tampak !== 'ubin') await jeda(350);
      for (const l of b.langkah) { if (stop()) return; nyala(l.u === 'semua' ? U : l.u != null ? [U[l.u]] : l.s != null ? [Q[l.s]] : l.g != null ? [D[l.g], ...(c.jenis === 'kata' ? U : [])] : []); await S.ucap([l.k]); if (stop()) return; await jeda(l.ikut ? 750 : setel.narator ? 220 : 700); }
      nyala([]); if (stop()) return;
      if (b.tiru) { await S.ucap(['tirukan', b.tiru]); if (stop()) return; nyala(U); gil.className = 'giliran tiru'; await jeda(2600); if (stop()) return; nyala([]); gil.className = 'giliran'; }
    }
    buka('gambar'); terdengar(); gil.className = 'giliran siap';
  }
  return new Promise(ya => {
    const jam = setInterval(() => { if (batal()) selesai('keluar'); }, 200), selesai = v => { clearInterval(jam); kartuKe++; S.diam(); el.hidden = true; ya(v); };
    $('kenal-tutup').onclick = () => { S.efek.sentuh(); selesai('keluar'); }; $('kenal-lanjut').onclick = () => { S.efek.sentuh(); selesai('lanjut'); }; $('kenal-ulang').onclick = () => { S.efek.sentuh(); ajar(); };
    for (const b of [...D, ...Q]) b.onclick = async () => { putaran++; buka('gambar'); nyala([b]); await S.ucap([b.dataset.k]); if (mati()) return; nyala([]); gil.className = 'giliran siap'; };
    ajar();
  });
}

// Halaman Belajar: semua huruf, tanpa soal dan tanpa nilai. Saat game dibuka, anak mendengar tiga huruf dulu, baru memilih tempat bermain.
const ABJAD = [...'abcdefghijklmnopqrstuvwxyz', 'ng', 'ny'], WARNA = ['koral', 'kuning', 'hijau', 'biru', 'ungu', 'jambu'], TARGET = 3;
// Huruf yang didengar hari ini, dari semua HP. Besok mulai lagi dari nol.
const dengarHariIni = () => { const h = hariIni(); return new Set(kejadian.filter(e => e.t === 'dengar' && e.d === h).map(e => e.x)); };
const tandaiDengar = x => { if (!dengarHariIni().has(x)) { catat({ t: 'dengar', x }); SK.kirim(lembar); } };
const gambarHuruf = x => ({ ng: 'bunga', ny: 'nyamuk', q: '', x: '' }[x] ?? polos([...(AWAL[x] || [])].sort((a, b) => S.ada('k-' + polos(b)) - S.ada('k-' + polos(a)))[0] || ''));
// Tiga huruf yang disarankan: huruf pelajaran sekarang dan satu vokal.
function saranHuruf() { const g = KELOMPOK[M.terbuka(st)].huruf, h = [VOKAL[hariIni() % 5], ...(g.length ? g.slice(0, 2) : ['m', 's'])]; return h.filter(x => !dengarHariIni().has(x)); }
function segarkanBelajar() {
  const didengar = dengarHariIni(), siap = didengar.size >= TARGET, saran = siap ? [] : saranHuruf();
  for (const b of $('abjad').children) { b.classList.toggle('sudah', didengar.has(b.dataset.x)); b.classList.toggle('saran', saran.includes(b.dataset.x)); }
  $('hitung').innerHTML = Array.from({ length: TARGET }, (_, i) => `<i class="${i < didengar.size ? 'isi' : ''}">${BINTANG}</i>`).join(''); $('hitung').setAttribute('aria-label', `${Math.min(TARGET, didengar.size)} dari ${TARGET} huruf sudah didengar`);
  $('ayo-main').disabled = !siap;
}
function tampilBelajar() {
  $('abjad').innerHTML = ABJAD.map((x, i) => { const g = gambarHuruf(x); return `<button class="masuk ${WARNA.at(i % 6)}${x.length > 1 ? ' dobel' : ''}" style="--i:${Math.min(i, 8)}" data-x="${x}" aria-label="Huruf ${x}"><b>${x[0].toUpperCase() + x.slice(1)}<i>${x}</i></b>${g ? svgGambar(g) : ''}<span class="cap">${BINTANG}</span></button>`; }).join('');
  segarkanBelajar(); $('belajar').scrollTop = 0; tampil('belajar');
}
$('belajar-buka').onclick = () => { S.diam(); S.efek.sentuh(); tampilBelajar(); S.ucap(['dengarkan']); };
$('ayo-main').onclick = () => { S.efek.tepat(); kePilih(); S.ucap(['mau-main']); };
$('abjad').onclick = async e => {
  const b = e.target.closest('[data-x]'); if (!b) return; S.efek.sentuh(); const tadi = dengarHariIni().size;
  for (let i = ABJAD.indexOf(b.dataset.x), v; ; i = (i + 1) % ABJAD.length) { const x = ABJAD.at(i); v = await kartuBelajar('h:' + x, undefined, () => tandaiDengar(x), WARNA.at(i % 6)); segarkanBelajar(); if (v !== 'lanjut' || (tadi < TARGET && dengarHariIni().size >= TARGET)) break; }
  if (tadi < TARGET && dengarHariIni().size >= TARGET) { S.efek.menang(); S.ucap(['puji-2']); $('belajar').scrollTo({ top: 0, behavior: 'smooth' }); }
};

// Satu perintah pendek untuk pendamping.
function kalimat(s) {
  const x = s.m.slice(2), p = s.petunjuk, kata = p.kata?.join('');
  if (p.bentuk) return `Ayah/Ibu: tunjuk huruf ${x}, lalu cari pasangannya.`;
  if (s.dibantu) return `Ayah/Ibu: ucapkan "${x}" bersama, lalu anak menyentuh yang menyala.`;
  if (p.baca) return KATA[x]?.kelompok === PEPET ? 'Ayah/Ibu: huruf e yang pertama di kata ini berbunyi seperti pada "telur". Biarkan anak membaca.' : 'Ayah/Ibu: tunjuk suku katanya satu per satu, biarkan anak membaca.';
  if (s.m[0] === 'h') return x === 'ng' ? `Ayah/Ibu: ucapkan "${kata}", dengarkan bunyi akhirnya.` : `Ayah/Ibu: ucapkan "${kata}", dengarkan bunyi awalnya.`;
  return s.mode === 'gabung' ? `Ayah/Ibu: "${s.depan ? s.bawa + ' tambah apa' : 'apa tambah ' + s.bawa}, supaya jadi ${x}?"` : `Ayah/Ibu: ucapkan "${x}", lalu biarkan anak memilih.`;
}

async function jalankan(nama, g, nomor) {
  if (misi) return;
  const m = misi = { no: Date.now().toString(36), batal: false }, mulai = performance.now(), cek = () => { if (m.batal) throw new Batal(); }, tadi = M.terbuka(st), kolTadi = M.koleksi(st);
  bingkaiMs.length = 0; kini = dunia[nama]; kini.ulangDunia(); ukur(); tampil('misi'); $('telinga').hidden = !setel.narator; $('bacakan').hidden = !setel.bacakan;
  const susunan = M.susunLevel(st, nama, g, hariIni()), daftar = susunan.map(gambarBersuara).map(siapkan); $('maju').innerHTML = daftar.map(() => '<i></i>').join(''); $('cue').innerHTML = '';
  let bintang = 0; const pernah = new Set();
  try {
    // belajar dulu, baru bermain dengan pelajaran yang sama
    $('petunjuk').style.visibility = 'hidden'; $('bacakan').textContent = '';
    for (const k of susunan.fokus.kartu) { if (await kartuBelajar(k, () => m.batal) === 'keluar') { if (!m.batal) $('rumah').click(); throw new Batal(); } }
    for (const [n, s] of daftar.entries()) {
      const minta = ajakan(s); let sisa = s.pilihan, coba = s.dibantu ? -1 : 0, bantuan = !!s.dibantu, tuntas = false;
      $('petunjuk').style.visibility = 'hidden'; $('bacakan').textContent = '';
      petunjuk(s, !!s.dibantu); $('petunjuk').style.visibility = ''; $('bacakan').textContent = kalimat(s);
      // suara lebih dulu bersama papan soal, baru pilihannya muncul
      ulangSuara.f = () => S.ucap(minta, { laju: .92 }); const bicara = s.petunjuk.baca && !s.dibantu && pernah.has(s.mode) ? null : S.ucap(minta); pernah.add(s.mode);
      await sorotSoal(m, s.mode === 'kalimat' ? 1800 : 1200); cek(); await bicara; cek();
      ukuranSoal = { n: s.opsi.length, rasio: Math.max(...s.opsi.map(o => rasioKartu(o.isi))), gambar: !!(s.gambar || s.pasangan) };
      await kini.mulai(s); cek();
      if (s.mode === 'baca' && !s.dibantu && (st.m[s.m]?.tepat || 0) < 4) for (const o of s.opsi) { kini.sorot(o.p, true); await S.ucap(['k-' + o.p]); cek(); kini.sorot(o.p, false); } // sebut nama gambar, supaya tidak salah kira
      if (s.dibantu) kini.sorot(s.target, true);
      while (!tuntas) {
        soalKini = { target: s.target, sisa, mode: s.mode }; kini.buka(true); const t0 = performance.now(); diamSejak = t0; if (s.dibantu && coba < 0) contoh(s.target, m);
        const diam = { dipakai: false }, p = await tungguJawab(m, s, minta, diam); cek();
        coba++; if (diam.dipakai) bantuan = true; const tepat = p === s.target;
        catat({ t: 'jawab', m: s.m, k: s.mek, b: tepat, c: coba, h: bantuan, n: sisa.length, j: p, x: s.target, s: +((performance.now() - t0) / 1000).toFixed(1) });
        ulangSuara.f = null; S.diam(); if (tepat && !s.petunjuk.baca) petunjuk(s, true);
        await kini.hasil(p, tepat); cek(); if (!tepat) kini.sorot(s.target, true); await S.ucap(sebutan(s, p, tepat, coba)); cek();
        if (tepat) { tuntas = true; bintang++; $('maju').children[n].className = 'isi'; try { navigator.vibrate?.(30); } catch { } await jeda(250); cek(); }
        else {
          bantuan = true; await jeda(350); cek(); petunjuk(s, true); // bantuan 1: gambar petunjuk membuka jawabannya
          if (coba >= 2 && sisa.length > 2) { sisa = sisa.filter(x => x === s.target || x === p); kini.kurangi(sisa); kini.sorot(s.target, true); }
          else if (coba >= 2) { await contoh(s.target, m); cek(); }
          ulangSuara.f = () => S.ucap(minta, { laju: .88 });
        }
      }
    }
    const u = [...bingkaiMs].sort((a, b) => a - b);
    catat({ t: 'level', w: nama, g, no: nomor, menit: +((performance.now() - mulai) / 60000).toFixed(1), fps: u.length ? Math.round(1000 / rata(u)) : 0, fpsMin: u.length ? Math.round(1000 / u.at(Math.floor(u.length * .95))) : 0 }); m.tercatat = true; SK.kirim(lembar);
    await kini.akhir(); cek(); S.efek.menang();
    $('bintang').innerHTML = Array.from({ length: bintang }, (_, i) => BINTANG.replace('<svg class="bt"', `<svg style="--i:${i}"`)).join('');
    const kinig = M.terbuka(st), naik = kinig > tadi; $('terbuka').hidden = !naik; if (naik) $('terbuka').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#1b2140" stroke-width="2.400" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.500" fill="#ffc83d"/><path d="M8 11V7.500a4 4 0 0 1 7.500-2"/></svg><span>${labelKelompok(kinig)}</span>`;
    const kolKini = M.koleksi(st), dapat = Object.keys(kolKini).find(k => kolKini[k] > kolTadi[k]); if (dapat) { $('terbuka').hidden = false; $('terbuka').innerHTML = (naik ? $('terbuka').innerHTML : '') + `<img src="${fotoKoleksi(dapat, kolKini[dapat] - 1)}" alt="${KOLEKSI[dapat].daftar[kolKini[dapat] - 1].nama}">`; }
    terakhir = { nama, g: naik ? kinig : g, no: naik ? 1 : nomor }; $('lanjut').hidden = $('lagi').hidden = habis(); tampil('akhir'); terakhir.naik = naik; misi = null;
    S.ucap(['puji-' + (1 + Math.random() * 3 | 0), AJAK[nama] + '-akhir', dapat ? 'hadiah' : '', habis() ? 'istirahat' : ''], { jeda: 250 });
  } catch (e) {
    if (!(e instanceof Batal)) { console.error(e); misi = null; keLevel(nama); }
  } finally { if (misi === m) misi = null; tanganHilang(); }
}

function tungguJawab(m, s, minta, petunjuk) {
  return new Promise((ya, tidak) => {
    let tahap = 0;
    const jam = setInterval(() => {
      if (m.batal) { selesai(); tidak(new Batal()); return; }
      const d = (performance.now() - diamSejak) / 1000;
      if (d < 7) { if (tahap) { tahap = 0; kini?.sorot(s.target, false); tanganHilang(); } return; }
      if (tahap === 0 && d > 8) { tahap = 1; petunjuk.dipakai = true; kini.sorot(s.target, true); S.ucap(minta); }
      if (tahap === 1 && d > 20) { tahap = 2; S.ucap(['lihat']); contoh(s.target, m); }
      if (tahap === 2 && d > 34) { tahap = 1; diamSejak = performance.now() - 9000; }
    }, 200);
    const selesai = () => { clearInterval(jam); terima = null; kini?.sorot(s.target, false); tanganHilang(); };
    terima = p => { selesai(); ya(p); };
  });
}

// Tangan penunjuk bergerak dari benda ke tujuannya.
const tangan = $('tangan'), tanganHilang = () => tangan.classList.remove('ada');
async function contoh(target, m) {
  const [a, b] = kini.sasaran(target); if (!a || !b) return;
  const mulai = performance.now(); tangan.classList.add('ada');
  while (performance.now() - mulai < 2100 && !m.batal) {
    if (!a.parent || !b.parent || (terima && performance.now() - diamSejak < 1500)) break;
    const t = Math.min(1, Math.max(0, (performance.now() - mulai - 350) / 1250)), e = t * t * (3 - 2 * t), p = alat.layar(a), q = alat.layar(b);
    tangan.style.transform = `translate(${p.x + (q.x - p.x) * e - 32}px,${p.y + (q.y - p.y) * e - 10}px)`; await jeda(16);
  }
  tanganHilang();
}

function kePilih() { S.diam(); terima = null; tampil('pilih'); kini = null; Object.values(dunia).forEach(d => d.ulangDunia()); potret(); }

let terakhir = null, kelDilihat = 0; const pernahAjak = new Set();
const menitHari = () => { const h = hariIni(); return kejadian.reduce((n, e) => n + ((e.t === 'level' || e.t === 'tulis') && e.d === h ? e.menit || 0 : 0), 0); }, habis = () => setel.batas > 0 && menitHari() >= setel.batas;
const TIDUR = '<svg class="tidur" viewBox="0 0 64 64" role="img" aria-label="Waktunya istirahat"><path d="M40 6a27 27 0 1 0 18 38A23 23 0 0 1 40 6z" fill="#ffc83d"/><path d="M20 34q4 4 8 0M34 40q4 4 8 0" stroke="#1b2140" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M46 14h8l-8 9h8M56 27h5l-5 6h5" stroke="#fff6e0" stroke-width="2.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const namaKini = () => Object.keys(dunia).find(k => dunia[k] === kini);
// Peta level: kelompok huruf di atas, enam level terakhir di bawah. Level yang sudah selesai selalu bisa diulang.
function keLevel(nama, g = M.terbuka(st)) {
  S.diam(); terima = null; if (kini !== dunia[nama] || g === undefined) { kini = dunia[nama]; } kini.ulangDunia(); ukur(); kelDilihat = g;
  const batas = M.terbuka(st), kunci = g > batas, k = M.kemajuan(st, g), selesai = st.level[nama + g] || 0, awal = Math.max(0, selesai - 4);
  $('nama-kel').innerHTML = `${labelKelompok(g)}<div role="img" aria-label="Kemajuan ${Math.round(k.bagian * 100)} persen"><b style="width:${Math.round(k.bagian * 100)}%"></b></div>`;
  $('kel-kiri').disabled = g === 0; $('kel-kanan').disabled = g === AKHIR;
  $('peta').innerHTML = habis() ? TIDUR : Array.from({ length: 6 }, (_, i) => { const n = awal + i + 1, s = kunci || n > selesai + 1 ? 'kunci' : n <= selesai ? 'selesai' : 'baru'; return `<button class="lv masuk ${s}" style="--i:${i}" data-no="${n}" ${s === 'kunci' ? 'disabled' : ''} aria-label="Level ${n}, ${{ selesai: 'sudah selesai, bisa diulang', baru: 'main sekarang', kunci: 'belum terbuka' }[s]}">${s === 'kunci' ? GEMBOK : `<b>${n}</b>`}${s === 'selesai' ? BINTANG : ''}</button>`; }).join('');
  tampil('level'); S.ucap(habis() ? ['istirahat'] : kunci ? [] : pernahAjak.has(nama) ? ['pilih-level'] : [AJAK[nama] + '-ajak', 'pilih-level']); pernahAjak.add(nama);
}
// Koleksi: hadiah kemampuan membaca. Ketuk yang sudah terbuka untuk memakainya di dunianya.
const FOTO = {};
function fotoKoleksi(j, i) {
  if (FOTO[j + i]) return FOTO[j + i];
  const a = new THREE.Scene(), k = new THREE.PerspectiveCamera(30, 1, .1, 50); a.background = new THREE.Color(0xdfe6f5); a.add(new THREE.HemisphereLight(0xffffff, 0x8d95b5, 2.4)); const c = new THREE.DirectionalLight(0xfff0cc, 2.4); c.position.set(-4, 6, 6); a.add(c);
  const m = KOLEKSI[j].buat(i); m.rotation.y = j === 'dino' ? .55 : .3; a.add(m); const b = new THREE.Box3().setFromObject(m), p = b.getCenter(new THREE.Vector3()), u = b.getSize(new THREE.Vector3()).length() / 2;
  k.position.set(p.x, p.y + u * .4, p.z + u * (j === 'planet' ? 2.7 : 3.1)); k.lookAt(p); gambar.setPixelRatio(1); gambar.setSize(240, 240, false); gambar.render(a, k); FOTO[j + i] = kanvas.toDataURL('image/jpeg', .88);
  m.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); ukur(); return FOTO[j + i];
}
const DUNIA_KOL = { planet: 'antariksa', dino: 'dinosaurus', gasing: 'gasing' };
const pasangKoleksi = () => { for (const j in DUNIA_KOL) dunia[DUNIA_KOL[j]].pakai(Math.min(setel.aktif[j] || 0, M.koleksi(st)[j] - 1)); };
function tampilKoleksi() {
  const n = M.koleksi(st);
  for (const j in KOLEKSI) $('kol-' + j).innerHTML = KOLEKSI[j].daftar.map((x, i) => i < n[j] ? `<button class="${(setel.aktif[j] || 0) === i ? 'pakai' : ''}" data-j="${j}" data-i="${i}" aria-label="${x.nama}"><img src="${fotoKoleksi(j, i)}" alt=""></button>` : `<button disabled aria-label="Belum terbuka">${GEMBOK}</button>`).join('');
  tampil('koleksi');
}
$('koleksi-buka').onclick = () => { S.diam(); S.efek.sentuh(); tampilKoleksi(); };
$('koleksi').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; setel.aktif = { ...setel.aktif, [b.dataset.j]: +b.dataset.i }; tulis(SETEL, setel); S.efek.tepat(); pasangKoleksi(); b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('pakai', x === b)); };
$('koleksi-tutup').onclick = () => kePilih();

// Menulis huruf: hanya huruf yang sudah dikenalkan, boleh diulang sebanyak apa pun.
let besarTulis = false, lepasPapan = null;
function daftarTulis() {
  lepasPapan?.(); lepasPapan = null; $('papan').hidden = true; $('aksara').hidden = $('tulis-besar').hidden = false;
  const h = [...VOKAL, ...KELOMPOK.slice(0, M.terbuka(st) + 1).flatMap(g => g.huruf)].filter(x => x.length === 1).map(x => besarTulis ? x.toUpperCase() : x);
  $('aksara').innerHTML = h.map((x, i) => `<button class="masuk" style="--i:${Math.min(i, 8)}" data-x="${x}" aria-label="Tulis huruf ${x}">${x}${st.tulis[x] ? BINTANG : ''}</button>`).join(''); tampil('tulis');
}
function tulisHuruf(x) {
  const k = x.toLowerCase(), t0 = performance.now(), c = (AWAL[k] || [])[0]; $('aksara').hidden = $('tulis-besar').hidden = true; $('papan').hidden = false;
  const samping = usai => { $('samping').innerHTML = (c ? svgGambar(polos(c)) : '') + (usai ? '<button class="bulat" id="tulis-lagi" aria-label="Tulis lagi"><svg viewBox="0 0 24 24" fill="none" stroke="#1b2140" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.600-5.900M20.500 3v5h-5"/></svg></button><button class="bulat" id="tulis-lanjut" style="background:var(--kuning)" aria-label="Huruf lain"><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z" fill="#1b2140" stroke="#1b2140" stroke-width="2" stroke-linejoin="round"/></svg></button>' : ''); if (usai) { $('tulis-lagi').onclick = () => tulisHuruf(x); $('tulis-lanjut').onclick = daftarTulis; } };
  samping(false); lepasPapan?.(); S.ucap([tulisHuruf.sudah ? '' : 'ikuti', 'h-' + k]); tulisHuruf.sudah = true;
  lepasPapan = papanTulis($('kertas'), x, { bunyi: () => S.efek.sentuh(), selesai: () => { catat({ t: 'tulis', x, menit: +((performance.now() - t0) / 60000).toFixed(1) }); S.efek.menang(); S.ucap(['puji-' + (2 + Math.random() * 2 | 0)]); SK.kirim(lembar); samping(true); } });
}
$('tulis-buka').onclick = () => { S.diam(); S.efek.sentuh(); daftarTulis(); };
$('aksara').onclick = e => { const b = e.target.closest('[data-x]'); if (b) { S.efek.sentuh(); tulisHuruf(b.dataset.x); } };
$('tulis-besar').onclick = () => { besarTulis = !besarTulis; daftarTulis(); };
$('tulis-tutup').onclick = () => { if ($('papan').hidden) kePilih(); else daftarTulis(); };

// Buku kataku: anak membaca katanya dulu, lalu mengetuk untuk mencocokkan dengan gambar.
$('buku-buka').onclick = () => {
  const k = Object.keys(KATA).filter(x => KATA[x].gambar && (M.status(st, 'k:' + x) === 'kuasa' || st.m['k:' + x]?.bukti.some(b => b.b)));
  $('rak').innerHTML = k.length ? k.map((x, i) => `<button class="masuk" style="--i:${Math.min(i, 8)}" data-k="${x}">${x}</button>`).join('') : '<p>Kata yang sudah bisa dibaca anak akan terkumpul di sini.</p>';
  S.diam(); S.efek.sentuh(); tampil('buku');
};
$('rak').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, g = b.querySelector('svg'); b.innerHTML = g ? k : svgGambar(k); b.setAttribute('aria-label', k); S.efek.sentuh(); if (g) S.diam(); else S.ucap(['k-' + k]); };
$('buku-tutup').onclick = () => kePilih();
$('kel-kiri').onclick = () => keLevel(namaKini(), kelDilihat - 1);
$('kel-kanan').onclick = () => keLevel(namaKini(), kelDilihat + 1);
const BINTANG = '<svg class="bt" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.7 7.3.9-5.4 5 1.4 7.2L12 18l-6.4 3.600L7 14.400l-5.400-5 7.300-.9z" fill="#ffc83d" stroke="#1b2140" stroke-width="1.600" stroke-linejoin="round"/></svg>';
const GEMBOK = '<svg viewBox="0 0 24 24" fill="none" stroke="#1b2140" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.500"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/></svg>';
$('peta').onclick = e => { const b = e.target.closest('.lv'); if (!b || b.disabled) return; S.efek.sentuh(); jalankan(namaKini(), kelDilihat, +b.dataset.no); };

$('rumah').onclick = () => { const n = namaKini(); if (misi) { misi.batal = true; misi = null; } keLevel(n, kelDilihat); };
$('telinga').onclick = () => { if (ulangSuara.f) { diamSejak = performance.now(); ulangSuara.f(); } };
$('lagi').onclick = () => { S.diam(); jalankan(terakhir.nama, kelDilihat, terakhir.naik ? st.level[terakhir.nama + kelDilihat] || 1 : terakhir.no); };
$('lanjut').onclick = () => { S.diam(); kelDilihat = terakhir.g; jalankan(terakhir.nama, terakhir.g, terakhir.naik ? 1 : terakhir.no + 1); };
$('ke-level').onclick = () => keLevel(terakhir.nama);
$('level-rumah').onclick = kePilih;
for (const k of Object.keys(INFO)) $('d-' + k).onclick = () => { S.efek.sentuh(); keLevel(k); };
document.addEventListener('visibilitychange', () => { if (document.hidden) S.diam(); else diamSejak = performance.now(); });

// --- area orang tua ---
let tahan;
const kunci = $('ortu-buka');
kunci.addEventListener('pointerdown', () => { kunci.classList.add('tahan'); tahan = setTimeout(() => { kunci.classList.remove('tahan'); S.diam(); laporan(); tampil('ortu'); }, 2000); });
for (const n of ['pointerup', 'pointerleave', 'pointercancel']) kunci.addEventListener(n, () => { clearTimeout(tahan); kunci.classList.remove('tahan'); });
kunci.addEventListener('keydown', e => { if (e.key === 'Enter') { laporan(); tampil('ortu'); } });
$('ortu-tutup').onclick = kePilih;

function kabarSinkron() {
  const { keadaan, terakhir: t } = SK.status(), jam = t ? new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
  $('sinkron').textContent = {
    mencari: 'Sedang menghubungkan…', tersambung: `Kemajuan disamakan otomatis di semua HP ${SK.diClaude ? 'dengan akun Claude ini' : 'keluarga'}.${jam ? ` Terakhir pukul ${jam}.` : ''}`, terputus: 'Sambungan terputus. Kemajuan tetap aman di HP ini dan disamakan saat tersambung lagi.',
    'tidak ada': 'Penyamaan otomatis tidak tersedia di sini. Kemajuan tersimpan di HP ini saja.', 'tanpa kode': 'HP ini belum terhubung. Isi kode keluarga supaya kemajuan anak sama di semua HP.', 'kode salah': 'Kode keluarga belum cocok. Periksa lagi kodenya.',
  }[keadaan];
  $('keluarga').hidden = SK.diClaude; $('undang').disabled = keadaan !== 'tersambung'; if (document.activeElement !== $('kode')) $('kode').value = SK.kode();
}
const daftar = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' dan ' + a.at(-1) : a[0] || '';
let periksa = [];
function laporan() {
  const l = M.laporan(st, hariIni()), lv = kejadian.filter(e => e.t === 'level'), hari = new Set(lv.map(e => e.d)).size;
  $('ringkas').textContent = !kejadian.some(e => e.t === 'jawab') ? 'Belum ada permainan. Kemampuan anak muncul di sini setelah level pertama.' :
    (l.kata.kuasa.length ? `Sudah bisa membaca ${l.kata.kuasa.length} kata, termasuk ${daftar(l.kata.kuasa.slice(-3))}. ` : l.suku.kuasa.length ? `Sudah menguasai ${l.suku.kuasa.length} suku kata, termasuk ${daftar(l.suku.kuasa.slice(-3))}. ` : l.huruf.kuasa.length ? `Sudah menguasai huruf ${daftar(l.huruf.kuasa)}. ` : 'Belum ada yang dikuasai penuh, karena penguasaan butuh bukti dari dua hari berbeda. ')
    + `Sekarang belajar ${l.nama}` + (l.lanjut && l.k.sisaLevel ? `. Berikutnya ${l.lanjut}, terbuka setelah ${l.k.sisaLevel} level lagi.` : l.lanjut ? `. Berikutnya ${l.lanjut}, terbuka setelah ${[l.k.kurangHuruf ? `${l.k.kurangHuruf} huruf` : '', l.k.perlu > l.k.suku ? `${l.k.perlu - l.k.suku} ${l.k.satuan}` : ''].filter(Boolean).join(' dan ')} lagi dikuasai.` : '.')
    + (l.sulit.length ? ` Masih sulit: ${daftar(l.sulit.map(x => x.slice(2)))}.` : '');
  $('saran').innerHTML = ''; $('saran').append(Object.assign(document.createElement('b'), { textContent: 'Coba di rumah: ' }), l.saran);
  const sulit = new Set(l.sulit), chip = (j, awalan, o) => `<b>${j}</b><div class="chip">${[...o.kuasa.map(x => `<span class="kuasa">${x}</span>`), ...o.latih.map(x => `<span class="${sulit.has(awalan + x) ? 'sulit' : ''}">${x}</span>`)].join('') || 'Belum mulai.'}</div>`;
  $('kemampuan').innerHTML = chip('Huruf', 'h:', l.huruf) + chip('Suku kata', 's:', l.suku) + chip('Kata', 'k:', l.kata) + (Object.keys(st.tulis).length ? `<b>Sudah pernah ditulis</b><div class="chip">${Object.keys(st.tulis).map(x => `<span>${x}</span>`).join('')}</div>` : '') + (l.kalimat.kuasa.length + l.kalimat.latih.length ? chip('Pola kalimat', 'c:', l.kalimat).replaceAll('>jumlah<', '>dua bola<').replaceAll('>mau<', '>mama mau susu<').replaceAll('>suka<', '>sapi suka padi<').replaceAll('>bawa<', '>guru bawa buku<') : '') + (l.tukar.length ? `<p>Sering tertukar: ${l.tukar.slice(0, 4).map(([k, n]) => `${k} (${n} kali)`).join(', ')}.</p>` : '');
  periksa = M.kataPeriksa(st); $('periksa').innerHTML = periksa.length ? periksa.map((k, i) => `<div class="baca" data-i="${i}"><b>${k}</b><div class="baris">${['lancar', 'dieja', 'belum'].map(n => `<button class="tbl dua" data-n="${n}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('')}</div></div>`).join('') : '<p>Kata muncul di sini setelah anak mulai berlatih membaca kata.</p>';
  const w = {}; for (const e of lv) { const q = Math.floor((e.d + 3) / 7); (w[q] ||= { menit: 0, n: 0, h: new Set() }); w[q].menit += e.menit || 0; w[q].n++; w[q].h.add(e.d); }
  const ws = Object.entries(w).slice(-8), besar = Math.max(1, ...ws.map(([, x]) => x.menit)), S0 = Math.floor((hariIni() + 3) / 7);
  $('minggu').innerHTML = ws.length ? ws.map(([q, x]) => { const a = S0 - q; return `<div class="batang"><span>${a === 0 ? 'Minggu ini' : a === 1 ? 'Minggu lalu' : `${a} minggu lalu`}</span><i style="transform:scaleX(${(x.menit / besar).toFixed(3)})"></i><span>${Math.round(x.menit)} menit, ${x.n} level, ${x.h.size} hari</span></div>`; }).join('') : '<p>Belum ada.</p>';
  const f = lv.filter(e => e.fps).at(-1); $('lancar').textContent = f ? `Kelancaran level terakhir: rata-rata ${f.fps} gambar per detik, saat terberat ${f.fpsMin}. Targetnya minimal 30.` : '';
  $('s-bacakan').checked = setel.bacakan; $('s-narator').checked = setel.narator; $('s-batas').value = setel.batas;
  $('s-mulai').innerHTML = '<option value="0">Hanya vokal</option>' + KELOMPOK.slice(0, AKHIR).map((_, i) => `<option value="${i + 1}">Sampai ${sebutKelompok(i)}</option>`).join(''); $('s-mulai').value = st.mulai;
  $('data').value = JSON.stringify({ v: 1, kejadian }); kabarSinkron();
}
$('periksa').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = b.closest('.baca'); catat({ t: 'baca', kata: periksa[+r.dataset.i], nilai: b.dataset.n }); SK.kirim(lembar); r.querySelector('.baris').textContent = { lancar: 'Tercatat: lancar.', dieja: 'Tercatat: masih dieja.', belum: 'Tercatat. Kata ini akan dilatih lagi.' }[b.dataset.n]; };
$('s-bacakan').onchange = e => { setel.bacakan = e.target.checked; tulis(SETEL, setel); };
$('s-batas').onchange = e => { setel.batas = +e.target.value; tulis(SETEL, setel); };
$('s-narator').onchange = e => { setel.narator = e.target.checked; S.setNarator(setel.narator); tulis(SETEL, setel); };
$('pakai-mulai').onclick = () => { const g = +$('s-mulai').value; if (g <= st.mulai) { $('mulai-kabar').textContent = 'Kelompok yang sudah terbuka tidak dikunci lagi.'; return; } catat({ t: 'mulai', g }); SK.kirim(lembar); laporan(); $('mulai-kabar').textContent = `Sekarang mulai dari ${sebutKelompok(g)}. Pelajaran sebelumnya tetap diulang mulai besok.`; };
$('salin').onclick = async () => { const d = $('data'); d.value = JSON.stringify({ v: 1, kejadian }); try { await navigator.clipboard.writeText(d.value); $('salin-kabar').textContent = 'Data tersalin.'; } catch { d.focus(); d.select(); $('salin-kabar').textContent = 'Tekan lama pada kotak di bawah, lalu pilih Salin.'; } };
$('gabungkan').onclick = () => {
  try {
    const x = JSON.parse($('data').value); if (!Array.isArray(x.kejadian)) throw 0; const n = gabungkan(x.kejadian); laporan(); SK.kirim(lembar); $('salin-kabar').textContent = n ? `${n} catatan baru digabungkan.` : 'Tidak ada catatan baru.';
  } catch { $('salin-kabar').textContent = 'Data belum cocok. Tempel seluruh teks yang disalin dari HP lain.'; }
};
$('pakai-kode').onclick = async () => { $('undang-kabar').textContent = 'Memeriksa…'; await SK.pakaiKode($('kode').value); $('undang-kabar').textContent = ''; kabarSinkron(); };
$('undang').onclick = async () => {
  const t = location.origin + location.pathname + '#kode=' + encodeURIComponent(SK.kode());
  try { if (navigator.share) await navigator.share({ title: 'Jelajah Kata', url: t }); else { await navigator.clipboard.writeText(t); $('undang-kabar').textContent = 'Tautan tersalin. Kirim hanya ke keluarga.'; } } catch { }
};
let yakin = 0;
$('hapus').onclick = () => { if (Date.now() - yakin > 4000) { yakin = Date.now(); $('salin-kabar').textContent = 'Ketuk sekali lagi untuk menghapus semua kemajuan di semua HP.'; return; } catat({ t: 'reset' }); hitungUlang(); SK.kirim(lembar); laporan(); $('salin-kabar').textContent = 'Semua kemajuan dihapus.'; };
$('berkas').onchange = async e => { const r = await S.pasangRekaman([...e.target.files]); $('suara-kabar').textContent = `${r.masuk} suara terpasang.` + (r.ditolak.length ? ` Belum cocok: ${r.ditolak.join(', ')}. Periksa nama berkasnya.` : ''); e.target.value = ''; };
$('suara-asli').onclick = async () => { try { await S.hapusRekaman(); $('suara-kabar').textContent = 'Kembali memakai suara bawaan.'; } catch { $('suara-kabar').textContent = 'Belum berhasil. Coba lagi.'; } };

// --- mulai ---
window.siapMain = true;
window.uji = { ucapan: null, S, dunia, alat, get misi() { return misi; }, get kini() { return kini; }, get soal() { return soalKini; }, get siapJawab() { return !!terima; }, data: () => kejadian, get st() { return st; }, M, catat };
(async () => {
  try {
    let gbr = 0, sra = 0; const maju = () => { $('muat').textContent = `Menyiapkan… ${Math.round(gbr * 20 + sra * 80)}%`; };
    await Promise.all([palingLama(document.fonts.load('700 100px Andika', 'MmSsBbLl').catch(() => { }), 8000), muatGambar().then(() => { gbr = 1; maju(); }), S.muatBerkas(M.terbuka(st), p => { sra = p; maju(); })]);
    $('muat').textContent = 'Menata dunia…'; await new Promise(ya => setTimeout(ya, 30));
    dunia.antariksa = buatAntariksa(alat); dunia.dinosaurus = buatDinosaurus(alat); dunia.gasing = buatGasing(alat);
    Object.values(dunia).forEach(d => d.ulangDunia()); pasangKoleksi(); ukur(); requestAnimationFrame(putar);
    let tunda = [], beres = []; // catatan dari HP lain digabungkan hanya di luar permainan
    const pasang = () => {
      if (misi) { setTimeout(pasang, 1500); return; } const a = tunda, b = beres; tunda = []; beres = [];
      if (a.length && gabungkan(a)) { pasangKoleksi(); if (!$('ortu').hidden) laporan(); if (!$('level').hidden) keLevel(namaKini()); if (!$('belajar').hidden) segarkanBelajar(); } b.forEach(f => f());
    };
    SK.sambung({ ambil: lembar, terima: (a, f) => { tunda.push(...a); if (f) beres.push(f); pasang(); }, kabar: () => { if (!$('ortu').hidden) kabarSinkron(); } });
    $('muat').textContent = ''; $('mulai').disabled = false; clearTimeout(window.jamMuat); $('coba').hidden = true;
    S.lanjutkan().finally(siapkanPWA);
  } catch (e) { console.error(e); $('muat').textContent = `Belum berhasil dimuat (${e.message}). Periksa internet, lalu coba lagi.`; $('coba').hidden = false; }
})();
$('mulai').onclick = async () => { $('mulai').disabled = true; $('muat').textContent = 'Sebentar…'; try { await S.nyalakan(); S.setNarator(setel.narator); } catch (e) { console.error(e); } if (dengarHariIni().size >= TARGET) { tampil('pilih'); potret(); S.ucap(['sapa']); } else { tampilBelajar(); S.ucap(['halo', 'dengarkan']); } };
