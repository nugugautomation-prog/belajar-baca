// Model koleksi: planet, dino, dan gasing. Dipakai di dunia dan di layar koleksi.
import { THREE, W, cat, benda } from './bantu3d.js';

export const PLANET = [
  { nama: 'Planet Susu', w: 0xfff1d6, b: 0xe3cfa8 }, { nama: 'Planet Bola', w: 0x4f8fe0, b: 0xffffff }, { nama: 'Planet Batu', w: 0x9a94a8, b: 0x6e687d }, { nama: 'Planet Madu', w: 0xf5b52e, b: 0xc97a12, c: 0xffe08a },
  { nama: 'Planet Topi', w: 0xe0574f, b: 0xffffff, c: 0xffb3a7 }, { nama: 'Planet Roda', w: 0x7a4f38, b: 0xd9a066, c: 0xd9a066 }, { nama: 'Planet Kaca', w: 0x9fe3ea, b: 0xffffff }, { nama: 'Planet Kayu', w: 0x5fae52, b: 0x3a7a3c },
  { nama: 'Planet Bulan', w: 0xcfd3dd, b: 0x9aa0b2, c: 0xffffff }, { nama: 'Planet Bunga', w: 0xf08cc0, b: 0xffe26a }, { nama: 'Planet Telur', w: 0xfbe3c0, b: 0xf2a65a, c: 0xf2a65a }, { nama: 'Planet Juara', w: 0x6a45c9, b: 0xffc83d, c: 0xffc83d },
];
export function planet(i, r = 1) {
  const p = PLANET.at(i), g = new THREE.Group(); benda(new THREE.IcosahedronGeometry(r, 2), cat(p.w, { fog: false }), [0, 0, 0], g);
  for (let n = 0; n < 11; n++) { const y = 1 - 2 * (n + .5) / 11, a = n * 2.4, q = Math.sqrt(1 - y * y); benda(new THREE.IcosahedronGeometry(r * (.13 + (n * 7 % 5) * .035), 1), cat(p.b, { fog: false }), [Math.cos(a) * q * r * .93, y * r * .93, Math.sin(a) * q * r * .93], g); }
  if (p.c) { const c = benda(new THREE.TorusGeometry(r * 1.6, r * .13, 4, 40), cat(p.c, { fog: false }), [0, 0, 0], g); c.scale.z = .3; c.rotation.set(1.25, .3, 0); }
  return g;
}

