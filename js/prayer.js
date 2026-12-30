/**
 * Integrasi Jadwal Sholat Kemenag RI — Wilayah Kabupaten Bekasi, Jawa Barat
 * Urutan sumber data:
 *   1. Cache bulanan di localStorage (cepat & hemat kuota)
 *   2. API MyQuran v2 (mirror Bimas Islam Kemenag RI)
 *   3. API EQuran.id v2 (mirror Bimas Islam Kemenag RI)
 *   4. Data fallback offline rujukan Kab. Bekasi (dari masjid.config.js)
 *
 * Seluruh endpoint disimpan di config/masjid.config.js agar mudah diubah takmir.
 */

import { MASJID_CONFIG } from '../config/masjid.config.js';
import { getWIBNow } from './utils.js';

const CACHE_PREFIX = 'dkm_af_prayer_cache_v1_';

export const PRAYER_META = [
  { key: 'imsak', label: 'Imsak', arab: 'الإمساك', fardhu: false },
  { key: 'subuh', label: 'Subuh', arab: 'الفجر', fardhu: true },
  { key: 'terbit', label: 'Terbit', arab: 'الشروق', fardhu: false },
  { key: 'dhuha', label: 'Dhuha', arab: 'الضحى', fardhu: false },
  { key: 'dzuhur', label: 'Dzuhur', arab: 'الظهر', fardhu: true },
  { key: 'ashar', label: 'Ashar', arab: 'العصر', fardhu: true },
  { key: 'maghrib', label: 'Maghrib', arab: 'المغرب', fardhu: true },
  { key: 'isya', label: 'Isya', arab: 'العشاء', fardhu: true }
];

const FARDHU_KEYS = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];

let currentSchedule = {
  dateIso: '',
  source: 'fallback', // 'live-myquran' | 'live-equran' | 'cache' | 'fallback'
  sourceLabel: 'Data Offline Rujukan Kemenag (Kab. Bekasi)',
  cityLabel: `${MASJID_CONFIG.prayerApi.wilayahLabel} (${MASJID_CONFIG.prayerApi.kecamatanLabel})`,
  updatedAt: null,
  times: { ...MASJID_CONFIG.prayerApi.fallbackSchedule.times },
  monthly: null
};

const listeners = new Set();

