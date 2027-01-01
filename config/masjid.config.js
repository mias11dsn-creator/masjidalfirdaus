/**
 * =========================================================================
 * KONFIGURASI UTAMA — DKM MASJID AL FIRDAUS
 * =========================================================================
 * Seluruh identitas masjid, URL API jadwal sholat Kemenag RI, data rekening,
 * susunan pengurus, imam harian, kajian rutin, galeri, serta nilai awal
 * zakat, qurban, dan kas dipusatkan di file ini agar mudah diperbarui takmir.
 *
 * Cara mengganti gambar QRIS asli:
 *   1. Simpan gambar QRIS resmi ke: assets/images/qris-masjid.png
 *   2. Ubah qris.imageUrl menjadi 'assets/images/qris-masjid.png'
 *   3. Jika file belum tersedia, aplikasi otomatis menampilkan template QRIS SVG.
 * =========================================================================
 */

export const MASJID_CONFIG = {
  identitas: {
    namaResmi: 'DKM MASJID AL FIRDAUS',
    namaPendek: 'Masjid Al Firdaus',
    subJudul: 'Dewan Kemakmuran Masjid',
    tagline: 'Pusat Ibadah, Dakwah, Ukhuwah & Pemberdayaan Umat',
    alamatLengkap:
      'Perum Mutiara Bekasi Jaya Blok F Pulo Seribu RT 007/09, Sindangmulya, Kec. Cibarusah, Kab. Bekasi, Jawa Barat 17340',
    kota: 'Bekasi',
    wilayahShort: 'Kab. Bekasi, Jawa Barat',
    whatsappDisplay: '0821-1064-1683',
    whatsappNumber: '6282110641683', // Format internasional tanpa "+"
    email: 'sekretariat@dkmalfirdaus.or.id', // Opsional / dapat disesuaikan takmir
    tahunBerdiri: '2018',
    runningText:
      "Assalamu'alaikum Warahmatullahi Wabarakatuh • Luruskan dan rapatkan shaf sholat • Mohon nonaktifkan atau senyapkan nada dering handphone selama berada di dalam masjid • Kajian Rutin: Sabtu Sore (Ibu-ibu 16.30–17.30 WIB), Sabtu Malam (Umum Ba'da Maghrib), Ahad Pagi (Ba'da Subuh) • Salurkan infak terbaik Anda melalui QRIS & Rekening resmi DKM Masjid Al Firdaus • Info & Konfirmasi Takmir: 0821-1064-1683."
  },

  /**
   * Konfigurasi Aset Logo & QRIS
   * Isi customLogoUrl (mis. 'assets/images/logo-masjid.png') jika takmir ingin memakai PNG/SVG eksternal.
   */
  branding: {
    customLogoUrl: 'assets/images/alfirdaus.jpeg', // Logo resmi Masjid Al Firdaus
    qris: {
      imageUrl: '', // Isi mis. 'assets/images/qris-masjid.png' saat file QRIS asli sudah siap
      merchantName: 'DKM MASJID AL FIRDAUS',
      nmid: 'ID1026049281741 (Contoh — Ganti Sesuai QRIS Resmi)',
      catatan: 'Mendukung seluruh aplikasi m-Banking & e-Wallet berlogo QRIS.'
    },
    rekening: {
      bank: 'BSI (Bank Syariah Indonesia)',
      nomor: '7123-4567-890',
      atasNama: 'DKM Masjid Al Firdaus',
      catatan: 'Mohon tambahkan keterangan/kode infak atau kirim konfirmasi ke WA Takmir.'
    },
    nominalCepat: [25000, 50000, 100000, 250000],
    kategoriInfak: ['Operasional', 'Pembangunan', 'Anak Yatim', 'Umum']
  },

  /**
   * Konfigurasi Endpoint API Jadwal Sholat Rujukan Kemenag RI
   * Wilayah: Kabupaten Bekasi, Jawa Barat (Kec. Cibarusah)
   * Anda dapat menyesuaikan endpoint atau cityId kapan saja tanpa menyentuh logika aplikasi.
   */
  prayerApi: {
    wilayahLabel: 'Kab. Bekasi, Jawa Barat',
    kecamatanLabel: 'Kec. Cibarusah',
    timezone: 'Asia/Jakarta',
    coordinates: { lat: -6.438, lng: 107.078 }, // Cibarusah, Kab. Bekasi (untuk estimasi astronomis cadangan)
    // Sumber Utama: API MyQuran (mirror data resmi Bimas Islam Kemenag RI)
    myQuran: {
      enabled: true,
      cityId: '1203', // ID umum Kab. Bekasi di MyQuran v2 (akan diverifikasi otomatis via citySearchUrl)
      citySearchUrl: 'https://api.myquran.com/v2/sholat/kota/cari/bekasi',
      monthlyUrlTemplate: 'https://api.myquran.com/v2/sholat/jadwal/{cityId}/{year}/{month}'
    },
    // Sumber Cadangan: EQuran.id API (sumber data Bimas Islam Kemenag RI)
    equran: {
      enabled: true,
      url: 'https://equran.id/api/v2/shalat',
      provinsi: 'Jawa Barat',
      kabkota: 'Kab. Bekasi'
    },
    // Data Fallback Offline (rujukan jadwal Kab. Bekasi akhir Desember 2026)
    fallbackSchedule: {
      tanggalLabel: 'Rujukan Offline Kab. Bekasi (Desember 2026)',
      times: {
        imsak: '04:06',
        subuh: '04:16',
        terbit: '05:38',
        dhuha: '06:06',
        dzuhur: '11:57',
        ashar: '15:23',
        maghrib: '18:12',
        isya: '19:27'
      }
    }
  },

  /**
   * Background Hero Rotasi Otomatis — 3 Masjid Suci
   * Menggunakan gambar lokal beresolusi tinggi agar cepat, tajam, bebas royalti, dan tahan offline.
   */
  heroBackgrounds: [
    {
      id: 'masjidil-haram',
      title: 'Masjidil Haram',
      location: 'Makkah Al-Mukarramah',
      subtitle: 'Kiblat umat Islam sedunia — Tanah Suci Makkah',
      image: 'assets/images/masjidil-haram.jpg',
      alt: 'Pemandangan Masjidil Haram dan Ka\'bah di Makkah saat senja'
    },
    {
      id: 'masjid-nabawi',
      title: 'Masjid Nabawi',
      location: 'Madinah Al-Munawwarah',
      subtitle: 'Masjid Rasulullah SAW — Kubah Hijau penuh ketenangan',
      image: 'assets/images/masjid-nabawi.jpg',
      alt: 'Pemandangan Masjid Nabawi dan Kubah Hijau di Madinah saat senja'
    },
    {
      id: 'masjidil-aqsa',
      title: 'Masjidil Aqsa',
      location: 'Al-Quds / Yerusalem',
      subtitle: 'Kiblat pertama umat Islam — Negeri yang diberkahi',
      image: 'assets/images/masjidil-aqsa.jpg',
      alt: 'Pemandangan kompleks Masjidil Aqsa dan Kubah Emas di waktu pagi'
    }
  ],

  /**
   * Susunan Pengurus DKM Masjid Al Firdaus (Resmi)
   */
  pengurus: [
    { id: 'p-1', nama: 'Bp. Drs. Rosidi', jabatan: 'Penasihat', level: 'penasihat', bidang: 'Pembinaan & Nasihat Syar\'i', wa: '0821-1064-1683' },
    { id: 'p-2', nama: 'Bp. Sutrisno', jabatan: 'Ketua DKM', level: 'ketua', bidang: 'Pimpinan Umum & Kebijakan', wa: '0821-1064-1683' },
    { id: 'p-3', nama: 'Bp. Budi Sulistiyanto', jabatan: 'Sekretaris', level: 'inti', bidang: 'Administrasi, Surat & Dokumentasi', wa: '0821-1064-1683' },
    { id: 'p-4', nama: 'Bp. Warnadi', jabatan: 'Bendahara I', level: 'inti', bidang: 'Pengelolaan Kas & Pembukuan', wa: '0821-1064-1683' },
    { id: 'p-5', nama: 'Bp. Kodirin', jabatan: 'Bendahara II', level: 'inti', bidang: 'Infak, ZISWAF & Pelaporan', wa: '0821-1064-1683' },
    { id: 'p-6', nama: 'Bp. Eko Prabowo H', jabatan: 'Seksi Perlengkapan', level: 'seksi', bidang: 'Sarpras, Sound System & Perawatan', wa: '0821-1064-1683' },
    { id: 'p-7', nama: 'Bp. Mukhlis Suprayogi', jabatan: 'Seksi Perlengkapan', level: 'seksi', bidang: 'Kelistrikan, Penerangan & AC', wa: '0821-1064-1683' },
    { id: 'p-8', nama: 'Bp. Narto', jabatan: 'Seksi Perlengkapan', level: 'seksi', bidang: 'Kebersihan & Kerapihan Ruang', wa: '0821-1064-1683' },
    { id: 'p-9', nama: 'Bp. Suratno', jabatan: 'Seksi Perlengkapan', level: 'seksi', bidang: 'Logistik Kajian & Hari Besar', wa: '0821-1064-1683' }
  ],

  /**
   * Daftar Imam Harian Resmi & Rotasi Piket Sholat Wajib
   */
  imamHarian: [
    { id: 'im-1', nama: 'Bp. Andri', peran: 'Imam Rawatib' },
    { id: 'im-2', nama: 'Bp. Yadi bin Mardi', peran: 'Imam Rawatib' },
    { id: 'im-3', nama: 'Bp. Asnawi', peran: 'Imam Rawatib' },
    { id: 'im-4', nama: 'Bp. Tarja', peran: 'Imam Rawatib' }
  ],

  rotasiImam: [
    { hari: 'Senin', subuh: 'Bp. Andri', dzuhur: 'Bp. Yadi bin Mardi', ashar: 'Bp. Asnawi', maghrib: 'Bp. Tarja', isya: 'Bp. Andri' },
    { hari: 'Selasa', subuh: 'Bp. Yadi bin Mardi', dzuhur: 'Bp. Asnawi', ashar: 'Bp. Tarja', maghrib: 'Bp. Andri', isya: 'Bp. Yadi bin Mardi' },
    { hari: 'Rabu', subuh: 'Bp. Asnawi', dzuhur: 'Bp. Tarja', ashar: 'Bp. Andri', maghrib: 'Bp. Yadi bin Mardi', isya: 'Bp. Asnawi' },
    { hari: 'Kamis', subuh: 'Bp. Tarja', dzuhur: 'Bp. Andri', ashar: 'Bp. Yadi bin Mardi', maghrib: 'Bp. Asnawi', isya: 'Bp. Tarja' },
    { hari: 'Jumat', subuh: 'Bp. Andri', dzuhur: 'Imam Jumat', ashar: 'Bp. Tarja', maghrib: 'Bp. Yadi bin Mardi', isya: 'Bp. Asnawi' },
    { hari: 'Sabtu', subuh: 'Bp. Yadi bin Mardi', dzuhur: 'Bp. Asnawi', ashar: 'Bp. Andri', maghrib: 'Bp. Tarja', isya: 'Bp. Andri' },
    { hari: 'Ahad', subuh: 'Bp. Asnawi', dzuhur: 'Bp. Tarja', ashar: 'Bp. Yadi bin Mardi', maghrib: 'Bp. Andri', isya: 'Bp. Yadi bin Mardi' }
  ],

  /**
   * Jadwal Kajian Rutin Mingguan (Resmi)
   */
  kajianRutin: [
    {
      id: 'kj-1',
      hari: 'Sabtu',
      sesi: 'Sabtu Sore',
      waktu: '16.30–17.30 WIB',
      judul: 'Kajian Khusus Ibu-ibu',
      tema: 'Fiqih Muslimah, Tahsin & Pembinaan Keluarga Sakinah',
      target: 'Jamaah Ibu-ibu / Majelis Taklim',
      pemateri: 'Ustadzah / Pembina Majelis Taklim (Tentatif)',
      lokasi: 'Ruang Utama Masjid Al Firdaus'
    },
    {
      id: 'kj-2',
      hari: 'Sabtu',
      sesi: 'Sabtu Malam',
      waktu: "Ba'da Maghrib – menjelang Isya",
      judul: 'Kajian Rutin Umum',
      tema: 'Tafsir Al-Qur\'an, Aqidah & Fiqih Ibadah Praktis',
      target: 'Umum (Bapak-bapak, Ibu-ibu & Remaja)',
      pemateri: 'Asatidz Pengisi Tetap / Undangan',
      lokasi: 'Ruang Utama Masjid Al Firdaus'
    },
    {
      id: 'kj-3',
      hari: 'Ahad',
      sesi: 'Ahad Pagi',
      waktu: "Ba'da Subuh",
      judul: 'Kajian Rutin Ahad Pagi',
      tema: 'Kajian Hadits, Tazkiyatun Nafs & Muhasabah Pekanan',
      target: 'Umum & Warga Sekitar Pulo Seribu',
      pemateri: 'Asatidz Undangan DKM Al Firdaus',
      lokasi: 'Ruang Utama Masjid Al Firdaus'
    }
  ],

  /**
   * Jadwal Petugas Sholat Jumat Terdekat (Data Awal — mudah diedit Takmir)
   */
  petugasJumat: [
    {
      id: 'jm-1',
      tanggal: '2027-01-01',
      khatib: 'Ust. H. Ahmad Fauzi, Lc.',
      imam: 'Bp. Andri',
      muadzin: 'Bp. Yadi bin Mardi',
      bilal: 'Bp. Tarja',
      tema: 'Muhasabah Akhir Tahun & Meningkatkan Kualitas Ibadah'
    },
    {
      id: 'jm-2',
      tanggal: '2027-01-08',
      khatib: 'Ust. H. Abdul Rahman',
      imam: 'Bp. Asnawi',
      muadzin: 'Bp. Eko Prabowo H',
      bilal: 'Bp. Narto',
      tema: 'Keutamaan Memakmurkan Masjid & Menjaga Ukhuwah Warga'
    },
    {
      id: 'jm-3',
      tanggal: '2027-01-15',
      khatib: 'Ust. Muhammad Ridwan',
      imam: 'Bp. Tarja',
      muadzin: 'Bp. Suratno',
      bilal: 'Bp. Mukhlis Suprayogi',
      tema: 'Membangun Keluarga Berkah di Tengah Tantangan Zaman'
    }
  ],

  /**
   * Data Transaksi Kas Awal (Realistis — per Desember 2026)
   */
  kasAwal: {
    terakhirDiperbarui: '2026-12-30',
    transaksi: [
      { id: 101, tanggal: '2026-12-04', jenis: 'Pemasukan', pos: 'Operasional', keterangan: 'Kotak Amal Sholat Jumat Pekan 1', nominal: 3450000 },
      { id: 102, tanggal: '2026-12-05', jenis: 'Pengeluaran', pos: 'Operasional', keterangan: 'Tagihan Listrik PLN & Air Bersih Desember 2026', nominal: 1280000 },
      { id: 103, tanggal: '2026-12-08', jenis: 'Pemasukan', pos: 'Pembangunan', keterangan: 'Infak Renovasi Kanopi & Area Wudhu (Hamba Allah)', nominal: 8500000 },
      { id: 104, tanggal: '2026-12-11', jenis: 'Pemasukan', pos: 'Operasional', keterangan: 'Kotak Amal Sholat Jumat Pekan 2', nominal: 3180000 },
      { id: 105, tanggal: '2026-12-13', jenis: 'Pemasukan', pos: 'Anak Yatim', keterangan: 'Donasi Santunan Anak Yatim & Dhuafa RT 007/09', nominal: 4750000 },
      { id: 106, tanggal: '2026-12-18', jenis: 'Pemasukan', pos: 'Operasional', keterangan: 'Kotak Amal Sholat Jumat Pekan 3', nominal: 3620000 },
      { id: 107, tanggal: '2026-12-20', jenis: 'Pengeluaran', pos: 'Anak Yatim', keterangan: 'Penyaluran Paket Sembako & Santunan 18 Anak Yatim', nominal: 2700000 },
      { id: 108, tanggal: '2026-12-22', jenis: 'Pengeluaran', pos: 'Pembangunan', keterangan: 'Pembelian Keramik & Kran Wudhu Tambahan', nominal: 3150000 },
      { id: 109, tanggal: '2026-12-25', jenis: 'Pemasukan', pos: 'Operasional', keterangan: 'Kotak Amal Sholat Jumat Pekan 4', nominal: 3890000 },
      { id: 110, tanggal: '2026-12-27', jenis: 'Pengeluaran', pos: 'Operasional', keterangan: 'Konsumsi Kajian Ahad Pagi & Kebersihan Masjid', nominal: 650000 }
    ]
  },

  /**
   * Data Konfirmasi Infak Awal (Simulasi Riwayat)
   */
  infakKonfirmasiAwal: [
    {
      id: 'INF-20261228-01',
      tanggal: '2026-12-28',
      nama: 'Hamba Allah',
      kategori: 'Operasional',
      nominal: 250000,
      metode: 'QRIS',
      buktiNama: 'bukti-qris-250rb.jpg',
      status: 'Terkonfirmasi',
      catatan: 'Semoga berkah untuk kemakmuran masjid'
    },
    {
      id: 'INF-20261229-02',
      tanggal: '2026-12-29',
      nama: 'Bpk. Hendra Gunawan',
      kategori: 'Pembangunan',
      nominal: 500000,
      metode: 'Transfer BSI',
      buktiNama: 'struk-bsi-500rb.png',
      status: 'Menunggu Verifikasi',
      catatan: 'Untuk renovasi tempat wudhu'
    }
  ],

  /**
   * Galeri Kegiatan Masjid Al Firdaus
   * Mudah diganti foto asli masjid di folder assets/images/
   */
  galeri: [
    {
      id: 'gl-1',
      judul: 'Kajian Rutin Ahad Pagi & Tadabbur Al-Qur\'an',
      kategori: 'Kajian',
      tanggal: '2026-12-20',
      image: 'assets/images/galeri-kajian.jpg',
      deskripsi: 'Jamaah bapak-bapak dan ibu-ibu mengikuti kajian rutin ba\'da Subuh bersama ustadz pembina di ruang utama Masjid Al Firdaus.'
    },
    {
      id: 'gl-2',
      judul: 'Kajian Khusus Ibu-ibu Majelis Taklim',
      kategori: 'Kajian',
      tanggal: '2026-12-26',
      image: 'assets/images/galeri-kajian-ibu.jpg',
      deskripsi: 'Kegiatan rutin setiap Sabtu sore pukul 16.30–17.30 WIB membahas tahsin bacaan Al-Qur\'an dan fiqih keseharian muslimah.'
    },
    {
      id: 'gl-3',
      judul: 'Pelaksanaan Sholat Ied Berjamaah',
      kategori: 'Sholat Ied',
      tanggal: '2026-03-20',
      image: 'assets/images/galeri-sholat-ied.jpg',
      deskripsi: 'Suasana khidmat Sholat Idul Fitri berjamaah warga Perum Mutiara Bekasi Jaya Blok F Pulo Seribu RT 007/09.'
    },
    {
      id: 'gl-4',
      judul: 'Pengemasan & Distribusi Daging Qurban',
      kategori: 'Qurban',
      tanggal: '2026-05-28',
      image: 'assets/images/galeri-qurban.jpg',
      deskripsi: 'Panitia Qurban DKM Masjid Al Firdaus mengemas daging qurban secara higienis dengan besek ramah lingkungan untuk warga.'
    },
    {
      id: 'gl-5',
      judul: 'Kerja Bakti Bersih-Bersih Lingkungan Masjid',
      kategori: 'Kerja Bakti',
      tanggal: '2026-12-13',
      image: 'assets/images/galeri-kerja-bakti.jpg',
      deskripsi: 'Gotong royong pengurus dan jamaah membersihkan halaman, tempat wudhu, serta menata taman masjid menjelang pekan baru.'
    },
    {
      id: 'gl-6',
      judul: 'Penyaluran Paket Sembako & Santunan Yatim',
      kategori: 'Sosial/Santunan',
      tanggal: '2026-12-20',
      image: 'assets/images/galeri-santunan.jpg',
      deskripsi: 'Penyaluran amanah infak jamaah dalam bentuk paket kebutuhan pokok dan santunan untuk anak yatim serta dhuafa.'
    }
  ],

  /**
   * Konfigurasi & Data Awal Zakat Fitrah
   */
  zakat: {
    berasPerJiwaKg: 2.5,
    tarifUangPerJiwa: 45000, // Dapat disesuaikan takmir sesuai ketetapan BAZNAS/setempat
    tahunHijriah: '1448 H',
    muzakkiAwal: [
      { id: 'ZK-01', tanggal: '2026-12-22', nama: 'Bp. Sutrisno & Keluarga', jumlahJiwa: 4, jenis: 'Beras', berasKg: 10, nominalUang: 0, status: 'Lunas', keterangan: 'Beras pandan wangi' },
      { id: 'ZK-02', tanggal: '2026-12-24', nama: 'Bp. Budi Sulistiyanto', jumlahJiwa: 3, jenis: 'Uang', berasKg: 0, nominalUang: 135000, status: 'Lunas', keterangan: 'Transfer BSI' },
      { id: 'ZK-03', tanggal: '2026-12-27', nama: 'Bp. Eko Prabowo H', jumlahJiwa: 4, jenis: 'Uang', berasKg: 0, nominalUang: 180000, status: 'Belum Lunas', keterangan: 'Konfirmasi menyusul' },
      { id: 'ZK-04', tanggal: '2026-12-28', nama: 'Ibu Siti Rahma', jumlahJiwa: 2, jenis: 'Beras', berasKg: 5, nominalUang: 0, status: 'Lunas', keterangan: 'Titip sekretariat' }
    ],
    penyaluranAwal: [
      { id: 'PM-01', tanggal: '2026-12-28', nama: 'Ibu Mariam (Dhuafa RT 007)', kategori: 'Fakir/Miskin', berasKg: 5, nominalUang: 100000, status: 'Tersalurkan' },
      { id: 'PM-02', tanggal: '2026-12-28', nama: 'Bpk. Suryadi (Lansia RT 009)', kategori: 'Miskin', berasKg: 5, nominalUang: 100000, status: 'Tersalurkan' },
      { id: 'PM-03', tanggal: '2026-12-29', nama: 'Ananda Rizky (Yatim)', kategori: 'Fakir/Yatim', berasKg: 2.5, nominalUang: 150000, status: 'Dijadwalkan' }
    ]
  },

  /**
   * Konfigurasi & Data Awal Qurban
   */
  qurban: {
    tahunHijriah: '1448 H',
    estimasiHarga: {
      'Kambing/Domba': 3200000,
      'Sapi Utuh': 24500000,
      'Patungan Sapi': 3500000 // 1/7 bagian
    },
    pesertaAwal: [
      { id: 'QR-01', tanggal: '2026-12-10', nama: 'Bp. Drs. Rosidi', jenis: 'Kambing/Domba', nominal: 3200000, status: 'Lunas', kupon: 4, wa: '0821-1064-1683', catatan: 'Kambing tipe B' },
      { id: 'QR-02', tanggal: '2026-12-12', nama: 'Bp. Warnadi', jenis: 'Patungan Sapi', nominal: 3500000, status: 'Lunas', kupon: 5, wa: '0821-1064-1683', catatan: 'Kelompok Sapi 1' },
      { id: 'QR-03', tanggal: '2026-12-13', nama: 'Bp. Kodirin', jenis: 'Patungan Sapi', nominal: 3500000, status: 'Lunas', kupon: 5, wa: '0821-1064-1683', catatan: 'Kelompok Sapi 1' },
      { id: 'QR-04', tanggal: '2026-12-15', nama: 'Bp. Andri', jenis: 'Patungan Sapi', nominal: 3500000, status: 'Lunas', kupon: 5, wa: '0821-1064-1683', catatan: 'Kelompok Sapi 1' },
      { id: 'QR-05', tanggal: '2026-12-16', nama: 'Bp. Yadi bin Mardi', jenis: 'Patungan Sapi', nominal: 2000000, status: 'DP', kupon: 5, wa: '0821-1064-1683', catatan: 'Sisa Rp1.500.000' },
      { id: 'QR-06', tanggal: '2026-12-18', nama: 'Bp. Asnawi', jenis: 'Patungan Sapi', nominal: 3500000, status: 'Lunas', kupon: 5, wa: '0821-1064-1683', catatan: 'Kelompok Sapi 1' },
      { id: 'QR-07', tanggal: '2026-12-21', nama: 'Bp. Tarja', jenis: 'Kambing/Domba', nominal: 3200000, status: 'Lunas', kupon: 4, wa: '0821-1064-1683', catatan: 'Domba lokal' },
      { id: 'QR-08', tanggal: '2026-12-26', nama: 'Keluarga H. Rahman', jenis: 'Sapi Utuh', nominal: 24500000, status: 'Lunas', kupon: 25, wa: '0821-1064-1683', catatan: 'Sapi Limosin ±450 kg' },
      { id: 'QR-09', tanggal: '2026-12-28', nama: 'Bp. Mukhlis Suprayogi', jenis: 'Patungan Sapi', nominal: 3500000, status: 'Lunas', kupon: 5, wa: '0821-1064-1683', catatan: 'Kelompok Sapi 1' }
    ],
    distribusiAwal: [
      { id: 'DS-01', nomorKupon: 'AF-001', penerima: 'Warga RT 007 Blok F (Seksi Barat)', kategori: 'Warga', paket: 35, status: 'Siap Ambil' },
      { id: 'DS-02', nomorKupon: 'AF-002', penerima: 'Warga RT 007 Blok F (Seksi Timur)', kategori: 'Warga', paket: 40, status: 'Siap Ambil' },
      { id: 'DS-03', nomorKupon: 'AF-003', penerima: 'Kaum Dhuafa & Anak Yatim Sekitar', kategori: 'Mustahik', paket: 30, status: 'Tersalurkan' },
      { id: 'DS-04', nomorKupon: 'AF-004', penerima: 'Shohibul Qurban (Hak 1/3)', kategori: 'Shohibul Qurban', paket: 25, status: 'Siap Ambil' }
    ]
  },

  /**
   * Data Jamaah / Mustahik & Inventaris (dipertahankan dari versi sebelumnya)
   */
  jamaahAwal: [
    { id: 1, kategori: 'Donatur Tetap', nama: 'Bp. H. Rahmat Hidayat', rtrw: 'RT 007 / RW 009', wa: '0812-3456-7891' },
    { id: 2, kategori: 'Jamaah', nama: 'Bp. Dedi Kurniawan', rtrw: 'RT 007 / RW 009', wa: '0813-2233-4455' },
    { id: 3, kategori: 'Mustahik', nama: 'Ibu Mariam (Dhuafa)', rtrw: 'RT 007 / RW 009', wa: '0857-6677-8899' },
    { id: 4, kategori: 'Mustahik', nama: 'Bp. Suryadi (Lansia)', rtrw: 'RT 009 / RW 009', wa: '0858-9988-7766' }
  ],

  inventarisAwal: [
    { id: 1, nama: 'Sound System TOA & Mixer 12 Channel', kategori: 'Elektronik & Audio', jumlah: 1, kondisi: 'Baik', keterangan: 'Ruang Kontrol Audio' },
    { id: 2, nama: 'AC Standing / Split Ruang Utama', kategori: 'Elektronik & Audio', jumlah: 4, kondisi: 'Baik', keterangan: 'Ruang Sholat Utama' },
    { id: 3, nama: 'Karpet Sajadah Masjid Roll', kategori: 'Perlengkapan Ibadah', jumlah: 12, kondisi: 'Baik', keterangan: 'Kondisi bersih & terawat' },
    { id: 4, nama: 'Kipas Angin Dinding', kategori: 'Elektronik & Audio', jumlah: 6, kondisi: 'Perlu Perbaikan', keterangan: '1 unit serambi kanan berisik' },
    { id: 5, nama: 'Lemari Al-Qur\'an & Mukena', kategori: 'Furnitur & Ruang', jumlah: 3, kondisi: 'Baik', keterangan: 'Area Jamaah Pria & Wanita' }
  ],

  /**
   * Default Draft Kop Surat Resmi
   */
  suratDefault: {
    nomor: '015/DKM-AF/XII/2026',
    lampiran: '-',
    perihal: 'Undangan Rapat Koordinasi Pengurus DKM',
    tanggalMasehi: '', // Kosongkan agar otomatis terisi tanggal Masehi hari ini
    tanggalHijriah: '', // Kosongkan agar otomatis terisi konversi Hijriah hari ini
    tujuan: 'Seluruh Pengurus DKM Masjid Al Firdaus',
    waktuTempat: 'Sabtu, 02 Januari 2027 | Pukul 19.30 WIB (Ba\'da Isya) — Ruang Utama Masjid Al Firdaus',
    isi: 'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu Pengurus DKM Masjid Al Firdaus untuk menghadiri Rapat Koordinasi & Evaluasi Program Kerja serta persiapan kegiatan dakwah dan sosial kemasyarakatan mendatang. Mengingat pentingnya agenda tersebut, kami sangat mengharapkan kehadiran Bapak/Ibu tepat pada waktunya.'
  },

  /**
   * Pengaturan Password Mode Admin Takmir
   * -----------------------------------------------------------------------
   * Password bawaan contoh: alfirdaus2026 (SEGERA GANTI setelah deploy!)
   *
   * Cara menambah / mengganti password untuk semua perangkat (via GitHub):
   *   1. Login Admin di web → klik tombol "Password" di bawah Admin/Publik.
   *   2. Isi Nama, Jabatan, dan Password baru → salin kode SHA-256 yang muncul.
   *   3. Tempel objek baru tersebut ke dalam daftar `accounts: [ ... ]` di bawah.
   *   4. Simpan & Commit ke GitHub → Netlify otomatis update.
   */
  adminAuth: {
    enabled: true,
    defaultRole: 'public', // 'public' agar jamaah tidak langsung melihat tombol edit
    sessionMinutes: 120,   // Sesi login otomatis terkunci setelah 120 menit
    accounts: [
      {
        nama: 'Admin Utama DKM',
        jabatan: 'Ketua / Pengurus Inti',
        // Hash SHA-256 dari: alfirdaus2026 (ganti lewat menu Password Admin!)
        passwordHash: '3e481c93c40a1e591ccb74d7b3c4b756aa77bf1d4f6f5c2230493e4717a67fdf',
        password: '' // Biarkan kosong jika sudah memakai passwordHash
      }
      // Contoh menambah akun admin kedua (hapus tanda // di awal baris):
      // ,{
      //   nama: 'Bp. Warnadi',
      //   jabatan: 'Bendahara',
      //   passwordHash: 'TEMPEL_HASIL_SHA256_DI_SINI',
      //   password: ''
      // }
    ]
  },

  /**
   * Konfigurasi Chanel Murottal & Radio Haramain 24 Jam (Gratis / Free)
   * Seluruh URL backup.qurango.net terverifikasi live HTTPS/2 (HTTP 200, audio/mpeg, CORS *).
   * API resmi MP3Quran menyediakan 178+ stasiun radio Al-Qur'an gratis dari seluruh dunia.
   */
  murottal: {
    autoPlayDefault: true, // Coba otomatis putar; jika diblokir browser, menyala pada sentuhan pertama
    defaultChannelId: 'haram-sudais',
    defaultVolume: 0.8,
    directoryApiUrl: 'https://www.mp3quran.net/api/v3/radios?language=eng',
    channels: [
      // === HARAMAIN: MAKKAH AL-MUKARRAMAH (MASJIDIL HARAM) ===
      { id: 'haram-sudais', nama: 'Syaikh Abdurrahman As-Sudais', kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Imam Besar Masjidil Haram, Makkah — Murottal 24 Jam', url: 'https://backup.qurango.net/radio/abdulrahman_alsudaes', bitrate: '128 kbps', featured: true },
      { id: 'haram-shuraim', nama: 'Syaikh Saud Asy-Syuraim', kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Imam Masjidil Haram, Makkah — Tartil tenang 24 Jam', url: 'https://backup.qurango.net/radio/saud_alshuraim', bitrate: '128 kbps', featured: true },
      { id: 'haram-maher', nama: "Syaikh Maher Al-Mu'aiqly", kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Imam Masjidil Haram, Makkah — Bacaan merdu & hangat', url: 'https://backup.qurango.net/radio/maher', bitrate: '128 kbps', featured: true },
      { id: 'haram-bandar', nama: 'Syaikh Bandar Balilah', kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Imam Masjidil Haram, Makkah — Khusyuk & syahdu', url: 'https://backup.qurango.net/radio/bandar_balilah', bitrate: '128 kbps', featured: true },
      { id: 'haram-dosari', nama: 'Syaikh Yasser Ad-Dosari', kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Imam Masjidil Haram, Makkah — Penuh penghayatan', url: 'https://backup.qurango.net/radio/yasser_aldosari', bitrate: '128 kbps' },
      { id: 'haram-juhany', nama: 'Syaikh Abdullah Al-Juhany', kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Imam Masjidil Haram, Makkah — Murottal 24 Jam', url: 'https://backup.qurango.net/radio/abdullah_aljohany', bitrate: '128 kbps' },
      { id: 'haram-alijaber', nama: 'Syaikh Ali Jaber (Rahimahullah)', kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Mantan Imam Masjidil Haram — Legendaris & menyentuh', url: 'https://backup.qurango.net/radio/ali_jaber', bitrate: '128 kbps' },
      { id: 'haram-jileel', nama: 'Syaikh Khalid Al-Jileel', kategori: 'Makkah (Haram)', negara: 'Arab Saudi', desc: 'Qari ternama Riyadh/Haramain — Suara dalam & jernih', url: 'https://backup.qurango.net/radio/khalid_aljileel', bitrate: '128 kbps' },

      // === HARAMAIN: MADINAH AL-MUNAWWARAH (MASJID NABAWI) ===
      { id: 'nabawi-hudzaifi', nama: 'Syaikh Ali Al-Hudzaifi', kategori: 'Madinah (Nabawi)', negara: 'Arab Saudi', desc: 'Imam Besar Masjid Nabawi, Madinah — Tajwid presisi', url: 'https://backup.qurango.net/radio/ali_alhuthaifi', bitrate: '128 kbps', featured: true },
      { id: 'nabawi-qasim', nama: 'Syaikh Abdulmohsen Al-Qasim', kategori: 'Madinah (Nabawi)', negara: 'Arab Saudi', desc: 'Imam Masjid Nabawi, Madinah — Murottal 24 Jam', url: 'https://backup.qurango.net/radio/abdulmohsen_alqasim', bitrate: '128 kbps', featured: true },
      { id: 'nabawi-budair', nama: 'Syaikh Salah Al-Budair', kategori: 'Madinah (Nabawi)', negara: 'Arab Saudi', desc: 'Imam Masjid Nabawi, Madinah — Tenang & meneduhkan', url: 'https://backup.qurango.net/radio/salah_albudair', bitrate: '128 kbps' },
      { id: 'nabawi-ayyub', nama: 'Syaikh Muhammad Ayyub', kategori: 'Madinah (Nabawi)', negara: 'Arab Saudi', desc: 'Mantan Imam Masjid Nabawi — Irama Hijazi khas Madinah', url: 'https://backup.qurango.net/radio/mohammed_ayyub', bitrate: '128 kbps' },

      // === QARI DUNIA (KUWAIT, MESIR, MAROKO, UEA, SUDAN, OMAN) ===
      { id: 'dunia-afasy', nama: 'Syaikh Mishary Rashid Al-Afasy', kategori: 'Qari Dunia', negara: 'Kuwait', desc: 'Qari paling populer di dunia & Indonesia', url: 'https://backup.qurango.net/radio/mishary_alafasi', bitrate: '128 kbps', featured: true },
      { id: 'dunia-ghamdi', nama: 'Syaikh Saad Al-Ghamdi', kategori: 'Qari Dunia', negara: 'Arab Saudi', desc: 'Bacaan lembut cocok menemani aktivitas harian', url: 'https://backup.qurango.net/radio/saad_alghamdi', bitrate: '128 kbps' },
      { id: 'dunia-hussary', nama: 'Syaikh Mahmoud Khalil Al-Hussary', kategori: 'Qari Dunia', negara: 'Mesir', desc: 'Rujukan tajwid & tahsin klasik Mesir (Radio Kairo)', url: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary', bitrate: '128 kbps' },
      { id: 'dunia-minshawi', nama: 'Syaikh Muhammad Siddiq Al-Minshawi', kategori: 'Qari Dunia', negara: 'Mesir', desc: 'Qari legendaris Mesir penuh kekhusyukan', url: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi', bitrate: '128 kbps' },
      { id: 'dunia-abdulbasit', nama: 'Syaikh Abdulbasit Abdussamad (Mujawwad)', kategori: 'Qari Dunia', negara: 'Mesir', desc: 'Mujawwad klasik abadi yang dikenal di seluruh dunia', url: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad', bitrate: '128 kbps' },
      { id: 'dunia-abdulbasit-m', nama: 'Syaikh Abdulbasit Abdussamad (Murattal)', kategori: 'Qari Dunia', negara: 'Mesir', desc: 'Versi murattal ringan & tenang', url: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad', bitrate: '128 kbps' },
      { id: 'dunia-qazabri', nama: 'Syaikh Omar Al-Qazabri', kategori: 'Qari Dunia', negara: 'Maroko', desc: 'Imam Masjid Hassan II Casablanca — Riwayat Warsh', url: 'https://backup.qurango.net/radio/omar_alqazabri', bitrate: '128 kbps' },
      { id: 'dunia-tunaiji', nama: 'Syaikh Khalifa Al-Tunaiji', kategori: 'Qari Dunia', negara: 'UEA', desc: 'Qari Uni Emirat Arab dengan makhraj sangat jelas', url: 'https://backup.qurango.net/radio/khalifa_altunaiji', bitrate: '128 kbps' },
      { id: 'dunia-noreen', nama: 'Syaikh Noreen Mohammed Siddiq', kategori: 'Qari Dunia', negara: 'Sudan', desc: 'Cengkok khas Sudan yang menyentuh hati', url: 'https://backup.qurango.net/radio/nourin_siddig', bitrate: '128 kbps' },
      { id: 'dunia-hazza', nama: 'Syaikh Hazza Al-Balushi', kategori: 'Qari Dunia', negara: 'Oman', desc: 'Qari muda Oman bersuara lembut menenangkan', url: 'https://backup.qurango.net/radio/hazza', bitrate: '128 kbps' },
      { id: 'dunia-qatami', nama: 'Syaikh Nasser Al-Qatami', kategori: 'Qari Dunia', negara: 'Arab Saudi', desc: 'Tilawah penuh emosi & tadabbur', url: 'https://backup.qurango.net/radio/nasser_alqatami', bitrate: '128 kbps' },
      { id: 'dunia-idrees', nama: 'Syaikh Idris Abkar', kategori: 'Qari Dunia', negara: 'UEA / Yaman', desc: 'Tilawah kuat & syahdu', url: 'https://backup.qurango.net/radio/idrees_abkr', bitrate: '128 kbps' },
      { id: 'dunia-fares', nama: 'Syaikh Fares Abbad', kategori: 'Qari Dunia', negara: 'Yaman', desc: 'Murottal jernih & fasih 24 Jam', url: 'https://backup.qurango.net/radio/fares_abbad', bitrate: '128 kbps' },

      // === DZIKIR & SIARAN TEMATIK 24 JAM ===
      { id: 'tema-mix', nama: 'Radio Utama Campuran Qari Dunia', kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Rotasi otomatis berbagai imam Haramain & dunia 24 Jam', url: 'https://backup.qurango.net/radio/mix', bitrate: '128 kbps', featured: true },
      { id: 'tema-sabah', nama: 'Dzikir Pagi (Adzkar Sabah)', kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Bacaan dzikir pagi sesuai sunnah 24 Jam', url: 'https://backup.qurango.net/radio/athkar_sabah', bitrate: '128 kbps' },
      { id: 'tema-masa', nama: 'Dzikir Petang (Adzkar Masa)', kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Bacaan dzikir sore/petang sesuai sunnah 24 Jam', url: 'https://backup.qurango.net/radio/athkar_masa', bitrate: '128 kbps' },
      { id: 'tema-sakeenah', nama: 'Ayat-Ayat Penenang Hati (Sakinah)', kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Pilihan ayat ketenangan jiwa tanpa henti', url: 'https://backup.qurango.net/radio/sakeenah', bitrate: '128 kbps' },
      { id: 'tema-baqarah', nama: 'Surah Al-Baqarah Non-Stop', kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Pembacaan Surah Al-Baqarah bergantian berbagai qari', url: 'https://backup.qurango.net/radio/albaqarah', bitrate: '128 kbps' },
      { id: 'tema-mulk', nama: 'Surah Al-Mulk Non-Stop', kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Surah Al-Mulk 24 Jam untuk murojaah & pengantar malam', url: 'https://backup.qurango.net/radio/Surah_Al-Mulk', bitrate: '128 kbps' },
      { id: 'tema-ruqyah', nama: "Ruqyah Syar'iyah", kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Ayat-ayat ruqyah perlindungan diri & keluarga', url: 'https://backup.qurango.net/radio/roqiah', bitrate: '128 kbps' },
      { id: 'tema-tafseer', nama: "Tafsir Al-Qur'an (Arab)", kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Siaran tafsir & tadabbur Al-Qur\'an 24 Jam', url: 'https://backup.qurango.net/radio/tafseer', bitrate: '128 kbps' },
      { id: 'tema-eid', nama: 'Takbir Hari Raya (Idul Fitri & Adha)', kategori: 'Dzikir & Tematik', negara: 'Internasional', desc: 'Gema takbir Idul Fitri & Idul Adha non-stop', url: 'https://backup.qurango.net/radio/eid', bitrate: '128 kbps' },

      // === RADIO NASIONAL (BROADCAST LANGSUNG) ===
      { id: 'nat-saudi', nama: "Radio Al-Qur'an Arab Saudi (Live)", kategori: 'Radio Nasional', negara: 'Arab Saudi', desc: 'Siaran resmi Radio Quran Arab Saudi (otomatis fallback bila redirect HTTP diblokir browser)', url: 'https://stream.radiojar.com/0tpy1h0kxtzuv', bitrate: 'Live' },
      { id: 'nat-cairo', nama: "Radio Al-Qur'an Kairo (Live)", kategori: 'Radio Nasional', negara: 'Mesir', desc: 'Siaran legendaris Idza\'atul Quran Kairo 98.2 FM (otomatis fallback bila redirect HTTP diblokir browser)', url: 'https://stream.radiojar.com/8s5u5tpdtwzuv', bitrate: 'Live' }
    ]
  }
};
