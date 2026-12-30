/**
 * Modul Susunan Pengurus DKM Masjid Al Firdaus (Bagan Struktur Organisasi + Kartu)
 * dilengkapi tab Data Jamaah/Mustahik serta Inventaris & Sarpras Masjid.
 */

import { MASJID_CONFIG } from '../../config/masjid.config.js';
import { icon } from '../icons.js';
import { getState, saveState } from '../store.js';
import { escapeHtml, showToast } from '../utils.js';

let activeTab = 'struktur'; // 'struktur' | 'jamaah' | 'inventaris'

function initials(nama) {
  const cleaned = String(nama || '').replace(/^(Bp\.|Drs\.|H\.|Ibu|Ust\.)\s*/gi, '').trim();
  const parts = cleaned.split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
}

export function renderPengurus(container) {
  const state = getState();
  const pengurus = MASJID_CONFIG.pengurus;
  const penasihat = pengurus.filter(p => p.level === 'penasihat');
  const ketua = pengurus.filter(p => p.level === 'ketua');
  const inti = pengurus.filter(p => p.level === 'inti');
  const seksi = pengurus.filter(p => p.level === 'seksi');

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <h2>Susunan Pengurus DKM Masjid Al Firdaus</h2>
        <p>Struktur organisasi resmi, direktori jamaah/mustahik, dan daftar inventaris sarpras masjid</p>
      </div>
      <div class="tabs-bar">
        <button type="button" class="tab-btn ${activeTab === 'struktur' ? 'is-active' : ''}" data-pg-tab="struktur">Struktur Organisasi</button>
        <button type="button" class="tab-btn ${activeTab === 'jamaah' ? 'is-active' : ''}" data-pg-tab="jamaah">Jamaah & Mustahik</button>
        <button type="button" class="tab-btn ${activeTab === 'inventaris' ? 'is-active' : ''}" data-pg-tab="inventaris">Inventaris & Sarpras</button>
      </div>
    </div>

    ${activeTab === 'struktur' ? `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${icon('users')} Bagan Struktur Organisasi DKM</h3>
            <p class="card-desc">Periode Khidmat — ${escapeHtml(state.settings.alamatLengkap)}</p>
          </div>
          <span class="badge badge-emerald">${pengurus.length} Pengurus Resmi</span>
        </div>

        <div class="org-chart">
          <!-- Tier 1: Penasihat -->
          <div class="org-tier-label">Dewan Penasihat</div>
          <div class="org-tier">
            ${penasihat.map(p => `
              <div class="org-node org-node--penasihat">
                <div class="org-avatar">${initials(p.nama)}</div>
                <div class="org-role">${escapeHtml(p.jabatan)}</div>
                <div class="org-name">${escapeHtml(p.nama)}</div>
                <p class="org-desc">${escapeHtml(p.bidang)}</p>
              </div>
            `).join('')}
          </div>

          <div class="org-connector" aria-hidden="true"></div>

          <!-- Tier 2: Ketua DKM -->
          <div class="org-tier-label">Pimpinan Umum</div>
          <div class="org-tier">
            ${ketua.map(p => `
              <div class="org-node org-node--ketua">
                <div class="org-avatar">${initials(p.nama)}</div>
                <div class="org-role">${escapeHtml(p.jabatan)}</div>
                <div class="org-name">${escapeHtml(p.nama)}</div>
                <p class="org-desc">${escapeHtml(p.bidang)}</p>
              </div>
            `).join('')}
          </div>

          <div class="org-connector" aria-hidden="true"></div>

          <!-- Tier 3: Sekretaris & Bendahara -->
          <div class="org-tier-label">Sekretaris & Bendahara</div>
          <div class="org-tier">
            ${inti.map(p => `
              <div class="org-node">
                <div class="org-avatar">${initials(p.nama)}</div>
                <div class="org-role">${escapeHtml(p.jabatan)}</div>
                <div class="org-name">${escapeHtml(p.nama)}</div>
                <p class="org-desc">${escapeHtml(p.bidang)}</p>
              </div>
            `).join('')}
          </div>

          <div class="org-connector" aria-hidden="true"></div>

          <!-- Tier 4: Seksi Perlengkapan -->
          <div class="org-tier-label">Seksi Perlengkapan</div>
          <div class="org-tier">
            ${seksi.map(p => `
              <div class="org-node">
                <div class="org-avatar">${initials(p.nama)}</div>
                <div class="org-role">${escapeHtml(p.jabatan)}</div>
                <div class="org-name">${escapeHtml(p.nama)}</div>
                <p class="org-desc">${escapeHtml(p.bidang)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Imam Harian ringkasan cepat -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${icon('mic')} Daftar Imam Harian Resmi</h3>
          <span class="badge badge-gold">${MASJID_CONFIG.imamHarian.length} Imam Rawatib</span>
        </div>
        <div class="imam-cards">
          ${MASJID_CONFIG.imamHarian.map(im => `
            <div class="imam-card">
              <div class="imam-avatar">${initials(im.nama)}</div>
              <div>
                <div style="font-size:0.9rem;font-weight:800;">${escapeHtml(im.nama)}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(im.peran)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : activeTab === 'jamaah' ? `
      <div class="card admin-only">
        <h3 class="card-title mb-3">${icon('plus')} Tambah Data Jamaah / Donatur / Mustahik</h3>
        <form id="jm-add-form" class="form-grid cols-4">
          <div class="field">
            <label for="jm-kat">Kategori</label>
            <select id="jm-kat" class="select">
              <option>Jamaah</option><option>Donatur Tetap</option><option>Mustahik</option>
            </select>
          </div>
          <div class="field">
            <label for="jm-nama">Nama Lengkap</label>
            <input type="text" id="jm-nama" class="input" placeholder="Nama lengkap" required>
          </div>
          <div class="field">
            <label for="jm-rt">RT / RW</label>
            <input type="text" id="jm-rt" class="input" placeholder="RT 007 / RW 009" required>
          </div>
          <div class="field">
            <label for="jm-wa">No. WhatsApp</label>
            <input type="text" id="jm-wa" class="input" placeholder="08xx-xxxx-xxxx" required>
          </div>
          <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;">
            <button type="submit" class="btn btn-primary btn-sm">Simpan Data</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Direktori Jamaah, Donatur Tetap & Mustahik</h3>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Lengkap</th>
                <th>Kategori</th>
                <th>RT / RW</th>
                <th>No. WhatsApp</th>
                <th class="text-center admin-only">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${state.jamaah.map(j => `
                <tr>
                  <td style="font-weight:700;">${escapeHtml(j.nama)}</td>
                  <td><span class="badge ${j.kategori === 'Mustahik' ? 'badge-gold' : j.kategori === 'Donatur Tetap' ? 'badge-emerald' : 'badge-neutral'}">${escapeHtml(j.kategori)}</span></td>
                  <td>${escapeHtml(j.rtrw)}</td>
                  <td class="font-mono" style="font-size:0.78rem;">${escapeHtml(j.wa)}</td>
                  <td class="text-center admin-only">
                    <button type="button" class="btn btn-danger-soft btn-icon-only" data-del-jm="${j.id}">${icon('trash', 'xs')}</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="card admin-only">
        <h3 class="card-title mb-3">${icon('plus')} Tambah Inventaris Aset Masjid</h3>
        <form id="inv-add-form" class="form-grid cols-6">
          <div class="field span-2">
            <label for="inv-nama">Nama Barang / Aset</label>
            <input type="text" id="inv-nama" class="input" placeholder="Misal: Mic Wireless Shure" required>
          </div>
          <div class="field">
            <label for="inv-kat">Kategori</label>
            <select id="inv-kat" class="select">
              <option>Elektronik & Audio</option><option>Perlengkapan Ibadah</option><option>Furnitur & Ruang</option><option>Kebersihan & Umum</option>
            </select>
          </div>
          <div class="field">
            <label for="inv-jml">Jumlah</label>
            <input type="number" id="inv-jml" class="input tabular" min="1" value="1" required>
          </div>
          <div class="field">
            <label for="inv-kon">Kondisi</label>
            <select id="inv-kon" class="select">
              <option>Baik</option><option>Perlu Perbaikan</option><option>Rusak</option>
            </select>
          </div>
          <div class="field">
            <label for="inv-ket">Keterangan</label>
            <input type="text" id="inv-ket" class="input" placeholder="Lokasi / catatan">
          </div>
          <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;">
            <button type="submit" class="btn btn-primary btn-sm">Simpan Aset</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${icon('box')} Daftar Aset & Sarpras Masjid</h3>
            <p class="card-desc">Klik lencana kondisi pada mode Admin untuk memperbarui status secara cepat</p>
          </div>
          <span class="badge badge-emerald">${state.inventaris.reduce((s, i) => s + Number(i.jumlah || 0), 0)} Total Unit</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nama Barang</th>
                <th>Kategori</th>
                <th class="text-center">Jumlah</th>
                <th>Kondisi</th>
                <th>Keterangan</th>
                <th class="text-center admin-only">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${state.inventaris.map(item => `
                <tr>
                  <td style="font-weight:700;">${escapeHtml(item.nama)}</td>
                  <td>${escapeHtml(item.kategori)}</td>
                  <td class="text-center font-mono" style="font-weight:800;">${item.jumlah}</td>
                  <td>
                    <button type="button" class="badge ${item.kondisi === 'Baik' ? 'badge-emerald' : item.kondisi === 'Perlu Perbaikan' ? 'badge-gold' : 'badge-danger'}" style="border:0;cursor:pointer;" data-cycle-inv="${item.id}">
                      ${escapeHtml(item.kondisi)}
                    </button>
                  </td>
                  <td style="color:var(--text-muted);font-size:0.8rem;">${escapeHtml(item.keterangan || '-')}</td>
                  <td class="text-center admin-only">
                    <button type="button" class="btn btn-danger-soft btn-icon-only" data-del-inv="${item.id}">${icon('trash', 'xs')}</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `}
  `;

  container.querySelectorAll('[data-pg-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.pgTab;
      renderPengurus(container);
    });
  });

  container.querySelector('#jm-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.jamaah.unshift({
      id: Date.now(),
      kategori: container.querySelector('#jm-kat').value,
      nama: container.querySelector('#jm-nama').value.trim(),
      rtrw: container.querySelector('#jm-rt').value.trim(),
      wa: container.querySelector('#jm-wa').value.trim()
    });
    saveState(true);
    showToast('Data jamaah ditambahkan!');
  });

  container.querySelectorAll('[data-del-jm]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.delJm);
      const state = getState();
      state.jamaah = state.jamaah.filter(j => j.id !== id);
      saveState(true);
      showToast('Data jamaah dihapus.');
    });
  });

  container.querySelector('#inv-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.inventaris.unshift({
      id: Date.now(),
      nama: container.querySelector('#inv-nama').value.trim(),
      kategori: container.querySelector('#inv-kat').value,
      jumlah: Number(container.querySelector('#inv-jml').value) || 1,
      kondisi: container.querySelector('#inv-kon').value,
      keterangan: container.querySelector('#inv-ket').value.trim()
    });
    saveState(true);
    showToast('Aset inventaris ditambahkan!');
  });

  container.querySelectorAll('[data-cycle-inv]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.cycleInv);
      const state = getState();
      const item = state.inventaris.find(i => i.id === id);
      if (!item) return;
      const list = ['Baik', 'Perlu Perbaikan', 'Rusak'];
      item.kondisi = list[(list.indexOf(item.kondisi) + 1) % list.length];
      saveState(true);
      showToast(`Kondisi "${item.nama}": ${item.kondisi}`);
    });
  });

  container.querySelectorAll('[data-del-inv]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.delInv);
      const state = getState();
      state.inventaris = state.inventaris.filter(i => i.id !== id);
      saveState(true);
      showToast('Aset inventaris dihapus.');
    });
  });
}