export function onPrayerScheduleUpdate(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function notify() {
  listeners.forEach(cb => cb(currentSchedule));
}

export function getPrayerSchedule() {
  return currentSchedule;
}

function normalizeTime(val) {
  if (!val) return '--:--';
  const match = /(\d{1,2}):(\d{2})/.exec(String(val));
  if (!match) return '--:--';
  return `${match[1].padStart(2, '0')}:${match[2]}`;
}

function getCacheKey(year, month) {
  const mm = String(month).padStart(2, '0');
  return `${CACHE_PREFIX}${year}-${mm}`;
}

function readCache(year, month) {
  try {
    const raw = localStorage.getItem(getCacheKey(year, month));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(year, month, payload) {
  try {
    localStorage.setItem(getCacheKey(year, month), JSON.stringify(payload));
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function resolveMyQuranCityId() {
  const cfg = MASJID_CONFIG.prayerApi.myQuran;
  const cachedIdKey = `${CACHE_PREFIX}city_id_bekasi`;
  try {
    const saved = localStorage.getItem(cachedIdKey);
    if (saved) return saved;
  } catch {
    // ignore
  }

  try {
    const json = await fetchWithTimeout(cfg.citySearchUrl, {}, 3500);
    if (json?.status && Array.isArray(json.data)) {
      const kab = json.data.find(item => /kab\.?\s*bekasi/i.test(item.lokasi || ''));
      if (kab?.id) {
        try {
          localStorage.setItem(cachedIdKey, String(kab.id));
        } catch {
          // ignore
        }
        return String(kab.id);
      }
    }
  } catch {
    // fallback ke configured cityId
  }
  return cfg.cityId;
}

async function fetchFromMyQuran(year, month) {
  const cfg = MASJID_CONFIG.prayerApi.myQuran;
  if (!cfg?.enabled) return null;
  const cityId = await resolveMyQuranCityId();
  const mm = String(month).padStart(2, '0');
  const url = cfg.monthlyUrlTemplate
    .replace('{cityId}', encodeURIComponent(cityId))
    .replace('{year}', String(year))
    .replace('{month}', mm);

  const json = await fetchWithTimeout(url);
  if (!json?.status || !Array.isArray(json?.data?.jadwal)) {
    throw new Error('Format respons MyQuran tidak valid');
  }

  const days = {};
  for (const row of json.data.jadwal) {
    const dateKey = row.date; // YYYY-MM-DD
    if (!dateKey) continue;
    days[dateKey] = {
      imsak: normalizeTime(row.imsak),
      subuh: normalizeTime(row.subuh),
      terbit: normalizeTime(row.terbit),
      dhuha: normalizeTime(row.dhuha),
      dzuhur: normalizeTime(row.dzuhur),
      ashar: normalizeTime(row.ashar),
      maghrib: normalizeTime(row.maghrib),
      isya: normalizeTime(row.isya)
    };
  }

  return {
    provider: 'live-myquran',
    providerLabel: `Live API Kemenag RI (MyQuran • ${json.data.lokasi || 'KAB. BEKASI'})`,
    cityLabel: json.data.lokasi || MASJID_CONFIG.prayerApi.wilayahLabel,
    fetchedAt: new Date().toISOString(),
    days
  };
}

async function fetchFromEquran(year, month) {
  const cfg = MASJID_CONFIG.prayerApi.equran;
  if (!cfg?.enabled) return null;
  const json = await fetchWithTimeout(cfg.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provinsi: cfg.provinsi,
      kabkota: cfg.kabkota,
      bulan: Number(month),
      tahun: Number(year)
    })
  });
  const rows = json?.data?.jadwal;
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('Format respons EQuran tidak valid');
  }
  const mm = String(month).padStart(2, '0');
  const days = {};
  for (const row of rows) {
    const dd = String(row.tanggal || '').padStart(2, '0');
    if (!dd || dd === '00') continue;
    days[`${year}-${mm}-${dd}`] = {
      imsak: normalizeTime(row.imsak),
      subuh: normalizeTime(row.subuh),
      terbit: normalizeTime(row.terbit),
      dhuha: normalizeTime(row.dhuha),
      dzuhur: normalizeTime(row.dzuhur),
      ashar: normalizeTime(row.ashar),
      maghrib: normalizeTime(row.maghrib),
      isya: normalizeTime(row.isya)
    };
  }
  return {
    provider: 'live-equran',
    providerLabel: 'Live API Kemenag RI (EQuran.id • Kab. Bekasi)',
    cityLabel: MASJID_CONFIG.prayerApi.wilayahLabel,
    fetchedAt: new Date().toISOString(),
    days
  };
}

/**
 * Muat jadwal sholat hari ini dari cache → API → fallback offline.
 * @param {boolean} forceRefresh Paksa ambil ulang dari API Kemenag.
 */
export async function loadPrayerSchedule(forceRefresh = false) {
  const now = getWIBNow();
  const cached = readCache(now.year, now.month);

  if (!forceRefresh && cached?.days?.[now.isoDate]) {
    currentSchedule = {
      dateIso: now.isoDate,
      source: 'cache',
      sourceLabel: `Cache Kemenag RI • ${cached.cityLabel || 'Kab. Bekasi'}`,
      cityLabel: `${cached.cityLabel || MASJID_CONFIG.prayerApi.wilayahLabel} (${MASJID_CONFIG.prayerApi.kecamatanLabel})`,
      updatedAt: cached.fetchedAt,
      times: cached.days[now.isoDate],
      monthly: cached.days
    };
    notify();
    return currentSchedule;
  }

  // Coba API utama (MyQuran) lalu cadangan (EQuran.id)
  let remote = null;
  try {
    remote = await fetchFromMyQuran(now.year, now.month);
  } catch {
    try {
      remote = await fetchFromEquran(now.year, now.month);
    } catch {
      remote = null;
    }
  }

  if (remote?.days?.[now.isoDate]) {
    writeCache(now.year, now.month, remote);
    currentSchedule = {
      dateIso: now.isoDate,
      source: remote.provider,
      sourceLabel: remote.providerLabel,
      cityLabel: `${remote.cityLabel} (${MASJID_CONFIG.prayerApi.kecamatanLabel})`,
      updatedAt: remote.fetchedAt,
      times: remote.days[now.isoDate],
      monthly: remote.days
    };
    notify();
    return currentSchedule;
  }

  // Fallback offline jika API tidak terjangkau
  currentSchedule = {
    dateIso: now.isoDate,
    source: 'fallback',
    sourceLabel: `Mode Offline • ${MASJID_CONFIG.prayerApi.fallbackSchedule.tanggalLabel}`,
    cityLabel: `${MASJID_CONFIG.prayerApi.wilayahLabel} (${MASJID_CONFIG.prayerApi.kecamatanLabel})`,
    updatedAt: null,
    times: { ...MASJID_CONFIG.prayerApi.fallbackSchedule.times },
    monthly: cached?.days || null
  };
  notify();
  return currentSchedule;
}

/**
 * Hitung waktu sholat berikutnya, waktu yang sedang aktif, dan countdown WIB real-time.
 */
export function computePrayerCountdown(times = currentSchedule.times) {
  const now = getWIBNow();
  const currentSec = now.hour * 3600 + now.minute * 60 + now.second;

  const list = FARDHU_KEYS.map(key => {
    const meta = PRAYER_META.find(m => m.key === key);
    const timeStr = normalizeTime(times[key]);
    const [h, m] = timeStr.split(':').map(Number);
    return {
      key,
      label: meta.label,
      time: timeStr,
      sec: Number.isFinite(h) && Number.isFinite(m) ? h * 3600 + m * 60 : -1
    };
  }).filter(p => p.sec >= 0);

  let next = list.find(p => p.sec > currentSec);
  let active = null;
  let diffSec = 0;

  if (next) {
    diffSec = next.sec - currentSec;
    const idx = list.indexOf(next);
    active = idx > 0 ? list[idx - 1] : list[list.length - 1];
  } else if (list.length > 0) {
    next = { ...list[0], tomorrow: true };
    active = list[list.length - 1];
    diffSec = (24 * 3600 - currentSec) + next.sec;
  }

  const hrs = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const secs = String(diffSec % 60).padStart(2, '0');

  return {
    now,
    next,
    active,
    diffSec,
    countdownStr: `${hrs}:${mins}:${secs}`
  };
}
