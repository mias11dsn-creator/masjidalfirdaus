/**
 * Modul Murottal & Radio Haramain 24 Jam (Gratis / Free Worldwide Streams)
 * ------------------------------------------------------------------------
 * - 1 global Audio instance agar lantunan tidak terputus saat berpindah menu.
 * - Smart Auto-Nyala: mencoba putar otomatis; jika diblokir kebijakan browser,
 *   otomatis menyala pada sentuhan/klik pertama pengguna (dapat dimatikan).
 * - Dilengkapi direktori terkurasi (Haramain Makkah, Madinah, Qari Dunia,
 *   Dzikir & Tematik, Radio Nasional) + muat 178+ stasiun dari API gratis MP3Quran.
 */

import { MASJID_CONFIG } from '../../config/masjid.config.js';
import { icon } from '../icons.js';
import { escapeHtml, showToast } from '../utils.js';

const PREF_KEY = 'dkm_af_murottal_pref_v1';

const CATEGORIES = [
  'Semua',
  'Makkah (Haram)',
  'Madinah (Nabawi)',
  'Qari Dunia',
  'Dzikir & Tematik',
  'Radio Nasional',
  'Direktori Dunia'
];

let audio = null;
let allChannels = [...(MASJID_CONFIG.murottal?.channels || [])];
let worldDirectoryLoaded = false;
let activeCategory = 'Semua';
let searchQuery = '';
let manualPaused = false;
let firstTapBound = false;

let prefs = loadPrefs();
let status = 'idle'; // 'idle' | 'loading' | 'playing' | 'paused' | 'blocked' | 'error'
let currentChannelId = prefs.channelId || MASJID_CONFIG.murottal?.defaultChannelId || allChannels[0]?.id;
const listeners = new Set();

function loadPrefs() {
  const defaults = {
    autoPlay: MASJID_CONFIG.murottal?.autoPlayDefault ?? true,
    volume: MASJID_CONFIG.murottal?.defaultVolume ?? 0.8,
    muted: false,
    channelId: MASJID_CONFIG.murottal?.defaultChannelId || 'haram-sudais'
  };
  try {
    const raw = localStorage.getItem(PREF_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

function savePrefs() {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify({ ...prefs, channelId: currentChannelId }));
  } catch {
    // ignore
  }
}

export function getActiveChannel() {
  return allChannels.find(c => c.id === currentChannelId) || allChannels[0];
}

export function getMurottalState() {
  return {
    status,
    playing: status === 'playing',
    autoPlay: prefs.autoPlay,
    volume: prefs.volume,
    muted: prefs.muted,
    channel: getActiveChannel(),
    totalChannels: allChannels.length,
    worldDirectoryLoaded
  };
}

export function onMurottalChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function notify() {
  const snap = getMurottalState();
  updateMiniPlayerBar(snap);
  updateMurottalPageDynamic(snap);
  listeners.forEach(cb => cb(snap));
}

function ensureAudio() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = 'none';
  audio.crossOrigin = 'anonymous';
  audio.volume = prefs.muted ? 0 : prefs.volume;

  audio.addEventListener('playing', () => {
    status = 'playing';
    notify();
  });
  audio.addEventListener('waiting', () => {
    if (!manualPaused) {
      status = 'loading';
      notify();
    }
  });
  audio.addEventListener('pause', () => {
    if (manualPaused) {
      status = 'paused';
      notify();
    }
  });
  audio.addEventListener('error', () => {
    const ch = getActiveChannel();
    // Jika stream HTTP redirect (mis. RadioJar) gagal di HTTPS Netlify, otomatis fallback ke Haramain
    if (ch && ch.url.includes('radiojar.com')) {
      showToast(`${ch.nama} diblokir browser HTTPS. Beralih otomatis ke Masjidil Haram (As-Sudais).`, 'info');
      selectChannel('haram-sudais', true);
      return;
    }
    status = 'error';
    notify();
    showToast(`Gagal memutar ${ch?.nama || 'siaran'}. Coba pilih chanel lain.`, 'error');
  });

  return audio;
}

