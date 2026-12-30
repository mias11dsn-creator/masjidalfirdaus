/**
 * Entry Point Utama — Aplikasi Web DKM MASJID AL FIRDAUS
 * Mengatur navigasi SPA ringan, tema Dark/Light, Mode Admin/Publik,
 * Jam real-time WIB, Sinkronisasi API Kemenag RI, dan Mode Layar TV Masjid.
 */

import { MASJID_CONFIG } from '../config/masjid.config.js';
import { icon, renderLogoEmblemSVG } from './icons.js';
import {
  getState,
  subscribe,
  resetState,
  getStoredTheme,
  setStoredTheme,
  calculateKasSummary
} from './store.js';
import {
  PRAYER_META,
  loadPrayerSchedule,
  getPrayerSchedule,
  computePrayerCountdown,
  onPrayerScheduleUpdate
} from './prayer.js';
import {
  escapeHtml,
  formatRupiah,
  formatTanggalIndo,
  getMasehiDateString,
  getHijriDateString,
  buildWhatsAppUrl,
  showToast,
  openConfirmModal,
  closeModal
} from './utils.js';

import { renderDashboard, updateDashboardClockAndPrayer, getHeroSlideInfo } from './modules/dashboard.js';
import { renderJadwal } from './modules/jadwal.js';
import { renderKas } from './modules/kas.js';
import { renderZakatQurban } from './modules/zakat-qurban.js';
import { renderPengurus } from './modules/pengurus.js';
import { renderGaleri, stepLightbox } from './modules/galeri.js';
import { renderKopSurat } from './modules/kop-surat.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Beranda', title: 'Beranda Takmir', iconName: 'home', render: renderDashboard },
  { id: 'jadwal', label: 'Jadwal & Imam', title: 'Jadwal Kajian & Imam Harian', iconName: 'calendar', render: renderJadwal },
  { id: 'kas', label: 'Kas & Infak', title: 'Keuangan Kas & Infak QRIS', iconName: 'wallet', render: renderKas },
  { id: 'zakat-qurban', label: 'Zakat & Qurban', title: 'Zakat Fitrah & Qurban', iconName: 'gift', render: renderZakatQurban },
  { id: 'pengurus', label: 'Pengurus', title: 'Susunan Pengurus DKM', iconName: 'users', render: renderPengurus },
  { id: 'galeri', label: 'Galeri', title: 'Galeri Kegiatan Masjid', iconName: 'image', render: renderGaleri },
  { id: 'kop-surat', label: 'Kop Surat', title: 'Template Kop Surat Resmi (A4)', iconName: 'fileText', render: renderKopSurat }
];

let currentView = 'dashboard';
let tvBgIdx = 0;
let tvBgTimer = null;
let lastTvNextKey = null;

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  setStoredTheme(theme);
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.innerHTML = `${icon(theme === 'dark' ? 'sun' : 'moon', 'sm')}<span class="btn-label-desktop">${theme === 'dark' ? 'Terang' : 'Gelap'}</span>`;
  }
}

function hydrateShell() {
  const s = getState().settings;
  const customLogo = MASJID_CONFIG.branding.customLogoUrl;
  const logoHtml = customLogo
    const logoHtml = customLogo
  ? `<img class="brand-emblem" src="${escapeHtml(customLogo)}" alt="Logo ${escapeHtml(s.namaResmi)}" style="background:#ffffff;padding:4px;border-radius:11px;object-fit:contain;box-shadow:0 4px 12px rgba(0,0,0,0.24);">`
  : renderLogoEmblemSVG();
  // Sidebar Brand
  document.getElementById('sidebar-brand-lockup').innerHTML = `
    ${logoHtml}
    <div class="brand-text">
      <div class="brand-title">${escapeHtml(s.namaResmi)}</div>
      <div class="brand-sub">Cibarusah &bull; Bekasi</div>
    </div>
  `;
  document.getElementById('sidebar-close-btn').innerHTML = icon('x', 'sm');
  document.getElementById('menu-toggle-btn').innerHTML = icon('menu');

  // Navigation items
  NAV_ITEMS.forEach(item => {
    const btn = document.querySelector(`[data-nav="${item.id}"]`);
    if (btn) btn.innerHTML = `${icon(item.iconName, 'sm')}<span>${escapeHtml(item.label)}</span>`;
  });

  // Buttons & WA links
  const waHref = buildWhatsAppUrl(`Assalamu'alaikum Wr. Wb. Pengurus ${s.namaResmi}, saya ingin menghubungi sekretariat.`);
  const sbWa = document.getElementById('sidebar-wa-link');
  sbWa.href = waHref;
  sbWa.innerHTML = `${icon('whatsapp', 'xs')} WA ${escapeHtml(s.whatsappDisplay)}`;

  const tbWa = document.getElementById('topbar-wa-link');
  tbWa.href = waHref;
  tbWa.innerHTML = `${icon('whatsapp', 'sm')}<span class="btn-label-desktop">${escapeHtml(s.whatsappDisplay)}</span>`;

  const ftWa = document.getElementById('footer-wa-link');
  ftWa.href = waHref;
  ftWa.textContent = `WA: ${s.whatsappDisplay}`;

  document.getElementById('sidebar-tv-btn').innerHTML = `${icon('tv', 'sm')}<span>Mode Layar TV Masjid</span>`;
  document.getElementById('topbar-tv-btn').innerHTML = `${icon('tv', 'sm')}<span class="btn-label-desktop">Layar TV</span>`;
  document.getElementById('tv-close-btn').innerHTML = `${icon('x', 'xs')} Keluar TV`;
  document.getElementById('tv-logo-slot').innerHTML = logoHtml;
  document.getElementById('tv-masjid-name').textContent = s.namaResmi;
  document.getElementById('tv-masjid-address').textContent = s.alamatLengkap;
  document.getElementById('tv-marquee-track').textContent = s.runningText;

  // Apply stored theme
  applyTheme(getStoredTheme());
}

