// ============ APP INITIALIZATION ============

// --- Tab Navigation ---
function showTab(tabName) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  
  window.scrollTo(0, 0);
  const tab = document.getElementById(tabName);
  if (tab) tab.classList.add('active');
  
  const btn = document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
  if (btn) btn.classList.add('active');
  
  if (tabName === 'namaz' && typeof renderPrayerTimes === 'function') renderPrayerTimes();
  if (tabName === 'quran' && typeof renderQuran === 'function') renderQuran();
  if (tabName === 'hadith' && typeof renderHadith === 'function') renderHadith();
  if (tabName === 'masjid' && typeof renderMasjid === 'function') renderMasjid();
  if (tabName === 'tasbeeh' && typeof renderTasbeeh === 'function') renderTasbeeh();
  if (tabName === 'qaza' && typeof renderQaza === 'function') renderQaza();
}

// --- Dark Mode ---
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('darkMode', isDark);
  setDarkIcon(isDark);
}

function setDarkIcon(isDark) {
  document.getElementById('dark-toggle').innerHTML = icon(isDark ? 'dhuhr' : 'moon', 22);
}

function loadDarkMode() {
  if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
  }
  setDarkIcon(document.body.classList.contains('dark-mode'));
}

// --- Get User IP (With Fallback) ---
async function getUserIP() {
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    return data.ip;
  } catch (e) {
    try {
      const res2 = await fetch('https://api.ipify.org');
      return await res2.text();
    } catch (e2) {
      return null;
    }
  }
}

async function getIPInfo() {
  // Try ipapi.co first, fallback to ipwho.is
  try {
    const res = await fetch('https://ipwho.is/');
    const data = await res.json();
    if (data.success !== false) {
      return {
        ip: data.ip,
        city: data.city,
        region: data.region,
        country: data.country,
        lat: data.latitude,
        lng: data.longitude,
        timezone: data.timezone?.id
      };
    }
  } catch (e) {
    console.log('ipwho.is failed');
  }
  
  // Fallback to ipapi.co
  try {
    const res = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    return {
      ip: data.ip,
      city: data.city,
      region: data.region,
      country: data.country_name,
      lat: data.latitude,
      lng: data.longitude,
      timezone: data.timezone
    };
  } catch (e) {
    return null;
  }
}

// --- Hijri Date ---
function updateHijriDate() {
  try {
    const today = new Date();
    const hijri = new Intl.DateTimeFormat('en-TN-u-ca-islamic', {
      day: 'numeric', month: 'long', year: 'numeric'
    }).format(today);
    const el = document.getElementById('hijri-date');
    if (el) el.textContent = hijri.replace(' AH', '');
  } catch (e) {
    const el = document.getElementById('hijri-date');
    if (el) el.textContent = new Date().toLocaleDateString();
  }
}

// ============ HIJRI CALENDAR ============
let hijriViewDate = new Date();

const HIJRI_MONTHS = [
  'Muharram', 'Safar', 'Rabi-ul-Awwal', 'Rabi-ul-Thani',
  'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
  'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'
];

function toggleHijriCalendar() {
  const popup = document.getElementById('hijri-calendar-popup');
  if (!popup) return;
  if (popup.classList.contains('hidden')) {
    hijriViewDate = new Date();
    renderHijriCalendar();
    popup.classList.remove('hidden');
  } else {
    popup.classList.add('hidden');
  }
}

function changeHijriMonth(delta) {
  hijriViewDate.setMonth(hijriViewDate.getMonth() + delta);
  renderHijriCalendar();
}

function goToToday() {
  hijriViewDate = new Date();
  renderHijriCalendar();
}

function getHijriDate(engDate) {
  try {
    const fmt = new Intl.DateTimeFormat('en-TN-u-ca-islamic', {
      day: 'numeric', month: 'numeric', year: 'numeric'
    });
    const parts = fmt.formatToParts(engDate);
    return {
      day: parseInt(parts.find(p => p.type === 'day').value),
      month: parseInt(parts.find(p => p.type === 'month').value),
      year: parseInt(parts.find(p => p.type === 'year').value)
    };
  } catch (e) { return null; }
}

function renderHijriCalendar() {
  const year = hijriViewDate.getFullYear();
  const month = hijriViewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startWeekday = firstDay.getDay();
  const firstHijri = getHijriDate(firstDay);
  const lastHijri = getHijriDate(lastDay);
  
  const hijriMonthName = firstHijri ? HIJRI_MONTHS[firstHijri.month - 1] : '';
  const hijriYear = firstHijri ? firstHijri.year : '';
  const hijriMonthNameEnd = lastHijri ? HIJRI_MONTHS[lastHijri.month - 1] : '';
  const hijriYearEnd = lastHijri ? lastHijri.year : '';
  
  let title;
  if (firstHijri && lastHijri && firstHijri.month === lastHijri.month) {
    title = `${hijriMonthName} ${hijriYear} AH`;
  } else {
    title = `${hijriMonthName} ${hijriYear} - ${hijriMonthNameEnd} ${hijriYearEnd} AH`;
  }
  
  document.getElementById('hijri-month-title').textContent = title;
  
  const engMonths = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('hijri-month-subtitle').textContent = `${engMonths[month]} ${year}`;
  
  const grid = document.getElementById('hijri-calendar-grid');
  grid.innerHTML = '';
  
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  
  for (let i = 0; i < startWeekday; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'hijri-day empty';
    grid.appendChild(emptyCell);
  }
  
  for (let d = 1; d <= daysInMonth; d++) {
    const engDate = new Date(year, month, d);
    const hijri = getHijriDate(engDate);
    const dateStr = `${year}-${month}-${d}`;
    
    const cell = document.createElement('div');
    cell.className = 'hijri-day';
    if (dateStr === todayStr) cell.classList.add('today');
    
    const hijriNum = hijri ? hijri.day : '?';
    
    cell.innerHTML = `
      <div class="hijri-day-num">${hijriNum}</div>
      <div class="hijri-day-eng">${d}</div>
    `;
    
    
    grid.appendChild(cell);
  }
}

