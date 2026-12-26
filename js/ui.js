// ============ SHARED UI: line icons, notices, confirm sheet ============
const ICON_PATHS = {
  fajr: '<path d="M3 18h18M6 22h12M7.5 18a4.5 4.5 0 0 1 9 0M12 3v6M9 6l3-3 3 3M4.5 12.5l1.4 1M19.5 12.5l-1.4 1"/>',
  sunrise: '<path d="M3 18h18M7.5 18a4.5 4.5 0 0 1 9 0M12 6v3M5 10l1.8 1.8M19 10l-1.8 1.8M6 22h12"/>',
  dhuhr: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
  asr: '<circle cx="9" cy="9" r="3.6"/><path d="M9 2v1.8M2 9h1.8M4 4l1.3 1.3M14 4l-1.3 1.3M4 14l1.3-1.3M9.5 19.5h8.2a3.3 3.3 0 0 0 .3-6.6 4.8 4.8 0 0 0-9 1.4 2.7 2.7 0 0 0 .5 5.2z"/>',
  maghrib: '<path d="M3 18h18M7.5 18a4.5 4.5 0 0 1 9 0M12 3v6M9 6.5L12 9.500l3-3M6 22h12M4.500 12.500l1.400 1M19.500 12.500l-1.400 1"/>',
  isha: '<path d="M20 14.200A8.300 8.300 0 1 1 10.200 3.600a6.600 6.600 0 0 0 9.800 10.600z"/><path d="M17 3.500v3.600M15.200 5.300h3.600"/>',
  witr: '<path d="M12 3l2.300 5.600 6 .5-4.600 3.900 1.400 5.900L12 15.700l-5.100 3.200L8.300 13 3.700 9.100l6-.5z"/>',
  mat: '<path d="M6 21V10c0-4 3-5.500 6-8 3 2.500 6 4 6 8v11zM9 21v-8.500c0-2 1.500-2.900 3-4 1.500 1.100 3 2 3 4V21M4 21h16"/>',
  quran: '<path d="M12 6.500C10 4.800 7 4.200 3 4.500v13c4-.300 7 .3 9 2 2-1.700 5-2.300 9-2v-13c-4-.300-7 .3-9 2zM12 6.500v13M6 8.500c1.300 0 2.300.2 3.300.6M6 12c1.300 0 2.300.2 3.300.6M18 8.500c-1.300 0-2.300.2-3.300.6M18 12c-1.300 0-2.300.2-3.300.6"/>',
  masjid: '<path d="M6.500 21v-7.500h11V21M6 13.500h12c.8-3.500-2.500-5-6-8-3.500 3-6.800 4.500-6 8zM12 5.500V2.500M3 21V9l1-1.800L5 9v12M19 21V9l1-1.800L21 9v12M2 21h20M10.300 21v-2.600c0-1 .8-1.500 1.700-2.200.9.700 1.700 1.200 1.700 2.200V21"/>',
  tasbeeh: '<circle cx="12" cy="3.600" r="1.600"/><circle cx="6.700" cy="5.800" r="1.600"/><circle cx="4" cy="10.500" r="1.600"/><circle cx="6.200" cy="15.200" r="1.600"/><circle cx="17.300" cy="5.800" r="1.600"/><circle cx="20" cy="10.500" r="1.600"/><circle cx="17.800" cy="15.200" r="1.600"/><circle cx="12" cy="16.800" r="1.600"/><path d="M12 18.400V22M10.500 22h3"/>',
  qaza: '<rect x="4" y="4.500" width="16" height="16.500" rx="2.500"/><path d="M4 9.500h16M8 2.500v4M16 2.500v4M8.500 15l2.400 2.400 4.600-4.600"/>',
  moon: '<path d="M20 14.200A8.300 8.300 0 1 1 10.200 3.600a6.600 6.600 0 0 0 9.800 10.600z"/>',
  pin: '<path d="M12 21.500c4.500-4.700 6.800-8.300 6.800-11.200a6.800 6.800 0 0 0-13.600 0c0 2.900 2.300 6.500 6.800 11.200z"/><circle cx="12" cy="10.200" r="2.500"/>',
  bell: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4M12 5V3"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.300-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.300 4L20 15M20 20v-5h-5"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  down: '<path d="M6 9.500l6 6 6-6"/>',
  left: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  right: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>',
  route: '<path d="M4 20L20 4M20 4h-7M20 4v7"/>',
  scroll: '<path d="M7 4h11v13.500a2.500 2.500 0 0 1-2.500 2.500H6.500M7 4a2.500 2.500 0 0 0-2.500 2.500V8H7M7 4v13.500A2.500 2.500 0 0 1 4.500 20M10 9h5M10 13h5"/>'
};

function icon(name, size = 24) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let noticeTimer = null;
function notify(msg) {
  const el = document.getElementById('notice');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

function askConfirm(title, text, yesLabel, onYes) {
  const d = document.getElementById('confirm');
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-text').textContent = text;
  const yes = document.getElementById('confirm-yes');
  yes.textContent = yesLabel;
  yes.onclick = () => { d.close(); onYes(); };
  d.showModal();
}

document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon, el.dataset.size || 24); });
