// ============ NEARBY MASJID MODULE (Google map + Google Places) ============

let masjidView = null;      // { setUser, clear, add, focus } for the map on screen
let masjidPlaces = null;    // last search result
let masjidUserLat = null;
let masjidUserLng = null;
const DELHI = { lat: 28.6139, lng: 77.2090 };

function renderMasjid() {
  if (masjidView) return; // keep the open map: every new Google map counts towards the free limit
  document.getElementById('masjid').innerHTML = `
    <div class="card">
      <div class="row-head"><h3 class="card-title">${icon('masjid')} Nearby masjids</h3>
        <button class="icon-btn" onclick="refreshMasjidSearch()" aria-label="Search again">${icon('refresh', 20)}</button></div>
      <p id="masjid-status" class="muted" role="status">Loading map...</p>
      <div id="masjid-map"></div>
    </div>
    <div class="card" id="masjid-list"></div>`;
  masjidMessage('Masjids near you will show here.');
  initMasjidMap();
}

function masjidMessage(text) {
  document.getElementById('masjid-list').innerHTML = `<p class="muted">${esc(text)}</p>`;
}

function masjidStatus(text) {
  document.getElementById('masjid-status').textContent = text;
}

function popupHtml(m) {
  return `<div class="map-popup"><b>${m.name}</b><br>${m.address}<br>${m.distance} km away<br><a href="${m.directions}" target="_blank" rel="noopener">Directions</a></div>`;
}

// ---------- Google map ----------
async function googleView(center) {
  const { Map, InfoWindow } = await google.maps.importLibrary('maps');
  const { Marker } = await google.maps.importLibrary('marker');
  const box = document.getElementById('masjid-map');
  watchGoogleMap(box);
  const map = new Map(box, {
    center, zoom: 14, mapTypeControl: false, streetViewControl: false, gestureHandling: 'greedy',
    colorScheme: document.body.classList.contains('dark-mode') ? 'DARK' : 'LIGHT'
  });
  const info = new InfoWindow();
  const pin = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 40 48"><path d="M20 47C31 34 38 27 38 19A18 18 0 0 0 2 19c0 8 7 15 18 28z" fill="#0b3d2e" stroke="#e0bb5f" stroke-width="2"/><g transform="translate(9 7.500) scale(.92)" fill="none" stroke="#f6e2a8" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS.masjid}</g></svg>`);
  let markers = [], user = null;
  return {
    setUser(pos) {
      if (user) user.setMap(null);
      user = new Marker({ map, position: pos, title: 'You are here', zIndex: 999,
        icon: { path: 0 /* circle */, scale: 9, fillColor: '#1a73e8', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 } });
      map.setCenter(pos);
    },
    clear() { info.close(); markers.forEach(x => x.setMap(null)); markers = []; },
    add(m) {
      const marker = new Marker({ map, position: m.pos, title: m.plainName, icon: { url: pin } });
      marker.addListener('click', () => { info.setContent(popupHtml(m)); info.open({ map, anchor: marker }); });
      markers.push(marker);
      return marker;
    },
    focus(marker, m) { map.panTo(m.pos); map.setZoom(17); info.setContent(popupHtml(m)); info.open({ map, anchor: marker }); }
  };
}

// Google draws a dark map with an error box when billing or the account is not active.
// Keep the map hidden until it is known to be good; on that error use the backup map.
function watchGoogleMap(box) {
  box.style.opacity = 0;
  const show = setTimeout(() => { box.style.opacity = 1; }, 2500);
  const watcher = new MutationObserver(() => {
    if (!box.querySelector('a[href*="g.co/dev/maps"], .gm-err-container')) return;
    watcher.disconnect();
    clearTimeout(show);
    useBackupMap().catch(e => masjidStatus(e.message));
  });
  watcher.observe(box, { childList: true, subtree: true });
}

// ---------- Backup map (OpenStreetMap), only if the Google map cannot open ----------
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  document.head.append(css);
  return new Promise((ok, fail) => {
    const js = document.createElement('script');
    js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    js.onload = ok;
    js.onerror = () => fail(new Error('Map could not load'));
    document.head.append(js);
  });
}

