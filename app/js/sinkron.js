// Menyamakan catatan belajar antar-HP. Game tetap jalan penuh bila penyamaan tidak tersedia.
// Dua jalur: server keluarga (versi PWA, memakai kode keluarga) atau penyimpanan pribadi artefak Claude.
const KUNCI_HP = 'jk-hp', KUNCI_KIRIM = 'jk-kirim', KUNCI_KODE = 'jk-kode', KUNCI_NOMOR = 'jk-nomor';
let HP = null, rak = null, keadaan = 'mencari', terakhir = 0, antre = Promise.resolve(), alat = null;
const simpan = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } }, baca = k => { try { return localStorage.getItem(k); } catch { return null; } };
HP = baca(KUNCI_HP) || 'hp' + Math.random().toString(36).slice(2, 8); simpan(KUNCI_HP, HP);
export const hpIni = HP, diClaude = !!window.claude || /claude/.test(location.hostname);
export const status = () => ({ keadaan, terakhir });
export const kode = () => baca(KUNCI_KODE) || '';
const terkirim = () => { try { return JSON.parse(baca(KUNCI_KIRIM)) || {}; } catch { return {}; } };
const ubah = k => { keadaan = k; alat?.kabar(); };

// Tautan undangan: alamat#kode=... Kode disimpan di HP ini lalu dihapus dari alamat.
if (!diClaude) { const k = /[#&]kode=([^&]+)/.exec(location.hash); if (k) { pakaiKode(decodeURIComponent(k[1])); history.replaceState(null, '', location.pathname); } }
export function pakaiKode(k) { k = k.trim(); if (k !== kode()) { simpan(KUNCI_KODE, k || null); simpan(KUNCI_KIRIM, null); simpan(KUNCI_NOMOR, null); } if (alat) return samakan(); }

const panggil = (jalur, o = {}) => fetch('api/' + jalur, { ...o, cache: 'no-store', headers: { 'X-Kode': encodeURIComponent(kode()), ...(o.body ? { 'Content-Type': 'application/json' } : {}) } });
// Ambil catatan baru dari HP lain, lalu kirim lembar HP ini yang berubah.
function samakan() {
  return antre = antre.then(async () => {
    if (!kode()) return ubah('tanpa kode');
    const r = await panggil('kejadian?sejak=' + (+baca(KUNCI_NOMOR) || 0));
    if (r.status === 401) return ubah('kode salah'); if (r.status === 404 || r.status === 503) return ubah('tidak ada'); if (!r.ok) throw 0;
    const x = await r.json(); alat.terima(x.kejadian.filter(e => e.hp !== HP), () => simpan(KUNCI_NOMOR, x.nomor));
    const sudah = terkirim();
    for (const [hari, a] of Object.entries(alat.ambil(HP))) {
      const tanda = a.length + ':' + a.at(-1).id; if (sudah[hari] === tanda) continue;
      const q = await panggil('kejadian', { method: 'POST', body: JSON.stringify({ kejadian: a }) }); if (!q.ok) throw 0;
      sudah[hari] = tanda; simpan(KUNCI_KIRIM, JSON.stringify(sudah));
    }
    terakhir = Date.now(); ubah('tersambung');
  }).catch(() => ubah('terputus'));
}

export async function sambung(a) {
  alat = a;
  if (!diClaude) {
    samakan(); addEventListener('online', samakan); document.addEventListener('visibilitychange', () => { if (!document.hidden) samakan(); }); setInterval(() => { if (!document.hidden && kode()) samakan(); }, 60000); return;
  }
  try {
    const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user'), id = db && user ? await user.id() : null;
    if (!id) return ubah('tidak ada');
    rak = db.collection('data/users/' + id);
    rak.onSnapshot(s => {
      const masuk = [];
      for (const d of s.docs) { const x = d.data(); if (!x || x.hp === HP || typeof x.isi !== 'string') continue; try { const a = JSON.parse(x.isi); if (Array.isArray(a)) masuk.push(...a); } catch { } }
      alat.terima(masuk); if (!s.metadata?.fromCache) terakhir = Date.now(); ubah('tersambung');
    }, () => ubah('terputus'));
    kirim(a.ambil);
  } catch { ubah('tidak ada'); }
}
// Dipanggil setiap ada catatan penting, misalnya setelah level selesai.
export function kirim(ambil) {
  if (!diClaude) return alat ? samakan() : antre;
  if (!rak) return antre;
  return antre = antre.then(async () => {
    const lembar = ambil(HP), sudah = terkirim();
    for (const [hari, a] of Object.entries(lembar)) {
      const tanda = a.length + ':' + a.at(-1).id; if (sudah[hari] === tanda) continue;
      await rak.doc(HP + '-' + hari).set({ hp: HP, hari: +hari, isi: JSON.stringify(a) });
      sudah[hari] = tanda; simpan(KUNCI_KIRIM, JSON.stringify(sudah)); terakhir = Date.now(); keadaan = 'tersambung';
    }
  }).catch(() => { keadaan = 'terputus'; });
}
