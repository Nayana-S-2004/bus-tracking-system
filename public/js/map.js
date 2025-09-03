// Map functionality
let map;
let routeLayer;
let stopsLayer;
let busMarker;

// Initialize map
function initMap() {
    map = L.map('map').setView([12.9716, 77.5946], 13);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    routeLayer = L.layerGroup().addTo(map);
    stopsLayer = L.layerGroup().addTo(map);
}

// Custom bus icon
const busIcon = L.divIcon({
    html: `<div style="background: #2563eb; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    className: 'bus-marker'
});

// Display route on map
function displayRoute(route) {
    // Clear existing layers
    routeLayer.clearLayers();
    stopsLayer.clearLayers();
    
    if (!route) return;
    
    // Add route polyline
    const polyline = L.polyline(route.polyline, {
        color: '#2563eb',
        weight: 4,
        opacity: 0.8
    }).addTo(routeLayer);
    
    // Add stop markers
    route.stops.forEach(stop => {
        L.marker([stop.lat, stop.lng])
            .bindPopup(`<b>${stop.name}</b><br>Stop ID: ${stop.id}`)
            .addTo(stopsLayer);
    });
    
    // Fit map to route bounds
    map.fitBounds(polyline.getBounds(), { padding: [20, 20] });
}

// Update bus position
function updateBusPosition(position) {
    if (busMarker) {
        map.removeLayer(busMarker);
    }
    
    if (position) {
        busMarker = L.marker([position.lat, position.lng], { icon: busIcon })
            .bindPopup('Current Bus Position')
            .addTo(map);
    }
}

// Format time from minutes since midnight
function formatTime(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}