// Mengambil berkas dengan sabar: bila tidak ada data yang datang selama beberapa detik, minta ulang.
export async function ambil(url, { diam = 9000, ulang = 5 } = {}) {
  for (let n = 1; ; n++) {
    const putus = new AbortController(); let jam; const jaga = () => { clearTimeout(jam); jam = setTimeout(() => putus.abort(), diam); };
    try {
      jaga(); const r = await fetch(url, { signal: putus.signal, ...(n > 1 ? { cache: 'reload' } : {}) }); if (!r.ok) throw new Error(url + ' ' + r.status);
      if (!r.body) return await r.arrayBuffer();
      const a = [], b = r.body.getReader(); let u = 0; for (; ;) { jaga(); const { done, value } = await b.read(); if (done) break; a.push(value); u += value.length; }
      const isi = new Uint8Array(u); let i = 0; for (const x of a) { isi.set(x, i); i += x.length; } return isi.buffer;
    } catch (e) { if (n >= ulang) throw new Error('gagal memuat ' + url + ': ' + e.message.replace(url, '').trim()); await new Promise(ya => setTimeout(ya, Math.min(4000, 500 * n))); } finally { clearTimeout(jam); }
  }
}
export const ambilJson = async (url, o) => JSON.parse(new TextDecoder().decode(await ambil(url, o)));
export const palingLama = (janji, ms) => Promise.race([janji, new Promise(ya => setTimeout(ya, ms))]);
