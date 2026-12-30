/**
 * Modul Template & Generator Kop Surat Resmi DKM (Siap Cetak A4 / Ekspor PDF)
 * Menyimpan draft secara otomatis di localStorage.
 */

import { MASJID_CONFIG } from '../../config/masjid.config.js';
import { icon, renderLogoEmblemSVG } from '../icons.js';
import { getState, saveState } from '../store.js';
import {
  escapeHtml,
  getHijriDateString,
  copyToClipboard,
  printSection,
  showToast
} from '../utils.js';

const TEMPLATES = {
  rapat: {
    nomor: '015/DKM-AF/XII/2026',
    lampiran: '-',
    perihal: 'Undangan Rapat Koordinasi Pengurus DKM',
    tujuan: 'Seluruh Pengurus DKM Masjid Al Firdaus',
    waktuTempat: "Sabtu, 02 Januari 2027 | Pukul 19.30 WIB (Ba'da Isya) — Ruang Utama Masjid Al Firdaus",
    isi: 'Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu Pengurus DKM Masjid Al Firdaus untuk menghadiri Rapat Koordinasi & Evaluasi Program Kerja serta persiapan kegiatan dakwah dan sosial kemasyarakatan mendatang. Mengingat pentingnya agenda tersebut, kami sangat mengharapkan kehadiran Bapak/Ibu tepat pada waktunya.'
  },
  khatib: {
    nomor: '016/DKM-AF/XII/2026',
    lampiran: '1 lembar jadwal',
    perihal: 'Permohonan Menjadi Khatib & Imam Sholat Jumat',
    tujuan: 'Yth. Ustadz H. Ahmad Fauzi, Lc.',
    waktuTempat: 'Jumat, 08 Januari 2027 | Pukul 11.45 WIB — Masjid Al Firdaus Cibarusah',
    isi: 'Sehubungan dengan jadwal pelaksanaan ibadah Sholat Jumat di Masjid Al Firdaus, bersama ini kami memohon kesediaan Bapak Ustadz untuk berkenan menjadi Khatib sekaligus Imam Sholat Jumat pada jadwal tersebut di atas. Besar harapan kami atas kesediaan Bapak Ustadz untuk menyampaikan tausiyah kepada jamaah kami.'
  },
  pengumuman: {
    nomor: '017/DKM-AF/XII/2026',
    lampiran: '-',
    perihal: 'Pengumuman Kerja Bakti & Kajian Rutin Ahad Pagi',
    tujuan: 'Seluruh Jamaah & Warga Perum Mutiara Bekasi Jaya Blok F',
    waktuTempat: "Ahad, 10 Januari 2027 | Ba'da Subuh s.d. Selesai — Halaman & Ruang Utama Masjid Al Firdaus",
    isi: "Diberitahukan kepada seluruh jamaah dan warga lingkungan RT 007/09 bahwa pada hari Ahad mendatang akan dilaksanakan Kajian Rutin Ahad Pagi (ba'da Subuh) dilanjutkan kerja bakti kebersihan lingkungan masjid. Mari bersama-sama kita makmurkan rumah Allah SWT."
  },
  donatur: {
    nomor: '018/DKM-AF/XII/2026',
    lampiran: 'Ringkasan kas',
    perihal: 'Ucapan Terima Kasih kepada Donatur & Muhsinin',
    tujuan: 'Bapak/Ibu Donatur & Muhsinin Masjid Al Firdaus',
    waktuTempat: 'Periode Desember 2026 — Sekretariat DKM Masjid Al Firdaus',
    isi: 'Atas nama Dewan Kemakmuran Masjid (DKM) Masjid Al Firdaus, kami menghaturkan terima kasih yang sebesar-besarnya atas infak, sedekah, dan wakaf yang telah Bapak/Ibu amanahkan untuk operasional, pembangunan, dan santunan umat. Semoga Allah SWT membalas dengan pahala berlipat ganda serta menjadikannya amal jariyah.'
  }
};