async function backupView(center) {
  await loadLeaflet();
  const old = document.getElementById('masjid-map');
  const box = document.createElement('div');
  box.id = 'masjid-map';
  old.replaceWith(box);
  const map = L.map(box).setView([center.lat, center.lng], 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
  const layer = L.layerGroup().addTo(map);
  let user = null;
  return {
    setUser(pos) {
      if (user) user.remove();
      user = L.circleMarker(pos, { radius: 10, fillColor: '#0b3d2e', color: '#fff', weight: 3, opacity: 1, fillOpacity: 1 }).addTo(map);
      map.setView(pos, 14);
    },
    clear() { layer.clearLayers(); },
    add(m) {
      return L.marker(m.pos, { icon: L.divIcon({ className: '', html: `<div class="masjid-pin">${icon('masjid', 18)}</div>`, iconSize: [34, 34], iconAnchor: [17, 38] }) })
        .bindPopup(popupHtml(m)).addTo(layer);
    },
    focus(marker, m) { map.flyTo(m.pos, 17); marker.openPopup(); }
  };
}

async function useBackupMap() {
  const pos = masjidUserLat ? { lat: masjidUserLat, lng: masjidUserLng } : DELHI;
  masjidView = await backupView(pos);
  if (masjidUserLat) {
    masjidView.setUser(pos);
    if (masjidPlaces) displayMasjids(masjidPlaces, masjidUserLat, masjidUserLng);
  }
}

// Google calls this when it refuses the API key
window.gm_authFailure = () => { useBackupMap().catch(e => masjidStatus(e.message)); };

// ---------- Start, location, search ----------
async function initMasjidMap() {
  try {
    masjidView = await googleView(DELHI);
  } catch (e) {
    console.error('Google map error:', e);
    try { await useBackupMap(); } catch (e2) { masjidStatus('Map failed to load. Check your internet.'); return; }
  }
  locateAndSearch();
}

function locateAndSearch() {
  if (!navigator.geolocation) { masjidStatus('This browser cannot share your location.'); return; }
  masjidStatus('Getting your location...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      masjidUserLat = pos.coords.latitude;
      masjidUserLng = pos.coords.longitude;
      masjidView.setUser({ lat: masjidUserLat, lng: masjidUserLng });
      fetchNearbyMasjids(masjidUserLat, masjidUserLng);
    },
    (err) => {
      console.error('Location error:', err);
      masjidStatus('Location access denied.');
      masjidMessage('Allow location access to find masjids near you.');
    },
    { enableHighAccuracy: true, timeout: 15000 }
  );
}

function refreshMasjidSearch() {
  if (masjidView) locateAndSearch();
  else initMasjidMap();
}

async function fetchNearbyMasjids(lat, lng) {
  masjidStatus('Searching masjids (5 km)...');
  masjidMessage('Searching...');
  masjidView.clear();
  try {
    const { Place } = await google.maps.importLibrary('places');
    const { places } = await Place.searchNearby({
      fields: ['displayName', 'location', 'formattedAddress'],
      locationRestriction: { center: { lat, lng }, radius: 5000 },
      includedPrimaryTypes: ['mosque'],
      maxResultCount: 20,
      rankPreference: 'DISTANCE'
    });
    masjidPlaces = places;
    displayMasjids(places, lat, lng);
  } catch (e) {
    console.error('Google Places error:', e);
    masjidStatus('Search failed: ' + e.message);
    masjidMessage('Error: ' + e.message);
  }
}

function displayMasjids(places, userLat, userLng) {
  const list = document.getElementById('masjid-list');
  if (places.length === 0) {
    masjidStatus('No masjid found within 5 km');
    masjidMessage('No masjid found in this area.');
    return;
  }
  masjidStatus(`${places.length} masjids within 5 km`);
  list.innerHTML = '';

  places.forEach(place => {
    const pos = { lat: place.location.lat(), lng: place.location.lng() };
    const plainName = place.displayName || 'Masjid';
    const m = {
      pos, plainName,
      name: esc(plainName),
      address: esc(place.formattedAddress || ''),
      distance: getDistance(userLat, userLng, pos.lat, pos.lng).toFixed(2),
      directions: `https://www.google.com/maps/dir/?api=1&destination=${pos.lat},${pos.lng}`
    };
    const marker = masjidView.add(m);
    const item = document.createElement('div');
    item.className = 'masjid-item';
    item.innerHTML = `<div><b>${m.name}</b><p>${m.address}</p><p>${m.distance} km</p></div>
      <a class="icon-btn" href="${m.directions}" target="_blank" rel="noopener" aria-label="Directions to ${m.name}">${icon('route', 20)}</a>`;
    item.onclick = (e) => {
      if (e.target.closest('a')) return;
      masjidView.focus(marker, m);
      document.getElementById('masjid-map').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    list.appendChild(item);
  });
}

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function initMasjid() {
  renderMasjid();
}
