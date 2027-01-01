# Web Informasi & Manajemen Takmir — DKM MASJID AL FIRDAUS

Aplikasi web interaktif, modern, responsif (nyaman di HP, tablet, laptop, hingga layar TV masjid), dan mendukung **Light Mode** maupun **Dark Mode** elegan dengan identitas warna hijau zamrud (emerald), emas lembut (soft gold), dan putih tulang (off-white).

## Identitas Resmi
- **Nama:** DKM MASJID AL FIRDAUS
- **Alamat:** Perum Mutiara Bekasi Jaya Blok F Pulo Seribu RT 007/09, Sindangmulya, Kec. Cibarusah, Kab. Bekasi, Jawa Barat 17340
- **WhatsApp Takmir:** `0821-1064-1683` (`https://wa.me/6282110641683`)

## Struktur Proyek
```text
dkm-al-firdaus/
├── index.html                  # Shell utama, navigasi, TV mode & modal
├── config/
│   └── masjid.config.js        # SATU file konfigurasi utama untuk takmir
├── css/
│   ├── styles.css              # Design system (emerald, gold, dark mode, 3D clock, responsive)
│   └── print.css               # Stylesheet cetak A4 bersih (@media print)
├── js/
│   ├── app.js                  # Router, dark mode, jam WIB real-time, TV mode
│   ├── icons.js                # Ikon SVG lokal, logo DKM Masjid Al Firdaus & template QRIS
│   ├── prayer.js               # Integrasi API Kemenag RI + cache + fallback offline
│   ├── store.js                # Penyimpanan localStorage terpusat & kalkulasi kas
│   ├── utils.js                # Format Rupiah, Masehi/Hijriah, WA, clipboard, modal, print
│   └── modules/
│       ├── dashboard.js        # Beranda, jam 3D glassmorphism, background 3 masjid suci, Infak/QRIS
│       ├── jadwal.js           # Kajian rutin mingguan, Imam Harian, Petugas Jumat
│       ├── kas.js              # Laporan kas transparan, grafik pos kas, verifikasi infak
│       ├── zakat-qurban.js     # Kalkulator zakat fitrah, tanda terima, qurban & patungan sapi 1/7
│       ├── pengurus.js         # Bagan struktur organisasi, direktori jamaah & inventaris
│       ├── galeri.js           # Galeri filter kategori & lightbox interaktif
│       └── kop-surat.js        # Generator Kop Surat Resmi A4 siap cetak/PDF
└── assets/images/              # Foto 3 masjid suci & 6 dokumentasi kegiatan (lokal/offline-ready)
```

## Cara Menjalankan
Karena aplikasi menggunakan ES Modules (`type="module"`), jalankan melalui server HTTP statis lokal:
```bash
cd dkm-al-firdaus
python3 -m http.server 8080
```
Lalu buka `http://localhost:8080` di browser. (Atau deploy langsung ke GitHub Pages / Netlify / Vercel / Cloudflare Pages tanpa proses build.)

## Panduan Singkat untuk Takmir (Kustomisasi)

1. **Mengganti Logo Masjid:**
   - Secara default aplikasi memakai logo vektor SVG orisinal di `js/icons.js` (`renderLogoEmblemSVG`).
   - Jika ingin memakai file PNG/SVG sendiri, simpan ke `assets/images/logo-masjid.png` lalu isi `branding.customLogoUrl` di `config/masjid.config.js`.

2. **Mengganti Gambar QRIS Asli:**
   - Simpan foto/PNG QRIS resmi ke `assets/images/qris-masjid.png`.
   - Di `config/masjid.config.js`, ubah:
     ```js
     branding: {
       qris: {
         imageUrl: 'assets/images/qris-masjid.png',
         merchantName: 'DKM MASJID AL FIRDAUS',
         nmid: 'IDxxxxxxxxxxxxx'
       }
     }
     ```

