# Pantau Karhutla

Peta titik panas kebakaran hutan dan lahan (karhutla) di Indonesia. Titik panas diambil langsung dari satelit NASA FIRMS setiap 15 menit, lalu dicocokkan dengan batas konsesi kebun sawit dan hutan tanaman industri untuk menampilkan perusahaan pemegang izinnya.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Halaman website (peta, panel, filter) |
| `api/fires.js` | Fungsi server Vercel yang mengambil data terbaru dari NASA FIRMS |
| `data/geo.js` | Batas provinsi Indonesia dan negara tetangga |
| `data/concessions.js` | Batas konsesi sawit & HTI beserta nama perusahaan |
| `data/archive.js` | Arsip titik panas (dipakai bila data live gagal diambil) |
| `api/hist.js` | Arsip FIRMS VIIRS S-NPP untuk statistik tren (dipakai saat membangun `data/trend.js`) |
| `api/citra.js`, `api/tile.js` | Proxy foto satelit NASA GIBS |
| `js/extras.js` | Kualitas udara, bahaya kebakaran, lahan gambut, peringatan lokasi, kartu bagikan, CSV, sematan, PWA, tab Tren |
| `css/v3.css`, `js/shell.js` | Tampilan v3: warna, susunan layar, lembar bawah di HP, bilah kekuatan api |
| `js/i18n.js` | Versi Bahasa Inggris (tombol EN/ID) |
| `data/trend.js` | Rekap titik api per bulan/provinsi/konsesi sejak 2015 |
| `data/companies.js`, `data/companies_en.js`, `data/media.js` | Profil grup perusahaan (ID/EN), logo & galeri |
| `sw.js`, `site.webmanifest` | Agar bisa dipasang di HP (PWA) |
| `vercel.json` | Pengaturan Vercel |

## Langkah 1 — Minta kunci API FIRMS (gratis, 2 menit)

1. Buka https://firms.modaps.eosdis.nasa.gov/api/map_key/
2. Masukkan email, lalu klik **Get MAP_KEY**.
3. Kunci (32 karakter) dikirim ke email. Simpan untuk langkah berikutnya.

## Langkah 2 — Online-kan di Vercel

### Cara A: lewat GitHub (tanpa terminal)

1. Masuk ke https://github.com/new dan buat repository baru, misalnya `pantau-karhutla`.
2. Di halaman repository, klik **uploading an existing file**, lalu seret **semua isi folder ini** (termasuk folder `api` dan `data`). Klik **Commit changes**.
3. Buka https://vercel.com/new, masuk dengan akun GitHub, lalu pilih **Import** pada repository tadi.
4. Sebelum menekan Deploy, buka bagian **Environment Variables** dan tambahkan:
   - Name: `FIRMS_MAP_KEY`
   - Value: kunci dari Langkah 1
5. Klik **Deploy**. Dalam ±1 menit website online di alamat seperti `pantau-karhutla.vercel.app`.

### Cara B: lewat terminal

Butuh Node.js 18+.

```bash
cd pantau-karhutla
npx vercel login
npx vercel                      # deploy pertama, ikuti pertanyaannya
npx vercel env add FIRMS_MAP_KEY production   # tempel kunci FIRMS
npx vercel --prod               # deploy ulang dengan kunci terpasang
```

## Langkah 3 — Cek

- Buka `https://<alamat-kamu>/api/fires`. Harus muncul data JSON berisi `rows`.
- Di halaman utama, label kanan atas berubah menjadi **Live · FIRMS**.
- Kalau label tetap **Arsip FIRMS**, panel kanan menampilkan alasannya. Biasanya karena `FIRMS_MAP_KEY` belum diisi atau belum di-deploy ulang setelah diisi (Vercel → Project → Deployments → Redeploy).

## Sumber data

- **Titik panas:** NASA FIRMS, VIIRS S-NPP / NOAA-20 / NOAA-21 (Near Real-Time), 24 jam terakhir.
- **Konsesi:** kebun sawit (HGU/IUP, Kementerian Kehutanan 2012) dan hutan tanaman industri (PBPH-HT, KLHK 2021), dipublikasikan Global Forest Watch; nama grup dari repositori Indonesia Land Watch (github.com/handichan/borneo-sumatra-land-watch).
- **Batas wilayah:** Natural Earth.
- **Citra satelit:** Esri World Imagery.

## Fitur

- Peta titik api live (6 jam–7 hari), foto satelit, peta dasar, arah angin, cuaca & prakiraan 5 hari.
- **Kualitas udara**: PM2.5 per kota (model CAMS via Open-Meteo) dengan kategori ISPU dan saran kesehatan.
- **Bahaya kebakaran**: indeks sederhana 7 hari dari hari tanpa hujan, kelembapan, suhu, dan angin.
- **Lahan gambut**: lapisan peta GFW (Miettinen dkk. 2016) dan penanda titik api di gambut.
- **Peringatan lokasi**: notifikasi browser bila ada titik api baru dalam radius pilihan (disimpan di perangkat).
- **Tren**: perbandingan tahunan/bulanan sejak 2015, konsesi dengan titik api terbanyak, dan konsesi yang terbakar berulang.
- **Berbagi**: gambar ringkasan untuk media sosial, unduh CSV, kode sematan `?embed=1` (opsional `&provinsi=`).
- Mode terang/gelap, versi Bahasa Inggris (`?lang=en`), bisa dipasang di HP.

## Memperbarui arsip tren

`data/trend.js` dibangun dari `api/hist.js` (per 5 hari, VIIRS S-NPP). Endpoint ini **tertutup untuk publik**: isi `HIST_TOKEN` (teks acak panjang) di Vercel → Settings → Environment Variables, lalu kirim header `x-hist-token` saat memanggilnya. Hapus lagi variabel itu setelah selesai. Jalankan pelan-pelan (±1 permintaan per 10 detik): kunci FIRMS punya batas transaksi per 10 menit, dan kalau terlampaui data live di situs ikut gagal sementara.

## Catatan penting

- Titik panas adalah piksel satelit (±375 m) yang lebih panas dari sekitarnya, jadi perlu verifikasi lapangan.
- Titik panas di dalam konsesi berarti api terdeteksi di lahan berizin perusahaan tersebut, **bukan bukti** perusahaan itu penyebabnya.
- Data konsesi sawit berasal dari 2012; pemilik sebagian konsesi mungkin sudah berganti.
- Untuk titik live, pencocokan ke konsesi memakai batas yang disederhanakan, sehingga titik yang sangat dekat garis batas bisa meleset.

## Keamanan

- Kunci `FIRMS_MAP_KEY` hanya ada di Vercel (server), tidak pernah dikirim ke browser.
- Fungsi `api/*` hanya menerima GET dan parameter yang dikenal (`api/_guard.js`), supaya tidak bisa dipakai untuk menghabiskan kuota FIRMS dengan parameter acak.
- `api/hist.js` tertutup tanpa `HIST_TOKEN`.
- Header keamanan (CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy) diatur di `vercel.json`.
- Leaflet dari cdnjs dikunci dengan Subresource Integrity (SRI).
- Aktifkan verifikasi dua langkah (2FA) di akun GitHub dan Vercel.