// ============ DAILY HADITH (small card on the Namaz tab) ============
// data/hadith/daily.json holds one hadith per day, taken in order from Sahih Bukhari
let dailyHadith = null;
let hadithOpen = false;

async function loadDailyHadith() {
  try {
    const list = await fetch('data/hadith/daily.json').then(r => r.json());
    const today = new Date();
    const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
    dailyHadith = list[dayOfYear % list.length];
    displayDailyHadith();
  } catch (e) {
    console.error('Daily hadith error:', e);
  }
}

function displayDailyHadith() {
  const slot = document.getElementById('hadith-slot');
  if (!slot || !dailyHadith) return;
  const clean = t => esc((t || '').replace(/\s+/g, ' ').trim());
  slot.innerHTML = `
    <button class="card hadith-card ${hadithOpen ? 'open' : ''}" onclick="toggleHadith()" aria-expanded="${hadithOpen}">
      <h3 class="card-title">${icon('scroll')} Hadith of the day</h3>
      <div class="hadith-ur" lang="ur">${clean(dailyHadith.ur)}</div>
      <div class="hadith-en">${clean(dailyHadith.en)}</div>
      <div class="hadith-foot"><span>Sahih Bukhari ${esc(dailyHadith.n)}</span><span class="hadith-more">${hadithOpen ? 'Show less' : 'Read full'} ${icon('down', 18)}</span></div>
    </button>`;
}

function toggleHadith() {
  hadithOpen = !hadithOpen;
  displayDailyHadith();
}

// ============ AZAN NOTIFICATION (Toggle Function) ============
let azanEnabled = false;
let azanCheckInterval = null;

function paintAzanSwitch() {
  const btn = document.getElementById('azan-toggle');
  if (btn) btn.setAttribute('aria-checked', azanEnabled);
}

async function toggleAzan() {
  if (azanEnabled) {
    azanEnabled = false;
    if (azanCheckInterval) clearInterval(azanCheckInterval);
  } else {
    if (!('Notification' in window)) { notify('This browser does not support notifications'); return; }
    let perm = 'denied';
    try { perm = await Notification.requestPermission(); } catch (e) {}
    if (perm !== 'granted') { notify('Allow notifications in your browser settings to turn on Azan'); return; }
    azanEnabled = true;
    startAzanChecker();
    notify('Azan is on');
  }
  localStorage.setItem('azanEnabled', azanEnabled);
  paintAzanSwitch();
}

function startAzanChecker() {
  if (azanCheckInterval) clearInterval(azanCheckInterval);
  azanCheckInterval = setInterval(() => {
    checkAzanTime();
  }, 60000);
  checkAzanTime();
}

async function checkAzanTime() {
  if (!azanEnabled) return;
  
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;
  
  const savedTimes = JSON.parse(localStorage.getItem('prayerTimes') || '{}');
  const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const prayerNames = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  
  for (const p of prayers) {
    if (savedTimes[p] === currentTime) {
      const notifiedKey = `notified_${p}_${now.toDateString()}`;
      if (localStorage.getItem(notifiedKey)) continue;
      
      try {
        const azanAudio = new Audio('sounds/azan.mp3');
        azanAudio.volume = 1.0;
        azanAudio.play().catch(e => console.log('Autoplay blocked:', e));
      } catch (e) {}
      
      if (Notification.permission === 'granted') {
        try {
          new Notification(prayerNames[p], {
            body: `It's time for ${prayerNames[p]} prayer`,
            icon: 'icons/icon-192.png',
            badge: 'icons/icon-192.png',
            tag: `azan_${p}`,
            requireInteraction: true
          });
        } catch (e) {}
      }
      
      localStorage.setItem(notifiedKey, 'true');
    }
  }
}

// ============ USER INFO ============
async function loadUserInfo() {
  const info = await getIPInfo();
  if (info) {
    window.userIPInfo = info;
    const cityEl = document.getElementById('city-name');
    if (cityEl && info.city) {
      cityEl.textContent = `${info.city}${info.region ? ', ' + info.region : ''}`;
    }
    localStorage.setItem('userIP', info.ip);
    localStorage.setItem('userCity', info.city);
    localStorage.setItem('userCountry', info.country);
  }
}

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', () => {
  loadDarkMode();
  updateHijriDate();
  loadDailyHadith();
  loadUserInfo();
  
  // Restore Azan state
  if (localStorage.getItem('azanEnabled') === 'true') {
    azanEnabled = true;
    startAzanChecker();
  }
  
  if (typeof initPrayerTimes === 'function') initPrayerTimes();
  if (typeof initQuran === 'function') initQuran();
  if (typeof initHadith === 'function') initHadith();
  if (typeof initTasbeeh === 'function') initTasbeeh();
  if (typeof initQaza === 'function') initQaza();
});