/**
 * Manajemen State & Penyimpanan localStorage Terpusat
 * Menyimpan perubahan kas, konfirmasi infak, zakat fitrah, qurban,
 * jadwal petugas Jumat, kajian, rotasi imam, galeri, draft surat, dan preferensi tema.
 */

import { MASJID_CONFIG } from '../config/masjid.config.js';
import { todayISO } from './utils.js';

const STORAGE_KEY = 'dkm_masjid_al_firdaus_state_v2';
const THEME_KEY = 'dkm_masjid_al_firdaus_theme';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function buildDefaultState() {
  return {
    settings: {
      namaResmi: MASJID_CONFIG.identitas.namaResmi,
      namaPendek: MASJID_CONFIG.identitas.namaPendek,
      alamatLengkap: MASJID_CONFIG.identitas.alamatLengkap,
      whatsappDisplay: MASJID_CONFIG.identitas.whatsappDisplay,
      whatsappNumber: MASJID_CONFIG.identitas.whatsappNumber,
      rekeningBank: MASJID_CONFIG.branding.rekening.bank,
      rekeningNomor: MASJID_CONFIG.branding.rekening.nomor,
      rekeningAtasNama: MASJID_CONFIG.branding.rekening.atasNama,
      runningText: MASJID_CONFIG.identitas.runningText
    },
    kas: {
      terakhirDiperbarui: MASJID_CONFIG.kasAwal.terakhirDiperbarui,
      transaksi: clone(MASJID_CONFIG.kasAwal.transaksi)
    },
    infakKonfirmasi: clone(MASJID_CONFIG.infakKonfirmasiAwal),
    petugasJumat: clone(MASJID_CONFIG.petugasJumat),
    kajianRutin: clone(MASJID_CONFIG.kajianRutin),
    rotasiImam: clone(MASJID_CONFIG.rotasiImam),
    galeri: clone(MASJID_CONFIG.galeri),
    zakat: {
      berasPerJiwaKg: MASJID_CONFIG.zakat.berasPerJiwaKg,
      tarifUangPerJiwa: MASJID_CONFIG.zakat.tarifUangPerJiwa,
      tahunHijriah: MASJID_CONFIG.zakat.tahunHijriah,
      muzakki: clone(MASJID_CONFIG.zakat.muzakkiAwal),
      penyaluran: clone(MASJID_CONFIG.zakat.penyaluranAwal)
    },
    qurban: {
      tahunHijriah: MASJID_CONFIG.qurban.tahunHijriah,
      estimasiHarga: clone(MASJID_CONFIG.qurban.estimasiHarga),
      peserta: clone(MASJID_CONFIG.qurban.pesertaAwal),
      distribusi: clone(MASJID_CONFIG.qurban.distribusiAwal)
    },
    jamaah: clone(MASJID_CONFIG.jamaahAwal),
    inventaris: clone(MASJID_CONFIG.inventarisAwal),
    suratDraft: clone(MASJID_CONFIG.suratDefault)
  };
}

let state = loadState();
const listeners = new Set();

function loadState() {
  const defaults = buildDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      kas: { ...defaults.kas, ...(parsed.kas || {}) },
      zakat: { ...defaults.zakat, ...(parsed.zakat || {}) },
      qurban: { ...defaults.qurban, ...(parsed.qurban || {}) },
      suratDraft: { ...defaults.suratDraft, ...(parsed.suratDraft || {}) }
    };
  } catch {
    return defaults;
  }
}

export function getState() {
  return state;
}

export function saveState(notify = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Tidak dapat menyimpan state ke localStorage:', err);
  }
  if (notify) {
    listeners.forEach(fn => fn(state));
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetState() {
  state = buildDefaultState();
  saveState(true);
}

export function touchKasUpdated() {
  state.kas.terakhirDiperbarui = todayISO();
}

export function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    return 'light';
  }
}

export function setStoredTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

/**
 * Helper kalkulasi saldo kas Masjid (total & per pos + bulan ini)
 */
export function calculateKasSummary() {
  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();

  const posStats = {
    Operasional: { masuk: 0, keluar: 0, saldo: 0 },
    Pembangunan: { masuk: 0, keluar: 0, saldo: 0 },
    'Anak Yatim': { masuk: 0, keluar: 0, saldo: 0 },
    Umum: { masuk: 0, keluar: 0, saldo: 0 }
  };

  let totalMasuk = 0;
  let totalKeluar = 0;
  let masukBulanIni = 0;
  let keluarBulanIni = 0;

  for (const trx of state.kas.transaksi) {
    const nom = Number(trx.nominal) || 0;
    const pos = posStats[trx.pos] ? trx.pos : 'Operasional';
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trx.tanggal || '');
    const isThisMonth = parts
      ? Number(parts[1]) === curYear && Number(parts[2]) - 1 === curMonth
      : true;

    if (trx.jenis === 'Pemasukan') {
      totalMasuk += nom;
      posStats[pos].masuk += nom;
      posStats[pos].saldo += nom;
      if (isThisMonth) masukBulanIni += nom;
    } else {
      totalKeluar += nom;
      posStats[pos].keluar += nom;
      posStats[pos].saldo -= nom;
      if (isThisMonth) keluarBulanIni += nom;
    }
  }

  return {
    totalMasuk,
    totalKeluar,
    totalSaldo: totalMasuk - totalKeluar,
    masukBulanIni,
    keluarBulanIni,
    posStats,
    terakhirDiperbarui: state.kas.terakhirDiperbarui
  };
}
