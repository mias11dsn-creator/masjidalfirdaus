/**
 * Modul Beranda Takmir (Modern, 3D Glassmorphism Clock, Rotating Holy Mosques,
 * Jadwal Sholat Kemenag RI 8 Waktu, Ringkasan Kas, Petugas Jumat, Kajian Terdekat,
 * dan Widget Infak & QRIS dengan Simulasi Konfirmasi + Kirim WA).
 */

import { MASJID_CONFIG } from '../../config/masjid.config.js';
import { icon, renderQrisSvgPlaceholder } from '../icons.js';
import { getState, saveState, calculateKasSummary, touchKasUpdated } from '../store.js';
import { PRAYER_META, getPrayerSchedule, computePrayerCountdown, loadPrayerSchedule } from '../prayer.js';
import {
  escapeHtml,
  formatRupiah,
  formatTanggalIndo,
  getMasehiDateString,
  getHijriDateString,
  buildWhatsAppUrl,
  copyToClipboard,
  showToast,
  todayISO
} from '../utils.js';

let activeSlideIdx = 0;
let isHeroPaused = false;
let heroTimer = null;
let selectedNominal = 100000;
let uploadedFileMeta = { name: '', preview: '' };
let lastConfirmation = null;

export function getHeroSlideInfo() {
  return MASJID_CONFIG.heroBackgrounds[activeSlideIdx] || MASJID_CONFIG.heroBackgrounds[0];
}

