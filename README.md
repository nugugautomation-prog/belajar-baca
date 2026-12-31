# Jelajah Kata (suara: elevenlabs.io)

Game belajar membaca bahasa Indonesia untuk anak: huruf, suku kata, lalu kata, di dunia Antariksa, Dinosaurus, dan Gasing. Bisa dipasang di HP sebagai aplikasi (PWA) dan dimainkan tanpa internet.

Proyek keluarga, tidak untuk dijual.

## Cara kerjanya

Ibarat perpustakaan kecil di rumah:

- **GitHub** adalah lemari cetak biru: tempat menyimpan kodenya.
- **Home server** adalah perpustakaannya: membagikan game dan menyimpan catatan belajar.
- **Tailscale Funnel** adalah pintu depan: HP tanpa Tailscale pun bisa masuk.
- **HP** membawa pulang salinan gamenya, jadi tetap bisa bermain saat perpustakaan tutup.

## Memasang di home server

Butuh Docker dan Tailscale di server.

### 1. Ambil kodenya

```bash
git clone https://github.com/nugugautomation-prog/belajar-baca.git
cd belajar-baca
```

### 2. Buat kode keluarga

Kode ini seperti kunci buku catatan. Tanpa kode, orang lain bisa membuka gamenya, tetapi tidak bisa melihat atau mengubah catatan belajar anak.

```bash
cp .env.example .env
sed -i "s/^KODE_KELUARGA=.*/KODE_KELUARGA=$(openssl rand -hex 12)/" .env
cat .env
```

Simpan kodenya. Berkas `.env` tidak ikut ke GitHub.

### 3. Nyalakan

```bash
docker compose up -d --build
curl http://127.0.0.1:3480/api/sehat
```

Jika muncul `{"sehat":true,...}`, server sudah jalan. Jika porta 3480 sudah dipakai, ganti `PORT_LOKAL` di `.env`, lalu ulangi langkah ini.

### 4. Buka pintunya lewat Tailscale Funnel

Lihat dulu porta mana yang sudah dipakai:

```bash
sudo tailscale serve status
sudo tailscale funnel status
```

⚠️ Satu porta hanya bisa dipakai untuk satu mode. Menjalankan Funnel di porta yang sudah dipakai `serve` dapat menggantikan aplikasi di sana dan membukanya ke umum. Perintah di bawah memakai 8443; pastikan 8443 belum ada di daftar tadi. Pilihan lain yang diizinkan hanya 443 dan 10000.

```bash
sudo tailscale funnel --bg --https=8443 http://127.0.0.1:3480
sudo tailscale funnel status
```

Jika Tailscale meminta izin, buka tautan yang ditampilkan, setujui HTTPS dan Funnel, lalu ulangi perintahnya. Alamat gamenya berbentuk `https://nama-server.nama-tailnet.ts.net:8443`.

Menutup pintunya lagi:

```bash
sudo tailscale funnel --https=8443 off
```

## Memasang di HP

1. Buka alamat gamenya di Chrome pada HP pertama.
2. Ketuk **Pasang di HP ini**, atau menu ⋮ lalu **Tambahkan ke layar utama**.
3. Buka gamenya, tahan tombol gembok 2 detik, isi **Kode keluarga**, lalu ketuk **Hubungkan**.
4. Ketuk **Bagikan tautan ke HP keluarga**, lalu kirim ke HP lain. HP yang membuka tautan itu langsung terhubung, tinggal dipasang.

Tautan itu berisi kode keluarga, jadi kirim hanya ke keluarga.

Di iPhone, buka dengan Safari, lalu Bagikan dan **Tambahkan ke Layar Utama**. Kode keluarga perlu diisi lagi di dalam aplikasinya, karena iPhone memisahkan catatan aplikasi dan Safari.

## Memperbarui

```bash
cd belajar-baca
git pull
docker compose up -d --build
```

HP mengambil versi baru sendiri saat game dibuka dengan internet.

## Mencadangkan catatan belajar

```bash
docker cp belajar-baca:/data/kejadian.jsonl ./cadangan-$(date +%F).jsonl
```

Jangan menjalankan `docker compose down -v`, karena `-v` menghapus catatan di server. Setiap HP yang terhubung tetap memegang salinan catatannya.

## Isi folder

| Folder | Isi |
| --- | --- |
| `app/js/kurikulum.js` | Daftar huruf, suku kata, dan kata |
| `app/js/mesin.js` | Aturan belajar: soal berikutnya, pengulangan, penguasaan |
| `app/js/main.js` | Alur layar dan permainan |
| `app/js/antariksa.js`, `dinosaurus.js`, `gasing.js` | Tiga dunia |
| `app/suara/` | Suara, dengan letak potongannya di `peta.json` |
| `server.mjs` | Server: berkas game dan catatan belajar |
| `uji/` | Uji server: `node --test uji/server.test.mjs` |

## Sumber

- Suara dibuat dengan ElevenLabs (elevenlabs.io), suara "Kak Ceria", untuk pemakaian non-komersial.
- [Three.js](https://threejs.org), lisensi MIT: `lisensi/three-MIT.txt`.
- Huruf [Andika](https://software.sil.org/andika/), SIL Open Font License: `lisensi/andika-OFL.txt`.
- Sebagian besar gambar dari [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) oleh Microsoft, lisensi MIT: `lisensi/fluent-emoji-MIT.txt`. Sisanya dibuat sendiri.
