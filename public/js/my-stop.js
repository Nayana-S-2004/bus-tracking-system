// My Stop functionality
document.addEventListener('DOMContentLoaded', async () => {
    const user = getUser();
    
    if (!user) {
        document.querySelector('.container').innerHTML = `
            <div style="text-align: center; padding: 2rem;">
                <h2>Please login to view your stop</h2>
                <a href="login.html" class="btn" style="display: inline-block; text-decoration: none;">Login</a>
            </div>
        `;
        return;
    }
    
    await loadStops();
    
    document.getElementById('stopSelect').addEventListener('change', handleStopSelection);
});

async function loadStops() {
    try {
        const routes = await api.getRoutes();
        const select = document.getElementById('stopSelect');
        
        routes.forEach(route => {
            route.stops.forEach(stop => {
                const option = document.createElement('option');
                option.value = stop.id;
                option.textContent = `${stop.name} (${route.name})`;
                select.appendChild(option);
            });
        });
    } catch (error) {
        console.error('Error loading stops:', error);
    }
}

async function handleStopSelection() {
    const stopId = document.getElementById('stopSelect').value;
    const upcomingTripsDiv = document.getElementById('upcomingTrips');
    
    if (!stopId) {
        upcomingTripsDiv.style.display = 'none';
        return;
    }
    
    try {
        const today = new Date().toISOString().split('T')[0];
        const trips = await api.getTrips(today);
        
        // Filter trips that include the selected stop
        const relevantTrips = trips.filter(trip => 
            trip.schedule.some(s => s.stopId == stopId)
        ).slice(0, 3); // Next 3 trips
        
        displayUpcomingTrips(relevantTrips, stopId);
        upcomingTripsDiv.style.display = 'block';
    } catch (error) {
        console.error('Error loading trips:', error);
    }
}

function displayUpcomingTrips(trips, stopId) {
    const tripsList = document.getElementById('tripsList');
    
    if (trips.length === 0) {
        tripsList.innerHTML = '<p>No upcoming buses for this stop today.</p>';
        return;
    }
    
    tripsList.innerHTML = trips.map(trip => {
        const stopSchedule = trip.schedule.find(s => s.stopId == stopId);
        const eta = stopSchedule ? 
            formatTime(stopSchedule.arrival_time + (trip.manual_delay_minutes || 0)) : 
            'N/A';
        
        return `
            <div class="trip-item">
                <div class="trip-header">
                    <div>
                        <h4>${trip.routes.name}</h4>
                        <p style="font-size: 0.875rem; color: #6b7280;">Trip ${trip.id}</p>
                    </div>
                    <div style="text-align: right;">
                        <p style="font-size: 1.125rem; font-weight: 600; color: #2563eb;">
                            ETA: ${eta}
                        </p>
                        ${trip.manual_delay_minutes > 0 ? 
                            `<p style="font-size: 0.75rem; color: #dc2626;">
                                Delayed by ${trip.manual_delay_minutes} min
                            </p>` : 
                            ''
                        }
                    </div>
                </div>
            </div>
        `;
    }).join('');
}