export const DINO = [
  { nama: 'Dodo', w: 0x55b36a, p: 0xd9f0a8, duri: 1 }, { nama: 'Triceratops', w: 0xe0863c, p: 0xffe3b8, tanduk: 1 }, { nama: 'Brachiosaurus', w: 0x5a9bd4, p: 0xd6ecff, leher: 1.25 }, { nama: 'Ankylosaurus', w: 0xa58255, p: 0xf0ddb8, zirah: 1 },
  { nama: 'Stegosaurus', w: 0x8a6bc9, p: 0xe4d6ff, lempeng: 1 }, { nama: 'Parasaurolophus', w: 0x3fb5a3, p: 0xd5f7ee, jambul: 1 }, { nama: 'Pteranodon, teman terbang para dino', w: 0xd95f6a, p: 0xffd9d3, sayap: 1, jambul: 1 }, { nama: 'Spinosaurus', w: 0x3d7fb8, p: 0xffd9a0, layar: 1 },
  { nama: 'Pachycephalosaurus', w: 0xc9a13a, p: 0xfff0c0, helm: 1 }, { nama: 'Velociraptor', w: 0x7cb342, p: 0xf3ffd9, belang: 1 }, { nama: 'Diplodocus', w: 0xf0a0b8, p: 0xffe6ee, leher: 1.6 }, { nama: 'Tyrannosaurus', w: 0x9a4a36, p: 0xffd2a6, belang: 1, duri: 1, besar: 1.12 },
];
export function dino(i, warna) {
  const o = DINO.at(i), w = warna ?? o.w, g = new THREE.Group(), badan = new THREE.Group(); g.add(badan); if (o.besar) badan.scale.setScalar(o.besar);
  const buat = (induk) => (geo, c, p, s = [1, 1, 1], r) => { const m = benda(geo, c, p, induk); m.scale.set(...s); if (r) m.rotation.set(...r); return m; };
  const b = buat(badan), bola = new THREE.IcosahedronGeometry(1, 2), L = o.leher || 0;
  b(bola, w, [0, 1.25, 0], [.95, 1.05, .9]); b(bola, o.p, [0, 1.15, .33], [.68, .82, .68]);
  if (L) b(new THREE.CylinderGeometry(.34, .55, 1.1 + L, 10), w, [0, 2.1 + L / 2, .15]);
  const kepala = new THREE.Group(); kepala.position.set(0, 2.55 + L, .25); if (L) kepala.scale.setScalar(.82); badan.add(kepala); const k = buat(kepala);
  k(bola, w, [0, 0, 0], [.82, .74, .78]); k(bola, w, [0, -.18, .58], [.6, .42, .5]);
  for (const s of [-1, 1]) {
    k(bola, 0xffffff, [s * .37, .2, .56], [.2, .24, .16]); k(bola, W.malam, [s * .37, .2, .68], [.12, .16, .1]); k(bola, 0xffffff, [s * .33, .27, .76], [.04, .05, .03]);
    k(bola, W.malam, [s * .17, -.02, 1.02], [.045, .04, .03]); k(bola, 0xf7a08a, [s * .5, -.16, .72], [.12, .08, .06]);
    b(new THREE.CylinderGeometry(.3, .38, .62, 8), w, [s * .5, .3, .1]); b(bola, w, [s * .5, .1, .28], [.36, .17, .44]);
    if (o.sayap) { const f = new THREE.Shape([[0, 0], [1.7, .7], [1.45, -.1], [.95, -.35], [.5, -.7], [0, -.75]].map(a => new THREE.Vector2(...a))); const m = b(new THREE.ShapeGeometry(f), cat(o.p, { side: THREE.DoubleSide }), [s * .7, 1.75, -.1], [s, 1, 1], [0, s * .25, 0]); m.userData.sayap = s; }
    else b(new THREE.CapsuleGeometry(.13, .38, 2, 7), w, [s * .85, 1.4, .5], [1, 1, 1], [-1, 0, s * .4]);
    if (o.tanduk) k(new THREE.ConeGeometry(.12, .75, 7), W.krem, [s * .36, .68, .42], [1, 1, 1], [.5, 0, -s * .15]);
    if (o.belang) for (const y of [.95, 1.35, 1.75]) b(new THREE.BoxGeometry(.1, .13, .75), new THREE.Color(w).multiplyScalar(.62), [s * .86 * (y === 1.35 ? 1.06 : .97), y, -.05], [1, 1, 1], [0, 0, s * .1]);
  }
  k(new THREE.TorusGeometry(.2, .03, 4, 10, Math.PI), W.malam, [0, -.2, 1.04], [1, 1, 1], [0, 0, Math.PI]);
  b(new THREE.ConeGeometry(.52, 1.9, 9), w, [0, .75, -1.25], [1, 1, 1], [-1.95, 0, 0]);
  if (o.duri) [[0, 2.95, -.5], [0, 2.1, -.82], [0, 1.4, -1.02]].forEach((p, n) => b(new THREE.ConeGeometry(.2, .5, 4), W.oranye, p, [1, 1, 1], [-.35 * n - .45, 0, 0])), k(new THREE.ConeGeometry(.2, .5, 4), W.oranye, [0, .78, -.15]);
  if (o.lempeng) [[2.45, -.62, .55], [1.9, -.95, .75], [1.2, -1.2, .6], [.75, -1.6, .4]].forEach(([y, z, t]) => b(new THREE.ConeGeometry(t, t * 1.5, 4), 0xffb84d, [0, y, z], [.22, 1, 1], [-.7, 0, 0])), k(new THREE.ConeGeometry(.34, .6, 4), 0xffb84d, [0, .85, -.1], [.25, 1, 1]);
  if (o.tanduk) { k(new THREE.CylinderGeometry(1.15, .8, .16, 12), 0xffb066, [0, .35, -.35], [1, 1, .95], [1.15, 0, 0]); k(new THREE.ConeGeometry(.12, .4, 7), W.krem, [0, .14, 1.05], [1, 1, 1], [.7, 0, 0]); }
  if (o.zirah) { for (let n = 0; n < 9; n++) b(new THREE.IcosahedronGeometry(.22, 0), 0x6f5434, [((n % 3) - 1) * .5, 1.1 + (n / 3 | 0) * .45, -.82 + Math.abs((n % 3) - 1) * .16]); b(new THREE.IcosahedronGeometry(.42, 1), 0x6f5434, [0, .42, -2.15]); k(bola, 0x6f5434, [0, .5, -.12], [.72, .4, .66]); }
  if (o.jambul) k(new THREE.CapsuleGeometry(.17, 1.05, 3, 8), W.oranye, [0, .8, -.62], [1, 1, 1], [-.95, 0, 0]);
  if (o.helm) { k(bola, 0xf7e3a1, [0, .52, 0], [.62, .5, .6]); for (let n = 0; n < 8; n++) { const a = n / 8 * Math.PI * 2; k(new THREE.ConeGeometry(.08, .2, 5), W.krem, [Math.cos(a) * .66, .4, Math.sin(a) * .62]); } }
  if (o.layar) { const f = new THREE.Shape(); f.moveTo(-1.1, 0); f.quadraticCurveTo(0, 2.5, 1.1, 0); const m = b(new THREE.ShapeGeometry(f, 10), cat(0xff9d5c, { side: THREE.DoubleSide }), [0, 1.35, -.7]); m.rotation.set(-.75, Math.PI / 2, 0, 'YXZ'); }
  g.userData.kepala = kepala; return g;
}

