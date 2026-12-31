// D1 Cangkang Telur: menyatukan cangkang konsonan dengan cangkang vokal.
import { THREE, W, cat, benda, acak, pindah, jeda, kartu, buang, bingkai, langit, bayangan, percikan } from './bantu3d.js';
import { dino, DINO } from './model.js';

export function buatDinosaurus(alat) {
  const adegan = new THREE.Scene(); adegan.background = langit('#3fa4b8', '#ffe2a6'); adegan.fog = new THREE.Fog(0xf3dfa8, 30, 95);
  const kam = new THREE.PerspectiveCamera(45, 1, .1, 120);
  adegan.add(new THREE.HemisphereLight(0xfff4d8, 0x4e7a43, 2.3));
  const sinar = new THREE.DirectionalLight(0xffe3a8, 2.5); sinar.position.set(-7, 10, 7); adegan.add(sinar);

  const tanah = new THREE.PlaneGeometry(90, 60, 30, 20), pt = tanah.attributes.position;
  for (let i = 0; i < pt.count; i++) { const r = Math.hypot(pt.getX(i), pt.getY(i)); if (r > 9) pt.setZ(i, acak(-.3, .9) * Math.min(1, (r - 9) / 8)); } tanah.computeVertexNormals();
  const lantai = benda(tanah, 0x6fae4c, [0, 0, -10], adegan); lantai.rotation.x = -Math.PI / 2;
  // bukit dan gunung api
  [[-22, -34, 9, 0x5c9a55], [20, -36, 11, 0x4d8b52], [2, -42, 8, 0x7ab062], [-36, -30, 12, 0x4d8b52], [38, -32, 10, 0x5c9a55]].forEach(([x, z, r, w]) => { const b = benda(new THREE.IcosahedronGeometry(r, 1), w, [x, -r * .35, z], adegan); b.scale.y = .8; });
  benda(new THREE.CylinderGeometry(2.2, 10, 13, 9), 0x8d5a48, [-9, 5, -46], adegan); benda(new THREE.CylinderGeometry(2.4, 3.1, 1.6, 9), 0xff7a3c, [-9, 11.1, -46], adegan, { emissive: 0x7a2200 });
  const asap = [0, 1, 2].map(i => benda(new THREE.IcosahedronGeometry(1.2 + i * .5, 1), 0xfff3dd, [-9, 13 + i * 2, -46], adegan));
  // pohon pakis dan semak
  const pakis = (x, z, t) => {
    const g = new THREE.Group(); const b = benda(new THREE.CylinderGeometry(.16, .3, t, 6), 0x8a5a36, [0, t / 2, 0], g); b.rotation.z = .05;
    for (let i = 0; i < 8; i++) { const d = benda(new THREE.ConeGeometry(.36, 2.5, 4), i % 2 ? 0x2f7d43 : 0x43984c, [0, 0, 0], g); d.scale.z = .22; const a = i / 8 * Math.PI * 2; d.position.set(Math.cos(a) * 1.05, t - .12, Math.sin(a) * 1.05); d.rotation.set(0, -a, -1.95, 'YXZ'); }
    g.position.set(x, 0, z); adegan.add(g); return g;
  };
  const pohon = [[-9.5, -6, 5], [-13, -11, 7], [9.5, -7, 5.6], [13.5, -12, 7.6], [-5.6, -14, 4.6], [6, -15, 5.2]].map(a => pakis(...a));
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, x = s * acak(6, 15), b = benda(new THREE.IcosahedronGeometry(acak(.4, 1), 0), i % 3 ? 0x3d8a47 : 0x86b84e, [x, .25, acak(-12, 2)], adegan); b.scale.y = .8; }

  let dodo = dino(0), iDino = 0; adegan.add(dodo); const bayangDodo = bayangan(1.5, adegan, [0, .02, 0]);

  // sarang
  const sarang = new THREE.Group(); adegan.add(sarang);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 1.75 + acak(-.15, .15), b = benda(new THREE.CylinderGeometry(.09, .13, 1.7, 5), [0x9a6a3c, 0xb98850, 0x7c5230].at(i % 3), [Math.cos(a) * r, .22 + (i % 3) * .17, Math.sin(a) * r], sarang); b.rotation.set(Math.PI / 2, 0, a + acak(-.25, .25)); }
  benda(new THREE.CylinderGeometry(1.65, 1.5, .3, 14), 0xd9b066, [0, .12, 0], sarang);
  const hangat = new THREE.PointLight(0xffa640, 0, 7); hangat.position.set(0, 1.6, 2); sarang.add(hangat);

  // setengah telur dengan tepi bergerigi yang saling cocok
  const geoBelah = sisi => {
    const N = 12, M = 12, g = new THREE.SphereGeometry(1, N, M, sisi < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI), p = g.attributes.position;
    for (let j = 0; j <= M; j++) for (const i of [0, N]) { const n = j * (N + 1) + i, y = p.getY(n); if (Math.abs(y) < .97) p.setX(n, (j % 2 ? .11 : -.11)); }
    g.scale(1.25, 1.55, .6); g.computeVertexNormals(); return g;
  };
  const GEO = { '-1': geoBelah(-1), 1: geoBelah(1) };
  function belah(sisi, huruf, warna) {
    const g = new THREE.Group(); g.add(new THREE.Mesh(GEO[sisi].clone(), cat(warna, { side: THREE.DoubleSide })));
    [[.75, .7, .62], [.9, -.35, .5], [.45, -.95, .7]].forEach(([x, y, z], i) => { const t = benda(new THREE.IcosahedronGeometry(.17 + i * .03, 1), 0xf2a65a, [sisi * x * 1.05, y * 1.15, z * .62], g); t.scale.z = .35; });
    const k = kartu(huruf); k.position.set(sisi * .66, 0, .95); g.add(k); g.userData.k = k; return g;
  }

  // telur utuh pembawa kartu, dipakai saat mengenali suku kata dan membaca kata
  function utuh(isi, warna, besar) {
    const g = new THREE.Group(), b = new THREE.Group(); b.scale.setScalar(besar); g.add(b); for (const s of [-1, 1]) b.add(new THREE.Mesh(GEO[s].clone(), cat(warna, { side: THREE.DoubleSide })));
    [[-.7, .8], [.75, .6], [-.55, -1], [.6, -.95]].forEach(([x, y]) => { const t = benda(new THREE.IcosahedronGeometry(.18, 1), 0xf2a65a, [x, y, .42], b); t.scale.z = .35; });
    const k = kartu(isi); k.position.set(0, 0, .95); g.add(k); g.userData.k = k; return g;
  }

  const percik = percikan(adegan);
  let aspek = 2, soal, kanan, gabung, cang = [], pegang = null, terpilih = null, terbuka = false, waktu = 0, lompat = 0, hitung = 0, bayi = null, goyang = 0;
  const T = new THREE.Vector3(), rumahCangkang = i => { const n = cang.length; return aspek < 1 ? new THREE.Vector3((i - (n - 1) / 2) * (n === 2 ? 2.7 : 1.85) + (soal?.mode === 'gabung' ? .62 : 0), 1.35, 3.4) : new THREE.Vector3((n === 2 ? [-4.3, -1.5] : [-4.6, -2.35, -.1]).at(i), 1.5, .7); };
  const lubang = () => new THREE.Vector3(sarang.position.x - .02, 1.85, sarang.position.z);
  const susunUlang = () => cang.forEach((c, i) => { c.rumah = rumahCangkang(i); });

  const dunia = {
    adegan, kam,
    pakai(i) { buang(dodo); iDino = i; dodo = dino(i); adegan.add(dodo); dunia.atur(aspek); },
    atur(a) {
      aspek = a;
      if (a < 1) { sarang.position.set(.1, 0, -1.6); dodo.position.set(-2.7, 0, -4.6); dodo.rotation.y = .35; kam.position.set(0, 6.2, 12); kam.lookAt(0, 1.9, 0); bingkai(kam, a, 7, 9.5, 11.5); }
      else { sarang.position.set(3.3, 0, 0); dodo.position.set(6.3, 0, -2.8); dodo.rotation.y = -.45; kam.position.set(0, 3.9, 12); kam.lookAt(0, 1.75, 0); bingkai(kam, a, 14.4, 6.5, 12); }
      if (kanan) kanan.position.copy(lubang()); if (bayi) bayi.position.set(sarang.position.x, .3, sarang.position.z); bayangDodo.position.x = dodo.position.x; bayangDodo.position.z = dodo.position.z; susunUlang();
    },
    async mulai(s) {
      soal = s; dunia.bersih();
      kanan = s.mode === 'gabung' ? belah(1, s.hero, 0xfff1d2) : utuh(s.hero || { teks: '?' }, 0xfff1d2, 1); kanan.position.copy(lubang()); kanan.scale.setScalar(.01); adegan.add(kanan);
      const warna = [0xffd9b8, 0xd7ecc0, 0xcfe6f2];
      cang = s.opsi.map(({ p, isi }, i) => { const g = s.mode === 'gabung' ? belah(-1, isi, warna.at(i)) : utuh(isi, warna.at(i), .72); g.scale.setScalar(.01); adegan.add(g); return { p, g }; });
      susunUlang(); cang.forEach(c => c.g.position.copy(c.rumah)); await jeda(600);
    },
    bersih() { for (const g of [kanan, gabung, ...cang.map(c => c.g)]) if (g) buang(g); kanan = gabung = null; cang = []; pegang = terpilih = null; },
    buka(x) { terbuka = x; if (!x) pegang = null; },
    jari(jenis, x, y) {
      if (!terbuka) return;
      if (jenis === 'turun') {
        const d = cang.map(c => ({ c, j: jarak(alat.layar(c.g, -.5), x, y) })).sort((a, b) => a.j - b.j)[0];
        if (d && d.j < alat.raih(1.5)) { pegang = { c: d.c, x0: x, y0: y, geser: false, bunyi: false }; alat.efek.sentuh(); alat.sentuh(); }
        else if (terpilih && jarak(alat.layar(kanan), x, y) < alat.raih(2)) { alat.sentuh(); dunia.satukan(terpilih); }
      }
      if (jenis === 'gerak' && pegang) {
        if (!pegang.geser && Math.hypot(x - pegang.x0, y - pegang.y0) > 14) pegang.geser = true;
        if (pegang.geser) {
          const c = pegang.c; T.copy(alat.keDunia(x, y, c.rumah.z)); c.g.position.set(T.x + (soal.mode === 'gabung' ? .55 : 0), Math.max(1.2, T.y), c.rumah.z);
          const j = jarak(alat.layar(c.g), ...isi(alat.layar(kanan)));
          if (!pegang.bunyi && j < alat.raih(4)) { pegang.bunyi = true; if (soal.mode === 'gabung') alat.ucap(['h-' + c.p]); }
          if (j < alat.raih(.75)) { const q = c; pegang = null; dunia.satukan(q); }
        }
      }
      if (jenis === 'naik' && pegang) {
        const { c, geser } = pegang; pegang = null;
        if (!geser) terpilih = c; else if (jarak(alat.layar(c.g), ...isi(alat.layar(kanan))) < alat.raih(2)) dunia.satukan(c);
      }
    },
    satukan(c) { terbuka = false; terpilih = pegang = null; c.masuk = true; alat.jawab(c.p); },
    kurangi(sisa) { cang = cang.filter(c => { if (sisa.includes(c.p)) return true; buang(c.g); return false; }); susunUlang(); },
    sorot(t, ya) { const c = cang.find(c => c.p === t); if (c) c.sorot = ya; },
    sasaran: t => [cang.find(c => c.p === t)?.g, kanan],
    async hasil(p, tepat) {
      const c = cang.find(c => c.p === p); await jeda(260); alat.efek.retak(); goyang = 1;
      c.g.userData.k.visible = kanan.userData.k.visible = false;
      if (soal.mode !== 'gabung') c.g.visible = false;
      gabung = kartu(soal.sesudah(p)); gabung.position.copy(lubang()).add(new THREE.Vector3(0, 0, 1.2)); adegan.add(gabung);
      await alat.ucap(['s-' + soal.sesudah(p).teks]); await jeda(450);
      if (tepat) { alat.efek.tepat(); percik.pecah(lubang(), 5); lompat = 1; hitung++; hangat.intensity = hitung * 2; await jeda(900); }
      else { alat.efek.pantul(); await jeda(500); buang(gabung); gabung = null; c.g.visible = true; c.g.userData.k.visible = kanan.userData.k.visible = true; c.masuk = false; await jeda(350); }
    },
    async akhir() {
      dunia.bersih(); const a = belah(-1, { teks: ' ' }, 0xfff1d2), b = belah(1, { teks: ' ' }, 0xfff1d2); for (const g of [a, b]) { g.userData.k.visible = false; g.position.copy(lubang()); adegan.add(g); }
      for (let i = 0; i < 3; i++) { goyang = 1; kanan = b; cang = [{ p: '', g: a, rumah: lubang(), masuk: true }]; alat.efek.retak(); await jeda(420); }
      kanan = null; cang = []; bayi = dino(iDino, new THREE.Color(DINO.at(iDino).w).lerp(new THREE.Color(0xffd9a0), .45)); bayi.scale.setScalar(.01); bayi.position.set(sarang.position.x, .3, sarang.position.z); adegan.add(bayi); percik.pecah(lubang(), 7); lompat = 1.6;
      for (let i = 0; i < 24; i++) { a.position.x -= .11; b.position.x += .11; a.rotation.z += .05; b.rotation.z -= .05; a.position.y = b.position.y = 1.85 - i * .045; await jeda(16); }
      buang(a); buang(b); await jeda(900);
    },
    ulangDunia() { dunia.bersih(); if (bayi) buang(bayi); bayi = null; hitung = 0; hangat.intensity = 0; terbuka = false; },
    maju(dt) {
      waktu += dt; lompat = Math.max(0, lompat - dt); goyang = Math.max(0, goyang - dt * 1.7);
      dodo.position.y = Math.abs(Math.sin(waktu * 9)) * Math.min(1, lompat) * .8; dodo.scale.set(1.12, 1.12 * (1 + Math.sin(waktu * 2) * .015), 1.12);
      dodo.userData.kepala.rotation.z = Math.sin(waktu * 1.1) * .08; dodo.userData.kepala.rotation.y = Math.sin(waktu * .7) * .16;
      asap.forEach((a, i) => { a.position.y = 13 + (waktu * .8 + i * 2) % 6; a.scale.setScalar(.6 + (a.position.y - 13) * .16); });
      pohon.forEach((p, i) => { p.rotation.z = Math.sin(waktu * .8 + i) * .025; });
      const kocokan = Math.sin(waktu * 34) * goyang * .1;
      if (kanan) { kanan.scale.setScalar(pindah(kanan.scale.x, 1, 9, dt)); kanan.position.copy(lubang()); kanan.rotation.z = kocokan; }
      for (const c of cang) {
        const besar = 1 + (c === terpilih ? .12 : 0) + (c.sorot ? Math.sin(waktu * 6) * .09 : 0) + (pegang?.c === c ? .06 : 0);
        c.g.scale.setScalar(pindah(c.g.scale.x, besar, 9, dt)); c.g.rotation.z = c.masuk ? kocokan : Math.sin(waktu * 1.4 + c.rumah.x) * .03;
        if (pegang?.c === c && pegang.geser) continue;
        const ke = c.masuk ? lubang() : c.rumah; c.g.position.lerp(ke, 1 - Math.exp(-(c.masuk ? 14 : 8) * dt));
      }
      if (bayi) { bayi.scale.setScalar(pindah(bayi.scale.x, .72, 5, dt)); bayi.position.y = .3 + Math.abs(Math.sin(waktu * 6)) * .35; bayi.userData.kepala.rotation.z = Math.sin(waktu * 4) * .14; }
      percik.maju(dt);
    },
  };
  return dunia;
}
const jarak = (a, x, y) => Math.hypot(a.x - x, a.y - y), isi = p => [p.x, p.y];
