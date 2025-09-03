// Admin panel functionality
document.addEventListener('DOMContentLoaded', async () => {
    const user = getUser();
    
    if (!user || user.role !== 'admin') {
        document.querySelector('.container').innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <h2>Admin Access Required</h2>
                <p>You need admin privileges to access this page.</p>
                <a href="login.html" class="btn" style="display: inline-block; text-decoration: none;">Login</a>
            </div>
        `;
        return;
    }
    
    await loadRoutes();
    await loadTrips();
    
    document.getElementById('updateDelayBtn').addEventListener('click', handleDelayUpdate);
});

async function loadRoutes() {
    try {
        const routes = await api.getRoutes();
        const routesList = document.getElementById('routesList');
        
        routesList.innerHTML = routes.map(route => `
            <div style="border: 1px solid #e5e7eb; border-radius: 0.375rem; padding: 1rem; margin-bottom: 1rem;">
                <h4>${route.name}</h4>
                <p style="font-size: 0.875rem; color: #6b7280; margin-bottom: 0.75rem;">
                    ${route.stops.length} stops
                </p>
                <button class="btn" onclick="createTrip(${route.id})">
                    Create Trip
                </button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading routes:', error);
    }
}

async function loadTrips() {
    try {
        const today = new Date().toISOString().split('T')[0];
        const trips = await api.getTrips(today);
        
        // Populate trip selector
        const tripSelect = document.getElementById('tripSelect');
        tripSelect.innerHTML = '<option value="">Choose a trip...</option>';
        
        trips.forEach(trip => {
            const option = document.createElement('option');
            option.value = trip.id;
            option.textContent = `${trip.routes.name} - ${trip.start_time}`;
            tripSelect.appendChild(option);
        });
        
        // Display trips list
        displayTripsList(trips);
    } catch (error) {
        console.error('Error loading trips:', error);
    }
}

function displayTripsList(trips) {
    const tripsList = document.getElementById('tripsList');
    
    if (trips.length === 0) {
        tripsList.innerHTML = '<p>No trips scheduled for today.</p>';
        return;
    }
    
    tripsList.innerHTML = trips.map(trip => `
        <div class="trip-item">
            <div class="trip-header">
                <div>
                    <h4>${trip.routes.name}</h4>
                    <p style="font-size: 0.875rem; color: #6b7280;">
                        Trip ${trip.id} - Start: ${trip.start_time}
                    </p>
                </div>
                <div>
                    ${trip.manual_delay_minutes > 0 ? 
                        `<span class="status-badge status-delayed">
                            Delayed ${trip.manual_delay_minutes} min
                        </span>` :
                        `<span class="status-badge status-on-time">
                            On Time
                        </span>`
                    }
                </div>
            </div>
        </div>
    `).join('');
}

async function createTrip(routeId) {
    try {
        const routes = await api.getRoutes();
        const route = routes.find(r => r.id === routeId);
        
        if (!route) return;
        
        // Create schedule based on route stops (5-minute intervals starting at 8:00 AM)
        const schedule = route.stops.map((stop, index) => ({
            stopId: stop.id,
            arrival_time: 480 + (index * 5) // 8:00 AM + 5 minutes per stop
        }));
        
        await api.createTrip(routeId, new Date().toISOString().split('T')[0], '08:00', schedule);
        
        showMessage('Trip created successfully!', 'success');
        await loadTrips();
    } catch (error) {
        showMessage(`Error: ${error.message}`, 'error');
    }
}

async function handleDelayUpdate() {
    const tripId = document.getElementById('tripSelect').value;
    const delayMinutes = parseInt(document.getElementById('delayMinutes').value);
    
    if (!tripId) {
        showMessage('Please select a trip', 'error');
        return;
    }
    
    try {
        await api.updateTripDelay(tripId, delayMinutes);
        showMessage('Delay updated successfully!', 'success');
        
        document.getElementById('delayMinutes').value = '0';
        await loadTrips();
    } catch (error) {
        showMessage(`Error: ${error.message}`, 'error');
    }
}

function showMessage(message, type) {
    const errorDiv = document.getElementById('error');
    const successDiv = document.getElementById('success');
    
    // Hide both first
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';
    
    if (type === 'error') {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    } else {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
    }
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
        successDiv.style.display = 'none';
    }, 3000);
}