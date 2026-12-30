/**
 * Fungsi Utilitas Bersama — Format Rupiah, Tanggal Indonesia/Hijriah,
 * WhatsApp Deep Link, Toast, Confirm Modal, Clipboard & Sanitasi HTML.
 */

import { MASJID_CONFIG } from '../config/masjid.config.js';
import { icon } from './icons.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num);
}

export function formatTanggalIndo(dateStr, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!dateStr) return '-';
  // Hindari pergeseran timezone untuk format YYYY-MM-DD
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const d = parts ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) : new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', opts);
}

export function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWIBNow() {
  // Hitung komponen waktu berdasarkan zona Asia/Jakarta (WIB, UTC+7)
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: MASJID_CONFIG.prayerApi.timezone || 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const map = {};
  for (const part of fmt.formatToParts(now)) {
    map[part.type] = part.value;
  }
  const hour = map.hour === '24' ? '00' : map.hour;
  return {
    dateObj: now,
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(hour),
    minute: Number(map.minute),
    second: Number(map.second),
    hourStr: hour,
    minuteStr: map.minute,
    secondStr: map.second,
    isoDate: `${map.year}-${map.month}-${map.day}`,
    timeStr: `${hour}:${map.minute}:${map.second}`
  };
}

export function getMasehiDateString(dateObj = new Date()) {
  return dateObj.toLocaleDateString('id-ID', {
    timeZone: MASJID_CONFIG.prayerApi.timezone || 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

const HIJRI_MONTHS_ID = [
  'Muharram', 'Safar', "Rabi'ul Awal", "Rabi'ul Akhir",
  'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban",
  'Ramadhan', 'Syawal', 'Dzulqaidah', 'Dzulhijjah'
];

/**
 * Konversi tanggal Masehi → Hijriah otomatis.
 * Mengutamakan Intl.DateTimeFormat kalender islamic-umalqura, dengan fallback algoritmik Tabular.
 */
export function getHijriDateString(dateObj = new Date()) {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      timeZone: MASJID_CONFIG.prayerApi.timezone || 'Asia/Jakarta',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
    const parts = {};
    for (const p of formatter.formatToParts(dateObj)) {
      parts[p.type] = p.value;
    }
    const day = Number(parts.day);
    const monthIdx = Number(parts.month) - 1;
    const year = parts.year?.replace(/\D/g, '');
    if (day && monthIdx >= 0 && monthIdx < 12 && year) {
      return `${day} ${HIJRI_MONTHS_ID[monthIdx]} ${year} H`;
    }
  } catch {
    // lanjut ke fallback algoritmik
  }

  // Fallback konversi Julian Day → Hijriah (Kuwaiti / tabular)
  const jd = Math.floor(dateObj.getTime() / 86400000) + 2440588;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return `${day} ${HIJRI_MONTHS_ID[(month - 1 + 12) % 12]} ${year} H`;
}

export function buildWhatsAppUrl(message) {
  const num = MASJID_CONFIG.identitas.whatsappNumber;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

export async function copyToClipboard(text, successMsg = 'Berhasil disalin ke clipboard!') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      showToast(successMsg, 'success');
      return true;
    }
  } catch {
    // fallback execCommand
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
    showToast(ok ? successMsg : 'Gagal menyalin teks.', ok ? 'success' : 'error');
  } catch {
    showToast('Browser tidak mendukung salin otomatis.', 'error');
  }
  document.body.removeChild(textarea);
  return ok;
}

export function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.innerHTML = `${icon(type === 'error' ? 'alert' : type === 'info' ? 'clock' : 'checkCircle', 'toast__icon')}<span>${escapeHtml(message)}</span>`;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-visible'));

  setTimeout(() => {
    el.classList.remove('is-visible');
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

export function openConfirmModal({ title = 'Konfirmasi', description = 'Apakah Anda yakin?', confirmLabel = 'Ya, Lanjutkan', onConfirm }) {
  const modal = document.getElementById('modal-confirm');
  if (!modal) {
    if (window.confirm(description)) onConfirm?.();
    return;
  }
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-desc').textContent = description;
  const btn = document.getElementById('confirm-yes-btn');
  btn.textContent = confirmLabel;
  btn.onclick = () => {
    closeModal('modal-confirm');
    onConfirm?.();
  };
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

export function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('is-open');
  el.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

export function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('is-open');
  el.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.modal.is-open')) {
    document.body.classList.remove('modal-open');
  }
}

export function printSection(elementId, bodyClass = 'print-mode-active') {
  const target = document.getElementById(elementId);
  if (!target) return;
  document.querySelectorAll('.print-target').forEach(el => el.classList.remove('print-target'));
  target.classList.add('print-target');
  document.body.classList.add(bodyClass);
  window.print();
  // Bersihkan kelas setelah dialog print selesai/ditutup
  setTimeout(() => {
    target.classList.remove('print-target');
    document.body.classList.remove(bodyClass);
  }, 400);
}