export async function playChannel(channelId = currentChannelId, fromUserGesture = false) {
  const target = allChannels.find(c => c.id === channelId) || allChannels[0];
  if (!target) return;

  currentChannelId = target.id;
  savePrefs();
  manualPaused = false;

  const el = ensureAudio();
  if (el.src !== target.url) {
    el.src = target.url;
  }
  el.volume = prefs.muted ? 0 : prefs.volume;
  status = 'loading';
  notify();

  try {
    await el.play();
    status = 'playing';
    notify();
  } catch (err) {
    if (err?.name === 'NotAllowedError') {
      status = 'blocked';
      notify();
      if (!fromUserGesture) {
        armFirstInteractionAutoPlay();
      }
    } else {
      status = 'error';
      notify();
    }
  }
}

export function selectChannel(channelId, autoStart = true) {
  currentChannelId = channelId;
  savePrefs();
  if (autoStart) {
    playChannel(channelId, true);
  } else {
    notify();
  }
}

export function pauseMurottal() {
  manualPaused = true;
  if (audio) {
    audio.pause();
  }
  status = 'paused';
  notify();
}

export function toggleMurottalPlay() {
  if (status === 'playing' || status === 'loading') {
    pauseMurottal();
  } else {
    playChannel(currentChannelId, true);
  }
}

export function stepChannel(dir = 1) {
  if (!allChannels.length) return;
  const idx = allChannels.findIndex(c => c.id === currentChannelId);
  const nextIdx = (idx + dir + allChannels.length) % allChannels.length;
  playChannel(allChannels[nextIdx].id, true);
}

export function setMurottalVolume(val) {
  prefs.volume = Math.max(0, Math.min(1, Number(val)));
  prefs.muted = prefs.volume === 0;
  if (audio) audio.volume = prefs.muted ? 0 : prefs.volume;
  savePrefs();
  notify();
}

export function toggleMurottalMute() {
  prefs.muted = !prefs.muted;
  if (audio) audio.volume = prefs.muted ? 0 : prefs.volume;
  savePrefs();
  notify();
}

export function setAutoPlayPref(enabled) {
  prefs.autoPlay = Boolean(enabled);
  savePrefs();
  notify();
  showToast(
    prefs.autoPlay
      ? 'Auto-Nyala aktif — murottal akan otomatis menyala saat website dibuka/disentuh.'
      : 'Auto-Nyala dimatikan — murottal hanya menyala saat tombol Putar diklik.',
    'info'
  );
}

function armFirstInteractionAutoPlay() {
  if (firstTapBound) return;
  firstTapBound = true;
  const handler = (e) => {
    // Jangan ganggu jika user langsung klik tombol jeda/kontrol player sendiri
    if (e.target?.closest?.('[data-murottal-skip-auto]')) {
      cleanup();
      return;
    }
    if (!prefs.autoPlay || manualPaused || status === 'playing') {
      cleanup();
      return;
    }
    playChannel(currentChannelId, true);
    cleanup();
  };
  const cleanup = () => {
    firstTapBound = false;
    window.removeEventListener('pointerdown', handler, true);
    window.removeEventListener('keydown', handler, true);
  };
  window.addEventListener('pointerdown', handler, { once: false, capture: true, passive: true });
  window.addEventListener('keydown', handler, { once: false, capture: true, passive: true });
}

/**
 * Inisialisasi global saat aplikasi dibuka (dipanggil sekali dari app.js)
 */
export function initMurottalEngine({ navigateTo }) {
  bindMiniPlayerEvents(navigateTo);
  notify();

  if (prefs.autoPlay) {
    // Coba auto-play; bila diblokir browser, otomatis nyala di sentuhan pertama
    playChannel(currentChannelId, false);
  }
}

function getStatusText(st) {
  switch (st) {
    case 'playing': return 'LIVE 24 JAM • Sedang Diputar';
    case 'loading': return 'Menghubungkan siaran...';
    case 'blocked': return 'Sentuh layar untuk Auto-Nyala Murottal';
    case 'paused': return 'Dijeda — Klik Putar untuk melanjutkan';
    case 'error': return 'Koneksi terputus — Coba chanel lain';
    default: return 'Siap Diputar • Gratis 24 Jam';
  }
}

function bindMiniPlayerEvents(navigateTo) {
  document.getElementById('mp-play-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMurottalPlay();
  });
  document.getElementById('mp-prev-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepChannel(-1);
  });
  document.getElementById('mp-next-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    stepChannel(1);
  });
  document.getElementById('mp-mute-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMurottalMute();
  });
  document.getElementById('mp-open-page-btn')?.addEventListener('click', () => {
    navigateTo('murottal');
  });
  document.getElementById('mp-info-area')?.addEventListener('click', () => {
    navigateTo('murottal');
  });
}

