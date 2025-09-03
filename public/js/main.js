// Main page functionality
let currentTrip = null;
let positionUpdateInterval = null;

document.addEventListener('DOMContentLoaded', async () => {
    initMap();
    await loadTrips();
    
    // Set up trip selection handler
    document.getElementById('tripSelect').addEventListener('change', handleTripSelection);
});

async function loadTrips() {
    try {
        const today = new Date().toISOString().split('T')[0];
        const trips = await api.getTrips(today);
        
        const select = document.getElementById('tripSelect');
        select.innerHTML = '<option value="">Select a trip...</option>';
        
        trips.forEach(trip => {
            const option = document.createElement('option');
            option.value = trip.id;
            option.textContent = `${trip.routes.name} - ${trip.start_time}`;
            select.appendChild(option);
        });
        
        // Auto-select first trip if available
        if (trips.length > 0) {
            select.value = trips[0].id;
            handleTripSelection();
        }
    } catch (error) {
        console.error('Error loading trips:', error);
    }
}

async function handleTripSelection() {
    const tripId = document.getElementById('tripSelect').value;
    
    if (!tripId) {
        currentTrip = null;
        displayRoute(null);
        updateBusPosition(null);
        updateTripInfo(null);
        clearPositionUpdates();
        return;
    }
    
    try {
        const today = new Date().toISOString().split('T')[0];
        const trips = await api.getTrips(today);
        currentTrip = trips.find(t => t.id == tripId);
        
        if (currentTrip) {
            displayRoute(currentTrip.routes);
            updateTripInfo(currentTrip);
            startPositionUpdates();
        }
    } catch (error) {
        console.error('Error loading trip:', error);
    }
}

function updateTripInfo(trip) {
    const infoDiv = document.getElementById('tripInfo');
    const stopsDiv = document.getElementById('stopsList');
    
    if (!trip) {
        infoDiv.innerHTML = '<p>Select a trip to view details</p>';
        stopsDiv.innerHTML = '';
        return;
    }
    
    infoDiv.innerHTML = `
        <p><strong>Route:</strong> ${trip.routes.name}</p>
        <p><strong>Start Time:</strong> ${trip.start_time}</p>
        <p><strong>Date:</strong> ${trip.date}</p>
        ${trip.manual_delay_minutes > 0 ? 
            `<p style="color: #dc2626;"><strong>Delay:</strong> ${trip.manual_delay_minutes} minutes</p>` : 
            ''
        }
    `;
    
    stopsDiv.innerHTML = trip.routes.stops.map(stop => 
        `<div class="stop-item">${stop.name}</div>`
    ).join('');
}

function startPositionUpdates() {
    clearPositionUpdates();
    
    // Update immediately
    updatePosition();
    
    // Then update every 30 seconds
    positionUpdateInterval = setInterval(updatePosition, 30000);
}

function clearPositionUpdates() {
    if (positionUpdateInterval) {
        clearInterval(positionUpdateInterval);
        positionUpdateInterval = null;
    }
}

async function updatePosition() {
    if (!currentTrip) return;
    
    try {
        const prediction = await api.getPredictedPosition(currentTrip.id);
        updateBusPosition(prediction.position);
    } catch (error) {
        console.error('Error updating position:', error);
    }
}