export function navigateTo(viewId) {
  const meta = NAV_ITEMS.find(n => n.id === viewId) || NAV_ITEMS[0];
  currentView = meta.id;

  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('is-active'));
  const target = document.getElementById(`view-${meta.id}`);
  if (target) {
    target.classList.add('is-active');
    meta.render(target, { navigateTo });
  }

  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.nav === meta.id);
  });

  document.getElementById('topbar-title').textContent = meta.title;
  toggleMobileSidebar(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileSidebar(show) {
  document.getElementById('sidebar')?.classList.toggle('is-open', show);
  document.getElementById('mobile-overlay')?.classList.toggle('is-open', show);
}

function setRole(role) {
  document.body.setAttribute('data-role', role);
  document.getElementById('role-admin-btn')?.classList.toggle('is-active', role === 'admin');
  document.getElementById('role-public-btn')?.classList.toggle('is-active', role === 'public');
  showToast(
    role === 'admin'
      ? 'Mode Admin Takmir aktif — formulir kelola data tersedia.'
      : 'Mode Publik Jamaah aktif — tampilan hanya baca.',
    'info'
  );
}

function renderTvOverlayData() {
  const state = getState();
  const sum = calculateKasSummary();
  const nearest = [...state.petugasJumat].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal))[0];

  document.getElementById('tv-saldo-total').textContent = formatRupiah(sum.totalSaldo);
  document.getElementById('tv-saldo-breakdown').innerHTML = `
    <div class="flex-between"><span>Operasional</span><strong>${formatRupiah(sum.posStats.Operasional.saldo)}</strong></div>
    <div class="flex-between"><span>Pembangunan</span><strong>${formatRupiah(sum.posStats.Pembangunan.saldo)}</strong></div>
    <div class="flex-between"><span>Anak Yatim</span><strong>${formatRupiah(sum.posStats['Anak Yatim'].saldo)}</strong></div>
  `;

  document.getElementById('tv-petugas-jumat').innerHTML = nearest
    ? `
      <div style="color:var(--gold-300);font-weight:800;">Jumat, ${formatTanggalIndo(nearest.tanggal, { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <div style="font-style:italic;margin:4px 0 10px;opacity:0.9;">"${escapeHtml(nearest.tema)}"</div>
      <div>Khatib: <strong>${escapeHtml(nearest.khatib)}</strong></div>
      <div>Imam: <strong>${escapeHtml(nearest.imam)}</strong></div>
      <div>Muadzin: <strong>${escapeHtml(nearest.muadzin)}</strong></div>
      <div>Bilal: <strong>${escapeHtml(nearest.bilal || '-')}</strong></div>
    `
    : 'Belum ada jadwal petugas Jumat.';
}

function updateTvBg(idx) {
  tvBgIdx = idx;
  const slide = MASJID_CONFIG.heroBackgrounds[idx];
  const bg = document.getElementById('tv-bg-layer');
  const cap = document.getElementById('tv-bg-caption');
  if (bg && slide) bg.style.backgroundImage = `url('${slide.image}')`;
  if (cap && slide) cap.textContent = `${slide.title} • ${slide.location}`;
}