export function renderDashboard(container, { navigateTo }) {
  const state = getState();
  const kas = calculateKasSummary();
  const schedule = getPrayerSchedule();
  const { now, next, countdownStr } = computePrayerCountdown(schedule.times);
  const nearestJumat = [...state.petugasJumat].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal))[0];
  const heroSlides = MASJID_CONFIG.heroBackgrounds;
  const activeHero = heroSlides[activeSlideIdx];
  const qrisUrl = MASJID_CONFIG.branding.qris.imageUrl;

  const waIntroUrl = buildWhatsAppUrl(
    `Assalamu'alaikum Wr. Wb. Pengurus ${state.settings.namaResmi}, saya ingin menanyakan informasi kegiatan masjid.`
  );

  container.innerHTML = `
    <!-- HERO: Rotating 3 Sacred Mosques + 3D Glassmorphism Digital Clock -->
    <div id="hero-stage" class="hero-stage ${isHeroPaused ? 'is-paused' : ''}">
      <div class="hero-slides" aria-hidden="true">
        ${heroSlides.map((s, idx) => `
          <div class="hero-slide ${idx === activeSlideIdx ? 'is-active' : ''}" data-slide="${idx}" style="background-image:url('${s.image}')"></div>
        `).join('')}
      </div>
      <div class="hero-overlay"></div>

      <div class="hero-content">
        <div>
          <p class="hero-salam">السَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ</p>
          <h2 class="hero-title">${escapeHtml(state.settings.namaResmi)}</h2>
          <p class="hero-address">
            ${icon('mapPin', 'sm')}
            <span>${escapeHtml(state.settings.alamatLengkap)}</span>
          </p>
          <div class="hero-cta-row">
            <button type="button" class="btn btn-gold" data-dash-nav="kas">${icon('heart', 'sm')} Salurkan Infak & QRIS</button>
            <button type="button" class="btn btn-outline" style="background:rgba(255,255,255,0.14);border-color:rgba(223,190,104,0.48);color:#fff;" data-dash-nav="murottal">
              ${icon('radio', 'sm')} Murottal Haramain 24 Jam
            </button>
            <a class="btn btn-outline" style="background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.26);color:#fff;" href="${waIntroUrl}" target="_blank" rel="noopener noreferrer">
              ${icon('whatsapp', 'sm')} Hubungi Takmir
            </a>
          </div>
        </div>

        <!-- Jam Digital 3D Glassmorphism -->
        <div class="clock-3d-scene">
          <div class="clock-3d-card" aria-live="polite">
            <div class="clock-3d-label">Waktu Indonesia Barat (WIB)</div>
            <div class="clock-3d-digits tabular" id="hero-clock-digits">
              <span id="hero-clock-hm">${now.hourStr}:${now.minuteStr}</span><span class="clock-3d-sec" id="hero-clock-sec">:${now.secondStr}</span>
            </div>
            <div class="clock-3d-dates">
              <div class="clock-date-masehi" id="hero-date-masehi">${escapeHtml(getMasehiDateString(now.dateObj))}</div>
              <div class="clock-date-hijri" id="hero-date-hijri">${escapeHtml(getHijriDateString(now.dateObj))}</div>
            </div>
            <div class="clock-next-prayer">
              <div class="clock-next-name">
                <span>Menuju Sholat Berikutnya</span>
                <strong id="hero-next-prayer">${next ? `${next.label} (${next.time})` : '--'}</strong>
              </div>
              <div class="clock-next-count tabular" id="hero-next-countdown">${countdownStr}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="hero-controls">
        <div class="hero-caption" id="hero-caption">
          <strong>${escapeHtml(activeHero.title)}</strong> &bull; ${escapeHtml(activeHero.location)} — ${escapeHtml(activeHero.subtitle)}
        </div>
        <div class="hero-control-btns">
          <button type="button" class="hero-ctrl-btn" id="hero-prev-btn" aria-label="Latar Sebelumnya">${icon('chevronLeft', 'sm')}</button>
          <button type="button" class="hero-ctrl-btn" id="hero-pause-btn" aria-label="${isHeroPaused ? 'Putar Rotasi' : 'Jeda Rotasi'}" title="${isHeroPaused ? 'Putar Rotasi' : 'Jeda Rotasi'}">
            ${icon(isHeroPaused ? 'play' : 'pause', 'xs')}
          </button>
          <button type="button" class="hero-ctrl-btn" id="hero-next-btn" aria-label="Latar Berikutnya">${icon('chevronRight', 'sm')}</button>
          <div class="hero-dots" role="tablist" aria-label="Pilih Latar Masjid Suci">
            ${heroSlides.map((s, idx) => `
              <button type="button" class="hero-dot ${idx === activeSlideIdx ? 'is-active' : ''}" data-dot="${idx}" aria-label="${escapeHtml(s.title)}"></button>
            `).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- JADWAL SHOLAT 8 WAKTU (API Kemenag RI Kab. Bekasi) -->
    <div class="card prayer-strip-card">
      <div class="card-header" style="margin-bottom:14px;">
        <div>
          <h3 class="card-title">${icon('sun')} Jadwal Sholat Harian — ${escapeHtml(schedule.cityLabel)}</h3>
          <p class="card-desc" id="prayer-source-label">${escapeHtml(schedule.sourceLabel)}</p>
        </div>
        <div class="prayer-source-meta">
          <span id="prayer-source-badge" class="badge ${schedule.source.startsWith('live') ? 'badge-emerald' : schedule.source === 'cache' ? 'badge-info' : 'badge-gold'}">
            ${icon(schedule.source === 'fallback' ? 'wifiOff' : 'wifi', 'xs')}
            ${schedule.source.startsWith('live') ? 'Live Kemenag' : schedule.source === 'cache' ? 'Cache Tersimpan' : 'Offline Fallback'}
          </span>
          <button type="button" id="prayer-sync-btn" class="btn btn-outline btn-sm">
            ${icon('refresh', 'xs')} Sinkronkan API
          </button>
        </div>
      </div>
      <div class="prayer-grid" id="dashboard-prayer-grid">
        ${renderPrayerCells(schedule.times, next?.key)}
      </div>
    </div>

    <!-- RINGKASAN SALDO KAS MASJID -->
    <div class="stats-grid cols-4">
      <div class="stat-card">
        <div>
          <div class="stat-label">Saldo Akhir Kas Terkini</div>
          <div class="stat-value tabular">${formatRupiah(kas.totalSaldo)}</div>
          <div class="stat-sub">Diperbarui: ${formatTanggalIndo(kas.terakhirDiperbarui)}</div>
        </div>
        <div class="stat-icon emerald">${icon('wallet', 'lg')}</div>
      </div>

      <div class="stat-card">
        <div>
          <div class="stat-label">Pemasukan Bulan Ini</div>
          <div class="stat-value tabular">${formatRupiah(kas.masukBulanIni || kas.totalMasuk)}</div>
          <div class="stat-sub">Infak, kotak amal & donasi</div>
        </div>
        <div class="stat-icon info">${icon('trendUp', 'lg')}</div>
      </div>

      <div class="stat-card">
        <div>
          <div class="stat-label">Pengeluaran Bulan Ini</div>
          <div class="stat-value tabular">${formatRupiah(kas.keluarBulanIni || kas.totalKeluar)}</div>
          <div class="stat-sub">Operasional, pembangunan & sosial</div>
        </div>
        <div class="stat-icon danger">${icon('trendDown', 'lg')}</div>
      </div>

      <div class="stat-card" style="flex-direction:column;justify-content:space-between;">
        <div>
          <div class="stat-label">Transparansi Laporan Kas</div>
          <div class="stat-sub mt-2" style="font-size:0.8rem;">Lihat rincian mutasi masuk/keluar, grafik per pos, dan ekspor laporan Jumat.</div>
        </div>
        <button type="button" class="btn btn-soft btn-sm btn-block mt-2" data-dash-nav="kas">
          Rincian Laporan Kas ${icon('arrowRight', 'xs')}
        </button>
      </div>
    </div>

    <!-- LOWER GRID: Petugas Jumat + Kajian Terdekat | Widget Infak & QRIS -->
    <div class="dash-grid">
      <div class="dash-stack">
        <!-- Jadwal Petugas Jumat Terdekat -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icon('mic')} Jadwal Petugas Sholat Jumat Terdekat</h3>
              <p class="card-desc">Diperbarui oleh Admin Takmir melalui menu Jadwal & Imam</p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-dash-nav="jadwal">Kelola Jadwal</button>
          </div>
          ${nearestJumat ? `
            <div class="jumat-highlight">
              <div class="flex-between">
                <span class="badge badge-emerald">${icon('calendar', 'xs')} Jumat, ${formatTanggalIndo(nearestJumat.tanggal, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span class="badge badge-neutral">12.00 WIB</span>
              </div>
              <p class="jumat-tema">"${escapeHtml(nearestJumat.tema)}"</p>
              <div class="jumat-roles-grid">
                <div class="jumat-role-box"><span>Khatib</span><strong>${escapeHtml(nearestJumat.khatib)}</strong></div>
                <div class="jumat-role-box"><span>Imam</span><strong>${escapeHtml(nearestJumat.imam)}</strong></div>
                <div class="jumat-role-box"><span>Muadzin</span><strong>${escapeHtml(nearestJumat.muadzin)}</strong></div>
                <div class="jumat-role-box"><span>Bilal</span><strong>${escapeHtml(nearestJumat.bilal || '-')}</strong></div>
              </div>
            </div>
          ` : '<div class="empty-state">Belum ada jadwal petugas Jumat.</div>'}
        </div>

        <!-- Agenda Kajian Rutin Terdekat -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icon('book')} Agenda Kajian Rutin Terdekat</h3>
              <p class="card-desc">Terbuka untuk jamaah dan warga sekitar Masjid Al Firdaus</p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" data-dash-nav="jadwal">Lihat Semua</button>
          </div>
          <div class="kajian-list">
            ${state.kajianRutin.map(k => `
              <div class="kajian-row">
                <div class="kajian-day-badge">${escapeHtml(k.hari)}<small>${escapeHtml(k.sesi.split(' ')[1] || '')}</small></div>
                <div class="kajian-info">
                  <h4>${escapeHtml(k.judul)}</h4>
                  <p>${escapeHtml(k.tema || 'Kajian rutin pekanan')}</p>
                  <div class="kajian-meta-row">
                    <span class="badge badge-emerald">${icon('clock', 'xs')} ${escapeHtml(k.waktu)}</span>
                    <span class="badge badge-gold">${escapeHtml(k.target)}</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Widget Infak & QRIS dengan Simulasi Konfirmasi -->
      <div class="card">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <h3 class="card-title">${icon('heart')} Infak & QRIS Masjid</h3>
            <p class="card-desc">Scan QRIS atau transfer ke rekening resmi DKM</p>
          </div>
          <span class="badge badge-emerald">RESMI</span>
        </div>

        <div class="qris-box">
          <div class="qris-frame">
            ${qrisUrl
              ? `<img class="qris-img" src="${escapeHtml(qrisUrl)}" alt="QRIS ${escapeHtml(state.settings.namaResmi)}">`
              : renderQrisSvgPlaceholder()}
          </div>
          <div class="qris-merchant">${escapeHtml(MASJID_CONFIG.branding.qris.merchantName)}</div>
          <div class="qris-nmid">${escapeHtml(MASJID_CONFIG.branding.qris.nmid)}</div>
        </div>

        <div class="rekening-box">
          <div>
            <div class="rekening-bank">${escapeHtml(state.settings.rekeningBank)}</div>
            <div class="rekening-num tabular">${escapeHtml(state.settings.rekeningNomor)}</div>
            <div class="rekening-an">a.n. ${escapeHtml(state.settings.rekeningAtasNama)}</div>
          </div>
          <button type="button" id="dash-copy-rek-btn" class="btn btn-soft btn-sm" title="Salin Nomor Rekening">
            ${icon('copy', 'xs')} Salin
          </button>
        </div>

        <!-- Simulasi Konfirmasi Infak -->
        <div class="divider"></div>
        <h4 style="margin:0 0 10px;font-size:0.9rem;font-weight:800;">Simulasi Konfirmasi Infak</h4>

        <div class="nominal-pills cols-4" id="dash-nominal-pills">
          ${MASJID_CONFIG.branding.nominalCepat.map(nom => `
            <button type="button" class="nominal-pill ${selectedNominal === nom ? 'is-active' : ''}" data-nominal="${nom}">
              ${nom / 1000}rb
            </button>
          `).join('')}
        </div>

        <form id="dash-infak-form" class="form-grid" style="gap:10px;">
          <div class="field">
            <label for="dash-infak-nominal">Nominal Infak (Rp)</label>
            <input type="number" id="dash-infak-nominal" class="input tabular" min="1000" step="1000" value="${selectedNominal}" required>
          </div>
          <div class="field">
            <label for="dash-infak-nama">Nama Donatur</label>
            <input type="text" id="dash-infak-nama" class="input" placeholder="Masukkan nama Anda" value="Hamba Allah" required>
            <label class="checkbox-row mt-2">
              <input type="checkbox" id="dash-infak-anon" checked>
              <span>Tampilkan sebagai "Hamba Allah"</span>
            </label>
          </div>
          <div class="field">
            <label for="dash-infak-kategori">Kategori Infak</label>
            <select id="dash-infak-kategori" class="select">
              ${MASJID_CONFIG.branding.kategoriInfak.map(cat => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Simulasi Unggah Bukti Transfer</label>
            <label class="upload-dropzone" for="dash-infak-file">
              ${icon('upload', 'sm')}
              <span id="dash-infak-file-label">Pilih file gambar/PDF (opsional)</span>
              <input type="file" id="dash-infak-file" accept="image/*,.pdf" class="sr-only">
            </label>
          </div>
          <button type="submit" class="btn btn-primary btn-block">
            ${icon('checkCircle', 'sm')} Kirim Konfirmasi Infak
          </button>
        </form>

        <div id="dash-infak-status" class="mt-3">
          ${lastConfirmation ? renderConfirmationStatusCard(lastConfirmation) : ''}
        </div>
      </div>
    </div>
  `;

  bindDashboardEvents(container, navigateTo);
  startHeroRotation();
}

function renderPrayerCells(times, nextKey) {
  return PRAYER_META.map(p => {
    const isNext = p.key === nextKey;
    return `
      <div class="prayer-cell ${isNext ? 'is-next' : ''}" data-prayer-key="${p.key}">
        <div class="prayer-cell__name">${p.label}</div>
        <div class="prayer-cell__arab">${p.arab}</div>
        <div class="prayer-cell__time tabular">${escapeHtml(times[p.key] || '--:--')}</div>
        ${isNext ? '<span class="prayer-cell__tag">Berikutnya</span>' : ''}
      </div>
    `;
  }).join('');
}

function renderConfirmationStatusCard(item) {
  const isDone = item.status === 'Terkonfirmasi';
  const waText = `Assalamu'alaikum Wr. Wb. Pengurus DKM Masjid Al Firdaus.\n\nSaya telah melakukan konfirmasi infak:\n• ID: ${item.id}\n• Nama: ${item.nama}\n• Kategori: ${item.kategori}\n• Nominal: ${formatRupiah(item.nominal)}\n• Bukti: ${item.buktiNama || 'Menyusul'}\n• Status Simulasi: ${item.status}\n\nJazakumullahu Khairan.`;

  return `
    <div style="padding:13px;border-radius:13px;background:var(--bg-surface-soft);border:1px solid var(--border);font-size:0.8rem;">
      <div class="flex-between mb-2">
        <strong class="font-mono" style="font-size:0.74rem;">${escapeHtml(item.id)}</strong>
        <span class="badge ${isDone ? 'badge-emerald' : 'badge-gold'}">${escapeHtml(item.status)}</span>
      </div>
      <div style="color:var(--text-secondary);">
        <strong>${escapeHtml(item.nama)}</strong> &bull; ${escapeHtml(item.kategori)} &bull; <strong>${formatRupiah(item.nominal)}</strong>
      </div>
      <div class="flex-gap mt-3">
        ${!isDone ? `<button type="button" id="dash-confirm-verify-btn" class="btn btn-gold btn-sm">Simulasi Verifikasi ✓</button>` : ''}
        <a class="btn btn-wa btn-sm" href="${buildWhatsAppUrl(waText)}" target="_blank" rel="noopener noreferrer">
          ${icon('whatsapp', 'xs')} Kirim ke WA
        </a>
      </div>
    </div>
  `;
}

function bindDashboardEvents(container, navigateTo) {
  container.querySelectorAll('[data-dash-nav]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.dashNav));
  });

  // Hero background controls
  container.querySelector('#hero-prev-btn')?.addEventListener('click', () => {
    setHeroSlide((activeSlideIdx - 1 + MASJID_CONFIG.heroBackgrounds.length) % MASJID_CONFIG.heroBackgrounds.length);
  });
  container.querySelector('#hero-next-btn')?.addEventListener('click', () => {
    setHeroSlide((activeSlideIdx + 1) % MASJID_CONFIG.heroBackgrounds.length);
  });
  container.querySelector('#hero-pause-btn')?.addEventListener('click', (e) => {
    isHeroPaused = !isHeroPaused;
    const stage = document.getElementById('hero-stage');
    stage?.classList.toggle('is-paused', isHeroPaused);
    e.currentTarget.innerHTML = icon(isHeroPaused ? 'play' : 'pause', 'xs');
    e.currentTarget.setAttribute('aria-label', isHeroPaused ? 'Putar Rotasi' : 'Jeda Rotasi');
  });
  container.querySelectorAll('[data-dot]').forEach(dot => {
    dot.addEventListener('click', () => setHeroSlide(Number(dot.dataset.dot)));
  });

  // Prayer API sync button
  container.querySelector('#prayer-sync-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.innerHTML = `${icon('refresh', 'xs')} Menyinkronkan...`;
    const updated = await loadPrayerSchedule(true);
    btn.disabled = false;
    btn.innerHTML = `${icon('refresh', 'xs')} Sinkronkan API`;
    showToast(
      updated.source.startsWith('live')
        ? 'Jadwal sholat Kemenag RI Kab. Bekasi berhasil diperbarui!'
        : 'API tidak terjangkau. Menggunakan data fallback offline.',
      updated.source.startsWith('live') ? 'success' : 'info'
    );
    updateDashboardClockAndPrayer(true);
  });

  // Copy rekening
  container.querySelector('#dash-copy-rek-btn')?.addEventListener('click', () => {
    const s = getState().settings;
    copyToClipboard(s.rekeningNomor.replace(/\s+/g, ''), `Nomor rekening ${s.rekeningBank} (${s.rekeningNomor}) disalin!`);
  });

  // Nominal cepat pills
  const nomInput = container.querySelector('#dash-infak-nominal');
  container.querySelectorAll('[data-nominal]').forEach(pill => {
    pill.addEventListener('click', () => {
      selectedNominal = Number(pill.dataset.nominal);
      if (nomInput) nomInput.value = selectedNominal;
      container.querySelectorAll('[data-nominal]').forEach(p => p.classList.toggle('is-active', Number(p.dataset.nominal) === selectedNominal));
    });
  });

  nomInput?.addEventListener('input', () => {
    selectedNominal = Number(nomInput.value) || 0;
    container.querySelectorAll('[data-nominal]').forEach(p => p.classList.toggle('is-active', Number(p.dataset.nominal) === selectedNominal));
  });

  // Hamba Allah toggle
  const anonCb = container.querySelector('#dash-infak-anon');
  const namaInput = container.querySelector('#dash-infak-nama');
  anonCb?.addEventListener('change', () => {
    if (anonCb.checked) {
      namaInput.value = 'Hamba Allah';
      namaInput.readOnly = true;
    } else {
      namaInput.readOnly = false;
      if (namaInput.value === 'Hamba Allah') namaInput.value = '';
      namaInput.focus();
    }
  });
  if (anonCb?.checked && namaInput) namaInput.readOnly = true;

  // Simulasi upload bukti transfer
  const fileInput = container.querySelector('#dash-infak-file');
  const fileLabel = container.querySelector('#dash-infak-file-label');
  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) {
      uploadedFileMeta = { name: file.name, preview: '' };
      fileLabel.textContent = `Terlampir: ${file.name}`;
    } else {
      uploadedFileMeta = { name: '', preview: '' };
      fileLabel.textContent = 'Pilih file gambar/PDF (opsional)';
    }
  });

  // Submit konfirmasi infak
  container.querySelector('#dash-infak-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    const nama = (namaInput.value || 'Hamba Allah').trim();
    const kategori = container.querySelector('#dash-infak-kategori').value;
    const nominal = Number(nomInput.value) || 0;
    if (nominal < 1000) {
      showToast('Nominal minimal Rp1.000', 'error');
      return;
    }

    const entry = {
      id: `INF-${todayISO().replaceAll('-', '')}-${String(state.infakKonfirmasi.length + 1).padStart(2, '0')}`,
      tanggal: todayISO(),
      nama,
      kategori,
      nominal,
      metode: 'QRIS / Transfer',
      buktiNama: uploadedFileMeta.name || 'bukti-simulasi.jpg',
      status: 'Menunggu Verifikasi',
      catatan: 'Konfirmasi via widget beranda'
    };

    state.infakKonfirmasi.unshift(entry);
    lastConfirmation = entry;
    uploadedFileMeta = { name: '', preview: '' };
    saveState(false);

    const statusWrap = container.querySelector('#dash-infak-status');
    if (statusWrap) {
      statusWrap.innerHTML = renderConfirmationStatusCard(entry);
      bindVerifyButton(container, entry);
    }
    showToast('Konfirmasi infak dikirim (Menunggu Verifikasi).');
  });

  if (lastConfirmation) {
    bindVerifyButton(container, lastConfirmation);
  }
}

