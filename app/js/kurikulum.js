// Isi pelajaran. Menambah kata cukup di berkas ini, tanpa mengubah kode lain.
export const VOKAL = ['a', 'i', 'u', 'e', 'o'];
// g: nama gambar. Kata tanpa gambar hanya dipakai di kalimat dan pemeriksaan orang tua.
export const KELOMPOK = [
  { huruf: ['m', 's'], kata: ['ma-ma', 'su-su', 'mi'], tanpaGambar: ['sa-ma'], kejutan: null },
  { huruf: ['b', 'l'], kata: ['bo-la', 'la-bu', 'li-ma', 'bu-lu', 'u-bi'], tanpaGambar: ['bi-bi'], kejutan: 'bo-lu' },
  { huruf: ['k', 't'], kata: ['bu-ku', 'ba-tu', 'ka-ki', 'ma-ta', 'sa-te', 'sa-tu', 'ko-ta', 'ta-li', 'ti-su', 'ba-ta'], tanpaGambar: ['i-tu', 'ku-ku'], kejutan: 'ku-tu' },
  { huruf: ['n', 'd'], kata: ['di-no', 'na-si', 'da-si', 'da-du', 'ku-da', 'ma-du', 'ka-do'], tanpaGambar: ['i-ni'], kejutan: 'du-ku' },
  { huruf: ['p', 'g'], kata: ['to-pi', 'sa-pi', 'pa-ku', 'gi-gi', 'gu-la', 'ti-ga', 'a-pi', 'pa-di', 'ko-pi', 'sa-pu', 'pi-ta'], tanpaGambar: [], kejutan: 'pi-pa' },
  { huruf: ['r', 'j'], kata: ['ro-da', 'ro-ti', 'ru-sa', 'ba-ju', 'me-ja', 'gu-ru', 'ja-ri', 'bi-ru', 'ra-ja'], tanpaGambar: [], kejutan: 'ja-la' },
  { huruf: ['h', 'c'], kata: ['ta-hu', 'ka-ca', 'ha-ti', 'pa-ha', 'cu-mi', 'hi-u'], tanpaGambar: ['ca-ri', 'cu-ci'], kejutan: 'ca-be' },
  { huruf: ['y', 'w'], kata: ['ka-yu', 'yo-yo', 'sa-wi', 'ki-wi', 'ba-yi'], tanpaGambar: ['a-yo', 'sa-ya', 'ba-wa'], kejutan: 'sa-wo' },
  // Tahap lanjut: unit = suku kata yang dilatih. label dipakai di peta level.
  { label: 'bulan', huruf: [], unit: ['lan', 'nas', 'ket', 'mat', 'bot', 'yam', 'kan', 'kus', 'put', 'jah', 'mah', 'lin'], kata: ['bu-lan', 'na-nas', 'ro-ket', 'to-mat', 'ro-bot', 'a-yam', 'i-kan', 'ti-kus', 'si-put', 'ga-jah', 'ru-mah', 'li-lin', 'bo-tol', 'ka-pal'], tanpaGambar: [], kejutan: 'so-sis' },
  { label: 'ng  ny', huruf: ['ng', 'ny'], unit: ['nga', 'cing', 'sang', 'tang', 'nung', 'yung', 'gung', 'dang', 'nya', 'nyet'], kata: ['bu-nga', 'si-nga', 'ku-cing', 'pi-sang', 'bin-tang', 'gu-nung', 'pa-yung', 'ja-gung', 'u-dang', 'nya-muk', 'mo-nyet', 'ga-sing'], tanpaGambar: [], kejutan: 'ka-cang' },
  { label: 'telur', huruf: [], unit: [], kata: ['te-lur', 'se-mut', 'je-ruk', 'e-nam', 'se-pa-tu', 'se-pe-da', 'ke-re-ta', 'je-ra-pah', 'pe-sa-wat'], tanpaGambar: ['be-ras', 'e-mas'], kejutan: 'pe-ra-hu' },
  { label: 'f v z', huruf: ['f', 'v', 'z', 'q', 'x'], unit: ['fo', 'fa'], kata: ['fo-to', 'so-fa', 'vas', 'ze-bra'], tanpaGambar: [], kejutan: null },
];
export const AKHIR = KELOMPOK.length - 1;
export const labelKelompok = i => KELOMPOK[i].label || KELOMPOK[i].huruf.join('  ');
export const sebutKelompok = i => KELOMPOK[i].label ? { bulan: 'suku kata tertutup (bulan)', 'ng  ny': 'ng dan ny', telur: 'bunyi e pada telur', 'f v z': 'f, v, z, q, dan x' }[KELOMPOK[i].label] : 'huruf ' + KELOMPOK[i].huruf.join(' dan ');
// Pecah suku kata menjadi bunyi; ng dan ny dihitung satu bunyi.
export const graf = x => x.match(/ng|ny|[a-z]/g) || [];
export const belah = x => { const g = graf(x); return g.length === 2 ? g : [g.slice(0, -1).join(''), g.at(-1)]; };
// Pola kalimat: terbuka sejak kelompok g.
export const POLA = { mau: { g: 1 }, suka: { g: 2 }, jumlah: { g: 3 }, bawa: { g: 7 } };
export const HIDUP = ['mama', 'kuda', 'dino', 'sapi', 'rusa', 'guru', 'raja', 'bayi', 'ayam', 'gajah', 'kucing', 'singa', 'monyet'];
export const BENDA = ['susu', 'bola', 'labu', 'ubi', 'mi', 'buku', 'sate', 'kado', 'nasi', 'topi', 'kopi', 'gula', 'roti', 'baju', 'tahu', 'kiwi', 'sawi', 'yoyo', 'nanas', 'pisang', 'bunga'];
export const ANGKA = { satu: 1, dua: 2, tiga: 3 };
// Gambar petunjuk bunyi awal. Anak menyebut nama gambarnya, tidak membaca tulisannya.
export const AWAL = {
  a: ['a-pi', 'a-yam'], i: ['i-kan'], u: ['u-dang'], o: ['o-bat'], e: ['es'],
  m: ['ma-ta', 'mo-bil', 'mu-lut'], s: ['su-su', 'sa-pi', 'si-put'], b: ['bo-la', 'bu-ku', 'be-bek'], l: ['li-lin', 'le-mon', 'lo-li'],
  k: ['ku-cing', 'ku-da', 'ke-ju'], t: ['to-pi', 'to-mat', 'ti-kus'], n: ['na-nas', 'na-si', 'ne-nek'], d: ['di-no', 'da-du', 'da-si'],
  p: ['pi-sang', 'po-hon', 'pa-ku'], g: ['ga-jah', 'gi-gi', 'gi-tar'], r: ['ro-ket', 'ro-bot', 'ru-mah'], j: ['ja-gung', 'ja-ri'],
  h: ['ha-ri-mau', 'hu-jan', 'hi-u'], c: ['cu-mi', 'ca-be', 'ci-cak'], y: ['yo-yo'], w: ['wa-jan', 'wor-tel'], ny: ['nya-muk'], f: ['fo-to'], v: ['vas'], z: ['ze-bra'],
};
// Contoh kata di menu abjad: satu untuk tiap suku kata, berurutan a i u e o. '-' berarti belum ada kata yang pas.
// Sebuah baris baru tampil setelah gambar dan suaranya tersedia.
export const CONTOH = Object.fromEntries(Object.entries({
  b: 'batu bintang buku bebek bola', c: 'cabe cicak cumi ceri coklat', d: 'dadu dino duku delman domba', f: '- - - - foto',
  g: 'gajah gigi gunung gembok gorila', h: 'harimau hiu hujan helikopter hotel', j: 'jagung jilbab jus jeli -', k: 'kaki kiwi kucing keju kopi',
  l: 'labu lilin lumba-lumba lemon loli', m: 'mata mi mulut meja mobil', n: 'nanas ninja nuri nenek nol', p: 'paku pisang pulpen pensil pohon',
  r: 'raja - rusa rel roti', s: 'sapi siput susu sendok sosis', t: 'tahu tikus tupai teko topi', v: 'vas vila - - voli',
  w: 'wajan - - - wortel', y: '- - - - yoyo', z: '- - - zebra -',
}).map(([h, s]) => [h, s.split(' ').map((kata, i) => kata === '-' ? null : { suku: h + VOKAL[i], kata }).filter(Boolean)]));
const TAMBAHAN = ['mu-lut', 'mo-bil', 'mo-nyet', 'si-put', 'si-kat', 'su-rat', 'so-sis', 'be-bek', 'bo-tol', 'bu-lan', 'la-ba', 'li-lin', 'le-mon', 'lo-li', 'ki-wi', 'ku-ra', 'ke-ju', 'ko-per', 'ti-kus', 'tu-pai', 'te-ko', 'to-mat', 'na-nas', 'nu-ri', 'ne-nek', 'pi-sang', 'po-hon', 'ga-jah', 'gi-tar', 'gu-nung', 'go-ri-la', 'la-ri', 'ru-mah', 'ro-ket', 'ro-bot', 'ja-gung', 'ha-ri-mau', 'hu-jan', 'he-li-kop-ter', 'ho-tel', 'ca-cing', 'ci-cak', 'ce-ri', 'cu-mi', 'co-klat', 'ba-yi', 'wa-jan'];


