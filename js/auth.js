/**
 * Modul Autentikasi Sederhana Admin Takmir (Client-Side SHA-256)
 * -------------------------------------------------------------------------
 * Catatan keamanan: karena web ini bersifat statis (HTML/CSS/JS di Netlify),
 * password ini berfungsi mencegah akses/edit tidak sengaja oleh jamaah.
 * Hash SHA-256 menjaga agar password asli tidak tertulis terang-terangan
 * di dalam repository GitHub.
 */

import { MASJID_CONFIG } from '../config/masjid.config.js';

const SESSION_KEY = 'dkm_af_admin_session_v1';
const LOCAL_PW_KEY = 'dkm_af_custom_admin_passwords_v1';

/**
 * Hitung hash SHA-256 (huruf kecil hex) dari teks password.
 * Menggunakan Web Crypto API (HTTPS Netlify / localhost), dengan fallback JS murni.
 */
export async function sha256Hex(text) {
  const input = String(text ?? '');
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(input);
}

// Fallback SHA-256 sederhana khusus konteks non-HTTPS lokal
function sha256Fallback(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let i, j;
  let result = '';
  const words = [];
  const asciiBitLength = ascii.length * 8;
  let hash = sha256Fallback.h = sha256Fallback.h || [];
  const k = sha256Fallback.k = sha256Fallback.k || [];
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  ascii += '\x80';
  while (ascii.length % 64 - 56) ascii += '\x00';
  for (i = 0; i < ascii.length; i++) {
    j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  for (j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const oldHash = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 = hash[7]
        + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
        + ((e & hash[5]) ^ ((~e) & hash[6]))
        + k[i]
        + (w[i] = (i < 16) ? w[i] : (
          w[i - 16]
          + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
          + w[i - 7]
          + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
        ) | 0);
      const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
        + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

export function isAuthEnabled() {
  return Boolean(MASJID_CONFIG.adminAuth?.enabled);
}

export function getLocalAccounts() {
  try {
    const raw = localStorage.getItem(LOCAL_PW_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveLocalAccounts(list) {
  try {
    localStorage.setItem(LOCAL_PW_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn('Gagal menyimpan password lokal:', err);
  }
}

export function getAllAccounts() {
  const cfgList = (MASJID_CONFIG.adminAuth?.accounts || []).map((a, idx) => ({
    ...a,
    id: `cfg-${idx}`,
    source: 'config'
  }));
  const localList = getLocalAccounts().map(a => ({
    ...a,
    source: 'local'
  }));
  return [...cfgList, ...localList];
}

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const sess = JSON.parse(raw);
    if (!sess?.expiresAt || Date.now() > sess.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return sess;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  if (!isAuthEnabled()) return true;
  return Boolean(getAdminSession());
}

export function clearAdminSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

/**
 * Verifikasi input password terhadap akun config & akun lokal (SHA-256 atau plain).
 */
export async function verifyAdminPassword(inputPassword) {
  const pwd = String(inputPassword ?? '').trim();
  if (!pwd) return null;
  const inputHash = await sha256Hex(pwd);
  const accounts = getAllAccounts();

  for (const acc of accounts) {
    const hasHash = Boolean(acc.passwordHash && String(acc.passwordHash).trim());
    const matched = hasHash
      ? inputHash === String(acc.passwordHash).trim().toLowerCase()
      : Boolean(acc.password) && pwd === String(acc.password);

    if (matched) {
      const minutes = Number(MASJID_CONFIG.adminAuth?.sessionMinutes) || 120;
      const session = {
        nama: acc.nama || 'Admin DKM',
        jabatan: acc.jabatan || 'Pengurus',
        source: acc.source,
        loggedInAt: Date.now(),
        expiresAt: Date.now() + minutes * 60 * 1000
      };
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {
        // ignore
      }
      return session;
    }
  }
  return null;
}

/**
 * Tambah akun password lokal di browser ini (tersimpan sebagai hash SHA-256).
 */
export async function addLocalAdminAccount({ nama, jabatan, password }) {
  const hash = await sha256Hex(password);
  const list = getLocalAccounts();
  const entry = {
    id: `local-${Date.now()}`,
    nama: nama.trim() || 'Admin Tambahan',
    jabatan: jabatan.trim() || 'Takmir',
    passwordHash: hash,
    password: ''
  };
  list.push(entry);
  saveLocalAccounts(list);
  return entry;
}

export function removeLocalAdminAccount(id) {
  const next = getLocalAccounts().filter(a => a.id !== id);
  saveLocalAccounts(next);
}

/**
 * Buat potongan kode siap salin untuk ditempel di config/masjid.config.js (GitHub).
 */
export function buildAccountConfigSnippet({ nama, jabatan, passwordHash }) {
  const safeNama = String(nama || 'Admin Baru').replaceAll("'", "\\'");
  const safeJab = String(jabatan || 'Pengurus DKM').replaceAll("'", "\\'");
  return `{
  nama: '${safeNama}',
  jabatan: '${safeJab}',
  passwordHash: '${passwordHash}',
  password: ''
},`;
}