function bindVerifyButton(container, entry) {
  container.querySelector('#dash-confirm-verify-btn')?.addEventListener('click', () => {
    const state = getState();
    const target = state.infakKonfirmasi.find(i => i.id === entry.id);
    if (!target || target.status === 'Terkonfirmasi') return;

    target.status = 'Terkonfirmasi';
    state.kas.transaksi.unshift({
      id: Date.now(),
      tanggal: target.tanggal,
      jenis: 'Pemasukan',
      pos: target.kategori,
      keterangan: `Infak QRIS (${target.id}) — ${target.nama}`,
      nominal: target.nominal
    });
    touchKasUpdated();
    lastConfirmation = target;
    saveState(true);
    showToast(`Alhamdulillah! Infak ${formatRupiah(target.nominal)} Terkonfirmasi & masuk ke Kas.`);
  });
}

function setHeroSlide(idx) {
  activeSlideIdx = idx;
  const stage = document.getElementById('hero-stage');
  if (!stage) return;
  const slides = MASJID_CONFIG.heroBackgrounds;
  stage.querySelectorAll('.hero-slide').forEach((el, i) => el.classList.toggle('is-active', i === idx));
  stage.querySelectorAll('.hero-dot').forEach((el, i) => el.classList.toggle('is-active', i === idx));
  const cap = document.getElementById('hero-caption');
  const active = slides[idx];
  if (cap && active) {
    cap.innerHTML = `<strong>${escapeHtml(active.title)}</strong> &bull; ${escapeHtml(active.location)} — ${escapeHtml(active.subtitle)}`;
  }
}