function openTvMode() {
  renderTvOverlayData();
  updateTvBg(MASJID_CONFIG.heroBackgrounds.indexOf(getHeroSlideInfo()) >= 0 ? MASJID_CONFIG.heroBackgrounds.indexOf(getHeroSlideInfo()) : 0);
  const el = document.getElementById('tv-overlay');
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
  tickClock(true);
  if (tvBgTimer) clearInterval(tvBgTimer);
  tvBgTimer = setInterval(() => {
    updateTvBg((tvBgIdx + 1) % MASJID_CONFIG.heroBackgrounds.length);
  }, 10000);
}

function closeTvMode() {
  const el = document.getElementById('tv-overlay');
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (tvBgTimer) clearInterval(tvBgTimer);
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

function tickClock(forceTvGrid = false) {
  const schedule = getPrayerSchedule();
  const { now, next, countdownStr } = computePrayerCountdown(schedule.times);

  const headerClock = document.getElementById('header-clock');
  const headerSub = document.getElementById('topbar-subtitle');
  if (headerClock) headerClock.textContent = now.timeStr;
  if (headerSub) headerSub.textContent = `${getMasehiDateString(now.dateObj)} • ${getHijriDateString(now.dateObj)}`;

  if (currentView === 'dashboard') {
    updateDashboardClockAndPrayer(forceTvGrid);
  }

  // TV mode clock & prayer strip
  const tvOpen = document.getElementById('tv-overlay')?.classList.contains('is-open');
  if (tvOpen) {
    document.getElementById('tv-clock-big').textContent = now.timeStr;
    document.getElementById('tv-date-masehi').textContent = getMasehiDateString(now.dateObj);
    document.getElementById('tv-date-hijri').textContent = getHijriDateString(now.dateObj);
    document.getElementById('tv-next-prayer').textContent = next ? `${next.label} (${next.time})` : '--';
    document.getElementById('tv-countdown').textContent = countdownStr;

    if (forceTvGrid || lastTvNextKey !== next?.key) {
      lastTvNextKey = next?.key || null;
      document.getElementById('tv-prayer-row').innerHTML = PRAYER_META.map(p => `
        <div class="tv-prayer-box ${p.key === next?.key ? 'is-next' : ''}">
          <small>${p.label}</small>
          <strong>${escapeHtml(schedule.times[p.key] || '--:--')}</strong>
        </div>
      `).join('');
    }
  }
}

function bindGlobalEvents() {
  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
  });

  document.getElementById('menu-toggle-btn')?.addEventListener('click', () => toggleMobileSidebar(true));
  document.getElementById('sidebar-close-btn')?.addEventListener('click', () => toggleMobileSidebar(false));
  document.getElementById('mobile-overlay')?.addEventListener('click', () => toggleMobileSidebar(false));

  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  document.querySelectorAll('[data-role-set]').forEach(btn => {
    btn.addEventListener('click', () => setRole(btn.dataset.roleSet));
  });

  document.getElementById('sidebar-tv-btn')?.addEventListener('click', openTvMode);
  document.getElementById('topbar-tv-btn')?.addEventListener('click', openTvMode);
  document.getElementById('tv-close-btn')?.addEventListener('click', closeTvMode);

  document.getElementById('footer-reset-btn')?.addEventListener('click', () => {
    openConfirmModal({
      title: 'Reset Data ke Awal?',
      description: 'Seluruh perubahan di localStorage (kas, infak, zakat, qurban, jadwal, draft surat) akan dikembalikan ke data awal konfigurasi.',
      confirmLabel: 'Ya, Reset Data',
      onConfirm: () => {
        resetState();
        showToast('Seluruh data berhasil dikembalikan ke konfigurasi awal.');
      }
    });
  });

  // Tutup modal via tombol & klik backdrop
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal.id);
    });
  });

  // Keyboard shortcuts: Escape tutup modal/TV, panah navigasi lightbox
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal.is-open').forEach(m => closeModal(m.id));
      if (document.getElementById('tv-overlay')?.classList.contains('is-open')) closeTvMode();
    }
    if (document.getElementById('modal-lightbox')?.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });
}

// Subscribe ke perubahan state & jadwal sholat
subscribe(() => {
  const meta = NAV_ITEMS.find(n => n.id === currentView);
  const el = document.getElementById(`view-${currentView}`);
  if (meta && el) meta.render(el, { navigateTo });
  renderTvOverlayData();
});

onPrayerScheduleUpdate(() => {
  tickClock(true);
});

// Bootstrapping
window.addEventListener('DOMContentLoaded', () => {
  hydrateShell();
  bindGlobalEvents();
  navigateTo('dashboard');
  tickClock(true);
  setInterval(() => tickClock(false), 1000);
  // Muat jadwal sholat Kemenag RI secara asynchronous (cache → API → fallback offline)
  loadPrayerSchedule(false);
});
