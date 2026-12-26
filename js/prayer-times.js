// ============ NAMAZ TIMES WITH MASLAK SUPPORT ============

const MASLAK_METHODS = {
  hanafi:  { name: 'Hanafi',        method: 'Karachi',  asrFactor: 2 },
  shafi:   { name: "Shafi'i",        method: 'MWL',      asrFactor: 1 },
  maliki:  { name: 'Maliki',         method: 'MWL',      asrFactor: 1 },
  hanbali: { name: 'Hanbali',        method: 'MWL',      asrFactor: 1 },
  shia:    { name: 'Shia (Jafari)',  method: 'Tehran',   asrFactor: 1 }
};

let userCoords = JSON.parse(localStorage.getItem('userCoords') || 'null') || { lat: 28.6139, lng: 77.2090 };
let userMaslak = localStorage.getItem('maslak') || 'hanafi';

// ---------- Location ----------
function getUserLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) { resolve(userCoords); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        localStorage.setItem('userCoords', JSON.stringify(userCoords));
        updateCityName();
        resolve(userCoords);
      },
      () => resolve(userCoords),
      { timeout: 5000 }
    );
  });
}

async function updateCityName() {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${userCoords.lat}&lon=${userCoords.lng}&format=json`);
    const data = await res.json();
    const city = data.address?.city || data.address?.town || data.address?.state || 'Location';
    const el = document.getElementById('city-name');
    if (el) el.textContent = city;
  } catch (e) {
    const el = document.getElementById('city-name');
    if (el) el.textContent = `${userCoords.lat.toFixed(2)}, ${userCoords.lng.toFixed(2)}`;
  }
}

// ---------- Maslak ----------
function setMaslak(maslak) {
  userMaslak = maslak;
  localStorage.setItem('maslak', maslak);
  renderPrayerTimes();
}

// ---------- Calculate ----------
function calculatePrayerTimes() {
  const config = MASLAK_METHODS[userMaslak];
  const coordinates = new adhan.Coordinates(userCoords.lat, userCoords.lng);
  const date = new Date();
  
  let params;
  try {
    params = adhan.CalculationMethod[config.method]();
  } catch (e) {
    params = adhan.CalculationMethod.MuslimWorldLeague();
  }

  if (userMaslak === 'shia') {
    params.madhab = adhan.Madhab.Shafi;
    params.fajrAngle = 16;
    params.ishaAngle = 14;
  } else {
    params.madhab = config.asrFactor === 2 ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
  }

  const times = new adhan.PrayerTimes(coordinates, date, params);
  return {
    fajr:    times.fajr,
    sunrise: times.sunrise,
    dhuhr:   times.dhuhr,
    asr:     times.asr,
    maghrib: times.maghrib,
    isha:    times.isha
  };
}

// ---------- Format ----------
function formatTime(date) {
  if (!date) return '--:--';
  let h = date.getHours();
  let m = date.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  m = m.toString().padStart(2, '0');
  return `${h}:${m} ${ampm}`;
}

function formatTime24(date) {
  if (!date) return '--:--';
  return `${date.getHours().toString().padStart(2,'0')}:${date.getMinutes().toString().padStart(2,'0')}`;
}

// ---------- Current/Next ----------
function findCurrentNext(times) {
  const now = new Date();
  const order = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  let current = null;
  let next = null;
  
  for (let i = 0; i < order.length; i++) {
    const key = order[i];
    const t = times[key];
    if (!t) continue;
    if (now >= t) { current = key; } else { next = key; break; }
  }
  if (!next) next = 'fajr';
  if (!current) current = 'isha'; // after midnight, until Fajr
  return { current, next };
}

// ---------- Countdown ----------
let countdownInterval = null;
const DAY = 24 * 60 * 60 * 1000;
const NAMAZ_NAMES = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };

function startCountdown(nextKey, times) {
  if (countdownInterval) clearInterval(countdownInterval);
  const el = document.getElementById('countdown-value');
  if (!el) return;
  let target = times[nextKey];
  if (target < new Date()) target = new Date(target.getTime() + DAY);

  function update() {
    const diff = target - new Date();
    if (diff <= 0) { renderPrayerTimes(); return; }
    const p = n => String(Math.floor(n)).padStart(2, '0');
    el.textContent = `${p(diff / 3600000)}:${p(diff % 3600000 / 60000)}:${p(diff % 60000 / 1000)}`;
  }
  countdownInterval = setInterval(update, 1000);
  update();
}

// Where the sun (day) or moon (night) stands on its arc, 0 to 1
function skyPosition(times) {
  const now = Date.now(), rise = +times.sunrise, set = +times.maghrib;
  if (now >= rise && now < set) return (now - rise) / (set - rise);
  return now >= set ? (now - set) / (rise + DAY - set) : (now - set + DAY) / (rise - set + DAY);
}

// ---------- Render ----------
function renderPrayerTimes() {
  const times = calculatePrayerTimes();
  const { current, next } = findCurrentNext(times);

  // Save times for Azan checker
  localStorage.setItem('prayerTimes', JSON.stringify({
    fajr: formatTime24(times.fajr),
    dhuhr: formatTime24(times.dhuhr),
    asr: formatTime24(times.asr),
    maghrib: formatTime24(times.maghrib),
    isha: formatTime24(times.isha)
  }));

  const rows = Object.keys(NAMAZ_NAMES).map(key => {
    const isCurrent = key === current;
    const cls = isCurrent ? 'current' : (times[key] < new Date() ? 'passed' : '');
    return `<div class="namaz-row ${cls}">${icon(key)}
      <span class="namaz-name">${NAMAZ_NAMES[key]}${isCurrent && key !== 'sunrise' ? '<span class="now">Now</span>' : ''}</span>
      <span class="namaz-time">${formatTime(times[key])}</span></div>`;
  }).join('');

  const maslaks = Object.keys(MASLAK_METHODS).map(key =>
    `<button class="maslak-btn ${key === userMaslak ? 'active' : ''}" onclick="setMaslak('${key}')">${MASLAK_METHODS[key].name}</button>`).join('');

  document.getElementById('namaz').innerHTML = `
    <div class="hero">
      <div id="hero-sky">${heroScene(current, skyPosition(times))}</div>
      <div class="hero-text">
        <h2 class="hero-next">${NAMAZ_NAMES[next]}</h2>
        <div class="hero-at">at ${formatTime(times[next])}, in</div>
        <div class="hero-count" id="countdown-value">--:--:--</div>
      </div>
    </div>
    <div class="card">
      <h3 class="card-title">${icon('masjid')} Maslak</h3>
      <div class="chips">${maslaks}</div>
    </div>
    <div class="card namaz-list">${rows}</div>
    <div id="hadith-slot"></div>
    <div class="card">
      <div class="setting">${icon('bell')}<div><b>Azan</b><p>Sound and notification at every namaz, while the app is open</p></div>
        <button class="switch" id="azan-toggle" role="switch" aria-checked="${azanEnabled}" aria-label="Azan" onclick="toggleAzan()"></button></div>
      <div class="setting">${icon('pin')}<div><b>Location</b><p>${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)}</p></div>
        <button class="icon-btn" onclick="refreshLocation()" aria-label="Refresh location">${icon('refresh', 20)}</button></div>
    </div>`;
  displayDailyHadith();
  startCountdown(next, times);
}

async function refreshLocation() {
  await getUserLocation();
  renderPrayerTimes();
}

function initPrayerTimes() {
  renderPrayerTimes();
  refreshLocation();
}