3. **Mengubah Data Kas, Pengurus, Imam, Kajian, Zakat & Qurban:**
   - Seluruh data awal terpusat di `config/masjid.config.js`.
   - Saat aplikasi dipakai, perubahan oleh admin (transaksi kas, verifikasi infak, muzakki, shohibul qurban, rotasi imam, draft kop surat) tersimpan sementara di `localStorage` browser.
   - Gunakan tombol **Reset Data Contoh** di footer (Mode Admin) untuk mengembalikan state ke `config/masjid.config.js`.

4. **Mengganti Foto Galeri Kegiatan:**
   - Letakkan foto asli masjid di `assets/images/` lalu perbarui daftar `galeri` di `config/masjid.config.js`, atau tambahkan langsung lewat formulir di halaman **Galeri** (Mode Admin).

5. **Menyesuaikan Endpoint API Jadwal Sholat Kemenag RI:**
   - Buka bagian `prayerApi` di `config/masjid.config.js`.
   - Aplikasi memanggil **MyQuran API v2** (sumber Bimas Islam Kemenag RI, Kab. Bekasi) lalu **EQuran.id API v2** sebagai cadangan, menyimpan cache bulanan di `localStorage`, dan otomatis memakai `fallbackSchedule` jika offline.
   - Ubah `cityId`, `monthlyUrlTemplate`, atau `fallbackSchedule` kapan saja di file konfigurasi tersebut.

6. **Mencetak Kop Surat Resmi (A4 / PDF):**
   - Buka menu **Kop Surat**, isi Nomor, Lampiran, Perihal, Tanggal Masehi & Hijriah, serta isi surat.
   - Klik **Cetak / Simpan PDF** → pilih tujuan printer atau **Save as PDF** dengan ukuran kertas **A4**. Menu navigasi web otomatis disembunyikan saat dicetak.

7. **Password Mode Admin Takmir (Cara Pakai & Menambah Password):**
   - Saat pertama kali dibuka, website berada di **Mode Publik** (tombol **Admin** memiliki ikon gembok).
   - Password bawaan contoh: `alfirdaus2026` *(segera ganti setelah deploy)*.
   - **Cara menambah password baru:**
     1. Login ke Mode **Admin** → klik tombol **Password** tepat di bawah switcher Admin/Publik.
     2. Isi **Nama Pengurus**, **Jabatan**, dan **Password Baru** → klik **Tambah Password Lokal & Buat Hash**.
     3. Password langsung aktif di perangkat tersebut (hash SHA-256).
     4. Agar berlaku di **semua HP/laptop**, klik **Salin Kode** lalu tempel ke dalam `adminAuth.accounts: [ ... ]` pada `config/masjid.config.js` di GitHub → **Commit changes**.
   - Klik **Kunci** untuk mengunci kembali Mode Admin ke Mode Publik. *(Catatan: pada web statis GitHub/Netlify, password client-side ini menjaga dari klik/ubah tidak sengaja oleh jamaah; gunakan selalu hash SHA-256 agar password asli tidak tampil di source GitHub.)*

8. **Murottal & Radio Haramain 24 Jam (Gratis / Bebas Iklan):**
   - Tersedia **36 chanel terkurasi** (`Makkah/Haram`, `Madinah/Nabawi`, `Qari Dunia`, `Dzikir & Tematik`, dan `Radio Nasional`) + tombol **Muat 178+ Radio Dunia** yang langsung mengambil direktori terbuka gratis dari API `mp3quran.net/api/v3/radios`.
   - Mini-player mengambang di bawah layar **terus berputar** saat Anda berpindah menu atau membuka **Mode Layar TV Masjid**.
   - **Auto-Nyala:** secara default mencoba memutar otomatis; bila diblokir kebijakan autoplay browser modern (Chrome/Safari/HP), audio otomatis menyala pada sentuhan/klik pertama dan dapat dimatikan lewat centang **Auto-Nyala**.
   - Seluruh daftar URL dapat ditambah/diubah di bagian `murottal` pada `config/masjid.config.js`.