export const polos = k => k.replaceAll('-', '');
export const KATA = {}; // 'bola' -> { suku, kelompok, gambar }
KELOMPOK.forEach((g, i) => { for (const k of [...g.kata, ...g.tanpaGambar, g.kejutan].filter(Boolean)) KATA[polos(k)] = { suku: k.split('-'), kelompok: i, gambar: !g.tanpaGambar.includes(k), kejutan: k === g.kejutan }; });
export const kelompokHuruf = h => KELOMPOK.findIndex(g => g.huruf.includes(h));

// Kata bergambar yang memuat suatu suku kata: { kata, suku, ke }
// Kata dengan e seperti pada "telur" tidak dipakai sebagai petunjuk, supaya bunyi e tidak tertukar.
export const PETUNJUK = {}, PEPET = KELOMPOK.findIndex(g => g.label === 'telur');
for (const k of new Set([...Object.keys(KATA).filter(x => KATA[x].gambar && KATA[x].kelompok !== PEPET).map(x => KATA[x].suku.join('-')), ...TAMBAHAN])) k.split('-').forEach((s, ke, suku) => { if (s.length > 1 && kelompokHuruf(graf(s)[0]) >= 0 && suku.indexOf(s) === ke) (PETUNJUK[s] ||= []).push({ kata: polos(k), suku, ke }); });
for (const s in PETUNJUK) PETUNJUK[s].sort((a, b) => a.ke - b.ke);
export const sukuKelompok = i => (KELOMPOK[i].unit || KELOMPOK[i].huruf.flatMap(h => VOKAL.map(v => h + v)).filter(s => PETUNJUK[s]));
export const DILATIH = {}; // suku kata -> kelompok pertama yang melatihnya
KELOMPOK.forEach((_, i) => { for (const s of sukuKelompok(i)) DILATIH[s] ??= i; });
export const GAMBAR = [...new Set([...Object.values(CONTOH).flat().map(c => polos(c.kata)), ...Object.keys(KATA).filter(k => KATA[k].gambar), ...TAMBAHAN.map(polos), ...Object.values(AWAL).flat().map(polos)])];
