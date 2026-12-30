/**
 * Modul Keuangan & Kas Transparan + Riwayat Konfirmasi Infak QRIS
 */

import { MASJID_CONFIG } from '../../config/masjid.config.js';
import { icon, renderQrisSvgPlaceholder } from '../icons.js';
import { getState, saveState, calculateKasSummary, touchKasUpdated } from '../store.js';
import {
  escapeHtml,
  formatRupiah,
  formatTanggalIndo,
  todayISO,
  copyToClipboard,
  buildWhatsAppUrl,
  showToast,
  openConfirmModal,
  printSection
} from '../utils.js';

let kasFilter = { search: '', jenis: 'ALL', pos: 'ALL' };
let kasTab = 'laporan'; // 'laporan' | 'infak'

export function renderKas(container) {
  const state = getState();
  const sum = calculateKasSummary();
  const posKeys = ['Operasional', 'Pembangunan', 'Anak Yatim', 'Umum'];
  const maxVal = Math.max(
    1000000,
    ...posKeys.flatMap(k => [sum.posStats[k]?.masuk || 0, sum.posStats[k]?.keluar || 0])
  );

  const filteredTrx = state.kas.transaksi
    .filter(t => kasFilter.jenis === 'ALL' || t.jenis === kasFilter.jenis)
    .filter(t => kasFilter.pos === 'ALL' || t.pos === kasFilter.pos)
    .filter(t => (t.keterangan || '').toLowerCase().includes(kasFilter.search.toLowerCase()))
    .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  const qrisUrl = MASJID_CONFIG.branding.qris.imageUrl;

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <h2>Keuangan Kas & Infak Masjid</h2>
        <p>Laporan kas terbuka & transparan — terakhir diperbarui ${formatTanggalIndo(sum.terakhirDiperbarui, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>
      <div class="tabs-bar">
        <button type="button" class="tab-btn ${kasTab === 'laporan' ? 'is-active' : ''}" data-kas-tab="laporan">Laporan Kas Transparan</button>
        <button type="button" class="tab-btn ${kasTab === 'infak' ? 'is-active' : ''}" data-kas-tab="infak">Infak & Verifikasi QRIS (${state.infakKonfirmasi.length})</button>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="stats-grid cols-4">
      <div class="stat-card">
        <div>
          <div class="stat-label">Saldo Akhir Kas</div>
          <div class="stat-value tabular">${formatRupiah(sum.totalSaldo)}</div>
          <div class="stat-sub">Seluruh pos kas aktif</div>
        </div>
        <div class="stat-icon emerald">${icon('wallet', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Pemasukan</div>
          <div class="stat-value tabular">${formatRupiah(sum.totalMasuk)}</div>
          <div class="stat-sub">Bulan ini: ${formatRupiah(sum.masukBulanIni)}</div>
        </div>
        <div class="stat-icon info">${icon('trendUp', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Pengeluaran</div>
          <div class="stat-value tabular">${formatRupiah(sum.totalKeluar)}</div>
          <div class="stat-sub">Bulan ini: ${formatRupiah(sum.keluarBulanIni)}</div>
        </div>
        <div class="stat-icon danger">${icon('trendDown', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Konfirmasi Pending</div>
          <div class="stat-value tabular">${state.infakKonfirmasi.filter(i => i.status !== 'Terkonfirmasi').length}</div>
          <div class="stat-sub">Menunggu verifikasi bendahara</div>
        </div>
        <div class="stat-icon gold">${icon('clock', 'lg')}</div>
      </div>
    </div>

    ${kasTab === 'laporan' ? `
      <div class="dash-grid">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${icon('wallet')} Arus Kas per Pos Anggaran</h3>
            <div class="flex-gap" style="font-size:0.74rem;color:var(--text-muted);">
              <span><strong style="color:var(--emerald-700);">■</strong> Masuk</span>
              <span><strong style="color:#a93636;">■</strong> Keluar</span>
            </div>
          </div>
          <div class="chart-bars">
            ${posKeys.map(pos => {
              const s = sum.posStats[pos] || { masuk: 0, keluar: 0, saldo: 0 };
              const mPct = Math.round((s.masuk / maxVal) * 100);
              const kPct = Math.round((s.keluar / maxVal) * 100);
              return `
                <div>
                  <div class="chart-row-head">
                    <span>${escapeHtml(pos)} <span class="badge badge-neutral" style="margin-left:4px;">Saldo: ${formatRupiah(s.saldo)}</span></span>
                    <span>Masuk ${formatRupiah(s.masuk)} &bull; Keluar ${formatRupiah(s.keluar)}</span>
                  </div>
                  <div class="bar-track"><div class="bar-fill masuk" style="width:${mPct}%"></div></div>
                  <div class="bar-track"><div class="bar-fill keluar" style="width:${kPct}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card" style="background:linear-gradient(155deg,var(--emerald-900),var(--emerald-950));color:#fff;border-color:rgba(223,190,104,0.28);">
          <h3 class="card-title" style="color:var(--gold-300);">${icon('fileText')} Transparansi Laporan Jumat</h3>
          <p style="font-size:0.84rem;color:rgba(235,245,240,0.86);margin:10px 0 18px;line-height:1.6;">
            Bagikan ringkasan saldo kas terbaru DKM Masjid Al Firdaus langsung ke grup WhatsApp jamaah atau cetak rapi ukuran A4 untuk ditempel di papan pengumuman masjid.
          </p>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <button type="button" id="kas-copy-wa-btn" class="btn btn-gold btn-block">${icon('whatsapp', 'sm')} Salin Format WhatsApp</button>
            <button type="button" id="kas-print-btn" class="btn btn-outline btn-block" style="background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.25);color:#fff;">
              ${icon('printer', 'sm')} Cetak Laporan Kas A4
            </button>
          </div>
        </div>
      </div>

      <!-- Form Tambah Transaksi (Admin) -->
      <div class="card admin-only">
        <div class="card-header">
          <h3 class="card-title">${icon('plus')} Catat Transaksi Kas Baru</h3>
          <span class="badge badge-gold">Admin Takmir</span>
        </div>
        <form id="kas-add-form" class="form-grid cols-6">
          <div class="field">
            <label for="kas-trx-tgl">Tanggal</label>
            <input type="date" id="kas-trx-tgl" class="input" value="${todayISO()}" required>
          </div>
          <div class="field">
            <label for="kas-trx-jenis">Jenis</label>
            <select id="kas-trx-jenis" class="select">
              <option value="Pemasukan">Pemasukan (+)</option>
              <option value="Pengeluaran">Pengeluaran (-)</option>
            </select>
          </div>
          <div class="field">
            <label for="kas-trx-pos">Pos Kas</label>
            <select id="kas-trx-pos" class="select">
              ${posKeys.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
          <div class="field span-2">
            <label for="kas-trx-ket">Keterangan</label>
            <input type="text" id="kas-trx-ket" class="input" placeholder="Misal: Kotak Amal Jumat / Bayar Listrik" required>
          </div>
          <div class="field">
            <label for="kas-trx-nom">Nominal (Rp)</label>
            <input type="number" id="kas-trx-nom" class="input tabular" min="1000" placeholder="500000" required>
          </div>
          <div style="grid-column:1 / -1;display:flex;justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">${icon('check', 'sm')} Simpan Transaksi</button>
          </div>
        </form>
      </div>

      <!-- Tabel Riwayat Mutasi Kas (Printable) -->
      <div class="card" id="printable-kas-report">
        <div class="card-header">
          <div>
            <h3 class="card-title">Riwayat Mutasi Kas — ${escapeHtml(state.settings.namaResmi)}</h3>
            <p class="card-desc">Total Saldo: <strong>${formatRupiah(sum.totalSaldo)}</strong> (Masuk: ${formatRupiah(sum.totalMasuk)} | Keluar: ${formatRupiah(sum.totalKeluar)})</p>
          </div>
          <div class="toolbar-row no-print">
            <input type="text" id="kas-filter-search" class="input" style="width:180px;padding:7px 11px;font-size:0.8rem;" placeholder="Cari keterangan..." value="${escapeHtml(kasFilter.search)}">
            <select id="kas-filter-jenis" class="select" style="width:auto;padding:7px 10px;font-size:0.8rem;">
              <option value="ALL" ${kasFilter.jenis === 'ALL' ? 'selected' : ''}>Semua Jenis</option>
              <option value="Pemasukan" ${kasFilter.jenis === 'Pemasukan' ? 'selected' : ''}>Pemasukan</option>
              <option value="Pengeluaran" ${kasFilter.jenis === 'Pengeluaran' ? 'selected' : ''}>Pengeluaran</option>
            </select>
            <select id="kas-filter-pos" class="select" style="width:auto;padding:7px 10px;font-size:0.8rem;">
              <option value="ALL" ${kasFilter.pos === 'ALL' ? 'selected' : ''}>Semua Pos</option>
              ${posKeys.map(p => `<option value="${escapeHtml(p)}" ${kasFilter.pos === p ? 'selected' : ''}>${escapeHtml(p)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Keterangan</th>
                <th>Pos Kas</th>
                <th>Jenis</th>
                <th class="text-right">Nominal</th>
                <th class="text-center admin-only no-print">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${filteredTrx.map(t => {
                const isMasuk = t.jenis === 'Pemasukan';
                return `
                  <tr>
                    <td class="tabular" style="white-space:nowrap;">${formatTanggalIndo(t.tanggal)}</td>
                    <td style="font-weight:600;">${escapeHtml(t.keterangan)}</td>
                    <td><span class="badge badge-neutral">${escapeHtml(t.pos)}</span></td>
                    <td><span class="badge ${isMasuk ? 'badge-emerald' : 'badge-danger'}">${escapeHtml(t.jenis)}</span></td>
                    <td class="text-right ${isMasuk ? 'amount-pos' : 'amount-neg'}">${isMasuk ? '+' : '-'} ${formatRupiah(t.nominal)}</td>
                    <td class="text-center admin-only no-print">
                      <button type="button" class="btn btn-danger-soft btn-icon-only" data-del-trx="${t.id}" title="Hapus Transaksi">${icon('trash', 'xs')}</button>
                    </td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="6" class="empty-state">Tidak ada data transaksi yang sesuai filter.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <!-- TAB INFAK QRIS & VERIFIKASI -->
      <div class="dash-grid">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icon('heart')} Daftar Konfirmasi Infak Jamaah</h3>
              <p class="card-desc">Klik "Konfirmasi" pada mode Admin agar infak otomatis tercatat ke Saldo Kas</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID & Tanggal</th>
                  <th>Donatur</th>
                  <th>Kategori</th>
                  <th class="text-right">Nominal</th>
                  <th>Bukti</th>
                  <th>Status</th>
                  <th class="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                ${state.infakKonfirmasi.map(item => {
                  const ok = item.status === 'Terkonfirmasi';
                  const waText = `Assalamu'alaikum Wr. Wb. Pengurus DKM Masjid Al Firdaus.\nKonfirmasi Infak:\n• ID: ${item.id}\n• Donatur: ${item.nama}\n• Kategori: ${item.kategori}\n• Nominal: ${formatRupiah(item.nominal)}\n• Status: ${item.status}`;
                  return `
                    <tr>
                      <td style="white-space:nowrap;">
                        <div class="font-mono" style="font-size:0.74rem;font-weight:700;">${escapeHtml(item.id)}</div>
                        <div style="font-size:0.72rem;color:var(--text-muted);">${formatTanggalIndo(item.tanggal)}</div>
                      </td>
                      <td style="font-weight:700;">${escapeHtml(item.nama)}</td>
                      <td><span class="badge badge-neutral">${escapeHtml(item.kategori)}</span></td>
                      <td class="text-right amount-pos">${formatRupiah(item.nominal)}</td>
                      <td style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(item.buktiNama || '-')}</td>
                      <td><span class="badge ${ok ? 'badge-emerald' : 'badge-gold'}">${escapeHtml(item.status)}</span></td>
                      <td>
                        <div class="flex-gap" style="justify-content:center;">
                          ${!ok ? `<button type="button" class="btn btn-gold btn-sm admin-only" data-verify-infak="${escapeHtml(item.id)}">Konfirmasi</button>` : ''}
                          <a class="btn btn-wa btn-icon-only" href="${buildWhatsAppUrl(waText)}" target="_blank" rel="noopener noreferrer" title="Kirim Ringkasan ke WA">${icon('whatsapp', 'xs')}</a>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('') || '<tr><td colspan="7" class="empty-state">Belum ada konfirmasi infak.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title mb-3">${icon('wallet')} QRIS & Rekening Resmi</h3>
          <div class="qris-box">
            <div class="qris-frame">
              ${qrisUrl ? `<img class="qris-img" src="${escapeHtml(qrisUrl)}" alt="QRIS DKM Masjid Al Firdaus">` : renderQrisSvgPlaceholder()}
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
            <button type="button" id="kas-copy-rek-btn" class="btn btn-soft btn-sm">${icon('copy', 'xs')} Salin</button>
          </div>
          <div class="helper-note">
            <strong>Cara mengganti gambar QRIS asli:</strong> Simpan file PNG QRIS masjid di <code>assets/images/qris-masjid.png</code> lalu isi properti <code>branding.qris.imageUrl</code> pada file <code>config/masjid.config.js</code>.
          </div>
        </div>
      </div>
    `}
  `;

  bindKasEvents(container);
}

function bindKasEvents(container) {
  container.querySelectorAll('[data-kas-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      kasTab = btn.dataset.kasTab;
      renderKas(container);
    });
  });

  container.querySelector('#kas-copy-rek-btn')?.addEventListener('click', () => {
    const s = getState().settings;
    copyToClipboard(s.rekeningNomor, `Nomor rekening ${s.rekeningNomor} berhasil disalin!`);
  });

  container.querySelector('#kas-copy-wa-btn')?.addEventListener('click', () => {
    const s = getState().settings;
    const sum = calculateKasSummary();
    const text = `*LAPORAN KAS TRANSPARAN*
*${s.namaResmi}*
Per Tanggal: ${formatTanggalIndo(sum.terakhirDiperbarui, { day: 'numeric', month: 'long', year: 'numeric' })}
--------------------------------
• Operasional : ${formatRupiah(sum.posStats.Operasional.saldo)}
• Pembangunan : ${formatRupiah(sum.posStats.Pembangunan.saldo)}
• Anak Yatim  : ${formatRupiah(sum.posStats['Anak Yatim'].saldo)}
• Umum        : ${formatRupiah(sum.posStats.Umum.saldo)}
--------------------------------
*TOTAL SALDO : ${formatRupiah(sum.totalSaldo)}*
Total Pemasukan  : ${formatRupiah(sum.totalMasuk)}
Total Pengeluaran: ${formatRupiah(sum.totalKeluar)}

Salurkan infak terbaik Anda melalui:
${s.rekeningBank}: *${s.rekeningNomor}* a.n. ${s.rekeningAtasNama}
Konfirmasi WA: ${s.whatsappDisplay}`;
    copyToClipboard(text, 'Laporan Kas format WhatsApp berhasil disalin!');
  });

  container.querySelector('#kas-print-btn')?.addEventListener('click', () => {
    printSection('printable-kas-report');
  });

  container.querySelector('#kas-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.kas.transaksi.unshift({
      id: Date.now(),
      tanggal: container.querySelector('#kas-trx-tgl').value,
      jenis: container.querySelector('#kas-trx-jenis').value,
      pos: container.querySelector('#kas-trx-pos').value,
      keterangan: container.querySelector('#kas-trx-ket').value.trim(),
      nominal: Number(container.querySelector('#kas-trx-nom').value) || 0
    });
    touchKasUpdated();
    saveState(true);
    showToast('Transaksi kas berhasil dicatat!');
  });

  container.querySelector('#kas-filter-search')?.addEventListener('input', (e) => {
    kasFilter.search = e.target.value;
    renderKas(container);
    const input = container.querySelector('#kas-filter-search');
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  });

  container.querySelector('#kas-filter-jenis')?.addEventListener('change', (e) => {
    kasFilter.jenis = e.target.value;
    renderKas(container);
  });

  container.querySelector('#kas-filter-pos')?.addEventListener('change', (e) => {
    kasFilter.pos = e.target.value;
    renderKas(container);
  });

  container.querySelectorAll('[data-del-trx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.delTrx);
      openConfirmModal({
        title: 'Hapus Transaksi Kas?',
        description: 'Menghapus transaksi ini akan langsung mengubah ringkasan saldo kas masjid.',
        confirmLabel: 'Hapus',
        onConfirm: () => {
          const state = getState();
          state.kas.transaksi = state.kas.transaksi.filter(t => t.id !== id);
          touchKasUpdated();
          saveState(true);
          showToast('Transaksi kas dihapus.');
        }
      });
    });
  });

  container.querySelectorAll('[data-verify-infak]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.verifyInfak;
      const state = getState();
      const target = state.infakKonfirmasi.find(i => i.id === id);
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
      saveState(true);
      showToast(`Infak ${formatRupiah(target.nominal)} dari ${target.nama} terkonfirmasi!`);
    });
  });
}
