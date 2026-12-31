// A1 Jalur Bintang: mengemudikan pesawat ke bintang yang bunyinya disebut.
import { THREE, W, cat, benda, acak, pindah, jeda, kartu, buang, bingkai, langit, percikan } from './bantu3d.js';
import { planet as modelPlanet } from './model.js';

export function buatAntariksa(alat) {
  const adegan = new THREE.Scene(); adegan.background = langit('#160f3a', '#5a3fae'); adegan.fog = new THREE.Fog(0x3a2a80, 26, 70);
  const kam = new THREE.PerspectiveCamera(50, 1, .1, 120);
  adegan.add(new THREE.HemisphereLight(0xcfc4ff, 0x3a2360, 2.2));
  const sinar = new THREE.DirectionalLight(0xfff0cc, 2.6); sinar.position.set(-6, 8, 6); adegan.add(sinar);

  // bintang jauh
  const titik = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i++) titik.set([acak(-45, 45), acak(-22, 32), acak(-72, -2)], i * 3);
  const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.BufferAttribute(titik, 3));
  adegan.add(new THREE.Points(gt, new THREE.PointsMaterial({ color: 0xfff3cf, size: .19, fog: false })));

  // planet
  const planet = (r, w, p, cincin) => {
    const g = new THREE.Group(); benda(new THREE.IcosahedronGeometry(r, 2), cat(w, { fog: false }), [0, 0, 0], g);
    for (let i = 0; i < 6; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(r * .93); benda(new THREE.IcosahedronGeometry(r * acak(.12, .26), 1), cat(new THREE.Color(w).multiplyScalar(.82), { fog: false }), [v.x, v.y, v.z], g); }
    if (cincin) { const c = benda(new THREE.TorusGeometry(r * 1.65, r * .13, 4, 40), cat(cincin, { fog: false }), [0, 0, 0], g); c.scale.z = .3; c.rotation.x = 1.25; c.rotation.y = .3; }
    g.position.set(...p); adegan.add(g); return g;
  };
  const p1 = planet(6.5, 0xf28c38, [-19, 9, -46], 0xffdb8a), p2 = planet(3.6, 0x4fc0c4, [17, 12, -44]), tujuan = new THREE.Group(); tujuan.position.set(26, -17, -60); adegan.add(tujuan);

  // batu yang lewat memberi rasa melaju
  const batu = Array.from({ length: 16 }, () => { const b = benda(new THREE.DodecahedronGeometry(acak(.25, .8)), 0x8374b8, [0, 0, 0], adegan); taruh(b, acak(-60, 5)); return b; });
  function taruh(b, z) { const s = Math.random() < .5 ? -1 : 1; b.position.set(s * acak(7, 17), acak(-5, 6), z); }

  // pesawat
  const pesawat = new THREE.Group(); adegan.add(pesawat);
  const badan = benda(new THREE.LatheGeometry([[0, -1.25], [.42, -1.15], [.62, -.5], [.6, .25], [.38, .95], [.12, 1.4], [0, 1.45]].map(a => new THREE.Vector2(...a)), 12), W.krem, [0, 0, 0], pesawat); badan.rotation.x = -Math.PI / 2;
  const hidung = benda(new THREE.ConeGeometry(.36, .62, 12), W.oranye, [0, 0, -1.27], pesawat); hidung.rotation.x = -Math.PI / 2;
  const kaca = benda(new THREE.SphereGeometry(.4, 12, 8), 0x63d3ff, [0, .43, -.2], pesawat); kaca.scale.set(.85, .75, 1.25);
  for (const s of [-1, 1]) {
    const bentuk = new THREE.Shape([[0, -.75], [1.15, .55], [1.15, .95], [0, .8]].map(a => new THREE.Vector2(...a)));
    const sayap = benda(new THREE.ExtrudeGeometry(bentuk, { depth: .13, bevelEnabled: false }), W.oranye, [s * .48, -.08, .15], pesawat); sayap.rotation.x = Math.PI / 2; sayap.scale.x = s; sayap.material.side = THREE.DoubleSide;
    const roket = benda(new THREE.CylinderGeometry(.17, .2, .8, 8), 0xd9482b, [s * 1.6, -.1, .8], pesawat); roket.rotation.x = Math.PI / 2;
  }
  const sirip = benda(new THREE.BoxGeometry(.12, .75, .65), 0xd9482b, [0, .62, .85], pesawat); sirip.rotation.x = .35;
  const api = benda(new THREE.ConeGeometry(.36, 1.6, 9), new THREE.MeshBasicMaterial({ color: W.kuning }), [0, 0, 1.95], pesawat); api.rotation.x = Math.PI / 2;
  const api2 = benda(new THREE.ConeGeometry(.2, 1, 8), new THREE.MeshBasicMaterial({ color: W.krem }), [0, 0, 1.65], pesawat); api2.rotation.x = Math.PI / 2;

  // bintang pembawa huruf
  const sb = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? .95 : 1.6, a = i * Math.PI / 5 + Math.PI / 2; sb[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const geoBintang = new THREE.ExtrudeGeometry(sb, { depth: .35, bevelSize: .08, bevelThickness: .08, bevelSegments: 1 });

  const percik = percikan(adegan);
  // kartu muatan yang dibawa pesawat: separuh suku kata atau kata yang harus dibaca
  let soal, muatan = null; const ganti = isi => { if (muatan) buang(muatan); muatan = isi ? kartu(isi) : null; if (muatan) { muatan.position.set(0, .75, .9); pesawat.add(muatan); } };
  let bintang = [], jalur = 2.8, aspek = 2, terbuka = false, pilihan = false, tarik = false, tx = 0, waktu = 0, fase = 'jeda', maju = 0, laju = 1, kabur = null, cepat = false;
  const JAUH = -40, DEKAT = -7, SAMPAI = -.2;

  const api3 = {
    adegan, kam,
    pakai(i) { [...tujuan.children].forEach(buang); tujuan.add(modelPlanet(i, 10)); },
    atur(a) { aspek = a; jalur = a < 1 ? 2.1 : 3.6; kam.position.set(0, 3.5, 10); kam.lookAt(0, .9, -3); bingkai(kam, a, a < 1 ? 7.6 : 10.4, a < 1 ? 9 : 6.4, 10); bintang.forEach(b => b.x = b.slot * jalur); },
    async mulai(s) {
      soal = s;
      bintang.forEach(b => buang(b.g)); bintang = []; pilihan = tarik = cepat = false; tx = 0; laju = 1;
      const slot = soal.opsi.length === 2 ? [-1, 1] : [-1, 0, 1];
      ganti(soal.hero);
      soal.opsi.forEach(({ p, isi }, i) => {
        const g = new THREE.Group(), badanB = new THREE.Mesh(geoBintang.clone(), cat(W.kuning, { emissive: 0x6b4300, fog: false })); badanB.position.z = -.3; g.add(badanB);
        const k = kartu(isi); k.userData.d0 = 17.5; k.userData.badan = badanB; k.position.z = .5; g.add(k);
        const b = { p, g, badanB, slot: slot.at(i), x: slot.at(i) * jalur, z: JAUH, y: aspek < 1 ? 1.05 : .3, mati: false, goyang: 0 }; g.position.set(b.x, b.y, b.z); adegan.add(g); bintang.push(b);
      });
      fase = 'datang'; await jeda(600);
    },
    buka(x) { terbuka = x; if (x) pilihan = tarik = cepat = false; },
    jari(jenis, x, y) {
      if (!terbuka) return;
      if (jenis === 'turun') { tarik = { x0: x, geser: false, tx0: tx }; }
      if (jenis === 'gerak' && tarik && Math.abs(x - tarik.x0) > 22) { tarik.geser = pilihan = true; alat.sentuh(); }
      if (tarik.geser) { const l = alat.keDunia(x, y, 0).x; tx = Math.max(-jalur, Math.min(jalur, l)); }
      if (jenis === 'naik' && tarik) {
        const calon = bintang.filter(b => !b.mati);
        if (!tarik.geser) {
          const d = calon.map(b => ({ b, j: jarak(alat.layar(b.g), x, y) })).sort((a, b) => a.j - b.j)[0];
          if (d && d.j < 120) { tx = d.b.x; pilihan = cepat = true; alat.sentuh(); alat.efek.sentuh(); }
        } else if (calon.length) { tx = calon.reduce((a, b) => Math.abs(b.x - tx) < Math.abs(a.x - tx) ? b : a).x; cepat = true; }
        tarik = false;
      }
    },
    kurangi(sisa) { bintang.forEach(b => { if (!sisa.includes(b.p)) b.mati = true; }); },
    sorot(t, ya) { const b = bintang.find(b => b.p === t); if (b) b.sorot = ya; },
    sasaran: t => [pesawat, bintang.find(b => b.p === t)?.g],
    async hasil(p, tepat) {
      const b = bintang.find(b => b.p === p);
      if (tepat) { percik.pecah(b.g.position, 6); b.g.visible = false; bintang.forEach(o => o.mati = true); alat.efek.tepat(); alat.efek.terbang(); maju = 1; ganti(soal.sesudah(p)); await jeda(1100); tx = 0; ganti(null); }
      else { alat.efek.pantul(); b.goyang = 1; ganti(soal.sesudah(p)); setTimeout(() => { if (muatan) ganti(soal.hero); }, 1100); laju = .75; pesawat.position.z = 3.3; bintang.forEach(o => { o.z = Math.min(o.z, DEKAT); }); tx = 0; await jeda(350); }
      fase = 'datang';
    },
    async akhir() { ganti(null); bintang.forEach(b => buang(b.g)); bintang = []; tx = 0; kabur = 0; alat.efek.terbang(); percik.pecah(pesawat.position, 7); await jeda(1800); },
    ulangDunia() { ganti(null); kabur = null; pesawat.position.set(0, 0, 2); pesawat.scale.setScalar(1); pesawat.rotation.set(0, 0, 0); bintang.forEach(b => buang(b.g)); bintang = []; terbuka = false; tx = 0; },
    maju(dt) {
      waktu += dt; const goyang = Math.sin(waktu * 2) * .1;
      maju = Math.max(0, maju - dt * .8);
      if (kabur !== null) { kabur += dt; pesawat.position.lerp(new THREE.Vector3(7, -2.4, -30), 1 - Math.exp(-1.4 * dt)); pesawat.scale.setScalar(Math.max(.25, 1 - kabur * .3)); }
      else {
        const dx = tx - pesawat.position.x; pesawat.position.x = pindah(pesawat.position.x, tx, 6, dt); pesawat.position.y = goyang; pesawat.position.z = pindah(pesawat.position.z, 2 - maju * 1.4, 4, dt);
        pesawat.rotation.z = pindah(pesawat.rotation.z, -dx * .28, 8, dt); pesawat.rotation.y = pindah(pesawat.rotation.y, -dx * .1, 8, dt);
      }
      api.scale.set(1, .8 + Math.random() * .35 + maju * 1.6, 1); api2.scale.y = api.scale.y;
      const deras = 9 + maju * 40;
      for (const b of batu) { b.position.z += deras * dt; b.rotation.x += dt; b.rotation.y += dt * .7; if (b.position.z > 12) taruh(b, -60); }
      for (let i = 2; i < titik.length; i += 3) { titik[i] += deras * .35 * dt; if (titik[i] > -2) titik[i] -= 70; } gt.attributes.position.needsUpdate = true;
      p1.rotation.y += dt * .06; p2.rotation.y -= dt * .09; tujuan.rotation.y += dt * .03;
      const tahan = !!(tarik && tarik.geser) || !terbuka;
      for (const b of bintang) {
        if (b.mati) { b.g.scale.multiplyScalar(Math.exp(-7 * dt)); continue; }
        if (b.z < DEKAT) b.z = Math.min(DEKAT + .01, b.z + (DEKAT - b.z + 2) * 3 * dt);
        else { const batas = tahan ? -2.6 : 99; const v = (cepat ? 9 : 1.15) * laju; if (b.z < batas) b.z += v * dt; }
        b.goyang = Math.max(0, b.goyang - dt * 1.6);
        b.badanB.rotation.z = Math.sin(waktu * 1.3 + b.slot) * .18;
        const s = 1 + (b.sorot ? Math.sin(waktu * 6) * .11 : 0);
        b.g.scale.setScalar(s);
        const lewat = Math.max(0, b.z - SAMPAI);
        b.g.position.set(b.x * (10 - b.z) / 8 + Math.sin(b.goyang * 22) * b.goyang * .35, b.y + Math.sin(waktu * 2 + b.slot * 2) * .12 - Math.max(0, (b.z + 3) * .2) + (pilihan ? 0 : Math.max(0, b.z + 3.5) * .9), b.z);
        if (terbuka && pilihan && !tahan && lewat > 0 && Math.abs(pesawat.position.x - b.x) < jalur * .45) { terbuka = false; alat.jawab(b.p); break; }
        if (b.z > 5) { b.z = JAUH; }
      }
      // Jika pesawat tidak sedang di jalur mana pun, rombongan lewat dan datang lagi tanpa dicatat.
      percik.maju(dt);
    },
  };
  api3.ulangDunia(); return api3;
}
const jarak = (a, x, y) => Math.hypot(a.x - x, a.y - y);
