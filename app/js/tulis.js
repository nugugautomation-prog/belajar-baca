// Menulis huruf: jari mengikuti jalur sesuai urutan goresan. Tidak ada kata salah; tinta hanya maju bila jari di jalurnya.
// Kotak huruf 100 x 140: garis atas 10, garis tengah 50, garis bawah 100, ekor 135.
const PERUT = 'M74 66C66 44 26 46 26 75C26 104 64 106 74 84', BUSUR = 'M28 70C34 46 76 44 76 75C76 106 34 106 28 84', GUNUNG = 'M28 70C36 44 74 42 74 70L74 100';
export const GORES = {
  a: [PERUT, 'M74 50L74 100'], b: ['M28 10L28 100', BUSUR], c: ['M74 60C62 44 26 46 26 75C26 104 62 106 74 90'], d: [PERUT, 'M74 10L74 100'], e: ['M27 75L74 75C74 44 26 40 26 75C26 106 62 106 73 90'],
  f: ['M68 16C52 6 42 14 42 32L42 100', 'M24 52L64 52'], g: [PERUT, 'M74 50L74 112C74 138 38 138 28 124'], h: ['M28 10L28 100', GUNUNG], i: ['M50 50L50 100', 'M50 27L50 29'], j: ['M56 50L56 114C56 134 38 136 28 126', 'M56 27L56 29'],
  k: ['M30 10L30 100', 'M70 50L32 78', 'M42 71L72 100'], l: ['M50 10L50 100'], m: ['M18 50L18 100', 'M18 66C24 44 50 42 50 68L50 100', 'M50 66C56 44 82 42 82 68L82 100'], n: ['M28 50L28 100', GUNUNG], o: ['M50 49C18 49 18 101 50 101C82 101 82 49 50 49'],
  p: ['M28 50L28 135', BUSUR], q: [PERUT, 'M74 50L74 135'], r: ['M34 50L34 100', 'M34 72C38 52 56 46 70 54'], s: ['M70 58C58 44 30 48 32 62C34 76 70 72 70 87C70 104 38 106 28 91'], t: ['M46 24L46 84C46 102 60 104 70 96', 'M26 50L68 50'],
  u: ['M28 50L28 82C28 106 66 106 74 82', 'M74 50L74 100'], v: ['M24 50L50 100L76 50'], w: ['M14 50L32 100L50 56L68 100L86 50'], x: ['M28 50L74 100', 'M74 50L28 100'], y: ['M26 50L51 98', 'M76 50L40 135'], z: ['M28 50L74 50L28 100L74 100'],
  A: ['M50 10L18 100', 'M50 10L82 100', 'M30 70L70 70'], B: ['M26 10L26 100', 'M26 10L46 10C76 10 76 52 46 52L26 52', 'M46 52C84 52 84 100 46 100L26 100'], C: ['M80 26C60 0 20 12 20 55C20 98 60 110 80 84'], D: ['M24 10L24 100', 'M24 10C100 10 100 100 24 100'],
  E: ['M28 10L28 100', 'M28 10L74 10', 'M28 54L66 54', 'M28 100L74 100'], F: ['M30 10L30 100', 'M30 10L74 10', 'M30 54L66 54'], G: ['M80 26C60 0 20 12 20 55C20 98 60 110 80 88L80 60L56 60'], H: ['M24 10L24 100', 'M76 10L76 100', 'M24 54L76 54'], I: ['M50 10L50 100'],
  J: ['M62 10L62 78C62 104 32 106 26 84'], K: ['M26 10L26 100', 'M76 10L28 60', 'M42 47L78 100'], L: ['M30 10L30 100L76 100'], M: ['M18 10L18 100', 'M18 10L50 66L82 10L82 100'], N: ['M24 10L24 100', 'M24 10L76 100L76 10'], O: ['M50 10C8 10 8 100 50 100C92 100 92 10 50 10'],
  P: ['M28 10L28 100', 'M28 10L48 10C82 10 82 58 48 58L28 58'], Q: ['M50 10C8 10 8 100 50 100C92 100 92 10 50 10', 'M58 76L84 106'], R: ['M28 10L28 100', 'M28 10L48 10C82 10 82 56 48 56L28 56', 'M50 56L78 100'], S: ['M76 24C60 2 24 8 26 32C28 56 78 52 78 78C78 106 34 106 22 84'],
  T: ['M50 10L50 100', 'M18 10L82 10'], U: ['M22 10L22 70C22 110 78 110 78 70L78 10'], V: ['M18 10L50 100L82 10'], W: ['M10 10L30 100L50 34L70 100L90 10'], X: ['M22 10L78 100', 'M78 10L22 100'], Y: ['M18 10L50 54', 'M82 10L50 54L50 100'], Z: ['M22 10L78 10L22 100L78 100'],
};
const NS = 'http://www.w3.org/2000/svg', el = (n, a, induk) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); induk?.append(e); return e; };

