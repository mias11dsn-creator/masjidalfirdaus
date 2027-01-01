/**
 * Koleksi Ikon SVG Minimalis (tanpa ketergantungan CDN eksternal)
 * + Logo Vektor Orisinal DKM MASJID AL FIRDAUS
 * + Template QRIS SVG Profesional (dapat diganti PNG asli di config)
 */

const ICON_PATHS = {
  home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6a3 3 0 0 1 6 0v6"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14" r="1.2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  tv: '<rect x="2" y="7" width="20" height="13" rx="2"/><polyline points="17 2 12 7 7 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  play: '<polygon points="6 4 20 12 6 20 6 4"/>',
  pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
  chevronRight: '<polyline points="9 18 15 12 9 6"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  trendUp: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  trendDown: '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>',
  arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  mapPin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  rotate: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
  wifiOff: '<line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  volume2: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  volumeX: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
  headphones: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};

export function icon(name, className = '') {
  const path = ICON_PATHS[name] || ICON_PATHS.check;
  return `<svg class="svg-icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

/**
 * Logo Vektor Orisinal: DKM MASJID AL FIRDAUS
 * Menggabungkan bingkai bintang delapan (Rub el Hizb) geometris Islami,
 * siluet kubah masjid & dua menara ramping, lengkungan mihrab, dan bulan sabit emas.
 */
export function renderLogoEmblemSVG({ className = '', variant = 'dark' } = {}) {
  const isPrint = variant === 'print';
  const bg = isPrint ? '#064e3b' : '#053e31';
  const ringGold = isPrint ? '#b8860b' : '#e0be68';
  const innerStroke = isPrint ? '#d4af37' : '#f2dca0';
  const archFill = isPrint ? '#fdfbf5' : '#fbf8f1';

  return `
    <svg class="brand-emblem ${className}" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Logo DKM Masjid Al Firdaus">
      <defs>
        <linearGradient id="afGold-${variant}" x1="12" y1="8" x2="68" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f5e2a8"/>
          <stop offset="50%" stop-color="${ringGold}"/>
          <stop offset="100%" stop-color="#a87f24"/>
        </linearGradient>
        <linearGradient id="afEmerald-${variant}" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#0b6b51"/>
          <stop offset="100%" stop-color="${bg}"/>
        </linearGradient>
      </defs>
      <!-- Rub el Hizb (bintang geometris 8 sudut) -->
      <rect x="14" y="14" width="52" height="52" rx="6" transform="rotate(45 40 40)" fill="url(#afEmerald-${variant})" stroke="url(#afGold-${variant})" stroke-width="2.2"/>
      <rect x="15" y="15" width="50" height="50" rx="6" fill="url(#afEmerald-${variant})" stroke="url(#afGold-${variant})" stroke-width="1.8"/>
      <!-- Bingkai dalam melingkar -->
      <circle cx="40" cy="40" r="24.5" stroke="${innerStroke}" stroke-width="0.9" stroke-opacity="0.45"/>
      <!-- Bulan sabit emas di atas kubah -->
      <path d="M40 16.5c-2.1 0-3.8 1.6-3.8 3.6 0 1.4.8 2.6 2 3.2-1.8-.3-3.1-1.9-3.1-3.7 0-2.1 1.7-3.8 3.9-3.8.5 0 1 .1 1.4.3-.1-.1-.2-.1-.4-.1z" fill="url(#afGold-${variant})"/>
      <circle cx="41.8" cy="18.6" r="1.15" fill="url(#afGold-${variant})"/>
      <line x1="40" y1="22.8" x2="40" y2="26.2" stroke="url(#afGold-${variant})" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Kubah Utama Minimalis -->
      <path d="M40 25.5C32.2 29.2 28.5 34.5 28.5 40.5h23c0-6-3.7-11.3-11.5-15Z" fill="${archFill}" fill-opacity="0.96"/>
      <!-- Garis ornament kubah -->
      <path d="M40 25.5c-3.5 4-5.2 9-5.2 15M40 25.5c3.5 4 5.2 9 5.2 15" stroke="url(#afEmerald-${variant})" stroke-width="0.9" stroke-opacity="0.28"/>
      <!-- Dua Menara Ramping Simetris -->
      <path d="M21.5 33.5h4.2V55h-4.2zM54.3 33.5h4.2V55h-4.2z" fill="url(#afGold-${variant})"/>
      <path d="M21 33.5l2.6-5.2 2.6 5.2h-5.2zM53.8 33.5l2.6-5.2 2.6 5.2h-5.2z" fill="${archFill}"/>
      <!-- Band emas di bawah kubah -->
      <rect x="25.5" y="40.5" width="29" height="2.4" rx="1.2" fill="url(#afGold-${variant})"/>
      <!-- Tubuh Bangunan & Lengkungan Mihrab -->
      <path d="M26.5 42.9h27V55h-27z" fill="${archFill}" fill-opacity="0.95"/>
      <path d="M35.2 55v-6.2c0-2.9 2.2-4.7 4.8-5.8 2.6 1.1 4.8 2.9 4.8 5.8V55h-9.6Z" fill="url(#afEmerald-${variant})"/>
      <path d="M30 55v-4.2a1.7 1.7 0 0 1 3.4 0V55H30zM46.6 55v-4.2a1.7 1.7 0 0 1 3.4 0V55h-3.4z" fill="url(#afEmerald-${variant})" fill-opacity="0.8"/>
      <!-- Pondasi garis emas -->
      <rect x="18" y="55" width="44" height="2.6" rx="1.3" fill="url(#afGold-${variant})"/>
    </svg>
  `;
}

/**
 * Placeholder QRIS SVG Tajam & Profesional (mudah diganti gambar PNG asli via config)
 */
export function renderQrisSvgPlaceholder() {
  return `
    <svg class="qris-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QRIS DKM Masjid Al Firdaus (Placeholder)">
      <rect width="120" height="120" rx="8" fill="#FFFFFF"/>
      <!-- Finder Top-Left -->
      <rect x="8" y="8" width="28" height="28" rx="3" fill="none" stroke="#0f172a" stroke-width="5"/>
      <rect x="16" y="16" width="12" height="12" rx="1.5" fill="#0f172a"/>
      <!-- Finder Top-Right -->
      <rect x="84" y="8" width="28" height="28" rx="3" fill="none" stroke="#0f172a" stroke-width="5"/>
      <rect x="92" y="16" width="12" height="12" rx="1.5" fill="#0f172a"/>
      <!-- Finder Bottom-Left -->
      <rect x="8" y="84" width="28" height="28" rx="3" fill="none" stroke="#0f172a" stroke-width="5"/>
      <rect x="16" y="92" width="12" height="12" rx="1.5" fill="#0f172a"/>
      <!-- Matrix Modules -->
      <g fill="#0f172a">
        <rect x="44" y="8" width="7" height="7"/><rect x="56" y="8" width="7" height="7"/><rect x="68" y="8" width="7" height="7"/>
        <rect x="44" y="20" width="7" height="12"/><rect x="56" y="24" width="14" height="7"/>
        <rect x="8" y="44" width="12" height="7"/><rect x="26" y="44" width="7" height="7"/><rect x="14" y="56" width="12" height="7"/>
        <rect x="8" y="68" width="7" height="7"/><rect x="22" y="68" width="14" height="7"/>
        <rect x="84" y="44" width="7" height="14"/><rect x="96" y="44" width="16" height="7"/><rect x="96" y="56" width="7" height="7"/><rect x="108" y="56" width="4" height="14"/>
        <rect x="44" y="84" width="12" height="7"/><rect x="62" y="84" width="7" height="14"/><rect x="74" y="84" width="14" height="7"/>
        <rect x="94" y="80" width="18" height="7"/><rect x="44" y="96" width="7" height="16"/><rect x="56" y="102" width="14" height="10"/>
        <rect x="76" y="96" width="12" height="7"/><rect x="94" y="94" width="8" height="18"/><rect x="106" y="94" width="6" height="8"/><rect x="106" y="106" width="6" height="6"/>
      </g>
      <!-- Center Brand Emblem -->
      <rect x="44" y="44" width="32" height="32" rx="7" fill="#064e3b" stroke="#d4af37" stroke-width="2"/>
      <path d="M60 51c-4.5 2.4-7 5.8-7 9.8h14c0-4-2.5-7.4-7-9.8Z" fill="#f8f5ec"/>
      <rect x="51" y="61.5" width="18" height="2" rx="1" fill="#d4af37"/>
      <rect x="53" y="64" width="14" height="5" rx="0.8" fill="#f8f5ec"/>
      <path d="M58 69v-3a2 2 0 0 1 4 0v3h-4Z" fill="#064e3b"/>
    </svg>
  `;
}