export function renderKopSurat(container) {
  const state = getState();
  const s = state.settings;
  const draft = state.suratDraft;
  const todayLong = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  const hijriToday = getHijriDateString(new Date());

  const tglMasehi = draft.tanggalMasehi || todayLong;
  const tglHijriah = draft.tanggalHijriah || hijriToday;

  container.innerHTML = `
    <div class="section-heading">
      <div>
        <h2>Template & Generator Kop Surat Resmi (A4)</h2>
        <p>Format resmi siap cetak atau simpan PDF tanpa ikut mencetak navigasi web — draft tersimpan otomatis</p>
      </div>
      <div class="flex-gap">
        <button type="button" id="surat-copy-wa-btn" class="btn btn-wa btn-sm">${icon('whatsapp', 'xs')} Salin ke WA</button>
        <button type="button" id="surat-print-btn" class="btn btn-primary btn-sm">${icon('printer', 'xs')} Cetak / Simpan PDF</button>
      </div>
    </div>

    <div class="surat-layout">
      <!-- Editor Panel -->
      <div class="card no-print">
        <h3 class="card-title mb-2">${icon('fileText')} Editor Surat Resmi</h3>
        <p class="card-desc mb-3">Pilih template cepat lalu sesuaikan isi surat sesuai kebutuhan sekretariat.</p>

        <div class="form-grid cols-2 mb-4" style="gap:8px;">
          <button type="button" class="btn btn-soft btn-sm" data-tpl="rapat">Undangan Rapat</button>
          <button type="button" class="btn btn-soft btn-sm" data-tpl="khatib">Undangan Khatib</button>
          <button type="button" class="btn btn-outline btn-sm" data-tpl="pengumuman">Pengumuman</button>
          <button type="button" class="btn btn-outline btn-sm" data-tpl="donatur">Terima Kasih</button>
        </div>

        <div class="form-grid" style="gap:12px;">
          <div class="form-grid cols-2" style="gap:10px;">
            <div class="field">
              <label for="sr-nomor">Nomor Surat</label>
              <input type="text" id="sr-nomor" class="input" value="${escapeHtml(draft.nomor)}">
            </div>
            <div class="field">
              <label for="sr-lampiran">Lampiran</label>
              <input type="text" id="sr-lampiran" class="input" value="${escapeHtml(draft.lampiran)}">
            </div>
          </div>

          <div class="field">
            <label for="sr-perihal">Perihal</label>
            <input type="text" id="sr-perihal" class="input" value="${escapeHtml(draft.perihal)}">
          </div>

          <div class="form-grid cols-2" style="gap:10px;">
            <div class="field">
              <label for="sr-masehi">Tanggal Masehi</label>
              <input type="text" id="sr-masehi" class="input" value="${escapeHtml(tglMasehi)}">
            </div>
            <div class="field">
              <label for="sr-hijri">Tanggal Hijriah</label>
              <input type="text" id="sr-hijri" class="input" value="${escapeHtml(tglHijriah)}">
            </div>
          </div>

          <div class="field">
            <label for="sr-tujuan">Kepada Yth.</label>
            <input type="text" id="sr-tujuan" class="input" value="${escapeHtml(draft.tujuan)}">
          </div>

          <div class="field">
            <label for="sr-waktu">Waktu & Tempat Pelaksanaan</label>
            <input type="text" id="sr-waktu" class="input" value="${escapeHtml(draft.waktuTempat)}">
          </div>

          <div class="field">
            <label for="sr-isi">Isi Surat</label>
            <textarea id="sr-isi" class="textarea" rows="6">${escapeHtml(draft.isi)}</textarea>
          </div>
        </div>
      </div>

      <!-- A4 Live Preview -->
      <div class="a4-scroll-wrap">
        <article id="printable-kop-surat" class="a4-paper">
          <div>
            <!-- KOP SURAT RESMI -->
            <header class="kop-header">
              <div class="kop-logo">${MASJID_CONFIG.branding.customLogoUrl
                ? `<img src="${escapeHtml(MASJID_CONFIG.branding.customLogoUrl)}" alt="Logo ${escapeHtml(s.namaResmi)}" style="width:100%;height:100%;object-fit:contain;">`
                : renderLogoEmblemSVG({ variant: 'print' })}</div>
              <div class="kop-text">
                <p class="kop-org">DEWAN KEMAKMURAN MASJID (DKM)</p>
                <h3 class="kop-name">MASJID AL FIRDAUS</h3>
                <p class="kop-address">${escapeHtml(s.alamatLengkap)}</p>
                <p class="kop-contact">WhatsApp / Sekretariat: ${escapeHtml(s.whatsappDisplay)}</p>
              </div>
            </header>
            <div class="kop-divider" aria-hidden="true"></div>

            <!-- Metadata & Tanggal -->
            <div class="surat-meta-row">
              <table class="surat-meta-table">
                <tr>
                  <td>Nomor</td>
                  <td>:</td>
                  <td id="pv-nomor" style="font-weight:700;">${escapeHtml(draft.nomor)}</td>
                </tr>
                <tr>
                  <td>Lampiran</td>
                  <td>:</td>
                  <td id="pv-lampiran">${escapeHtml(draft.lampiran)}</td>
                </tr>
                <tr>
                  <td>Perihal</td>
                  <td>:</td>
                  <td id="pv-perihal" style="font-weight:700;">${escapeHtml(draft.perihal)}</td>
                </tr>
              </table>
              <div class="surat-dates-right">
                <div>Bekasi, <span id="pv-masehi">${escapeHtml(tglMasehi)}</span></div>
                <div class="hijri" id="pv-hijri">${escapeHtml(tglHijriah)}</div>
              </div>
            </div>

            <!-- Tujuan -->
            <div class="surat-tujuan">
              <div>Kepada Yth.</div>
              <strong id="pv-tujuan">${escapeHtml(draft.tujuan)}</strong>
              <div>di Tempat</div>
            </div>

            <!-- Isi Surat -->
            <div class="surat-body">
              <p class="surat-salam">Assalamu'alaikum Warahmatullahi Wabarakatuh,</p>
              <p id="pv-isi" style="white-space:pre-line;margin:0 0 12px;">${escapeHtml(draft.isi)}</p>

              <div class="surat-schedule-box">
                <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.08em;font-weight:800;color:#064e3b;margin-bottom:3px;">Waktu &amp; Tempat Pelaksanaan</div>
                <div id="pv-waktu" style="font-weight:700;">${escapeHtml(draft.waktuTempat)}</div>
              </div>

              <p style="margin:12px 0;">Demikian surat ini kami sampaikan. Atas perhatian, dukungan, dan kehadirannya kami ucapkan <em>Jazakumullahu Khairan Katsiran</em>.</p>
              <p class="surat-salam" style="margin:14px 0 0;">Wassalamu'alaikum Warahmatullahi Wabarakatuh.</p>
            </div>
          </div>

          <!-- Blok Tanda Tangan Resmi -->
          <div class="surat-ttd-grid">
            <div>
              <div>Mengetahui,</div>
              <strong>Ketua DKM Masjid Al Firdaus</strong>
              <div class="surat-ttd-space">(tanda tangan &amp; stempel)</div>
              <p class="surat-ttd-name">Bp. Sutrisno</p>
            </div>
            <div>
              <div>Hormat Kami,</div>
              <strong>Sekretaris DKM Masjid Al Firdaus</strong>
              <div class="surat-ttd-space">(tanda tangan)</div>
              <p class="surat-ttd-name">Bp. Budi Sulistiyanto</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  `;

  const syncFields = () => {
    const state = getState();
    const d = state.suratDraft;
    d.nomor = container.querySelector('#sr-nomor').value;
    d.lampiran = container.querySelector('#sr-lampiran').value;
    d.perihal = container.querySelector('#sr-perihal').value;
    d.tanggalMasehi = container.querySelector('#sr-masehi').value;
    d.tanggalHijriah = container.querySelector('#sr-hijri').value;
    d.tujuan = container.querySelector('#sr-tujuan').value;
    d.waktuTempat = container.querySelector('#sr-waktu').value;
    d.isi = container.querySelector('#sr-isi').value;

    container.querySelector('#pv-nomor').textContent = d.nomor;
    container.querySelector('#pv-lampiran').textContent = d.lampiran;
    container.querySelector('#pv-perihal').textContent = d.perihal;
    container.querySelector('#pv-masehi').textContent = d.tanggalMasehi;
    container.querySelector('#pv-hijri').textContent = d.tanggalHijriah;
    container.querySelector('#pv-tujuan').textContent = d.tujuan;
    container.querySelector('#pv-waktu').textContent = d.waktuTempat;
    container.querySelector('#pv-isi').textContent = d.isi;
    saveState(false);
  };

  ['#sr-nomor', '#sr-lampiran', '#sr-perihal', '#sr-masehi', '#sr-hijri', '#sr-tujuan', '#sr-waktu', '#sr-isi'].forEach(sel => {
    container.querySelector(sel)?.addEventListener('input', syncFields);
  });

  container.querySelectorAll('[data-tpl]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tpl = TEMPLATES[btn.dataset.tpl];
      if (!tpl) return;
      container.querySelector('#sr-nomor').value = tpl.nomor;
      container.querySelector('#sr-lampiran').value = tpl.lampiran;
      container.querySelector('#sr-perihal').value = tpl.perihal;
      container.querySelector('#sr-tujuan').value = tpl.tujuan;
      container.querySelector('#sr-waktu').value = tpl.waktuTempat;
      container.querySelector('#sr-isi').value = tpl.isi;
      syncFields();
      showToast('Template surat resmi diterapkan!');
    });
  });

  container.querySelector('#surat-print-btn')?.addEventListener('click', () => {
    printSection('printable-kop-surat');
  });

  container.querySelector('#surat-copy-wa-btn')?.addEventListener('click', () => {
    const d = getState().suratDraft;
    const text = `*DEWAN KEMAKMURAN MASJID (DKM)*
*MASJID AL FIRDAUS*
${s.alamatLengkap}
--------------------------------
Nomor    : ${d.nomor}
Lampiran : ${d.lampiran}
Perihal  : *${d.perihal}*
Tanggal  : ${d.tanggalMasehi} / ${d.tanggalHijriah}

Kepada Yth.
*${d.tujuan}*

_Assalamu'alaikum Wr. Wb._

${d.isi}

*Waktu & Tempat:* ${d.waktuTempat}

Demikian kami sampaikan. _Jazakumullahu Khairan Katsiran._
_Wassalamu'alaikum Wr. Wb._

*Ketua DKM:* Bp. Sutrisno
*Sekretaris:* Bp. Budi Sulistiyanto`;
    copyToClipboard(text, 'Teks surat resmi berhasil disalin untuk WhatsApp!');
  });
}
