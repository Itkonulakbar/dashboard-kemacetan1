// ==========================================
// VARIABLES & INITIALIZATION
// ==========================================
let map, trafficLayer, deckOverlay, directionsService, directionsRenderer;
const zonePolygons = [];
const zoneGeofenceCircles = [];
const chartInstances = [];
let tomtomMarkers = [];
let tomtomFlowLayer = null;
let originPlaceCoordinates = null;
let destinationPlaceCoordinates = null;
let activeSearchMarker = null; // Dipindah ke global agar bisa diakses fungsi pembersih
let currentUserLocation = null; // Menyimpan koordinat lokasi terkini pengguna

// Koleksi JSON Multi-Style Visualisasi Geospasial
const mapStylesCollection = {
    dark: [
        { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
        { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
        { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
        { "elementType": "labels.text.stroke", "stylers": [{ "color": "#212121" }] },
        { "featureType": "administrative", "elementType": "geometry", "stylers": [{ "color": "#757575" }] },
        { "featureType": "poi", "elementType": "geometry", "stylers": [{ "color": "#1a1a1a" }] },
        { "featureType": "road", "elementType": "geometry.fill", "stylers": [{ "color": "#2c2c2c" }] },
        { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{ "color": "#1f1f1f" }] },
        { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
    ],
    silver: [
        { "elementType": "geometry", "stylers": [{ "color": "#f5f5f5" }] },
        { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
        { "elementType": "labels.text.fill", "stylers": [{ "color": "#616161" }] },
        { "elementType": "labels.text.stroke", "stylers": [{ "color": "#f5f5f5" }] },
        { "featureType": "poi", "elementType": "geometry", "stylers": [{ "color": "#eeeeee" }] },
        { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#ffffff" }] },
        { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#c9c9c9" }] }
    ],
    retro: [
        { "elementType": "geometry", "stylers": [{ "color": "#ebe3cd" }] },
        { "elementType": "labels.text.fill", "stylers": [{ "color": "#523735" }] },
        { "elementType": "labels.text.stroke", "stylers": [{ "color": "#f5f1e6" }] },
        { "featureType": "poi", "elementType": "geometry", "stylers": [{ "color": "#dfd2ae" }] },
        { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#f5f1e6" }] },
        { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#f8c967" }] },
        { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#b9d3c2" }] }
    ],
    night: [
        { "elementType": "geometry", "stylers": [{ "color": "#242f3e" }] },
        { "elementType": "labels.text.fill", "stylers": [{ "color": "#746855" }] },
        { "elementType": "labels.text.stroke", "stylers": [{ "color": "#242f3e" }] },
        { "featureType": "poi", "elementType": "geometry", "stylers": [{ "color": "#263c3f" }] },
        { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#38414e" }] },
        { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#17263c" }] }
    ]
};

const TOMTOM_API_KEY = "Z0v3dx9VZ1tPO3I44vrfUr0DzbmoOPUd"; 

let notifications = [];
let lastStatus = {};

const knnTrainSet = [
    { features: [60, 0.2], label: 'Lancar' },
    { features: [50, 0.3], label: 'Lancar' },
    { features: [45, 0.45], label: 'Lancar' },
    { features: [32, 0.65], label: 'Padat' },
    { features: [25, 0.78], label: 'Padat' },
    { features: [20, 0.85], label: 'Padat' },
    { features: [12, 0.98], label: 'Macet' },
    { features: [8, 1.15], label: 'Macet' },
    { features: [4, 1.30], label: 'Macet' }
];

const zones = [
    { name: 'Jakarta Pusat', center: { lat: -6.1751, lng: 106.8272 }, polygonCoords: [[106.81, -6.15], [106.81, -6.20], [106.85, -6.20], [106.85, -6.15]] },
    { name: 'Jakarta Selatan', center: { lat: -6.2238, lng: 106.8130 }, polygonCoords: [[106.78, -6.20], [106.78, -6.25], [106.83, -6.25], [106.83, -6.20]] },
    { name: 'Jakarta Utara', center: { lat: -6.1321, lng: 106.8712 }, polygonCoords: [[106.83, -6.10], [106.83, -6.15], [106.91, -6.15], [106.91, -6.10]] },
    { name: 'Jakarta Barat', center: { lat: -6.1678, lng: 106.7583 }, polygonCoords: [[106.71, -6.14], [106.71, -6.19], [106.79, -6.19], [106.79, -6.14]] },
    { name: 'Jakarta Timur', center: { lat: -6.2444, lng: 106.8722 }, polygonCoords: [[106.85, -6.21], [106.85, -6.28], [106.92, -6.28], [106.92, -6.21]] },
    { name: 'Kota Depok', center: { lat: -6.4025, lng: 106.7942 }, polygonCoords: [[106.75, -6.37], [106.75, -6.44], [106.84, -6.44], [106.84, -6.37]] },
    { name: 'Kota Bogor', center: { lat: -6.5950, lng: 106.7892 }, polygonCoords: [[106.76, -6.56], [106.76, -6.63], [106.83, -6.63], [106.83, -6.56]] },
    { name: 'Kota Bekasi', center: { lat: -6.2383, lng: 106.9756 }, polygonCoords: [[106.93, -6.20], [106.93, -6.27], [107.02, -6.27], [107.02, -6.20]] },
    { name: 'Kota Tangerang', center: { lat: -6.1783, lng: 106.6319 }, polygonCoords: [[106.58, -6.14], [106.58, -6.22], [106.67, -6.22], [106.67, -6.14]] }
].map(z => ({ ...z, speedHistory: Array(10).fill().map(() => Math.random() * 30 + 25) }));

function hitungEuclideanDistance(fiturA, fiturB) {
    return Math.sqrt(Math.pow(fiturA[0] - fiturB[0], 2) + Math.pow(fiturA[1] - fiturB[1], 2));
}

function klasifikasiKNN(speedInput, vcInput, k = 3) {
    const targetFeatures = [speedInput, vcInput];
    const daftarJarak = knnTrainSet.map(item => ({
        label: item.label, distance: hitungEuclideanDistance(targetFeatures, item.features)
    }));
    daftarJarak.sort((a, b) => a.distance - b.distance);
    const voting = {};
    let kelasPemenang = 'Lancar';
    let skorMaksimum = 0;

    daftarJarak.slice(0, k).forEach(t => {
        voting[t.label] = (voting[t.label] || 0) + 1;
        if (voting[t.label] > skorMaksimum) { 
            skorMaksimum = voting[t.label]; 
            kelasPemenang = t.label; 
        }
    });
    return kelasPemenang;
}

function showToast(message, type = 'info', icon = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="material-icons">${icon}</span>
        <div><strong>${type === 'success' ? 'Berhasil' : type === 'warning' ? 'Perhatian Spasial' : 'Info'}</strong><p style="margin:4px 0 0 0; font-size:12px;">${message}</p></div>
    `;
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 4000);
}

function addNotification(title, message, type = 'info') {
    let logType = 'INFO';
    if(type === 'error') logType = 'ERROR';
    if(type === 'warning') logType = 'WARNING';

    notifications.unshift({ id: Date.now(), title, message, time: new Date(), level: logType });
    if (notifications.length > 30) notifications.pop();
    updateNotificationUI();
}

function updateNotificationUI() {
    const countEl = document.getElementById('notification-count');
    countEl.textContent = notifications.length;
    countEl.classList.toggle('hidden', notifications.length === 0);
    const filterValue = document.getElementById('notif-filter-select').value;
    const filteredNotif = notifications.filter(notif => filterValue === 'ALL' || notif.level === filterValue);

    document.getElementById('notification-list').innerHTML = filteredNotif.map(notif => `
        <div style="padding:10px 15px; border-bottom:1px solid #334155;" class="notif-item-log border-${notif.level.toLowerCase()}">
            <div style="display:flex;justify-content:space-between;">
                <strong style="font-size:12px;">[${notif.level}] ${notif.title}</strong>
                <small style="color:#888;">${notif.time.toLocaleTimeString()}</small>
            </div>
            <p style="margin:4px 0 0 0; font-size:12px; color:#ddd;">${notif.message}</p>
        </div>
    `).join('');
}

async function initMap() {
    const { Map } = await google.maps.importLibrary("maps");
    map = new Map(document.getElementById('map'), {
        center: { lat: -6.2193664, lng: 106.8171264 },
        zoom: 10.5,
        mapId: 'ab1fe4f734342d894e905c46',
        styles: mapStylesCollection.dark, 
        disableDefaultUI: false
    });

    trafficLayer = new google.maps.TrafficLayer();
    trafficLayer.setMap(map);

    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({ map: map });

    // Dapatkan lokasi pengguna di awal untuk navigasi "Lokasi Saya"
    trackCurrentUserLocation();

    setupResponsiveUI();
    setupSearch();
    setupRouteAutocomplete();
    setupLayers();
    setupControls();
    populateTable();
    
    await updateData();
    fetchTomTomIncidents();

    setInterval(async () => { await updateData(); }, 15000);
}

function setupResponsiveUI() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('mobile-sidebar-toggle');
    toggleBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
}

function trackCurrentUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            pos => {
                currentUserLocation = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                };
                // Set default text di input asal sebagai "Lokasi Saya" jika masih kosong
                const originInput = document.getElementById('origin-input');
                if (originInput && !originInput.value) {
                    originInput.value = "Lokasi Saya";
                    originPlaceCoordinates = currentUserLocation;
                }
            },
            err => { console.warn("Akses GPS ditolak atau bermasalah: " + err.message); }
        );
    }
}

// FIX: MARKER AKURAT & DAPAT DIHAPUS SAAT INPUT KOSONG
function setupSearch() {
    const mainInput = document.getElementById('autocomplete-input');
    const autocomplete = new google.maps.places.Autocomplete(mainInput, {
        componentRestrictions: { country: 'id' },
        fields: ['geometry', 'name', 'formatted_address']
    });

    autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place.geometry || !place.geometry.location) {
            showToast("Titik lokasi spasial tidak ditemukan secara akurat.", "warning");
            return;
        }
        
        map.setCenter(place.geometry.location);
        map.setZoom(14); 

        if (activeSearchMarker) activeSearchMarker.setMap(null);
        activeSearchMarker = new google.maps.Marker({
            position: place.geometry.location,
            map: map,
            animation: google.maps.Animation.DROP,
            title: place.name
        });

        showToast(`Ditemukan titik koordinat akurat: ${place.name}`, "success");
    });

    // Event listener baru: Hapus titik patokan marker jika input dikosongkan secara manual
    mainInput.addEventListener('input', (e) => {
        if (e.target.value.trim() === "") {
            if (activeSearchMarker) {
                activeSearchMarker.setMap(null);
                activeSearchMarker = null;
                showToast("Titik patokan pencarian dibersihkan.", "info");
            }
        }
    });
}

function setupRouteAutocomplete() {
    const originInput = document.getElementById('origin-input');
    const originAuto = new google.maps.places.Autocomplete(originInput);
    const destAuto = new google.maps.places.Autocomplete(document.getElementById('destination-input'));
    
    originAuto.addListener('place_changed', () => { 
        originPlaceCoordinates = originAuto.getPlace().geometry?.location; 
    });
    destAuto.addListener('place_changed', () => { 
        destinationPlaceCoordinates = destAuto.getPlace().geometry?.location; 
    });

    // Pantau jika teks "Lokasi Saya" dihapus manual
    originInput.addEventListener('input', (e) => {
        if (e.target.value.trim() === "") {
            originPlaceCoordinates = null;
        } else if (e.target.value.trim().toLowerCase() === "lokasi saya" && currentUserLocation) {
            originPlaceCoordinates = currentUserLocation;
        }
    });
}

function setupLayers() {
    deckOverlay = new deck.GoogleMapsOverlay({ layers: [] });
    deckOverlay.setMap(map);

    zones.forEach(zone => {
        const polygon = new google.maps.Polygon({
            paths: zone.polygonCoords.map(p => ({lng: p[0], lat: p[1]})),
            strokeColor: '#3b82f6', strokeOpacity: 0.5, strokeWeight: 2, fillColor: '#3b82f6', fillOpacity: 0.08, map: map
        });
        zonePolygons.push(polygon);

        const circle = new google.maps.Circle({
            strokeColor: '#f43f5e', strokeOpacity: 0.4, strokeWeight: 1, fillColor: '#f43f5e', fillOpacity: 0.12,
            map: null, center: zone.center, radius: 2500
        });
        zoneGeofenceCircles.push(circle);
    });

    tomtomFlowLayer = new google.maps.ImageMapType({
        getTileUrl: function(coord, zoom) {
            return `https://api.tomtom.com/traffic/map/4/tile/flow/absolute/${zoom}/${coord.x}/${coord.y}.png?key=${TOMTOM_API_KEY}`;
        },
        tileSize: new google.maps.Size(256, 256), opacity: 0.65, name: "TomTom Flow"
    });
}

function setupControls() {
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-button, .tab-content').forEach(el => el.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });

    document.getElementById('toggle-traffic').addEventListener('change', e => trafficLayer.setMap(e.target.checked ? map : null));
    document.getElementById('toggle-polygons').addEventListener('change', e => zonePolygons.forEach(p => p.setMap(e.target.checked ? map : null)));
    document.getElementById('toggle-tomtom-geofence').addEventListener('change', e => zoneGeofenceCircles.forEach(c => c.setMap(e.target.checked ? map : null)));
    document.getElementById('toggle-heatmap').addEventListener('change', updateDeckLayers);
    document.getElementById('toggle-3d-polygons').addEventListener('change', e => { map.setTilt(e.target.checked ? 45 : 0); updateDeckLayers(); });
    
    document.getElementById('toggle-tomtom-flow').addEventListener('change', e => {
        if(e.target.checked) map.overlayMapTypes.push(tomtomFlowLayer); else map.overlayMapTypes.clear();
    });

    document.getElementById('toggle-tomtom-incidents').addEventListener('change', e => {
        if (e.target.checked) fetchTomTomIncidents(); else clearTomTomMarkers();
    });

    document.getElementById('update-now-btn').addEventListener('click', updateData);
    document.getElementById('calculate-route-btn').addEventListener('click', calculateAndDisplayRoute);
    document.getElementById('clear-route-btn').addEventListener('click', clearNavigationRoute);
    document.getElementById('notif-filter-select').addEventListener('change', updateNotificationUI);

    document.getElementById('map-style-select').addEventListener('change', e => {
        const selectedStyle = e.target.value;
        if (selectedStyle === 'standard') {
            map.setOptions({ styles: [] });
            showToast("Visualisasi diubah ke Google Standar", "success");
        } else if (mapStylesCollection[selectedStyle]) {
            map.setOptions({ styles: mapStylesCollection[selectedStyle] });
            showToast(`Visualisasi diubah ke tema ${selectedStyle.toUpperCase()}`, "success");
        }
    });

    document.getElementById('geolocate-btn').addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(pos => {
                currentUserLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                map.setCenter(currentUserLocation);
                map.setZoom(13);
                
                // Sinkronisasi otomatis ke kolom navigasi asal jika sedang kosong / reset
                const originInput = document.getElementById('origin-input');
                if (originInput) {
                    originInput.value = "Lokasi Saya";
                    originPlaceCoordinates = currentUserLocation;
                }
            });
        }
    });
    document.getElementById('fullscreen-btn').addEventListener('click', () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen();
    });
    document.getElementById('notification-bell').addEventListener('click', () => document.getElementById('notification-panel').classList.toggle('hidden'));
    document.getElementById('clear-notifications').addEventListener('click', () => { notifications = []; updateNotificationUI(); });
}

function kalkulasiKotaMacetTerparah() {
    if (zones.length === 0) return;
    
    let worstZone = zones[0];
    zones.forEach(zone => {
        if (zone.vcRatio > worstZone.vcRatio) worstZone = zone;
    });

    const nameEl = document.getElementById('worst-zone-name');
    const vcEl = document.getElementById('worst-vc-value');
    const speedEl = document.getElementById('worst-speed-value');

    if (nameEl && vcEl && speedEl) {
        nameEl.textContent = worstZone.name;
        vcEl.textContent = worstZone.vcRatio.toFixed(2);
        speedEl.textContent = `${worstZone.speed.toFixed(1)} km/h`;
        
        const cardContainer = document.getElementById('worst-congestion-card');
        if (worstZone.vcRatio >= 0.90) {
            cardContainer.style.borderColor = 'var(--red)';
            vcEl.style.color = 'var(--red)';
        } else {
            cardContainer.style.borderColor = 'var(--yellow)';
            vcEl.style.color = 'var(--yellow)';
        }
    }
}

function clearNavigationRoute() {
    directionsRenderer.setDirections({ routes: [] });
    document.getElementById('origin-input').value = "";
    document.getElementById('destination-input').value = "";
    originPlaceCoordinates = null;
    destinationPlaceCoordinates = null;
    document.getElementById('route-results').innerHTML = "";
    document.getElementById('directions-steps-container').innerHTML = "";
    map.setCenter({ lat: -6.2193664, lng: 106.8171264 });
    map.setZoom(10.5);
    
    // Tetap pelihara pelacakan GPS di latar belakang setelah di-clear
    trackCurrentUserLocation();
    showToast("Jalur rute dibersihkan.", "success");
}

// FIX: NAVIGASI DARI "LOKASI SAYA" GPS SECARA REAL-TIME
function calculateAndDisplayRoute() {
    const originInput = document.getElementById('origin-input');
    const originVal = originInput.value.trim();
    const destVal = document.getElementById('destination-input').value.trim();
    let travelModeSelected = document.getElementById('vehicle-type').value;
    const preference = document.getElementById('route-preference').value;

    if (!originVal || !destVal) {
        showToast("Isi lokasi asal dan tujuan rute!", "warning");
        return;
    }

    // Suntik titik koordinat GPS aktual jika terdeteksi teks kunci "Lokasi Saya"
    let finalOrigin = originPlaceCoordinates || originVal;
    if (originVal.toLowerCase() === "lokasi saya") {
        if (currentUserLocation) {
            finalOrigin = currentUserLocation;
        } else {
            showToast("Gagal mengambil GPS Anda. Silakan ketik lokasi manual.", "error");
            return;
        }
    }

    let avoidTollsActive = (preference === 'avoid-tolls');
    if (travelModeSelected === "TWO_WHEELER") {
        avoidTollsActive = true; 
        travelModeSelected = "DRIVING"; 
    }

    const request = {
        origin: finalOrigin,
        destination: destinationPlaceCoordinates || destVal,
        travelMode: google.maps.TravelMode[travelModeSelected],
        avoidHighways: avoidTollsActive, 
        avoidTolls: avoidTollsActive,
        provideRouteAlternatives: false
    };

    directionsService.route(request, (result, status) => {
        if (status === google.maps.DirectionsStatus.OK) {
            directionsRenderer.setDirections(result);
            const leg = result.routes[0].legs[0];
            
            document.getElementById('route-results').innerHTML = `
                <div class="route-summary-box">
                    <h3>✅ Hasil Analisis Jalur</h3>
                    <p><b>Jarak:</b> ${leg.distance.text}</p>
                    <p><b>Waktu Estimasi:</b> ${leg.duration.text}</p>
                </div>
            `;

            const stepsContainer = document.getElementById('directions-steps-container');
            stepsContainer.innerHTML = `<h4 style="margin:10px 0 5px 0; font-size:12px; color:#60a5fa;">Instruksi Navigasi Spasial:</h4>`;
            leg.steps.forEach((step, idx) => {
                stepsContainer.innerHTML += `
                    <div class="step-item">
                        <span class="step-number">${idx+1}</span>
                        <div class="step-text">${step.instructions}</div>
                        <span class="step-dist">${step.distance.text}</span>
                    </div>
                `;
            });

            addNotification("Rute Ditemukan", `Navigasi sukses dihitung (${leg.distance.text})`, "info");
            showToast("Rute spasial sukses dihitung.", "success");
        } else {
            showToast("Gagal mencari rute: " + status, "error");
        }
    });
}

async function updateData() {
    document.getElementById('loading-indicator').classList.remove('hidden');
    let counts = { lancar: 0, padat: 0, macet: 0 };

    zones.forEach(zone => {
        const oldStatus = lastStatus[zone.name] || 'Lancar';
        const randomFactor = (Math.random() - 0.5) * 14;
        const lastSpeed = zone.speedHistory[zone.speedHistory.length - 1] || 35;
        
        zone.speed = Math.max(4, Math.min(80, lastSpeed + randomFactor));
        
        let weightFactor = 0;
        if(zone.name === 'Jakarta Selatan' || zone.name === 'Jakarta Pusat') weightFactor = 0.20; 
        
        zone.vcRatio = Math.min(1.35, ((85 - zone.speed) / 52) + weightFactor + (Math.random() - 0.5) * 0.05);
        zone.speedHistory.push(zone.speed);
        if (zone.speedHistory.length > 10) zone.speedHistory.shift();

        zone.status = klasifikasiKNN(zone.speed, zone.vcRatio, 3);

        if (zone.status === 'Macet') counts.macet++;
        else if (zone.status === 'Padat') counts.padat++;
        else counts.lancar++;

        if (oldStatus !== zone.status) {
            addNotification(`KNN Klasifikasi Berubah`, `Area ${zone.name} menjadi ${zone.status}`, zone.status === 'Macet' ? 'error' : 'warning');
        }
        lastStatus[zone.name] = zone.status;
    });

    updateUI(counts);
    kalkulasiKotaMacetTerparah(); 
    document.getElementById('loading-indicator').classList.add('hidden');
}

function updateUI(counts) {
    document.getElementById('stat-lancar').textContent = counts.lancar;
    document.getElementById('stat-padat').textContent = counts.padat;
    document.getElementById('stat-macet').textContent = counts.macet;
    document.getElementById('last-update').textContent = `Live Sync: ${new Date().toLocaleTimeString()} WIB`;

    zones.forEach((zone, i) => {
        const statusEl = document.getElementById(`status-${i}`);
        if(statusEl) { statusEl.textContent = zone.status; statusEl.className = `status-badge status-${zone.status.toLowerCase()}`; }
        if(document.getElementById(`speed-${i}`)) document.getElementById(`speed-${i}`).textContent = `${zone.speed.toFixed(1)} km/h`;
        if(document.getElementById(`vc-${i}`)) document.getElementById(`vc-${i}`).textContent = zone.vcRatio.toFixed(2);
        createOrUpdateSparkline(i, zone.speedHistory);
    });
    updateDeckLayers();
}

function updateDeckLayers() {
    const layers = [];
    if (document.getElementById('toggle-heatmap').checked) {
        layers.push(new deck.HeatmapLayer({
            id: 'heatmap', data: zones.map(z => ({ coordinates: [z.center.lng, z.center.lat], weight: z.vcRatio * 100 })),
            getPosition: d => d.coordinates, getWeight: d => d.weight, radiusPixels: 75
        }));
    }
    if (document.getElementById('toggle-3d-polygons').checked) {
        layers.push(new deck.PolygonLayer({
            id: '3d-polygons', data: zones, extruded: true, getPolygon: d => d.polygonCoords,
            getElevation: d => d.vcRatio * 3500,
            getFillColor: d => d.status === 'Macet' ? [239, 68, 68, 170] : d.status === 'Padat' ? [245, 158, 11, 170] : [16, 185, 129, 170],
            updateTriggers: { getElevation: [zones], getFillColor: [zones] }
        }));
    }
    deckOverlay.setProps({ layers });
}

function populateTable() {
    const tbody = document.querySelector('#zone-table tbody');
    tbody.innerHTML = '';
    zones.forEach((zone, i) => {
        const row = tbody.insertRow();
        row.innerHTML = `<td>${zone.name}</td><td><span id="status-${i}" class="status-badge"></span></td><td id="speed-${i}"></td><td id="vc-${i}"></td><td><canvas id="chart-${i}" width="65" height="25"></canvas></td>`;
        row.addEventListener('click', () => { map.panTo(zone.center); map.setZoom(12); });
    });
}

function createOrUpdateSparkline(index, data) {
    const canvas = document.getElementById(`chart-${index}`);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (chartInstances[index]) {
        chartInstances[index].data.datasets[0].data = data; chartInstances[index].update();
    } else {
        chartInstances[index] = new Chart(ctx, {
            type: 'line', data: { labels: Array(data.length).fill(''), datasets: [{ data, borderColor: '#3b82f6', borderWidth: 1.5, pointRadius: 0 }] },
            options: { responsive: false, scales: { x: { display: false }, y: { display: false } }, plugins: { legend: { display: false } } }
        });
    }
}

async function fetchTomTomIncidents() {
    if (!TOMTOM_API_KEY || TOMTOM_API_KEY.includes("Z0v3dx9VZ1tPO3I44vrfUr0DzbmoOPUd")) return;
    clearTomTomMarkers();
    const bbox = "-6.65,106.55,-6.05,107.05"; 
    const url = `https://api.tomtom.com/traffic/services/4/incidentDetails/s3/${bbox}/11/-1/json?key=${TOMTOM_API_KEY}&lang=id`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.tmpl && data.tmpl.poi) {
            data.tmpl.poi.slice(0, 15).forEach(incident => {
                const marker = new google.maps.Marker({
                    position: { lat: incident.p[1], lng: incident.p[0] }, 
                    map: map, 
                    title: incident.d,
                    label: { text: "🚨", fontSize: "16px" },
                    icon: {
                        path: google.maps.SymbolPath.CIRCLE, scale: 12, fillColor: "#ef4444", fillOpacity: 0.15, strokeColor: "#ef4444", strokeWeight: 1
                    }
                });
                const infoWindow = new google.maps.InfoWindow({ content: `<div style="color:#111;font-size:12px;"><b>Insiden Spasial TomTom:</b><br>${incident.d}</div>` });
                marker.addListener("click", () => infoWindow.open(map, marker));
                tomtomMarkers.push(marker);
            });
            showToast("Sinkronisasi Marker Insiden Spasial Berhasil!", "success", "report_problem");
        }
    } catch (e) { console.error(e); }
}

function clearTomTomMarkers() { tomtomMarkers.forEach(m => m.setMap(null)); tomtomMarkers = []; }

window.onload = initMap;