export const GASING = [
  { nama: 'Gasing kayu', c: [0xb5652d, 0xd9482b, 0xffc83d], m: 1 }, { nama: 'Gasing labu', c: [0xe8772e, 0xffab4d, 0x4b7a35], m: 1 }, { nama: 'Gasing batu', c: [0x7c8596, 0x9aa5b5, 0xc9d2de], m: 2 }, { nama: 'Gasing madu', c: [0xc97a12, 0xf5b52e, 0xffe08a], m: 3 },
  { nama: 'Gasing topi', c: [0x3b5fc0, 0x6d8df5, 0xffffff], m: 1 }, { nama: 'Gasing roda', c: [0x5a3b2a, 0x8d5a48, 0xd9a066], m: 3 }, { nama: 'Gasing kaca', c: [0x3fa4b8, 0x9fe3ea, 0xffffff], m: 2 }, { nama: 'Gasing daun', c: [0x2f6b3f, 0x5fae52, 0xd9f0a8], m: 1 },
  { nama: 'Gasing bulan', c: [0x2a1f5c, 0x5a3fae, 0xfff1d6], m: 2 }, { nama: 'Gasing bunga', c: [0xb83280, 0xf08cc0, 0xffe26a], m: 1 }, { nama: 'Gasing telur', c: [0xf2a65a, 0xfbe3c0, 0xffffff], m: 3 }, { nama: 'Gasing juara', c: [0xb8860b, 0xffc83d, 0xe0115f], m: 3 },
];
export function gasing(i) {
  const o = GASING.at(i), [a, b, c] = o.c, g = new THREE.Group(), bubut = (p, w) => benda(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 16), w, [0, 0, 0], g);
  bubut([[0, 0], [.07, .08], [.34, .42]], 0x4a4f63); bubut([[.34, .42], [.92, .82]], a); bubut([[.92, .82], [1.06, 1.02], [1.02, 1.2]], b); bubut([[1.02, 1.2], [.7, 1.42]], c); bubut([[.7, 1.42], [.3, 1.56], [.2, 1.62]], a); bubut([[.2, 1.6], [.17, 2.12], [.24, 2.2], [0, 2.26]], 0x7b4424);
  const n = [0, 6, 4, 10].at(o.m); for (let k = 0; k < n; k++) { const s = k / n * Math.PI * 2, t = benda(o.m === 2 ? new THREE.BoxGeometry(.3, .1, .3) : new THREE.IcosahedronGeometry(o.m === 3 ? .09 : .13, 0), o.m === 1 ? W.krem : b, [Math.cos(s) * .86, 1.32, Math.sin(s) * .86], g); t.scale.y = .5; t.rotation.y = -s; }
  return g;
}
export const KOLEKSI = { planet: { daftar: PLANET, buat: i => planet(i, 1.25) }, dino: { daftar: DINO, buat: i => dino(i) }, gasing: { daftar: GASING, buat: i => gasing(i) } };