function updateMiniPlayerBar(snap) {
  const bar = document.getElementById('murottal-mini-bar');
  if (!bar) return;
  const ch = snap.channel;
  bar.classList.toggle('is-playing', snap.playing);
  bar.classList.toggle('is-waiting', snap.status === 'blocked');

  const nameEl = document.getElementById('mp-channel-name');
  const subEl = document.getElementById('mp-channel-status');
  const playBtn = document.getElementById('mp-play-btn');
  const prevBtn = document.getElementById('mp-prev-btn');
  const nextBtn = document.getElementById('mp-next-btn');
  const muteBtn = document.getElementById('mp-mute-btn');
  const openBtn = document.getElementById('mp-open-page-btn');

  if (nameEl) nameEl.textContent = ch?.nama || 'Murottal Haramain 24 Jam';
  if (subEl) subEl.textContent = `${ch?.kategori || 'Haramain'} • ${getStatusText(snap.status)}`;
  if (playBtn) {
    playBtn.innerHTML = icon(snap.playing || snap.status === 'loading' ? 'pause' : 'play', 'sm');
    playBtn.setAttribute('aria-label', snap.playing ? 'Jeda Murottal' : 'Putar Murottal');
  }
  if (prevBtn) prevBtn.innerHTML = icon('chevronLeft', 'sm');
  if (nextBtn) nextBtn.innerHTML = icon('chevronRight', 'sm');
  if (muteBtn) muteBtn.innerHTML = icon(snap.muted || snap.volume === 0 ? 'volumeX' : 'volume2', 'sm');
  if (openBtn) openBtn.innerHTML = `${icon('radio', 'xs')}<span class="btn-label-desktop">Chanel</span>`;
}

function updateMurottalPageDynamic(snap) {
  const banner = document.getElementById('mr-hero-player');
  if (!banner) return;
  const ch = snap.channel;
  banner.classList.toggle('is-playing', snap.playing);

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText('mr-now-title', ch?.nama || '-');
  setText('mr-now-desc', ch?.desc || '');
  setText('mr-now-meta', `${ch?.kategori || ''} • ${ch?.negara || ''} • ${ch?.bitrate || '128 kbps'}`);
  setText('mr-now-status', getStatusText(snap.status));

  const playBtn = document.getElementById('mr-play-btn');
  if (playBtn) {
    playBtn.innerHTML = `${icon(snap.playing || snap.status === 'loading' ? 'pause' : 'play', 'sm')} ${snap.playing ? 'Jeda' : snap.status === 'loading' ? 'Memuat...' : 'Putar Live'}`;
  }
  const muteBtn = document.getElementById('mr-mute-btn');
  if (muteBtn) {
    muteBtn.innerHTML = icon(snap.muted || snap.volume === 0 ? 'volumeX' : 'volume2', 'sm');
  }
  document.querySelectorAll('[data-mr-play-id]').forEach(card => {
    const isAct = card.dataset.mrPlayId === ch?.id;
    card.classList.toggle('is-active', isAct);
    const badge = card.querySelector('.mr-card-action');
    if (badge) {
      badge.innerHTML = isAct && snap.playing
        ? `${icon('pause', 'xs')} Diputar`
        : `${icon('play', 'xs')} Putar`;
    }
  });
}

async function fetchWorldDirectory() {
  const apiUrl = MASJID_CONFIG.murottal?.directoryApiUrl;
  if (!apiUrl) return;
  if (worldDirectoryLoaded) {
    showToast('Direktori lengkap 178+ stasiun dunia sudah dimuat.', 'info');
    return;
  }
  try {
    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const radios = Array.isArray(data?.radios) ? data.radios : [];
    const existingUrls = new Set(allChannels.map(c => c.url));
    let added = 0;
    for (const r of radios) {
      if (!r?.url || !String(r.url).startsWith('https://')) continue;
      if (existingUrls.has(r.url)) continue;
      existingUrls.add(r.url);
      allChannels.push({
        id: `mp3q-${r.id}`,
        nama: String(r.name || 'Quran Radio').trim(),
        kategori: 'Direktori Dunia',
        negara: 'Global (MP3Quran)',
        desc: 'Siaran langsung Al-Qur\'an gratis 24 Jam dari API resmi MP3Quran.net',
        url: r.url,
        bitrate: 'MP3 Live'
      });
      added++;
    }
    worldDirectoryLoaded = true;
    activeCategory = 'Direktori Dunia';
    showToast(`Berhasil memuat ${added} stasiun tambahan (Total ${allChannels.length} chanel dunia)!`);
  } catch {
    showToast('Gagal memuat direktori API MP3Quran. Chanel terkurasi tetap aktif.', 'error');
  }
}