// Pasang papan tulis ke elemen svg. selesai() dipanggil setelah dua putaran: dengan jalur, lalu jalur tipis.
export function papanTulis(svg, huruf, { selesai, bunyi }) {
  const jalur = GORES[huruf]; let putaran = 0, g = 0, maju = 0, titik = [], aktif = false, tinta = [], bola, panah, jam, mati = false;
  svg.setAttribute('viewBox', /[gjpqyQ]/.test(huruf) ? '0 0 100 142' : '0 0 100 110');
  function mulai() {
    svg.innerHTML = ''; g = 0; tinta = [];
    for (const [y, w] of [[10, '#d8c79a'], [50, '#e6d9b4'], [100, '#c9b27a']]) el('path', { d: `M2 ${y}H98`, stroke: w, 'stroke-width': .8, 'stroke-dasharray': y === 50 ? '3 3' : 'none' }, svg);
    for (const d of jalur) el('path', { d, class: putaran ? 'tipis' : 'tebal' }, svg);
    for (const d of jalur) { const p = el('path', { d, class: 'tinta' }, svg), n = p.getTotalLength(); p.style.strokeDasharray = `0 ${n + 9}`; p.style.display = 'none'; tinta.push({ p, n }); }
    panah = el('path', { d: 'M-3.400 -3.600L3.400 0L-3.400 3.600', class: 'panah' }, svg); bola = el('circle', { r: 6.500, class: 'bola' }, svg); goresan();
  }
  function goresan() { const { p, n } = tinta[g], m = Math.max(1, Math.round(n / 2.500)); titik = Array.from({ length: m + 1 }, (_, i) => p.getPointAtLength(n * i / m)); maju = 0; gambar(); }
  function gambar() {
    const { p, n } = tinta[g], m = titik.length - 1; p.style.display = maju ? '' : 'none'; p.style.strokeDasharray = maju ? `${n * maju / m} ${n + 9}` : `0 ${n + 9}`; const a = titik[maju], b = titik[Math.min(m, maju + 3)];
    bola.setAttribute('cx', a.x); bola.setAttribute('cy', a.y); const c = titik[Math.min(m, maju + 6)], s = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; panah.setAttribute('transform', `translate(${c.x} ${c.y}) rotate(${s})`); panah.style.display = maju + 6 > m && m > 3 ? 'none' : '';
  }
  const posisi = e => { const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(svg.getScreenCTM().inverse()); };
  function ikut(e) {
    if (!aktif || mati) return; const q = posisi(e), m = titik.length - 1; let gerak = false;
    // hanya boleh maju sedikit demi sedikit, supaya arah dan urutannya benar
    for (let k = 0; k < 14 && maju < m; k++) { const t = titik[maju + 1]; let kena = false; for (let j = 1; j <= 3 && maju + j <= m; j++) { const u = titik[maju + j]; if (Math.hypot(u.x - q.x, u.y - q.y) < 13) kena = true; } if (!kena || Math.hypot(t.x - q.x, t.y - q.y) > 17) break; maju++; gerak = true; }
    if (gerak) gambar();
    if (maju >= m) {
      bunyi('gores'); g++;
      if (g < tinta.length) { aktif = false; goresan(); }
      else { aktif = false; bola.remove(); panah.remove(); putaran++; mati = true; jam = setTimeout(() => { mati = false; if (putaran < 2) mulai(); else selesai(); }, putaran < 2 ? 900 : 500); }
    }
  }
  svg.onpointerdown = e => { if (mati) return; e.preventDefault(); const q = posisi(e), dekat = t => Math.hypot(t.x - q.x, t.y - q.y) < 20; if (!dekat(titik[maju]) && dekat(titik[0])) { maju = 0; gambar(); } /* anak mengulang goresan dari awal */ if (dekat(titik[maju])) { aktif = true; try { svg.setPointerCapture(e.pointerId); } catch { } ikut(e); } };
  svg.onpointermove = ikut; svg.onpointerup = svg.onpointercancel = () => { aktif = false; };
  mulai(); return () => { clearTimeout(jam); mati = true; svg.onpointerdown = svg.onpointermove = null; };
}
