// Alat bersama untuk ketiga dunia.
import { ambilJson } from './ambil.js';
import * as THREE from 'three';
export { THREE };

export const W = { krem: 0xfff6e0, malam: 0x1b2140, kuning: 0xffc83d, oranye: 0xf28c38, ungu: 0x2a1f5c, hijau: 0x2f6b3f, bata: 0x8a3b22 };
export const cat = (color, x = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...x });
export function benda(geo, warna, [x, y, z] = [0, 0, 0], induk, x2) {
  const m = new THREE.Mesh(geo, warna.isMaterial ? warna : cat(warna, x2)); m.position.set(x, y, z); induk?.add(m); return m;
}
export const acak = (a, b) => a + Math.random() * (b - a);
export const kocok = d => { const a = [...d]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pindah = (v, ke, laju, dt) => v + (ke - v) * (1 - Math.exp(-laju * dt));
export const jeda = ms => new Promise(r => setTimeout(r, ms));

// Kartu huruf datar yang selalu menghadap anak. Tinggi kotak dan besar hurufnya sama di semua dunia:
// satu huruf memakai kotak persegi, suku kata memakai kotak yang sedikit lebih lebar.
// Isi kartu: { teks }, { gambar }, { gambar, dan } untuk dua gambar, atau { gambar, kali } untuk beberapa benda.
const PIC = {}; let ISI = {};
export async function muatGambar() {
  ISI = await ambilJson('data/gambar.json');
  await Promise.all(Object.entries(ISI).map(([k, v]) => new Promise(ya => { const i = new Image(200, 200); i.onload = i.onerror = ya; i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 32 32">${v}</svg>`); PIC[k] = i; })));
}
export const svgGambar = k => `<svg viewBox="0 0 32 32" aria-hidden="true">${ISI[k] || ''}</svg>`;
const FONT = '700 172px Andika, "Trebuchet MS", sans-serif', ukurHuruf = document.createElement('canvas').getContext('2d');
export const rasioKartu = isi => { const t = isi.teks || ''; ukurHuruf.font = FONT; return t.length < 2 ? 1 : Math.max(346, Math.ceil(ukurHuruf.measureText(t).width) + 96) / 256; };
export function kartu(isi) {
  const teks = isi.teks || ''; ukurHuruf.font = FONT;
  const c = document.createElement('canvas'); c.height = 256; c.width = teks.length < 2 ? 256 : Math.max(346, Math.ceil(ukurHuruf.measureText(teks).width) + 96);
  const g = c.getContext('2d'), l = c.width - 20;
  g.fillStyle = '#1b214055'; g.beginPath(); g.roundRect(10, 22, l, 226, 52); g.fill();
  g.fillStyle = '#fff6e0'; g.beginPath(); g.roundRect(10, 10, l, 226, 52); g.fill();
  g.lineWidth = 9; g.strokeStyle = '#ffc83d'; g.stroke();
  if (isi.dan) { g.drawImage(PIC[isi.gambar], 18, 18, 132, 132); g.drawImage(PIC[isi.dan], 106, 96, 132, 132); }
  else if (isi.kali) { const u = isi.kali === 1 ? 170 : 104; ({ 1: [[43, 38]], 2: [[22, 71], [130, 71]], 3: [[76, 20], [22, 122], [130, 122]] })[isi.kali].forEach(([x, y]) => g.drawImage(PIC[isi.gambar], x, y, u, u)); }
  else if (isi.gambar) g.drawImage(PIC[isi.gambar], 28, 23, 200, 200);
  else { g.fillStyle = '#1b2140'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = FONT; g.fillText(teks, c.width / 2, 172); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, fog: false, depthTest: false }));
  s.renderOrder = 5; s.userData.rasio = c.width / c.height; return s;
}
// Samakan ukuran kartu di layar, berapa pun jaraknya dari kamera. d0: kartu yang lebih jauh dari ini tetap mengecil.
const PS = new THREE.Vector3();
export function samakanKartu(adegan, kam, tinggiLayar, px) {
  kam.updateMatrixWorld(); adegan.updateMatrixWorld();
  adegan.traverse(o => {
    if (!o.userData.rasio) return;
    PS.setFromMatrixPosition(o.matrixWorld).applyMatrix4(kam.matrixWorldInverse);
    const d = Math.min(-PS.z, o.userData.d0 || 1e9), t = px * 2 * d * Math.tan(kam.fov * Math.PI / 360) / tinggiLayar;
    o.scale.set(t * o.userData.rasio, t, 1); if (o.userData.badan) o.userData.badan.scale.setScalar(t * .56 * (o.userData.rasio > 1 ? 1.1 : 1));
  });
}
export function buang(o) {
  o.traverse(x => { x.geometry?.dispose(); if (x.material) for (const m of [x.material].flat()) { m.map?.dispose(); m.dispose(); } });
  o.removeFromParent();
}

// Atur kamera agar area lebar x tinggi pada jarak d selalu terlihat, tegak maupun mendatar.
export function bingkai(kam, aspek, lebar, tinggi, d) {
  kam.aspect = aspek;
  const v = Math.max(2 * Math.atan(tinggi / 2 / d), 2 * Math.atan(lebar / 2 / d / aspek));
  kam.fov = THREE.MathUtils.radToDeg(v); kam.updateProjectionMatrix();
}

export function langit(atas, bawah) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256);
  l.addColorStop(0, atas); l.addColorStop(1, bawah); g.fillStyle = l; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function bayangan(r, induk, [x, y, z], op = .25) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: 0x0b0d1e, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); induk.add(m); return m;
}

// Percikan hadiah: satu kolam titik yang dipakai ulang.
export function percikan(induk, n = 40) {
  const geo = new THREE.TetrahedronGeometry(.13), mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), n);
  const p = Array.from({ length: n }, () => ({ u: 9, x: 0, y: 0, z: 0, a: 0, b: 0, c: 0 })), o = new THREE.Object3D();
  const warna = [W.kuning, W.oranye, W.krem, 0x7fd1ff].map(x => new THREE.Color(x));
  p.forEach((_, i) => mesh.setColorAt(i, warna.at(i % 4)));
  mesh.frustumCulled = false; induk.add(mesh); let hidup = 1;
  return {
    pecah({ x, y, z }, kuat = 5) { hidup = 1.3; for (const q of p) Object.assign(q, { u: 0, x, y, z, a: acak(-1, 1) * kuat, b: acak(.2, 1.3) * kuat, c: acak(-1, 1) * kuat }); },
    maju(dt) {
      if (hidup <= 0) return; hidup -= dt;
      p.forEach((q, i) => {
        q.u += dt; q.x += q.a * dt; q.y += q.b * dt; q.z += q.c * dt; q.b -= 9 * dt;
        o.position.set(q.x, q.y, q.z); o.rotation.set(q.u * 5, q.u * 7, 0); o.scale.setScalar(Math.max(0, 1 - q.u / 1.1)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