export function renderMurottal(container) {
  const snap = getMurottalState();
  const ch = snap.channel;
  const q = searchQuery.trim().toLowerCase();
  const filtered = allChannels
    .filter(c => activeCategory === 'Semua' || c.kategori === activeCategory)
    .filter(c => !q || `${c.nama} ${c.kategori} ${c.negara} ${c.desc}`.toLowerCase().includes(q));

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <h2>Murottal &amp; Radio Haramain 24 Jam</h2>
        <p>Kumpulan link murottal gratis (bebas iklan) dari Masjidil Haram, Masjid Nabawi, dan qari terbaik seluruh dunia</p>
      </div>
      <div class="flex-gap">
        <button type="button" id="mr-load-world-btn" class="btn btn-gold btn-sm">
          ${icon('globe', 'xs')} ${worldDirectoryLoaded ? `Direktori Lengkap (${allChannels.length})` : 'Muat 178+ Radio Dunia'}
        </button>
      </div>
    </div>

    <!-- Now Playing Banner -->
    <div id="mr-hero-player" class="murottal-hero ${snap.playing ? 'is-playing' : ''}">
      <div class="murottal-hero-left">
        <div class="murottal-live-pill">
          <span class="eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
          <span id="mr-now-status">${escapeHtml(getStatusText(snap.status))}</span>
        </div>
        <h3 id="mr-now-title" class="murottal-hero-title">${escapeHtml(ch?.nama || '-')}</h3>
        <p id="mr-now-desc" class="murottal-hero-desc">${escapeHtml(ch?.desc || '')}</p>
        <div id="mr-now-meta" class="murottal-hero-meta">${escapeHtml(ch?.kategori || '')} &bull; ${escapeHtml(ch?.negara || '')} &bull; ${escapeHtml(ch?.bitrate || '128 kbps')}</div>
      </div>

      <div class="murottal-hero-controls" data-murottal-skip-auto="1">
        <div class="flex-gap" style="justify-content:center;">
          <button type="button" id="mr-prev-btn" class="hero-ctrl-btn" aria-label="Chanel Sebelumnya">${icon('chevronLeft', 'sm')}</button>
          <button type="button" id="mr-play-btn" class="btn btn-gold" style="min-width:142px;">
            ${icon(snap.playing || snap.status === 'loading' ? 'pause' : 'play', 'sm')} ${snap.playing ? 'Jeda' : 'Putar Live'}
          </button>
          <button type="button" id="mr-next-btn" class="hero-ctrl-btn" aria-label="Chanel Berikutnya">${icon('chevronRight', 'sm')}</button>
        </div>

        <div class="murottal-vol-row">
          <button type="button" id="mr-mute-btn" class="hero-ctrl-btn" aria-label="Bisu / Aktifkan Suara">${icon(snap.muted ? 'volumeX' : 'volume2', 'sm')}</button>
          <input type="range" id="mr-volume-slider" min="0" max="1" step="0.05" value="${snap.muted ? 0 : snap.volume}" aria-label="Volume Murottal">
        </div>

        <label class="murottal-autoplay-toggle">
          <input type="checkbox" id="mr-autoplay-cb" ${snap.autoPlay ? 'checked' : ''}>
          <span>Auto-Nyala saat web dibuka / sentuh pertama</span>
        </label>
      </div>
    </div>

    <!-- Filter & Search -->
    <div class="card">
      <div class="flex-between mb-3" style="gap:12px;">
        <div class="filter-pills" role="tablist" aria-label="Kategori Murottal">
          ${CATEGORIES.map(cat => {
            const count = cat === 'Semua' ? allChannels.length : allChannels.filter(c => c.kategori === cat).length;
            if (cat === 'Direktori Dunia' && count === 0) return '';
            return `<button type="button" class="filter-pill ${activeCategory === cat ? 'is-active' : ''}" data-mr-cat="${escapeHtml(cat)}">${escapeHtml(cat)} (${count})</button>`;
          }).join('')}
        </div>
        <input type="text" id="mr-search-input" class="input" style="max-width:260px;" placeholder="Cari imam, negara, dzikir..." value="${escapeHtml(searchQuery)}">
      </div>

      <div class="murottal-grid">
        ${filtered.map(item => {
          const isAct = item.id === ch?.id;
          return `
            <article class="murottal-card ${isAct ? 'is-active' : ''}" data-mr-play-id="${escapeHtml(item.id)}" data-murottal-skip-auto="1" tabindex="0" role="button">
              <div class="flex-between mb-2">
                <span class="badge ${item.kategori.includes('Makkah') || item.kategori.includes('Madinah') ? 'badge-emerald' : item.kategori === 'Dzikir & Tematik' ? 'badge-gold' : 'badge-neutral'}">
                  ${escapeHtml(item.kategori)}
                </span>
                <span style="font-size:0.68rem;color:var(--text-muted);font-weight:700;">${escapeHtml(item.negara)}</span>
              </div>
              <h4 class="murottal-card-title">${escapeHtml(item.nama)}</h4>
              <p class="murottal-card-desc">${escapeHtml(item.desc)}</p>
              <div class="flex-between mt-3">
                <span class="font-mono" style="font-size:0.68rem;color:var(--text-muted);">${escapeHtml(item.bitrate || '128 kbps')} • Gratis</span>
                <span class="mr-card-action btn btn-sm ${isAct ? 'btn-gold' : 'btn-soft'}">
                  ${isAct && snap.playing ? `${icon('pause', 'xs')} Diputar` : `${icon('play', 'xs')} Putar`}
                </span>
              </div>
            </article>
          `;
        }).join('') || '<div class="empty-state" style="grid-column:1 / -1;">Chanel tidak ditemukan. Coba kata kunci lain atau klik "Muat 178+ Radio Dunia".</div>'}
      </div>
    </div>

    <div class="helper-note">
      <strong>Info Teknis Auto-Nyala &amp; Sumber Gratis:</strong>
      <br>• Browser modern (Chrome/Safari/HP) membatasi suara otomatis sebelum pengguna menyentuh halaman sekali — maka saat <em>Auto-Nyala</em> aktif, audio otomatis menyala pada klik/sentuhan pertama dan <strong>terus berjalan tanpa putus</strong> saat Anda membuka menu lain atau Mode Layar TV.
      <br>• Seluruh stream utama (<code>backup.qurango.net</code>) diverifikasi <strong>HTTPS/2 (128 kbps, bebas iklan, CORS *)</strong> dari direktori terbuka <code>mp3quran.net</code>, aman untuk website HTTPS di Netlify.
    </div>
  `;

  // Bind events
  container.querySelector('#mr-play-btn')?.addEventListener('click', toggleMurottalPlay);
  container.querySelector('#mr-prev-btn')?.addEventListener('click', () => stepChannel(-1));
  container.querySelector('#mr-next-btn')?.addEventListener('click', () => stepChannel(1));
  container.querySelector('#mr-mute-btn')?.addEventListener('click', toggleMurottalMute);
  container.querySelector('#mr-volume-slider')?.addEventListener('input', (e) => setMurottalVolume(e.target.value));
  container.querySelector('#mr-autoplay-cb')?.addEventListener('change', (e) => setAutoPlayPref(e.target.checked));

  container.querySelector('#mr-load-world-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.innerHTML = `${icon('refresh', 'xs')} Memuat...`;
    await fetchWorldDirectory();
    renderMurottal(container);
  });

  container.querySelectorAll('[data-mr-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.mrCat;
      renderMurottal(container);
    });
  });

  container.querySelector('#mr-search-input')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderMurottal(container);
    const inp = container.querySelector('#mr-search-input');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
  });

  container.querySelectorAll('[data-mr-play-id]').forEach(card => {
    const act = () => {
      const id = card.dataset.mrPlayId;
      if (id === currentChannelId) {
        toggleMurottalPlay();
      } else {
        playChannel(id, true);
      }
    };
    card.addEventListener('click', act);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        act();
      }
    });
  });
}
