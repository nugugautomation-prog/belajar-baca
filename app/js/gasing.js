// G1 Tarik dan Lepas: menarik tali dari konsonan ke vokal, lalu gasing berputar.
import { THREE, W, cat, benda, acak, pindah, jeda, kartu, buang, bingkai, langit, bayangan, percikan } from './bantu3d.js';
import { gasing as modelGasing } from './model.js';

export function buatGasing(alat) {
  const adegan = new THREE.Scene(); adegan.background = langit('#5b2a4c', '#ffb469'); adegan.fog = new THREE.Fog(0xe08a55, 22, 55);
  const kam = new THREE.PerspectiveCamera(45, 1, .1, 120);
  adegan.add(new THREE.HemisphereLight(0xffe6c2, 0x7a3b2a, 2.3));
  const sinar = new THREE.DirectionalLight(0xffd29a, 2.5); sinar.position.set(-6, 11, 5); adegan.add(sinar);

  const tanah = benda(new THREE.CircleGeometry(50, 40), 0xc47a45, [0, -.42, 0], adegan); tanah.rotation.x = -Math.PI / 2;
  // arena kayu
  const arena = new THREE.Group(); adegan.add(arena);
  benda(new THREE.CylinderGeometry(1, 1.03, .4, 48), 0x7b4424, [0, -.21, 0], arena); benda(new THREE.CylinderGeometry(.95, .95, .42, 48), 0xe0a860, [0, -.19, 0], arena);
  for (const [r, w] of [[.7, 0xc98a45], [.67, 0xe0a860], [.26, 0xd9482b], [.22, 0xf0c17c]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(r, 48), cat(w)); l.rotation.x = -Math.PI / 2; l.position.y = .022 + (.8 - r) * .02; arena.add(l); }

  // berugak (balai beratap ilalang) dan bendera
  const berugak = (x, z, s) => {
    const g = new THREE.Group(); for (const a of [-1, 1]) for (const b of [-1, 1]) benda(new THREE.CylinderGeometry(.09, .11, 2.2, 6), 0x6b3b22, [a * 1.1, 1.1, b * .9], g);
    benda(new THREE.BoxGeometry(2.8, .22, 2.3), 0x9a5b32, [0, .75, 0], g); const at = benda(new THREE.ConeGeometry(2.5, 1.9, 4), 0xb98a48, [0, 3, 0], g); at.rotation.y = Math.PI / 4; at.scale.z = .85; benda(new THREE.BoxGeometry(1.3, .22, .25), 0x8d6431, [0, 3.85, 0], g);
    g.position.set(x, -.4, z); g.scale.setScalar(s); adegan.add(g);
  };
  berugak(-9, -10, 1.25); berugak(9.5, -11, 1.4); berugak(0, -16, 1.5);
  [[-15, -20, 9], [14, -22, 11], [0, -27, 12]].forEach(([x, z, r]) => { const b = benda(new THREE.IcosahedronGeometry(r, 1), 0x8a4660, [x, -r * .4, z], adegan); b.scale.y = .8; });
  const matahari = benda(new THREE.CircleGeometry(3.6, 32), new THREE.MeshBasicMaterial({ color: 0xffe08a, fog: false }), [-7, 6.5, -40], adegan);
  const umbul = [];
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, x = Math.cos(a) * 8.6, z = Math.sin(a) * 6.8 - .6; benda(new THREE.CylinderGeometry(.07, .09, 3, 6), 0xd9b45e, [x, 1, z], adegan); const s = new THREE.Shape([[0, 0], [1.05, -.33], [0, -.66]].map(p => new THREE.Vector2(...p))); const m = benda(new THREE.ShapeGeometry(s), cat([0xffc83d, 0xfff6e0, 0xd9482b, 0x3e9c8f].at(i % 4), { side: THREE.DoubleSide }), [x, 2.45, z], adegan); umbul.push(m); }
  // penonton
  const penonton = [-6.2, -4.5, -2.9, -1.3, 1.3, 2.9, 4.5, 6.2].map((x, i) => {
    const g = new THREE.Group(); benda(new THREE.ConeGeometry(.55, 1.35, 9), [0x3e9c8f, 0xffc83d, 0x5b4aa8, 0xfff6e0, 0xd9482b].at(i % 5), [0, .65, 0], g); benda(new THREE.IcosahedronGeometry(.38, 2), 0xc98a5e, [0, 1.45, 0], g); benda(new THREE.SphereGeometry(.4, 10, 6, 0, 7, 0, 1.35), 0x33222a, [0, 1.52, -.03], g);
    for (const s of [-1, 1]) benda(new THREE.IcosahedronGeometry(.05, 0), W.malam, [s * .14, 1.46, .36], g);
    g.position.set(x, -.4, -6.1 + Math.abs(x) * .13); adegan.add(g); return g;
  });
  // lonceng
  const lonceng = new THREE.Group(); benda(new THREE.LatheGeometry([[0, .75], [.24, .72], [.34, .4], [.42, .12], [.6, 0], [.55, 0]].map(a => new THREE.Vector2(...a)), 14), cat(0xf0b429, { side: THREE.DoubleSide }), [0, -.75, 0], lonceng); benda(new THREE.IcosahedronGeometry(.14, 1), 0x8a5a1c, [0, -.75, 0], lonceng); adegan.add(lonceng);
  const tiang = new THREE.Group(); for (const s of [-1, 1]) benda(new THREE.CylinderGeometry(.09, .11, 2.5, 6), 0x7b4424, [s * .85, 1.25, 0], tiang); benda(new THREE.BoxGeometry(2.1, .18, .2), 0x7b4424, [0, 2.5, 0], tiang); adegan.add(tiang);

  // gasing
  const gasing = new THREE.Group(), putar = new THREE.Group(); gasing.add(putar); adegan.add(gasing);
  const bayang = bayangan(1, adegan, [0, .05, 0], .3);

  const tali = benda(new THREE.CylinderGeometry(.09, .09, 1, 7), 0xfff0c9, [0, 0, 0], adegan), genggam = benda(new THREE.TorusGeometry(.33, .1, 6, 16), 0xd9482b, [0, 0, 0], adegan);
  const percik = percikan(adegan), Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), P = new THREE.Vector3();
  let aspek = 2, soal, pasak = [], kHuruf = null, tarik = null, terbuka = false, waktu = 0, laju = 0, sorak = 0, jalan = null, denting = 0;
  const pangkal = () => aspek < 1 ? P.set(0, 0, 4.1) : P.set(-4.1, 0, 1.2);
  const letak = (i, n) => aspek < 1 ? [(i - (n - 1) / 2) * (n === 2 ? 3.4 : 2.6), 0, -.9] : [[1.5, 0, -1.2], [4.6, 0, .6], [1.5, 0, 2.7]].at(n === 2 ? i * 2 : i);
  const sumbu = () => new THREE.Vector3(gasing.position.x, 1.05, gasing.position.z);
  const ujung = new THREE.Vector3();
  const lepasTali = () => ujung.copy(sumbu()).add(aspek < 1 ? new THREE.Vector3(0, .1, -3.6) : new THREE.Vector3(1.7, .3, .1));

  const dunia = {
    adegan, kam,
    pakai(i) { [...putar.children].forEach(buang); putar.add(modelGasing(i)); },
    atur(a) {
      aspek = a;
      if (a < 1) { arena.scale.set(4.6, 1, 6.4); lonceng.position.set(0, 2.45, -4.6); kam.position.set(0, 12, 11.5); kam.lookAt(0, .3, 0); bingkai(kam, a, 8.3, 11, 16.5); }
      else { arena.scale.set(7.6, 1, 4.9); lonceng.position.set(-.6, 2.45, -4.1); kam.position.set(0, 8.4, 11.5); kam.lookAt(0, 2.2, 0); bingkai(kam, a, 14.6, 7.9, 14); }
      tiang.position.set(lonceng.position.x, 0, lonceng.position.z);
      pasak.forEach((p, i) => p.g.position.set(...letak(i, pasak.length))); if (!jalan) gasing.position.copy(pangkal()); lepasTali();
    },
    async mulai(s) {
      soal = s; dunia.bersih(); gasing.position.copy(pangkal()); jalan = null;
      kHuruf = kartu(s.hero || { teks: '?' }); adegan.add(kHuruf);
      pasak = s.opsi.map(({ p, isi }, i) => { const g = new THREE.Group(); benda(new THREE.CylinderGeometry(.3, .42, .9, 9), 0x7b4424, [0, .45, 0], g); benda(new THREE.CylinderGeometry(.62, .62, .16, 14), 0xffc83d, [0, .08, 0], g); const k = kartu(isi); k.position.set(0, 1.75, .1); g.add(k); g.position.set(...letak(i, s.opsi.length)); g.scale.setScalar(.01); adegan.add(g); return { p, g }; });
      tali.visible = genggam.visible = true; lepasTali(); await jeda(600);
    },
    bersih() { pasak.forEach(p => buang(p.g)); pasak = []; if (kHuruf) buang(kHuruf); kHuruf = null; tarik = null; tali.visible = genggam.visible = false; },
    buka(x) { terbuka = x; tarik = null; if (x) { lepasTali(); tali.visible = genggam.visible = true; } },
    // Vokal yang akan terpilih bila jari dilepas sekarang. Sorotan dan hasil memakai hitungan yang sama.
    calon(x, y) { const v = pasak.map(p => ({ p, j: jarak(alat.layar(p.g, 1, 'y'), x, y) })).sort((a, b) => a.j - b.j)[0]; return v && v.j < alat.raih(1.9) ? v.p : null; },
    jari(jenis, x, y) {
      if (!terbuka) return;
      if (jenis === 'turun') {
        const v = pasak.map(p => ({ p, j: jarak(alat.layar(p.g, 1.3, 'y'), x, y) })).sort((a, b) => a.j - b.j)[0];
        if (jarak(alat.layar(genggam), x, y) < alat.raih(1.9) || jarak(alat.layar(gasing, 1.2, 'y'), x, y) < alat.raih(1.7)) { tarik = { x, y }; alat.sentuh(); alat.efek.sentuh(); if (soal.mode === 'gabung') alat.ucap(['h-' + soal.hero.teks]); }
        else if (v.j < alat.raih(1.5)) { alat.sentuh(); dunia.lepas(v.p); }
      }
      if (jenis === 'gerak' && tarik) { ujung.copy(alat.keLantai(x, y, 1)); tarik.ke = dunia.calon(x, y); }
      if (jenis === 'naik' && tarik) {
        tarik = null; const p = dunia.calon(x, y); if (p) dunia.lepas(p); else lepasTali();
      }
    },
    lepas(p) { terbuka = false; ujung.set(p.g.position.x, .9, p.g.position.z); alat.jawab(p.p); },
    kurangi(sisa) { pasak = pasak.filter(p => { if (sisa.includes(p.p)) return true; buang(p.g); return false; }); },
    sorot(t, ya) { const p = pasak.find(p => p.p === t); if (p) p.sorot = ya; },
    sasaran: t => [genggam, pasak.find(p => p.p === t)?.g],
    async hasil(p, tepat) {
      const v = pasak.find(q => q.p === p), suku = soal.sesudah(p); await jeda(200);
      pasak.forEach(q => { q.mati = q !== v; }); // vokal lain menyingkir supaya jelas gasing menuju yang mana
      alat.efek.putar(); tali.visible = genggam.visible = false; laju = tepat ? 26 : 15; jalan = { t: 0, ke: new THREE.Vector3(v.g.position.x, 0, Math.min(v.g.position.z + 1, 1.8)) }; await jeda(620);
      v.mati = true; buang(kHuruf); kHuruf = kartu(suku); adegan.add(kHuruf); // konsonan dan vokal bertemu
      await alat.ucap(['s-' + suku.teks]); await jeda(350);
      if (tepat) { alat.efek.tepat(); percik.pecah(sumbu(), 5); sorak = 2.2; await jeda(700); alat.efek.lonceng(); denting = 1; await jeda(900); }
      else { await jeda(500); laju = 0; jalan = null; buang(kHuruf); kHuruf = kartu(soal.hero || { teks: '?' }); adegan.add(kHuruf); pasak.forEach(q => { q.mati = false; }); await jeda(350); }
    },
    async akhir() { dunia.bersih(); jalan = { t: 0, ke: new THREE.Vector3(0, 0, 0) }; laju = 30; sorak = 4; for (let i = 0; i < 3; i++) { alat.efek.lonceng(); denting = 1; percik.pecah(sumbu(), 6); await jeda(620); } },
    ulangDunia() { dunia.bersih(); jalan = null; laju = 0; sorak = 0; terbuka = false; gasing.position.copy(pangkal()); },
    maju(dt) {
      waktu += dt; sorak = Math.max(0, sorak - dt); denting = Math.max(0, denting - dt * .7);
      if (jalan) { // melaju ke vokal yang dipilih, lalu berputar kecil di tempat itu
        jalan.t += dt; const r = Math.max(0, Math.min(1, jalan.t - .6)) * .45, q = jalan.ke; D.set(q.x + Math.sin(jalan.t * 4) * r, 0, q.z + Math.cos(jalan.t * 4) * r); gasing.position.lerp(D, 1 - Math.exp(-7 * dt));
      }
      else gasing.position.lerp(pangkal(), 1 - Math.exp(-7 * dt));
      laju = jalan ? laju : pindah(laju, 0, 4, dt); putar.rotation.y -= laju * dt;
      gasing.rotation.z = jalan ? Math.sin(waktu * 5) * .09 : pindah(gasing.rotation.z, .1, 5, dt); gasing.rotation.x = jalan ? Math.cos(waktu * 5) * .09 : 0;
      bayang.position.x = gasing.position.x; bayang.position.z = gasing.position.z;
      if (kHuruf) kHuruf.position.set(gasing.position.x, 2.85, gasing.position.z + .2);
      if (tali.visible) { const a = sumbu(); D.copy(ujung).sub(a); const j = D.length(); tali.scale.y = j; tali.position.copy(a).addScaledVector(D, .5); tali.quaternion.setFromUnitVectors(Y, D.normalize()); genggam.position.copy(ujung); genggam.rotation.set(1.1, waktu * .5, 0); genggam.scale.setScalar(tarik ? 1.15 : 1 + Math.sin(waktu * 4) * .08); }
      for (const p of pasak) p.g.scale.setScalar(pindah(p.g.scale.x, p.mati ? .001 : 1 + (p.sorot ? Math.sin(waktu * 6) * .12 : 0) + (tarik?.ke === p ? .16 : 0), 9, dt));
      penonton.forEach((p, i) => { p.position.y = -.4 + Math.abs(Math.sin(waktu * 7 + i)) * Math.min(1, sorak) * .55; p.rotation.z = Math.sin(waktu * 1.5 + i) * .04; });
      umbul.forEach((u, i) => { u.rotation.y = Math.sin(waktu * 2.4 + i) * .4; }); lonceng.rotation.z = Math.sin(waktu * 13) * denting * .5;
      percik.maju(dt);
    },
  };
  return dunia;
}
const jarak = (a, x, y) => Math.hypot(a.x - x, a.y - y);
