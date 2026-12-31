// Mesin belajar. Tidak mengenal layar, suara, atau 3D: hanya menerima kejadian dan menentukan soal berikutnya.
import { KELOMPOK, AKHIR, VOKAL, KATA, AWAL, PETUNJUK, DILATIH, POLA, HIDUP, BENDA, ANGKA, graf, belah, sukuKelompok, sebutKelompok, polos } from './kurikulum.js';
const JARAK = [1, 3, 7, 14, 30, 60];
const acak = a => a[Math.random() * a.length | 0];
const kocok = d => { const a = [...d]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const jenis = m => m[0] === 'h' ? 'huruf' : m[0] === 's' ? 'suku' : m[0] === 'c' ? 'kalimat' : 'kata';
const isi = m => m.slice(2);

// Vokal dianggap sudah dikenal sejak awal; tetap diulang sebagai pemanasan.
const vokalAwal = () => Object.fromEntries(VOKAL.map(v => ['h:' + v, { s: 'kuasa', bukti: [], kali: 5, tepat: 5, run: 0, tingkat: 2, iv: 0, due: 0, luput: 0 }]));
export function awal() { return { m: vokalAwal(), mulai: 0, level: {}, main: 0, tukar: {}, puncak: { h: 5, s: 0, k: 0 }, tulis: {} }; }
const rec = (st, m) => st.m[m] ||= { s: 'baru', bukti: [], kali: 0, tepat: 0, run: 0, tingkat: 1, iv: 0, due: 0, luput: 0 };
export const status = (st, m) => st.m[m]?.s || 'baru';
const kuasa = (st, m) => status(st, m) === 'kuasa';
const beda = (a, k) => new Set(a.map(x => x[k])).size;

// Kejadian jawaban: { t:'jawab', m, k:mekanisme, d:nomor hari, b:benar, c:percobaan ke-, h:bantuan, n:jumlah pilihan, j:jawaban, x:target }
export function terapkan(st, e) {
  if (e.t === 'mulai') { st.mulai = Math.max(st.mulai, e.g); for (let i = 0; i < e.g; i++) for (const m of ['h', 's'].flatMap(a => a === 'h' ? KELOMPOK[i].huruf.map(h => 'h:' + h) : sukuKelompok(i).map(s => 's:' + s))) if (!st.m[m]) Object.assign(rec(st, m), { s: 'kuasa', due: e.d + 1, tingkat: 2 }); puncak(st); return st; }
  if (e.t === 'level') { const k = e.w + e.g; st.level[k] = Math.max(st.level[k] || 0, e.no); st.main++; st.mulai = Math.max(st.mulai, terbuka(st)); return st; }
  if (e.t === 'tulis') { st.tulis[e.x] = (st.tulis[e.x] || 0) + 1; return st; }
  if (e.t === 'baca') { if (e.nilai === 'belum') { const r = rec(st, 'k:' + e.kata); r.s = 'latih'; r.bukti = []; } return st; }
  if (e.t !== 'jawab') return st;
  const r = rec(st, e.m), j = jenis(e.m), sah = e.c === 1 && !e.h; r.kali++; if (e.b) r.tepat++;
  if (e.c === 1) { r.run = e.b && !e.h ? Math.max(0, r.run) + 1 : Math.min(0, r.run) - 1; if (r.run >= (r.tingkat === 1 ? 2 : 5)) { r.tingkat = Math.min(3, r.tingkat + 1); r.run = 0; } if (r.run <= -2) { r.tingkat = Math.max(1, r.tingkat - 1); r.run = 0; } }
  if (!e.b && e.j && e.x) { const k = [e.x, e.j].sort().join(' dan '); st.tukar[k] = (st.tukar[k] || 0) + 1; }
  if (r.s === 'baru') r.s = 'latih';
  if (r.s === 'kuasa') {
    if (e.c === 1 && e.d >= r.due) {
      if (e.b && !e.h) { r.luput = 0; r.due = e.d + JARAK[Math.min(5, ++r.iv)]; }
      else { r.due = e.d + 1; if (++r.luput >= 2) { r.s = 'ulang'; r.bukti = []; r.luput = 0; } }
    }
  } else if (sah && e.n >= 3) {
    r.bukti.push({ b: e.b, d: e.d, k: e.k }); if (r.bukti.length > 10) r.bukti.shift();
    const q = r.bukti, e4 = q.slice(-4), mek = j === 'kata' || j === 'kalimat' ? 1 : 2, pas = (a, min, mk) => a.filter(x => x.b).length >= min && beda(a, 'd') >= 2 && beda(a, 'k') >= mk;
    const x = isi(e.m), g = j === 'suku' ? graf(x) : [], cepat = j === 'suku' && (g.length === 2 && x.length === 2 ? VOKAL.filter(v => kuasa(st, 's:' + x[0] + v)).length : sukuKelompok(DILATIH[x] ?? 0).filter(s => kuasa(st, 's:' + s)).length) >= 3;
    if ((q.length === 10 && pas(q, 8, mek)) || (cepat && e4.length === 4 && pas(e4, 4, mek)) || (r.s === 'ulang' && e4.length === 4 && pas(e4, 4, 1))) Object.assign(r, { s: 'kuasa', iv: 0, due: e.d + 1, luput: 0, bukti: [] });
  }
  if (j === 'kata' && e.b && sah) for (const s of KATA[isi(e.m)]?.suku || []) { const q = st.m['s:' + s]; if (q?.s === 'kuasa' && e.d >= q.due) q.due = e.d + JARAK[Math.min(5, ++q.iv)]; }
  puncak(st);
  st.mulai = Math.max(st.mulai, terbuka(st)); // kelompok yang sudah terbuka tidak pernah terkunci lagi
  return st;
}

// Koleksi mengikuti kemampuan dan tidak pernah berkurang: planet tiap 2 huruf, dino tiap 6 suku kata, gasing tiap 6 kata.
function puncak(st) { const n = { h: 0, s: 0, k: 0 }; for (const m in st.m) if (st.m[m].s === 'kuasa' && m[0] in n) n[m[0]]++; for (const j in n) st.puncak[j] = Math.max(st.puncak[j], n[j]); }
export const koleksi = st => ({ planet: Math.min(12, 1 + (Math.max(0, st.puncak.h - 5) >> 1)), dino: Math.min(12, 1 + Math.floor(st.puncak.s / 6)), gasing: Math.min(12, 1 + Math.floor(st.puncak.k / 6)) });
// Pasangan huruf dasar berganti setelah JATAH level (di dunia mana pun) supaya anak tidak bosan; yang belum dikuasai tetap diselipkan sebagai ulangan.
export const JATAH = 3;
const berjatah = i => KELOMPOK[i].huruf.length > 0 && !KELOMPOK[i].label;
const levelDi = (st, i) => Object.entries(st.level).reduce((n, [k, v]) => n + (+k.replace(/^\D+/, '') === i ? v : 0), 0);
// Kelompok juga terbuka lebih cepat bila semua huruf dan 70% suku kata kelompok sebelumnya sudah dikuasai.
// Kelompok tanpa huruf dan suku kata baru dinilai dari separuh katanya.
export function kemajuan(st, i) {
  const G = KELOMPOK[i], h = G.huruf.filter(x => kuasa(st, 'h:' + x)).length, s = sukuKelompok(i), pakaiKata = !s.length, n = pakaiKata ? G.kata.filter(k => kuasa(st, 'k:' + polos(k))).length : s.filter(x => kuasa(st, 's:' + x)).length, perlu = pakaiKata ? Math.ceil(G.kata.length / 2) : Math.ceil(s.length * .7);
  const kuat = h === G.huruf.length && n >= perlu, lv = berjatah(i) ? Math.min(JATAH, levelDi(st, i)) : 0;
  return { huruf: h, kurangHuruf: G.huruf.length - h, suku: n, perlu, satuan: pakaiKata ? 'kata' : 'suku kata', selesai: kuat || lv >= JATAH, sisaLevel: berjatah(i) ? JATAH - lv : 0, bagian: Math.max((h + Math.min(n, perlu)) / (G.huruf.length + perlu), lv / JATAH) };
}
export function terbuka(st) { let i = Math.min(AKHIR, st.mulai); while (i < AKHIR && kemajuan(st, i).selesai) i++; return i; }
const tepat = (st, m) => st.m[m]?.tepat || 0;
const sukuBerisi = h => Object.keys(DILATIH).filter(s => graf(s).includes(h));
// Sebuah huruf dianggap dikenal setelah anak beberapa kali tepat pada suku kata yang memuatnya.
const siapHuruf = (st, h) => VOKAL.includes(h) || tepat(st, 'h:' + h) >= 2 || kuasa(st, 'h:' + h) || sukuBerisi(h).some(s => tepat(st, 's:' + s) >= 2);
const siapSuku = (st, x) => graf(x).every(h => siapHuruf(st, h));
// Huruf konsonan ditanyakan sendiri hanya setelah dua suku katanya akrab, misalnya ma dan mi sebelum m.
const siapTanyaHuruf = (st, h) => { const a = sukuBerisi(h); return a.filter(s => tepat(st, 's:' + s) >= 3).length >= Math.min(2, a.length); };
const siapKata = (st, k) => KATA[k].suku.every(s => s.length === 1 || ((DILATIH[s] ?? 99) <= KATA[k].kelompok ? st.m['s:' + s] && (st.m['s:' + s].s === 'kuasa' || st.m['s:' + s].tepat >= 2) : siapSuku(st, s)));
const kenalKata = (st, k) => (st.m['k:' + k]?.tepat || 0) >= 2;
const siapPola = (st, p) => p === 'jumlah' ? BENDA.filter(k => kenalKata(st, k)).length >= 2 : HIDUP.some(k => kenalKata(st, k)) && BENDA.filter(k => kenalKata(st, k)).length >= 2;

// Susun satu level: satu pelajaran utama (fokus) yang diajarkan dulu, lalu lima soal. Paling banyak satu hal baru per level.
export function susunLevel(st, dunia, g, hari) {
  const G = KELOMPOK[g], bagi = a => [a.filter(m => st.m[m]?.kali), a.filter(m => !st.m[m]?.kali)], belum = a => a.filter(m => !kuasa(st, m));
  const [sj, sb] = bagi(belum(sukuKelompok(g).map(s => 's:' + s))), [hj, hb] = bagi(belum(G.huruf.filter(h => siapTanyaHuruf(st, h)).map(h => 'h:' + h)));
  const [kj, kb] = bagi(belum(Object.keys(KATA).filter(k => KATA[k].kelompok === g && KATA[k].gambar && !KATA[k].kejutan && siapKata(st, k)).map(k => 'k:' + k)));
  const [cj, cb] = bagi(belum(Object.keys(POLA).filter(p => POLA[p].g <= g && siapPola(st, p)).map(p => 'c:' + p)));
  const latih = [...sj.slice(0, 3), ...hj.slice(0, 2), ...kj.slice(0, 2), ...cj.slice(0, 1)], rapuh = latih.filter(m => tepat(st, m) < 2 || st.m[m].run < 0);
  // hal baru menunggu sampai pelajaran sebelumnya cukup akrab
  const baru = rapuh.length > 1 ? [] : [kj.length < 2 && kb[0], cj.length < 1 && cb[0], hj.length < 2 && hb[0], sj.length < 3 && sb[0]].filter(Boolean);
  const tahu = Object.keys(st.m).filter(m => kuasa(st, m)), tiba = tahu.filter(m => st.m[m].due <= hari).sort((a, b) => st.m[a].due - st.m[b].due), lama = kocok(Object.keys(st.m).filter(m => m[0] !== 'c' && (st.m[m].s === 'ulang' || (st.m[m].s === 'latih' && st.m[m].kali && !latih.includes(m))))).sort((a, b) => (st.m[b].s === 'ulang') - (st.m[a].s === 'ulang'));
  const kejut = KELOMPOK.slice(0, g + 1).map(x => x.kejutan && polos(x.kejutan)).filter(k => k && KATA[k].gambar && !st.m['k:' + k] && siapKata(st, k)), pakaiKejut = kejut.length && st.main % 3 === 2;
  const lemah = kocok(latih).sort((a, b) => (st.m[a].run < 0 ? -1 : 0) - (st.m[b].run < 0 ? -1 : 0)), fokus = baru[0] || lemah[0] || lama[0] || tiba[0] || acak(tahu), ajar = !!baru[0];
  const kolam = lemah.filter(m => m !== fokus), h = [], ambil = (...sumber) => { for (const s of sumber) { const c = s.find(m => m && m !== fokus && !h.includes(m)); if (c) return h.push(c); } h.push(acak(tahu.filter(m => m !== h.at(-1) && m !== fokus))); };
  if (ajar) { h.push(fokus, fokus); ambil(tiba, kolam, kocok(tahu)); h.push(fokus); ambil(pakaiKejut ? ['k:' + kejut[0]] : [], lama, kolam, tiba, kocok(tahu)); }
  else { ambil(pakaiKejut ? ['k:' + kejut[0]] : [], tiba, kocok(tahu)); h.push(fokus); ambil(kolam, lama, tiba); if (fokus[0] !== 'c') h.push(fokus); else ambil(kolam, tiba); ambil(st.main % 2 ? lama : [], kolam, tiba, kocok(tahu)); }
  let ke = 0; const l = h.map(m => soal(st, dunia, m, m === fokus && ajar ? ke++ : -1)); l.fokus = { m: fokus, baru: ajar, kartu: kartuBelajar(st, fokus, ajar) }; return l;
}
// Kartu belajar pembuka: satu yang sudah dikenal sebagai pijakan, lalu yang utama.
function kartuBelajar(st, m, ajar) {
  const x = isi(m); if (m[0] === 'c') { const k = [HIDUP, BENDA].map(a => a.filter(q => kenalKata(st, q))).filter(a => a.length).map(a => 'k:' + acak(a)); return x === 'jumlah' ? k.slice(-1) : k; } if (!ajar) return [m]; if (m[0] !== 's') return [m];
  const g = graf(x), sdr = Object.keys(DILATIH).filter(s => s !== x && g.length === 2 && x.length === 2 && s.length === 2 && s[0] === x[0] && tepat(st, 's:' + s)).at(-1);
  return sdr ? ['s:' + sdr, m] : g.length === 2 && VOKAL.includes(g[1]) ? ['h:' + g[1], m] : [m];
}
// ke: urutan soal untuk pelajaran baru (0 = dibantu, 1 = mengenali, 2 = menyusun); -1 = soal biasa.
export function soal(st, dunia, m, ke = -1) {
  const s = buatSoal(st, dunia, m, ke); return ke === 0 ? { ...s, dibantu: true } : s;
}
function buatSoal(st, dunia, m, ke) {
  const j = jenis(m), x = isi(m), r = st.m[m], tingkat = r?.tingkat || 1, n = tingkat === 1 ? 2 : 3, buka = KELOMPOK.slice(0, terbuka(st) + 1).flatMap(g => g.huruf), satu = buka.filter(h => h.length === 1);
  const pakai = r?.bukti.at(-1)?.k || '', baru = !r?.kali;
  if (j === 'huruf') {
    const kons = kocok((x.length > 1 ? ['ng', 'ny', 'n', 'm', 'g'] : satu.filter(c => siapHuruf(st, c))).filter(h => h !== x)), lain = VOKAL.includes(x) ? kocok(VOKAL.filter(v => v !== x)) : [...(tingkat < 3 ? kons.filter(h => !mirip(h, x)) : kons.sort((a, b) => mirip(b, x) - mirip(a, x))), ...kocok(VOKAL)], pilihan = kocok([x, ...lain.slice(0, n - 1)]);
    if (!AWAL[x] && x !== 'ng') return { m, baru, mode: 'kenali', mek: dunia + (pakai === dunia + '-bentuk' ? '-besar' : '-bentuk'), besar: pakai === dunia + '-bentuk', target: x, pilihan, petunjuk: { bentuk: pakai === dunia + '-bentuk' ? x : x.toUpperCase() } };
    const besar = pakai === dunia + '-kenali', kata = x === 'ng' ? null : acak(AWAL[x]).split('-');
    return { m, baru, mode: 'kenali', mek: dunia + (besar ? '-besar' : '-kenali'), besar, target: x, pilihan, petunjuk: x === 'ng' ? acak([{ kata: ['binta', 'ng'], ke: 1 }, { kata: ['pisa', 'ng'], ke: 1 }, { kata: ['uda', 'ng'], ke: 1 }]) : { kata, ke: 0, awal: true } };
  }
  if (j === 'suku') {
    const p = PETUNJUK[x] || [], q = p.length ? acak(p.slice(0, 3)) : { suku: [x], ke: 0 }, gabung = ke < 0 ? pakai !== dunia + '-gabung' : ke === 2, petunjuk = { kata: q.suku, ke: q.ke }, [ki, ka] = belah(x), biasa = x.length === 2;
    if (gabung) { // hero membawa separuh, anak memilih separuh lagi
      const kanan = dunia !== 'dinosaurus', t = kanan ? ka : ki;
      const kolam = kanan ? (VOKAL.includes(ka) ? VOKAL.filter(v => v !== 'e').concat(ka === 'e' ? ['e'] : []) : ['n', 's', 't', 'm', 'h', ...(buka.includes('ng') ? ['ng', 'k'] : [])]) : ki.length === 1 || ki === 'ng' || ki === 'ny' ? [...satu.filter(c => siapHuruf(st, c)), 's', 'b'] : ['m', 's', 'b', 'l', 'k', 't', 'n', 'p', 'r'].map(h => h + ki.at(-1));
      return { m, baru, mode: 'gabung', mek: dunia + '-gabung', bawa: kanan ? ki : ka, depan: kanan, hasil: p => kanan ? ki + p : p + ka, target: t, pilihan: kocok([t, ...kocok([...new Set(kolam)].filter(c => c !== t)).slice(0, n - 1)]), petunjuk };
    }
    const dekat = kocok(biasa ? [...VOKAL.filter(v => v !== 'e').filter(v => v !== x[1]).map(v => x[0] + v), ...satu.filter(h => h !== x[0]).map(h => h + x[1])] : sukuKelompok(DILATIH[x]).filter(s => s !== x));
    // pengecoh diutamakan yang sudah pernah diajarkan; pada awalnya berupa huruf vokal
    const kenal = dekat.filter(s => tepat(st, 's:' + s)); dekat.splice(0, dekat.length, ...new Set([...kenal, ...(biasa ? kocok(VOKAL.filter(v => v !== x[1] && !(x === 'me' && v === 'e'))) : []), ...dekat]));
    return { m, baru, mode: 'kenali', mek: dunia + '-kenali', target: x, pilihan: kocok([x, ...dekat.slice(0, n - 1)]), petunjuk };
  }
  if (j === 'kalimat') { // pilihan berupa pasangan gambar; satu bagian saja yang berbeda, jadi seluruh kalimat harus dibaca
    const benda = kocok(BENDA.filter(k => kenalKata(st, k)));
    if (x === 'jumlah') {
      const kata = Object.keys(ANGKA).filter(k => graf(k).every(h => VOKAL.includes(h) || buka.includes(h))), k = acak(kata), b = benda[0], kunci = (q, w) => q + ' ' + w, lain = [...kocok(kata.filter(q => q !== k)).map(q => kunci(q, b)), kunci(k, benda[1])];
      return { m, baru: false, mode: 'kalimat', mek: dunia + '-kalimat', teks: kunci(k, b), target: kunci(k, b), pilihan: kocok([kunci(k, b), ...kocok(lain).slice(0, n - 1)]), pasangan: p => ({ gambar: p.split(' ')[1], kali: ANGKA[p.split(' ')[0]] }), petunjuk: { baca: true, kata: [k, b] } };
    }
    const h = kocok(HIDUP.filter(k => kenalKata(st, k))), a = h[0], b = benda[0], kal = (p, q) => `${p} ${x} ${q}`, lain = [kal(a, benda[1]), h[1] ? kal(h[1], b) : benda[2] ? kal(a, benda[2]) : null, h[1] ? kal(h[1], benda[1]) : null].filter(Boolean);
    return { m, baru: false, mode: 'kalimat', mek: dunia + '-kalimat', teks: kal(a, b), target: kal(a, b), pilihan: kocok([kal(a, b), ...lain.slice(0, n - 1)]), pasangan: p => ({ gambar: p.split(' ')[0], dan: p.split(' ')[2] }), petunjuk: { baca: true, kata: [a, x, b] } };
  }
  const buat = Object.keys(KATA).filter(k => k !== x && KATA[k].gambar && KATA[k].kelompok <= Math.max(KATA[x].kelompok, 1)), dekat = tingkat === 3 ? buat.sort((a, b) => serupa(b, x) - serupa(a, x)) : kocok(buat);
  return { m, baru: false, mode: 'baca', mek: dunia + '-baca', bawa: x, gambar: true, target: x, pilihan: kocok([x, ...dekat.slice(0, n - 1)]), petunjuk: { baca: true, kata: KATA[x].suku } };
}
const MIRIP = ['bdp', 'mnhu', 'il', 'cek', 'ao', 'gpq', 'yv', 'rn'], mirip = (a, b) => MIRIP.some(g => g.includes(a) && g.includes(b)) ? 1 : 0;
const serupa = (a, b) => (a[0] === b[0] ? 2 : 0) + (KATA[a].suku.some(s => KATA[b].suku.includes(s)) ? 1 : 0) + Math.random() * .5;

// Ringkasan untuk orang tua.
export function laporan(st, hari) {
  const pilih = (j, ...s) => Object.keys(st.m).filter(m => jenis(m) === j && s.includes(st.m[m].s)).map(isi), g = terbuka(st), k = kemajuan(st, g);
  const sulit = Object.entries(st.m).filter(([, r]) => r.kali >= 4 && r.s !== 'kuasa' && r.tepat / r.kali < .7).sort((a, b) => a[1].tepat / a[1].kali - b[1].tepat / b[1].kali).map(([m]) => m).slice(0, 5), tukar = Object.entries(st.tukar).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
  const h = KELOMPOK[g].huruf.filter(x => !kuasa(st, 'h:' + x)), contoh = x => polos(acak(AWAL[x]));
  const th = tukar.find(([q, n]) => /^[a-z] dan [a-z]$/.test(q) && n >= 3); // hanya pasangan huruf
  const saran = th ? `${th[0]} masih sering tertukar. Tulis keduanya besar-besar di kertas, lalu minta anak menunjuk salah satunya.` : h.length && AWAL[h[0]] ? `Cari benda di rumah yang bunyi awalnya sama dengan ${contoh(h[0])} (huruf ${h[0]}).` : k.suku < k.perlu && k.satuan === 'suku kata' ? `Main tebak suku kata: ucapkan dua bunyi terpisah, misalnya "${sukuKelompok(g).find(s => !kuasa(st, 's:' + s)).replace(/^(.*?)(ng|.)$/, '$1… $2')}", lalu minta anak menyambungnya.` : 'Baca bersama buku cerita pendek dan minta anak mencari kata yang sudah dikenalnya.';
  return { huruf: { kuasa: pilih('huruf', 'kuasa'), latih: pilih('huruf', 'latih', 'ulang') }, suku: { kuasa: pilih('suku', 'kuasa'), latih: pilih('suku', 'latih', 'ulang') }, kata: { kuasa: pilih('kata', 'kuasa'), latih: pilih('kata', 'latih', 'ulang') }, kalimat: { kuasa: pilih('kalimat', 'kuasa'), latih: pilih('kalimat', 'latih', 'ulang') }, sulit, tukar, g, k, saran, nama: sebutKelompok(g), lanjut: g < AKHIR ? sebutKelompok(g + 1) : null, tiba: Object.values(st.m).filter(r => r.s === 'kuasa' && r.due <= hari).length };
}
export function kataPeriksa(st) { const a = kocok(Object.keys(KATA).filter(k => kuasa(st, 'k:' + k))), b = kocok(Object.keys(KATA).filter(k => status(st, 'k:' + k) === 'latih')), g = terbuka(st), c = KELOMPOK.slice(0, g).map(x => x.kejutan).filter(Boolean).map(polos); return [...new Set([...a.slice(0, 2), ...c.slice(-1), ...a.slice(2), ...b])].slice(0, 3); }
