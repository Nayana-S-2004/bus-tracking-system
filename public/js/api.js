// API utility functions
const API_BASE = '/api';

// Get auth token from localStorage
function getAuthToken() {
    return localStorage.getItem('token');
}

// Get user data from localStorage
function getUser() {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
}

// Set auth data
function setAuth(user, token) {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
}

// Clear auth data
function clearAuth() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
}

// Make authenticated API request
async function apiRequest(endpoint, options = {}) {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Request failed');
    }
    
    return response.json();
}

// API functions
const api = {
    // Auth
    login: (email, password) => 
        apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        }),
    
    register: (name, email, password, role) =>
        apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, role })
        }),
    
    // Routes
    getRoutes: () => apiRequest('/routes'),
    
    // Trips
    getTrips: (date, routeId) => {
        const params = new URLSearchParams();
        if (date) params.append('date', date);
        if (routeId) params.append('routeId', routeId);
        return apiRequest(`/trips?${params}`);
    },
    
    createTrip: (routeId, date, startTime, schedule) =>
        apiRequest('/trips', {
            method: 'POST',
            body: JSON.stringify({
                route_id: routeId,
                date,
                start_time: startTime,
                schedule
            })
        }),
    
    getPredictedPosition: (tripId, time) => {
        const params = time ? `?time=${encodeURIComponent(time)}` : '';
        return apiRequest(`/trips/${tripId}/predicted-position${params}`);
    },
    
    updateTripDelay: (tripId, delayMinutes) =>
        apiRequest(`/trips/${tripId}/manual-update`, {
            method: 'POST',
            body: JSON.stringify({
                type: 'delay',
                data: { delay_minutes: delayMinutes }
            })
        })
};

// Update navigation based on auth status
function updateNavigation() {
    const user = getUser();
    const authLink = document.getElementById('authLink');
    
    if (authLink) {
        if (user) {
            authLink.textContent = 'Logout';
            authLink.href = '#';
            authLink.onclick = () => {
                clearAuth();
                window.location.href = 'index.html';
            };
        } else {
            authLink.textContent = 'Login';
            authLink.href = 'login.html';
            authLink.onclick = null;
        }
    }
}

// Initialize navigation on page load
document.addEventListener('DOMContentLoaded', updateNavigation);