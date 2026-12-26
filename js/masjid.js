// ============ NEARBY MASJID MODULE (Google Places API) ============

let masjidMap = null;
let masjidUserLat = null;
let masjidUserLng = null;
let masjidMarkersLayer = null;

function renderMasjid() {
  document.getElementById('masjid').innerHTML = `
    <div class="card">
      <div class="row-head"><h3 class="card-title">${icon('masjid')} Nearby masjids</h3>
        <button class="icon-btn" onclick="refreshMasjidSearch()" aria-label="Search again">${icon('refresh', 20)}</button></div>
      <p id="masjid-status" class="muted" role="status">Loading map...</p>
      <div id="masjid-map"></div>
    </div>
    <div class="card" id="masjid-list"></div>`;
  masjidMessage('Masjids near you will show here.');
  setTimeout(initMasjidMap, 100);
}

function masjidMessage(text) {
  document.getElementById('masjid-list').innerHTML = `<p class="muted">${esc(text)}</p>`;
}

function initMasjidMap() {
  if (masjidMap) {
    try { masjidMap.remove(); } catch(e) {}
    masjidMap = null;
  }
  
  try {
    masjidMap = L.map('masjid-map').setView([28.6139, 77.2090], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 19
    }).addTo(masjidMap);
    
    masjidMarkersLayer = L.layerGroup().addTo(masjidMap);
    
    setTimeout(() => { if (masjidMap) masjidMap.invalidateSize(); }, 200);
    
  } catch (e) {
    console.error('Map init error:', e);
    document.getElementById('masjid-status').textContent = 'Map failed to load';
    return;
  }
  
  if (navigator.geolocation) {
    document.getElementById('masjid-status').textContent = 'Getting your location...';
    
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        masjidUserLat = pos.coords.latitude;
        masjidUserLng = pos.coords.longitude;
        
        masjidMap.setView([masjidUserLat, masjidUserLng], 14);
        
        L.circleMarker([masjidUserLat, masjidUserLng], {
          radius: 10,
          fillColor: '#0B3D2E',
          color: 'white',
          weight: 3,
          opacity: 1,
          fillOpacity: 1
        }).addTo(masjidMap).bindPopup('<b>You are here</b>');
        
        fetchNearbyMasjids(masjidUserLat, masjidUserLng);
      },
      (err) => {
        console.error('Location error:', err);
        document.getElementById('masjid-status').textContent = 'Location access denied.';
        masjidMessage('Allow location access to find masjids near you.');
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }
}

function refreshMasjidSearch() {
  if (masjidUserLat && masjidUserLng) {
    fetchNearbyMasjids(masjidUserLat, masjidUserLng);
  } else {
    initMasjidMap();
  }
}

async function fetchNearbyMasjids(lat, lng) {
  document.getElementById('masjid-status').textContent = 'Searching masjids (5 km)...';
  masjidMessage('Searching...');
  
  if (masjidMarkersLayer) masjidMarkersLayer.clearLayers();
  
  try {
    const { Place } = await google.maps.importLibrary("places");
    
    const request = {
      fields: ["displayName", "location", "formattedAddress"],
      locationRestriction: {
        center: { lat: lat, lng: lng },
        radius: 5000,
      },
      includedPrimaryTypes: ["mosque"],
      maxResultCount: 20,
      rankPreference: "DISTANCE",
    };
    
    const { places } = await Place.searchNearby(request);
    
    console.log('Google Places API returned:', places.length, 'masjids');
    
    displayMasjids(places, lat, lng);
    
  } catch (e) {
    console.error('Google Places error:', e);
    document.getElementById('masjid-status').textContent = 'Search failed: ' + e.message;
    masjidMessage('Error: ' + e.message);
  }
}

function displayMasjids(places, userLat, userLng) {
  const status = document.getElementById('masjid-status');
  const list = document.getElementById('masjid-list');
  if (places.length === 0) {
    status.textContent = 'No masjid found within 5 km';
    masjidMessage('No masjid found in this area.');
    return;
  }
  status.textContent = `${places.length} masjids within 5 km`;
  list.innerHTML = '';

  places.forEach(place => {
    const mLat = place.location.lat();
    const mLng = place.location.lng();
    const name = esc(place.displayName || 'Masjid');
    const address = esc(place.formattedAddress || '');
    const distance = getDistance(userLat, userLng, mLat, mLng).toFixed(2);
    const directions = `https://www.google.com/maps/dir/?api=1&destination=${mLat},${mLng}`;

    const marker = L.marker([mLat, mLng], {
      icon: L.divIcon({ className: '', html: `<div class="masjid-pin">${icon('masjid', 18)}</div>`, iconSize: [34, 34], iconAnchor: [17, 38] })
    });
    marker.bindPopup(`<b>${name}</b><br>${address}<br>${distance} km away<br><a href="${directions}" target="_blank" rel="noopener">Directions</a>`);
    masjidMarkersLayer.addLayer(marker);

    const item = document.createElement('div');
    item.className = 'masjid-item';
    item.innerHTML = `<div><b>${name}</b><p>${address}</p><p>${distance} km</p></div>
      <a class="icon-btn" href="${directions}" target="_blank" rel="noopener" aria-label="Directions to ${name}">${icon('route', 20)}</a>`;
    item.onclick = (e) => {
      if (e.target.closest('a')) return;
      masjidMap.flyTo([mLat, mLng], 17);
      marker.openPopup();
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