function startHeroRotation() {
  if (heroTimer) clearInterval(heroTimer);
  heroTimer = setInterval(() => {
    if (isHeroPaused) return;
    if (!document.getElementById('hero-stage')) return;
    setHeroSlide((activeSlideIdx + 1) % MASJID_CONFIG.heroBackgrounds.length);
  }, 7500);
}

/**
 * Update jam 3D, tanggal & hitung mundur sholat TANPA rebuild DOM (anti-flicker!)
 */
let lastNextPrayerKey = null;
export function updateDashboardClockAndPrayer(forceGridRefresh = false) {
  const schedule = getPrayerSchedule();
  const { now, next, countdownStr } = computePrayerCountdown(schedule.times);

  const hm = document.getElementById('hero-clock-hm');
  const sec = document.getElementById('hero-clock-sec');
  const masehi = document.getElementById('hero-date-masehi');
  const hijri = document.getElementById('hero-date-hijri');
  const nextName = document.getElementById('hero-next-prayer');
  const nextCount = document.getElementById('hero-next-countdown');

  if (hm) hm.textContent = `${now.hourStr}:${now.minuteStr}`;
  if (sec) sec.textContent = `:${now.secondStr}`;
  if (masehi) masehi.textContent = getMasehiDateString(now.dateObj);
  if (hijri) hijri.textContent = getHijriDateString(now.dateObj);
  if (nextName && next) nextName.textContent = `${next.label} (${next.time})`;
  if (nextCount) nextCount.textContent = countdownStr;

  const grid = document.getElementById('dashboard-prayer-grid');
  if (grid && (forceGridRefresh || lastNextPrayerKey !== next?.key)) {
    lastNextPrayerKey = next?.key || null;
    grid.innerHTML = renderPrayerCells(schedule.times, next?.key);
    const label = document.getElementById('prayer-source-label');
    if (label) label.textContent = schedule.sourceLabel;
    const badge = document.getElementById('prayer-source-badge');
    if (badge) {
      badge.className = `badge ${schedule.source.startsWith('live') ? 'badge-emerald' : schedule.source === 'cache' ? 'badge-info' : 'badge-gold'}`;
      badge.innerHTML = `${icon(schedule.source === 'fallback' ? 'wifiOff' : 'wifi', 'xs')} ${schedule.source.startsWith('live') ? 'Live Kemenag' : schedule.source === 'cache' ? 'Cache Tersimpan' : 'Offline Fallback'}`;
    }
  }
}
