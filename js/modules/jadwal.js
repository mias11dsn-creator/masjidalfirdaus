/**
 * Modul Jadwal Kajian Rutin, Petugas Jumat & Rotasi Piket Imam Harian
 */

import { MASJID_CONFIG } from '../../config/masjid.config.js';
import { icon } from '../icons.js';
import { getState, saveState } from '../store.js';
import { escapeHtml, formatTanggalIndo, showToast, openConfirmModal, todayISO } from '../utils.js';

export function renderJadwal(container) {
  const state = getState();
  const imamNames = MASJID_CONFIG.imamHarian.map(i => i.nama);
  const imamOptions = [...imamNames, 'Imam Jumat', 'Imam Tamu'];
  const sortedJumat = [...state.petugasJumat].sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <h2>Jadwal Kajian Rutin, Petugas Jumat & Imam Harian</h2>
        <p>Jadwal resmi peribadatan dan pembinaan umat DKM Masjid Al Firdaus</p>
      </div>
    </div>

    <!-- Jadwal Kajian Rutin Mingguan -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">${icon('book')} Jadwal Kajian Rutin Mingguan</h3>
          <p class="card-desc">Silakan hadiri bersama keluarga untuk menambah ilmu dan mempererat ukhuwah</p>
        </div>
        <span class="badge badge-emerald">3 Kajian Rutin</span>
      </div>
      <div class="grid-3">
        ${state.kajianRutin.map(k => `
          <div style="padding:18px;border-radius:16px;background:var(--bg-surface-soft);border:1px solid var(--border);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <div class="flex-between mb-2">
                <span class="badge badge-emerald">${escapeHtml(k.sesi)}</span>
                <button type="button" class="btn btn-danger-soft btn-icon-only admin-only" data-del-kajian="${escapeHtml(k.id)}" title="Hapus Kajian">${icon('trash', 'xs')}</button>
              </div>
              <h4 style="margin:6px 0 4px;font-size:1rem;font-weight:800;">${escapeHtml(k.judul)}</h4>
              <p style="margin:0;font-size:0.82rem;color:var(--text-secondary);line-height:1.5;">${escapeHtml(k.tema || 'Tema diumumkan menjelang pelaksanaan')}</p>
            </div>
            <div style="border-top:1px solid var(--border);padding-top:10px;display:flex;flex-direction:column;gap:5px;font-size:0.78rem;">
              <div style="display:flex;align-items:center;gap:6px;font-weight:700;color:var(--emerald-700);">
                ${icon('clock', 'xs')} ${escapeHtml(k.waktu)}
              </div>
              <div style="color:var(--text-secondary);"><strong>Jamaah:</strong> ${escapeHtml(k.target)}</div>
              <div style="color:var(--text-muted);">${escapeHtml(k.lokasi || 'Ruang Utama Masjid Al Firdaus')}</div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Form Tambah Kajian (Admin) -->
      <div class="admin-only mt-4" style="padding-top:18px;border-top:1px solid var(--border);">
        <h4 style="margin:0 0 12px;font-size:0.9rem;font-weight:800;">Tambah Jadwal Kajian</h4>
        <form id="kajian-add-form" class="form-grid cols-4">
          <div class="field">
            <label for="kj-hari">Hari</label>
            <select id="kj-hari" class="select">
              <option>Senin</option><option>Selasa</option><option>Rabu</option><option>Kamis</option>
              <option>Jumat</option><option selected>Sabtu</option><option>Ahad</option>
            </select>
          </div>
          <div class="field">
            <label for="kj-sesi">Sesi</label>
            <input type="text" id="kj-sesi" class="input" placeholder="Sabtu Sore" required>
          </div>
          <div class="field">
            <label for="kj-waktu">Waktu</label>
            <input type="text" id="kj-waktu" class="input" placeholder="16.30–17.30 WIB" required>
          </div>
          <div class="field">
            <label for="kj-target">Target Jamaah</label>
            <input type="text" id="kj-target" class="input" placeholder="Umum / Ibu-ibu" required>
          </div>
          <div class="field span-2">
            <label for="kj-judul">Judul Kajian</label>
            <input type="text" id="kj-judul" class="input" placeholder="Kajian Rutin..." required>
          </div>
          <div class="field span-2">
            <label for="kj-tema">Tema / Pembahasan (Opsional)</label>
            <input type="text" id="kj-tema" class="input" placeholder="Tafsir / Fiqih / Akhlak...">
          </div>
          <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;">
            <button type="submit" class="btn btn-primary btn-sm">${icon('plus', 'xs')} Tambah Kajian</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Petugas Imam Harian & Tabel Rotasi Piket -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">${icon('users')} Petugas Imam Harian Resmi</h3>
          <p class="card-desc">Daftar Imam Rawatib Masjid Al Firdaus beserta rotasi piket sholat wajib 5 waktu</p>
        </div>
        <span class="badge badge-gold admin-only">Dropdown dapat diubah langsung</span>
      </div>

      <div class="imam-cards mb-4">
        ${MASJID_CONFIG.imamHarian.map(im => {
          const parts = im.nama.replace(/^(Bp\.|Drs\.|H\.|Ibu|Ust\.)\s*/gi, '').trim().split(/\s+/);
          const init = ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
          return `
          <div class="imam-card">
            <div class="imam-avatar">${escapeHtml(init)}</div>
            <div>
              <div style="font-size:0.9rem;font-weight:800;">${escapeHtml(im.nama)}</div>
              <div style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(im.peran)}</div>
            </div>
          </div>`;
        }).join('')}
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Hari</th>
              <th>Subuh</th>
              <th>Dzuhur</th>
              <th>Ashar</th>
              <th>Maghrib</th>
              <th>Isya</th>
            </tr>
          </thead>
          <tbody>
            ${state.rotasiImam.map((row, idx) => `
              <tr>
                <td style="font-weight:800;white-space:nowrap;">${escapeHtml(row.hari)}</td>
                ${['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'].map(w => `
                  <td>
                    <span class="public-only" style="font-weight:600;font-size:0.82rem;">${escapeHtml(row[w])}</span>
                    <select class="imam-select admin-only" data-rot-idx="${idx}" data-rot-waktu="${w}" aria-label="Imam ${row.hari} ${w}">
                      ${imamOptions.map(name => `<option value="${escapeHtml(name)}" ${row[w] === name ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}
                    </select>
                  </td>
                `).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Jadwal Petugas Sholat Jumat -->
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${icon('mic')} Jadwal Petugas Sholat Jumat</h3>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${sortedJumat.map(j => `
            <div class="jumat-highlight">
              <div class="flex-between">
                <span class="badge badge-emerald">${formatTanggalIndo(j.tanggal, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <button type="button" class="btn btn-danger-soft btn-icon-only admin-only" data-del-jumat="${escapeHtml(j.id)}" title="Hapus">${icon('trash', 'xs')}</button>
              </div>
              <p class="jumat-tema">"${escapeHtml(j.tema)}"</p>
              <div class="jumat-roles-grid">
                <div class="jumat-role-box"><span>Khatib</span><strong>${escapeHtml(j.khatib)}</strong></div>
                <div class="jumat-role-box"><span>Imam</span><strong>${escapeHtml(j.imam)}</strong></div>
                <div class="jumat-role-box"><span>Muadzin</span><strong>${escapeHtml(j.muadzin)}</strong></div>
                <div class="jumat-role-box"><span>Bilal</span><strong>${escapeHtml(j.bilal || '-')}</strong></div>
              </div>
            </div>
          `).join('') || '<div class="empty-state">Belum ada jadwal Jumat.</div>'}
        </div>
      </div>

      <div class="card admin-only">
        <div class="card-header">
          <h3 class="card-title">${icon('plus')} Tambah Jadwal Petugas Jumat</h3>
        </div>
        <form id="jumat-add-form" class="form-grid cols-2">
          <div class="field span-2">
            <label for="jm-tgl">Tanggal Jumat</label>
            <input type="date" id="jm-tgl" class="input" value="${todayISO()}" required>
          </div>
          <div class="field">
            <label for="jm-khatib">Khatib</label>
            <input type="text" id="jm-khatib" class="input" placeholder="Nama Khatib" required>
          </div>
          <div class="field">
            <label for="jm-imam">Imam</label>
            <input type="text" id="jm-imam" class="input" placeholder="Nama Imam" required>
          </div>
          <div class="field">
            <label for="jm-muadzin">Muadzin</label>
            <input type="text" id="jm-muadzin" class="input" placeholder="Nama Muadzin" required>
          </div>
          <div class="field">
            <label for="jm-bilal">Bilal</label>
            <input type="text" id="jm-bilal" class="input" placeholder="Nama Bilal" required>
          </div>
          <div class="field span-2">
            <label for="jm-tema">Tema Khutbah</label>
            <input type="text" id="jm-tema" class="input" placeholder="Judul / tema khutbah Jumat" required>
          </div>
          <div class="span-2" style="display:flex;justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">${icon('check', 'sm')} Simpan Jadwal Jumat</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Bind Imam Rotation inline edits
  container.querySelectorAll('[data-rot-idx]').forEach(sel => {
    sel.addEventListener('change', () => {
      const idx = Number(sel.dataset.rotIdx);
      const waktu = sel.dataset.rotWaktu;
      const state = getState();
      state.rotasiImam[idx][waktu] = sel.value;
      saveState(false);
      showToast(`Piket Imam ${state.rotasiImam[idx].hari} (${waktu}) diubah ke ${sel.value}`);
    });
  });

  // Add Kajian
  container.querySelector('#kajian-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.kajianRutin.push({
      id: `kj-${Date.now()}`,
      hari: container.querySelector('#kj-hari').value,
      sesi: container.querySelector('#kj-sesi').value.trim(),
      waktu: container.querySelector('#kj-waktu').value.trim(),
      target: container.querySelector('#kj-target').value.trim(),
      judul: container.querySelector('#kj-judul').value.trim(),
      tema: container.querySelector('#kj-tema').value.trim(),
      lokasi: 'Ruang Utama Masjid Al Firdaus'
    });
    saveState(true);
    showToast('Agenda kajian rutin ditambahkan!');
  });

  container.querySelectorAll('[data-del-kajian]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delKajian;
      openConfirmModal({
        title: 'Hapus Jadwal Kajian?',
        description: 'Agenda kajian yang dipilih akan dihapus dari daftar.',
        confirmLabel: 'Hapus',
        onConfirm: () => {
          const state = getState();
          state.kajianRutin = state.kajianRutin.filter(k => k.id !== id);
          saveState(true);
          showToast('Jadwal kajian dihapus.');
        }
      });
    });
  });

  // Add Jumat
  container.querySelector('#jumat-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.petugasJumat.push({
      id: `jm-${Date.now()}`,
      tanggal: container.querySelector('#jm-tgl').value,
      khatib: container.querySelector('#jm-khatib').value.trim(),
      imam: container.querySelector('#jm-imam').value.trim(),
      muadzin: container.querySelector('#jm-muadzin').value.trim(),
      bilal: container.querySelector('#jm-bilal').value.trim(),
      tema: container.querySelector('#jm-tema').value.trim()
    });
    saveState(true);
    showToast('Jadwal petugas Jumat berhasil ditambahkan!');
  });

  container.querySelectorAll('[data-del-jumat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delJumat;
      const state = getState();
      state.petugasJumat = state.petugasJumat.filter(j => j.id !== id);
      saveState(true);
      showToast('Jadwal petugas Jumat dihapus.');
    });
  });
}
