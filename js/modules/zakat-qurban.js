/**
 * Modul Zakat Fitrah & Qurban
 * - Zakat Fitrah: kalkulator beras/uang otomatis, tarif editable takmir, pencatatan muzakki,
 *   simulasi pelunasan, rekap penerimaan, penyaluran mustahik, tanda terima digital & WA.
 * - Qurban: Kambing/Domba, Sapi Utuh, Patungan Sapi (1/7 otomatis 7 slot per ekor),
 *   status pembayaran, kupon & distribusi daging, laporan akhir transparan.
 */

import { MASJID_CONFIG } from '../../config/masjid.config.js';
import { icon, renderLogoEmblemSVG } from '../icons.js';
import { getState, saveState } from '../store.js';
import {
  escapeHtml,
  formatRupiah,
  formatTanggalIndo,
  todayISO,
  buildWhatsAppUrl,
  showToast,
  openModal,
  copyToClipboard,
  printSection
} from '../utils.js';

let activeTab = 'zakat'; // 'zakat' | 'qurban'
let calcState = { jiwa: 4, jenis: 'Uang' };

export function renderZakatQurban(container) {
  const state = getState();

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <h2>Zakat Fitrah & Qurban</h2>
        <p>Pengelolaan zakat fitrah dan ibadah qurban yang amanah, rapi, dan transparan — Periode ${escapeHtml(activeTab === 'zakat' ? state.zakat.tahunHijriah : state.qurban.tahunHijriah)}</p>
      </div>
      <div class="tabs-bar">
        <button type="button" class="tab-btn ${activeTab === 'zakat' ? 'is-active' : ''}" data-zq-tab="zakat">Zakat Fitrah</button>
        <button type="button" class="tab-btn ${activeTab === 'qurban' ? 'is-active' : ''}" data-zq-tab="qurban">Qurban & Patungan Sapi</button>
      </div>
    </div>

    ${activeTab === 'zakat' ? renderZakatHTML(state) : renderQurbanHTML(state)}
  `;

  bindZakatQurbanEvents(container);
}

function renderZakatHTML(state) {
  const z = state.zakat;
  const totalJiwa = z.muzakki.reduce((s, m) => s + Number(m.jumlahJiwa || 0), 0);
  const totalBeras = z.muzakki.reduce((s, m) => s + Number(m.berasKg || 0), 0);
  const totalUang = z.muzakki.reduce((s, m) => s + Number(m.nominalUang || 0), 0);
  const berasSalur = z.penyaluran.reduce((s, p) => s + Number(p.berasKg || 0), 0);
  const uangSalur = z.penyaluran.reduce((s, p) => s + Number(p.nominalUang || 0), 0);

  const calcBeras = (calcState.jiwa * Number(z.berasPerJiwaKg)).toFixed(1);
  const calcUang = calcState.jiwa * Number(z.tarifUangPerJiwa);

  return `
    <!-- Rekapitulasi Zakat Fitrah -->
    <div class="stats-grid cols-4">
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Jiwa Muzakki</div>
          <div class="stat-value tabular">${totalJiwa} Jiwa</div>
          <div class="stat-sub">${z.muzakki.length} kepala keluarga</div>
        </div>
        <div class="stat-icon emerald">${icon('users', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Penerimaan Beras</div>
          <div class="stat-value tabular">${totalBeras.toFixed(1)} kg</div>
          <div class="stat-sub">Tersalurkan: ${berasSalur.toFixed(1)} kg</div>
        </div>
        <div class="stat-icon gold">${icon('gift', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Penerimaan Uang</div>
          <div class="stat-value tabular">${formatRupiah(totalUang)}</div>
          <div class="stat-sub">Tersalurkan: ${formatRupiah(uangSalur)}</div>
        </div>
        <div class="stat-icon info">${icon('wallet', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Tarif per Jiwa</div>
          <div class="stat-value tabular" style="font-size:1.2rem;">${formatRupiah(z.tarifUangPerJiwa)}</div>
          <div class="stat-sub">Atau ${z.berasPerJiwaKg} kg beras / jiwa</div>
        </div>
        <div class="stat-icon emerald">${icon('checkCircle', 'lg')}</div>
      </div>
    </div>

    <div class="grid-2">
      <!-- Kalkulator Otomatis Zakat Fitrah -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${icon('gift')} Kalkulator Zakat Fitrah</h3>
            <p class="card-desc">Hitung kewajiban zakat fitrah keluarga secara otomatis</p>
          </div>
        </div>
        <div class="form-grid cols-2">
          <div class="field">
            <label for="zk-calc-jiwa">Jumlah Jiwa (Tanggungan)</label>
            <input type="number" id="zk-calc-jiwa" class="input tabular" min="1" max="50" value="${calcState.jiwa}">
          </div>
          <div class="field">
            <label for="zk-calc-jenis">Pilihan Pembayaran</label>
            <select id="zk-calc-jenis" class="select">
              <option value="Uang" ${calcState.jenis === 'Uang' ? 'selected' : ''}>Uang Tunai / Transfer</option>
              <option value="Beras" ${calcState.jenis === 'Beras' ? 'selected' : ''}>Beras (kg)</option>
            </select>
          </div>
        </div>

        <div class="jumat-highlight mt-4" style="text-align:center;">
          <div id="zk-calc-label" style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);">Total Zakat Fitrah (${calcState.jiwa} Jiwa)</div>
          <div id="zk-calc-result" class="tabular" style="font-size:1.9rem;font-weight:800;color:var(--emerald-800);margin:6px 0;">
            ${calcState.jenis === 'Beras' ? `${calcBeras} kg Beras` : formatRupiah(calcUang)}
          </div>
          <div id="zk-calc-sub" style="font-size:0.78rem;color:var(--text-secondary);">Setara ${calcBeras} kg beras atau ${formatRupiah(calcUang)}</div>
        </div>

        <!-- Pengaturan Tarif (Admin) -->
        <div class="admin-only mt-4" style="padding-top:14px;border-top:1px solid var(--border);">
          <div style="font-size:0.78rem;font-weight:800;margin-bottom:8px;">Pengaturan Tarif Zakat (Admin Takmir)</div>
          <form id="zk-tarif-form" class="form-grid cols-2">
            <div class="field">
              <label for="zk-tarif-beras">Beras per Jiwa (kg)</label>
              <input type="number" id="zk-tarif-beras" class="input tabular" step="0.1" min="1" value="${z.berasPerJiwaKg}">
            </div>
            <div class="field">
              <label for="zk-tarif-uang">Uang per Jiwa (Rp)</label>
              <input type="number" id="zk-tarif-uang" class="input tabular" step="1000" min="10000" value="${z.tarifUangPerJiwa}">
            </div>
            <div class="span-2">
              <button type="submit" class="btn btn-soft btn-sm">Simpan Tarif Zakat</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Form Pencatatan Muzakki -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${icon('plus')} Formulir Pencatatan Muzakki</h3>
            <p class="card-desc">Catat nama pembayar zakat fitrah dan terbitkan tanda terima digital</p>
          </div>
        </div>
        <form id="zk-add-form" class="form-grid cols-2">
          <div class="field span-2">
            <label for="zk-nama">Nama Muzakki / Kepala Keluarga</label>
            <input type="text" id="zk-nama" class="input" placeholder="Misal: Bp. Ahmad & Keluarga" required>
          </div>
          <div class="field">
            <label for="zk-jiwa">Jumlah Jiwa</label>
            <input type="number" id="zk-jiwa" class="input tabular" min="1" value="${calcState.jiwa}" required>
          </div>
          <div class="field">
            <label for="zk-jenis">Bentuk Pembayaran</label>
            <select id="zk-jenis" class="select">
              <option value="Uang">Uang</option>
              <option value="Beras">Beras</option>
            </select>
          </div>
          <div class="field">
            <label for="zk-status">Status Pelunasan</label>
            <select id="zk-status" class="select">
              <option value="Lunas">Lunas</option>
              <option value="Belum Lunas">Belum Lunas</option>
            </select>
          </div>
          <div class="field">
            <label for="zk-ket">Keterangan</label>
            <input type="text" id="zk-ket" class="input" placeholder="Tunai / Transfer / Beras">
          </div>
          <div class="span-2">
            <button type="submit" class="btn btn-primary btn-block">${icon('check', 'sm')} Catat Muzakki</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Tabel Daftar Muzakki -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Daftar Penerimaan Muzakki</h3>
        <button type="button" id="zk-copy-rekap-btn" class="btn btn-wa btn-sm">${icon('whatsapp', 'xs')} Salin Rekap WA</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID & Tanggal</th>
              <th>Nama Muzakki</th>
              <th class="text-center">Jiwa</th>
              <th>Jenis</th>
              <th class="text-right">Jumlah</th>
              <th>Status</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${z.muzakki.map(m => {
              const lunas = m.status === 'Lunas';
              return `
                <tr>
                  <td style="white-space:nowrap;">
                    <div class="font-mono" style="font-size:0.74rem;font-weight:700;">${escapeHtml(m.id)}</div>
                    <div style="font-size:0.71rem;color:var(--text-muted);">${formatTanggalIndo(m.tanggal)}</div>
                  </td>
                  <td>
                    <strong>${escapeHtml(m.nama)}</strong>
                    <div style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(m.keterangan || '')}</div>
                  </td>
                  <td class="text-center font-mono" style="font-weight:700;">${m.jumlahJiwa}</td>
                  <td><span class="badge badge-neutral">${escapeHtml(m.jenis)}</span></td>
                  <td class="text-right font-mono" style="font-weight:800;">
                    ${m.jenis === 'Beras' ? `${Number(m.berasKg).toFixed(1)} kg` : formatRupiah(m.nominalUang)}
                  </td>
                  <td>
                    <button type="button" class="badge ${lunas ? 'badge-emerald' : 'badge-gold'}" style="border:0;cursor:pointer;" data-toggle-zk-status="${escapeHtml(m.id)}" title="Klik untuk ubah status pelunasan">
                      ${escapeHtml(m.status)}
                    </button>
                  </td>
                  <td>
                    <div class="flex-gap" style="justify-content:center;">
                      <button type="button" class="btn btn-soft btn-sm" data-receipt-zk="${escapeHtml(m.id)}">Tanda Terima</button>
                      <button type="button" class="btn btn-danger-soft btn-icon-only admin-only" data-del-zk="${escapeHtml(m.id)}" title="Hapus">${icon('trash', 'xs')}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') || '<tr><td colspan="7" class="empty-state">Belum ada data muzakki.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Daftar Penyaluran ke Mustahik -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Daftar Penyaluran Zakat ke Mustahik</h3>
          <p class="card-desc">Distribusi zakat fitrah kepada yang berhak menerima di lingkungan Masjid Al Firdaus</p>
        </div>
      </div>
      <form id="pm-add-form" class="form-grid cols-6 admin-only mb-4">
        <div class="field span-2">
          <label for="pm-nama">Nama Mustahik</label>
          <input type="text" id="pm-nama" class="input" placeholder="Nama penerima" required>
        </div>
        <div class="field">
          <label for="pm-kat">Golongan</label>
          <select id="pm-kat" class="select">
            <option>Fakir/Miskin</option><option>Yatim/Dhuafa</option><option>Amil</option><option>Fisabilillah</option>
          </select>
        </div>
        <div class="field">
          <label for="pm-beras">Beras (kg)</label>
          <input type="number" id="pm-beras" class="input tabular" step="0.5" min="0" value="2.5">
        </div>
        <div class="field">
          <label for="pm-uang">Uang (Rp)</label>
          <input type="number" id="pm-uang" class="input tabular" step="5000" min="0" value="0">
        </div>
        <div class="field" style="justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">+ Salurkan</button>
        </div>
      </form>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Nama Mustahik</th>
              <th>Kategori</th>
              <th class="text-right">Beras</th>
              <th class="text-right">Uang</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${z.penyaluran.map(p => `
              <tr>
                <td class="tabular">${formatTanggalIndo(p.tanggal)}</td>
                <td style="font-weight:700;">${escapeHtml(p.nama)}</td>
                <td><span class="badge badge-neutral">${escapeHtml(p.kategori)}</span></td>
                <td class="text-right font-mono">${Number(p.berasKg || 0).toFixed(1)} kg</td>
                <td class="text-right font-mono">${formatRupiah(p.nominalUang)}</td>
                <td>
                  <button type="button" class="badge ${p.status === 'Tersalurkan' ? 'badge-emerald' : 'badge-gold'}" style="border:0;cursor:pointer;" data-toggle-pm="${escapeHtml(p.id)}">
                    ${escapeHtml(p.status)}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderQurbanHTML(state) {
  const q = state.qurban;
  const kambingList = q.peserta.filter(p => p.jenis === 'Kambing/Domba');
  const sapiUtuhList = q.peserta.filter(p => p.jenis === 'Sapi Utuh');
  const patunganList = q.peserta.filter(p => p.jenis === 'Patungan Sapi');

  // Kelompokkan otomatis slot patungan sapi (7 nama per ekor sapi)
  const cowGroups = [];
  for (let i = 0; i < Math.max(1, Math.ceil(patunganList.length / 7)); i++) {
    cowGroups.push(patunganList.slice(i * 7, i * 7 + 7));
  }
  const totalSapiPatunganEkor = patunganList.length > 0 ? Math.ceil(patunganList.length / 7) : 0;
  const totalSapiEkor = sapiUtuhList.length + totalSapiPatunganEkor;
  const totalDana = q.peserta.reduce((s, p) => s + Number(p.nominal || 0), 0);
  const totalKupon = q.distribusi.reduce((s, d) => s + Number(d.paket || 0), 0);

  return `
    <!-- Statistik Hewan Qurban -->
    <div class="stats-grid cols-4">
      <div class="stat-card">
        <div>
          <div class="stat-label">Kambing / Domba</div>
          <div class="stat-value tabular">${kambingList.length} Ekor</div>
          <div class="stat-sub">Terdaftar shohibul qurban</div>
        </div>
        <div class="stat-icon emerald">${icon('gift', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Sapi</div>
          <div class="stat-value tabular">${totalSapiEkor} Ekor</div>
          <div class="stat-sub">${sapiUtuhList.length} utuh &bull; ${patunganList.length} slot patungan</div>
        </div>
        <div class="stat-icon gold">${icon('users', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Dana Terkumpul</div>
          <div class="stat-value tabular" style="font-size:1.3rem;">${formatRupiah(totalDana)}</div>
          <div class="stat-sub">${q.peserta.filter(p => p.status === 'Lunas').length} dari ${q.peserta.length} lunas</div>
        </div>
        <div class="stat-icon info">${icon('wallet', 'lg')}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Distribusi Paket</div>
          <div class="stat-value tabular">${totalKupon} Paket</div>
          <div class="stat-sub">${q.distribusi.length} grup kupon aktif</div>
        </div>
        <div class="stat-icon emerald">${icon('checkCircle', 'lg')}</div>
      </div>
    </div>

    <!-- Form Pendaftaran Shohibul Qurban -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">${icon('plus')} Pendaftaran Shohibul Qurban</h3>
          <p class="card-desc">Peserta Patungan Sapi (1/7 bagian) otomatis dikelompokkan 7 nama per ekor sapi</p>
        </div>
        <div class="flex-gap">
          <button type="button" id="qr-copy-report-btn" class="btn btn-wa btn-sm">${icon('whatsapp', 'xs')} Salin Laporan WA</button>
          <button type="button" id="qr-print-report-btn" class="btn btn-outline btn-sm">${icon('printer', 'xs')} Cetak Laporan</button>
        </div>
      </div>
      <form id="qr-add-form" class="form-grid cols-4">
        <div class="field span-2">
          <label for="qr-nama">Nama Shohibul Qurban</label>
          <input type="text" id="qr-nama" class="input" placeholder="Misal: Bp. Suratno bin ..." required>
        </div>
        <div class="field">
          <label for="qr-jenis">Jenis Qurban</label>
          <select id="qr-jenis" class="select">
            <option value="Patungan Sapi">Patungan Sapi (1/7)</option>
            <option value="Kambing/Domba">Kambing / Domba</option>
            <option value="Sapi Utuh">Sapi Utuh</option>
          </select>
        </div>
        <div class="field">
          <label for="qr-nominal">Nominal (Rp)</label>
          <input type="number" id="qr-nominal" class="input tabular" value="${q.estimasiHarga['Patungan Sapi']}" min="100000" step="50000" required>
        </div>
        <div class="field">
          <label for="qr-status">Status Bayar</label>
          <select id="qr-status" class="select">
            <option value="Lunas">Lunas</option>
            <option value="DP">DP</option>
            <option value="Menunggu">Menunggu</option>
          </select>
        </div>
        <div class="field span-submit" style="justify-content:flex-end;align-items:flex-end;">
          <button type="submit" class="btn btn-primary">${icon('check', 'sm')} Daftar Shohibul Qurban</button>
        </div>
      </form>
    </div>

    <!-- Pengelompokan Otomatis Patungan Sapi (7 Slot per Ekor) -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Pengelompokan Otomatis Patungan Sapi (7 Slot / Ekor)</h3>
          <p class="card-desc">Setiap ekor sapi maksimal menampung 7 nama shohibul qurban</p>
        </div>
        <span class="badge badge-gold">${patunganList.length} Nama Terdaftar</span>
      </div>
      <div class="cow-pool-grid">
        ${cowGroups.map((group, gIdx) => {
          const remaining = 7 - group.length;
          return `
            <div class="cow-pool-card">
              <div class="flex-between">
                <strong>Sapi Patungan #${gIdx + 1}</strong>
                <span class="badge ${remaining === 0 ? 'badge-emerald' : 'badge-gold'}">
                  ${remaining === 0 ? 'Kuota Penuh (7/7)' : `${group.length}/7 Terisi (Sisa ${remaining})`}
                </span>
              </div>
              <div class="cow-slots">
                ${Array.from({ length: 7 }).map((_, sIdx) => {
                  const p = group[sIdx];
                  if (!p) {
                    return `<div class="cow-slot is-empty"><span><span class="slot-num">${sIdx + 1}</span>Slot kosong — tersedia</span></div>`;
                  }
                  return `
                    <div class="cow-slot">
                      <span><span class="slot-num">${sIdx + 1}</span><strong>${escapeHtml(p.nama)}</strong></span>
                      <span class="badge ${p.status === 'Lunas' ? 'badge-emerald' : 'badge-gold'}">${escapeHtml(p.status)}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Laporan Transparan Shohibul Qurban (Printable) -->
    <div class="card" id="printable-qurban-report">
      <div class="card-header">
        <div>
          <h3 class="card-title">Daftar Shohibul Qurban & Laporan Akhir — ${escapeHtml(state.settings.namaResmi)}</h3>
          <p class="card-desc">Kambing/Domba: ${kambingList.length} &bull; Sapi Utuh: ${sapiUtuhList.length} &bull; Patungan Sapi: ${patunganList.length} slot (${totalSapiPatunganEkor} ekor)</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Shohibul Qurban</th>
              <th>Jenis</th>
              <th class="text-right">Nominal</th>
              <th>Status Pembayaran</th>
              <th class="text-center admin-only no-print">Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${q.peserta.map(p => `
              <tr>
                <td class="font-mono" style="font-size:0.74rem;font-weight:700;">${escapeHtml(p.id)}</td>
                <td><strong>${escapeHtml(p.nama)}</strong></td>
                <td><span class="badge badge-neutral">${escapeHtml(p.jenis)}</span></td>
                <td class="text-right font-mono" style="font-weight:800;">${formatRupiah(p.nominal)}</td>
                <td>
                  <button type="button" class="badge ${p.status === 'Lunas' ? 'badge-emerald' : p.status === 'DP' ? 'badge-info' : 'badge-gold'}" style="border:0;cursor:pointer;" data-toggle-qr="${escapeHtml(p.id)}" title="Klik ubah status">
                    ${escapeHtml(p.status)}
                  </button>
                </td>
                <td class="text-center admin-only no-print">
                  <button type="button" class="btn btn-danger-soft btn-icon-only" data-del-qr="${escapeHtml(p.id)}" title="Hapus">${icon('trash', 'xs')}</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Manajemen Kupon & Distribusi Daging -->
    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">Manajemen Kupon & Distribusi Daging</h3>
          <p class="card-desc">Total alokasi: <strong>${totalKupon} paket daging</strong></p>
        </div>
      </div>
      <form id="ds-add-form" class="form-grid cols-6 admin-only mb-4">
        <div class="field">
          <label for="ds-kupon">No. Kupon / Kode</label>
          <input type="text" id="ds-kupon" class="input" placeholder="AF-005" required>
        </div>
        <div class="field span-2">
          <label for="ds-penerima">Penerima / Kelompok</label>
          <input type="text" id="ds-penerima" class="input" placeholder="Misal: Warga Blok F RT 009" required>
        </div>
        <div class="field">
          <label for="ds-kat">Kategori</label>
          <select id="ds-kat" class="select">
            <option>Warga</option><option>Mustahik</option><option>Shohibul Qurban</option><option>Panitia</option>
          </select>
        </div>
        <div class="field">
          <label for="ds-paket">Jml Paket</label>
          <input type="number" id="ds-paket" class="input tabular" min="1" value="10" required>
        </div>
        <div class="field" style="justify-content:flex-end;">
          <button type="submit" class="btn btn-primary">+ Kupon</button>
        </div>
      </form>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode Kupon</th>
              <th>Kelompok / Penerima</th>
              <th>Kategori</th>
              <th class="text-center">Jumlah Paket</th>
              <th>Status Distribusi</th>
            </tr>
          </thead>
          <tbody>
            ${q.distribusi.map(d => `
              <tr>
                <td class="font-mono" style="font-weight:700;">${escapeHtml(d.nomorKupon)}</td>
                <td style="font-weight:600;">${escapeHtml(d.penerima)}</td>
                <td><span class="badge badge-neutral">${escapeHtml(d.kategori)}</span></td>
                <td class="text-center font-mono" style="font-weight:800;">${d.paket}</td>
                <td>
                  <button type="button" class="badge ${d.status === 'Tersalurkan' ? 'badge-emerald' : 'badge-gold'}" style="border:0;cursor:pointer;" data-toggle-ds="${escapeHtml(d.id)}">
                    ${escapeHtml(d.status)}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function bindZakatQurbanEvents(container) {
  container.querySelectorAll('[data-zq-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.zqTab;
      renderZakatQurban(container);
    });
  });

  // ---- Zakat Events ----
  const calcJiwa = container.querySelector('#zk-calc-jiwa');
  const calcJenis = container.querySelector('#zk-calc-jenis');
  const updateCalc = () => {
    const z = getState().zakat;
    calcState.jiwa = Math.max(1, Number(calcJiwa?.value || 1));
    calcState.jenis = calcJenis?.value || 'Uang';
    const berasTotal = (calcState.jiwa * Number(z.berasPerJiwaKg)).toFixed(1);
    const uangTotal = calcState.jiwa * Number(z.tarifUangPerJiwa);
    const lbl = container.querySelector('#zk-calc-label');
    const res = container.querySelector('#zk-calc-result');
    const sub = container.querySelector('#zk-calc-sub');
    if (lbl) lbl.textContent = `Total Zakat Fitrah (${calcState.jiwa} Jiwa)`;
    if (res) {
      res.textContent = calcState.jenis === 'Beras' ? `${berasTotal} kg Beras` : formatRupiah(uangTotal);
    }
    if (sub) {
      sub.textContent = `Setara ${berasTotal} kg beras atau ${formatRupiah(uangTotal)}`;
    }
  };
  calcJiwa?.addEventListener('input', updateCalc);
  calcJenis?.addEventListener('change', updateCalc);

  container.querySelector('#zk-tarif-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.zakat.berasPerJiwaKg = Number(container.querySelector('#zk-tarif-beras').value) || 2.5;
    state.zakat.tarifUangPerJiwa = Number(container.querySelector('#zk-tarif-uang').value) || 45000;
    saveState(true);
    showToast('Tarif zakat fitrah berhasil diperbarui!');
  });

  container.querySelector('#zk-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    const jiwa = Math.max(1, Number(container.querySelector('#zk-jiwa').value) || 1);
    const jenis = container.querySelector('#zk-jenis').value;
    state.zakat.muzakki.unshift({
      id: `ZK-${String(state.zakat.muzakki.length + 1).padStart(2, '0')}`,
      tanggal: todayISO(),
      nama: container.querySelector('#zk-nama').value.trim(),
      jumlahJiwa: jiwa,
      jenis,
      berasKg: jenis === 'Beras' ? jiwa * Number(state.zakat.berasPerJiwaKg) : 0,
      nominalUang: jenis === 'Uang' ? jiwa * Number(state.zakat.tarifUangPerJiwa) : 0,
      status: container.querySelector('#zk-status').value,
      keterangan: container.querySelector('#zk-ket').value.trim()
    });
    saveState(true);
    showToast('Data muzakki zakat fitrah berhasil dicatat!');
  });

  container.querySelectorAll('[data-toggle-zk-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = getState();
      const item = state.zakat.muzakki.find(m => m.id === btn.dataset.toggleZkStatus);
      if (!item) return;
      item.status = item.status === 'Lunas' ? 'Belum Lunas' : 'Lunas';
      saveState(true);
      showToast(`Status ${item.nama}: ${item.status}`);
    });
  });

  container.querySelectorAll('[data-del-zk]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = getState();
      state.zakat.muzakki = state.zakat.muzakki.filter(m => m.id !== btn.dataset.delZk);
      saveState(true);
      showToast('Data muzakki dihapus.');
    });
  });

  container.querySelectorAll('[data-receipt-zk]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = getState();
      const m = state.zakat.muzakki.find(x => x.id === btn.dataset.receiptZk);
      if (!m) return;
      const amountLabel = m.jenis === 'Beras' ? `${Number(m.berasKg).toFixed(1)} kg Beras` : formatRupiah(m.nominalUang);
      const waText = `Assalamu'alaikum Wr. Wb.\n*TANDA TERIMA ZAKAT FITRAH*\n*${state.settings.namaResmi}*\n\nNo. Kwitansi: ${m.id}\nTanggal: ${formatTanggalIndo(m.tanggal)}\nNama Muzakki: ${m.nama}\nJumlah Jiwa: ${m.jumlahJiwa} jiwa\nBentuk: ${m.jenis}\nTotal Zakat: *${amountLabel}*\nStatus: ${m.status}\n\n_Taqabbalallahu minna wa minkum._`;

      document.getElementById('receipt-content').innerHTML = `
        <div class="receipt-head">
          <div style="width:46px;height:46px;flex-shrink:0;">${MASJID_CONFIG.branding.customLogoUrl
            ? `<img src="${escapeHtml(MASJID_CONFIG.branding.customLogoUrl)}" alt="Logo ${escapeHtml(state.settings.namaResmi)}" style="width:100%;height:100%;object-fit:contain;">`
            : renderLogoEmblemSVG({ variant: 'print' })}</div>
          <div>
            <div style="font-size:0.7rem;font-weight:800;color:#064e3b;letter-spacing:0.08em;">UNIT PENGUMPUL ZAKAT — ${escapeHtml(state.settings.namaResmi)}</div>
            <div style="font-size:0.95rem;font-weight:800;">TANDA TERIMA ZAKAT FITRAH</div>
          </div>
        </div>
        <div style="font-size:0.84rem;display:grid;grid-template-columns:130px 1fr;gap:6px 10px;">
          <span>No. Bukti</span><strong>: ${escapeHtml(m.id)}</strong>
          <span>Tanggal</span><strong>: ${formatTanggalIndo(m.tanggal, { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
          <span>Nama Muzakki</span><strong>: ${escapeHtml(m.nama)}</strong>
          <span>Jumlah Jiwa</span><strong>: ${m.jumlahJiwa} jiwa</strong>
          <span>Bentuk / Jumlah</span><strong>: ${escapeHtml(m.jenis)} — ${amountLabel}</strong>
          <span>Status</span><strong>: ${escapeHtml(m.status)}</strong>
        </div>
        <div style="margin-top:16px;padding-top:10px;border-top:1px dashed #c8c4b8;font-size:0.76rem;color:#4f5f58;text-align:center;">
          Semoga Allah SWT menerima amal ibadah kita dan melimpahkan keberkahan. Amin.
        </div>
      `;
      document.getElementById('receipt-wa-btn').href = buildWhatsAppUrl(waText);
      document.getElementById('receipt-print-btn').onclick = () => printSection('receipt-content');
      openModal('modal-receipt');
    });
  });

  container.querySelector('#zk-copy-rekap-btn')?.addEventListener('click', () => {
    const state = getState();
    const z = state.zakat;
    const totalJiwa = z.muzakki.reduce((s, m) => s + Number(m.jumlahJiwa || 0), 0);
    const totalBeras = z.muzakki.reduce((s, m) => s + Number(m.berasKg || 0), 0);
    const totalUang = z.muzakki.reduce((s, m) => s + Number(m.nominalUang || 0), 0);
    copyToClipboard(
      `*REKAP ZAKAT FITRAH ${z.tahunHijriah}*\n*${state.settings.namaResmi}*\nTotal Muzakki: ${totalJiwa} jiwa\nTotal Beras: ${totalBeras.toFixed(1)} kg\nTotal Uang: ${formatRupiah(totalUang)}`,
      'Rekap Zakat Fitrah disalin ke clipboard!'
    );
  });

  container.querySelector('#pm-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.zakat.penyaluran.unshift({
      id: `PM-${Date.now()}`,
      tanggal: todayISO(),
      nama: container.querySelector('#pm-nama').value.trim(),
      kategori: container.querySelector('#pm-kat').value,
      berasKg: Number(container.querySelector('#pm-beras').value) || 0,
      nominalUang: Number(container.querySelector('#pm-uang').value) || 0,
      status: 'Dijadwalkan'
    });
    saveState(true);
    showToast('Data penyaluran mustahik ditambahkan!');
  });

  container.querySelectorAll('[data-toggle-pm]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = getState();
      const item = state.zakat.penyaluran.find(p => p.id === btn.dataset.togglePm);
      if (!item) return;
      item.status = item.status === 'Tersalurkan' ? 'Dijadwalkan' : 'Tersalurkan';
      saveState(true);
    });
  });

  // ---- Qurban Events ----
  const qrJenis = container.querySelector('#qr-jenis');
  const qrNominal = container.querySelector('#qr-nominal');
  qrJenis?.addEventListener('change', () => {
    const est = getState().qurban.estimasiHarga[qrJenis.value];
    if (est && qrNominal) qrNominal.value = est;
  });

  container.querySelector('#qr-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.qurban.peserta.push({
      id: `QR-${String(state.qurban.peserta.length + 1).padStart(2, '0')}`,
      tanggal: todayISO(),
      nama: container.querySelector('#qr-nama').value.trim(),
      jenis: qrJenis.value,
      nominal: Number(qrNominal.value) || 0,
      status: container.querySelector('#qr-status').value,
      kupon: qrJenis.value === 'Sapi Utuh' ? 25 : 5
    });
    saveState(true);
    showToast('Pendaftaran shohibul qurban berhasil disimpan!');
  });

  container.querySelectorAll('[data-toggle-qr]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = getState();
      const item = state.qurban.peserta.find(p => p.id === btn.dataset.toggleQr);
      if (!item) return;
      const order = ['Menunggu', 'DP', 'Lunas'];
      item.status = order[(order.indexOf(item.status) + 1) % order.length];
      saveState(true);
      showToast(`Status pembayaran ${item.nama}: ${item.status}`);
    });
  });

  container.querySelectorAll('[data-del-qr]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = getState();
      state.qurban.peserta = state.qurban.peserta.filter(p => p.id !== btn.dataset.delQr);
      saveState(true);
      showToast('Data shohibul qurban dihapus.');
    });
  });

  container.querySelector('#qr-copy-report-btn')?.addEventListener('click', () => {
    const state = getState();
    const q = state.qurban;
    const kb = q.peserta.filter(p => p.jenis === 'Kambing/Domba').length;
    const su = q.peserta.filter(p => p.jenis === 'Sapi Utuh').length;
    const ps = q.peserta.filter(p => p.jenis === 'Patungan Sapi').length;
    const dana = q.peserta.reduce((s, p) => s + Number(p.nominal || 0), 0);
    copyToClipboard(
      `*LAPORAN QURBAN ${q.tahunHijriah}*\n*${state.settings.namaResmi}*\n• Kambing/Domba: ${kb} ekor\n• Sapi Utuh: ${su} ekor\n• Patungan Sapi: ${ps} nama (${Math.ceil(ps / 7)} ekor)\n• Total Dana: ${formatRupiah(dana)}`,
      'Laporan Qurban format WhatsApp disalin!'
    );
  });

  container.querySelector('#qr-print-report-btn')?.addEventListener('click', () => {
    printSection('printable-qurban-report');
  });

  container.querySelector('#ds-add-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = getState();
    state.qurban.distribusi.push({
      id: `DS-${Date.now()}`,
      nomorKupon: container.querySelector('#ds-kupon').value.trim(),
      penerima: container.querySelector('#ds-penerima').value.trim(),
      kategori: container.querySelector('#ds-kat').value,
      paket: Number(container.querySelector('#ds-paket').value) || 1,
      status: 'Siap Ambil'
    });
    saveState(true);
    showToast('Kupon distribusi daging ditambahkan!');
  });

  container.querySelectorAll('[data-toggle-ds]').forEach(btn => {
    btn.addEventListener('click', () => {
      const state = getState();
      const item = state.qurban.distribusi.find(d => d.id === btn.dataset.toggleDs);
      if (!item) return;
      item.status = item.status === 'Tersalurkan' ? 'Siap Ambil' : 'Tersalurkan';
      saveState(true);
    });
  });
}
