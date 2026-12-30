/**
 * Modul Galeri Kegiatan Masjid Al Firdaus
 * Grid responsif, filter kategori, dan modal Lightbox dengan navigasi keyboard.
 */

import { icon } from '../icons.js';
import { getState, saveState } from '../store.js';
import { escapeHtml, formatTanggalIndo, openModal, showToast, todayISO } from '../utils.js';

const CATEGORIES = ['Semua', 'Kajian', 'Sholat Ied', 'Qurban', 'Kerja Bakti', 'Sosial/Santunan'];
let activeCategory = 'Semua';
let currentLightboxIdx = 0;
let currentFiltered = [];

export function renderGaleri(container) {
  const state = getState();
  currentFiltered = state.galeri.filter(g => activeCategory === 'Semua' || g.kategori === activeCategory);

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <h2>Galeri Kegiatan Masjid Al Firdaus</h2>
        <p>Dokumentasi syiar, ibadah berjamaah, qurban, kerja bakti, dan kegiatan sosial warga</p>
      </div>
      <div class="filter-pills" role="tablist" aria-label="Filter Kategori Galeri">
        ${CATEGORIES.map(cat => `
          <button type="button" class="filter-pill ${activeCategory === cat ? 'is-active' : ''}" data-gl-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
        `).join('')}
      </div>
    </div>

    <div class="gallery-grid">
      ${currentFiltered.map((item, idx) => `
        <article class="gallery-card" data-gl-open="${idx}" tabindex="0" role="button" aria-label="Lihat ${escapeHtml(item.judul)}">
          <div class="gallery-thumb">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.judul)}">
            <span class="gallery-cat-badge">${escapeHtml(item.kategori)}</span>
          </div>
          <div class="gallery-body">
            <h4>${escapeHtml(item.judul)}</h4>
            <div class="gallery-date">${formatTanggalIndo(item.tanggal, { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            <p>${escapeHtml(item.deskripsi)}</p>
          </div>
        </article>
      `).join('') || '<div class="card empty-state" style="grid-column:1 / -1;">Belum ada foto untuk kategori ini.</div>'}
    </div>

    <!-- Panduan & Tambah Dokumentasi Baru (Admin) -->
    <div class="card admin-only">
      <div class="card-header">
        <div>
          <h3 class="card-title">${icon('image')} Tambah Foto Kegiatan (URL / Path Lokal)</h3>
          <p class="card-desc">Ganti foto asli dengan meletakkan gambar di <code>assets/images/</code> lalu input path-nya di bawah atau di <code>config/masjid.config.js</code>.</p>
        </div>
      </div>
      <form id="gl-add-form" class="form-grid cols-4">
        <div class="field span-2">
          <label for="gl-judul">Judul Kegiatan</label>
          <input type="text" id="gl-judul" class="input" placeholder="Misal: Kajian Akbar Ramadhan" required>
        </div>
        <div class="field">
          <label for="gl-kat">Kategori</label>
          <select id="gl-kat" class="select">
            ${CATEGORIES.filter(c => c !== 'Semua').map(c => `<option>${escapeHtml(c)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="gl-tgl">Tanggal Pelaksanaan</label>
          <input type="date" id="gl-tgl" class="input" value="${todayISO()}" required>
        </div>
        <div class="field span-2">
          <label for="gl-img">Path / URL Gambar</label>
          <input type="text" id="gl-img" class="input" placeholder="assets/images/nama-foto.jpg" required>
        </div>
        <div class="field span-2">
          <label for="gl-desc">Keterangan Singkat</label>
          <input type="text" id="gl-desc" class="input" placeholder="Deskripsi singkat kegiatan..." required>
        </div>
        <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;">
          <button type="submit" class="btn btn-primary btn-sm">${icon('plus', 'xs')} Tambahkan ke Galeri</button>
        </div>
      </form>
    </div>
  `;

  container.querySelectorAll('[data-gl-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.glCat;
      renderGaleri(container);
    });
  });

  container.querySelectorAll('[data-gl-open]').forEach(card => {
    const open = () => openLightbox(Number(card.dataset.glOpen));
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  container.querySelector('#gl-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.galeri.unshift({
      id: `gl-${Date.now()}`,
      judul: container.querySelector('#gl-judul').value.trim(),
      kategori: container.querySelector('#gl-kat').value,
      tanggal: container.querySelector('#gl-tgl').value,
      image: container.querySelector('#gl-img').value.trim(),
      deskripsi: container.querySelector('#gl-desc').value.trim()
    });
    saveState(true);
    showToast('Foto kegiatan berhasil ditambahkan ke galeri!');
  });

  // Bind lightbox nav buttons (sekali via assignment)
  const prevBtn = document.getElementById('lb-prev');
  const nextBtn = document.getElementById('lb-next');
  if (prevBtn) prevBtn.onclick = () => stepLightbox(-1);
  if (nextBtn) nextBtn.onclick = () => stepLightbox(1);
}

function openLightbox(idx) {
  if (!currentFiltered.length) return;
  currentLightboxIdx = (idx + currentFiltered.length) % currentFiltered.length;
  const item = currentFiltered[currentLightboxIdx];

  document.getElementById('lb-category').textContent = item.kategori;
  document.getElementById('lb-title').textContent = item.judul;
  const img = document.getElementById('lb-image');
  img.src = item.image;
  img.alt = item.judul;
  document.getElementById('lb-date').textContent = formatTanggalIndo(item.tanggal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('lb-counter').textContent = `${currentLightboxIdx + 1} / ${currentFiltered.length}`;
  document.getElementById('lb-desc').textContent = item.deskripsi;

  openModal('modal-lightbox');
}

export function stepLightbox(dir) {
  if (!currentFiltered.length) return;
  openLightbox(currentLightboxIdx + dir);
}
